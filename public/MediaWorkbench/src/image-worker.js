import { removeWhiteBackground } from './image-core.js';

self.onmessage = ({ data }) => {
  let source;
  try {
    const { pixels, width, height, options } = data;
    if (!(pixels instanceof ArrayBuffer)) throw new TypeError('图片像素缓冲区无效。');
    source = new Uint8ClampedArray(pixels);
    const result = removeWhiteBackground(source, width, height, options);
    source.fill(0);
    self.postMessage({ pixels: result.buffer, width, height }, [result.buffer]);
  } catch (error) {
    source?.fill(0);
    self.postMessage({ error: error instanceof Error ? error.message : '图片处理失败。' });
  } finally {
    // One image per worker: discard the realm and any remaining decoder state.
    self.close();
  }
};
