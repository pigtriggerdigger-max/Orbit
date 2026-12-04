// A single clock drives the winch, the lowering grille, and the bridge collider.
export const SLUICE_TRAVEL_MS=1100;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
export function advanceSluiceLock(lock,dt,motion){
 if(!lock.on)return false;
 const ready=lock.raised>=SLUICE_TRAVEL_MS;
 lock.raised=motion?Math.min(SLUICE_TRAVEL_MS,lock.raised+dt):SLUICE_TRAVEL_MS;
 if(lock.raised<SLUICE_TRAVEL_MS)return false;
 lock.settled=Math.min(850,(lock.settled??0)+dt);
 if(!ready){lock.body.enable=true;lock.settled=0;return true;}
 return false;
}
const line=(g,c,w,a,x,y,u,v)=>g.lineStyle(w,c,a).lineBetween(x,y,u,v);
function sheave(g,x,y,r,turn,active){
 g.fillStyle(0x182724,.98).fillCircle(x,y,r+5);
 g.fillStyle(0x615139).fillCircle(x,y,r);
 g.fillStyle(0x344039).fillCircle(x,y,r-4);
 for(let j=0;j<8;j++){
  const a=turn+j*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
  line(g,0x252c28,5,1,x+c*7,y+s*7,x+c*(r-2),y+s*(r-2));
  line(g,0xbb9d6b,2,.94,x+c*7,y+s*7-1,x+c*(r-3),y+s*(r-3)-1);
 }
 g.lineStyle(1.6,active?0xb4c6a1:0xd3ad74,.94).strokeCircle(x,y,r).strokeCircle(x,y,r-4);
 g.fillStyle(0xaa8c60).fillCircle(x,y,5);g.fillStyle(0x222e29).fillCircle(x,y,2.5);
 g.fillStyle(0xd6b580).fillCircle(x+Math.cos(turn)*(r-8),y+Math.sin(turn)*(r-8),2);
}
function linkage(g,points,advance){
 const segs=points.slice(1).map(([x,y],j)=>{
  const [l,t]=points[j],dx=x-l,dy=y-t,dist=Math.hypot(dx,dy);
  line(g,0x192825,4,.96,l,t,x,y);return {l,t,dx,dy,dist};
 });
 let carry=((advance%12)+12)%12;
 for(const {l,t,dx,dy,dist} of segs){if(dist<1)continue;
  for(;carry<dist;carry+=12){
   const x=l+dx*carry/dist,y=t+dy*carry/dist;
   g.lineStyle(1.2,0xb1956b,.78).strokeEllipse(x,y,Math.abs(dx/dist)*8+3,Math.abs(dy/dist)*6+3);
  }
  carry-=dist;
 }
}
export function paintSluiceLock(g,origin,w,motion){
 const x=origin+w.x,y=w.y-43,l=origin+w.l,r=origin+w.r,center=(l+r)/2,width=r-l;
 const t=w.raised/SLUICE_TRAVEL_MS,ready=t>=1;
 const torque=ease(clamp(t/.96)),lift=ease(clamp((t-.15)/.85));
 const bridge=w.h+(1-lift)*79,head=w.h-130,slot=w.h+4;
 const panelTop=head+136*lift,show=Math.max(0,slot-panelTop);
 // Shadowed sockets and the counterweight, in back of the playable bridge.
 g.fillStyle(0x182826,.74).fillRoundedRect(center-width*.40,head-12,width*.80,143,5);
 for(const rail of [center-width*.38,center+width*.38]){
  g.fillStyle(0x536050,.89).fillRect(rail-4,head-9,8,139);
  line(g,0x8d8d6d,1.1,.78,rail-2,head-7,rail-2,slot-8);
 }
 const camY=w.h-100,camX=l-12,weight=camY+12+65*lift;
 linkage(g,[[x,y-19],[x,y-69],[camX,camY],[camX,weight]],torque*76);
 linkage(g,[[camX,camY],[center,head-7],[center,Math.min(slot,panelTop+5)]],-lift*96);
 if(show>0){
  const a=center-width*.33,b=center+width*.33;
  g.fillStyle(0x3d4b40).fillRect(a,panelTop,b-a,Math.min(show,10));
  line(g,0xcaaf7b,1.25,.67,a,panelTop+2,b,panelTop+2);
  for(let xx=a+7;xx<b-4;xx+=12){line(g,0x64735e,4,.99,xx,panelTop+2,xx,slot);line(g,0xa1a180,1,.67,xx-1,panelTop+4,xx-1,slot);}
  if(show>41)line(g,0x859077,4,.8,a,panelTop+38,b,panelTop+38);
 }
 sheave(g,camX,camY,12,-torque*5.4,w.on);
 g.fillStyle(0x3c4a40).fillRoundedRect(camX-10,weight,20,25,3);
 line(g,0xb49d73,1.3,.78,camX-8,weight+4,camX+8,weight+4);
 g.fillStyle(0x243733).fillRoundedRect(x-12,y+12,24,30,3);
 line(g,0x8d8263,2,.9,x-15,y+38,x+15,y+38);
 sheave(g,x,y,22,torque*5.4,w.on);
 g.fillStyle(ready?0xb8d0a8:w.on?0xe1b473:0x93815e).fillCircle(x,y+30,3.1);
 g.fillStyle(0x1a2d2b,.96).fillRect(l,bridge+3,width,27);
 g.fillStyle(0x546157).fillRect(l+2,bridge+3,width-4,20);
 g.fillStyle(ready?0xb6bf9e:0x81775a).fillRect(l,bridge,width,4);
 for(let xx=l+12;xx<r-5;xx+=23){
  line(g,0x272f2d,1.2,.76,xx,bridge+4,xx+1,bridge+21);
  line(g,0x91967b,1,.5,xx+2,bridge+8,Math.min(xx+13,r-2),bridge+8);
 }
 // Water and old mortar dust disperse around the slot; neither is a hit effect.
 if(motion&&w.on&&(!ready||w.settled<850)){
  const phase=ready?w.settled/850:t*.55,opacity=Math.max(0,1-phase);
  for(let i=0;i<11;i++){
   const d=i%2?1:-1,px=center+d*(width*.34+phase*(15+i*2)),py=slot+16-Math.sin(phase*Math.PI)*(6+i%4*3);
   g.fillStyle(i%3?0xb3a17c:0x82918a,opacity*.18).fillEllipse(px,py+Math.sin(i*3)*5,15+i%4*4+phase*22,5+i%3);
  }
  for(let i=0;i<4;i++){const spread=(phase+i*.13)%1,yy=bridge+24+i*5;
   line(g,0xadc4af,1,opacity*.47,l-16-spread*13,yy,l+15+spread*17,yy-1);
   line(g,0xadc4af,1,opacity*.38,r-9-spread*13,yy,r+21+spread*16,yy-1);
  }
 }
}
