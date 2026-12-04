import {paintRegionalMist} from './architectural-world.js';
import { deathDebris, restingCollapse } from './boss-endings.js';
import { inkSprite } from './frontier-ink.js';
import { FRONTIER_CREATURES as types } from "./frontier-creatures.js";
import { discoverFrontierCreature } from "./creature-index.js";
// Enemy settlements are part of the same road, not separate menu levels.
export const HOSTILE_END=14960;
export const FRONTIER_LEDGES = [
 [10890,626,150],[11020,552,178],[11226,477,198],
 [13020,627,150],[13157,552,175],[13355,477,208],
];
const FLOOR=700;
export const HOSTILE_TOWNS=[
 {id:'north-gate',name:'Gloamwatch',edge:10730,end:12645,sign:10855,gate:10980,checkpoint:10655,
  sky:0x574b4c, stone:0x59504b, trim:0xb89a73, accent:0xd5a078,
  guards:[[11126,11045,11255,'sweep'],[11712,11540,11850,'sweep'],[12180,12020,12330,'sigil']],
  places:[[11406,700,'The Broken Tollhouse','The last toll was paid in lamp oil. The keeper never came to collect it.'],[12370,700,'The Bell Without a Clapper','The tower faces the capital, but its bell cannot call anyone home.'],
   [11110,552,'The Signal Loft','A brass shutter once turned lantern flashes into messages across the valley.','loft'],
   [11318,477,'The Slate Lookout','The watch kept its old city map here. The eastern road is drawn in a different hand.','lookout'],
   [11994,700,'The Sealed Cistern','A cold draft escapes around the stones. The streets below still carry water.','cistern']],
  archive:'The toll ledgers name a supply road that was never on the Crown’s maps.'},
 {id:'east-gate',name:'Blacksluice',edge:12800,end:14960,sign:12935,gate:13085,checkpoint:12715,
  sky:0x3d4c50,stone:0x4e5b59,trim:0x98a99d,accent:0xb2cccc,
  guards:[[13280,13180,13415,'sigil'],[13860,13700,14045,'sweep'],[14405,14215,14585,'sigil']],
  places:[[13600,700,'The Tarred Quay','Skiffs are tied to iron rings half-buried in the roadway.'],[14770,700,'The Buried Floodgate','Someone scratched an evacuation route into the gate’s century-old timber.'],
   [13243,552,'The Chain Hoist','Four chains disappear into the quay. The smallest was used to pull the gate shut.','hoist'],
   [13456,477,'The Tide Observatory','The last reading is still marked in chalk. It rose on the night the patrols came.','observatory'],
   [14388,700,'The Drowned Weighhouse','The stone pans were too heavy to salvage. One still holds a stack of copper weights.','scales']],
  archive:'The floodgate plans show a channel below the city, sealed from both sides.'},
];
const KEY='aetherbound-enemy-towns-v1';
function readProgress(){
 try{const data=JSON.parse(localStorage.getItem(KEY));if(data?.version===1&&data.towns&&typeof data.towns==='object')return data.towns;}catch{}
 return {};
}
const progress=readProgress();
function record(town){return progress[town.id]??(progress[town.id]={found:false,cleared:false,places:[]});}
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:1,towns:progress}));}catch{}}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function hostileTownAt(x){const t=HOSTILE_TOWNS.find(t=>x>=t.edge&&x<t.end);if(!t)return null;const r=record(t);return {name:r.found?t.name:'Uncharted settlement',found:r.found,cleared:r.cleared,landmarks:r.places.length,total:t.places.length};}
export function hostileAtlas(){
 return HOSTILE_TOWNS.map(t=>{
  const r=record(t);
  return {id:t.id,name:r.found?t.name:'Uncharted settlement',found:r.found,cleared:r.cleared,places:t.places.map(([,,name,note])=>r.places.includes(name)?{name,note}:null),archive:r.cleared?t.archive:null};
 });
}
function arch(g,x,bottom,width,height,color){
 const r=width*.5,y=bottom-height+r;
 g.fillStyle(color).fillRect(x-r,y,width,bottom-y);
 g.beginPath().moveTo(x-r,y);for(let i=1;i<=20;i++){const a=Math.PI+i*Math.PI/20;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}
 g.closePath().fillPath();
}
function battlement(g,x,h,w,color){
 g.fillStyle(color).fillRect(x,h,w,FLOOR-h);
 for(let i=0;i<w-14;i+=27)g.fillRect(x+i,h-16,15,19);
}
const houseOffsets=[
 [[60,480,150],[230,400,238],[517,473,151],[824,439,225],[1128,499,152],[1410,409,180],[1610,471,178]],
 [[65,457,167],[370,414,210],[621,481,195],[969,421,200],[1214,477,154],[1516,388,211],[1800,456,210]],
];
function paintLandmark(g,x,y,kind,t){
 const ink=0x292f2b, trim=t.trim;
 switch(kind){
 case "loft":
   g.fillStyle(0x574836).fillRect(x-32,y-93,64,92).fillTriangle(x-43,y-93,x-6,y-123,x+40,y-93);
   g.lineStyle(2,trim,.85).strokeRect(x-18,y-75,36,45).lineBetween(x-12,y-68,x+12,y-68).lineBetween(x-12,y-58,x+12,y-58);
   g.fillStyle(0xd2a875,.92).fillEllipse(x,y-43,12,19);break;
 case "lookout":
   g.lineStyle(3,trim,.74).lineBetween(x-68,y-36,x+67,y-36).lineBetween(x-66,y-41,x-66,y).lineBetween(x+66,y-41,x+66,y);
   g.lineStyle(2,ink,.9).lineBetween(x+21,y,x+21,y-96).lineBetween(x+21,y-96,x+57,y-76);
   g.fillStyle(0x946b52,.82).fillTriangle(x+21,y-96,x+57,y-76,x+21,y-58);
   g.fillStyle(0x4f4d3f).fillRect(x-34,y-22,44,16);break;
 case "cistern":
   g.fillStyle(0x524c41).fillEllipse(x,y-10,112,25);g.lineStyle(3,trim,.73).strokeEllipse(x,y-13,106,24);
   g.lineStyle(1,ink,.92).lineBetween(x-44,y-10,x+45,y-15).lineBetween(x-38,y-4,x+35,y-6).lineBetween(x-38,y-17,x+32,y-22);
   g.lineStyle(2,trim,.65).lineBetween(x-43,y-15,x-44,y-46).lineBetween(x+44,y-16,x+44,y-44);break;
 case "hoist":
   g.fillStyle(0x564d3c).fillRect(x-40,y-80,10,80).fillRect(x+35,y-80,10,80).fillRect(x-49,y-86,95,10);
   g.lineStyle(3,trim,.83).strokeCircle(x+4,y-51,23).lineBetween(x+4,y-76,x+4,y-27).lineBetween(x-20,y-51,x+28,y-51);
   for(let i=0;i<5;i++)g.lineStyle(1.2,trim,.6).strokeEllipse(x+30,y-52+i*9,5,11);break;
 case "observatory":
   g.fillStyle(ink,.86).fillRect(x-46,y-75,92,75).fillCircle(x,y-73,46);
   g.lineStyle(2,trim,.79).strokeCircle(x,y-67,26).lineBetween(x,y-93,x,y-40).lineBetween(x-27,y-67,x+27,y-67);
   g.lineStyle(2,trim,.56).lineBetween(x-57,y-1,x+58,y-1);break;
 case "scales":
   g.lineStyle(4,trim,.82).lineBetween(x,y,x,y-77).lineBetween(x-48,y-62,x+50,y-70);
   for(const f of [-1,1]){const a=x+f*41,py=y-29-f*4;g.lineStyle(1.4,trim,.86).lineBetween(a,y-68,a-14,py).lineBetween(a,y-68,a+14,py);g.fillStyle(0x715c47).fillEllipse(a,py,29,9);}
   g.fillStyle(0x534b3b).fillRect(x-20,y-8,40,8);break;
 default:
   g.fillStyle(0x373e37,.95).fillRect(x-38,y-82,76,82);
   g.lineStyle(2,trim,.78).strokeRect(x-40,y-84,80,50).lineBetween(x-20,y-65,x+20,y-65).lineBetween(x-15,y-54,x+15,y-54);
 }
}
export function paintHostileTowns(scene,townArt,front){
 const distant=scene.add.graphics().setDepth(-5);
 for(const [i,t] of HOSTILE_TOWNS.entries()){
  paintRegionalMist(distant,t.edge,t.end,t.sky,i?0x86969b:0x8c726c);
  distant.fillStyle(i?0x445556:0x4b4143,.52);
  for(const [dx,dy,w] of houseOffsets[i])distant.fillRect(t.edge+dx+83,dy-125,w+51,485).fillTriangle(t.edge+dx+68,dy-125,t.edge+dx+w*.68,dy-181,t.edge+dx+w+142,dy-125);
  for(const [dx,y,w] of houseOffsets[i]){
   const x=t.edge+dx;
   townArt.fillStyle(t.stone).fillRect(x,y,w,FLOOR-y);
   if(i===0)battlement(townArt,x,y,w,t.stone);
   else townArt.fillStyle(0x343f3e).fillTriangle(x-13,y+5,x+w*.56,y-63,x+w+17,y+5);
   townArt.lineStyle(2,t.trim,.56).lineBetween(x,y+3,x+w,y+3);
   for(let row=y+31;row<FLOOR-6;row+=29){
    townArt.lineStyle(1,t.trim,.17).lineBetween(x+4,row,x+w-4,row);
    for(let seam=x+(row%51);seam<x+w-5;seam+=54)townArt.lineStyle(1,0x303333,.53).lineBetween(seam,row,seam+6,row+18);
   }
   for(let sx=x+28;sx<x+w-25;sx+=52){
    arch(townArt,sx,y+92,25,52,0x302f2d);
    townArt.fillStyle(t.accent,.40).fillRect(sx-2,y+55,4,34);
   }
   arch(townArt,x+w*.59,FLOOR,57,103,t.trim);
   arch(townArt,x+w*.59,FLOOR,46,93,0x2c3431);
  }
  const gx=t.gate;
  battlement(townArt,gx-119,399,238,t.stone);
  arch(townArt,gx,FLOOR,148,242,t.trim);
  arch(townArt,gx,FLOOR,130,234,0x2d3836);
  townArt.fillStyle(i?0x665b49:0x775249,.83).fillRect(gx-23,407,46,76).fillTriangle(gx-23,483,gx+23,483,gx,504);
  townArt.lineStyle(1.7,t.trim,.78).strokeEllipse(gx,445,23,30).lineBetween(gx,434,gx,459);
  front.fillStyle(t.stone).fillRect(t.edge-180,FLOOR,t.end-t.edge+180,160);
  front.fillStyle(t.trim,.78).fillRect(t.edge-180,FLOOR,t.end-t.edge+180,4);
  for(let x=t.edge-157;x<t.end-15;x+=53)front.lineStyle(1,0x273332,.58).lineBetween(x,FLOOR+7,x+6,FLOOR+36).lineBetween(x+6,FLOOR+36,x+42,FLOOR+42);
  for(const [x,y,name,,kind] of t.places){
   paintLandmark(townArt,x,y,kind,t);
   const known=record(t).places.includes(name);
   const label=scene.add.text(x,y-(kind==="cistern"||kind==="scales"?92:128),known?name:"◇",{fontFamily:'Georgia',fontSize:'15px',color:'#ead4af',stroke:'#242624',strokeThickness:3}).setOrigin(.5).setDepth(6);
   label.setVisible(record(t).found);
   (scene.hostileLabels??(scene.hostileLabels=[])).push({id:t.id,place:name,label});
  }
 }
 return distant;
}
export function installHostileTowns(scene){
 const root=document.querySelector('#game-app');
 const panel=document.createElement('aside');panel.className='hostile-panel';panel.hidden=true;
 panel.innerHTML='<small>HOSTILE STREETS</small><strong></strong><p></p>';scene.overlay.append(panel);
 const strong=panel.querySelector('strong'),label=panel.querySelector('p');
 const toast=document.createElement('p');toast.className='road-landmark-note';toast.setAttribute('role','status');toast.hidden=true;scene.overlay.append(toast);
 const fx=scene.add.graphics().setDepth(9.4);
 const beacons=scene.add.graphics().setDepth(4.2).setName('Frontier safety signals');
 let signalTick=-1;
 const figures=HOSTILE_TOWNS.flatMap(t=>t.guards.map(([home,left,right,type])=>({t,home,left,right,type,x:home,hp:types[type].hp,face:1,mode:'walk',timer:0,target:-1,marked:home,hits:new Set()})));
 for(const g of figures)g.art=inkSprite(scene,g.type,g.type==='sigil'?.80:.84).setDepth(8).setVisible(false);
 let town=null,clock=0,resolve=5,notice=0,inv=[-999,-999],strikes=[-999,-999],entryUntil=0;
 function message(text){toast.textContent=text;notice=3400;toast.hidden=false;}
 const remaining=t=>figures.filter(g=>g.t===t&&g.hp>0).length;
 function reset(t){for(const g of figures)if(g.t===t){g.x=g.home;g.hp=types[g.type].hp;g.mode='walk';g.timer=0;g.fall=null;g.art.setRotation(0);}}
 function input(key){
  if(!town||record(town).cleared)return;
  const dodge=key==='e'||key==='/',strike=key==='s'||key==='arrowdown';
  if(!dodge&&!strike)return;
  const i=scene.solo?scene.controlled:key==='e'||key==='s'?0:1,h=scene.heroes[i];
  if(dodge){if(clock-inv[i]>=690)inv[i]=clock;return;}
  if(clock-strikes[i]<380)return;strikes[i]=clock;
  const face=h.flipX?-1:1;let nearest=null;
  for(const g of figures){
   if(g.t!==town||g.hp<=0||Math.abs(g.x-h.x)>123||(g.x-h.x)*face< -28||h.body.bottom<FLOOR-125)continue;
   if(!nearest||Math.abs(g.x-h.x)<Math.abs(nearest.x-h.x))nearest=g;
  }
  if(nearest){nearest.hp--;if(nearest.hp>0){nearest.mode='recover';nearest.timer=Math.min(650,types[nearest.type].recover);}else nearest.fall=0;}
  if(!remaining(town)){const r=record(town);r.cleared=true;save();message('Streets secured. The atlas has a new dispatch.');}
 }
 function drawGuard(g){
  const style=types[g.type],x=g.x,face=g.face;
  const wind=g.mode==='wind',hit=g.mode==='hit';
  const bob=scene.motion&&g.mode==='walk'?Math.abs(Math.sin(clock/104+x/31))*2.6:0;
  const lean=wind?-.075:hit?.12:0;
  g.art.setVisible(true).setPosition(x,FLOOR-bob).setFlipX(face<0).setRotation(scene.motion?face*lean:0)
    .setTint(wind?(g.type==='sigil'?0xccfff1:0xffebc6):0xffffff);
  g.art.setAlpha(g.mode==='recover'?.88:1);
  fx.fillStyle(0x111a1b,.50).fillEllipse(x,FLOOR-2,58,8);
  for(let i=0;i<style.hp;i++)fx.fillStyle(i<g.hp?style.color:0x4c473e,.92).fillRect(x-style.hp*5+i*10,FLOOR-102,7,3);
 }
 function drawAttack(g,active){
  const color=types[g.type].color,x=g.marked;
  if(g.type==='sigil'){
   fx.lineStyle(2,color,.83).strokeEllipse(x,FLOOR-2,96,15);
   if(active){fx.fillStyle(color,.19).fillRect(x-34,FLOOR-116,68,116);for(let i=-2;i<=2;i++)fx.lineStyle(1.5,color,.85).lineBetween(x+i*13,FLOOR,x+i*8,FLOOR-101+Math.abs(i)*11);}
  }else{
   const start=g.x,end=g.x+g.face*112;
   fx.lineStyle(2,color,.88).lineBetween(start,FLOOR-3,end,FLOOR-3).lineBetween(end,FLOOR-3,end,FLOOR-12);
   if(active)fx.lineStyle(3,color,.92).beginPath().moveTo(start,FLOOR-67).lineTo(end,FLOOR-47).lineTo(start+g.face*47,FLOOR-22).strokePath();
  }
 }
 function update(dt){
  clock+=dt;fx.clear();for(const g of figures)g.art.setVisible(false);if(notice>0){notice-=dt;if(notice<=0)toast.hidden=true;}
  const heroes=scene.heroes, here=HOSTILE_TOWNS.find(t=>heroes.some(h=>h.x>=t.edge&&h.x<t.end));
  const tick=Math.floor(clock/70);
  if(tick!==signalTick){
   signalTick=tick;beacons.clear();
   const cam=scene.cameras.main,center=cam.scrollX+cam.width/2,view=cam.width/(2*cam.zoom)+190;
   for(const t of HOSTILE_TOWNS){
    if(!record(t).cleared||Math.abs(t.gate-center)>view)continue;
    for(const d of [-1,1]){
     const x=t.gate+d*95,y=410,pulse=scene.motion?1+.14*Math.sin(clock*.005+d):1;
     beacons.lineStyle(2,0xb59d71,.86).lineBetween(x,y-22,x,y+35);
     beacons.fillStyle(0xebc17b,.14).fillCircle(x,y,37*pulse);
     beacons.fillStyle(0x222e2c,.98).fillRoundedRect(x-7,y-7,14,18,2);
     beacons.fillStyle(0xe9cd8c,.96).fillEllipse(x,y+2,6,13*pulse);
    }
   }
  }
  if(town!==here){town=here;resolve=5;inv=[-999,-999];entryUntil=clock+850;}
  if(!town){panel.hidden=true;root.classList.remove('in-hostile-town');return;}
  const r=record(town),uncovered=heroes.some(h=>h.x>=town.sign&&h.x<town.end);
  if(!r.found&&uncovered){r.found=true;save();message('Discovered: '+town.name);for(const p of scene.hostileLabels??[])if(p.id===town.id)p.label.setVisible(true);}
  for(const [x,y,name] of town.places){
   if(!r.found||r.places.includes(name))continue;
   if(heroes.some(h=>Math.abs(h.x-x)<58&&Math.abs(h.body.bottom-y)<29)){r.places.push(name);save();scene.hostileLabels?.find(p=>p.id===town.id&&p.place===name)?.label.setText(name);message(r.places.length===town.places.length?'Survey complete: '+town.name+' · '+name:'Landmark discovered: '+name);}
  }
  panel.hidden=false;root.classList.toggle('in-hostile-town',!r.cleared);
  const title=r.found?town.name:'Uncharted settlement';
  const desc=r.cleared?'Cleared · read the dispatch in the Road Atlas':remaining(town)+' patrols left · '+resolve+' resolve';
  if(strong.textContent!==title)strong.textContent=title;
  if(label.textContent!==desc)label.textContent=desc;
  for(const g of figures)if(g.t===town&&g.fall!=null&&g.fall<640){g.fall+=dt;const t=Math.min(1,g.fall/640);g.art.setVisible(t<1);restingCollapse(g.art,g.x,FLOOR,t,g.face,scene.motion);deathDebris(fx,g.x,FLOOR,t,types[g.type].color,scene.motion);}
  if(r.cleared)return;
  for(const g of figures){
   if(g.t!==town||g.hp<=0)continue;
   const style=types[g.type];
   if(g.mode==='walk'){
    const viable=heroes.map((h,i)=>({h,i,dist:Math.abs(h.x-g.x)})).filter(p=>p.h.x>=town.edge+70&&p.dist<(g.type==='sigil'?245:96)&&p.h.body.bottom>FLOOR-130).sort((a,b)=>a.dist-b.dist)[0];
    if(viable&&clock>=entryUntil){
     discoverFrontierCreature(g.type,town.name);
     g.mode='wind';g.timer=style.wind;g.target=viable.i;g.face=viable.h.x<g.x?-1:1;g.marked=viable.h.x;g.hits.clear();
    }else{
     g.x+=g.face*style.speed*dt/1000;
     if(g.x<=g.left||g.x>=g.right){g.x=clamp(g.x,g.left,g.right);g.face*=-1;}
    }
   }else{
    g.timer-=dt;
    if(g.timer<=0){
     if(g.mode==='wind'){g.mode='hit';g.timer=270;}
     else if(g.mode==='hit'){g.mode='recover';g.timer=style.recover;}
     else g.mode='walk';
    }
   }
   if(g.mode==='wind'||g.mode==='hit')drawAttack(g,g.mode==='hit');
   if(g.mode==='hit')heroes.forEach((h,i)=>{
    if(g.hits.has(i)||clock-inv[i]<270||h.body.bottom<FLOOR-85||h.x<town.edge+60)return;
    const dx=(h.x-g.x)*g.face;
    if(g.type==='sigil'?Math.abs(h.x-g.marked)<43:dx> -13&&dx<111){
     g.hits.add(i);inv[i]=clock;resolve--;h.setVelocityY(-210);
    }
   });
   drawGuard(g);
  }
  heroes.forEach((h,i)=>{
   if(clock-inv[i]<270)h.setAlpha(.58);
   if(clock-strikes[i]<165){const f=h.flipX?-1:1;fx.lineStyle(2.5,i?0xa0ded7:0xeba772,.9).beginPath().moveTo(h.x+f*18,h.y-20).lineTo(h.x+f*62,h.y-11).lineTo(h.x+f*35,h.y+3).strokePath();}
  });
  if(resolve<=0){
   const safe=town.checkpoint;
   reset(town);heroes.forEach((h,i)=>h.body.reset(safe+i*36,FLOOR-50));
   town=null;panel.hidden=true;root.classList.remove('in-hostile-town');message('The wardens fall back to the road.');
  }
 }
 return {update,input,get active(){return !!town&&!record(town).cleared;},
  get state(){return {town:town?.id,resolve,guards:figures.map(g=>({town:g.t.id,x:g.x,type:g.type,face:g.face,mode:g.mode,marked:g.marked,hp:g.hp})),progress:hostileAtlas()};},
  destroy(){root.classList.remove('in-hostile-town');}};
}
