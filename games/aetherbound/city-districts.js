import {SLUICE_TRAVEL_MS,advanceSluiceLock,paintSluiceLock} from './sluice-mechanics.js';
import {bailiffWarning} from './frontier-combat-ink.js';
import {finishSluiceMaterials} from './patina-detail.js';
import {drawSluicePlate} from './architectural-world.js';
import { deathDebris, restingCollapse } from './boss-endings.js';
import { inkSprite } from './frontier-ink.js';
// Room-local geometry: [left, right, top]; wheel: [x, y, bridge-left, bridge-right, bridge-top].
export const DISTRICT_NAME='The Sluiceworks', DISTRICT_LANDMARK='The Old Tide Clock';
const ID='reed-sluiceworks', KEY='aetherbound-city-districts-v1', AX=15200,W=1440,Y=810, ENTRY=7876;
export const ROOMS=[
 ['Toll Stair','An easy climb before the water.',[[0,335,654],[425,674,598],[756,1030,646],[1130,1440,646]]],
 ['The First Wheel','Turn the brass wheel to uncover a crossing.',[[0,353,654],[736,959,626],[1048,1440,654]],[[270,654,479,656,602]]],
 ['Flood Marks','The sandstone shelves are safe. The dark water is not.',[[0,291,654],[443,607,584],[766,943,532],[1093,1213,588],[1325,1440,654]]],
 ['Twin Gates','Each wheel uncovers its own bridge.',[[0,300,654],[598,866,618],[1158,1440,654]],[[222,654,388,519,654],[745,618,957,1080,615]]],
 ['Chain Gallery','Turn the wheel below, then climb above the old chain.',[[0,330,654],[674,845,532],[975,1140,588],[1250,1440,654]],[[250,654,442,568,596]]],
 ['The Stilling Basin','Land on the narrow piers before jumping again.',[[0,244,654],[389,491,622],[646,742,574],[892,992,622],[1144,1248,576],[1357,1440,642]]],
 ['Backwash','Climb to the wheel above the current.',[[0,285,654],[400,559,570],[846,1066,616],[1164,1260,549],[1340,1440,608]],[[485,570,639,751,571]]],
 ['The Three Locks','Three wheels, three crossings. One lock at a time.',[[0,265,654],[555,745,598],[1025,1188,550],[1378,1440,620]],[[182,654,356,474,621],[648,598,826,929,553],[1105,550,1250,1310,567]]],
 ['The Old Tide Clock','Follow the service ledges to the clock chamber.',[[0,294,654],[438,580,592],[714,837,510],[983,1153,572],[1260,1440,647]]],
 ['The Undertow Bailiff','Jump the marked surge, then strike during its recovery.',[[0,1440,654]],[],true],
];
const clamp=(x,l,r)=>Math.min(r,Math.max(x,l));
let progress={seen:false,cleared:0,replay:null};
try{const s=JSON.parse(localStorage.getItem(KEY))?.[ID];if(s)progress={seen:!!s.seen,cleared:clamp(Number.isInteger(s.cleared)?s.cleared:0,0,10),replay:Number.isInteger(s.replay)&&s.replay>=0&&s.replay<10?s.replay:null};}catch{}
function save(){try{const all=JSON.parse(localStorage.getItem(KEY))||{};localStorage.setItem(KEY,JSON.stringify({...all,[ID]:progress}));}catch{}}
export function districtRecord(){return {...progress,landmark:progress.cleared>=9};}

