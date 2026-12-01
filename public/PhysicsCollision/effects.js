const TAU=Math.PI*2;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const hash=value=>{const n=Math.sin(value*127.1+78.233)*43758.5453;return n-Math.floor(n);};

export function centripetalMotion(time,{m,v,r}){
  const radius=Math.max(0.01,r);
  return {angle:time*v/radius,force:m*v*v/radius};
}

export function blastParticle(index,time,mass){
  const age=Math.max(0,time-.2),direction=TAU*hash(index+1),variation=.42+.95*hash(index+311);
  const radius=age*105*Math.sqrt(Math.max(.05,mass))*variation;
  return {
    angle:direction+age*.06*(hash(index+901)-.5),
    radius,
    alpha:clamp((time-.12)*5,0,1)*clamp((4.7-time)/2.6,0,1),
    size:1+3.1*hash(index+577),
    warm:hash(index+1703)>.55
  };
}

export function electricPhase(time,{q,E,m,v}){
  const charge=q/1e-6,field=E/1000,mass=Math.max(.05,m/2);
  const speed=.18*clamp(v/12,.2,3),acceleration=.035*charge*field/mass;
  const x=.13+speed*time+.5*acceleration*time*time;
  return {x,y:.5,speed:speed+acceleration*time,acceleration};
}

export function chargedMotion(time,parameters){
  const t=Math.max(0,time),initial=electricPhase(0,parameters);
  const a=initial.acceleration,v0=initial.speed;
  const entry=a===0?(.5-.13)/v0:(-v0+Math.sqrt(Math.max(0,v0*v0+2*a*(.5-.13))))/a;
  if(!Number.isFinite(entry)||entry<0||t<=entry)return {...electricPhase(t,parameters),region:'electric'};
  const speed=v0+a*entry,dt=t-entry;
  const omega=.85*(parameters.q/1e-6)*(parameters.B/.3)/(Math.max(.05,parameters.m/2));
  if(Math.abs(omega)<1e-6)return {x:.5+speed*dt,y:.5,speed,region:'magnetic'};
  return {x:.5+speed*Math.sin(omega*dt)/omega,
    y:.5+speed*(1-Math.cos(omega*dt))/omega,
    speed,region:'magnetic'};
}

export function photoelectricYield(frequency,{h,phi}){
  return Math.max(0,h*frequency-phi);
}

export function relativisticScale(speed,lightSpeed){
  const beta=clamp(Math.abs(speed)/Math.max(1,lightSpeed),0,.999999);
  const contraction=Math.sqrt(1-beta*beta);
  return {gamma:1/contraction,contraction,beta};
}
