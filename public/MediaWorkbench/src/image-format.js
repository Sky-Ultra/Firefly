const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const MAX_CHUNKS = 8192;
const cancelled = () => new DOMException('任务已清空。', 'AbortError');
const assertActive = signal => { if (signal?.aborted) throw cancelled(); };
const ascii = (bytes, offset, count) => String.fromCharCode(...bytes.subarray(offset, offset + count));

/** Read only a container header. Browser reads are actively abortable. */
async function readRange(file, start, length, signal) {
  assertActive(signal);
  if (!Number.isSafeInteger(start + length) || start < 0 || length < 1 || start + length > file.size) {
    throw new Error('图片数据不完整或区块长度越界。');
  }
  const part = file.slice(start, start + length);
  let buffer;
  if (typeof FileReader !== 'undefined') {
    buffer = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      let settled = false;
      const cleanup = () => {
        reader.onload = reader.onerror = reader.onabort = null;
        signal?.removeEventListener('abort', abort);
      };
      const abort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        if (reader.readyState === 1) reader.abort();
        reject(cancelled());
      };
      reader.onload = () => {
        if (settled) return;
        settled = true;
        const result = reader.result;
        cleanup();
        if (signal?.aborted) {
          if (result instanceof ArrayBuffer) new Uint8Array(result).fill(0);
          reject(cancelled());
        } else resolve(result);
      };
      reader.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('无法读取图片，请重新选择文件。'));
      };
      reader.onabort = abort;
      signal?.addEventListener('abort', abort, { once: true });
      try { reader.readAsArrayBuffer(part); } catch {
        settled = true;
        cleanup();
        reject(new Error('无法读取图片，请重新选择文件。'));
      }
    });
  } else {
    // Node tests have Blob but no FileReader. Discard and wipe a late read
    // if its signal aborts; this path is not used in supported browsers.
    buffer = await new Promise((resolve, reject) => {
      let settled = false;
      const cleanup = () => signal?.removeEventListener('abort', abort);
      const abort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(cancelled());
      };
      signal?.addEventListener('abort', abort, { once: true });
      Promise.resolve().then(() => part.arrayBuffer()).then(result => {
        if (settled || signal?.aborted) {
          new Uint8Array(result).fill(0);
          if (!settled) abort();
          return;
        }
        settled = true;
        cleanup();
        resolve(result);
      }, () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('无法读取图片，请重新选择文件。'));
      });
    });
  }
  const bytes = new Uint8Array(buffer);
  if (signal?.aborted || bytes.length !== length) {
    bytes.fill(0);
    if (signal?.aborted) throw cancelled();
    throw new Error('图片数据不完整或已截断。');
  }
  return bytes;
}

async function validatePNG(file, signal) {
  let offset = 8, chunks = 0, imageBytes = 0;
  while (offset < file.size) {
    assertActive(signal);
    if (++chunks > MAX_CHUNKS) throw new Error('PNG 区块过多，无法安全处理此图片。');
    if (file.size - offset < 12) throw new Error('PNG 数据不完整，区块或 IEND 已截断。');
    const header = await readRange(file, offset, 8, signal);
    let length, type;
    try {
      length = new DataView(header.buffer, header.byteOffset, header.byteLength).getUint32(0);
      type = ascii(header, 4, 4);
    } finally { header.fill(0); }
    const next = offset + 12 + length;
    if (next > file.size) throw new Error('PNG 区块长度越界，图片已截断。');
    if (!/^[A-Za-z]{4}$/.test(type)) throw new Error('PNG 区块名称无效，图片不完整。');
    if (type === 'acTL' || type === 'fcTL' || type === 'fdAT') {
      throw new Error('此文件是动态 PNG（APNG）。请先导出为静态 PNG，避免丢失动画帧。');
    }
    if (chunks === 1) {
      if (type !== 'IHDR' || length !== 13) throw new Error('PNG 图像头不完整或长度无效。');
      const dimensions = await readRange(file, offset + 8, 8, signal);
      try {
        const view = new DataView(dimensions.buffer, dimensions.byteOffset, dimensions.byteLength);
        if (!view.getUint32(0) || !view.getUint32(4)) throw new Error('PNG 图片尺寸无效。');
      } finally { dimensions.fill(0); }
    } else if (type === 'IHDR') throw new Error('PNG 包含重复的图像头。');
    if (type === 'IDAT') imageBytes += length;
    if (type === 'IEND') {
      if (length !== 0 || next !== file.size) throw new Error('PNG 的 IEND 或末尾包含多余数据。');
      if (!imageBytes) throw new Error('PNG 缺少图像数据。');
      return;
    }
    offset = next;
  }
  throw new Error('PNG 数据不完整，缺少 IEND 结束区块。');
}

