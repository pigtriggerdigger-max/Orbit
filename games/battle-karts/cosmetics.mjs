
export const REWARDS=Object.freeze([
 {key:'tide',kind:'paint',label:'High Tide Coral',value:0xf77e60,feat:'Jump across a gap you made.',goal:1,test:e=>e.type==='rampJump'&&e.ownGap===true},
 {key:'mint',kind:'paint',label:'Pier Mint',value:0x72dcc1,feat:'Earn three drift turbos.',goal:3,test:e=>e.type==='drift'},
 {key:'airmail',kind:'horn',label:'Air Mail honk',value:'boardwalk',feat:'Catch a landed Air Mail crate.',goal:1,test:e=>e.type==='airPickup'},
 {key:'spin',kind:'pose',label:'Victory Spin',value:'pirouette',feat:'Claim a Scrap Bell.',goal:1,test:e=>e.type==='bellScore'},
]);
const KEY='battle-karts.cosmetics.v1', kinds=['paint','horn','pose'];
const titles={paint:'Paint',horn:'Horn',pose:'Victory pose'};
const defaults={paint:null,horn:'stock',pose:'stock'};
export function makeCosmetics(storage){
 let saved;
 try{saved=JSON.parse(storage?.getItem(KEY));}catch{}
 const progress={},equip={};
 for(const r of REWARDS){const v=saved?.progress?.[r.key];progress[r.key]=Number.isFinite(v)?Math.min(r.goal,Math.max(0,Math.floor(v))):0;}
 for(const kind of kinds){const r=REWARDS.find(r=>r.kind===kind&&saved?.equip?.[kind]===r.key&&progress[r.key]>=r.goal);equip[kind]=r?.key??'stock';}
 function persist(){try{storage?.setItem(KEY,JSON.stringify({progress,equip}));}catch{}}
 return {
  get equipped(){return Object.fromEntries(kinds.map(k=>[k,REWARDS.find(r=>r.key===equip[k])?.value??defaults[k]]));},
  get selections(){return {...equip};}, get progress(){return {...progress};},
  equip(kind,key){
   if(!kinds.includes(kind)||key!=='stock'&&!REWARDS.some(r=>r.kind===kind&&r.key===key&&progress[key]>=r.goal))return false;
   equip[kind]=key;persist();return true;
  },
  observe(events,you){
   if(!you||!Array.isArray(events))return {changed:false,unlocked:[]};
   let changed=false;const unlocked=[];
   for(const e of events)if(e?.id===you)for(const r of REWARDS){
    if(progress[r.key]>=r.goal||!r.test(e))continue;
    changed=true;progress[r.key]++;if(progress[r.key]>=r.goal)unlocked.push({label:r.label,category:r.kind,id:r.key});
   }
   if(changed)persist();return {changed,unlocked};
  }
 };
}

