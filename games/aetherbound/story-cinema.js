import {CHRONICLE,chapterAt} from './story-script.js';
import {storySet} from './story-sets.js';
import {renderAethrPlate} from './aethr-regalia.js';

const storage='aetherbound-chronicle-v1',boundGames=new WeakSet(),heroStills=[];
let seen=new Set(),session=null,finalStill=null;
const chapterIds=new Set(CHRONICLE.map(s=>s.id));
try{for(let i=0;i<2;i++)heroStills[i]=sessionStorage.getItem('aetherbound-story-portrait-'+i);}catch{}
try{const raw=JSON.parse(localStorage.getItem(storage));if(Array.isArray(raw))seen=new Set(raw.filter(id=>chapterIds.has(id)));}catch{}
function remember(id){seen.add(id);try{localStorage.setItem(storage,JSON.stringify([...seen]));}catch{}}
const qaDisabled=()=>{const p=new URLSearchParams(location.search);return p.get('playtest')==='1'||p.get('previewLevel')||p.get('story')==='off';};
const ready=(slot,save)=>seen.has(slot.id)||save.finished?.includes(slot.trial??59);
export function chronicleIndex(save){
 return '<ol class="chronicle-entries">'+CHRONICLE.map((s,i)=>ready(s,save)?
  '<li><button type="button" data-chapter="'+s.id+'"><small>'+s.chapter+'</small><strong>'+s.title+'</strong><span>Watch scene</span></button></li>':
  '<li><span class="chronicle-locked"><small>Scene '+String(i+1).padStart(2,'0')+'</small><strong>Not reached yet</strong></span></li>').join('')+'</ol>';
}
function takeStills(scene){
 for(const [i,element] of ['fire','water'].entries()){
  const frame=scene?.heroes?.[i]?.sprite?.frame??scene?.textures?.getFrame?.('hero-'+element,'0'),src=frame?.source?.image;
  if(heroStills[i]||!src||!frame.cutWidth||!frame.cutHeight)continue;
  try{const c=document.createElement('canvas');c.width=frame.cutWidth;c.height=frame.cutHeight;c.getContext('2d').drawImage(src,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,0,0,c.width,c.height);heroStills[i]=c.toDataURL();sessionStorage.setItem('aetherbound-story-portrait-'+i,heroStills[i]);}catch{}
 }
}
function freeze(scene){
 if(!scene?.sys||!scene.physics?.world||scene.completed)return ()=>{};
 const wasTime=scene.time?.paused,wasPhysics=scene.physics?.world?.isPaused;
 const isCity=scene.scene?.key==='after-breach',pausedByStory=!scene.paused;
 const oldJournal=scene.journalOpen;
 const clear=()=>{scene.keys?.clear();scene.inputKeys?.clear();scene.buffered?.clear();scene.released?.clear();scene.jumpQueue?.fill(0);};
 clear();
 if(isCity)scene.journalOpen=true;
 if(scene.time)scene.time.paused=true;
 if(!wasPhysics)scene.physics?.pause();
 if(pausedByStory)scene.tweens?.pauseAll();
 return ()=>{
  clear();if(!scene.sys?.isActive())return;
  if(isCity)scene.journalOpen=oldJournal;
  if(scene.time)scene.time.paused=wasTime;
  if(!wasPhysics)scene.physics?.resume();
  if(pausedByStory)scene.tweens?.resumeAll();
 };
}
function play(slot,scene,save,{replay=false,freezeGame=true}={}){
 const root=document.querySelector('#game-app');
 if(!root||session)return false;
 takeStills(scene);
 const dialog=document.createElement('dialog');
 dialog.className='story-theater';dialog.setAttribute('aria-label',slot.title);
 dialog.innerHTML='<div class="story-viewport"><div class="story-set" aria-hidden="true"></div><div class="story-cast" aria-hidden="true"><img class="story-actor ember" alt=""><img class="story-actor tide" alt=""><img class="story-actor aethr" alt=""></div></div><header class="story-head"><div><small></small><h2></h2></div><button type="button" data-skip>Skip scene</button></header><div class="story-caption" aria-live="polite"><strong></strong><p></p></div><footer class="story-foot"><span data-count aria-live="off"></span><button type="button" data-auto aria-pressed="true">Pause autoplay</button><button type="button" data-next>Next</button></footer>';
 root.append(dialog);
 const q=x=>dialog.querySelector(x);
 const title=q('h2'),count=q('[data-count]'),next=q('[data-next]'),auto=q('[data-auto]'),skip=q('[data-skip]'),speaker=q('.story-caption strong'),caption=q('.story-caption p');
 const viewport=q('.story-viewport'),art=q('.story-set'),cast=q('.story-cast'),focus=document.activeElement;
 q('.story-head small').textContent=slot.chapter;title.textContent=slot.title;
 for(const [i,name] of ['ember','tide'].entries()){const actor=q('.story-actor.'+name);if(heroStills[i])actor.src=heroStills[i];else actor.hidden=true;}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||save.settings?.motion===false;
 if(reduced)dialog.classList.add('story-reduced-motion');
 const unfreeze=freezeGame?freeze(scene):()=>{};
 let shot=0,autoplay=true,timer=null,closed=false,place='';
 function stopClock(){if(timer!==null){clearTimeout(timer);timer=null;}}
 function arm(){
  stopClock();
  if(autoplay)timer=setTimeout(advance,Math.min(11500,Math.max(5400,1700+slot.shots[shot].line.length*49)));
 }
 function paint(){
  const s=slot.shots[shot];dialog.dataset.place=s.art;viewport.dataset.focus=s.focus;cast.dataset.speaker=s.who.toLowerCase();
  if(place!==s.art){
   place=s.art;art.innerHTML=storySet(place);
   const boss=q('.story-actor.aethr');
   boss.hidden=place!=='aethr';
   if(!boss.hidden){try{finalStill??=renderAethrPlate(1).toDataURL();boss.src=finalStill;}catch{boss.hidden=true;}}
  }
  speaker.textContent=s.who==='Scene'?'':s.who;caption.textContent=s.line;
  count.textContent=String(shot+1).padStart(2,'0')+' / '+String(slot.shots.length).padStart(2,'0');
  next.textContent=shot+1===slot.shots.length?(replay?'Close':'Continue'):'Next';
  if(!reduced&&caption.animate)caption.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
  arm();
 }
 function cleanup(){
  if(closed)return;closed=true;
  stopClock();window.removeEventListener('keydown',keys,true);window.removeEventListener('keyup',keyup,true);
  if(freezeGame)scene?.events?.off('shutdown',shutdown);
  if(session?.dialog===dialog)session=null;
  root.classList.remove('story-open');
  unfreeze();dialog.remove();
  if(focus?.isConnected&&document.visibilityState==='visible')focus.focus?.({preventScroll:true});
 }
 function dismiss(){if(dialog.open)dialog.close();cleanup();}
 function shutdown(){dismiss();}
 function advance(){if(shot+1>=slot.shots.length){dismiss();return;}shot++;paint();}
 function toggle(){autoplay=!autoplay;auto.textContent=autoplay?'Pause autoplay':'Play automatically';auto.setAttribute('aria-pressed',String(autoplay));arm();}
 function keys(e){
  if(!dialog.open)return;
  if(e.key==='Tab')return;
  e.stopImmediatePropagation();
  if(e.repeat)return;
  if(e.key==='Escape'){e.preventDefault();dismiss();}
  else if(e.key==='ArrowRight'){e.preventDefault();advance();}
  else if((e.key==='Enter'||e.key===' ')&&e.target?.tagName!=='BUTTON'){e.preventDefault();advance();}
  else if(e.key==='ArrowLeft'&&shot>0){e.preventDefault();shot--;paint();}
 }
 function keyup(e){if(dialog.open&&e.key!=='Tab')e.stopImmediatePropagation();}
 skip.onclick=dismiss;next.onclick=advance;auto.onclick=toggle;
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 dialog.addEventListener('close',cleanup,{once:true});
 session={dialog,scene:freezeGame?scene:null};root.classList.add('story-open');
 try{dialog.showModal();}catch{cleanup();return false;}
 if(!replay)remember(slot.id);
 if(freezeGame)scene?.events?.once('shutdown',shutdown);
 window.addEventListener('keydown',keys,true);window.addEventListener('keyup',keyup,true);
 paint();next.focus({preventScroll:true});return true;
}
export function playingStory(scene){return !!session?.dialog.open&&session.scene===scene;}
export function storyOnTrial(scene,save){
 takeStills(scene);
 if(!boundGames.has(scene.game)){
  boundGames.add(scene.game);
  scene.game.events.on('duo:ending',()=>{
   const end=CHRONICLE.at(-1);
   if(!seen.has(end.id)&&!qaDisabled())queueMicrotask(()=>play(end,scene,save,{freezeGame:false}));
  });
 }
 if(!scene.playing||qaDisabled())return;
 const slot=chapterAt(scene.index);
 if(!slot||seen.has(slot.id)||save.finished?.includes(scene.index))return;
 play(slot,scene,save);
}
export function replayChronicle(id,game,save){
 const slot=CHRONICLE.find(s=>s.id===id);if(!slot||!ready(slot,save))return false;
 const city=game?.scene?.getScene('after-breach'),duo=game?.scene?.getScene('duo');
 takeStills(duo);
 return play(slot,city?.sys?.isActive()?city:duo,save,{replay:true});
}
