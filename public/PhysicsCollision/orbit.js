const EARTH_MASS=5.97e24;
const EARTH_RADIUS=6.37e6;

export function createOrbit(parameters,kind='orbital') {
  const mass=Math.max(1e20,parameters.M||EARTH_MASS);
  const radius=Math.max(1e4,parameters.r||EARTH_RADIUS);
  const gravity=parameters.G||6.6743e-11;
  const mu=Math.max(0.18,Math.min(5,(mass/EARTH_MASS)*(EARTH_RADIUS/radius)*(gravity/6.6743e-11)));
  const physicalCircular=Math.sqrt(gravity*mass/radius);
  const defaultFactor=kind==='escape'?1.44:kind==='gravitation'?0.86:1;
  const speed=kind==='centripetal'?Math.max(.35,Math.min(1.5,(parameters.v||12)/12))*Math.sqrt(mu):
    Math.max(.35,Math.min(1.75,(parameters.v||physicalCircular*defaultFactor)/physicalCircular))*Math.sqrt(mu);
  return {x:1,y:0,vx:0,vy:speed,mu,trail:[{x:1,y:0}],steps:0};
}

export function orbitEnergy(state) {
  return .5*(state.vx**2+state.vy**2)-state.mu/Math.hypot(state.x,state.y);
}

export function stepOrbit(state,dt) {
  const r=Math.max(.16,Math.hypot(state.x,state.y));
  const a=-state.mu/(r*r*r);
  const oldAx=state.x*a,oldAy=state.y*a;
  state.x+=state.vx*dt+.5*oldAx*dt*dt;
  state.y+=state.vy*dt+.5*oldAy*dt*dt;
  const nextR=Math.max(.16,Math.hypot(state.x,state.y));
  const nextA=-state.mu/(nextR*nextR*nextR);
  state.vx+=.5*(oldAx+state.x*nextA)*dt;
  state.vy+=.5*(oldAy+state.y*nextA)*dt;
  state.steps++;
  if(state.steps%3===0){
    state.trail.push({x:state.x,y:state.y});
    if(state.trail.length>480)state.trail.shift();
  }
  return state;
}
