import { ResourceScope } from './session.js';
import { createMediaEngine } from './media-engine.js';
import { videoDimensions } from './media-config.js';
import { loadImage, processImage } from './image-pipeline.js';
import { validateStaticImage } from './image-format.js';
const $ = id => document.getElementById(id);
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const tools = {
  video:{title:'视频压缩',eyebrow:'01 / VIDEO',description:'体积小一点，分享轻松一点。画质与分辨率，由你决定。',accept:'.mp4,.mov,.webm,.mkv,.avi,.m4v',formats:'MP4、MOV、WebM、MKV、AVI · 最大 300 MB',extension:'MP4',icon:'video'},
  image:{title:'图片压缩',eyebrow:'02 / IMAGE',description:'为图片减轻负担。调整尺寸、画质和输出格式。',accept:'.png,.jpg,.jpeg,.webp',formats:'静态 PNG、JPG、WebP · 最大 40 MB / 1200 万像素',extension:'WEBP',icon:'image'},
  background:{title:'去除白底',eyebrow:'03 / CUTOUT',description:'把白底留在过去，让表情包融入每一次聊天。',accept:'.png,.jpg,.jpeg,.webp',formats:'静态 PNG、JPG、WebP · 输出透明 PNG',extension:'PNG',icon:'cutout'},
  audio:{title:'音频压缩',eyebrow:'04 / AUDIO',description:'让声音轻装出发。选择合适码率，保留需要的听感。',accept:'.mp3,.wav,.m4a,.aac,.flac,.ogg,.opus,.aiff,.wma',formats:'MP3、WAV、M4A、FLAC、OGG 等 · 最大 300 MB',extension:'MP3',icon:'audio'}
};
let kind='video', generation=0, scope=new ResourceScope(), outputScope=null;
let state={file:null,meta:null,result:null,resultURL:null,busy:false,loading:false};
const byteSize = size => size<1024?`${size} B`:size<1024**2?`${(size/1024).toFixed(1)} KB`:`${(size/1024**2).toFixed(2)} MB`;
const duration = n => Number.isFinite(n)?`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`:'';
function message(text,type='') { $('message').textContent=text; $('message').className=`message ${type}`; $('message').hidden=!text; }
function range(name,label,value,min,max,left,right,unit='%') {
  return `<div class="setting"><label for="${name}">${label}<span class="value-unit"><input id="${name}-number" type="number" min="${min}" max="${max}" value="${value}" aria-label="${label}数值"><span>${unit}</span></span></label><input id="${name}" type="range" min="${min}" max="${max}" value="${value}"><div class="range-labels"><span>${left}</span><span>${right}</span></div></div>`;
}
function settings() {
  let html='';
  if(kind==='video'||kind==='image') {
    html+=range('scale','分辨率比例',kind==='video'?75:100,10,100,'更小尺寸','原始尺寸');
    html+='<div class="setting-spec"><span>预计输出尺寸</span><strong id="dimensions">添加文件后显示</strong></div><div class="setting-divider"></div>';
    html+=range('quality',kind==='video'?'输出画质':'图像质量',kind==='video'?65:80,0,100,'更小体积','更清晰','');
    if(kind==='video') html+='<p class="setting-note">分辨率与画质分别调节。建议先用默认值，再根据结果调整。</p><div class="setting-divider"></div><div class="setting"><label class="check-row"><input type="checkbox" id="muted">移除音轨</label></div><div class="setting-spec"><span>输出编码</span><strong>H.264 / AAC</strong></div>';
    else html+='<div class="setting"><label for="format">输出格式</label><select id="format"><option value="webp">WebP · 推荐，支持透明</option><option value="jpeg">JPEG · 通用，白色背景</option><option value="png">PNG · 无损，支持透明</option></select><p id="format-note">WebP 通常适合网页与日常分享。</p></div><p class="setting-note">仅支持静态图片；动图请先导出为静态图片。</p>';
  }
  if(kind==='background') {
    html+=range('threshold','白色容差',24,0,120,'仅纯白','包含灰白','');
    html+=range('softness','边缘柔和',15,0,40,'边缘清晰','柔和过渡','');
    html+='<div class="setting"><label for="mode">去除范围</label><select id="mode"><option value="edge">边缘连通 · 保护内部白色</option><option value="all">全图白色 · 包含内部区域</option></select><p>默认从边缘识别白底，保留封闭的白色细节。主体与白底连在一起时，无法可靠区分。</p></div><div class="setting"><label class="check-row"><input id="decontaminate" type="checkbox" checked>减少边缘白色杂边</label></div><p class="setting-note">适合白底表情包、插画与图标。非语义抠图；内部封闭白底可试「全图白色」。</p>';
  }
  if(kind==='audio') html='<div class="setting"><label for="bitrate">输出码率</label><select id="bitrate"><option value="64">64 kbps · 语音录音</option><option value="96">96 kbps · 播客、访谈</option><option value="128" selected>128 kbps · 日常听感</option><option value="192">192 kbps · 音乐</option><option value="256">256 kbps · 较高音质</option><option value="320">320 kbps · 高音质</option></select><p>码率越低，体积通常越小。已经压缩过的音频可能无法继续缩小。</p></div><div class="setting-divider"></div><div class="setting-spec"><span>输出格式</span><strong>MP3</strong></div><p class="setting-note">保留第一条音轨；输出不保留封面和来源元数据。</p>';
  $('settings-body').innerHTML=html;
  $('output-badge').textContent=tools[kind].extension;
  $('process-button').innerHTML=(kind==='background'?'去除白底':'开始压缩')+icon('arrow');
  $('settings-body').querySelectorAll('input[type=range]').forEach(slider=>{
    const numeric=$(`${slider.id}-number`);
    slider.addEventListener('input',()=>{numeric.value=slider.value;parametersChanged();});
    numeric.addEventListener('change',()=>{
      let value=Number(numeric.value);if(!Number.isFinite(value))value=Number(slider.defaultValue);
      value=Math.round(Math.min(Number(slider.max),Math.max(Number(slider.min),value)));
      slider.value=numeric.value=String(value);parametersChanged();
    });
  });
  $('settings-body').querySelectorAll('select,input[type=checkbox]').forEach(input=>input.addEventListener('change',parametersChanged));
}
function options() {
  const result={};
  for(const name of ['scale','quality','threshold','softness','bitrate']) if($(name)) result[name]=Number($(name).value);
  for(const name of ['format','mode']) if($(name))result[name]=$(name).value;
  for(const name of ['muted','decontaminate'])if($(name))result[name]=$(name).checked;
  return result;
}
function updateDimensions() {
  if(!$('dimensions')) return;
  if(!state.meta?.width) {$('dimensions').textContent=state.file?'编码时读取尺寸':'添加文件后显示';return;}
  const scale=Number($('scale').value);
  try {
    const size=kind==='video'?videoDimensions(state.meta.width,state.meta.height,scale):{width:Math.max(1,Math.round(state.meta.width*scale/100)),height:Math.max(1,Math.round(state.meta.height*scale/100))};
    $('dimensions').textContent=`${size.width} × ${size.height} px`;
  } catch {$('dimensions').textContent='尺寸超出支持范围';}
}
function parametersChanged() {
  updateDimensions();
  if($('format')) {
    $('output-badge').textContent=$('format').value.toUpperCase();
    $('quality').disabled=$('quality-number').disabled=$('format').value==='png';
    $('format-note').textContent={png:'PNG 为无损编码，质量滑块不生效；可缩小尺寸减少体积。',jpeg:'透明区域会转换为白色，适合照片。',webp:'WebP 通常适合网页与日常分享。'}[$('format').value];
  }
  if(state.result) message('参数已修改。点击处理按钮生成新的结果，当前下载仍是上一次结果。');
}
function updateAction() {
  $('process-button').disabled=!state.file||state.busy||state.loading;
  $('action-help').textContent=state.busy?'处理时间取决于文件大小与电脑性能':state.loading?'正在读取文件信息':state.file?'文件在浏览器内处理，不会上传':'先添加一个文件，再开始处理';
  document.body.classList.toggle('busy',state.busy);
  $('settings-body').querySelectorAll('input,select').forEach(el=>el.disabled=state.busy);
  if(!state.busy&&$('format')?.value==='png')$('quality').disabled=$('quality-number').disabled=true;
}
function clear({notify=false,resetSettings=true}={}) {
  generation++;
  scope.clear();outputScope?.clear();outputScope=null;
  state={file:null,meta:null,result:null,resultURL:null,busy:false,loading:false};
  scope=new ResourceScope();
  $('previews').replaceChildren();
  $('file-input').value='';
  $('file-name').textContent=$('file-details').textContent='';
  $('result-note').textContent=$('savings').textContent='';
  $('original-size').textContent=$('output-size').textContent='';
  $('progress-status').textContent='';$('progress-number').textContent='';$('job-progress').removeAttribute('value');
  $('loaded-area').hidden=true;$('dropzone').hidden=false;$('progress-area').hidden=true;$('result-area').hidden=true;
  $('file-count').textContent='尚未添加文件';$('session-state').textContent=notify?'已清空 · 当前无文件':'当前无文件';
  if(resetSettings)settings();
  updateAction();message(notify?'已清空当前文件、结果与处理资源。你下载的文件不受影响。':'',notify?'success':'');
}
function changeTool(next) {
  if(next===kind)return;
  clear({resetSettings:false});kind=next;
  document.querySelectorAll('[data-tool]').forEach(b=>{b.classList.toggle('active',b.dataset.tool===kind);if(b.dataset.tool===kind)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  const config=tools[kind];
  $('tool-title').textContent=$('breadcrumb-current').textContent=config.title;
  $('tool-eyebrow').textContent=config.eyebrow;$('tool-description').textContent=config.description;
  $('accepted-formats').textContent=config.formats;$('file-extension').textContent=config.extension;
  $('drop-icon').innerHTML=$('loaded-icon').innerHTML=`<use href="#i-${config.icon}"/>`;
  $('file-input').accept=config.accept;settings();updateAction();
}
function loadMediaMetadata(file,currentScope,media) {
  return new Promise((resolve,reject)=>{
    currentScope.assertActive();
    const url=currentScope.url(file);
    const abort=()=>{finish();reject(new DOMException('任务已清空','AbortError'));};
    const finish=()=>{clearTimeout(timer);media.onloadedmetadata=null;media.onerror=null;currentScope.signal.removeEventListener('abort',abort);};
    const timer=setTimeout(()=>{finish();resolve(null);},8000);
    currentScope.add(()=>{finish();media.pause();media.removeAttribute('src');media.load();});
    currentScope.signal.addEventListener('abort',abort,{once:true});
    media.onloadedmetadata=()=>{finish();resolve({width:media.videoWidth,height:media.videoHeight,duration:media.duration});};
    media.onerror=()=>{finish();resolve(null);};
    media.preload='metadata';media.src=url;
  });
}
function fallbackPreview() {
  const fallback=document.createElement('div');fallback.className='preview-fallback';
  fallback.innerHTML=icon(tools[kind].icon)+'浏览器无法直接预览此格式<br>仍可尝试使用本地引擎处理';
  $('previews').replaceChildren(fallback);
}
function imagePreview(url,label) {
  const frame=document.createElement('div');frame.className='image-preview';
  const caption=document.createElement('span');caption.textContent=label;
  const mat=document.createElement('div');mat.className='image-mat';
  const image=new Image();image.alt=label;image.src=url;
  mat.append(image);frame.append(caption,mat);return frame;
}
async function chooseFile(file) {
  if(!file)return;
  clear({resetSettings:false});
  const current=generation,currentScope=scope;
  const valid=new RegExp(`\\.(${kind==='video'?'mp4|mov|webm|mkv|avi|m4v':kind==='audio'?'mp3|wav|m4a|aac|flac|ogg|opus|aiff|wma':'png|jpe?g|webp'})$`,'i');
  if(!valid.test(file.name)){message(`请选择受支持的${kind==='video'?'视频':kind==='audio'?'音频':'静态图片'}格式。`);return;}
  const limit=(kind==='image'||kind==='background'?40:300)*1024**2;
  if(!file.size||file.size>limit){message(`文件为空或超过 ${limit/1024**2} MB 上限。`);return;}
  state.file=file;state.loading=true;
  $('dropzone').hidden=true;$('loaded-area').hidden=false;
  $('file-name').textContent=file.name;$('file-details').textContent=byteSize(file.size);
  $('file-count').textContent='1 个文件';$('session-state').textContent='文件仅在当前浏览器';
  updateAction();
  try {
    if(kind==='image'||kind==='background') {
      await validateStaticImage(file,currentScope.signal);currentScope.assertActive();
      const image=await loadImage(file,currentScope);currentScope.assertActive();
      state.meta={width:image.naturalWidth,height:image.naturalHeight};
      $('previews').replaceChildren(imagePreview(image.src,'原图'));
      currentScope.add(()=>{$('previews').querySelectorAll('img').forEach(img=>img.removeAttribute('src'));});
    } else {
      const media=document.createElement(kind==='video'?'video':'audio');media.controls=true;media.playsInline=true;
      $('previews').replaceChildren(media);
      state.meta=await loadMediaMetadata(file,currentScope,media);currentScope.assertActive();
      if(!state.meta)fallbackPreview();
    }
    if(current!==generation)return;
    const parts=[byteSize(file.size)];
    if(state.meta?.width)parts.push(`${state.meta.width} × ${state.meta.height}`);
    if(state.meta?.duration)parts.push(duration(state.meta.duration));
    $('file-details').textContent=parts.join(' · ');
    state.loading=false;updateDimensions();updateAction();
    if((kind==='video'||kind==='audio')&&file.size>100*1024**2)message('文件较大，浏览器可能需要较多内存。若失败，请先用较短片段处理。');
  } catch(error) {
    if(current!==generation||error.name==='AbortError')return;
    clear({resetSettings:false});message(error.message);
  }
}
async function process() {
  if(!state.file||state.busy||state.loading)return;
  const current=generation,currentScope=scope,selectedKind=kind;
  let file=state.file;
  const selectedOptions=options();
  outputScope?.clear();outputScope=null;state.result=state.resultURL=null;
  $('result-area').hidden=true;message('');
  state.busy=true;updateAction();
  $('progress-area').hidden=false;$('job-progress').removeAttribute('value');$('progress-number').textContent='';
  $('session-state').textContent='正在本地处理';
  const onStatus=text=>{if(current===generation)$('progress-status').textContent=text;};
  const onProgress=value=>{if(current===generation){$('job-progress').value=Math.round(value*100);$('progress-number').textContent=`${Math.round(value*100)}%`;}};
  let releaseEngine;
  try {
    let result;
    if(selectedKind==='video'||selectedKind==='audio') {
      // Stop decoder playback while encoding, and release compressed-output previews.
      $('previews').querySelectorAll('video,audio').forEach(media=>media.pause());
      const engine=createMediaEngine({onStatus,onProgress});
      releaseEngine=currentScope.add(()=>engine.dispose());
      result=await engine.compress({file,kind:selectedKind,options:selectedOptions,signal:currentScope.signal});
    } else result=await processImage({file,kind:selectedKind,options:selectedOptions,scope:currentScope,onStatus});
    currentScope.assertActive();if(current!==generation)return;
    outputScope=new ResourceScope();currentScope.add(()=>outputScope?.clear());
    state.result=result;state.resultURL=outputScope.url(result.blob);
    $('original-size').textContent=byteSize(file.size);$('output-size').textContent=byteSize(result.blob.size);
    const saved=(1-result.blob.size/file.size)*100;
    $('savings').textContent=saved>=0?`减少 ${saved.toFixed(1)}%`:`增大 ${(-saved).toFixed(1)}%`;
    $('result-note').textContent=selectedKind==='background'?'输出为透明 PNG，棋盘格表示透明区域。透明 PNG 可能比原图更大。':saved<0?'原文件可能已经充分压缩。当前输出更大，可降低画质、尺寸或码率后重试。':`输出 ${result.extension.toUpperCase()}，可直接下载到电脑。`;
    if(selectedKind==='background'||selectedKind==='image') {
      if(selectedKind==='background') {
        const originalURL=currentScope.url(file);
        $('previews').replaceChildren(imagePreview(originalURL,'原图'),imagePreview(state.resultURL,'处理后 · 透明 PNG'));
      } else $('previews').replaceChildren(imagePreview(state.resultURL,'压缩后的图片'));
      const imgs=[...$('previews').querySelectorAll('img')];outputScope.add(()=>imgs.forEach(img=>img.removeAttribute('src')));
    } else {
      const media=document.createElement(selectedKind==='video'?'video':'audio');media.controls=true;media.playsInline=true;media.src=state.resultURL;
      outputScope.add(()=>{media.pause();media.removeAttribute('src');media.load();});
      $('previews').replaceChildren(media);
    }
    $('result-area').hidden=false;$('session-state').textContent='结果已就绪 · 下载后可清空';
  } catch(error) {
    if(current!==generation||error.name==='AbortError')return;
    message(error.message||'处理失败，请换一个文件重试。');$('session-state').textContent='处理未完成 · 可重试或清空';
  } finally {
    file=null;releaseEngine?.();
    if(current===generation){state.busy=false;$('progress-area').hidden=true;updateAction();}
  }
}
$('clear-button').addEventListener('click',()=>clear({notify:true}));
$('process-button').addEventListener('click',process);
$('download-button').addEventListener('click',()=>{
  if(!state.result||!state.file)return;
  const anchor=document.createElement('a');anchor.href=state.resultURL;
  anchor.download=state.file.name.replace(/\.[^.]+$/,'')+(kind==='background'?'-透明':'-轻件')+'.'+state.result.extension;
  document.body.append(anchor);anchor.click();anchor.removeAttribute('href');anchor.remove();
  message('已发起下载，请在浏览器下载列表中确认。完成后可点击「清空全部」。','success');
});
$('file-input').accept=tools[kind].accept;
$('file-input').addEventListener('change',()=>{const file=$('file-input').files[0];$('file-input').value='';chooseFile(file);});
$('dropzone').addEventListener('click',()=>$('file-input').click());
$('dropzone').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();$('file-input').click();}});
$('replace-button').addEventListener('click',()=>$('file-input').click());
['dragenter','dragover'].forEach(name=>$('dropzone').addEventListener(name,event=>{event.preventDefault();$('dropzone').classList.add('dragover');}));
['dragleave','drop'].forEach(name=>$('dropzone').addEventListener(name,event=>{event.preventDefault();$('dropzone').classList.remove('dragover');}));
$('dropzone').addEventListener('drop',event=>{const file=event.dataTransfer.files[0];if(event.dataTransfer.files.length>1)message('每次处理一个文件，仅选择了第一个文件。');chooseFile(file);});
window.addEventListener('dragover',event=>event.preventDefault());window.addEventListener('drop',event=>event.preventDefault());
document.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>changeTool(button.dataset.tool)));
const dialog=$('privacy-dialog');
for(const id of ['privacy-open','privacy-footer'])$(id).addEventListener('click',()=>dialog.showModal());
$('privacy-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
window.addEventListener('pagehide',()=>clear({resetSettings:false}));
window.addEventListener('pageshow',event=>{if(event.persisted)clear({notify:true});});
settings();updateAction();



