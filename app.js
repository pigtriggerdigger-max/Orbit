const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);const base='https://cdn.jsdelivr.net/gh/pigtriggerdigger-max/Orbit@9c71308f1e6f583b90a922172a0963292703ef3f/games/aetherbound/';let prefs={};try{prefs=JSON.parse(localStorage.getItem('orbit-os')||'{}')}catch{}const save=()=>{try{localStorage.setItem('orbit-os',JSON.stringify(prefs))}catch{}};let z=20;function open(id){const w=$('#'+id);w.hidden=false;w.style.zIndex=++z;$('#context').textContent=id==='player'?'Aetherbound':id[0].toUpperCase()+id.slice(1)}function home(){all('.window').forEach(w=>w.hidden=true);$('#context').textContent='Desktop'}all('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));all('[data-home]').forEach(b=>b.onclick=home);all('[data-close],[data-minimize]').forEach(b=>b.onclick=()=>{$('#'+(b.dataset.close||b.dataset.minimize)).hidden=true;if((b.dataset.close||b.dataset.minimize)==='player')void leaveGameDisplay();if(b.dataset.close==='player'){$('#player-body').replaceChildren();void 0}});all('[data-maximize]').forEach(b=>b.onclick=async()=>{const w=$('#'+b.dataset.maximize);if(w.id==='player'){await toggleGameDisplay();return}try{if(document.fullscreenElement===w)await document.exitFullscreen();else await w.requestFullscreen()}catch{w.classList.toggle('maximized')}});all('.window').forEach(w=>{w.onpointerdown=()=>w.style.zIndex=++z;const bar=w.querySelector('.titlebar');bar.onpointerdown=e=>{if(e.target.closest('button')||w.classList.contains('maximized')||innerWidth<700)return;const r=w.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;bar.setPointerCapture(e.pointerId);bar.onpointermove=e=>{w.style.left=Math.max(0,Math.min(innerWidth-100,e.clientX-dx))+'px';w.style.top=Math.max(52,Math.min(innerHeight-140,e.clientY-dy))+'px'};bar.onpointerup=()=>bar.onpointermove=null}});function tick(){const d=new Date();$('#clock').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:!prefs.hour24}).format(d);$('#bar-clock').textContent=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(d);$('#date').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(d)}tick();setInterval(tick,1000);$('#name').value=prefs.name||'';function greet(){$('#greeting').textContent=prefs.name?'Welcome back, '+prefs.name:'Welcome back'}greet();$('#profile-form').onsubmit=e=>{e.preventDefault();prefs.name=$('#name').value.trim();save();greet();$('#save-note').textContent='Saved'};$('#motion').checked=prefs.motion!==false;$('#desktop').classList.toggle('paused',prefs.motion===false);$('#motion').onchange=e=>{prefs.motion=e.target.checked;save();$('#desktop').classList.toggle('paused',!prefs.motion)};$('#clock-format').checked=!!prefs.hour24;$('#clock-format').onchange=e=>{prefs.hour24=e.target.checked;save();tick()};$('#fullscreen').onclick=()=>{const root=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen().catch(()=>{})};let filter='all';function library(){const visible='aetherbound'.includes($('#search').value.toLowerCase())&&(filter==='all'||filter==='favorites'&&prefs.favorite||filter==='recent'&&prefs.played);$('#game-detail').hidden=!visible;$('#empty').hidden=!!visible;$('#favorite-count').textContent=prefs.favorite?1:0;$('#favorite').textContent=prefs.favorite?'Remove favorite':'Add to favorites';$('#favorite').setAttribute('aria-pressed',!!prefs.favorite)}all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;all('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));$('#library-title').textContent=b.textContent.replace(/\d/g,'').trim();library()});$('#search').oninput=library;$('#favorite').onclick=()=>{prefs.favorite=!prefs.favorite;save();library()};library();$('.game-cover').style.backgroundImage='linear-gradient(90deg,#111a22c9,#111a2240),url('+base+'cover.jpg)';$('#game-status').textContent='The Sunken Aqueduct · Two-player platform puzzle';$('#launch-note').textContent='Play with a keyboard or touch controls.';$('#play').disabled=false;$('#play').onclick=async()=>{open('player');if($('#player-body iframe'))return;$('#player-body').textContent='Loading Aetherbound…';try{const r=await fetch(base+'index.html');if(!r.ok)throw Error();let html=await r.text();html=html.replace('<head>','<head><base href="'+base+'">');const frame=document.createElementNS('http://www.w3.org/1999/xhtml','iframe');frame.setAttribute('title','Aetherbound');frame.setAttribute('allow',"fullscreen 'none'; autoplay");frame.addEventListener('load',()=>{try{wireGameDisplay(frame);frame.contentDocument.addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;e.preventDefault();e.stopImmediatePropagation();/* Fullscreen is controlled by the window button. */},true)}catch{}});frame.srcdoc=html;$('#player-body').replaceChildren(frame);prefs.played=true;save()}catch{$('#player-body').textContent='Could not load Aetherbound. Close this window and try Play again.'}};



// Orbit owns game fullscreen so a tap and a hold are distinct.
const playerWindow=$('#player'), displayHint=$('#player-display-hint');
const displayButton=playerWindow.querySelector('[data-maximize="player"]');
const wiredGameViews=new WeakSet();
let displayToken=0, displayWanted=false, nativeLock=false, escapePress=null, forwardedEscape=null;
function clearGameEscape(){if(escapePress)clearTimeout(escapePress.timer);escapePress=null}
function showGameDisplay(expanded){
  if(!expanded)clearGameEscape();
  playerWindow.classList.toggle('game-expanded',expanded);
  displayButton.setAttribute('aria-pressed',String(expanded));
  displayButton.setAttribute('aria-label',expanded?'Exit fullscreen game':'Fullscreen game');
  displayButton.title=expanded?'Exit fullscreen (hold Esc)':'Fullscreen game';
  displayHint.hidden=!expanded;
}
function unlockGameKeys(){if(nativeLock){navigator.keyboard?.unlock?.();nativeLock=false}}
async function leaveGameDisplay(){
  ++displayToken;displayWanted=false;showGameDisplay(false);
  try{if(document.fullscreenElement===playerWindow)await document.exitFullscreen()}
  catch{} finally{unlockGameKeys()}
}
async function enterGameDisplay(frame){
  if(displayWanted)return;
  const token=++displayToken;
  displayWanted=true;showGameDisplay(true);
  // The in-tab mode is the fallback whenever the browser cannot forward Escape.
  if(!navigator.keyboard?.lock||!document.fullscreenEnabled||!playerWindow.requestFullscreen)return;
  try{
    await playerWindow.requestFullscreen();
    if(token!==displayToken||!displayWanted){if(document.fullscreenElement===playerWindow)await document.exitFullscreen();return}
    await navigator.keyboard.lock(['Escape']);
    nativeLock=true;
    if(token!==displayToken||!displayWanted){unlockGameKeys();if(document.fullscreenElement===playerWindow)await document.exitFullscreen();return}
    if(document.fullscreenElement!==playerWindow){unlockGameKeys();return}
    frame?.contentWindow?.focus();
  }catch{
    if(token!==displayToken)return;
    try{if(document.fullscreenElement===playerWindow)await document.exitFullscreen()}catch{}
  }
}
function toggleGameDisplay(frame=$('#player-body iframe')){
  return displayWanted?leaveGameDisplay():enterGameDisplay(frame);
}
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement!==playerWindow&&nativeLock){
    unlockGameKeys();++displayToken;displayWanted=false;showGameDisplay(false);
  }
});
function onGameEscapeDown(e){
  if(e.key!=='Escape'||e===forwardedEscape||!displayWanted)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat||escapePress)return;
  const view=e.view||e.currentTarget, target=e.target;
  const press={view,target,timer:setTimeout(()=>{if(escapePress===press)void leaveGameDisplay()},850)};
  escapePress=press;
}
function onGameEscapeUp(e){
  if(e.key!=='Escape'||e===forwardedEscape||!escapePress||!displayWanted)return;
  e.preventDefault();e.stopImmediatePropagation();
  const {view,target}=escapePress;
  clearGameEscape();
  const frameView=view===window?$('#player-body iframe')?.contentWindow:view;
  if(!frameView)return;
  const dispatchTo=view===window?frameView:(target?.isConnected?target:frameView);
  for(const type of ['keydown','keyup']){
    forwardedEscape=new frameView.KeyboardEvent(type,{key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true,cancelable:true,view:frameView});
    dispatchTo.dispatchEvent(forwardedEscape);
  }
  forwardedEscape=null;
}
function wireGameEscape(view){
  if(wiredGameViews.has(view))return;
  wiredGameViews.add(view);
  view.addEventListener('keydown',onGameEscapeDown,true);
  view.addEventListener('keyup',onGameEscapeUp,true);
  view.addEventListener('blur',clearGameEscape);
}
function wireGameDisplay(frame){
  const inner=frame.contentDocument, view=frame.contentWindow;
  if(!inner||!view)return;
  wireGameEscape(view);
  const root=inner.documentElement;
  Object.defineProperty(root,'requestFullscreen',{configurable:true,value:()=>enterGameDisplay(frame)});
  inner.addEventListener('click',e=>{
    if(!e.target.closest?.('[data-action="fullscreen"]'))return;
    e.preventDefault();e.stopImmediatePropagation();void toggleGameDisplay(frame);
  },true);
}
wireGameEscape(window);
showGameDisplay(false);

// Native radios provide pointer, Tab, Space, and arrow-key selection.
const wallpapers = {'blue-hour':'Blue hour', dunes:'Dune study', evergreen:'Evergreen mist', 'ink-paper':'Ink & paper'};
function applyWallpaper(value, announce = false) {
  const choice = Object.prototype.hasOwnProperty.call(wallpapers, value) ? value : 'blue-hour';
  $('#desktop').dataset.wallpaper = choice;
  $('#wallpaper-name').textContent = wallpapers[choice];
  all('input[name="wallpaper"]').forEach(input => input.checked = input.value === choice);
  if (announce) $('#wallpaper-status').textContent = wallpapers[choice] + ' wallpaper applied.';
}
applyWallpaper(prefs.wallpaper);
all('input[name="wallpaper"]').forEach(input => input.addEventListener('change', () => {
  if (!input.checked) return;
  prefs.wallpaper = input.value;
  applyWallpaper(input.value, true);
  save();
}));
