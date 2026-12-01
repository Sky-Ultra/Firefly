import { categories, quantities, formulas } from './formulas.js';
import { defaultParameters, matchFormula, getSuggestions, evaluateFormula, formatValue, groupTokens, removeOneToken } from './physics.js';
import { drawScene } from './scenes.js';
import { createOrbit, stepOrbit } from './orbit.js';

const $ = selector => document.querySelector(selector);
const categoryById = Object.fromEntries(categories.map(category => [category.id, category]));
const quantityById = Object.fromEntries(quantities.map(quantity => [quantity.id, quantity]));
const formulaById = Object.fromEntries(formulas.map(formula => [formula.id, formula]));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  tokens: [], formula: null,
  parameters: { ...defaultParameters }, positions: {}, manualComposition: false,
  orbit: null,
  tab: 'quantities', quantityCategory: 'all', formulaCategory: 'all',
  quantitySearch: '', formulaSearch: '',
  playing: !prefersReducedMotion, speed: 1, time: 0,
  drag: null, removeDrag: null
};

function parametersFor(formula) {
  const p = { ...defaultParameters };
  if (['centripetal','spring','elastic'].includes(formula.id)) p.r = 4;
  if (formula.id === 'coulomb' || formula.id === 'wire_field') p.r = 0.5;
  if (formula.id === 'schwarzschild') p.M = 1.989e30;
  if (['time_dilation','length_contraction'].includes(formula.id)) p.v = 0.65*p.c;
  if (formula.id === 'temperature') { p.m = 4.65e-26; p.v = 500; }
  if (formula.id === 'debroglie') { p.m = 9.109e-31; p.v = 2e6; }
  if (formula.id === 'photon') p.f = 5e14;
  if (formula.id === 'photoelectric') p.f = 9e14;
  if (formula.id === 'buoyancy') p.vol = 0.024;
  if(formula.scene==='orbit'){
    const circular=Math.sqrt(p.G*p.M/p.r);
    if(formula.id==='orbital')p.v=circular;
    else if(formula.id==='gravitation')p.v=.86*circular;
    else if(formula.id==='escape')p.v=1.44*circular;
  }
  return p;
}

function categoryColor(id) { return categoryById[id]?.color ?? '#6275d6'; }
function setMenuExpanded(expanded) { $('#menu-trigger').setAttribute('aria-expanded', String(expanded)); }
function showToast(message) {
  const toast=$('#toast'); toast.textContent=message;toast.classList.add('show');
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2200);
}
function selectFormula(formula, announce = true) {
  state.formula=formula;
  state.tokens=[...formula.tokens];
  state.parameters=parametersFor(formula);
  state.positions={};state.manualComposition=false;
  state.orbit=formula.scene==='orbit'?createOrbit(state.parameters,formula.id):null;
  state.time=0;
  renderAll();
  if(announce)showReaction(formula.equation,formula.name);
  if(announce) showToast(`已进入「${formula.name}」实验`);
}
function setTokens(tokens) {
  state.tokens=[...tokens];
  const match=matchFormula(state.tokens);
  if(match?.id!==state.formula?.id) {
    state.formula=match;
    if(match){state.parameters=parametersFor(match);state.time=0;state.orbit=match.scene==='orbit'?createOrbit(state.parameters,match.id):null;showReaction(match.equation,match.name);showToast(`发现公式 · ${match.name}`);}
    else {state.orbit=null;clearTimeout(showReaction.timer);$('#reaction-layer').replaceChildren();}
  }
  if(!tokens.length){state.positions={};state.manualComposition=false;state.orbit=null;}
  renderAll();
}
function addToken(id,point=null) {
  if(!quantityById[id]) return;
  const existing=state.tokens.filter(token=>token===id).length;
  if(existing>=6){showToast('同一种物理量最多叠加六次');return;}
  if(!state.manualComposition){
    groupTokens(state.tokens).forEach(({id:tokenId},index)=>{
      state.positions[tokenId]={x:.34+(index%4)*.105,y:.36+Math.floor(index/4)*.17};
    });
  }
  state.manualComposition=true;
  const pos=point??{x:.40+(Object.keys(state.positions).length%3)*.13,y:.39+(Object.keys(state.positions).length%2)*.16};
  if(!state.positions[id])state.positions[id]=pos;
  else if(point)animateFusion(point,state.positions[id],id);
  pulseAt(state.positions[id],categoryColor(quantityById[id].category),existing?20:12);
  setTokens([...state.tokens,id]);
  if(existing) {
    const node=document.querySelector(`.composition-node[data-id="${id}"]`);
    node?.classList.remove('power-impact');void node?.offsetWidth;node?.classList.add('power-impact');
    if(!state.formula)showToast(`${quantityById[id].glyph}${'⁰¹²³⁴⁵⁶'[existing+1]} · 同类量合并`);
  }
}