async function validateWebP(file, signature, signal) {
  const size = new DataView(signature.buffer, signature.byteOffset, signature.byteLength).getUint32(4, true) + 8;
  if (size !== file.size || size < 20) throw new Error('WebP 容器长度无效，图片不完整或已截断。');
  let offset = 12, chunks = 0, hasImage = false;
  while (offset < size) {
    assertActive(signal);
    if (++chunks > MAX_CHUNKS) throw new Error('WebP 区块过多，无法安全处理此图片。');
    if (size - offset < 8) throw new Error('WebP 区块不完整或已截断。');
    const header = await readRange(file, offset, 8, signal);
    let type, length;
    try {
      type = ascii(header, 0, 4);
      length = new DataView(header.buffer, header.byteOffset, header.byteLength).getUint32(4, true);
    } finally { header.fill(0); }
    const next = offset + 8 + length + (length % 2);
    if (next > size) throw new Error('WebP 区块长度越界，图片已截断。');
    if (type === 'ANIM' || type === 'ANMF') {
      throw new Error('此文件是动态 WebP。请先导出为静态 PNG，避免丢失动画帧。');
    }
    if (type === 'VP8X') {
      if (length !== 10) throw new Error('WebP 的 VP8X 图像头长度无效。');
      const flags = await readRange(file, offset + 8, 1, signal);
      try {
        if (flags[0] & 2) throw new Error('此文件是动态 WebP。请先导出为静态 PNG，避免丢失动画帧。');
      } finally { flags.fill(0); }
    }
    if (type === 'VP8 ' || type === 'VP8L') {
      if (length < (type === 'VP8 ' ? 10 : 5)) throw new Error('WebP 图像数据不完整。');
      hasImage = true;
    }
    offset = next;
  }
  if (!hasImage) throw new Error('WebP 缺少静态图像数据。');
}

/**
 * Detect actual PNG/JPEG/WebP bytes and reject animation before decoding.
 * PNG/WebP payloads are skipped by validated chunk lengths; at most 8192
 * header reads are performed. Pixel decoding remains the decoder's job.
 */
export async function validateStaticImage(file, signal) {
  assertActive(signal);
  if (!file || typeof file.slice !== 'function' || !Number.isSafeInteger(file.size) || file.size < 0) {
    throw new TypeError('图片文件无效，请重新选择文件。');
  }
  if (file.size === 0) throw new Error('图片文件为空。');
  if (file.size < 4) throw new Error('图片签名不完整或已截断。');
  const signature = await readRange(file, 0, Math.min(12, file.size), signal);
  try {
    if (signature.length >= 8 && PNG_SIGNATURE.every((byte, index) => signature[index] === byte)) {
      await validatePNG(file, signal);
      assertActive(signal);
      return { format: 'png', mime: 'image/png' };
    }
    if (signature[0] === 255 && signature[1] === 216 && signature[2] === 255) {
      const ending = await readRange(file, file.size - 2, 2, signal);
      try {
        if (file.size < 5 || ending[0] !== 255 || ending[1] !== 217) throw new Error('JPEG 数据不完整，缺少结束标记。');
      } finally { ending.fill(0); }
      assertActive(signal);
      return { format: 'jpeg', mime: 'image/jpeg' };
    }
    if (signature.length >= 12 && ascii(signature, 0, 4) === 'RIFF' && ascii(signature, 8, 4) === 'WEBP') {
      await validateWebP(file, signature, signal);
      assertActive(signal);
      return { format: 'webp', mime: 'image/webp' };
    }
    throw new Error('不支持此图片内容，请选择静态 PNG、JPEG 或 WebP。');
  } finally { signature.fill(0); }
}
