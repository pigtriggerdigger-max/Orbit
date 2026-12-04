import {SHENANIGANS} from './shenanigans.mjs';
import {FERRIS,ferrisPose} from './chaos.mjs';
import {planePose} from './airshow.mjs';
import {OUTLINE,SHORE_SCALE,DECK_FIRST,DECK_N,DECK_UNIT,tileCenter,PROP_DATA,COLORS} from './arena.mjs';

const PREFLIGHT=2850, AFTER=1100, MAX_ROLL=88, FRAME_INTERVAL=60;
const MOMENTS={
 wheelKO:[110,'Flattened by the Ferris wheel'],
 wheelHit:[103,'Runaway wheel collision'],
 wheelCrash:[96,'Ferris wheel pileup'],
 wheelStop:[85,'The wheel finds a new parking spot'],
 airKO:[100,'Air Mail wipeout'],
 rampLand:[76,'Scrap ramp landing'],
 rampJump:[68,'Airborne off the scrap ramp'],
 rampLaunch:[44,'Scrap ramp liftoff'],
 tag:[82,'Knockout'],
 splash:[79,'Kart overboard'],
 toonHit:[58,'Cartoon collision'],
 hit:[41,'Direct hit'],
 beachBallBump:[67,'Beach ball bank shot'],
 beachBallRam:[46,'Sent a beach ball flying'],
 bump:[22,'Big bump'],
};
const eventPriority=event=>event?.type==='rampJump'&&event.gap?[90,event.ownGap?'Jumped their own gap':'Cleared a gap']:MOMENTS[event?.type]??null;
const frameOf=d=>({
 t:d.stamp,
 air:d.air?.[0],
 gone:(d.gone??[]).slice(),
 walls:(d.walls??[]).map(w=>w.slice()),
 ramps:(d.ramps??[]).map(r=>Array.isArray(r)?r.slice():({...r})),
 wheel:Number.isFinite(d.wheel)?d.wheel:null,
 balls:(d.gags?.balls??[]).map(row=>row.slice()),pies:(d.gags?.pies??[]).map(row=>row.slice()),
 shots:(d.shots??[]).map(s=>s.slice()),
 players:(d.players??[]).map(({id,name,x,z,a,slot,out,spawnSeq,y=0})=>({id,name,x,z,a,slot,out,spawnSeq,y}))
});
const ranked=(a,b)=>b.priority-a.priority||a.stamp-b.stamp;
const seek=(frames,t)=>{
 let lo=0,hi=frames.length-1;
 while(lo<hi){const m=(lo+hi+1)>>1;if(frames[m].t<=t)lo=m;else hi=m-1;}
 const a=frames[lo],b=frames[Math.min(frames.length-1,lo+1)];
 return [a,b,Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t||1)))];
};
export function createReplayRecorder(){
 let rolling=[],best=null,pending=[],mode=null,previousStamp=-Infinity;
 function reset(){rolling=[];best=null;pending=[];mode=null;previousStamp=-Infinity;}
 function ingest(d){
  if(!d||!d.status){reset();return null;}
  if(d.status!=='round'){
   if(d.status==='results'&&mode==='round'){
    for(const c of pending.sort(ranked))if(c.frames.length>=2&&(!best||ranked(c,best)<0))best=c;
    pending=[];
   }else if(d.status!=='results')reset();
   mode=d.status;return best;
  }
  if(mode!=='round'||d.stamp<previousStamp){reset();mode='round';}
  if(d.count||!Number.isFinite(d.stamp)||d.stamp<previousStamp)return best;
  const record=d.stamp-previousStamp>=FRAME_INTERVAL||pending.some(c=>c.end<=d.stamp);
  if(record){
   const frame=frameOf(d);
   previousStamp=d.stamp;rolling.push(frame);
   while(rolling.length>MAX_ROLL||rolling[0].t<d.stamp-PREFLIGHT-180)rolling.shift();
   for(const c of pending)if(c.frames.at(-1)?.t<frame.t)c.frames.push(frame);
  }
  for(const c of pending.filter(c=>c.end<=d.stamp))if(c.frames.length>=2&&(!best||ranked(c,best)<0))best=c;
  pending=pending.filter(c=>c.end>d.stamp);
  for(const event of d.events??[]){
   const info=eventPriority(event);
   if(!info||!Number.isFinite(event.x)||!Number.isFinite(event.z))continue;
   if(best&&best.priority>=info[0])continue;
   if(pending.some(c=>c.priority>=info[0]))continue;
   const target=d.players?.find(p=>p.id===event.id)||d.players?.find(p=>p.id===event.by);
   pending.push({priority:info[0],label:info[1],name:target?.name??'',event:{...event},stamp:d.stamp,end:d.stamp+AFTER,frames:rolling.filter(f=>f.t>=d.stamp-PREFLIGHT)});
   pending.sort(ranked);pending.length=Math.min(3,pending.length);
  }
  return best;
 }
 return {ingest,reset,get clip(){return best;}};
}