function removeToken(id,viaTrash=false) {
  if(!state.tokens.includes(id))return;
  const next=removeOneToken(state.tokens,id);
  if(!next.includes(id))delete state.positions[id];
  if(!state.manualComposition&&next.length){
    groupTokens(next).forEach(({id:tokenId},index)=>{
      state.positions[tokenId]={x:.36+(index%4)*.12,y:.38+Math.floor(index/4)*.17};
    });
    state.manualComposition=true;
  }
  setTokens(next);
  if(viaTrash)showToast(`${quantityById[id].name}已移入垃圾桶`);
}

function clearCanvas() {
  state.time=0;
  state.parameters={...defaultParameters};
  setTokens([]);
  $('#effect-layer').replaceChildren();
  $('#reaction-layer').replaceChildren();
  clearTimeout(showReaction.timer);
  showToast('画布已清空，开始新的组合');
}

function pointInRect(x,y,rect){return x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;}

function beginRemoveDrag(event){
  if((event.button!==0&&event.pointerType==='mouse')||event.target.closest('button')||state.removeDrag)return;
  const source=event.currentTarget;
  state.removeDrag={id:source.dataset.id,source,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,moved:false,ghost:null};
  source.setPointerCapture(event.pointerId);
  source.addEventListener('pointermove',moveRemoveDrag);
  source.addEventListener('pointerup',endRemoveDrag);
  source.addEventListener('pointercancel',cancelRemoveDrag);
}

function moveRemoveDrag(event){
  const drag=state.removeDrag;if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>7){
    drag.moved=true;
    drag.ghost=document.createElement('div');drag.ghost.className='drag-ghost removal-ghost';
    drag.ghost.textContent=quantityById[drag.id].glyph;document.body.append(drag.ghost);
    drag.source.classList.add('dragging-source');$('#trash-drop').classList.add('drag-active');
  }
  if(!drag.moved)return;
  drag.ghost.style.left=`${event.clientX}px`;drag.ghost.style.top=`${event.clientY}px`;
  $('#trash-drop').classList.toggle('drop-hot',pointInRect(event.clientX,event.clientY,$('#trash-drop').getBoundingClientRect()));
}

function finishRemoveDrag(event,cancelled=false){
  const drag=state.removeDrag;if(!drag||event.pointerId!==drag.pointerId)return;
  const source=drag.source,trash=$('#trash-drop');
  const dropped=drag.moved&&!cancelled&&pointInRect(event.clientX,event.clientY,trash.getBoundingClientRect());
  source.removeEventListener('pointermove',moveRemoveDrag);
  source.removeEventListener('pointerup',endRemoveDrag);
  source.removeEventListener('pointercancel',cancelRemoveDrag);
  source.classList.remove('dragging-source');drag.ghost?.remove();
  trash.classList.remove('drag-active','drop-hot');state.removeDrag=null;
  if(!dropped)return;
  const stageRect=$('#stage').getBoundingClientRect(),rect=trash.getBoundingClientRect();
  pulseAt({x:(rect.left+rect.width/2-stageRect.left)/stageRect.width,y:(rect.top+rect.height/2-stageRect.top)/stageRect.height},'#ef8354',16);
  trash.classList.remove('deleted');void trash.offsetWidth;trash.classList.add('deleted');
  removeToken(drag.id,true);
}
function endRemoveDrag(event){finishRemoveDrag(event)}
function cancelRemoveDrag(event){finishRemoveDrag(event,true)}

