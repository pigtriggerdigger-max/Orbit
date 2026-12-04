import {paintRegionalMist} from './architectural-world.js';
import {rootWarning,ramWarning} from './frontier-combat-ink.js';
import { deathDebris, restingCollapse } from './boss-endings.js';
import { inkSprite } from './frontier-ink.js';
import { discoverRoadCreature } from './creature-index.js';

import {ROADS, roadFor} from './road-roster.js';
export const ROAD_WORLD_END=ROADS.at(-1).end;
const STORE='aetherbound-road-wins-v1';
let wins=[];
try{const data=JSON.parse(localStorage.getItem(STORE));if(Array.isArray(data))wins=data.filter(id=>roadFor(id));}catch{}
function rememberWin(id){if(wins.includes(id))return;wins.push(id);try{localStorage.setItem(STORE,JSON.stringify(wins));}catch{}}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const Y=700;

function arch(g,x,bottom,w,h,color){
  const r=w/2,mid=bottom-h+r;
  g.fillStyle(color,1).fillRect(x-r,mid,w,bottom-mid);g.beginPath().moveTo(x-r,mid);
  for(let i=1;i<=18;i++){const a=Math.PI+i*Math.PI/18;g.lineTo(x+Math.cos(a)*r,mid+Math.sin(a)*r);}
  g.closePath().fillPath();
}
function house(g,x,top,w,t,tall){
  g.fillStyle(t.wall).fillRect(x,top,w,Y-top);
  g.fillStyle(0x252c28).fillTriangle(x-11,top+2,x+w*.45,top-(tall?76:47),x+w+11,top+2);
  g.lineStyle(2,t.trim,.64).lineBetween(x-10,top+3,x+w+10,top+3);
  for(let y=top+30;y<Y-12;y+=28){
    g.lineStyle(1,t.trim,.19).lineBetween(x+2,y,x+w-3,y);
    for(let n=x+(y%43);n<x+w-8;n+=58)g.lineStyle(1,0x303831,.42).lineBetween(n,y,n+4,y+14);
  }
  for(let i=x+24;i<x+w-19;i+=51){
    arch(g,i,top+89,25,51,0x34372c);arch(g,i,top+85,13,38,t.id==='reed'?0xb3ad78:0xcc955d);
  }
  arch(g,x+w*.62,Y,50,115,0x383b30);arch(g,x+w*.62,Y,35,102,0x262f2c);
  if(tall)g.fillStyle(0x3e4437).fillRect(x+w-28,top-94,17,67);
}
function reed(g,x,base,height,color){
 g.lineStyle(1.6,color,.8).lineBetween(x,base,x+5,base-height);
 g.lineBetween(x+3,base-height*.61,x-10,base-height*.76);
 g.lineBetween(x+3,base-height*.46,x+13,base-height*.57);
}
export function paintRoadSettlements(scene,town,front){
 const horizon=scene.add.graphics().setDepth(-5);
 for(const t of ROADS){
  const [a,b]=t.boss.arena;
  paintRegionalMist(horizon,t.edge,t.end,t.sky,t.id==='reed'?0x7b9585:0xa37f61);
  for(let i=0;i<6;i++){
    const x=t.edge+125+i*325, rise=i%2?175:240;
    horizon.fillStyle(t.id==='reed'?0x40544c:0x584a40,.58).fillRect(x,540-rise,218,390);
    horizon.fillTriangle(x-19,540-rise,x+87,499-rise,x+235,540-rise);
  }
  const plans=t.id==='reed'?[[65,485,158,0],[260,440,190,1],[498,494,170,0],[1195,455,201,1],[1470,508,214,0]]:
    [[60,452,180,1],[275,409,202,1],[535,495,210,0],[755,447,156,0],[1575,429,245,1],[1860,500,204,0],[2145,466,200,1]];
  for(const [x,y,w,v] of plans)house(town,t.edge+x,y,w,t,v);
  if(t.id==='reed'){
    town.fillStyle(0x273d3d,.93).fillRect(a-105,648,b-a+245,100);
    for(let i=0;i<21;i++){
      const x=a-113+(i%11)*88, y=659+Math.floor(i/11)*24;
      town.lineStyle(1.5,0x9cab91,.47).lineBetween(x,y,x+45,y);
    }
    for(const x of [6008,6100,6570,6714,6816,7026,7493,7655,7840])
      for(let i=0;i<6;i++)reed(town,x+i*9,Y-2,18+i*7,t.trim);
    for(const x of [a+32,b-35]){town.fillStyle(0x4a5445).fillRect(x,584,15,116);town.lineStyle(2,t.trim,.7).lineBetween(x-15,588,x+38,588);}
  }else{
    for(const x of [a+26,a+256,b-34]){
      town.fillStyle(0x544436).fillRect(x,435,63,265);
      town.lineStyle(1.2,t.trim,.32).strokeRect(x+7,437,48,261);
      town.fillStyle(0x8c6546).fillRect(x-7,432,77,12);
      arch(town,x+32,607,30,85,0x2b312a);
    }
    town.lineStyle(4,0x493b2f,.88).lineBetween(a+53,455,b-18,476);
  }
  front.fillStyle(t.ground).fillRect(t.edge-140,Y,t.end-t.edge+140,160);
  front.fillStyle(t.trim,.91).fillRect(t.edge-139,Y,t.end-t.edge+140,4);
  for(let x=t.edge-123;x<t.end-25;x+=54){
    front.lineStyle(1,0x252e2a,.65).lineBetween(x,Y+7,x+8,Y+36).lineBetween(x+8,Y+36,x+58,Y+35);
  }
  const title=scene.add.text(t.edge+275,302,t.name.toUpperCase(),{fontFamily:'Georgia,serif',fontSize:'19px',color:'#f0d3a4',stroke:'#394139',strokeThickness:3}).setOrigin(.5).setDepth(1);
  scene.add.text(t.site+40,Y-85,t.warden,{fontFamily:'Georgia,serif',fontSize:'16px',fontStyle:'italic',color:'#f3dcb4',stroke:'#303831',strokeThickness:3}).setOrigin(.5).setDepth(6);
  const sx=t.site+40;
  front.fillStyle(0x26332d,.25).fillEllipse(sx,Y-1,40,8);
  front.fillStyle(t.id==='reed'?0x566e5d:0x7c5446).fillTriangle(sx-20,Y-1,sx-8,Y-55,sx+16,Y-55).fillTriangle(sx-20,Y-1,sx+16,Y-55,sx+22,Y-1);
  front.fillStyle(0xb18e69).fillEllipse(sx+2,Y-65,21,23);
  front.lineStyle(3,0x353831,.8).lineBetween(sx-11,Y-74,sx+13,Y-74);
  for(const x of [a,b]){front.lineStyle(1.3,t.trim,.58).lineBetween(x,Y-33,x,Y).strokeEllipse(x,Y-3,24,7);}
  void title;
 }
 return horizon;
}
function sprite(scene,road){
 return inkSprite(scene,road.id,1.14).setPosition(road.boss.base,Y).setDepth(8);
}
export function installRoadDuels(scene){
 const pane=document.createElement('div');pane.className='road-combat';pane.hidden=true;
 pane.innerHTML='<small>OPTIONAL ROADSIDE ENCOUNTER</small><strong></strong><progress></progress><p></p>';
 const name=pane.querySelector('strong'),bar=pane.querySelector('progress'),hint=pane.querySelector('p');
 const button=document.createElement('button');button.type='button';button.className='city-task road-challenge';button.hidden=true;
 const flee=document.createElement('button');flee.type='button';flee.className='road-flee';flee.textContent='Step away';flee.hidden=true;
 const notice=document.createElement('p');notice.className='road-notice';notice.hidden=true;notice.setAttribute('role','status');scene.overlay.append(pane,button,flee,notice);
 const ink=scene.add.graphics().setDepth(9.12);
 const figures=new Map(ROADS.map(t=>[t.id,sprite(scene,t)]));
 let fall=0,noticeTime=0,road=null,near=null,clock=0,hp=0,strikes=[],dodges=[],party=4,mode='idle',timer=0,x=0,from=0,to=0,direction=1,marks=[],hit=new Set(),turn=0,duration=0;
 const text=(copy)=>{if(hint.textContent!==copy)hint.textContent=copy;};
 const leave=message=>{
  if(!road)return;figures.get(road.id).setPosition(road.boss.base,Y).setRotation(0).setAlpha(wins.includes(road.id)?.58:1).ritual();
  road=null;mode='idle';ink.clear();pane.hidden=true;flee.hidden=true;
  document.querySelector('#game-app').classList.remove('in-road-duel');
  if(message){notice.textContent=message;notice.hidden=false;noticeTime=3200;}
 };
 function start(){
  if(!near||road||scene.journalOpen)return;
  notice.hidden=true;noticeTime=0;road=near;hp=road.boss.hp;party=4;x=road.boss.base;turn=0;clock=0;strikes=[-999,-999];dodges=[-999,-999];
  discoverRoadCreature(road.id,road.boss.hp);mode='rest';timer=700;
  pane.hidden=false;flee.hidden=false;button.hidden=true;name.textContent=road.boss.name;bar.max=hp;bar.value=hp;
  document.querySelector('#game-app').classList.add('in-road-duel');
  text('Ember: S strike, E dodge · Tide: ↓ strike, / dodge');
 }
 function input(key){
  if(scene.journalOpen)return;
  if(key==='q'){start();return;}
  if(!road)return;
  const isDodge=key==='e'||key==='/';
  const isStrike=key==='s'||key==='arrowdown';
  if(!isDodge&&!isStrike)return;
  const i=scene.solo?scene.controlled:key==='e'||key==='s'?0:1,h=scene.heroes[i],b=h.body;
  if(isDodge){if(clock-dodges[i]>800){dodges[i]=clock;h.setAlpha(.55);}return;}
  if(clock-strikes[i]<390)return;
  strikes[i]=clock;
  if(mode==='recover' && Math.abs(h.x-x)<145&&Math.abs(b.bottom-Y)<135){
   hp--;bar.value=hp;
   if(hp<=0){rememberWin(road.id);fall=0;mode='fallen';flee.hidden=true;text('The guardian falls.');return;}
  }
 }
 button.onclick=start;flee.onclick=()=>leave('Challenge left. Come back when you are ready.');
 function wind(){
  const boss=road.boss,[a,b]=boss.arena;
  const player=scene.heroes.filter(h=>h.x>=a&&h.x<=b).sort((u,v)=>Math.abs(u.x-x)-Math.abs(v.x-x))[0];
  if(!player){leave('You left the yard.');return;}
  from=x;direction=player.x<x?-1:1;hit=new Set();turn++;mode='wind';
  if(boss.style==='charge'){to=clamp(x+direction*(turn%2?310:250),a+45,b-45);duration=1050;marks=[Math.min(x,to)-50,Math.max(x,to)+50];}
  else {to=clamp(x+(turn%2?-135:160),a+100,b-100);duration=1180;marks=scene.heroes.filter(h=>h.x>=a&&h.x<=b).map(h=>h.x);if(marks.length===2&&Math.abs(marks[0]-marks[1])<76)marks.pop();}
  timer=duration;
 }
 function update(dt){
  const p=scene.heroes;ink.clear();if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)notice.hidden=true;}
  if(!road){
   p.forEach(h=>h.setAlpha(1));
   near=ROADS.find(t=>p.some(h=>Math.abs(h.x-(t.boss.arena[0]+75))<137&&Math.abs(h.body.bottom-Y)<100));
   button.hidden=!near;
   if(near)button.textContent=(wins.includes(near.id)?'Rematch ':'Challenge ')+near.boss.name+' · Q';
   return;
  }
  clock+=dt;timer-=dt;
  const boss=road.boss,[a,b]=boss.arena;
  if(mode==='fallen'){fall+=dt;const t=Math.min(1,fall/1050);restingCollapse(figures.get(road.id),x,Y,t,direction,scene.motion);figures.get(road.id).ritual('fall',t,scene.motion);deathDebris(ink,x,Y,t,boss.color,scene.motion);p.forEach(h=>h.setAlpha(1));if(t===1)leave('Guardian felled. This road is safe.');return;}
  if(p.every(h=>h.x<a-180||h.x>b+180)){leave('You left the yard.');return;}
  if(timer<=0){
   if(mode==='rest'||mode==='recover')wind();
   else if(mode==='wind'){if(boss.style==='roots')x=to;mode='hit';timer=duration=boss.style==='charge'?595:570;}
   else if(mode==='hit'){if(boss.style==='charge')x=to;mode='recover';timer=1900;}
  }
  if(!road)return;
  const sprite=figures.get(road.id),risk=boss.color;
  if(boss.style==='roots'&&mode==='wind')x=from+(to-from)*(1-Math.max(0,timer)/duration);
  if(boss.style==='charge'&&mode==='hit')x=from+(to-from)*(1-Math.max(0,timer)/duration);
  sprite.setPosition(x,Y).setFlipX(boss.style==='charge'?direction<0:direction>0);
  const visual=1-Math.max(0,timer)/Math.max(1,mode==='recover'?1900:duration);
  sprite.setAlpha(mode==='recover'?.95:1).ritual(mode,visual,scene.motion);
  ink.fillStyle(0x141d1a,.38).fillEllipse(x,Y-1,121,11);
  if(mode==='wind'||mode==='hit'){
   const active=mode==='hit';
   if(boss.style==='charge'){const [left,right]=marks;ramWarning(ink,{x,y:Y,left,right,direction,to,live:active,progress:visual,motion:scene.motion,arenaLeft:a,arenaRight:b});}
   else for(const tx of marks)rootWarning(ink,tx,Y,active,visual,scene.motion);
   if(active)p.forEach((h,i)=>{
    if(hit.has(i)||clock-dodges[i]<300||h.body.bottom<Y-86||h.x<a||h.x>b)return;
    const landed=boss.style==='charge'?Math.abs(h.x-x)<85:marks.some(tx=>Math.abs(h.x-tx)<50);
    if(landed){hit.add(i);party--;h.setVelocityY(-205);h.setAlpha(.57);}
   });
  }
  if(party<=0){leave('The wardens withdrew. Try again at the yard entrance.');p.forEach((h,i)=>h.body.reset(a-66+i*46,Y-52));return;}
  p.forEach((h,i)=>{
   if(clock-dodges[i]>300&&h.alpha<1)h.setAlpha(1);
   if(clock-strikes[i]<185){
    const dir=h.flipX?-1:1;
    ink.lineStyle(2.5,i?0x8ed4ce:0xe9a374,.9).beginPath().moveTo(h.x+dir*25,h.y-24).lineTo(h.x+dir*67,h.y-15).lineTo(h.x+dir*51,h.y+3).strokePath();
   }
  });
  const label=mode==='wind'?(boss.style==='charge'?'Charge incoming · jump or dodge':'Reeds marked · leave the circles'):mode==='recover'?'Exposed · strike now':mode==='hit'?'Attack in motion':'Watch the guardian';
  text(label+' · '+party+' resolve');
 }
 return {update,input,get state(){return {id:road?.id,mode,x,hp,party,marks:marks.slice(),wins:[...wins]};},destroy(){leave();}};
}
