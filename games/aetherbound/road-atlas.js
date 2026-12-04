import {DISTRICT_NAME,DISTRICT_LANDMARK,districtRecord} from './city-districts.js';
import { HOSTILE_END, hostileAtlas } from "./hostile-towns.js";
import {ROADS} from './road-roster.js';

const KEY='aetherbound-road-landmarks-v1';
export const OUTSKIRT_LEDGES=[
 [6440,626,165],[6595,557,190],
 [8520,624,165],[8665,558,226],
];
export const OUTSKIRT_LANDMARKS=[
 {id:'reed-bells',road:'reed',x:6320,y:700,name:'The Counting Bells',note:'Boatkeepers hung one bell for each ferry that made it home.'},
 {id:'reed-ferry',road:'reed',x:6694,y:557,name:'The High Ferry Deck',note:'An abandoned pulley hangs over the reeds. Look down for the last timber berth.'},
 {id:'reed-sluice',road:'reed',x:7810,y:700,name:'The Reed Sluice',note:'Water again runs out of the city instead of into it.'},
 {id:'cinder-steps',road:'cinder',x:8490,y:700,name:'The Kiln Steps',note:'The masons have marked safe bricks with a single slash of ochre.'},
 {id:'cinder-crane',road:'cinder',x:8795,y:558,name:'The Crane Walk',note:'From the gantry, you can see the old foundry road continue to the hills.'},
 {id:'cinder-arch',road:'cinder',x:10330,y:700,name:'The Copper Arch',note:'The gate was never melted down. It is the last thing that still bears both seals.'},
];
let found=[];
try{const data=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(data))found=data.filter(id=>OUTSKIRT_LANDMARKS.some(t=>t.id===id));}catch{}
function record(id){if(found.includes(id))return false;found.push(id);try{localStorage.setItem(KEY,JSON.stringify(found));}catch{}return true;}
export function paintOutskirtLandmarks(scene,front){
 for(const mark of OUTSKIRT_LANDMARKS){
  const {x,y}=mark,high=y<700;
  front.fillStyle(0x222d27,.99).fillRect(x-6,y-73,12,73).fillTriangle(x-16,y-72,x,y-92,x+16,y-72);
  front.lineStyle(1.2,0xd3b787,.78).strokeRect(x-16,y-72,32,21).lineBetween(x-6,y-66,x+6,y-66);
  front.lineStyle(1.3,0x867254,.75).lineBetween(x-24,y-1,x+20,y-1);
  if(high){
    front.lineStyle(2.2,0x605c48,.94).lineBetween(x-75,y-13,x-75,y+21).lineBetween(x+75,y-13,x+75,y+21).lineBetween(x-75,y-12,x+75,y-12);
  }else if(mark.id==='cinder-arch'){
    for(const side of [-1,1])front.fillStyle(0x6e604a,.9).fillRect(x+side*65-10,y-154,20,154);
    const g=front;g.lineStyle(11,0xaa8863,.91).beginPath().moveTo(x-65,y-151);
    for(let i=1;i<=18;i++){const a=Math.PI+i*Math.PI/18;g.lineTo(x+Math.cos(a)*65,y-151+Math.sin(a)*48);}
    g.strokePath();
  }else if(mark.id==='reed-sluice'){
    front.lineStyle(7,0x534d38,.92).lineBetween(x-47,y-80,x-47,y).lineBetween(x+54,y-80,x+54,y);
    front.lineStyle(3,0x998867,.58).lineBetween(x-50,y-74,x+56,y-74);
  }
  scene.add.text(x,y-103,mark.name,{fontFamily:'Georgia,serif',fontStyle:'italic',fontSize:high?'16px':'14px',color:'#ddc6a5',stroke:'#303830',strokeThickness:4}).setOrigin(.5).setDepth(6);
 }
}
export function installOutskirtAtlas(scene){
 const link=document.createElement('button');link.className='road-map-button';link.type='button';link.textContent='Road atlas · M';scene.overlay.append(link);
 const dialog=document.createElement('dialog');dialog.className='capital-journal road-map-dialog';dialog.setAttribute('aria-label','Outskirts road atlas');document.querySelector('#game-app').append(dialog);
 const notice=document.createElement('p');notice.className='road-landmark-note';notice.setAttribute('role','status');notice.hidden=true;scene.overlay.append(notice);
 let age=0,wasNear=null;
 const dismiss=()=>{scene.roadMapOpen=false;dialog.close();};
 function open(){
  if(scene.journalOpen||dialog.open)return;
  const pair=scene.cityDistrict?.streetPositions()??scene.heroes;const x=(pair[0].x+pair[1].x)/2,fraction=Math.min(99,Math.max(1,Math.round(x/HOSTILE_END*100)));
  const wins=scene.roadDuels.state.wins, district=districtRecord();
  scene.roadMapOpen=true;scene.inputKeys.clear();scene.physics.pause();
  dialog.innerHTML='<header><div><small>THE WARDENS&#39; ATLAS</small><h1>Roads beyond the capital</h1></div><button type="button" data-close>Close · Esc</button></header>'+
   '<p>Walk east from the Dawn Terrace. Look for engraved posts and climb to the high decks.</p>'+
   '<div class="route-scroll" aria-label="Route from the capital to Cindergate"><div class="route-bar"><span style="left:'+fraction+'%" title="Your position">◆</span></div><div class="route-labels"><b>Capital</b><b>Reedwater</b><b>Cindergate</b><b>Frontier</b></div></div>'+
   '<div class="outskirt-pages">'+ROADS.map(t=>{
    const marks=OUTSKIRT_LANDMARKS.filter(m=>m.road===t.id),count=marks.filter(m=>found.includes(m.id)).length;
    return '<section><h2>'+t.name+'</h2><p>'+count+' / '+marks.length+' landmarks · '+(wins.includes(t.id)?'yard challenge won':'yard challenge optional')+'</p><ul>'+marks.map(m=>'<li>'+ (found.includes(m.id)?'<strong>'+m.name+'</strong><p>'+m.note+'</p>':'<em>Undiscovered</em>')+'</li>').join('')+'</ul>'+(t.id==='reed'?'<div class="district-atlas-entry"><strong>'+(district.seen?DISTRICT_NAME:'Unsurveyed district')+'</strong><p>'+(district.seen?district.cleared+' / 10 levels cleared. Entrance beside the Reed Sluice.':'Search the east end of the village for a brass wheel mark.')+'</p>'+(district.landmark?'<p>Landmark: '+DISTRICT_LANDMARK+'</p>':'')+'</div>':'')+'</section>';
   }).join('')+'</div><section class="hostile-atlas"><h2>Eastern frontier</h2><p>Names appear when you reach the road signs. Search the roofs as well as the streets.</p>'+hostileAtlas().map((h,i)=>'<article><h3>'+ (h.found?h.name:'Uncharted settlement '+(i+1))+'</h3><small>'+(h.cleared?'STREETS CLEARED':h.found?'HOSTILE':'UNSURVEYED')+'</small><p>'+h.places.filter(Boolean).length+' / '+h.places.length+' landmarks</p><ul>'+h.places.map(p=>p?'<li><strong>'+p.name+'</strong><p>'+p.note+'</p></li>':'<li><em>Undiscovered landmark</em></li>').join('')+'</ul>'+(h.archive?'<p>'+h.archive+'</p>':'')+'</article>').join('')+'</section>';
  dialog.querySelector('[data-close]').onclick=dismiss;
  dialog.showModal();
 }
 dialog.addEventListener('close',()=>{scene.roadMapOpen=false;if(!scene.journalOpen&&scene.sys.isActive())scene.physics.resume();if(!scene.journalOpen&&link.isConnected)link.focus({preventScroll:true});});
 const key=e=>{
  if(e.key.toLowerCase()==='m'&&!e.repeat&&!scene.journalOpen){e.preventDefault();if(dialog.open)dismiss();else open();}
  if(e.key==='Escape'&&dialog.open){e.preventDefault();e.stopImmediatePropagation();dismiss();}
 };
 window.addEventListener('keydown',key,true);
 link.onclick=open;
 return {update(dt){
  if(age>0){age-=dt;notice.hidden=age<=0;}
  const near=OUTSKIRT_LANDMARKS.find(m=>scene.heroes.some(h=>Math.abs(h.x-m.x)<58&&Math.abs(h.body.bottom-m.y)<24));
  if(near!==wasNear){
   wasNear=near;
   if(near&&record(near.id)){notice.textContent='Landmark discovered: '+near.name;notice.hidden=false;age=3100;}
  }
 },count(id){return OUTSKIRT_LANDMARKS.filter(m=>m.road===id&&found.includes(m.id)).length;},
 destroy(){window.removeEventListener('keydown',key,true);dialog.remove();}};
}