function renderFilters(selector, activeKey, callback) {
  const root=$(selector);
  root.innerHTML=`<button type="button" class="filter-chip ${activeKey==='all'?'active':''}" data-category="all">全部</button>`+
    categories.map(category=>`<button type="button" class="filter-chip ${activeKey===category.id?'active':''}" data-category="${category.id}">${category.label}</button>`).join('');
  root.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>callback(button.dataset.category)));
}

function renderQuantities() {
  renderFilters('#quantity-filters',state.quantityCategory,category=>{state.quantityCategory=category;renderQuantities();});
  const query=state.quantitySearch.trim().toLowerCase();
  const root=$('#quantity-list');
  const sections=categories.map(category=>{
    if(state.quantityCategory!=='all'&&state.quantityCategory!==category.id)return '';
    const items=quantities.filter(q=>q.category===category.id && (!query||`${q.name} ${q.glyph} ${q.id} ${q.unit}`.toLowerCase().includes(query)));
    if(!items.length)return '';
    return `<section class="quantity-group"><div class="group-heading" style="--group-color:${category.color}"><span><i></i>${category.label}</span><small>${items.length} 个量</small></div><div class="quantity-grid">${items.map(q=>`<button type="button" class="quantity-tile ${state.tokens.includes(q.id)?'used':''}" data-id="${q.id}" style="--tile-color:${category.color}" title="${q.name} · ${q.unit}" aria-label="添加 ${q.name}"><span class="quantity-glyph">${q.glyph}</span><span class="quantity-name">${q.name}</span></button>`).join('')}</div></section>`;
  }).join('');
  root.innerHTML=sections||'<div class="empty-list">没有找到这个物理量</div>';
  root.querySelectorAll('.quantity-tile').forEach(tile=>{
    tile.addEventListener('pointerdown',beginDrag);
    tile.addEventListener('click',()=>{
      if(tile.dataset.ignoreClick==='1'){tile.dataset.ignoreClick='';return;}
      addToken(tile.dataset.id);
    });
  });
}

function renderFormulas() {
  renderFilters('#formula-filters',state.formulaCategory,category=>{state.formulaCategory=category;renderFormulas();});
  const query=state.formulaSearch.trim().toLowerCase();
  const visible=formulas.filter(formula=>(state.formulaCategory==='all'||state.formulaCategory===formula.category) && (!query||`${formula.name} ${formula.equation} ${formula.description}`.toLowerCase().includes(query)));
  $('#formula-list').innerHTML=visible.map(formula=>`<button type="button" class="formula-item ${state.formula?.id===formula.id?'active':''}" data-id="${formula.id}" style="--formula-color:${categoryColor(formula.category)}"><i class="formula-color"></i><span class="formula-item-body"><span class="formula-item-title">${formula.name}</span><span class="formula-item-eq">${formula.equation}</span></span><span class="formula-item-arrow">↗</span></button>`).join('')||'<div class="empty-list">没有找到匹配的公式</div>';
  $('#formula-list').querySelectorAll('.formula-item').forEach(button=>button.addEventListener('click',()=>selectFormula(formulaById[button.dataset.id])));
}

function rangeFor(q,formula) {
  if(!formula)return q;
  const overrides={
    r: ['centripetal','coulomb','wire_field'].includes(formula.id)?{min:0.1,max:20,step:0.1}:null,
    M: formula.id==='schwarzschild'?{min:1e29,max:1e32,step:1e29}:null,
    v: ['time_dilation','length_contraction'].includes(formula.id)?{min:0.05*defaultParameters.c,max:0.95*defaultParameters.c,step:0.01*defaultParameters.c}:formula.id==='temperature'?{min:100,max:1500,step:10}:formula.id==='debroglie'?{min:1e5,max:1e7,step:1e5}:null,
    m: formula.id==='temperature'?{min:1e-26,max:1e-25,step:1e-27}:formula.id==='debroglie'?{min:1e-31,max:5e-30,step:1e-31}:null,
    f: ['photon','photoelectric'].includes(formula.id)?{min:1e14,max:1.5e15,step:1e13}:null
  };
  return {...q,...(overrides[q.id]||{})};
}

