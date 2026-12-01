import { ResourceScope } from './session.js';

export function loadImage(file, scope) {
  return new Promise((resolve,reject) => {
    scope.assertActive();
    const image = new Image();
    const url = scope.url(file);
    const abort = () => reject(new DOMException('任务已清空','AbortError'));
    const release = scope.add(() => {
      image.onload=null; image.onerror=null; image.removeAttribute('src');
      scope.signal.removeEventListener('abort',abort);
    });
    scope.signal.addEventListener('abort',abort,{once:true});
    image.onload = () => {
      image.onload=null;image.onerror=null;
      scope.signal.removeEventListener('abort',abort);
      if(scope.signal.aborted) {release();return;}
      if(image.naturalWidth * image.naturalHeight > 12_000_000) {
        release(); reject(new Error('图片超过 1200 万像素，请先缩小图片。'));return;
      }
      resolve(image);
    };
    image.onerror = () => {release();reject(new Error('无法读取图片，请选择静态 PNG、JPG 或 WebP 图片。'));};
    image.src=url;
  });
}
function encode(canvas,mime,quality,scope) {
  return new Promise((resolve,reject)=>{
    scope.assertActive();
    const abort=()=>reject(new DOMException('任务已清空','AbortError'));
    scope.signal.addEventListener('abort',abort,{once:true});
    canvas.toBlob(blob=>{
      scope.signal.removeEventListener('abort',abort);
      if(scope.signal.aborted) return;
      if(!blob) reject(new Error('图片编码失败，请降低输出尺寸后重试。'));
      else if(blob.type!==mime) reject(new Error('当前浏览器不支持该输出格式，请选择 PNG 或 JPEG。'));
      else resolve(blob);
    },mime,quality);
  });
}
export async function processImage({file,kind,options,scope,onStatus}) {
  const task = new ResourceScope();
  const release=scope.add(()=>task.clear());
  let pixels;
  try {
    onStatus('正在读取图片');
    const image = await loadImage(file,task); task.assertActive();
    const canvas=document.createElement('canvas');
    task.add(()=>{canvas.width=0;canvas.height=0;});
    const ratio=kind==='background'?1:options.scale/100;
    canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
    const ctx=canvas.getContext('2d',{willReadFrequently:kind==='background'});
    if(kind==='image' && options.format==='jpeg') {ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);}
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    if(kind==='background') {
      onStatus('正在识别白色背景');
      const data=ctx.getImageData(0,0,canvas.width,canvas.height);
      pixels=data.data;
      const worker = new Worker(new URL('./image-worker.js', import.meta.url),{type:'module'});
      const stopWorker=task.add(()=>worker.terminate());
      const result=await new Promise((resolve,reject)=>{
        const abort=()=>reject(new DOMException('任务已清空','AbortError'));
        task.signal.addEventListener('abort',abort,{once:true});
        const finish=()=>{task.signal.removeEventListener('abort',abort);worker.onmessage=null;worker.onerror=null;};
        worker.onmessage=({data:message})=>{finish();if(message.error)reject(new Error(message.error));else resolve(message);};
        worker.onerror=()=>{finish();reject(new Error('图片处理失败，请缩小图片或调整参数。'));};
        worker.postMessage({pixels:pixels.buffer,width:canvas.width,height:canvas.height,options},[pixels.buffer]);
      });
      stopWorker(); task.assertActive();
      pixels=new Uint8ClampedArray(result.pixels);
      ctx.putImageData(new ImageData(pixels,canvas.width,canvas.height),0,0);
    }
    onStatus('正在生成文件');
    const format=kind==='background'?'png':options.format;
    const mime={png:'image/png',jpeg:'image/jpeg',webp:'image/webp'}[format];
    const blob=await encode(canvas,mime,options.quality/100,task);
    task.assertActive();
    return {blob,extension:format==='jpeg'?'jpg':format,mime,width:canvas.width,height:canvas.height};
  } finally {
    if (pixels?.byteLength) pixels.fill(0);
    pixels=null; release();
  }
}

