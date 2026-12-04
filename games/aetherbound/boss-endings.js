// Visual-only events. No hitboxes or damage are created here.
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-unit(x),3);
export function deathDebris(g,x,y,progress,color,moving=true,large=false){
 const p=unit(progress),tail=(1-p)*(1-p),radius=large?146:84;
 if(p<=0||p>=1)return;
 if(!moving){g.lineStyle(2,color,.40*tail).strokeEllipse(x,y-4,radius*.75,10);return;}
 const r=20+ease(p)*radius;
 g.lineStyle(large?2.7:1.7,color,.66*tail).strokeEllipse(x,y-6,r*2,17+r*.09);
 if(p<.57)g.lineStyle(1.2,color,.32*tail).strokeEllipse(x,y-6,r*2.32,24+r*.13);
 for(let i=0;i<(large?22:12);i++){
  const angle=i*2.399963,spread=(.30+(i%6)*.13)*r,xx=x+Math.cos(angle)*spread;
  const arc=(1-p)*p*4*(23+(i*19)%63),yy=y-7-arc-(large?12:0);
  const size=(2+i%5)*(1-p);
  g.fillStyle(i%4?color:0xe0d4bd,tail*(.34+(i%4)*.14))
   .fillTriangle(xx-size,yy,xx+size,yy+size*.76,xx+size*.24,yy-size*2);
 }
}
export function restingCollapse(img,x,y,p,facing,moving=true){
 const hit=unit(p),drop=ease(Math.max(0,(hit-.10)/.9));
 img.setPosition(x+(moving?facing*20*drop:0),y+(moving?3*drop:0))
  .setRotation(moving?-facing*(.13*Math.sin(hit*Math.PI)+1.16*drop):0)
  .setAlpha(1-.92*unit((hit-.25)/.75));
}
export function installEndingArt(scene,boss){
 const g=scene.add.graphics().setDepth(7.04);
 const draw=boss.actor.draw;
 const color=boss.spec.color||0xc6b785;
 boss.actor.draw=function(pose){
  const p=unit(pose.dead||0),motion=!!pose.time,changing=pose.state==='transition';
  const reveal=unit(pose.phaseReveal??1);
  // Lower the silhouette into the last impact rather than just dimming in place.
  const crouch=motion&&p>0?13*Math.sin(Math.PI*p)+15*p:0;
  const inhale=changing&&motion?Math.sin(Math.PI*reveal):0;
  draw.call(this,{...pose,y:pose.y+crouch,wind:(pose.wind??0)+inhale*.28});
  g.clear();
  if(changing){
   const r=45+95*ease(reveal),a=Math.sin(Math.PI*reveal)*.62;
   g.lineStyle(2.6,color,a).strokeEllipse(pose.x,pose.y-18,r*2,22+r*.17);
   if(motion)for(let k=0;k<12;k++){
    const left=k%2?-1:1,dx=left*(21+(k%6)*12+reveal*33),dy=22+(k*24)%107+reveal*46;
    g.lineStyle(1.3,color,a*(.4+(k%3)*.25)).lineBetween(pose.x+dx,pose.y-dy,pose.x+dx+left*5,pose.y-dy-16);
   }
  }
  if(p>0)deathDebris(g,pose.x,pose.y,p,color,motion,true);
 };
}