function smallNumber(value) {
  if(value>=1e5 || (value!==0&&Math.abs(value)<.001))return value.toExponential(2).replace('e+','e');
  return Number(value.toPrecision(4)).toLocaleString('zh-CN',{maximumFractionDigits:3});
}
function renderParameters() {
  const root=$('#parameter-list');
  if(!state.formula){root.innerHTML='<div class="empty-list">先组合出一个公式，再调节它的参数。</div>';return;}
  const ids=[...new Set(state.formula.tokens)];
  if(state.formula.scene==='orbit'&&!ids.includes('v'))ids.push('v');
  root.innerHTML=ids.map(id=>{
    const quantity=quantityById[id],range=rangeFor(quantity,state.formula),value=state.parameters[id];
    if(id==='v'&&state.formula.scene==='orbit'&&!state.formula.tokens.includes('v')){
      const circular=Math.sqrt(state.parameters.G*state.parameters.M/state.parameters.r);
      range.min=Math.min(Math.round(circular*.4),Math.round(value));range.max=Math.max(Math.round(circular*1.7),Math.round(value));range.step=1;
    }
    if(range.min===null)return `<div class="parameter-item"><div class="parameter-row"><span><strong>${quantity.name} <em>${quantity.glyph}</em></strong><small>${quantity.unit} · 物理常量</small></span><span class="parameter-value">${smallNumber(value)}</span></div></div>`;
    return `<div class="parameter-item"><div class="parameter-row"><span><strong>${quantity.name} <em>${quantity.glyph}</em></strong><small>${quantity.unit}</small></span><span class="parameter-value" id="value-${id}">${smallNumber(value)}</span></div><input type="range" data-parameter="${id}" min="${range.min}" max="${range.max}" step="${range.step}" value="${value}" aria-label="${quantity.name}"></div>`;
  }).join('');
  root.querySelectorAll('input[type=range]').forEach(input=>input.addEventListener('input',()=>{
    state.parameters[input.dataset.parameter]=Number(input.value);
    $(`#value-${input.dataset.parameter}`).textContent=smallNumber(Number(input.value));
    if(state.formula.scene==='orbit')state.orbit=createOrbit(state.parameters,state.formula.id);
    renderResult();
  }));
  $('#speed-range').value=String(state.speed);$('#speed-readout').textContent=`${state.speed.toFixed(1)}×`;
}

function renderSelected() {
  const root=$('#selected-tokens');
  $('#selected-area').classList.toggle('empty',!state.tokens.length);
  $('#trash-drop').classList.toggle('empty',!state.tokens.length);
  $('#clear-all-button').disabled=!state.tokens.length;
  root.innerHTML=groupTokens(state.tokens).map(({id,count})=>`<span class="selected-token" data-id="${id}" title="${quantityById[id].name} × ${count} · 拖到垃圾桶删除一个">${quantityById[id].glyph}${count>1?`<sup>${count}</sup>`:''}<button type="button" data-remove="${id}" aria-label="移除一个${quantityById[id].name}">×</button></span>`).join('');
  root.querySelectorAll('[data-remove]').forEach(button=>button.addEventListener('click',()=>removeToken(button.dataset.remove)));
  root.querySelectorAll('.selected-token').forEach(token=>token.addEventListener('pointerdown',beginRemoveDrag));
}

function renderComposition(){
  const root=$('#composition-layer');
  root.classList.toggle('solved',!!state.formula);
  root.innerHTML=state.manualComposition?groupTokens(state.tokens).map(({id,count})=>{
    const pos=state.positions[id]??{x:.5,y:.5},q=quantityById[id];
    return `<div class="composition-node" data-id="${id}" style="--node-x:${pos.x*100}%;--node-y:${pos.y*100}%;--node-color:${categoryColor(q.category)}" title="${q.name} × ${count} · 拖到垃圾桶删除一个"><span>${q.glyph}${count>1?`<sup>${count}</sup>`:''}</span><small>${q.name}</small></div>`;
  }).join(''):'';
  root.querySelectorAll('.composition-node').forEach(node=>node.addEventListener('pointerdown',beginRemoveDrag));
}

