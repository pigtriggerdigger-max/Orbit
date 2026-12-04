import {hasFloor} from './arena.mjs';
const WRAPS=[[-11,8],[13,-18],[-22,20],[18,21],[-20,-19],[2,-23]];
export const SHENANIGANS={times:[24000,54000],warning:2000,ballFor:8000,pieFor:6700,fall:1320,pieRadius:2.25,ballRadius:1.34};
export function freshGags(variant=0){return {order:variant?['pies','balls']:['balls','pies'],wave:0,event:null,serial:0,spots:0};}
const norm=(u,v)=>{const d=Math.hypot(u,v)||1;return [u/d,v/d];};
function startBalls(g,c,r,t,api){
 for(let k=0;k<WRAPS.length&&c.balls.length<3;k++){
  const [x,z]=WRAPS[(k+g.spots)%WRAPS.length];
  if(!hasFloor(x,z,r.removed)||api.collider(x,z,SHENANIGANS.ballRadius)!==null||
     r.players.some(p=>!p.respawn&&Math.hypot(p.x-x,p.z-z)<3.8))continue;
  const [dx,dz]=norm(-x,-z);
  c.balls.push({id:++g.serial,x,z,vx:dx*2.5,vz:dz*2.5,a:0,from:null,touch:t,breakAt:0});
 }
}
function tickBalls(g,c,r,t,api){
 const dt=1/30,rad=SHENANIGANS.ballRadius;
 for(let i=c.balls.length-1;i>=0;i--){
  const b=c.balls[i],speed=Math.hypot(b.vx,b.vz),cap=speed>24?24/speed:1;
  b.vx*=cap*.977;b.vz*=cap*.977;
  const nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;
  if(!hasFloor(nx,nz,r.removed)){api.event('beachBallSplash',{id:b.from,x:b.x,z:b.z});c.balls.splice(i,1);continue;}
  const prop=api.collider(nx,nz,rad);
  if(prop===null){b.x=nx;b.z=nz;}
  else{
   if(t>=b.breakAt&&speed>12&&b.from&&prop>=0){api.smash(prop,b.from,nx,nz);b.breakAt=t+260;}
   const bx=api.collider(nx,b.z,rad)!==null,bz=api.collider(b.x,nz,rad)!==null;
   if(bx||!bz)b.vx*=-.72;
   if(bz||!bx)b.vz*=-.72;
   if(!bx&&bz)b.x=nx;
   if(!bz&&bx)b.z=nz;
   // A newly built barrier can touch a ball; do not leave it wedged in that barrier.
   if(api.collider(b.x,b.z,rad)!==null){const [x,z]=norm(nx-b.x,nz-b.z);const backX=b.x-x*.40,backZ=b.z-z*.40;if(hasFloor(backX,backZ,r.removed)){b.x=backX;b.z=backZ;}}
  }
  b.a+=Math.hypot(b.vx,b.vz)*dt/rad;
  if(t<b.touch)continue;
  for(const p of r.players){
   if(p.respawn||p.jump||p.y>1.25)continue;
   const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz);
   if(d>rad+1.06)continue;
   const [ux,uz]=d>.01?[dx/d,dz/d]:[Math.sin(p.a),Math.cos(p.a)];
   const toward=p.vx*ux+p.vz*uz,ballToward=-(b.vx*ux+b.vz*uz);
   if(toward>4.4){
    const force=Math.min(24,8+toward*.93);
    b.vx=b.vx*.28+ux*force;b.vz=b.vz*.28+uz*force;
    b.from=p.id;
    api.event('beachBallRam',{id:p.id,x:b.x,z:b.z});
   }else if(ballToward>4&&t>=(p.gagSafe??0)&&t>=p.safe){
    const force=Math.min(10,3+ballToward*.42);
    p.v*=.78;p.vx-=ux*force;p.vz-=uz*force;p.gagSafe=t+950;
    b.vx=ux*3;b.vz=uz*3;
    api.event('beachBallBump',{id:p.id,by:b.from,x:p.x,z:p.z});
   }else{
    b.vx+=ux*1.8;b.vz+=uz*1.8;
   }
   b.touch=t+255;break;
  }
 }
}
function dropPie(g,c,r,t,api){
 const candidates=r.players.filter(p=>!p.respawn).sort((a,b)=>a.slot-b.slot);
 const p=candidates[g.spots++%Math.max(1,candidates.length)];
 if(!p)return;
 const bias=(g.spots%2?1:-1)*1.6;
 for(const n of [7,4,10,0,-4]){
  const x=p.x+Math.sin(p.a)*n+Math.cos(p.a)*bias,z=p.z+Math.cos(p.a)*n-Math.sin(p.a)*bias;
  if(!hasFloor(x,z,r.removed)||api.collider(x,z,.5)!==null||c.pies.some(q=>!q.hit&&Math.hypot(q.x-x,q.z-z)<4))continue;
  c.pies.push({id:++g.serial,x,z,at:t,land:t+SHENANIGANS.fall,hit:false});break;
 }
}
function tickPies(g,c,r,t,api){
 if(t>=c.next&&t<c.end-SHENANIGANS.fall){c.next=t+610;dropPie(g,c,r,t,api);}
 for(const q of c.pies){
  if(q.hit||t<q.land)continue;q.hit=true;
  if(!hasFloor(q.x,q.z,r.removed))continue;
  api.event('pieRainSplat',{x:q.x,z:q.z,id:null});
  for(const p of r.players){
   if(p.respawn||p.safe>t||p.y>1.55||t<(p.gagSafe??0)||Math.hypot(p.x-q.x,p.z-q.z)>SHENANIGANS.pieRadius)continue;
   p.gagSafe=t+1250;
   if(p.shield>t){api.event('shield',{id:p.id,x:p.x,z:p.z});continue;}
   p.v*=.55;p.vx*=.63;p.vz*=.63;
   api.event('toonHit',{id:p.id,by:'pie',x:p.x,z:p.z});
  }
 }
 c.pies=c.pies.filter(p=>t-p.land<460);
}
export function tickGags(r,t,api){
 const g=r.gags;if(!g)return;
 const heavy=r.wheel&&!r.wheel.stopped;
 if(heavy&&g.event){g.event=null;return;}
 if(!g.event&&g.wave<g.order.length&&t>=r.startAt+SHENANIGANS.times[g.wave]){
  if(heavy&&t<r.startAt+SHENANIGANS.times[g.wave]+9500)return;
  const kind=g.order[g.wave++];
  if(heavy||r.endAt-t<SHENANIGANS.warning+3600)return;
  g.spots=g.wave*3;
  g.event={kind,go:t+SHENANIGANS.warning,end:t+SHENANIGANS.warning+(kind==='balls'?SHENANIGANS.ballFor:SHENANIGANS.pieFor),balls:[],pies:[],next:0};
  if(kind==='balls')startBalls(g,g.event,r,t,api);
 }
 const c=g.event;if(!c)return;
 if(t>=c.end){g.event=null;return;}
 if(t<c.go)return;
 if(c.kind==='balls')tickBalls(g,c,r,t,api);
 else tickPies(g,c,r,t,api);
}
export function gagsPacket(r,t){
 const c=r.gags?.event;if(!c||r.status!=='round')return null;
 return {kind:c.kind,wait:Math.max(0,c.go-t),ms:Math.max(0,c.end-t),
  balls:c.balls.map(b=>[b.id,b.x,b.z,b.a,b.vx,b.vz]),
  pies:c.pies.map(p=>[p.id,p.x,p.z,t-p.at])};
}