const BRASS=0xc19862;
function brick(g,x,y,w,h){
 g.fillStyle(0x4b5850).fillRect(x,y,w,h);g.lineStyle(1,0x202d2c,.65);
 for(let i=0;i<h/16;i++){const yy=y+i*16;g.lineBetween(x,yy,x+w,yy);for(let xx=x+(i%2?19:43);xx<x+w;xx+=48)g.lineBetween(xx,yy,xx,Math.min(y+h,yy+16));}
 g.fillStyle(0x918975).fillRect(x,y,w,4);g.lineStyle(1,0xd0b38a,.65).lineBetween(x,y,x+w,y);
}
function arch(g,x,y,r,drop){
 g.beginPath().moveTo(x-r,y+drop).lineTo(x-r,y);
 for(let k=1;k<=24;k++){const a=Math.PI+k*Math.PI/24;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.86);}
 g.lineTo(x+r,y+drop).strokePath();
}
function newButton(parent,cls,label,click){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=click;b.hidden=true;parent.append(b);return b;}
export function installCityDistrict(scene,front,width){
 const ui=scene.overlay,root=ui.parentElement;
 front.fillStyle(0x192924).fillRect(ENTRY-31,627,62,73).fillCircle(ENTRY,627,31);
 front.lineStyle(6,0x857d60,.97);arch(front,ENTRY,627,33,73);
 front.lineStyle(2,BRASS,.7).strokeCircle(ENTRY,649,15).lineBetween(ENTRY-12,649,ENTRY+12,649).lineBetween(ENTRY,637,ENTRY,661);
 const entry=newButton(ui,'city-task district-entry','Enter Sluiceworks · F',use),act=newButton(ui,'district-action','Turn wheel · F',use),exit=newButton(ui,'city-return district-exit','Leave district · Esc',leave);
 const tip=document.createElement('p');tip.className='district-tip';tip.setAttribute('role','status');tip.hidden=true;ui.append(tip);
 let index=null,room=null,wheels=[],boss=null,parts=[],colliders=[],mechanism=null,street=null,feedback='',messageMs=0,age=0,checkpoint=null;
 function say(s){feedback=s;messageMs=1800;}
 function cleanup(){colliders.forEach(c=>c.destroy());parts.forEach(p=>p.destroy());colliders=[];parts=[];}
 function slab([l,r,y],enabled=true){
  const o=scene.add.rectangle(AX+(l+r)/2,y+45,r-l,90).setVisible(false);
  scene.physics.add.existing(o,true);o.body.enable=enabled;parts.push(o);
  for(const h of scene.heroes)colliders.push(scene.physics.add.collider(h,o));
  return o.body;
 }
 function respawn(i,atCheckpoint=true){const p=atCheckpoint?checkpoint:null;scene.heroes[i].body.reset(AX+(p?p[0]+i*42:92+i*53),(p?p[1]:room[2][0][2])-63);scene.jumpQueue[i]=scene.coyote[i]=0;}
 function setup(n){
  cleanup();index=n;room=ROOMS[n];checkpoint=null;age=messageMs=0;
  const floor=scene.add.graphics().setDepth(3);mechanism=scene.add.graphics().setDepth(7);parts.push(floor,mechanism);
  drawSluicePlate(floor,AX,n);
  finishSluiceMaterials(floor,AX,n);
  for(const p of room[2]){slab(p);brick(floor,AX+p[0],p[2],p[1]-p[0],Y-p[2]);}
  wheels=(room[3]||[]).map(([x,y,l,r,h])=>({x,y,l,r,h,on:false,raised:0,body:slab([l,r,h],false)}));
  boss=room[4]?{hp:6,x:878,phase:'approach',elapsed:0,target:0,tagged:new Set(),hit:0,lock:0}:null;
  if(boss){boss.art=inkSprite(scene,'bailiff',1.03).setDepth(8.7);boss.warningInk=scene.add.graphics().setDepth(9.1);parts.push(boss.art,boss.warningInk);}
  scene.inputKeys.clear();scene.heroes.forEach((_,i)=>respawn(i));
  if(scene.motion){scene.cameras.main.fadeEffect?.reset();scene.cameras.main.fadeIn(230,19,30,30);}
  scene.heading.textContent=room[0];ui.querySelector('.city-heading small').textContent='Reedwater / Sluiceworks';
  render();
 }
 function nearBank(){return scene.heroes.some(h=>Math.abs(h.x-ENTRY)<82&&Math.abs(h.body.bottom-700)<36)&&!scene.hostile.active;}
 function streetUpdate(){
  const near=nearBank();
  entry.hidden=!near;
  const label=progress.replay!==null||progress.cleared&&progress.cleared<10?'Resume Sluiceworks · F':progress.cleared===10?'Replay Sluiceworks · F':'Enter Sluiceworks · F';
  if(entry.textContent!==label)entry.textContent=label;
  if(near&&!progress.seen){progress.seen=true;save();}
 }
 function enter(){
  if(!nearBank())return;
  if(progress.cleared===10&&progress.replay===null){progress.replay=0;save();}
  street=scene.heroes.map(h=>({x:h.x,y:h.y}));
  ui.classList.add('in-district');root.classList.add('playing-district');
  entry.hidden=scene.card.hidden=true;exit.hidden=tip.hidden=false;
  scene.physics.world.setBounds(AX,0,W,Y+30,true,true,true,false);
  scene.cameras.main.setBounds(AX,0,W,Y).setZoom(1).setScroll(AX,0);
  setup(progress.replay??progress.cleared);
 }
 function restore(){
  scene.physics.world.setBounds(0,0,width,810,true,true,true,true);
  scene.cameras.main.setBounds(0,-460,width,1600).setZoom(1).setScroll(clamp(street[0].x-720,0,width-W),0);
  scene.heroes.forEach((h,i)=>h.body.reset(street[i].x,street[i].y));
 }
 function leave(){
  if(index===null)return;
  cleanup();restore();index=null;room=null;boss=null;scene.activeDistrict=null;
  scene.inputKeys.clear();scene.jumpQueue.fill(0);scene.coyote.fill(0);
  ui.classList.remove('in-district');root.classList.remove('playing-district');
  tip.hidden=act.hidden=exit.hidden=true;streetUpdate();
 }
 function actors(){return scene.solo?[scene.heroes[scene.controlled]]:scene.heroes;}
 function wheelNear(){return wheels.find(w=>!w.on&&actors().some(a=>Math.abs(a.x-AX-w.x)<69&&Math.abs(a.body.bottom-w.y)<46));}
 function use(){
  if(scene.journalOpen||scene.roadMapOpen)return;
  if(index===null){enter();return;}
  const w=wheelNear();
  if(w){w.on=true;say(scene.motion?'The chain draws tight.':'The bridge is ready.');advanceSluiceLock(w,0,scene.motion);}
 }
 function strike(key){
  if(!boss||boss.lock>0||boss.phase!=='recover'||boss.hp<=0)return;
  const h=scene.heroes[scene.solo?scene.controlled:key==='arrowdown'?1:0];
  if(Math.abs(h.x-AX-boss.x)<112&&h.body.bottom>549){
   boss.lock=330;boss.hp--;boss.hit=140;
   if(!boss.hp){boss.phase='defeated';boss.fall=0;say('The Bailiff falls. The far gate is open.');}
  }
 }
 function input(key){
  if(key==='f'&&(index!==null||nearBank())){use();return true;}
  if(index===null)return false;
  if(key==='escape'){leave();return true;}
  if(key==='s'||key==='arrowdown'){strike(key);return true;}
  return ['q','e','/'].includes(key);
 }
 function wash(i){respawn(i);say(checkpoint?'Swept back to the lock checkpoint.':'Swept back to the chamber entrance.');}
 function bossTick(dt){
  if(!boss||boss.hp<=0)return;
  boss.lock=Math.max(0,boss.lock-dt);boss.hit=Math.max(0,boss.hit-dt);boss.elapsed+=dt;
  const a=actors().reduce((best,h)=>Math.abs(h.x-AX-boss.x)<Math.abs(best.x-AX-boss.x)?h:best);
  if(boss.phase==='approach'){
   const gap=a.x-AX-boss.x;
   if(Math.abs(gap)>102&&a.x-AX>350)boss.x=clamp(boss.x+Math.sign(gap)*dt*.135,460,1170);
   if(boss.elapsed>=850&&a.x-AX>350&&Math.abs(a.x-AX-boss.x)<228){boss.target=clamp(a.x-AX,295,1250);boss.phase='windup';boss.elapsed=0;boss.tagged.clear();}
  }else if(boss.phase==='windup'&&boss.elapsed>690){
   boss.phase='surge';boss.elapsed=0;boss.from=boss.x;
   // Stop beside the marked spot rather than disappearing behind the player's sprite.
   const side=Math.sign(boss.from-boss.target)||1;
   const choices=[side,-side].map(d=>clamp(boss.target+d*96,460,1170));
   const spacing=x=>Math.min(...scene.heroes.map(h=>Math.abs(h.x-AX-x)));
   boss.surgeEnd=spacing(choices[0])>=spacing(choices[1])?choices[0]:choices[1];
  }else if(boss.phase==='surge'){
   boss.x=boss.from+(boss.surgeEnd-boss.from)*Math.min(1,boss.elapsed/275);
   actors().forEach(h=>{const i=scene.heroes.indexOf(h);if(!boss.tagged.has(i)&&Math.abs(h.x-AX-boss.target)<121&&h.body.bottom>616){boss.tagged.add(i);wash(i);}});
   if(boss.elapsed>=305){boss.phase='recover';boss.elapsed=0;}
  }else if(boss.phase==='recover'&&boss.elapsed>=1100){boss.phase='approach';boss.elapsed=0;}
 }
 function render(){
  const g=mechanism;g.clear();
  for(const w of wheels)paintSluiceLock(g,AX,w,scene.motion);
  if(checkpoint){
   const [x,y]=checkpoint,cx=AX+x+20;
   g.lineStyle(1.2,0xcac79d,.69).lineBetween(cx-42,y+2,cx+42,y+2);
   g.fillStyle(0xd4bc80,.84).fillTriangle(cx-5,y-3,cx,y-12,cx+5,y-3);
  }
  const lock=wheels.some(w=>w.raised<SLUICE_TRAVEL_MS)||(boss&&boss.hp>0),x=AX+1402,y=room[2].at(-1)[2];
  g.fillStyle(0x1a2826,.98).fillRect(x-23,y-77,46,77).fillCircle(x,y-77,23);
  g.lineStyle(2,lock?0x937254:0xb6c5a5,1);arch(g,x,y-77,24,77);
  if(lock)for(let k=-15;k<=15;k+=10)g.lineBetween(x+k,y-83,x+k,y);
  else g.lineStyle(2,0xd2bc87,.7).lineBetween(x-10,y-41,x+10,y-41).lineBetween(x+10,y-41,x+4,y-46).lineBetween(x+10,y-41,x+4,y-36);
  if(!boss)return;
  const bx=AX+boss.x,base=654,hurt=boss.hit>0;
  const visual=boss.elapsed/(boss.phase==='windup'?690:boss.phase==='surge'?305:boss.phase==='recover'?1100:850);
  boss.warningInk.clear();
  if(boss.phase==='windup'||boss.phase==='surge')bailiffWarning(boss.warningInk,AX+boss.target,base,boss.phase==='surge',Math.min(1,visual),scene.motion);
  g.fillStyle(0x151f20,.56).fillEllipse(bx,base-2,145,15);
  if(boss.hp<=0){const t=Math.min(1,boss.fall/1050);restingCollapse(boss.art,bx,base,t,1,scene.motion);boss.art.ritual('fall',t,scene.motion);deathDebris(g,bx,base,t,0xc2cead,scene.motion);return;}
  const tilt=boss.phase==='windup'?-.06:boss.phase==='surge'?.08:boss.phase==='defeated'?-1.28:0;
  const drop=boss.phase==='defeated'?-8:0;
  boss.art.setPosition(bx,base+drop).setRotation(tilt)
   .setAlpha(boss.hp<=0?.56:1).setTint(hurt?0xffd29f:boss.phase==='recover'?0xffedc8:0xffffff).ritual(boss.phase,visual,scene.motion);

 }
 function update(dt){
  age+=dt;
  for(const w of wheels)if(advanceSluiceLock(w,dt,scene.motion))say('The bridge is ready.');
  for(const [i,h] of scene.heroes.entries())if(h.body.top>780){
   if(scene.solo&&i!==scene.controlled){
    const lead=scene.heroes[scene.controlled];
    if(lead.body.blocked.down&&lead.body.bottom<675)h.body.reset(lead.x,lead.y);else respawn(i);
   }else wash(i);
  }
  // Long multi-lock rooms already keep opened wheels when a hero falls.
  // Rest at a permanently solid center shelf, never on the new mechanism.
  if(wheels.length>=2)for(const [i,[l,r,y]] of room[2].entries()){
   if(i===0||i===room[2].length-1||r-l<130||checkpoint?.[0]>=l)continue;
   if(!wheels.filter(w=>w.r<=l).every(w=>w.raised>=SLUICE_TRAVEL_MS))continue;
   if(actors().every(h=>h.x>AX+l+18&&h.x<AX+r-18&&h.body.blocked.down&&Math.abs(h.body.bottom-y)<5)){
    checkpoint=[l+42,y];say('Lock checkpoint reached.');
   }
  }
  if(boss?.phase==='defeated')boss.fall+=dt;
  bossTick(dt);render();
  const w=wheelNear(),ready=boss?.phase==='recover';
  act.hidden=!w&&!boss;const kind=w?'wheel':'strike';if(act.dataset.kind!==kind)act.dataset.kind=kind;const label=w?'Turn wheel · F':'Strike · S / ↓';if(act.textContent!==label)act.textContent=label;act.disabled=!w&&!ready;act.onclick=w?use:()=>strike('s');
  const count='Level '+(index+1)+' / 10'+(boss?' · Bailiff: '+boss.hp+' / 6':wheels.length?' · Locks: '+wheels.filter(w=>w.raised>=SLUICE_TRAVEL_MS).length+' / '+wheels.length:'');
  if(scene.count.textContent!==count)scene.count.textContent=count;
  messageMs=Math.max(0,messageMs-dt);
  const hint=messageMs?feedback:ready?'Now! Strike the Bailiff during its recovery.':room[1];
  if(tip.textContent!==hint)tip.textContent=hint;
  if(age<280||wheels.some(w=>w.raised<SLUICE_TRAVEL_MS)||boss?.hp>0)return;
  if(!actors().every(h=>h.x>=AX+1397&&(h.body.blocked.down||h.body.touching.down)&&Math.abs(h.body.bottom-room[2].at(-1)[2])<6))return;
  progress.cleared=Math.max(progress.cleared,index+1);
  if(progress.replay!==null)progress.replay=index===9?null:index+1;
  save();
  if(index<9){setup(index+1);return;}
  leave();say('Sluiceworks complete.');
  tip.textContent='Sluiceworks complete. The Tide Clock is in your Road Atlas.';tip.hidden=false;
  scene.time.delayedCall(3500,()=>{if(index===null)tip.hidden=true;});
 }
 return {get active(){return index!==null;},streetUpdate,update,input,leave,streetPositions(){return street;},destroy(){if(index!==null)cleanup();root.classList.remove('playing-district');}};
}