function renderResult() {
  const result=state.formula?evaluateFormula(state.formula,state.parameters):null;
  $('#formula-result').textContent=result?`${formatValue(result.value)} ${result.unit}`:'等待组合';
}
function renderHud() {
  const formula=state.formula;
  $('#formula-hud').classList.toggle('empty',!state.tokens.length);
  $('#scene-badge').classList.toggle('empty',!state.tokens.length);
  const index=formula?formulas.indexOf(formula)+1:0;
  $('#formula-title').textContent=formula?.name??(state.tokens.length?'继续组合':'从一个物理量开始');
  $('#formula-equation').textContent=formula?.equation??'∑ 物理量 → 现象';
  $('#formula-description').textContent=formula?.description??(state.tokens.length?'添加建议的物理量，让公式完整。':'把不同的量放进画布，看看会发生什么。');
  $('#hud-num').textContent=String(index).padStart(2,'0');
  $('#badge-index').textContent=`${String(index).padStart(2,'0')} / ${formulas.length}`;
  $('#scene-category').textContent=categoryById[formula?.category]?.label??'等待发现';
  $('#scene-badge').style.setProperty('--badge-color',categoryColor(formula?.category));
  renderResult();
  const suggestions=state.tokens.length&&!formula?getSuggestions(state.tokens,3):[];
  const root=$('#hud-suggestions');
  root.classList.toggle('visible',suggestions.length>0);
  root.innerHTML=suggestions.map(({formula,missing})=>`<button type="button" class="suggestion-chip" data-formula="${formula.id}">＋ ${missing.map(id=>quantityById[id].glyph).join(' ')} → ${formula.name}</button>`).join('');
  root.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>selectFormula(formulaById[button.dataset.formula])));
}
function renderAll(){renderSelected();renderComposition();renderQuantities();renderFormulas();renderParameters();renderHud();}

