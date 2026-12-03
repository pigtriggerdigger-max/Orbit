const KEY='aetherbound-capital-v1';
const bosses=[9,19,22,29,33,39,43,49,53,59];
const empty=()=>({version:1,landmarks:[],wins:[],replays:[],delivery:0,lanterns:[],unlocks:{},clock:0,positions:null});
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s?.version!==1)return empty();return {...empty(),...s,landmarks:Array.isArray(s.landmarks)?s.landmarks.filter(x=>typeof x==='string'):[],wins:(s.wins||[]).filter(x=>bosses.includes(x)),replays:(s.replays||[]).filter(x=>bosses.includes(x)),lanterns:(s.lanterns||[]).filter(x=>[0,1,2].includes(x)),unlocks:s.unlocks&&typeof s.unlocks==='object'?s.unlocks:{},clock:Number.isFinite(s.clock)?s.clock:0};}catch{return empty();}}
export const ledger=load();
export const achievements=[
 ['first','A vow kept','Defeat any guardian.',()=>ledger.wins.length,1],
 ['six','The legendary six','Defeat the six legendary guardians.',()=>[9,19,29,39,49,59].filter(x=>ledger.wins.includes(x)).length,6],
 ['again','An answered challenge','Win a rematch against an already defeated guardian.',()=>ledger.replays.length,1],
 ['city','Every road home','Discover all five capital landmarks.',()=>ledger.landmarks.length,5],
 ['bread','Bread for the Commons','Deliver the market provisions to the Commons mason.',()=>Number(ledger.delivery===2),1],
 ['lights','A safe crossing','Restore all three dock lanterns.',()=>new Set(ledger.lanterns).size,3],
 ['hands','Many hands','Complete both optional city activities.',()=>Number(ledger.delivery===2)+Number(new Set(ledger.lanterns).size===3),2],
];
export function saveLedger(){for(const [id,,,progress,target] of achievements)if(progress()>=target&&!ledger.unlocks[id])ledger.unlocks[id]=Date.now();try{localStorage.setItem(KEY,JSON.stringify(ledger));}catch{}window.dispatchEvent(new Event('aether:journal-change'));}
export function creditOldSave(save){for(const room of bosses)if(save.finished.includes(room)&&!ledger.wins.includes(room))ledger.wins.push(room);saveLedger();}
export function recordWin(room,replay){if(!bosses.includes(room))return;if(!ledger.wins.includes(room))ledger.wins.push(room);if(replay&&!ledger.replays.includes(room))ledger.replays.push(room);saveLedger();}
export function installJournal(getGame,save,bossFor,isUnlocked,startRematch){
 creditOldSave(save);
 const root=document.querySelector('#game-app');
 const button=document.createElement('button');button.className='journal-entry';button.textContent='Journal · J';button.type='button';root.append(button);
 const dialog=document.createElement('dialog');dialog.className='capital-journal';dialog.setAttribute('aria-label','Achievements and journeys');root.append(dialog);
 let pausedByJournal=false,pausedCity=false,focusBefore;
 const render=()=>{dialog.innerHTML=`<header><small>THE WARDENS’ RECORD</small><h1>Achievements</h1><p>${achievements.filter(([id])=>ledger.unlocks[id]).length} / ${achievements.length} earned · saved on this device</p></header><ul>${achievements.map(([id,title,detail,progress,target])=>`<li class="${ledger.unlocks[id]?'earned':''}"><strong>${ledger.unlocks[id]?'◆':'◇'} ${title}</strong><p>${detail}</p><span>${ledger.unlocks[id]?'Earned':`${Math.min(target,progress())} / ${target}`}</span></li>`).join('')}</ul><h2>Guardian rematches</h2><p>Replay an unlocked encounter. Wins are recorded when the guardian falls; you may then leave through Pause → Ascent.</p><div class="rematch-list">${bosses.filter(i=>isUnlocked(i)||save.finished.includes(i)).map(i=>`<button data-rematch="${i}">${bossFor(i)?.name??'Guardian'} · ${i+1}</button>`).join('')||'<p>Reach a guardian on the Ascent to reveal its challenge.</p>'}</div><button data-close>Return · Esc</button>`;};
 const close=()=>dialog.close();
 const open=()=>{if(dialog.open)return;focusBefore=document.activeElement;const game=getGame();const duo=game?.scene.getScene('duo');pausedByJournal=!!duo&&duo.sys.isActive()&&duo.playing&&!duo.paused&&!duo.completed;if(pausedByJournal)duo.command('pause');const city=game?.scene.getScene('after-breach');if(city){city.journalOpen=true;city.inputKeys?.clear();pausedCity=city.sys.isActive();if(pausedCity)city.physics.pause();}render();dialog.showModal();dialog.querySelector('[data-close]').focus({preventScroll:true});dialog.scrollTop=0;};
 button.onclick=open;
 dialog.onclick=async e=>{if(e.target.closest('[data-close]'))close();const b=e.target.closest('[data-rematch]');if(!b||b.disabled)return;const i=Number(b.dataset.rematch);if(!(isUnlocked(i)||save.finished.includes(i)))return;b.disabled=true;try{await startRematch(i);pausedByJournal=false;close();}catch{b.disabled=false;let error=dialog.querySelector('[role=alert]');if(!error){error=document.createElement('p');error.setAttribute('role','alert');dialog.append(error);}error.textContent='The encounter could not be opened. Try again.';}};
 dialog.addEventListener('close',()=>{const game=getGame();const city=game?.scene.getScene('after-breach');if(city){city.journalOpen=false;if(pausedCity&&city.sys.isActive())city.physics.resume();}pausedCity=false;if(pausedByJournal)game?.scene.getScene('duo').command('resume');pausedByJournal=false;if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});else root.focus({preventScroll:true});});
 window.addEventListener('keydown',e=>{if(dialog.open){if(e.key==='Escape'){e.preventDefault();close();}e.stopImmediatePropagation();}else if(e.key.toLowerCase()==='j'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();open();}},true);
 window.addEventListener('keyup',e=>{if(dialog.open)e.stopImmediatePropagation();},true);
}
