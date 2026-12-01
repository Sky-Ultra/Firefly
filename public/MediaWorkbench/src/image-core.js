/**
 * Remove near-white pixels using a conservative four-connected edge flood.
 * This is color matting, not semantic segmentation: white foreground touching
 * a white background cannot be distinguished without a user-provided mask.
 * No browser APIs, persistence, network or mutation of the source are used.
 */
export function removeWhiteBackground(pixels, width, height, options = {}) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new RangeError('图片尺寸必须为正整数。');
  }
  const count = width * height;
  if (!Number.isSafeInteger(count) || count > 12_000_000) {
    throw new RangeError('去白底最多支持 1200 万像素，请先缩小图片。');
  }
  if (!(pixels instanceof Uint8ClampedArray) && !(pixels instanceof Uint8Array)) {
    throw new TypeError('像素必须是 RGBA 字节数组。');
  }
  if (pixels.length !== count * 4) throw new RangeError('像素数组长度与图片尺寸不一致。');

  const { threshold = 24, softness = 15, mode = 'edge', decontaminate = true } = options;
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 120) {
    throw new RangeError('白色阈值必须在 0–120 之间。');
  }
  if (!Number.isFinite(softness) || softness < 0 || softness > 40) {
    throw new RangeError('边缘柔和程度必须在 0–40 之间。');
  }
  if (mode !== 'edge' && mode !== 'all') throw new RangeError('去白底模式必须是 edge 或 all。');

  const output = new Uint8ClampedArray(pixels);
  // 0 = foreground / already visited; 1..255 = removable white contribution.
  const matte = new Uint8Array(count);
  const chromaLimit = Math.max(10, threshold * 0.5);
  const upper = threshold + softness;
  for (let index = 0; index < count; index++) {
    const offset = index * 4;
    if (pixels[offset + 3] === 0) {
      matte[index] = 255;
      output.fill(0, offset, offset + 4);
      continue;
    }
    const red = pixels[offset], green = pixels[offset + 1], blue = pixels[offset + 2];
    const low = Math.min(red, green, blue);
    const chroma = Math.max(red, green, blue) - low;
    const distance = 255 - low;
    // Protect faint colored subjects, even where their luminance is near white.
    if (chroma > chromaLimit || distance > upper) continue;
    if (distance <= threshold) {
      matte[index] = 255;
    } else if (softness > 0) {
      const t = (distance - threshold) / softness;
      const alpha = t * t * (3 - 2 * t);
      matte[index] = Math.round((1 - alpha) * 255);
    }
  }

  function apply(index) {
    const weight = matte[index];
    matte[index] = 0;
    const offset = index * 4;
    const factor = 1 - weight / 255;
    const finalAlpha = Math.round(pixels[offset + 3] * factor);
    if (finalAlpha === 0) {
      output.fill(0, offset, offset + 4);
      return;
    }
    output[offset + 3] = finalAlpha;
    if (decontaminate && factor < 1) {
      // Invert C = alpha * foreground + (1 - alpha) * white.
      for (let channel = 0; channel < 3; channel++) {
        output[offset + channel] = (pixels[offset + channel] - 255 * (1 - factor)) / factor;
      }
    }
  }

  if (mode === 'all') {
    for (let index = 0; index < count; index++) if (matte[index]) apply(index);
  } else {
    const queue = new Uint32Array(count);
    let head = 0, tail = 0;
    function enqueue(index) {
      if (!matte[index]) return;
      apply(index); // Mark visited before queueing; no duplicate queue entries.
      queue[tail++] = index;
    }
    for (let x = 0; x < width; x++) {
      enqueue(x);
      if (height > 1) enqueue((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y++) {
      enqueue(y * width);
      if (width > 1) enqueue(y * width + width - 1);
    }
    while (head < tail) {
      const index = queue[head++];
      const x = index % width;
      if (x > 0) enqueue(index - 1);
      if (x + 1 < width) enqueue(index + 1);
      if (index >= width) enqueue(index - width);
      if (index + width < count) enqueue(index + width);
    }
    queue.fill(0);
  }
  matte.fill(0);
  return output;
}