const STYLE='.crash-replay{margin:9px 0 13px}.crash-replay button{width:100%;text-align:left;border-color:#79566e;background:#493049;color:#fff0c7;box-shadow:none}.crash-replay button:hover{background:#593c53!important}.crash-replay button:focus-visible{outline:2px solid #c16f37}.crash-replay dialog{width:min(640px,calc(100vw - 24px));max-height:calc(100dvh - 26px);overflow:auto;box-sizing:border-box;border:1px solid #e2ad6b;border-radius:12px;background:#22243b;color:#fff0c9;padding:13px;font-family:system-ui,sans-serif;box-shadow:0 8px 35px #110d21aa}.crash-replay dialog::backdrop{background:#151422c9}.crash-replay .replay-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}.crash-replay .replay-head strong{font:900 clamp(16px,4vw,24px)/1.2 system-ui,sans-serif}.crash-replay .replay-head button{width:auto;min-width:44px;padding:5px 10px!important;text-align:center}.crash-replay canvas{display:block;width:100%;aspect-ratio:16/9;background:#29334a;border-radius:6px}.crash-replay .replay-caption{font:700 12px/1.4 system-ui,sans-serif;margin:8px 0 2px;color:#ffe3a9}.crash-replay .replay-footer{display:flex;align-items:center;gap:7px;margin-top:9px}.crash-replay .replay-footer button{width:auto;padding:5px 12px!important}.crash-replay progress{flex:1;min-width:0;accent-color:#f6ca72}';
const mix=(a,b,u)=>a+(b-a)*u;
const color=(slot)=>'#'+(COLORS[slot]??0xf4b966).toString(16).padStart(6,'0');
const outlines=OUTLINE.map(([x,z])=>[x*SHORE_SCALE,z*SHORE_SCALE]);
function drawMap(ctx,clip,ms){
 const w=ctx.canvas.width,h=ctx.canvas.height;
 const [a,b,u]=seek(clip.frames,ms);
 const tx=clip.event.x,tz=clip.event.z;
 const span=Math.min(46,Math.max(22,...clip.frames.flatMap(f=>f.players.filter(p=>p.id===clip.event.id).map(p=>Math.hypot(p.x-tx,p.z-tz)*1.22+8))));
 const scale=Math.min(w,h*1.35)/span;
 const x=p=>w*.5+(p-tx)*scale,z=p=>h*.52+(p-tz)*scale;
 const fill=(c,l,t,ww,hh)=>{ctx.fillStyle=c;ctx.fillRect(l,t,ww,hh);};
 const path=(points,c)=>{
  ctx.beginPath();points.forEach(([p,q],i)=>i?ctx.lineTo(x(p),z(q)):ctx.moveTo(x(p),z(q)));ctx.closePath();ctx.fillStyle=c;ctx.fill();
 };
 fill('#35596a',0,0,w,h);path(outlines,'#a98060');path(OUTLINE,'#515789');
 const gone=new Set(a.gone);
 ctx.save();ctx.beginPath();outlines.forEach(([p,q],i)=>i?ctx.lineTo(x(p),z(q)):ctx.moveTo(x(p),z(q)));ctx.closePath();ctx.clip();
 ctx.strokeStyle='#e8c5984d';ctx.lineWidth=1;
 for(let i=-65;i<=65;i+=5){
  ctx.beginPath();ctx.moveTo(x(i),0);ctx.lineTo(x(i),h);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,z(i));ctx.lineTo(w,z(i));ctx.stroke();
 }
 for(const id of gone)if(id>=DECK_FIRST&&id<DECK_FIRST+DECK_N*DECK_N){
  const [p,q]=tileCenter(id),r=DECK_UNIT*scale;fill('#35596a',x(p)-r/2,z(q)-r/2,r+.4,r+.4);
 }
 ctx.restore();
 const marker=(p,q,d,a,c)=>{ctx.save();ctx.translate(x(p),z(q));ctx.rotate(-(a??0));fill(c,-d[0]*scale/2,-d[1]*scale/2,d[0]*scale,d[1]*scale);ctx.restore();};
 for(const p of PROP_DATA)if(!gone.has(p.id))marker(p.x,p.z,[p.w,p.d],p.a,'#29364e');
 for(const [,p,q,yaw] of a.walls)marker(p,q,[3.4,.75],yaw,'#bb7850');
 for(const row of a.ramps){
  const [p,q,yaw]=Array.isArray(row)?row.slice(1,4):[row.x,row.z,row.a];
  if(Number.isFinite(p)&&Number.isFinite(q))marker(p,q,[2.7,3.4],yaw,'#f4b257');
 }
 const plane=Number.isFinite(a.air)?planePose(a.air+(ms-a.t)):null;
 if(plane&&Math.abs(tx-plane.x)<span&&Math.abs(tz-plane.z)<span){
  ctx.save();ctx.translate(x(plane.x),z(plane.z));ctx.scale(scale,scale);
  ctx.strokeStyle='#2e2635';ctx.fillStyle='#d46953';ctx.lineWidth=.18;
  ctx.beginPath();ctx.moveTo(2.45,0);ctx.lineTo(1.15,-.48);ctx.lineTo(.29,-.50);ctx.lineTo(-.73,-2.05);ctx.lineTo(-1.31,-2.03);ctx.lineTo(-.93,-.48);ctx.lineTo(-1.93,-.71);ctx.lineTo(-2.42,-.39);ctx.lineTo(-2.35,.38);ctx.lineTo(-1.93,.71);ctx.lineTo(-.93,.48);ctx.lineTo(-1.31,2.03);ctx.lineTo(-.73,2.05);ctx.lineTo(.29,.50);ctx.lineTo(1.15,.48);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
 const after=ms-clip.stamp;
 for(const s of a.shots)if(Number.isFinite(s[1])&&Number.isFinite(s[2])){
  ctx.beginPath();ctx.arc(x(s[1]),z(s[2]),Math.max(2,scale*.21),0,Math.PI*2);ctx.fillStyle='#ffe9a8';ctx.fill();
 }
 for(const [,u,v,,du,dv] of a.balls??[]){
  const age=Math.min(.1,Math.max(0,(ms-a.t)/1000));ctx.beginPath();ctx.arc(x(u+du*age),z(v+dv*age),SHENANIGANS.ballRadius*scale,0,Math.PI*2);ctx.fillStyle='#ffd66a';ctx.fill();ctx.strokeStyle='#fffae5';ctx.lineWidth=2;ctx.stroke();
 }
 for(const [,u,v,age] of a.pies??[]){
  const f=Math.min(1,(age+ms-a.t)/SHENANIGANS.fall);ctx.beginPath();ctx.arc(x(u),z(v),SHENANIGANS.pieRadius*scale,0,Math.PI*2);ctx.fillStyle=f<1?'#d95b8145':'#ffeed38f';ctx.fill();ctx.strokeStyle='#ff9c9a';ctx.lineWidth=1.8;ctx.stroke();
 }
 const wheel=Number.isFinite(a.wheel)?ferrisPose(a.wheel+(ms-a.t)):null;
 if(wheel&&Number.isFinite(wheel.x)&&Number.isFinite(wheel.z)&&wheel.phase!=='idle'){
  if(wheel.phase==='warning'){ctx.setLineDash([8,5]);ctx.beginPath();ctx.moveTo(x(wheel.x),z(wheel.z));ctx.lineTo(x(FERRIS.ex),z(FERRIS.ez));ctx.strokeStyle='#e8a267';ctx.lineWidth=4;ctx.stroke();ctx.setLineDash([]);}
  ctx.save();ctx.translate(x(wheel.x),z(wheel.z));ctx.rotate(-wheel.yaw);
  const rad=scale*(wheel.phase==='wreck'?3.3:2.6);
  ctx.strokeStyle='#332741';ctx.lineWidth=9;ctx.strokeRect(-rad,-scale*.85,2*rad,scale*1.7);
  ctx.fillStyle=wheel.phase==='wreck'?'#9d6956':'#f6a96b';ctx.fillRect(-rad,-scale*.85,2*rad,scale*1.7);
  ctx.fillStyle='#f5c87b';for(let i=-2;i<=2;i++)ctx.fillRect(i*rad*.37-2,-scale*.8,4,scale*1.6);ctx.restore();
 }
 const bp=new Map(b.players.map(p=>[p.id,p]));
 const victim=a.players.find(p=>p.id===clip.event.id);
 if(victim)for(let i=0;i<clip.frames.length;i+=2){
  const f=clip.frames[i];if(f.t>ms||f.t<ms-1000)continue;
  const p=f.players.find(p=>p.id===victim.id);if(!p||p.out||p.spawnSeq!==victim.spawnSeq)continue;
  ctx.beginPath();ctx.arc(x(p.x),z(p.z),scale*.22,0,Math.PI*2);ctx.fillStyle='#ffe49b75';ctx.fill();
 }
 for(const p of a.players){
  if(p.out)continue;
  const q=bp.get(p.id);const smooth=q&&!q.out&&q.spawnSeq===p.spawnSeq?u:0;
  const px=mix(p.x,q?.x??p.x,smooth),pz=mix(p.z,q?.z??p.z,smooth),d=(q?.a??p.a)-p.a;
  const aa=p.a+Math.atan2(Math.sin(d),Math.cos(d))*smooth;
  const focused=p.id===clip.event.id,alt=mix(p.y,q?.y??p.y,smooth);
  if(alt>.18){ctx.fillStyle='#20243d88';ctx.beginPath();ctx.ellipse(x(px),z(pz),scale*.92,scale*.58,0,0,2*Math.PI);ctx.fill();}
  ctx.save();ctx.translate(x(px),z(pz)-alt*scale*.18);ctx.rotate(-aa);
  fill('#202339',-scale*.85,-scale*1.18,scale*1.7,scale*2.36);
  fill(color(p.slot),-scale*.62,-scale*.92,scale*1.24,scale*1.84);
  fill('#fff4c4',-scale*.48,scale*.40,scale*.96,scale*.34);
  if(focused){ctx.strokeStyle='#ffdc8b';ctx.lineWidth=3;ctx.strokeRect(-scale*1.1,-scale*1.48,scale*2.2,scale*2.96);}
  ctx.restore();
 }
 if(Math.abs(after)<940){
  const k=Math.max(0,after)/940;
  ctx.globalAlpha=after<0?.55:1-k*.85;
  ctx.beginPath();ctx.arc(x(tx),z(tz),scale*(1.5+k*4.8),0,2*Math.PI);ctx.strokeStyle='#ffd170';ctx.lineWidth=5;ctx.stroke();ctx.globalAlpha=1;
 }
 fill('#252238e5',14,13,100,26);
 ctx.fillStyle='#ffe7a3';ctx.font='800 13px system-ui';ctx.fillText('OVERHEAD',26,31);
}

