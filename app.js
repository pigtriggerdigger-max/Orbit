const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);const base='https://cdn.jsdelivr.net/gh/pigtriggerdigger-max/Orbit@f1fc000da42aa2b7532b26a395abc795cf8e718e/games/aetherbound/';let prefs={};try{prefs=JSON.parse(localStorage.getItem('orbit-os')||'{}')}catch{}const save=()=>{try{localStorage.setItem('orbit-os',JSON.stringify(prefs))}catch{}};let z=20;function open(id){const w=$('#'+id);w.hidden=false;w.style.zIndex=++z;$('#context').textContent=id==='player'?'Aetherbound':id[0].toUpperCase()+id.slice(1)}function home(){pauseHiddenArcade();if(activeExternalGame()){unloadGame();void leaveGameDisplay();}all('.window').forEach(w=>w.hidden=true);$('#context').textContent='Desktop'}all('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));all('[data-home]').forEach(b=>b.onclick=home);all('[data-close],[data-minimize]').forEach(b=>b.onclick=()=>{$('#'+(b.dataset.close||b.dataset.minimize)).hidden=true;if((b.dataset.close||b.dataset.minimize)==='player'){pauseHiddenArcade();void leaveGameDisplay();}if(b.dataset.close==='player'||(b.dataset.minimize==='player'&&activeExternalGame()))unloadGame();});all('[data-maximize]').forEach(b=>b.onclick=async()=>{const w=$('#'+b.dataset.maximize);if(w.id==='player'){await toggleGameDisplay();return}try{if(document.fullscreenElement===w)await document.exitFullscreen();else await w.requestFullscreen()}catch{w.classList.toggle('maximized')}});all('.window').forEach(w=>{w.onpointerdown=()=>w.style.zIndex=++z;const bar=w.querySelector('.titlebar');bar.onpointerdown=e=>{if(e.target.closest('button')||w.classList.contains('maximized')||innerWidth<700)return;const r=w.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;bar.setPointerCapture(e.pointerId);bar.onpointermove=e=>{w.style.left=Math.max(0,Math.min(innerWidth-100,e.clientX-dx))+'px';w.style.top=Math.max(52,Math.min(innerHeight-140,e.clientY-dy))+'px'};bar.onpointerup=()=>bar.onpointermove=null}});function tick(){const d=new Date();$('#clock').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:!prefs.hour24}).format(d);$('#bar-clock').textContent=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(d);$('#date').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(d)}tick();setInterval(tick,1000);$('#name').value=prefs.name||'';function greet(){$('#greeting').textContent=prefs.name?'Welcome back, '+prefs.name:'Welcome back'}greet();$('#profile-form').onsubmit=e=>{e.preventDefault();prefs.name=$('#name').value.trim();save();greet();$('#save-note').textContent='Saved'};$('#motion').checked=prefs.motion!==false;$('#desktop').classList.toggle('paused',prefs.motion===false);$('#motion').onchange=e=>{prefs.motion=e.target.checked;save();$('#desktop').classList.toggle('paused',!prefs.motion)};$('#clock-format').checked=!!prefs.hour24;$('#clock-format').onchange=e=>{prefs.hour24=e.target.checked;save();tick()};$('#fullscreen').onclick=()=>{const root=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen().catch(()=>{})};
// A new game is a catalog entry, not a layout change.
const games=[{
  id:'aetherbound',title:'Aetherbound',genre:'Puzzle platformer',
  mode:'Solo or local co-op',base,cover:'cover.jpg',
  description:'Guide two elemental allies through 60 trials, solving puzzles and taking on guardians in the Sunken Aqueduct.',
  controls:'Play with a keyboard or touch controls.',
  updated:'2026-12-03T19:48:45-06:00',updatedLabel:'Dec 3, 2026 · 7:48 PM CST'
},{
  id:'crosscut',title:'Crosscut',genre:'Block puzzle',
  mode:'Solo',base:new URL('./games/crosscut/',location.href).href,cover:'cover.svg',
  description:'Fit shapes onto an 8×8 board. Clear a row and column together for a Crosscut bonus and see how long you can keep your combo going.',
  controls:'Drag pieces or select one and tap a square. On keyboard, use 1–3, arrow keys, and Enter.'
},{
  id:'2048',title:'2048',genre:'Number puzzle',
  mode:'Solo',base:new URL('./games/2048/',location.href).href,cover:'cover.svg',
  description:'Slide matching numbers together on a 4×4 board. Reach 2048, then keep merging to beat your best.',
  controls:'Use arrow keys, WASD, or swipe on the board.'
},{
  id:'snake',title:'Snake',genre:'Arcade',
  mode:'Solo',base:new URL('./games/snake/',location.href).href,cover:'cover.svg',
  description:'Guide a cartoon snake around the orchard, gobble apples, and see how long you can grow without hitting a wall or your own tail.',
  controls:'Use arrow keys, WASD, or swipe across the orchard. Press P or tap Pause to take a break.'
},{
  id:'web-dashers',title:'Web Dashers',genre:'Rhythm platformer',
  mode:'Solo',base:location.href,cover:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgMzYwIiByb2xlPSJpbWciIGFyaWEtbGFiZWw9IldlYiBEYXNoZXJzIj4KIDxkZWZzPjxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0zMiAwSDBWMzIiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2I4Zjc3YSIgb3BhY2l0eT0iLjE1Ii8+PC9wYXR0ZXJuPjxsaW5lYXJHcmFkaWVudCBpZD0iYmciIHgyPSIxIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzEwMjY0OCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzIxMGMzZSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogPHBhdGggZmlsbD0idXJsKCNiZykiIGQ9Ik0wIDBoNjQwdjM2MEgweiIvPjxwYXRoIGZpbGw9InVybCgjZ3JpZCkiIGQ9Ik0wIDBoNjQwdjM2MEgweiIvPgogPHBhdGggZD0iTTI2IDI3OWg1ODhNMjYgMjkzaDU4OCIgc3Ryb2tlPSIjN2ZlMmVkIiBzdHJva2Utd2lkdGg9IjMiLz4KIDxnIGZpbGw9IiNmYzZjN2EiIHN0cm9rZT0iIzE5MGUzMyIgc3Ryb2tlLXdpZHRoPSI1Ij48cGF0aCBkPSJtNDA1IDI3NiAxOS0zNyAyMCAzN3oiLz48cGF0aCBkPSJtNDQ1IDI3NiAxOS0zNyAyMCAzN3oiLz48L2c+CiA8cGF0aCBkPSJtMjU4IDIzNyA0My0xOG0tNzIgNDMgNjQtMjhtLTIwIDM0IDM0LTE2IiBmaWxsPSJub25lIiBzdHJva2U9IiNlNGZkOTMiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+CiA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzNTQgMjEzKSByb3RhdGUoLTIzKSI+PHJlY3QgeD0iLTMxIiB5PSItMzEiIHdpZHRoPSI2MiIgaGVpZ2h0PSI2MiIgcng9IjEwIiBmaWxsPSIjZDlmYTcyIiBzdHJva2U9IiMxODIzMzUiIHN0cm9rZS13aWR0aD0iNiIvPjxwYXRoIGQ9Ik0tMTMtN2g1bTE2IDBoNW0tMjIgMTdoMTgiIHN0cm9rZT0iIzE4MjMzNSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L2c+CiA8dGV4dCB4PSIzMjAiIHk9IjEyMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI2Y2ZmZlZCIgZm9udC1mYW1pbHk9IkFyaWFsLHNhbnMtc2VyaWYiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iNTkiIGxldHRlci1zcGFjaW5nPSIzIj5XRUIgREFTSEVSUzwvdGV4dD4KIDx0ZXh0IHg9IjMyMCIgeT0iMzI0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjYThkOWRmIiBmb250LWZhbWlseT0iQXJpYWwsc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMyIgbGV0dGVyLXNwYWNpbmc9IjQiPlJIWVRITSBQTEFURk9STUVSPC90ZXh0Pgo8L3N2Zz4K',
  externalFrame:'https://web-dashers.github.io/',
  description:'Time your jumps to the beat in a fan-made Geometry Dash browser game by Web Dashers.',
  controls:'Press Space, click, or tap to jump. This game runs on the Web Dashers site.'
},{
  id:'minesweeper',title:'Minesweeper',genre:'Logic puzzle',
  mode:'Solo',base:new URL('./games/minesweeper/',location.href).href,cover:'cover.svg',
  description:'Use number clues to flag hidden mines and clear the field. Play Beginner, Intermediate, or Expert and beat your best time.',
  controls:'Click or tap to reveal. Right-click, hold, press F, or turn on Flag mode to mark a mine.'
}];
const filters={all:'All games',favorites:'Favorites',recent:'Recently played'};
const cards=new Map();
const favorites=prefs.gameFavorites&&typeof prefs.gameFavorites==='object'&&!Array.isArray(prefs.gameFavorites)?prefs.gameFavorites:(prefs.gameFavorites={aetherbound:!!prefs.favorite});
const played=prefs.gamePlayed&&typeof prefs.gamePlayed==='object'&&!Array.isArray(prefs.gamePlayed)?prefs.gamePlayed:(prefs.gamePlayed={aetherbound:prefs.played?1:0});
let filter='all', launchedId=null, loadId=0;
function element(tag,attrs={},content=''){
  const node=document.createElementNS('http://www.w3.org/1999/xhtml',tag);
  Object.entries(attrs).forEach(([key,val])=>node.setAttribute(key,val));
  if(content)node.textContent=content;
  return node;
}
function gameCard(game){
  const item=element('div',{'role':'listitem',class:'game-tile'});
  const card=element('article',{class:'game-card','aria-labelledby':'game-'+game.id,'data-game-id':game.id});
  const art=element('div',{class:'game-art'});
  const cover=element('img',{src:new URL(game.cover,game.base).href,alt:'',decoding:'async',loading:'lazy'});
  cover.addEventListener('error',()=>cover.hidden=true);
  const favorite=element('button',{class:'game-favorite',type:'button'});
  favorite.onclick=()=>{
    favorites[game.id]=!favorites[game.id];
    save();library();
    if(item.hidden)document.querySelector('[data-filter="favorites"]')?.focus();
  };
  art.append(cover,favorite);
  const body=element('div',{class:'game-card-body'});
  const genre=element('p',{class:'game-card-genre'},game.genre);
  const name=element('h2',{id:'game-'+game.id},game.title);
  const description=element('p',{class:'game-description'},game.description);
  const mode=element('p',{class:'game-card-mode'},game.mode);
  const actions=element('div',{class:'game-card-actions'});
  const play=element('button',{class:'primary',type:'button','aria-label':'Play '+game.title},'Play');
  play.onclick=()=>launchGame(game);
  const details=element('details',{class:'game-card-details'});
  const summary=element('summary',{},'Details');
  const extra=element('div',{class:'game-details-body'});
  extra.append(element('p',{},game.controls));
  if(game.updated)extra.append(element('p',{},'Updated '),element('time',{datetime:game.updated},game.updatedLabel));
  details.append(summary,extra);
  details.addEventListener('toggle',()=>{
    if(details.open||item.hidden)return;
    const scroller=item.closest('.game-list-scroll');
    const top=item.getBoundingClientRect().top-scroller.getBoundingClientRect().top;
    if(top<0)scroller.scrollTop+=top-3;
  });
  actions.append(play);body.append(genre,name,description,mode,actions,details);
  card.append(art,body);item.append(card);$('#game-grid').append(item);
  cards.set(game.id,{item,favorite});
}
function library(){
  const query=$('#search').value.trim().toLowerCase();
  let count=0;
  const ordered=filter==='recent'?[...games].sort((a,b)=>(played[b.id]||0)-(played[a.id]||0)):games;
  for(const game of ordered){
    const {item,favorite}=cards.get(game.id), liked=!!favorites[game.id];
    const matches=[game.title,game.description,game.genre,game.mode].join(' ').toLowerCase().includes(query);
    const visible=matches&&(filter==='all'||filter==='favorites'&&liked||filter==='recent'&&!!played[game.id]);
    item.hidden=!visible;
    item.style.order=filter==='recent'?String(ordered.indexOf(game)):'';
    if(visible)count++;
    favorite.textContent=liked?'★':'☆';
    favorite.setAttribute('aria-pressed',String(liked));
    favorite.setAttribute('aria-label',(liked?'Remove ':'Add ')+game.title+(liked?' from favorites':' to favorites'));
    favorite.title=liked?'Remove from favorites':'Add to favorites';
  }
  $('#library-title').textContent=filters[filter];
  $('#library-count').textContent=count+(count===1?' game':' games');
  $('#favorite-count').textContent=games.filter(game=>favorites[game.id]).length;
  $('#empty').hidden=count!==0;
  $('#empty-title').textContent=query?'No matches':filter==='favorites'?'No favorites yet':filter==='recent'?'Nothing played yet':'No games yet';
  $('#empty-copy').textContent=query?'Try a different title, genre, or keyword.':filter==='favorites'?'Tap the star on a game to save it here.':filter==='recent'?'Games you launch will show up here.':'New games will appear here.';
  all('[data-filter]').forEach(button=>{
    const active=button.dataset.filter===filter;
    button.classList.toggle('selected',active);
    button.setAttribute('aria-pressed',String(active));
  });
}
games.forEach(gameCard);
all('[data-filter]').forEach(button=>button.onclick=()=>{filter=button.dataset.filter;library()});
$('#search').oninput=library;
library();
function activeExternalGame(){
  return games.some(game=>game.id===launchedId&&game.externalFrame);
}
function unloadGame(){++loadId;launchedId=null;$('#player-body').replaceChildren()}
function pauseHiddenArcade(){
  if(launchedId!=='snake')return;
  const view=$('#player-body iframe')?.contentWindow;
  if(view)view.dispatchEvent(new view.Event('orbit:player-hidden'));
}
async function launchGame(game){
  open('player');$('#context').textContent=game.title;
  $('#player-title').textContent=game.title;
  const minimize=$('[data-minimize="player"]');
  minimize.title=game.externalFrame?'Stop the current run and minimize':'Minimize game';
  minimize.setAttribute('aria-label',game.externalFrame?'Stop and minimize '+game.title:'Minimize game');
  $('#player').setAttribute('aria-label',game.title+' player');
  const body=$('#player-body');
  if(launchedId===game.id&&body.querySelector('iframe')){if(game.id!=='aetherbound')body.querySelector('iframe').contentWindow?.focus();return;}
  if(launchedId&&launchedId!==game.id){pauseHiddenArcade();await leaveGameDisplay();}
  launchedId=game.id;
  const token=++loadId;
  body.textContent='Loading '+game.title+'…';
  if(game.externalFrame){
    const frame=element('iframe',{title:game.title,src:game.externalFrame,
      sandbox:'allow-scripts allow-same-origin',allow:"fullscreen 'src'; autoplay",
      referrerpolicy:'no-referrer'});
    frame.addEventListener('load',()=>{
      if(token===loadId&&!$('#player').hidden)frame.contentWindow?.focus();
    },{once:true});
    body.replaceChildren(frame);
    played[game.id]=Date.now();
    save();library();
    return;
  }
  try{
    const url=new URL('index.html',game.base);
    const response=await fetch(url);
    if(!response.ok)throw Error('Could not load game');
    const html=(await response.text()).replace('<head>','<head><base href="'+game.base+'">');
    if(token!==loadId)return;
    const frame=element('iframe',{title:game.title,allow:"fullscreen 'none'; autoplay"});
    frame.addEventListener('load',()=>{
      try{
        wireGameDisplay(frame);
        if(game.id!=='aetherbound'&&token===loadId&&!$('#player').hidden)frame.contentWindow?.focus();
        if(game.id==='aetherbound')frame.contentDocument.addEventListener('keydown',e=>{
          if(e.code!=='KeyF'||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
          e.preventDefault();e.stopImmediatePropagation();
        },true);
      }catch{}
    });
    frame.srcdoc=html;
    body.replaceChildren(frame);
    played[game.id]=Date.now();
    save();library();
  }catch{
    if(token===loadId)body.textContent='Could not load '+game.title+'. Close this window and try Play again.';
  }
}

// Orbit owns game fullscreen so a tap and a hold are distinct.
const playerWindow=$('#player'), displayHint=$('#player-display-hint');
const displayButton=playerWindow.querySelector('[data-maximize="player"]');
const wiredGameViews=new WeakSet();
let displayToken=0, displayWanted=false, nativeLock=false, escapePress=null, forwardedEscape=null;
function clearGameEscape(){if(escapePress)clearTimeout(escapePress.timer);escapePress=null}
function showGameDisplay(expanded){
  const external=activeExternalGame();
  if(!expanded)clearGameEscape();
  playerWindow.classList.toggle('game-expanded',expanded);
  displayButton.setAttribute('aria-pressed',String(expanded));
  displayButton.setAttribute('aria-label',expanded?'Exit fullscreen game':'Fullscreen game');
  displayButton.title=expanded?(external?'Exit fullscreen':'Exit fullscreen (hold Esc)'):'Fullscreen game';
  displayHint.textContent=external?'Use the top bar to exit':'Tap Esc for menu · Hold Esc to exit';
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
  if(activeExternalGame())return;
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
