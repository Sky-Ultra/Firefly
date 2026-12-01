export const MAX_INPUT_BYTES = 300 * 1024 * 1024;
const BITRATES = new Set([64, 96, 128, 192, 256, 320]);

export function validateMediaFile(file) {
  if (!file || !Number.isFinite(file.size) || file.size <= 0) throw new Error('文件为空，或无法读取文件大小。');
  if (file.size > MAX_INPUT_BYTES) throw new Error('为避免浏览器内存不足，视频和音频单个文件上限为 300 MB。');
}

export function videoDimensions(width, height, scale = 75) {
  if (![width, height].every(v => Number.isFinite(v) && v >= 1 && v <= 4096)) {
    throw new Error('暂不处理宽或高超过 4096 像素的视频，请先用桌面工具缩小。');
  }
  if (!Number.isFinite(scale) || scale < 10 || scale > 100) throw new Error('分辨率比例应为 10%–100%。');
  return { width: Math.max(2, Math.floor(width * scale / 200) * 2), height: Math.max(2, Math.floor(height * scale / 200) * 2) };
}

export function buildMediaCommand({ kind, width, height, input = 'input.bin', options = {} }) {
  const base = ['-hide_banner', '-protocol_whitelist', 'file,pipe', '-i', input];
  const strip = ['-map_metadata', '-1', '-map_chapters', '-1', '-sn', '-dn'];
  if (kind === 'audio') {
    const bitrate = options.bitrate ?? 128;
    if (!BITRATES.has(bitrate)) throw new Error('请选择支持的音频码率。');
    return [...base, '-map', '0:a:0', '-vn', '-c:a', 'libmp3lame', '-b:a', `${bitrate}k`, ...strip,
      '-id3v2_version', '0', '-write_id3v1', '0', 'output.mp3'];
  }
  if (kind !== 'video') throw new Error('不支持的处理模块。');
  const quality = options.quality ?? 65;
  if (!Number.isFinite(quality) || quality < 0 || quality > 100) throw new Error('画质应为 0–100。');
  const size = videoDimensions(width, height, options.scale ?? 75);
  const audio = options.muted ? ['-an'] : ['-map', '0:a:0?', '-c:a', 'aac', '-b:a', '96k'];
  return [...base, '-map', '0:v:0', '-vf', `scale=${size.width}:${size.height}:flags=lanczos,setsar=1`,
    '-c:v', 'libx264', '-preset', 'fast', '-crf', String(Math.round(38 - quality * 0.22)), '-pix_fmt', 'yuv420p',
    ...audio, ...strip, '-movflags', '+faststart', 'output.mp4'];
}

