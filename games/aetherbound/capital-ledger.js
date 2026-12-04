import { chronicleIndex, replayChronicle } from './story-cinema.js';
import {creditKnownGuardians, creatureCount, creatureIndex, totalCreatures} from "./creature-index.js";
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
 let pausedByJournal=false,pausedCity=false,focusBefore,selectedCreature;
 const flip=()=>{if(save.settings?.motion===false||matchMedia("(prefers-reduced-motion: reduce)").matches)return;dialog.querySelector(".turn-sheet")?.remove();const sheet=document.createElement("span");sheet.className="turn-sheet";sheet.setAttribute("aria-hidden","true");dialog.append(sheet);sheet.addEventListener("animationend",()=>sheet.remove(),{once:true});};
 const render=()=>{
   creditKnownGuardians(ledger.wins,bossFor);
   const earned=achievements.filter(([id])=>ledger.unlocks[id]).length;
   const challengers=bosses.filter(i=>isUnlocked(i)||save.finished.includes(i));
   const rows=achievements.map(([id,title,detail,progress,target])=>{
     const done=!!ledger.unlocks[id],count=Math.min(target,progress());
     return `<li class="${done?"earned":""}"><span class="record-medal" aria-hidden="true">${done?"&#9670;":"&#9671;"}</span><div><strong>${title}</strong><p>${detail}</p></div><span class="record-count">${done?"Earned":`${count} / ${target}`}</span></li>`;
   }).join("");
   const trials=challengers.map(i=>{const boss=bossFor(i), won=save.finished.includes(i)||ledger.wins.includes(i);
     return `<button type="button" data-rematch="${i}"><span><small>TRIAL ${String(i+1).padStart(2,"0")} &nbsp; / &nbsp; ${boss?.tier==="regular"?"GUARDIAN":"LEGENDARY"}</small><strong>${boss?.name??"Guardian"}</strong></span><span class="rematch-cta">${won?"Rematch":"Enter"} &#8594;</span></button>`;
   }).join("");
   dialog.innerHTML=`<header><div><small>THE WARDENS&#39; RECORD</small><h1>Journal</h1></div><button type="button" data-close>Close &middot; Esc</button></header>
     <nav class="journal-index" aria-label="Journal sections"><button type="button" data-journal-page="achievements" aria-pressed="true">Achievements <span>${earned}/${achievements.length}</span></button><button type="button" data-journal-page="guardians" aria-pressed="false">Guardian rematches <span>${challengers.length}</span></button><button type="button" data-journal-page="creatures" aria-pressed="false">Creature Index <span>${creatureCount()}/${totalCreatures}</span></button><button type="button" data-journal-page="chronicle" aria-pressed="false">Chronicle</button></nav>
     <section data-journal-panel="achievements"><p class="journal-preface">Milestones from the aqueduct and the capital. Saved on this device.</p><ul class="achievement-roll">${rows}</ul></section>
     <section data-journal-panel="creatures" hidden><p class="journal-preface">Field notes from close encounters. Unseen creatures stay blank.</p>${creatureIndex(bossFor,selectedCreature)}</section>
     <section data-journal-panel="chronicle" hidden><p class="journal-preface">Rewatch chapters you have reached. Later scenes stay hidden.</p>${chronicleIndex(save)}</section>
     <section data-journal-panel="guardians" hidden><p class="journal-preface">Return to a guardian you&#39;ve reached. Rematch wins are recorded as soon as the guardian falls.</p><div class="rematch-list">${trials||"<p>Reach a guardian on the Ascent to reveal its challenge.</p>"}</div></section>`;
 };
 const close=()=>dialog.close();
 const open=()=>{if(dialog.open||document.querySelector('.story-theater[open]')||getGame()?.scene.getScene("after-breach")?.roadMapOpen)return;focusBefore=document.activeElement;const game=getGame();const duo=game?.scene.getScene('duo');pausedByJournal=!!duo&&duo.sys.isActive()&&duo.playing&&!duo.paused&&!duo.completed;if(pausedByJournal)duo.command('pause');const city=game?.scene.getScene('after-breach');if(city){city.journalOpen=true;city.inputKeys?.clear();pausedCity=city.sys.isActive();if(pausedCity)city.physics.pause();}render();dialog.showModal();dialog.querySelector('[data-close]').focus({preventScroll:true});dialog.scrollTop=0;};
 button.onclick=open;
 dialog.onclick=async e=>{if(e.target.closest('[data-close]')){close();return;}const chapter=e.target.closest('[data-chapter]');if(chapter){const id=chapter.dataset.chapter;dialog.addEventListener('close',()=>replayChronicle(id,getGame(),save),{once:true});close();return;}const tab=e.target.closest('[data-journal-page]');if(tab){const page=tab.dataset.journalPage;for(const nav of dialog.querySelectorAll('[data-journal-page]'))nav.setAttribute('aria-pressed',String(nav===tab));for(const section of dialog.querySelectorAll('[data-journal-panel]'))section.hidden=section.dataset.journalPanel!==page;dialog.scrollTop=0;flip();return;}const specimen=e.target.closest("[data-creature]");if(specimen){selectedCreature=specimen.dataset.creature;const panel=dialog.querySelector("[data-journal-panel=creatures]"),dir=panel.querySelector(".field-directory"),scroll=dir.scrollTop;panel.querySelector(".field-index").outerHTML=creatureIndex(bossFor,selectedCreature);panel.querySelector(".field-directory").scrollTop=scroll;panel.querySelector("[data-creature="+selectedCreature+"]")?.focus({preventScroll:true});flip();return;}const b=e.target.closest('[data-rematch]');if(!b||b.disabled)return;const i=Number(b.dataset.rematch);if(!(isUnlocked(i)||save.finished.includes(i)))return;b.disabled=true;try{await startRematch(i);pausedByJournal=false;close();}catch{b.disabled=false;let error=dialog.querySelector('[role=alert]');if(!error){error=document.createElement('p');error.setAttribute('role','alert');dialog.append(error);}error.textContent='The encounter could not be opened. Try again.';}};
 dialog.addEventListener('close',()=>{const game=getGame();const city=game?.scene.getScene('after-breach');if(city){city.journalOpen=false;if(pausedCity&&city.sys.isActive())city.physics.resume();}pausedCity=false;if(pausedByJournal)game?.scene.getScene('duo').command('resume');pausedByJournal=false;if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});else root.focus({preventScroll:true});});
 window.addEventListener('keydown',e=>{if(dialog.open){if(e.key==='Escape'){e.preventDefault();close();}e.stopImmediatePropagation();}else if(!document.querySelector('.story-theater[open]')&&e.key.toLowerCase()==='j'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();open();}},true);
 window.addEventListener('keyup',e=>{if(dialog.open)e.stopImmediatePropagation();},true);
}