export function createCrashReplay(results){
 const recorder=createReplayRecorder();
 if(!results)return recorder;
 const doc=results.ownerDocument, win=doc.defaultView;
 const node=(tag,props={})=>Object.assign(doc.createElement(tag),props);
 const section=node('div',{className:'crash-replay',hidden:true});
 const launch=node('button',{type:'button',textContent:'▶ Crash of the Round'});
 const dialog=node('dialog');
 dialog.setAttribute('aria-labelledby','crash-replay-title');
 const head=node('div',{className:'replay-head'});
 const title=node('strong',{id:'crash-replay-title',textContent:'Crash of the Round'});
 const close=node('button',{type:'button',textContent:'Close'});
 head.append(title,close);
 const canvas=node('canvas',{width:640,height:360});
 canvas.setAttribute('aria-label','Animated overhead map of a moment from this round');
 const caption=node('p',{className:'replay-caption'});
 const footer=node('div',{className:'replay-footer'}),again=node('button',{type:'button',textContent:'Replay'}),bar=node('progress',{max:100,value:0});
 bar.setAttribute('aria-label','Replay progress');
 footer.append(again,bar);dialog.append(head,canvas,caption,footer);section.append(launch,dialog);
 results.insertBefore(section,results.querySelector('#rematch')??null);
 if(!doc.getElementById('crash-replay-style')){const css=node('style',{id:'crash-replay-style',textContent:STYLE});doc.head.append(css);}
 let raf=0;const stop=()=>{if(raf)win.cancelAnimationFrame(raf);raf=0;};
 function play(){
  const clip=recorder.clip,ctx=canvas.getContext('2d');
  if(!clip||!ctx)return;
  stop();bar.value=0;
  const start=clip.frames[0].t,end=clip.frames.at(-1).t;
  let origin=null;
  const animate=(now)=>{
   if(!dialog.open)return;
   origin??=now;
   const at=Math.min(end,start+(now-origin)*.87);
   drawMap(ctx,clip,at);bar.value=100*(at-start)/(end-start||1);
   if(at<end)raf=win.requestAnimationFrame(animate);else raf=0;
  };
  raf=win.requestAnimationFrame(animate);
 }
 launch.addEventListener('click',()=>{
  const clip=recorder.clip;if(!clip||dialog.open)return;
  caption.textContent=clip.label+(clip.name?' · '+clip.name:'');
  dialog.showModal();play();
 });
 again.addEventListener('click',play);
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{stop();if(!section.hidden)launch.focus();});
 return {ingest(d){
  const clip=recorder.ingest(d),visible=d?.status==='results'&&!!clip;
  section.hidden=!visible;
  if(!visible&&dialog.open){stop();dialog.close();}
  return clip;
 }};
}
