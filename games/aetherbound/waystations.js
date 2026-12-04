// In-attempt protection on the large traversal trials only. There is no unlock
// or fast travel, and restarting voluntarily still starts a fresh attempt.
export function buildWaystation(level,scene){
 const w=level?.width??1440;
 if(!scene.playing||scene.combat?.boss||level.puzzle||w<2500)return null;
 const candidates=level.platforms.filter(p=>{
  const x=p.x+p.w*.5;
  if(x<w*.38||x>w*.64||p.w<150)return false;
  if(level.doors.some(d=>Math.abs(d.x-x)<105&&Math.abs(d.y-p.y)<100))return false;
  if((level.dangers??[]).some(d=>Math.abs(d.x-x)<Math.max(110,(d.w??60)*.5+56)))return false;
  return !(level.hazards??[]).some(h=>p.y>610&&x+60>h.x&&x-60<h.x+h.w);
 });
 const ledge=candidates.sort((a,b)=>Math.abs(a.x+a.w/2-w*.52)-Math.abs(b.x+b.w/2-w*.52))[0];
 if(!ledge)return null;
 const art=scene.add.graphics().setDepth(5.2).setName('Waystation marker');
 return {x:ledge.x+ledge.w*.5,y:ledge.y,art,lit:false,record:null,painted:null};
}
export function drawWaystation(s){
 if(!s||s.painted===s.lit)return;
 s.painted=s.lit;
 const {x,y,art:g,lit}=s,c=lit?0xebc48a:0x867c63;
 g.clear().fillStyle(0x293633,.99).fillRoundedRect(x-17,y-82,34,78,3);
 g.fillStyle(0x526055).fillRect(x-16,y-80,7,75);
 g.fillStyle(0x1a2c29).fillRoundedRect(x-10,y-72,20,44,5);
 g.lineStyle(1.4,c,.85).strokeTriangle(x-8,y-55,x,y-66,x+8,y-55)
  .strokeTriangle(x-8,y-51,x,y-40,x+8,y-51);
 g.lineStyle(1.2,0xab9b79,.77).lineBetween(x-17,y-82,x+16,y-82).lineBetween(x-17,y-81,x-17,y-8);
 if(lit){g.fillStyle(0xf4bc74,.12).fillCircle(x,y-51,37);g.fillStyle(c,1).fillCircle(x,y-52,3.6);}
 g.fillStyle(0x8d8469).fillRect(x-22,y-9,44,6);
}
export function updateWaystation(scene){
 const s=scene.ascentCheckpoint;if(!s||scene.resetting||scene.paused||scene.completed)return;
 if(!s.lit&&scene.heroes.every(h=>!h.entered&&h.sprite.body.blocked.down&&Math.abs(h.sprite.x-s.x)<63&&Math.abs(h.sprite.body.bottom-s.y)<6)){
  s.lit=true;
  const banner=scene.add.text(s.x,s.y-105,'Waystation lit',{fontFamily:'Georgia,serif',fontSize:'18px',color:'#ead4a3',stroke:'#1b2322',strokeThickness:4})
    .setOrigin(.5).setDepth(12);
  scene.time.delayedCall(1550,()=>banner.destroy());
 }
 // Keep shards legitimately gathered later, up until the instant of a lost life.
 if(s.lit)s.record={index:scene.index,x:s.x,y:s.y,shards:scene.heroes.map(h=>!!h.shard)};
 drawWaystation(s);
}
export function restoreWaystation(scene,record){
 const s=scene.ascentCheckpoint;
 if(!s||!record||record.index!==scene.index||record.x!==s.x||record.y!==s.y)return;
 s.lit=true;s.record=record;
 for(const [i,h] of scene.heroes.entries()){
  const b=h.sprite.body,g=scene.gems[i];
  b.reset(s.x+(i?31:-31),h.sprite.y+s.y-b.bottom-4);
  h.invulnerable=800;
  if(record.shards[i]){
   h.shard=true;
   g.found=true;g.sprite.disableBody(true,true);g.halo.setVisible(false);
  }
 }
 scene.gemReady=scene.heroes.every(h=>h.shard);
 scene.progress();scene.paintGate();
}
