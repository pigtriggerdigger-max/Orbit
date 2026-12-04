// Visuals consume the same bounds already used by the combat checks. No new hazards.
const clamp=t=>Math.max(0,Math.min(1,t));
function line(g,c,a,w,x,y,xx,yy){g.lineStyle(w,c,a).lineBetween(x,y,xx,yy);}
function gates(g,x,y,r,c,a){
 line(g,0x182322,.94,5,x-r,y,x+r,y);
 line(g,c,a,2,x-r,y,x+r,y);
 for(const side of [-1,1]){
  const q=x+r*side;
  line(g,c,a,2,q,y-11,q,y+2);
  line(g,c,a*.75,1.5,q,y-11,q+9*side,y-15);
 }
}
export function rootWarning(g,x,y,live,progress,motion){
 const c=live?0xc9edb3:0x9fba91, w=50;
 gates(g,x,y-3,w,c,.86);
 g.fillStyle(c,live?.18:.09).fillEllipse(x,y-3,100,19);
 g.lineStyle(1.9,c,.8).strokeEllipse(x,y-5,100,20);
 const v=live?1:clamp(progress);
 for(const i of [-2,-1,0,1,2]){
  const xx=x+i*19,h=(44-Math.abs(i)*7)*(live?1:.12+v*.18);
  if(live)g.fillStyle(0x547453,.62).fillTriangle(xx-9,y-1,xx+3,y-h,xx+10,y-4);
  line(g,c,live?.90:.63,live?2:1.3,xx-7,y-2,xx+2,y-h);
  if(live&&motion)line(g,c,.59*(1-v*.44),1.2,xx+3,y-h*1.04,xx+11,y-h*1.26);
 }
}
export function ramWarning(g,{x,y,left,right,direction,to,live,progress,motion,arenaLeft,arenaRight}){
 const c=live?0xffd293:0xe5aa72;
 if(!live){
  const start=Math.max(arenaLeft,left),end=Math.min(arenaRight,right);
  g.fillStyle(c,.085).fillRect(start,y-11,end-start,12);
  gates(g,(start+end)*.5,y-3,(end-start)*.5,c,.76);
  const marks=Math.min(6,Math.floor((end-start)/50));
  for(let i=0;i<marks;i++){
   const xx=start+32+i*49, a=motion?.32+.57*clamp(progress*1.35-i*.07):.67;
   line(g,c,a,2,xx-direction*8,y-28,xx+direction*5,y-20);
   line(g,c,a,2,xx+direction*5,y-20,xx-direction*8,y-12);
  }
  line(g,c,.84,2,to,y-36,to,y-4);
  return;
 }
 const a=Math.max(arenaLeft,x-85),b=Math.min(arenaRight,x+85);
 gates(g,(a+b)*.5,y-3,(b-a)*.5,c,.91);
 g.fillStyle(c,.16).fillRect(a,y-12,b-a,13);
 if(motion)for(let i=0;i<7;i++){
  const k=(i+.8)*11,xx=x-direction*(29+k),yy=y-10-i*4.5;
  line(g,c,.54-i*.047,2,xx,yy,xx-direction*(16+i*3),yy-1);
 }
}
export function bailiffWarning(g,x,y,live,progress,motion){
 const c=live?0xbaf2e6:0xe2b381, w=121;
 gates(g,x,y-3,w,c,.95);
 g.fillStyle(c,live?.21:.09).fillRect(x-w,y-(live?25:9),2*w,live?26:10);
 for(let i=0;i<9;i++){
  const xx=x-w+13+i*27,h=live?29+Math.sin(i*.73)*10:Math.min(12,4+progress*7);
  const drift=live&&motion?Math.sin(progress*6+i)*6:0;
  if(live)g.fillStyle(0x6bb5b0,.52).fillTriangle(xx-11,y-3,xx+drift,y-h,xx+12,y-3);
  line(g,c,live?.84:.68,live?2:1.4,xx-8,y-4,xx+drift,y-h);
  if(live&&motion)line(g,c,.38,1.1,xx+drift,y-h-4,xx+drift+2,y-h-10);
 }
}
