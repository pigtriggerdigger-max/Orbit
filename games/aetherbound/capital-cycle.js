import {ledger,saveLedger} from './capital-ledger.js';
const STAGES=[{name:'Dawn',color:0xd6a185,alpha:.12,night:0},{name:'Day',color:0xffe9ba,alpha:.045,night:0},{name:'Dusk',color:0x9b637c,alpha:.2,night:.45},{name:'Night',color:0x142b55,alpha:.36,night:1},{name:'Dawn',color:0xd6a185,alpha:.12,night:0}];
export function addCapitalCycle(scene){
 const wash=scene.add.rectangle(720,405,20000,12000,0).setScrollFactor(0).setDepth(8.5);
 const lights=scene.add.graphics().setDepth(8.6).setName('Restored dock lanterns');
 const status=document.createElement('span');status.className='city-time';scene.overlay.querySelector('.city-heading').append(status);
 const prompt=document.createElement('button');prompt.className='city-task';prompt.hidden=true;scene.overlay.append(prompt);
 const notice=document.createElement('p');notice.className='city-task-note';scene.overlay.append(notice);
 const targets=[{x:1520,name:'Collect provisions for the Commons',run(){ledger.delivery=1;}}, {x:3750,name:'Deliver provisions to the mason',run(){ledger.delivery=2;}},...[2540,2850,3160].map((x,i)=>({x,name:`Restore dock lantern ${i+1} / 3`,run(){ledger.lanterns.push(i);}}))];
 const inside=(x,left,right)=>x>=left&&x<=right;
 let active=null,tick=110,persist=0;const rekindle=new Map();
 const interact=()=>{if(!active||scene.journalOpen)return;active.run();if(active.x>=2540&&active.x<=3160)rekindle.set(active.x,650);saveLedger();notice.textContent=ledger.delivery===2&&ledger.lanterns.length===3?'The crossing is lit. The Commons has bread.':active.x===1520?'Provisions collected. Bring them to the mason in the Commons.':active.x===3750?'The mason shares the bread with the rebuilding crew.':'A steady lamp marks the restored crossing.';active=null;};
 prompt.onclick=interact;
 const key=e=>{if(e.key.toLowerCase()==='q'&&!e.repeat&&!scene.cityDistrict?.active){e.preventDefault();interact();}};window.addEventListener('keydown',key);
 return {update(dt){
  for(const [x,t] of rekindle)if(t<=dt)rekindle.delete(x);else rekindle.set(x,t-dt);
  ledger.clock=(ledger.clock+dt)%240000;persist+=dt;tick+=dt;
  const phase=ledger.clock/60000,index=Math.floor(phase),mix=phase-index,s=mix*mix*(3-2*mix),a=STAGES[index],b=STAGES[index+1];
  const channel=(color,shift)=>color>>shift&255;
  const color=[16,8,0].reduce((v,shift)=>v|(Math.round(channel(a.color,shift)+(channel(b.color,shift)-channel(a.color,shift))*s)<<shift),0);
  const night=a.night+(b.night-a.night)*s;scene.cityNight=night;const title=`${a.name} · ${night>.65?'Lamplighters keep the crossing':'The capital rebuilds'}`;if(status.textContent!==title)status.textContent=title;
  wash.setFillStyle(color,a.alpha+(b.alpha-a.alpha)*s);
  if(tick>100){tick=0;lights.clear();
   const c=scene.cameras.main,cx=c.scrollX+c.width/2,half=c.width/(2*c.zoom),left=cx-half-110,right=cx+half+110;
   const edges=[0,1080,2190,3360,4500,5760];
   for(let d=0;d<5;d++)for(let x=edges[d]+40,i=0;x<edges[d+1]-150;x+=188,i++){if(night<.025||!inside(x,left-155,right)||d===2&&i===2)continue;const y=485-((d*43+i*57)%145);for(let k=0;k<3;k++)if((i+k)%3!==2){const wx=x+28+k*45;lights.fillStyle(0xf4bd70,night*.85).fillRoundedRect(wx,y+39,12,33,5);}}
   for(const x of [275,1355,2465,3635,4775]){if(night<.025||!inside(x,left,right))continue;lights.fillStyle(0xffd18a,night*.15).fillCircle(x,601,50);lights.fillStyle(0xffdfa0,night*.9).fillRect(x-3,593,7,16);}
   [2540,2850,3160].forEach((x,i)=>{if(!inside(x,left,right))return;const lit=ledger.lanterns.includes(i);lights.lineStyle(3,0x6c624d).lineBetween(x,700,x,610);lights.fillStyle(lit?0xf4c174:0x665d4b,lit?.9:.8).fillRoundedRect(x-6,610,12,20,3);if(lit){
    const flare=scene.motion?(rekindle.get(x)??0)/650:0;
    lights.fillStyle(0xffd593,.13+night*.12+flare*.11).fillCircle(x,620,34+flare*15);
    lights.fillStyle(0xffe6ab,.9).fillEllipse(x,620,4+flare*3,9+flare*6);
    if(night>.2){lights.fillStyle(0xe8ba6b,night*.14).fillEllipse(x,699,106,8);lights.lineStyle(1.2,0xebc985,night*.37).lineBetween(x-28,699,x+28,699);}
   }});
  }
  const available=targets.filter((t,i)=>i===0?ledger.delivery===0:i===1?ledger.delivery===1:!ledger.lanterns.includes(i-2));
  active=available.find(t=>scene.heroes.some(h=>Math.abs(h.x-t.x)<100&&Math.abs(h.body.bottom-700)<65));if(prompt.hidden===!!active)prompt.hidden=!active;const label=active?`${active.name} · Q`:'';if(prompt.textContent!==label)prompt.textContent=label;
  notice.hidden=!!scene.activeSite;
  if(!notice.textContent)notice.textContent=ledger.delivery===2&&ledger.lanterns.length===3?'The crossing is lit. The Commons has bread.':ledger.delivery===1?'Carry provisions to the Commons mason.':'Optional: provisions at the market · three unlit dock lanterns. No time limits.';
  if(persist>5000){persist=0;saveLedger();}
 },destroy(){window.removeEventListener('keydown',key);wash.destroy();lights.destroy();saveLedger();}};
}
