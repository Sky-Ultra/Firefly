import { buildMediaCommand, validateMediaFile, videoDimensions } from './media-config.js';

const abortError = () => new DOMException('处理已取消。', 'AbortError');
const DEFAULT_TIMEOUT = 30 * 60 * 1000;

async function defaultFactory() {
  const { FFmpeg } = await import('../vendor/ffmpeg/index.js');
  return new FFmpeg();
}

// Each instance is deliberately single-use: no previous media survives an operation.
export function createMediaEngine({ onProgress = () => {}, onStatus = () => {}, ffmpegFactory = defaultFactory } = {}) {
  const controller = new AbortController();
  let worker = null;
  let running = false;
  let disposed = false;
  const assertActive = () => { if (disposed || controller.signal.aborted) throw abortError(); };
  const terminate = () => {
    if (!worker) return;
    const current = worker;
    worker = null;
    try { current.off('progress', progress); } catch {}
    try { current.terminate(); } catch {}
  };
  const progress = ({ progress: value }) => {
    if (!disposed && !controller.signal.aborted && Number.isFinite(value)) onProgress(Math.min(0.99, Math.max(0, value)));
  };
  const dispose = () => {
    disposed = true;
    controller.abort();
    terminate();
  };

  async function readBytes(file) {
    assertActive();
    if (typeof FileReader === 'undefined') {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (disposed) { bytes.fill(0); throw abortError(); }
      return bytes;
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      const cleanup = () => {
        controller.signal.removeEventListener('abort', onAbort);
        reader.onload = reader.onerror = reader.onabort = null;
      };
      const onAbort = () => { reader.abort(); cleanup(); reject(abortError()); };
      reader.onload = () => {
        const bytes = new Uint8Array(reader.result);
        cleanup();
        if (disposed) { bytes.fill(0); reject(abortError()); } else resolve(bytes);
      };
      reader.onerror = () => { cleanup(); reject(new Error('无法读取文件，请重新选择。')); };
      reader.onabort = () => { cleanup(); reject(abortError()); };
      controller.signal.addEventListener('abort', onAbort, { once: true });
      if (controller.signal.aborted) return onAbort();
      reader.readAsArrayBuffer(file);
    });
  }

  async function compress({ file, kind, options = {}, signal } = {}) {
    assertActive();
    if (running) throw new Error('当前已有处理任务，请先清空。');
    validateMediaFile(file);
    if (!['audio', 'video'].includes(kind)) throw new Error('不支持的处理模块。');
    if (kind === 'audio') buildMediaCommand({ kind, options });
    running = true;
    let bytes = null;
    let outputBytes = null;
    let ffmpeg = null;
    const filename = kind === 'video' ? 'output.mp4' : 'output.mp3';
    const mime = kind === 'video' ? 'video/mp4' : 'audio/mpeg';
    const externalAbort = () => dispose();
    signal?.addEventListener('abort', externalAbort, { once: true });
    if (signal?.aborted) dispose();
    try {
      assertActive();
      onStatus('正在载入浏览器转码引擎…');
      ffmpeg = await ffmpegFactory();
      // A reset during dynamic import must not resurrect a worker afterwards.
      if (disposed) { ffmpeg.terminate(); throw abortError(); }
      worker = ffmpeg;
      ffmpeg.on('progress', progress);
      await ffmpeg.load({
        coreURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.js",
        wasmURL: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/ffmpeg-core.wasm"
      });
      assertActive();
      onStatus('正在读取文件…');
      bytes = await readBytes(file);
      assertActive();
      await ffmpeg.writeFile('input.bin', bytes);
      bytes = null; // FFmpeg transfers this buffer to its worker.
      assertActive();
      let dimensions = {};
      if (kind === 'video') {
        const code = await ffmpeg.ffprobe(['-v', 'error', '-protocol_whitelist', 'file,pipe', '-select_streams', 'v:0',
          '-show_entries', 'stream=codec_type,width,height,sample_aspect_ratio:stream_tags=rotate:stream_side_data=rotation',
          '-of', 'json', 'input.bin', '-o', 'probe.json'], 60000);
        assertActive();
        // core 0.12.10 ffprobe may return normally without updating Module.ret,
        // leaving the reset sentinel -1. Accept that sentinel only if fresh JSON
        // metadata below contains a valid video stream; real error codes still fail.
        if (code !== 0 && code !== -1) throw new Error('无法识别视频，请确认文件完整且未加密。');
        const raw = await ffmpeg.readFile('probe.json', 'utf8');
        assertActive();
        const stream = JSON.parse(raw).streams?.find(item => item.codec_type === 'video');
        if (!stream) throw new Error('文件中没有可处理的视频轨道。');
        videoDimensions(stream.width, stream.height, 100);
        let width = stream.width;
        let height = stream.height;
        const ratio = /^([\d.]+):([\d.]+)$/.exec(stream.sample_aspect_ratio ?? '1:1');
        if (ratio && Number(ratio[2]) > 0) width *= Number(ratio[1]) / Number(ratio[2]);
        const rotation = Number(stream.side_data_list?.find(item => item.rotation !== undefined)?.rotation ?? stream.tags?.rotate ?? 0);
        if (Number.isFinite(rotation) && Math.abs(rotation % 180) === 90) [width, height] = [height, width];
        dimensions = { width, height };
      }
      const args = buildMediaCommand({ kind, ...dimensions, options });
      assertActive();
      onStatus(kind === 'video' ? '正在压缩视频，可随时清空取消…' : '正在压缩音频，可随时清空取消…');
      const code = await ffmpeg.exec(args, DEFAULT_TIMEOUT);
      assertActive();
      if (code !== 0) throw new Error('无法完成压缩。文件可能损坏、格式不支持或浏览器内存不足，请尝试较小的文件。');
      outputBytes = await ffmpeg.readFile(filename);
      assertActive();
      if (!(outputBytes instanceof Uint8Array) || outputBytes.byteLength === 0) throw new Error('无法生成有效的输出文件。');
      const blob = new Blob([outputBytes], { type: mime });
      outputBytes.fill(0);
      outputBytes = null;
      onProgress(1);
      return { blob, extension: kind === 'video' ? 'mp4' : 'mp3', mime };
    } catch (error) {
      if (disposed || signal?.aborted || error?.name === 'AbortError') throw abortError();
      if (error instanceof Error && /无法|请选择|分辨率|画质|像素|不支持/.test(error.message)) throw error;
      throw new Error('无法处理此文件。请检查文件是否完整，并使用较小的文件重试。');
    } finally {
      signal?.removeEventListener('abort', externalAbort);
      if (bytes?.byteLength) bytes.fill(0);
      if (outputBytes?.byteLength) outputBytes.fill(0);
      bytes = outputBytes = null;
      // Unlink MEMFS files before destroying WASM. If aborted, termination already
      // destroyed the entire worker heap, including partial output and decoder state.
      if (ffmpeg?.loaded && !disposed) {
        await Promise.allSettled(['input.bin', filename, 'probe.json'].map(path => ffmpeg.deleteFile(path)));
      }
      dispose();
      ffmpeg = null;
      running = false;
    }
  }
  return { compress, dispose };
}