const css=`#cosmeticsOpen{margin-left:5px}
#cosmeticsDialog{width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;color:#f9efd4;background:#23283c;border:1px solid #bfa066;border-radius:10px;padding:18px 19px;box-shadow:0 12px 45px #131827b0;color-scheme:dark}
#cosmeticsDialog::backdrop{background:#131827bc}
#cosmeticsDialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px}
#cosmeticsDialog h2{font-size:1.3rem;margin:0;color:#ffdb85}
#cosmeticsDialog p{font-size:.88rem;margin:6px 0;color:#e4dcc8}
#cosmeticsDialog .cosmetic-section{border:1px solid #505569;border-radius:6px;margin:11px 0 0;padding:7px 10px 9px}
#cosmeticsDialog legend{padding:0 6px;color:#ffdb85;font-size:.87rem;font-weight:700}
#cosmeticsDialog .cosmetic-item{display:grid;grid-template-columns:minmax(7rem,.85fr) minmax(8rem,1.15fr);align-items:center;gap:8px;margin:5px 0}
#cosmeticsDialog button{min-height:34px;padding:5px 9px;background:#323550;color:#f5eac9;border:1px solid #a38657;border-radius:4px;font-weight:700}
#cosmeticsDialog button[aria-pressed=true]{background:#f5c765;color:#23283c}
#cosmeticsDialog button:disabled{opacity:.78;color:#ddd5c5;border-color:#666478}
#cosmeticsDialog .cosmetic-detail{font-size:.77rem;color:#e4dcc8;line-height:1.25}
#cosmeticsDialog output{display:block;min-height:1.15rem;color:#ffde8d;font-size:.8rem;margin-top:8px}
#cosmeticsToast{position:absolute;z-index:12;right:12px;top:74px;pointer-events:none;background:#252842;color:#ffda81;border:1px solid #edd389;border-radius:5px;padding:8px 11px;font-size:.82rem;font-weight:700}
@media(max-width:700px){#menu[data-view=entry] #garage{width:min(260px,90vw)}#cosmeticsOpen{margin-left:3px}#cosmeticsDialog{padding:12px}#cosmeticsDialog .cosmetic-item{gap:5px}#cosmeticsDialog .cosmetic-detail{font-size:.72rem}}
`;
let audioContext,lastHonk=0;
export function playCosmeticHorn(key,volume=.18){
 const Context=globalThis.AudioContext??globalThis.webkitAudioContext;
 if(!Context||Date.now()-lastHonk<330)return false;
 try{
  audioContext??=new Context();const ctx=audioContext,at=ctx.currentTime;lastHonk=Date.now();void ctx.resume().catch(()=>{});
  const melody=key==='boardwalk'?[[370,0,.085],[465,.083,.086],[554,.17,.19]]:[[285,0,.23],[368,0,.23]];
  for(const [note,delay,len] of melody){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=at+delay;o.type=key==='boardwalk'?'triangle':'sawtooth';
   o.frequency.setValueAtTime(note,t);o.frequency.linearRampToValueAtTime(note*.92,t+len);g.gain.setValueAtTime(.001,t);
   g.gain.exponentialRampToValueAtTime(volume*.42,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+len);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+len+.012);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  return true;
 }catch{return false;}
}
export function mountCosmetics(garage,{onEquip,onUnlock,canPreviewHorn}={}){
 let storage;try{storage=globalThis.localStorage;}catch{}
 const progress=makeCosmetics(storage),doc=garage?.ownerDocument;
 const api={
  get equipped(){return progress.equipped;},
  observe(events,you){
   const result=progress.observe(events,you);if(result.changed&&dialog?.open)refresh();
   for(const u of result.unlocked)onUnlock?.(u);
   if(result.unlocked.length&&toast){
    toast.textContent='Garage unlocked: '+result.unlocked.map(u=>u.label).join(', ');toast.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2850);
   }
   return result;
  },
  playHorn(){return playCosmeticHorn(progress.equipped.horn);}
 };
 let dialog,toast,toastTimer,grid,status;
 if(!doc)return api;
 const element=(tag,text)=>{const el=doc.createElement(tag);if(text)el.textContent=text;return el;};
 const root=garage.closest('#game')??doc.body;
 const style=element('style',css);doc.head.append(style);
 const open=element('button','Cosmetics');open.id='cosmeticsOpen';open.type='button';open.setAttribute('aria-haspopup','dialog');garage.append(open);
 dialog=element('dialog');dialog.id='cosmeticsDialog';dialog.setAttribute('aria-labelledby','cosmeticsTitle');
 const header=element('header'),title=element('h2','Garage unlocks'),close=element('button','Close');title.id='cosmeticsTitle';close.type='button';
 header.append(title,close);dialog.append(header,element('p','Earn gear by playing. These are cosmetic only.'));
 grid=element('div');status=element('output');status.setAttribute('aria-live','polite');dialog.append(grid,status);root.append(dialog);
 toast=element('div');toast.id='cosmeticsToast';toast.hidden=true;toast.setAttribute('role','status');root.append(toast);
 const buttons=[];
 function refresh(){
  const points=progress.progress,picked=progress.selections;
  for(const {button,detail,kind,key,r} of buttons){
   button.disabled=!!r&&points[key]<r.goal;button.setAttribute('aria-pressed',String(picked[kind]===key));
   detail.textContent=r?(points[key]>=r.goal?'Unlocked':'Locked: '+r.feat+(r.goal>1?' ('+points[key]+'/'+r.goal+')':'')):'Always available';
  }
 }
 for(const kind of kinds){
  const section=element('fieldset');section.className='cosmetic-section';section.append(element('legend',titles[kind]));
  for(const r of [null,...REWARDS.filter(row=>row.kind===kind)]){
   const key=r?.key??'stock', label=r?.label??('Stock '+titles[kind].toLowerCase());
   const row=element('div'),button=element('button',label),detail=element('span');row.className='cosmetic-item';detail.className='cosmetic-detail';detail.id='cosmetic-detail-'+kind+'-'+key;
   button.type='button';button.setAttribute('aria-describedby',detail.id);
   button.onclick=()=>{if(!progress.equip(kind,key))return;refresh();status.textContent=label+' equipped.';if(kind==='horn'&&canPreviewHorn?.())api.playHorn();onEquip?.(progress.equipped);};
   buttons.push({kind,key,r,button,detail});row.append(button,detail);section.append(row);
  }
  grid.append(section);
 }
 open.onclick=()=>{refresh();status.textContent='';dialog.showModal();close.focus();};
 close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>open.focus());refresh();
 return api;
}