function pulseAt(pos,color,count=12){
  if(prefersReducedMotion)return;
  const layer=$('#effect-layer'),rect=$('#stage').getBoundingClientRect();
  const x=pos.x*rect.width,y=pos.y*rect.height;
  const ring=document.createElement('span');ring.className='impact-ring';ring.style.cssText=`left:${x}px;top:${y}px;border-color:${color}`;layer.append(ring);
  ring.animate([{transform:'translate(-50%,-50%) scale(.15)',opacity:1},{transform:'translate(-50%,-50%) scale(2.9)',opacity:0}],{duration:650,easing:'cubic-bezier(.12,.6,.2,1)'}).onfinish=()=>ring.remove();
  for(let i=0;i<count;i++){
    const spark=document.createElement('span');spark.className='impact-spark';spark.style.cssText=`left:${x}px;top:${y}px;background:${color}`;layer.append(spark);
    const angle=i*2*Math.PI/count+(i%3)*.08,distance=28+(i%4)*13;
    spark.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:.9},{transform:`translate(calc(-50% + ${Math.cos(angle)*distance}px),calc(-50% + ${Math.sin(angle)*distance}px)) scale(.1)`,opacity:0}],{duration:500+i%4*70,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>spark.remove();
  }
}
function animateFusion(from,to,id){
  if(prefersReducedMotion)return;
  const layer=$('#effect-layer'),rect=$('#stage').getBoundingClientRect();
  const fly=document.createElement('span');fly.className='fusion-fly';fly.textContent=quantityById[id].glyph;
  fly.style.cssText=`left:${from.x*rect.width}px;top:${from.y*rect.height}px;color:${categoryColor(quantityById[id].category)}`;
  layer.append(fly);
  fly.animate([{transform:'translate(-50%,-50%) scale(1.15)',opacity:1},{transform:`translate(calc(-50% + ${(to.x-from.x)*rect.width}px),calc(-50% + ${(to.y-from.y)*rect.height}px)) scale(.25)`,opacity:.4}],{duration:430,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>fly.remove();
}
function showReaction(equation,name){
  const root=$('#reaction-layer');root.replaceChildren();
  if(state.manualComposition&&!prefersReducedMotion){
    const rect=$('#stage').getBoundingClientRect();
    groupTokens(state.tokens).forEach(({id,count},index)=>{
      const pos=state.positions[id];if(!pos)return;
      const fly=document.createElement('span');fly.className='fusion-fly';fly.textContent=quantityById[id].glyph+(count>1?String(count):'');
      fly.style.cssText=`left:${pos.x*rect.width}px;top:${pos.y*rect.height}px;color:${categoryColor(quantityById[id].category)}`;
      $('#effect-layer').append(fly);
      fly.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${(.5-pos.x)*rect.width}px),calc(-50% + ${(.46-pos.y)*rect.height}px)) scale(.28)`,opacity:0}],{duration:520+index*45,easing:'cubic-bezier(.22,.72,.25,1)'}).onfinish=()=>fly.remove();
    });
  }
  if(['mass_energy','centripetal','crossed','blackhole','kinetic','electric_force','joule','capacitor','photoelectric','time_dilation','length_contraction'].includes(state.formula?.scene)){
    pulseAt({x:.50,y:.46},categoryColor(state.formula?.category),24);
    return;
  }
  const card=document.createElement('div');card.className='reaction-card';
  const kicker=document.createElement('span');kicker.textContent='公式已组合';
  const title=document.createElement('strong');title.textContent=equation;
  const detail=document.createElement('small');detail.textContent=name;
  card.append(kicker,title,detail);root.append(card);
  pulseAt({x:.50,y:.46},categoryColor(state.formula?.category),24);
  clearTimeout(showReaction.timer);
  showReaction.timer=setTimeout(()=>card.remove(),prefersReducedMotion?700:1500);
}

function beginDrag(event) {
  if(event.button!==0 && event.pointerType==='mouse')return;
  const tile=event.currentTarget,id=tile.dataset.id;
  const drag={id,startX:event.clientX,startY:event.clientY,moved:false,ghost:null,pointerId:event.pointerId};
  state.drag=drag;tile.setPointerCapture(event.pointerId);
  tile.addEventListener('pointermove',moveDrag);
  tile.addEventListener('pointerup',endDrag,{once:true});
  tile.addEventListener('pointercancel',cancelDrag,{once:true});
}
function moveDrag(event) {
  const drag=state.drag;if(!drag||event.pointerId!==drag.pointerId)return;
  if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>7){
    drag.moved=true;drag.ghost=document.createElement('div');drag.ghost.className='drag-ghost';drag.ghost.textContent=quantityById[drag.id].glyph;document.body.append(drag.ghost);$('#menu').classList.add('dragging');
  }
  if(!drag.moved)return;
  drag.ghost.style.left=`${event.clientX}px`;drag.ghost.style.top=`${event.clientY}px`;
  const rect=$('#stage').getBoundingClientRect();
  const overTrash=!$('#trash-drop').classList.contains('empty')&&pointInRect(event.clientX,event.clientY,$('#trash-drop').getBoundingClientRect());
  $('#stage').classList.toggle('drag-over',pointInRect(event.clientX,event.clientY,rect)&&!overTrash);
}
function finishDrag(event,cancelled=false) {
  const drag=state.drag;if(!drag)return;
  event.currentTarget.removeEventListener('pointermove',moveDrag);
  drag.ghost?.remove();$('#menu').classList.remove('dragging');$('#stage').classList.remove('drag-over');state.drag=null;
  if(cancelled)return;
  if(!drag.moved)return;
  const tile=event.currentTarget;
  tile.dataset.ignoreClick='1';
  setTimeout(()=>{tile.dataset.ignoreClick='';},120);
  const rect=$('#stage').getBoundingClientRect();
  const overTrash=!$('#trash-drop').classList.contains('empty')&&pointInRect(event.clientX,event.clientY,$('#trash-drop').getBoundingClientRect());
  if(pointInRect(event.clientX,event.clientY,rect)&&!overTrash)addToken(drag.id,{x:(event.clientX-rect.left)/rect.width,y:(event.clientY-rect.top)/rect.height});
}
function endDrag(event){finishDrag(event)}
function cancelDrag(event){finishDrag(event,true)}

function setupMenu() {
  const menu=$('#menu'),trigger=$('#menu-trigger');
  menu.addEventListener('mouseenter',()=>setMenuExpanded(true));
  menu.addEventListener('mouseleave',()=>{if(!state.drag&&!menu.classList.contains('open'))setMenuExpanded(false);});
  trigger.addEventListener('click',()=>{const open=!menu.classList.contains('open');menu.classList.toggle('open',open);setMenuExpanded(open);});
  document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target)){menu.classList.remove('open');setMenuExpanded(false);}});
  document.querySelectorAll('.panel-tab').forEach(button=>button.addEventListener('click',()=>{
    state.tab=button.dataset.tab;
    document.querySelectorAll('.panel-tab').forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',String(active));});
    document.querySelectorAll('.panel-view').forEach(view=>view.classList.toggle('active',view.id===`view-${state.tab}`));
  }));
  $('#quantity-search').addEventListener('input',event=>{state.quantitySearch=event.target.value;renderQuantities();});
  $('#formula-search').addEventListener('input',event=>{state.formulaSearch=event.target.value;renderFormulas();});
}
function setupControls() {
  $('#menu-count').textContent=quantities.length;
  document.querySelector('.panel-foot span:last-child').textContent=`${formulas.length} 个公式 · ${new Set(formulas.map(formula=>formula.scene)).size} 种场景`;
  $('#clear-tokens').addEventListener('click',clearCanvas);
  $('#clear-all-button').addEventListener('click',clearCanvas);
  $('#trash-drop').addEventListener('click',()=>showToast('拖动已加入的物理量到这里，可删除一个'));
  $('#play-toggle').addEventListener('click',togglePlayback);
  $('#reset-button').addEventListener('click',resetSimulation);
  $('#random-button').addEventListener('click',()=>{
    const candidates=formulas.filter(formula=>formula.id!==state.formula?.id);
    selectFormula(candidates[Math.floor(Math.random()*candidates.length)]);
  });
  $('#speed-range').addEventListener('input',event=>{state.speed=Number(event.target.value);$('#speed-readout').textContent=`${state.speed.toFixed(1)}×`;});
  $('#grid-toggle').addEventListener('change',event=>$('#stage').classList.toggle('grid-off',!event.target.checked));
  $('#reset-parameters').addEventListener('click',()=>{if(!state.formula)return;state.parameters=parametersFor(state.formula);resetSimulation();renderParameters();renderResult();showToast('参数已重置');});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){$('#menu').classList.remove('open');setMenuExpanded(false);return;}
    if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName))return;
    if(event.code==='Space'){event.preventDefault();togglePlayback();}
    if(event.key.toLowerCase()==='r')resetSimulation();
  });
  updatePlayButton();
}
function togglePlayback(){state.playing=!state.playing;updatePlayButton();}
function resetSimulation(){state.time=0;state.orbit=state.formula?.scene==='orbit'?createOrbit(state.parameters,state.formula.id):null;showToast('模拟已重新开始');}
function updatePlayButton(){$('#play-icon').textContent=state.playing?'Ⅱ':'▶';$('#play-toggle').setAttribute('aria-label',state.playing?'暂停模拟':'播放模拟');}

const canvas=$('#scene'),ctx=canvas.getContext('2d');
let sceneWidth=0,sceneHeight=0,lastFrame=0;
function resizeCanvas(){
  const rect=$('#stage').getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
  sceneWidth=rect.width;sceneHeight=rect.height;
  canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
new ResizeObserver(resizeCanvas).observe($('#stage'));
function frame(timestamp){
  requestAnimationFrame(frame);
  if(timestamp-lastFrame<16)return;
  const dt=Math.min((timestamp-lastFrame)/1000,.05);lastFrame=timestamp;
  if(state.playing){
    state.time+=dt*state.speed;
    if(state.orbit){
      let remaining=dt*state.speed*.92;
      while(remaining>0){const step=Math.min(remaining,1/120);stepOrbit(state.orbit,step);remaining-=step;}
      const distance=Math.hypot(state.orbit.x,state.orbit.y);
      if(distance>3.6||distance<.22)state.orbit=createOrbit(state.parameters,state.formula.id);
    }
  }
  if(sceneWidth&&sceneHeight)drawScene(ctx,sceneWidth,sceneHeight,state.time,state.formula,state.parameters,state.orbit);
}

setupMenu();setupControls();renderAll();resizeCanvas();requestAnimationFrame(frame);
