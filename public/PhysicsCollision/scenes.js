import { centripetalMotion, blastParticle, electricPhase, chargedMotion, photoelectricYield, relativisticScale } from './effects.js';

const TAU = Math.PI * 2;
const ink = '#24395a';
const blue = '#6275d6';
const coral = '#ef8354';
const mint = '#3b9a94';
const gold = '#d6a347';

function line(ctx, points, color = ink, width = 2, dash = []) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}
function circle(ctx, x, y, r, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.arc(x,y,r,0,TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth=width; ctx.strokeStyle=stroke; ctx.stroke(); }
}
function label(ctx, text, x, y, size = 15, color = ink, align = 'center') {
  ctx.fillStyle=color; ctx.font=`500 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign=align; ctx.fillText(text,x,y);
}
function arrow(ctx, x1,y1,x2,y2,color=ink,width=2,head=9) {
  line(ctx,[[x1,y1],[x2,y2]],color,width);
  const a=Math.atan2(y2-y1,x2-x1);
  line(ctx,[[x2-head*Math.cos(a-0.48),y2-head*Math.sin(a-0.48)],[x2,y2],[x2-head*Math.cos(a+0.48),y2-head*Math.sin(a+0.48)]],color,width);
}
function pill(ctx, text, x, y, bg, fg=ink) {
  ctx.font='600 12px system-ui, sans-serif'; const tw=ctx.measureText(text).width;
  ctx.fillStyle=bg; ctx.beginPath(); ctx.roundRect(x-tw/2-12,y-15,tw+24,28,14); ctx.fill();
  ctx.fillStyle=fg; ctx.textAlign='center'; ctx.fillText(text,x,y+4);
}
function glow(ctx,x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,1,x,y,r); g.addColorStop(0,color); g.addColorStop(1,'transparent');
  ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);
}
function dottedOrbit(ctx,x,y,rx,ry,color=blue) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,-0.2,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash([5,7]);ctx.stroke();ctx.setLineDash([]);
}
function particle(ctx,x,y,r=8,color=coral) {
  glow(ctx,x,y,r*5,color+'35'); circle(ctx,x,y,r,'#fff',color,2); circle(ctx,x,y,r*0.42,color);
}

function kinetic(ctx,w,h,t,p){
  const ground=h*.66,speed=Math.max(.35,Math.min(2.6,p.v/12)),progress=(t*.18*speed)%1,x=w*(.13+progress*.74);
  line(ctx,[[w*.12,ground],[w*.88,ground]],'#aabbd2',2);
  for(let i=1;i<=18;i++){
    const dx=i*(8+speed*7),alpha=Math.max(.05,.38-i*.018);
    circle(ctx,x-dx,ground-27,Math.max(1,4-i*.14),`rgba(239,131,84,${alpha})`);
  }
  glow(ctx,x,ground-31,65*speed,'#ef835442');
  circle(ctx,x,ground-31,31,'#fff8f2',coral,2.5);label(ctx,'m',x,ground-20,31,coral);
  arrow(ctx,x+42,ground-30,Math.min(w*.89,x+42+48+speed*39),ground-30,blue,2.5,10);
  const energy=.5*p.m*p.v*p.v,fill=Math.max(.08,Math.min(1,energy/350));
  ctx.fillStyle='#e9edf9';ctx.beginPath();ctx.roundRect(w*.27,h*.77,w*.45,13,7);ctx.fill();
  ctx.fillStyle=coral;ctx.beginPath();ctx.roundRect(w*.27,h*.77,w*.45*fill,13,7);ctx.fill();
  label(ctx,'Eₖ ∝ v²',w*.5,h*.76,24,coral);pill(ctx,'速度加倍 · 动能变为四倍',w*.5,h*.18,'#fff2eb',coral);
}

function centripetal(ctx,w,h,t,p){
  const x=w*.51,y=h*.51,R=Math.min(w,h)*Math.max(.19,Math.min(.31,.26*Math.sqrt(p.r/4)));
  const {angle,force}=centripetalMotion(t,p),a=angle-Math.PI/2;
  glow(ctx,x,y,R*1.2,'#7c8ddd19');
  ctx.beginPath();ctx.arc(x,y,R,0,TAU);ctx.strokeStyle='#9eabde';ctx.lineWidth=2;ctx.setLineDash([5,8]);ctx.stroke();ctx.setLineDash([]);
  circle(ctx,x,y,5,blue);label(ctx,'圆心',x,y+29,15,blue);
  const sx=x+R*Math.cos(a),sy=y+R*Math.sin(a);
  ctx.beginPath();ctx.arc(x,y,R,a-.65,a);ctx.strokeStyle='#ef8354';ctx.lineWidth=3;ctx.stroke();
  const cardW=82,cardH=73;
  ctx.save();ctx.shadowColor='#40568b28';ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.strokeStyle=coral;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.roundRect(sx-cardW/2,sy-cardH/2,cardW,cardH,18);ctx.fill();ctx.stroke();ctx.restore();
  label(ctx,'mv²',sx,sy-5,25,coral);line(ctx,[[sx-24,sy+3],[sx+24,sy+3]],coral,1.6);label(ctx,'r',sx,sy+28,23,coral);
  const fx=sx+(x-sx)*.67,fy=sy+(y-sy)*.67;
  arrow(ctx,sx+(x-sx)*.29,sy+(y-sy)*.29,fx,fy,blue,3,11);
  label(ctx,'Fₙ',sx+(x-sx)*.57+23,sy+(y-sy)*.57-8,19,blue);
  const tx=-Math.sin(a),ty=Math.cos(a);
  arrow(ctx,sx+tx*48,sy+ty*48,sx+tx*78,sy+ty*78,coral,2,8);
  pill(ctx,'公式沿圆周运动 · 力始终指向圆心',x,h*.13,'#edf0ff',blue);
  label(ctx,`Fₙ = ${Number(force.toPrecision(3))} N`,x,h*.89,18,ink);
}

function massEnergy(ctx,w,h,t,p){
  const age=t%6.2,cx=w*.5,cy=h*.5,scale=Math.sqrt(Math.max(.1,p.m/2));
  if(age<2.2){ctx.fillStyle=`rgba(255,243,225,${Math.max(0,(1-age/2.2)*.52)})`;ctx.fillRect(0,0,w,h);}
  glow(ctx,cx,cy,Math.min(w,h)*(.38+.18*age),'#ffd6aa42');
  if(age>.16&&age<3.4){
    for(let j=0;j<3;j++){
      const radius=(age-.16)*170*scale-j*72;if(radius<=0)continue;
      ctx.beginPath();ctx.arc(cx,cy,radius,0,TAU);ctx.strokeStyle=`rgba(239,131,84,${Math.max(0,.55-age*.12-j*.08)})`;ctx.lineWidth=3-j*.6;ctx.stroke();
    }
  }
  for(let i=0;i<280;i++){
    const dot=blastParticle(i,age,p.m);if(dot.alpha<.005)continue;
    const px=cx+Math.cos(dot.angle)*dot.radius,py=cy+Math.sin(dot.angle)*dot.radius;
    if(px<0||px>w||py<0||py>h)continue;
    ctx.globalAlpha=dot.alpha;
    if(i%5===0){const tail=Math.min(16,dot.radius*.08);line(ctx,[[px-Math.cos(dot.angle)*tail,py-Math.sin(dot.angle)*tail],[px,py]],dot.warm?'#f4a775':'#8f9ce0',1.2);}
    circle(ctx,px,py,dot.size,dot.warm?'#f7a36f':'#7386dc');
  }
  ctx.globalAlpha=1;
  if(age<1){glow(ctx,cx,cy,115*(1+age),'#ffb58299');circle(ctx,cx,cy,Math.max(4,29*(1-age)), '#fff9ef');}
  ctx.globalAlpha=Math.max(.08,1-age*.58);label(ctx,'mc²',cx,cy-16,Math.max(35,76-age*30),coral);ctx.globalAlpha=1;
  pill(ctx,'质量 × 光速² → 能量释放',cx,h*.16,'#fff1e9',coral);
}

function fall(ctx,w,h,t,p) {
  const left=w*0.23, right=w*0.76, ground=h*0.76;
  line(ctx,[[left,ground],[right,ground]],'#8fa4bd',2);
  for(let x=left;x<right;x+=24) line(ctx,[[x,ground],[x-10,ground+11]],'#bbc9d6',1);
  const duration=Math.sqrt(2*(ground-h*0.2)/Math.max(1,p.g))*2.5;
  const phase=(t%duration)/duration;
  const y=h*0.22+(ground-h*0.22)*phase*phase;
  for(let i=0;i<9;i++) circle(ctx,w*0.48,h*0.22+(ground-h*0.22)*(i/9)**2,2,'#a9b8d7');
  particle(ctx,w*0.48,y,21,coral); arrow(ctx,w*0.58,y-15,w*0.58,y+72,coral,3,12);
  label(ctx,'g',w*0.61,y+44,24,coral); label(ctx,'h = ½gt²',w*0.48,ground+57,24,ink);
  pill(ctx,'自由落体',w*0.48,h*0.17,'#fff2eb',coral);
}
function force(ctx,w,h,t,p) {
  const base=h*0.7, progress=(t*0.18*Math.max(.25,p.a/3.2))%1, x=w*0.25+progress*w*0.43;
  line(ctx,[[w*0.14,base],[w*0.83,base]],'#9aadc5',2);
  for(let i=0;i<7;i++) line(ctx,[[x-25-i*31,base-22],[x-48-i*31,base-22]],'#c6d3e7',1.5);
  ctx.fillStyle='#fff';ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-47,base-67,94,66,12);ctx.fill();ctx.stroke();
  label(ctx,'m',x,base-26,30,ink);
  arrow(ctx,x+62,base-33,x+187,base-33,coral,4,15);label(ctx,'F',x+125,base-53,26,coral);
  arrow(ctx,x-32,base-100,x+80,base-100,blue,2,9);label(ctx,'a',x+26,base-113,22,blue);
  pill(ctx,'力 → 加速度',w*0.5,h*0.21,'#edf0ff',blue);
}
function momentum(ctx,w,h,t,p) {
  const ground=h*0.68,progress=(t*0.14*Math.max(.3,p.v/12))%1,x=w*0.22+progress*w*0.52;
  line(ctx,[[w*0.14,ground],[w*0.86,ground]],'#a9bbca',2);
  for(let i=0;i<8;i++)circle(ctx,x-18-i*28,ground-34,Math.max(1,4-i*.35),'#a8b5d9');
  ctx.fillStyle='#fff';ctx.strokeStyle=blue;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-36,ground-66,72,66,15);ctx.fill();ctx.stroke();
  label(ctx,'m',x,ground-23,29,blue);
  arrow(ctx,x+49,ground-33,x+190,ground-33,coral,4,14);
  label(ctx,'v',x+115,ground-54,24,coral);
  pill(ctx,'运动质量 · 动量',w*0.5,h*0.2,'#edf0ff',blue);
}
function energy(ctx,w,h,t,p) {
  const x0=w*0.19,y0=h*0.73,x1=w*0.72,y1=h*0.32;
  line(ctx,[[x0,y0],[x1,y1]],'#90a7c0',3);line(ctx,[[x0,y0],[x1,y0]],'#d1dbe7',1.5,[5,5]);
  const z=(Math.sin(t*0.9*Math.max(.3,p.v/12))+1)/2, x=x0+(x1-x0)*z,y=y0+(y1-y0)*z;
  particle(ctx,x,y-17,17,coral);
  for(let i=0;i<7;i++) circle(ctx,x-28-i*15,y+2+i*3,2,'#dda58e');
  const bx=w*0.71,by=h*0.62;
  ctx.fillStyle='#e6ebf7';ctx.fillRect(bx,by,26,103);ctx.fillStyle=blue;ctx.fillRect(bx,by+103*(1-z),26,103*z);
  ctx.fillStyle='#f8e6da';ctx.fillRect(bx+47,by,26,103);ctx.fillStyle=coral;ctx.fillRect(bx+47,by+103*z,26,103*(1-z));
  label(ctx,'Eₚ',bx+13,by+127,19,blue);label(ctx,'Eₖ',bx+60,by+127,19,coral);
  pill(ctx,'能量在形态之间流动',w*0.48,h*0.2,'#fff2eb',coral);
}
function projectile(ctx,w,h,t,p) {
  const x0=w*0.23,y0=h*0.31,ground=h*0.77,range=w*0.52*Math.max(.55,Math.min(1.3,p.v/12));
  line(ctx,[[x0-18,ground],[x0+range+45,ground]],'#aebfd0',2);
  ctx.beginPath();for(let i=0;i<=80;i++){const u=i/80;const x=x0+range*u,y=y0+(ground-y0)*u*u;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.strokeStyle='#8492d9';ctx.lineWidth=2;ctx.setLineDash([7,8]);ctx.stroke();ctx.setLineDash([]);
  const u=(t*0.23*Math.max(.4,p.v/12))%1,x=x0+range*u,y=y0+(ground-y0)*Math.min(1,u*u*p.g/9.81);particle(ctx,x,y,13,coral);
  arrow(ctx,x+23,y-13,x+87,y-13,blue,2,9);arrow(ctx,x+12,y+12,x+12,y+65,coral,2,9);
  label(ctx,'vₓ',x+59,y-24,18,blue);label(ctx,'g',x+28,y+55,18,coral);
  line(ctx,[[x0,y0],[x0,ground]],'#b9c7db',1,[4,5]);
  pill(ctx,'水平 + 竖直 = 抛物线',w*0.5,h*0.16,'#edf0ff',blue);
}
function orbit(ctx,w,h,t,p,formula,state) {
  if(!state)return;
  const x=w*.53,y=h*.5,R=Math.min(w,h)*.265;
  const massSize=Math.max(.7,Math.min(1.4,Math.cbrt(p.M/5.97e24)));
  const body=R*.22*massSize;
  glow(ctx,x,y,R*.94,'#7885dd24');
  for(let i=0;i<4;i++){
    ctx.beginPath();ctx.arc(x,y,body*(1.5+i*.47),0,TAU);ctx.strokeStyle=`rgba(105,120,196,${.12-i*.022})`;ctx.lineWidth=1;ctx.stroke();
  }
  const shade=ctx.createRadialGradient(x-body*.35,y-body*.5,body*.12,x+body*.22,y+body*.2,body*1.3);
  shade.addColorStop(0,'#f2f3ff');shade.addColorStop(.58,'#aab5e8');shade.addColorStop(1,'#6b7caf');
  circle(ctx,x,y,body,shade,'#6f80c2',2);
  ctx.save();ctx.beginPath();ctx.arc(x,y,body-2,0,TAU);ctx.clip();
  for(let i=-2;i<=2;i++){
    ctx.beginPath();ctx.ellipse(x-body*.2,y+i*body*.36,body*.95,body*.18,-.27,0,TAU);ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
  const trail=state.trail;
  if(trail.length>1){
    for(let i=1;i<trail.length;i++){
      const alpha=(i/trail.length)**1.6*.55;
      line(ctx,[[x+trail[i-1].x*R,y+trail[i-1].y*R],[x+trail[i].x*R,y+trail[i].y*R]],`rgba(95,113,207,${alpha})`,i>trail.length-25?2.5:1.5);
    }
  }
  const sx=x+state.x*R,sy=y+state.y*R;
  if(sx>-40&&sx<w+40&&sy>-40&&sy<h+40){
    const velocity=Math.hypot(state.vx,state.vy),vx=state.vx/velocity,vy=state.vy/velocity;
    glow(ctx,sx,sy,49,'#f0a07865');
    circle(ctx,sx,sy,10,'#fff',coral,2.7);
    circle(ctx,sx-2,sy-2,3,'#f6af87');
    arrow(ctx,sx+vx*14,sy+vy*14,sx+vx*67,sy+vy*67,coral,2.4,9);
    arrow(ctx,sx,sy,sx+(x-sx)*.27,sy+(y-sy)*.27,blue,1.7,7);
    label(ctx,'v',sx+vx*81,sy+vy*81,21,coral);
  }
  label(ctx,'M',x,y+7,Math.max(23,body*.62),'#fff');
  if(formula.id==='gravitation')label(ctx,'F ∝ 1/r²',x+R*.83,y-R*.87,22,blue);
  else if(formula.id==='escape')label(ctx,'v ≥ √(2GM/r)',x+R*.68,y-R*.82,19,coral);
  else label(ctx,'r',x+R*.52,y-15,21,ink);
  pill(ctx,formula.id==='escape'?'引力约束中的逃逸路径':'引力持续改变速度方向',x,h*.15,'#edf0ff',blue);
}
function geometry(ctx,w,h,t,p,formula){
  const cx=w*.53,cy=h*.51,R=Math.min(w,h)*.245;
  const growth=.94+.025*Math.sin(t*1.7);
  ctx.save();ctx.translate(cx,cy);ctx.scale(growth,growth);
  if(formula.id==='circle_area'||formula.id==='sphere_volume'){
    const grad=ctx.createRadialGradient(-R*.25,-R*.3,12,0,0,R*1.1);
    grad.addColorStop(0,'#f3f2ff');grad.addColorStop(1,'#cad2fa');
    circle(ctx,0,0,R,grad,blue,2.3);
    if(formula.id==='sphere_volume'){
      ctx.beginPath();ctx.ellipse(0,0,R*.36,R,0,0,TAU);ctx.strokeStyle='#8e9bdd';ctx.lineWidth=1.4;ctx.stroke();
      ctx.beginPath();ctx.ellipse(0,0,R,R*.34,0,0,TAU);ctx.strokeStyle='#8e9bdd';ctx.stroke();
      glow(ctx,-R*.32,-R*.38,R*.45,'#ffffff99');
    }else{
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,-.25,.95);ctx.closePath();ctx.fillStyle='#aebcf270';ctx.fill();
      arrow(ctx,0,0,R*.78,R*.32,coral,2,9);label(ctx,'r',R*.46,R*.29,23,coral);
    }
  }else if(formula.id==='square_area'){
    const size=R*1.65;ctx.fillStyle='#dbe3fc';ctx.fillRect(-size/2,-size/2,size,size);ctx.strokeStyle=blue;ctx.lineWidth=3;ctx.strokeRect(-size/2,-size/2,size,size);
    for(let i=1;i<4;i++){line(ctx,[[-size/2+i*size/4,-size/2],[-size/2+i*size/4,size/2]],'#9eaddc',1);line(ctx,[[-size/2,-size/2+i*size/4],[size/2,-size/2+i*size/4]],'#9eaddc',1);}
    label(ctx,'L',0,size/2+38,25,blue);
  }else{
    const s=R*.92,off=R*.43;
    ctx.fillStyle='#dce4fc';ctx.fillRect(-s/2+off,-s/2-off,s,s);ctx.strokeStyle=blue;ctx.lineWidth=2;ctx.strokeRect(-s/2+off,-s/2-off,s,s);
    ctx.fillStyle='#b8c5f2';ctx.fillRect(-s/2,-s/2,s,s);ctx.strokeRect(-s/2,-s/2,s,s);
    for(const [a,b] of [[[-s/2,-s/2],[-s/2+off,-s/2-off]],[[s/2,-s/2],[s/2+off,-s/2-off]],[[-s/2,s/2],[-s/2+off,s/2-off]],[[s/2,s/2],[s/2+off,s/2-off]]])line(ctx,[a,b],blue,2);
    label(ctx,'L',0,s/2+33,25,blue);
  }
  ctx.restore();
  pill(ctx,formula.id==='sphere_volume'||formula.id==='cube_volume'?'同一长度 × 3 → 立方':'同一长度 × 2 → 平方',cx,h*.15,'#edf0ff',blue);
}
function blackhole(ctx,w,h,t,p) {
  const x=w*.50,y=h*.51,R=Math.min(w,h)*.17*Math.max(.68,Math.min(1.55,Math.sqrt(p.M/1.989e30)));
  glow(ctx,x,y,R*3.2,'#6577cb29');
  for(let i=0;i<5;i++){
    ctx.beginPath();ctx.ellipse(x,y,R*(1.2+i*.19),R*(.35+i*.13),-.3+t*.012,0,TAU);
    ctx.strokeStyle=`rgba(104,116,207,${.21-i*.03})`;ctx.lineWidth=1.5;ctx.stroke();
  }
  for(let i=0;i<150;i++){
    const phase=(t*.16+i*.137)%1,angle=i*2.399+phase*TAU*2.4;
    const rr=R*(3.5-2.58*phase),px=x+Math.cos(angle)*rr,py=y+Math.sin(angle)*rr*.72;
    if(rr<R*.99)continue;
    ctx.globalAlpha=Math.min(.9,.25+.65*(1-phase));
    circle(ctx,px,py,i%9===0?2.9:1.55,i%4===0?'#efaa81':'#7488d4');
  }
  ctx.globalAlpha=1;
  glow(ctx,x,y,R*1.52,'#e8a97942');
  circle(ctx,x,y,R*1.025,'#1e2949','#aa9fc6',2);
  circle(ctx,x,y,R*.88,'#0d1732','#5167a0',2);
  ctx.beginPath();ctx.ellipse(x,y+R*.15,R*1.35,R*.28,-.27,.03,Math.PI-.03);
  ctx.strokeStyle='#f1bc92';ctx.lineWidth=5;ctx.shadowColor='#ef8354';ctx.shadowBlur=17;ctx.stroke();ctx.shadowBlur=0;
  label(ctx,'rₛ',x+R+27,y+17,24,blue);
  pill(ctx,'粒子旋入事件视界',x,h*.16,'#edf0ff',blue);
}
function electric(ctx,w,h,t,p,formula) {
  const x1=w*0.32,x2=w*0.68,y=h*0.51;
  if(formula.id==='uniform_field'){
    for(let i=-4;i<=4;i++){const yy=y+i*41;arrow(ctx,w*0.22,yy,w*0.77,yy,blue,1.5,8);}
    line(ctx,[[w*0.2,h*0.24],[w*0.2,h*0.78]],ink,5);line(ctx,[[w*0.79,h*0.24],[w*0.79,h*0.78]],ink,5);
    label(ctx,'+',w*0.2,h*0.2,27,coral);label(ctx,'−',w*0.79,h*0.2,27,blue);
  } else {
    for(let i=-4;i<=4;i++){const bend=i*45;ctx.beginPath();ctx.moveTo(x1+18,y);ctx.bezierCurveTo(w*0.46,y+bend*1.7,w*0.54,y+bend*1.7,x2-18,y);ctx.strokeStyle='#9ba9dc';ctx.lineWidth=1.5;ctx.stroke();const u=(t*0.22*Math.max(.2,p.E/1000)+i*0.17+1)%1;const xx=x1+18+(x2-x1-36)*u,yy=y+Math.sin(Math.PI*u)*bend*1.24;circle(ctx,xx,yy,3,coral);}
    glow(ctx,x1,y,80,'#ef835435');glow(ctx,x2,y,80,'#6275d635');
    circle(ctx,x1,y,29,'#fff8f4',coral,2);circle(ctx,x2,y,29,'#f6f7ff',blue,2);
    label(ctx,'+',x1,y+10,34,coral);label(ctx,'−',x2,y+10,34,blue);
  }
  pill(ctx,'电场线',w*0.5,h*0.17,'#eef5ff',blue);
}
function magnetic(ctx,w,h,t,p,formula) {
  if(formula.id==='wire_field'){
    const cx=w*.49,cy=h*.49,R=Math.min(w,h)*.31;
    for(let i=1;i<=5;i++){ctx.beginPath();ctx.arc(cx,cy,R*i/5,0,TAU);ctx.strokeStyle=i%2?'#a6c9c2':'#81ada5';ctx.lineWidth=1.5;ctx.stroke();}
    circle(ctx,cx,cy,25,'#fff',mint,2);circle(ctx,cx,cy,7,mint);
    for(let i=0;i<3;i++){const a=t*.45+i*TAU/3,rr=R*.74;particle(ctx,cx+rr*Math.cos(a),cy+rr*Math.sin(a),5,mint);}
    label(ctx,'I ⊙',cx,cy-R-21,24,mint);pill(ctx,'电流周围环绕磁场',cx,h*.15,'#eaf6f3',mint);return;
  }
  if(formula.id==='magnetic_flux'){
    const cx=w*.49,cy=h*.5,R=Math.min(w,h)*.26;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.28);ctx.fillStyle='#e4f3ef';ctx.strokeStyle=mint;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,R*1.25,R*.55,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();
    for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){const x=cx+i*30,y=cy+j*30;if(((x-cx)/(R*1.25))**2+((y-cy)/(R*.7))**2<1)circle(ctx,x,y,3,mint);}
    arrow(ctx,cx-R*.85,cy+R*.8,cx-R*.85,cy-R*.65,blue,2,10);label(ctx,'B',cx-R*.85-19,cy,25,blue);
    label(ctx,'A',cx+R*.65,cy+R*.45,25,mint);pill(ctx,'穿过面积的磁场',cx,h*.15,'#eaf6f3',mint);return;
  }
  const left=w*0.22,top=h*0.23,right=w*0.77,bottom=h*0.75;
  for(let x=left;x<=right;x+=37)for(let y=top;y<=bottom;y+=37){circle(ctx,x,y,2.3,'#8ca6b5');}
  const cx=w*0.49,cy=h*0.48,R=Math.min(w,h)*0.22*Math.max(.62,Math.min(1.32,(p.v/12)*(.3/p.B)));
  dottedOrbit(ctx,cx,cy,R,R, mint);
  const a=t*0.9*Math.max(.35,Math.min(2.5,p.B/.3)),sx=cx+R*Math.cos(a),sy=cy+R*Math.sin(a);
  particle(ctx,sx,sy,11,mint);
  arrow(ctx,sx,sy,sx-56*Math.sin(a),sy+56*Math.cos(a),coral,2,9);
  label(ctx,'B ⊙',w*0.78,h*0.28,26,mint);
  pill(ctx,formula.id==='wire_field'?'环绕电流的磁场':'磁场使粒子弯转',w*0.49,h*0.15,'#eaf6f3',mint);
}
function crossed(ctx,w,h,t,p) {
  const left=w*.15,mid=w*.5,right=w*.85,top=h*.25,bottom=h*.78;
  ctx.fillStyle='#edf1ff8c';ctx.fillRect(left,top,mid-left,bottom-top);
  ctx.fillStyle='#e9f7f369';ctx.fillRect(mid,top,right-mid,bottom-top);
  line(ctx,[[mid,top],[mid,bottom]],'#9aafbd',1.4,[5,6]);
  for(let row=0;row<7;row++){const y=top+30+row*(bottom-top-60)/6;arrow(ctx,left+14,y,mid-19,y,blue,1.3,7);}
  for(let x=mid+20;x<right-12;x+=34)for(let y=top+17;y<bottom-10;y+=34){circle(ctx,x,y,6,null,mint,1);circle(ctx,x,y,2.4,mint);}
  const phase=t%4.8;
  ctx.beginPath();for(let i=0;i<=130;i++){
    const point=chargedMotion(phase*i/130,p),x=point.x*w,y=point.y*h;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=coral;ctx.lineWidth=2.8;ctx.stroke();
  const point=chargedMotion(phase,p);
  if(point.x>0&&point.x<1&&point.y>0&&point.y<1)particle(ctx,point.x*w,point.y*h,10,coral);
  label(ctx,'E →',w*.28,h*.21,25,blue);label(ctx,'B ⊙',w*.68,h*.21,25,mint);
  pill(ctx,'先被电场加速，再被磁场弯转',w*.5,h*.85,'#fff0e9',coral);
}

function electricForce(ctx,w,h,t,p){
  const left=w*.18,right=w*.82,top=h*.24,bottom=h*.76;
  ctx.fillStyle='#eef1ff87';ctx.fillRect(left,top,right-left,bottom-top);
  for(let i=0;i<7;i++){const y=top+25+i*(bottom-top-50)/6;arrow(ctx,left+24,y,right-26,y,blue,1.5,8);}
  line(ctx,[[left,top],[left,bottom]],coral,4);line(ctx,[[right,top],[right,bottom]],blue,4);
  const initial=electricPhase(0,p),a=initial.acceleration,v0=initial.speed;
  const cycle=a>0?(-v0+Math.sqrt(v0*v0+1.46*a))/a:.73/Math.max(.04,v0);
  const phase=t/Math.max(.3,cycle)%1*cycle,point=electricPhase(phase,p),x=Math.min(.86,point.x)*w,y=h*.5;
  for(let i=6;i>=1;i--)circle(ctx,x-i*(17+point.speed*45),y,Math.max(1,4-i*.5),`rgba(239,131,84,${.38-i*.04})`);
  particle(ctx,x,y,15,coral);
  arrow(ctx,x+25,y-34,Math.min(w*.90,x+99+point.acceleration*400),y-34,coral,2.5,10);
  label(ctx,'q',x,y+7,23,coral);label(ctx,'F = qE',w*.5,h*.85,26,ink);
  pill(ctx,'匀强电场使电荷加速',w*.5,h*.16,'#edf0ff',blue);
}

function joule(ctx,w,h,t,p){
  const cy=h*.51,left=w*.18,right=w*.83,start=w*.38,end=w*.63;
  line(ctx,[[left,cy],[start,cy]],ink,3);line(ctx,[[end,cy],[right,cy]],ink,3);
  const zig=[[start,cy]];for(let i=1;i<13;i++)zig.push([start+(end-start)*i/13,cy+(i%2?-21:21)]);zig.push([end,cy]);
  glow(ctx,w*.505,cy,Math.min(w,h)*.31,'#ffb36860');line(ctx,zig,coral,3.5);
  const heat=Math.max(.2,Math.min(2.4,p.I*p.I*p.R/24));
  for(let i=0;i<60;i++){
    const seed=((i*61)%97)/97,life=(t*(.31+heat*.14)+seed)%1;
    const x=start+(end-start)*((i*37)%59)/59+Math.sin(i*4.6)*9;
    const y=cy-25-life*(70+heat*45);
    ctx.globalAlpha=(1-life)*Math.min(1,heat*.65);circle(ctx,x,y,1.5+i%3,i%4?'#efa272':'#d6768f');
  }
  ctx.globalAlpha=1;
  for(let i=0;i<13;i++){
    const x=left+((t*75*Math.max(.25,p.I/2)+i*51)%(right-left));circle(ctx,x,cy,i%3===0?4:2.5,blue);
  }
  label(ctx,'I',left+18,cy-28,25,blue);label(ctx,'R',w*.5,cy+79,26,coral);
  pill(ctx,'电流² × 电阻 × 时间 → 焦耳热',w*.5,h*.16,'#fff1e7',coral);
}

function capacitor(ctx,w,h,t,p,formula){
  const cx=w*.5,left=w*.38,right=w*.62,top=h*.26,bottom=h*.75;
  const charge=Math.max(.25,Math.min(1.65,p.C*p.U/.024));
  const energy=Math.max(.2,Math.min(1.6,p.C*p.U*p.U/.288));
  glow(ctx,cx,h*.5,Math.min(w,h)*.42,`rgba(103,126,216,${.13*energy})`);
  line(ctx,[[left,top],[left,bottom]],coral,7);line(ctx,[[right,top],[right,bottom]],blue,7);
  for(let i=0;i<7;i++){
    const y=top+21+i*(bottom-top-42)/6;
    arrow(ctx,left+18,y,right-18,y,blue,1.6,7);
    if(i<Math.ceil(6*charge)){
      label(ctx,'+',left-22,y+6,20,coral);label(ctx,'−',right+22,y+6,20,blue);
    }
  }
  for(let i=0;i<12;i++){
    const x=left+19+((t*24+i*31)%(right-left-38));
    circle(ctx,x,top+21+(i%7)*(bottom-top-42)/6,2.3,coral);
  }
  label(ctx,formula.id==='capacitance'?'½CU²':'CU',cx,h*.84,31,ink);
  pill(ctx,formula.id==='capacitance'?'电压平方决定储能':'极板分离并储存电荷',cx,h*.16,'#edf0ff',blue);
}

function photoelectric(ctx,w,h,t,p){
  const metal=w*.58,top=h*.27,bottom=h*.74,energy=photoelectricYield(p.f,p);
  const emitted=energy>0;
  ctx.fillStyle='#dce6ef';ctx.fillRect(metal,top,w*.13,bottom-top);
  ctx.fillStyle='#aabbd0';ctx.fillRect(metal,top,8,bottom-top);
  for(let i=0;i<6;i++){
    const phase=(t*.45+i/6)%1,x=w*.15+phase*(metal-w*.15),y=h*(.33+i*.069);
    line(ctx,[[x-20,y],[x+7,y]],'#a077ce',2.4);circle(ctx,x+7,y,4,'#a077ce');
  }
  if(emitted){
    for(let i=0;i<11;i++){
      const phase=(t*(.36+Math.min(.6,energy/3e-19))+i*.21)%1;
      const x=metal+9+phase*w*.21,y=h*(.34+(i%7)*.055)+Math.sin(phase*5+i)*7;
      circle(ctx,x,y,3.5,blue);line(ctx,[[x-12,y],[x-4,y]],'#9aa9d9',1);
    }
  }else{
    for(let i=0;i<5;i++)circle(ctx,metal-18-i*10,h*(.37+i*.07),2,'#af9bc2');
  }
  label(ctx,'h f',w*.3,h*.22,27,'#966cbd');label(ctx,'Φ',metal+w*.075,h*.52,35,ink);
  pill(ctx,emitted?'光子越过阈值 · 电子逸出':'光子未越过逸出功阈值',w*.5,h*.85,emitted?'#edf0ff':'#f3eff8',emitted?blue:'#966cbd');
}
function spring(ctx,w,h,t,p) {
  const left=w*0.21,y=h*0.51,dx=42*Math.sin(t*1.9*Math.sqrt(p.k/25)*Math.sqrt(2/p.m));
  line(ctx,[[left-15,y-110],[left-15,y+110]],ink,4);
  const end=w*0.62+dx;const pts=[[left,y]];const n=22;for(let i=1;i<n;i++)pts.push([left+(end-left)*i/n,y+(i%2?21:-21)]);pts.push([end,y]);line(ctx,pts,blue,3);
  ctx.fillStyle='#fff';ctx.strokeStyle=coral;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(end,y-41,88,82,13);ctx.fill();ctx.stroke();label(ctx,'m',end+44,y+10,31,ink);
  line(ctx,[[w*0.59,y+88],[w*0.59,y+121]],'#b5c3d5',1);line(ctx,[[end+43,y+88],[end+43,y+121]],'#b5c3d5',1);arrow(ctx,w*0.59,y+107,end+43,y+107,coral,1.5,7);
  label(ctx,'x',w*0.61,y+147,22,coral);pill(ctx,'回复力 · 周期振动',w*0.5,h*0.19,'#edf0ff',blue);
}
function pendulum(ctx,w,h,t,p) {
  const px=w*0.49,py=h*0.2,L=Math.min(w,h)*0.43;
  const angle=Math.sin(t*1.15*Math.sqrt(p.g/9.81)*Math.sqrt(2/p.L))*0.55;const bx=px+Math.sin(angle)*L,by=py+Math.cos(angle)*L;
  ctx.beginPath();ctx.arc(px,py,L,Math.PI/2-0.6,Math.PI/2+0.6);ctx.strokeStyle='#a9b9d4';ctx.lineWidth=1.5;ctx.setLineDash([5,6]);ctx.stroke();ctx.setLineDash([]);
  line(ctx,[[px,py],[bx,by]],ink,2);circle(ctx,px,py,6,ink);particle(ctx,bx,by,22,coral);
  line(ctx,[[px,py],[px,py+L]],'#b8c7d8',1,[5,6]);arrow(ctx,bx+37,by-7,bx+37,by+67,blue,2,9);
  label(ctx,'L',px+36,py+L*0.43,25,ink);label(ctx,'g',bx+63,by+57,20,blue);
  pill(ctx,'单摆周期',w*0.49,h*0.13,'#fff2eb',coral);
}
function circuit(ctx,w,h,t,p,formula) {
  if(formula.id==='motional_emf'){
    const left=w*.24,right=w*.76,top=h*.29,bottom=h*.72,rodX=w*(.55+.1*Math.sin(t*.65));
    line(ctx,[[left,top],[right,top]],ink,3);line(ctx,[[left,bottom],[right,bottom]],ink,3);
    line(ctx,[[left,top],[left,bottom]],ink,3);line(ctx,[[rodX,top],[rodX,bottom]],coral,5);
    for(let x=left+31;x<right;x+=39)for(let y=top+30;y<bottom;y+=39)circle(ctx,x,y,2.4,mint);
    arrow(ctx,rodX+17,h*.5,rodX+96,h*.5,coral,3,11);label(ctx,'v',rodX+54,h*.47,23,coral);
    label(ctx,'B ⊙',w*.76,h*.24,22,mint);pill(ctx,'运动导体切割磁感线',w*.5,h*.16,'#eaf6f3',mint);return;
  }
  const x1=w*0.24,x2=w*0.75,y1=h*0.28,y2=h*0.71;
  ctx.beginPath();ctx.roundRect(x1,y1,x2-x1,y2-y1,36);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#f8f9fc';ctx.fillRect(x1-5,h*0.43,10,66);
  line(ctx,[[x1-19,h*0.47],[x1+19,h*0.47]],coral,3);line(ctx,[[x1-11,h*0.51],[x1+11,h*0.51]],coral,3);
  ctx.fillStyle='#f8f9fc';ctx.fillRect(w*0.46,y1-8,80,16);
  const zig=[];for(let i=0;i<=8;i++)zig.push([w*0.46+i*10,y1+(i===0||i===8?0:i%2?-15:15)]);line(ctx,zig,blue,2.5);
  const lx=w*0.73,ly=h*0.5;glow(ctx,lx,ly,68,'#ecc45c55');circle(ctx,lx,ly,29,'#fff9e7',gold,2);label(ctx,'✦',lx,ly+9,26,gold);
  const perimeter=2*((x2-x1)+(y2-y1));for(let i=0;i<15;i++){const d=((t*105*Math.max(.25,p.I/2)+i*perimeter/15)%perimeter);let px,py;if(d<x2-x1){px=x1+d;py=y1;}else if(d<x2-x1+y2-y1){px=x2;py=y1+d-(x2-x1);}else if(d<2*(x2-x1)+y2-y1){px=x2-(d-(x2-x1)-(y2-y1));py=y2;}else{px=x1;py=y2-(d-2*(x2-x1)-(y2-y1));}circle(ctx,px,py,3,coral);}
  label(ctx,'I',w*0.51,y2+40,22,coral);pill(ctx,formula.id==='motional_emf'?'电磁感应':'闭合回路',w*0.5,h*0.16,'#eaf6f3',mint);
}
function wave(ctx,w,h,t,p) {
  const left=w*0.18,right=w*0.82,cy=h*0.51,amp=h*0.17;
  line(ctx,[[left,cy],[right,cy]],'#a9bbcc',1.5);
  const cycles=Math.max(.7,Math.min(4,3.3/p.lambda)),phase=t*1.6*Math.max(.2,Math.min(3,p.f/2));
  for(let j=0;j<3;j++){ctx.beginPath();for(let i=0;i<=140;i++){const u=i/140,x=left+(right-left)*u,y=cy+Math.sin(u*TAU*cycles-phase+j*0.3)*amp*(1-j*0.23);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.strokeStyle=[blue,'#8db3b7','#e5b3a2'][j];ctx.globalAlpha=j?0.36:1;ctx.lineWidth=j?1.5:3;ctx.stroke();ctx.globalAlpha=1;}
  const u=0.54,px=left+(right-left)*u,py=cy+Math.sin(u*TAU*cycles-phase)*amp;particle(ctx,px,py,8,coral);
  arrow(ctx,left,cy+amp+54,left+(right-left)/2.2,cy+amp+54,blue,1.5,7);label(ctx,'λ',left+(right-left)/4.4,cy+amp+86,24,blue);
  pill(ctx,'波形随时间传播',w*0.5,h*0.16,'#f2edfb','#8b66b4');
}
function optics(ctx,w,h,t,p) {
  const mid=w*0.51,y=h*0.51;
  ctx.fillStyle='#edf6f5';ctx.fillRect(mid,h*0.21,w*0.31,h*0.59);
  line(ctx,[[mid,h*0.2],[mid,h*0.8]],mint,2);
  line(ctx,[[w*0.18,y],[w*0.81,y]],'#aebdc9',1.2,[5,6]);
  const angle=p.theta*Math.PI/180, ref=Math.asin(Math.min(1,p.n1*Math.sin(angle)/p.n2));
  const len=Math.min(w,h)*0.32;
  arrow(ctx,mid-len*Math.cos(angle),y-len*Math.sin(angle),mid,y,coral,3,11);
  arrow(ctx,mid,y,mid+len*Math.cos(ref),y+len*Math.sin(ref),blue,3,11);
  circle(ctx,mid,y,5,'#fff',ink,2);
  label(ctx,'n₁',w*0.31,h*0.3,27,coral);label(ctx,'n₂',w*0.7,h*0.3,27,mint);
  pill(ctx,'折射 · 光路改变',w*0.5,h*0.16,'#eaf6f3',mint);
}
function gas(ctx,w,h,t,p,formula) {
  const x=w*0.25,y=h*0.24,bw=w*0.5,bh=h*0.51;
  ctx.fillStyle='#f9fcfd';ctx.fillRect(x,y,bw,bh);ctx.strokeStyle='#839bac';ctx.lineWidth=2;ctx.strokeRect(x,y,bw,bh);
  const thermalSpeed=Math.sqrt(Math.max(.1,p.T/300));for(let i=0;i<33;i++){const vx=(0.12+(i*0.067)%0.2)*thermalSpeed,vy=(0.09+(i*0.083)%0.22)*thermalSpeed;let xx=((i*0.276+t*vx)%2);let yy=((i*0.371+t*vy)%2);xx=xx<1?xx:2-xx;yy=yy<1?yy:2-yy;particle(ctx,x+18+xx*(bw-36),y+18+yy*(bh-36),i%6===0?4:3,i%3===0?coral:blue);}
  arrow(ctx,x+bw+25,y+bh*0.55,x+bw+81,y+bh*0.55,coral,2,9);label(ctx,'p',x+bw+56,y+bh*0.48,25,coral);
  pill(ctx,formula.id==='heat'?'热量改变温度':'微观碰撞 → 宏观状态',w*0.5,h*0.15,'#fff5e6',gold);
}
function fluid(ctx,w,h,t,p,formula) {
  if(formula.id==='buoyancy'){
    const surface=h*.51,base=h*.76,cx=w*.49,bob=5*Math.sin(t*1.25);
    ctx.fillStyle='#edf6f5';ctx.fillRect(w*.17,surface,w*.65,base-surface);
    line(ctx,[[w*.17,surface],[w*.82,surface]],mint,2);
    for(let i=0;i<5;i++){const yy=surface+27+i*30;line(ctx,[[w*.21,yy],[w*.79,yy]],'#b8d9d2',1);}
    ctx.fillStyle='#fff6ed';ctx.strokeStyle=coral;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(cx-62,surface-72+bob,124,126,8);ctx.fill();ctx.stroke();
    arrow(ctx,cx-102,surface+69,cx-102,surface-32,mint,3,12);arrow(ctx,cx+102,surface-47,cx+102,surface+60,coral,3,12);
    label(ctx,'F浮',cx-131,surface+25,22,mint);label(ctx,'mg',cx+132,surface+15,22,coral);
    pill(ctx,'排开流体，产生浮力',cx,h*.16,'#eaf6f3',mint);return;
  }
  if(formula.id==='pressure'){
    const cx=w*.5,top=h*.5;
    ctx.fillStyle='#eaf3f4';ctx.fillRect(w*.24,top+18,w*.52,h*.2);
    line(ctx,[[w*.24,top+18],[w*.76,top+18]],mint,3);
    for(let i=-3;i<=3;i++)arrow(ctx,cx+i*48,top-130,cx+i*48,top-12,coral,2,9);
    label(ctx,'F',cx,top-148,27,coral);label(ctx,'A',cx,top+90,26,mint);
    pill(ctx,'力分布在面积上',cx,h*.16,'#eaf6f3',mint);return;
  }
  const left=w*0.14,right=w*0.83,mid=w*0.51,cy=h*0.49;
  const top=x=>cy-(x<mid?Math.min(1,(x-left)/(mid-left)):Math.min(1,(right-x)/(right-mid)))*h*0.13-h*0.2;
  const bottom=x=>2*cy-top(x);
  ctx.beginPath();for(let i=0;i<=80;i++){const x=left+(right-left)*i/80;if(i===0)ctx.moveTo(x,top(x));else ctx.lineTo(x,top(x));}ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();for(let i=0;i<=80;i++){const x=left+(right-left)*i/80;if(i===0)ctx.moveTo(x,bottom(x));else ctx.lineTo(x,bottom(x));}ctx.stroke();
  for(let j=-3;j<=3;j++){ctx.beginPath();for(let i=0;i<=90;i++){const u=i/90,x=left+(right-left)*u,half=bottom(x)-cy,yy=cy+j*half/4;if(i===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.strokeStyle='#87acae';ctx.lineWidth=1.2;ctx.stroke();const u=(t*0.18+j*0.13+1)%1,x=left+(right-left)*u,half=bottom(x)-cy;circle(ctx,x,cy+j*half/4,3.5,mint);}
  label(ctx,'v₁',w*0.29,cy+92,23,mint);label(ctx,'v₂',w*0.71,cy+62,23,coral);
  pill(ctx,'流速 · 压强 · 截面积',w*0.5,h*0.15,'#eaf6f3',mint);
}
function timeDilation(ctx,w,h,t,p){
  const {gamma,contraction,beta}=relativisticScale(p.v,p.c);
  const top=h*.29,bottom=h*.69,clocks=[{x:w*.41,rate:1,color:blue,name:'静止光钟'},{x:w*.72,rate:contraction,color:coral,name:'运动光钟'}];
  for(const clock of clocks){
    const drift=clock.rate===1?0:22*Math.sin(t*.8),x=clock.x+drift;
    line(ctx,[[x-45,top],[x+45,top]],clock.color,5);line(ctx,[[x-45,bottom],[x+45,bottom]],clock.color,5);
    line(ctx,[[x,top+6],[x,bottom-6]],'#b5c1dc',1.2,[5,7]);
    const phase=(t*1.05*clock.rate)%2,y=top+10+(bottom-top-20)*(phase<1?phase:2-phase);
    glow(ctx,x,y,51,clock.color+'5c');circle(ctx,x,y,9,'#fff',clock.color,2.5);
    if(clock.rate!==1){
      const shift=24*beta;line(ctx,[[x-shift,y+38],[x+shift,y-38]],'#edab8f',1.2,[4,5]);
      arrow(ctx,x-42,bottom+50,x+52,bottom+50,coral,2,9);
    }
    label(ctx,clock.name,x,top-27,21,clock.color);
    label(ctx,clock.rate===1?'Δt₀':`Δt = ${gamma.toFixed(2)}Δt₀`,x,bottom+95,23,clock.color);
  }
  pill(ctx,`v = ${(beta*100).toFixed(0)}% c · 运动光钟走得更慢`,w*.55,h*.15,'#edf0ff',blue);
}

function lengthContraction(ctx,w,h,t,p){
  const {contraction,beta}=relativisticScale(p.v,p.c);
  const center=w*.58,restLength=w*.45*Math.max(.5,Math.min(1.22,p.L/2));
  const top=h*.39,bottom=h*.64,shift=24*Math.sin(t*1.2),movingLength=restLength*contraction;
  const rod=(x,y,length,color,name)=>{
    ctx.fillStyle=color+'28';ctx.beginPath();ctx.roundRect(x-length/2,y-18,length,36,9);ctx.fill();
    line(ctx,[[x-length/2,y],[x+length/2,y]],color,6);
    line(ctx,[[x-length/2,y-26],[x-length/2,y+26]],color,3);
    line(ctx,[[x+length/2,y-26],[x+length/2,y+26]],color,3);
    label(ctx,name,x,y-47,22,color);
  };
  rod(center,top,restLength,blue,'静止标尺 L');
  rod(center+shift,bottom,movingLength,coral,'运动标尺 L′');
  for(let i=0;i<5;i++)line(ctx,[[center-movingLength/2-62-i*15,bottom+33],[center-movingLength/2-88-i*15,bottom+33]],'#e7a58e',1.4);
  arrow(ctx,center-movingLength/2,bottom+72,center+movingLength/2,bottom+72,coral,1.7,8);
  label(ctx,`L′ = ${contraction.toFixed(2)}L`,center,bottom+112,24,coral);
  pill(ctx,`v = ${(beta*100).toFixed(0)}% c · 沿运动方向收缩`,center,h*.15,'#fff1e9',coral);
}
function quantum(ctx,w,h,t,p,formula) {
  const cx=w*0.49,cy=h*0.49,R=Math.min(w,h)*0.24;
  glow(ctx,cx,cy,R*1.55,'#a484d02e');
  for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(cx,cy,R*(0.7+i*0.1),R*(0.27+i*0.04),i*Math.PI/4+t*0.04,0,TAU);ctx.strokeStyle='#a593ca';ctx.lineWidth=1.3;ctx.stroke();}
  for(let i=0;i<95;i++){const a=i*2.399,rr=R*Math.sqrt((i+1)/95),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*0.6;circle(ctx,x,y,i%10===0?2:1,'#baa9d4');}
  circle(ctx,cx,cy,23,'#faf6ff','#9876c4',2);label(ctx,'ψ',cx,cy+8,26,'#9876c4');
  const a=t*0.7,px=cx+R*0.82*Math.cos(a),py=cy+R*0.4*Math.sin(a);particle(ctx,px,py,8,coral);
  pill(ctx,formula.id==='photoelectric'?'光子激发电子':'粒子也具有波动性',cx,h*0.15,'#f2edfb','#8b66b4');
}

export function drawScene(ctx,w,h,time,formula,parameters,orbitState=null) {
  ctx.clearRect(0,0,w,h);
  if (!formula) return;
  const scene=formula.scene;
  if(scene==='fall') return fall(ctx,w,h,time,parameters);
  if(scene==='force') return force(ctx,w,h,time,parameters);
  if(scene==='momentum') return momentum(ctx,w,h,time,parameters);
  if(scene==='energy') return energy(ctx,w,h,time,parameters);
  if(scene==='kinetic') return kinetic(ctx,w,h,time,parameters);
  if(scene==='projectile') return projectile(ctx,w,h,time,parameters);
  if(scene==='centripetal') return centripetal(ctx,w,h,time,parameters);
  if(scene==='orbit') return orbit(ctx,w,h,time,parameters,formula,orbitState);
  if(scene==='geometry') return geometry(ctx,w,h,time,parameters,formula);
  if(scene==='blackhole') return blackhole(ctx,w,h,time,parameters);
  if(scene==='electric') return electric(ctx,w,h,time,parameters,formula);
  if(scene==='electric_force') return electricForce(ctx,w,h,time,parameters);
  if(scene==='magnetic') return magnetic(ctx,w,h,time,parameters,formula);
  if(scene==='crossed') return crossed(ctx,w,h,time,parameters);
  if(scene==='spring') return spring(ctx,w,h,time,parameters);
  if(scene==='pendulum') return pendulum(ctx,w,h,time,parameters);
  if(scene==='circuit') return circuit(ctx,w,h,time,parameters,formula);
  if(scene==='joule') return joule(ctx,w,h,time,parameters);
  if(scene==='capacitor') return capacitor(ctx,w,h,time,parameters,formula);
  if(scene==='wave') return wave(ctx,w,h,time,parameters);
  if(scene==='optics') return optics(ctx,w,h,time,parameters);
  if(scene==='gas') return gas(ctx,w,h,time,parameters,formula);
  if(scene==='fluid') return fluid(ctx,w,h,time,parameters,formula);
  if(scene==='time_dilation') return timeDilation(ctx,w,h,time,parameters);
  if(scene==='length_contraction') return lengthContraction(ctx,w,h,time,parameters);
  if(scene==='mass_energy') return massEnergy(ctx,w,h,time,parameters);
  if(scene==='quantum') return quantum(ctx,w,h,time,parameters,formula);
  if(scene==='photoelectric') return photoelectric(ctx,w,h,time,parameters);
}
