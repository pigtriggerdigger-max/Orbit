
export const AIR={start:8000,warning:6100,touch:9700,stop:10900,z:9.3,touchX:2.3,stopX:8.1,halfX:2.72,halfZ:2.22};
export const AIR_LOOT={
 pulse:{name:'Wrecking Pop',badge:'POP',color:0xef657f,detail:'2x prop damage',scrap:1,propDamage:2},
 boost:{name:'Rocket Soda',badge:'SODA',color:0xffb83e,detail:'Long turbo',scrap:1,duration:2700},
 shield:{name:'Bubble Wrap',badge:'WRAP',color:0x74e4d2,detail:'Repairs 1 HP',scrap:1,repair:1},
};
export const AIR_CARGO=[
 {x:-30,z:9.3,release:3980},
 {x:-16,z:9.3,release:5190},
 {x:-10.5,z:9.3,release:5680},
].map(d=>({...d,land:d.release+2380}));
const clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,t)=>a+(b-a)*t;
export function planePose(t){
 if(t<0)return null;
 if(t<AIR.warning){
  const x=-76+t*.0115,y=18.6+1.6*Math.sin(t*.00078);
  return {x,y,z:AIR.z,pitch:.03*Math.cos(t*.0012),roll:.08*Math.sin(t*.0018),phase:'fly'};
 }
 if(t<AIR.touch){
  const f=clamp((t-AIR.warning)/(AIR.touch-AIR.warning));
  return {x:mix(-76+AIR.warning*.0115,AIR.touchX,f),y:mix(18.6+1.6*Math.sin(AIR.warning*.00078),.82,f*f),z:AIR.z,pitch:-.55*f,roll:.25*Math.sin(f*13)*f,phase:'warning'};
 }
 const f=clamp((t-AIR.touch)/(AIR.stop-AIR.touch)),ease=1-(1-f)**3;
 return {x:mix(AIR.touchX,AIR.stopX,ease),y:.82+.26*Math.sin(f*Math.PI*3)*(1-f),z:AIR.z,pitch:mix(-.27,.02,ease),roll:mix(.18,-.29,ease),phase:f<1?'slide':'wreck'};
}
export function cargoHeight(item,t){
 const f=clamp((t-item.release)/(item.land-item.release));
 return mix(planePose(item.release).y-.9,.64,1-(1-f)**1.22);
}
export function airdropAt(t,taken,x,z,radius=1.72){
 return AIR_CARGO.findIndex((c,i)=>!(taken&(1<<i))&&t>=c.land&&Math.hypot(x-c.x,z-c.z)<radius);
}
export function crashHits(t,prior,x,z){
 if(t<AIR.touch||prior>=AIR.stop)return false;
 const left=planePose(Math.max(prior,AIR.touch)).x;
 const right=planePose(Math.min(t,AIR.stop)).x;
 const dz=Math.abs(z-AIR.z),dx=Math.max(left-x,x-right,0);
 // Swept rounded cartoon footprint, including kart nose/rear clearance.
 return Math.hypot(dx/3.68,dz/3.35)<1;
}
export function wreckBlocked(t,x,z,a=0){
 if(t<AIR.stop)return false;
 const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
 return Math.abs(x-AIR.stopX)<AIR.halfX+c*1.36+s*1.49 &&
        Math.abs(z-AIR.z)<AIR.halfZ+s*1.36+c*1.49;
}
