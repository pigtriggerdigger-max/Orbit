import {freshGags,tickGags,gagsPacket} from './shenanigans.mjs';
import {RAMP,FERRIS,ferrisPose,ferrisLane,rampHeight,rampCanLaunch} from './chaos.mjs';
import {profileName,validCharacter} from './profile.mjs';
import {BLOCKS,PADS,SPAWNS,blocked,angle,kartBlocked,kartBump,PROP_DATA,kartCollider,pointCollider,makeSolid,buildClear,RAILS,hasFloor,tileAt,tileCenter,DECK_FIRST,DECK_N,WRECK_ID,BOAT_FIRST,BOAT_STARTS,boatPose,TOON_ITEMS,PICKUP_POOL,BELL} from './arena.mjs';

import {AIR,AIR_CARGO,AIR_LOOT,airdropAt,crashHits,wreckBlocked} from './airshow.mjs';

const randomBytes=n=>({toString:()=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('')});
const randomInt=n=>Math.floor(Math.random()*n);
const rooms=new Map(),ROUND=90000,GOAL=7,PRIVATE_MIN=4;
const fillerNames=['Rivet','Skids','Wrench'];
const send=(ws,m)=>{if(ws?.readyState===1&&ws.bufferedAmount<100000)ws.send(JSON.stringify(m));};
function room(practice){
 let code;do{code=randomBytes(3).toString('hex').toUpperCase();}while(rooms.has(code));
 const r={code,practice,players:[],host:null,status:'lobby',startAt:0,endAt:0,shots:[],pads:PADS.map(()=>0),events:[],serial:0,rank:[],airTaken:0,airBag:[],airLast:-Infinity,removed:new Set(),damage:new Map(),walls:[],ramps:[],holeOwners:new Map(),wheel:null,gags:null,buildSerial:1000,bell:null};rooms.set(code,r);return r;
}
function player(r,name,ws,choice){
 const slot=Array.from({length:8},(_,i)=>i).find(i=>r.players.every(p=>p.slot!==i));
 const p={id:randomBytes(5).toString('hex'),name,ws,slot,character:validCharacter(choice,slot%3),x:0,z:0,a:0,v:0,vx:0,vz:0,score:0,bells:0,hits:0,hp:2,item:'',lootBag:[],airGear:false,boost:0,drift:0,drifting:false,impactAt:0,shield:0,spin:0,respawn:0,safe:0,input:{},fire:false,build:false,slam:false,slamAt:0,scrap:0,buildAt:0,smashAt:0,last:0};
 spawn(p,0);r.players.push(p);return p;
}
function spawn(p,t){[p.x,p.z,p.a]=SPAWNS[p.slot];p.v=p.vx=p.vz=p.steer=p.yawRate=0;p.spawnSeq=(p.spawnSeq??0)+1;p.item='';p.airGear=false;p.boost=p.shield=p.spin=p.respawn=0;p.safe=t+1300;p.hp=2;p.drift=0;p.drifting=false;p.impactAt=0;p.y=0;p.jump=null;p.ramp=false;p.gagSafe=0;}
function rollCrate(bag){
 if(!bag.length)bag.push(...PICKUP_POOL);
 return bag.splice(randomInt(bag.length),1)[0];
}
function fillCount(r){return r.practice?0:Math.max(0,PRIVATE_MIN-r.players.filter(p=>p.ws).length);}
function fillPrivate(r){
 const needed=fillCount(r);
 for(let i=0;i<needed;i++)player(r,fillerNames[i],null).filler=true;
}
function finish(r){
 r.rank=r.players.map(({id,name,score,bells,hits,ws})=>({id,name,score,bells,hits,bot:!ws}));
 r.status='results';r.shots=[];
 // Temporary bots should not occupy seats between private rounds.
 r.players=r.players.filter(p=>!p.filler);
}
function start(r){
 const t=Date.now();r.status='round';r.startAt=t+2800;r.endAt=r.startAt+ROUND;r.shots=[];r.pads.fill(0);r.events=[];r.airTaken=0;r.airBag=[];r.airLast=-Infinity;r.removed.clear();r.damage.clear();r.walls=[];r.ramps=[];r.holeOwners.clear();r.wheel=null;r.gags=freshGags(randomInt(2));r.simNow=t;r.buildSerial=1000;
 r.bell=null;r.rank=[];
 for(const p of r.players){p.score=p.bells=p.hits=0;p.lootBag=[];p.input={};p.fire=false;p.build=p.slam=false;p.slamAt=0;p.scrap=0;p.buildAt=0;p.smashAt=0;spawn(p,r.startAt);}
}
function remove(ws){
 const r=ws.room,p=ws.p;if(!r||!p)return;
 r.players=r.players.filter(a=>a!==p);ws.room=ws.p=null;
 const members=r.players.filter(a=>a.ws);
 if(!members.length)rooms.delete(r.code);
 else if(r.host===p.id)r.host=members[0].id;
}
const peers=new Map();
self.addEventListener('message',({data:packet})=>{
 const {peer,data,close}=packet;
 if(close){const ws=peers.get(peer);if(ws)remove(ws);peers.delete(peer);return;}
 if(typeof data!=='string'||data.length>768)return;
 let ws=peers.get(peer);
 if(!ws){ws={readyState:1,bufferedAmount:0,next:0,send:data=>postMessage({peer,data})};peers.set(peer,ws);}
 let m;try{m=JSON.parse(data);}catch{return;}
  if(!m||typeof m!=='object')return;
  if(m.type==='input'&&ws.p){
   const now=Date.now();if(now<ws.next)return;ws.next=now+20;
   ws.p.input={up:m.up===true,down:m.down===true,left:m.left===true,right:m.right===true,drift:m.drift===true};
   ws.p.fire ||= m.fire===true;ws.p.build ||= m.build===true;ws.p.ramp ||= m.ramp===true;ws.p.slam ||= m.slam===true;ws.p.last=now;return;
  }
  if(m.type==='profile'&&ws.p){
   const now=Date.now();if(now<(ws.profileAt||0)){send(ws,{type:'profileError',message:'Wait a moment before saving again.'});return;}
   ws.profileAt=now+250;
   const parsed=profileName(m.name);
   if(parsed.error){send(ws,{type:'profileError',message:parsed.error});return;}
   ws.p.name=parsed.name||'Driver '+(ws.p.slot+1);
   send(ws,{type:'profileSaved',name:parsed.name});return;
  }
  const now=Date.now();if(now<(ws.controlAt||0))return;ws.controlAt=now+250;
  if(m.type==='leave'){remove(ws);return;}
  if(m.type==='start'&&ws.room?.host===ws.p?.id&&['lobby','results'].includes(ws.room?.status)){
   fillPrivate(ws.room);start(ws.room);return;
  }
  if(ws.room|| (peer==='local'?!['practice','create'].includes(m.type):m.type!=='join'))return;
  const parsed=profileName(m.name);
  if(parsed.error){send(ws,{type:'error',message:parsed.error});return;}
  const joining=m.type==='join';
  const r=joining?rooms.get((typeof m.code==='string'?m.code.trim().toUpperCase():'')):rooms.size<24?room(m.type==='practice'):null;
  if(!r||r.players.length>=8||joining&&(r.practice||r.status==='round')){send(ws,{type:'error',message:'Room not found, full, or already playing.'});return;}
  const p=player(r,parsed.name||'Driver '+(r.players.length+1),ws,m.character);ws.p=p;ws.room=r;r.host??=p.id;
  if(r.practice){player(r,'Piston',null);player(r,'Sunny',null);}
  send(ws,{type:'joined',id:p.id,code:r.code,practice:r.practice});
  if(r.practice)start(r);
 });
function bot(r,p,t,air){
 const q=r.players.filter(a=>a!==p&&!a.respawn).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 if(!q)return;
 let target=q;
 if(!p.item){const live=PADS.map(([x,z],i)=>({x,z,i})).filter(a=>r.pads[a.i]<=t&&hasFloor(a.x,a.z,r.removed));live.push(...AIR_CARGO.filter((a,i)=>air>=a.land&&!(r.airTaken&(1<<i))&&hasFloor(a.x,a.z,r.removed)));target=live.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||q;}
 const bell=r.bell,ring=bell&&['warning','active'].includes(bell.phase)&&(!bell.contested||p.item||bell.phase==='warning');
 if(ring)target=bell;
 const wanted=Math.atan2(target.x-p.x,target.z-p.z);
 const range=Math.hypot(q.x-p.x,q.z-p.z);
 const route=[0,-.5,.5,-1,1,-1.55,1.55,Math.PI].map(offset=>{
  const a=wanted+offset,turn=Math.abs(angle(a-p.a));
  const open=[2.4,5.3,8].findIndex(n=>!hasFloor(p.x+Math.sin(a)*n,p.z+Math.cos(a)*n,r.removed)||blocked(p.x+Math.sin(a)*n,p.z+Math.cos(a)*n,1.25,r.removed,r.walls)||wreckSolid(r,air,p.x+Math.sin(a)*n,p.z+Math.cos(a)*n,a));
  return {a,cost:Math.abs(offset)*.92+turn*.27+(open===-1?0:[8,4,1.7][open])};
 }).sort((a,b)=>a.cost-b.cost)[0];
 const d=angle(route.a-p.a), aim=angle(Math.atan2(q.x-p.x,q.z-p.z)-p.a);
 const aheadX=p.x+Math.sin(p.a)*3,aheadZ=p.z+Math.cos(p.a)*3;
 const wall=!hasFloor(aheadX,aheadZ,r.removed)||blocked(aheadX,aheadZ,1.12,r.removed,r.walls)||wreckSolid(r,air,aheadX,aheadZ,p.a);
 if(wall&&Math.abs(d)>1.1){if(!(p.reverseUntil>t))p.reverseUntil=t+400;}
 const reverse=p.reverseUntil>t&&wall;
 const bellDistance=ring?Math.hypot(p.x-bell.x,p.z-bell.z):Infinity;
 const holding=bellDistance<2.2,braking=ring&&bellDistance<9&&p.v>Math.max(1,(bellDistance-1.4)*1.65);
 p.input={up:!reverse&&!holding&&!braking,down:reverse||braking,left:!holding&&(reverse?d<-.12:d>.12),right:!holding&&(reverse?d>.12:d<-.12),drift:!holding&&!braking&&!reverse&&!wall&&Math.abs(d)>.5&&Math.abs(d)<1.45};
 const clearShot=[.25,.55,.82].every(f=>!blocked(p.x+(q.x-p.x)*f,p.z+(q.z-p.z)*f,.2,r.removed,r.walls));
 p.fire=p.item==='pulse'?Math.abs(aim)<.16&&range<22&&clearShot:p.item==='shield'?range<12:p.item==='boost'?!wall&&Math.abs(d)<.34:p.item==='glove'?range<7&&Math.abs(aim)<.29&&clearShot:p.item==='piano'?Math.abs(range-14)<2.4&&Math.abs(aim)<.13:p.item==='peel'?range>3&&range<9&&Math.abs(aim)>2.4:!!TOON_ITEMS[p.item]&&range<22&&Math.abs(aim)<.21&&clearShot;
 if(p.item==='boost'&&bellDistance<12)p.fire=false;
}
function hit(r,q,p,t){
 if(q.shield>t){q.shield=0;event(r,'shield',q);return;}
 if(q.safe>t)return;
 q.hp--;p.hits++;q.spin=t+560;q.safe=t+350;event(r,'hit',q);
 if(q.hp===0){q.respawn=t+1350;q.item='';q.airGear=false;p.score++;event(r,'tag',q,p.name);}
}
function event(r,type,p,by){r.events.push({n:++r.serial,type,x:p.x,z:p.z,id:p.id,by});}
const step=1/30;
const propSpecs=new Map();
for(const p of [...PROP_DATA,...RAILS,{id:WRECK_ID,hp:4},{id:FERRIS.wreck,hp:4},...BOAT_STARTS.map((_,i)=>({id:BOAT_FIRST+i,hp:2}))])if(!propSpecs.has(p.id))propSpecs.set(p.id,p);
const supportedProps=new Map();
for(const p of [...PROP_DATA,...RAILS.map(e=>({...e,x:e.x-e.nx*.36,z:e.z-e.nz*.36})),{id:WRECK_ID,x:AIR.stopX,z:AIR.z}]){
 const tile=tileAt(p.x,p.z);if(tile<0)continue;
 if(!supportedProps.has(tile))supportedProps.set(tile,new Set());
 supportedProps.get(tile).add(p.id);
}
const setpieceHit=(r,air,x,z,a)=>!r.removed.has(WRECK_ID)&&wreckBlocked(air,x,z,a)?WRECK_ID:r.wheel?.stopped&&!r.removed.has(FERRIS.wreck)&&ferrisLane(x,z,ferrisPose(FERRIS.roll),5.6,2.45)?FERRIS.wreck:null;
const wreckSolid=(r,air,x,z,a)=>setpieceHit(r,air,x,z,a)!==null;
const propHit=(r,x,z,radius)=>pointCollider(x,z,radius,r.removed,r.ramps.length?[...r.walls,...r.ramps]:r.walls);
function slam(r,p,t,air){
 if(t<p.slamAt)return;
 const dx=Math.sin(p.a),dz=Math.cos(p.a),power=p.boost>t?2:1;
 for(const n of [2.4,3.5,4.7,5.8]){
  const x=p.x+dx*n,z=p.z+dz*n,id=propHit(r,x,z,.34);
  if(id!==null){p.slamAt=t+760;smash(r,id,p,power,x,z);return;}
  const obstacle=setpieceHit(r,air,x,z,p.a);if(obstacle!==null){p.slamAt=t+760;smash(r,obstacle,p,power,x,z);return;}
 }
 for(const n of [4.3,5.8,7.3]){
  const x=p.x+dx*n,z=p.z+dz*n,id=tileAt(x,z);
  if(id<0||id===tileAt(p.x,p.z)||!hasFloor(x,z,r.removed))continue;
  p.slamAt=t+760;
  if(!smash(r,id,p,power,x,z))r.events.push({n:++r.serial,type:'deckCrack',id:p.id,x,z});
  return;
 }
 const here=tileAt(p.x,p.z);
 if(p.v<3&&p.v>-3&&here>=0){p.slamAt=t+760;if(!smash(r,here,p,power,p.x,p.z))r.events.push({n:++r.serial,type:'deckCrack',id:p.id,x:p.x,z:p.z});}
}
function respawnDriver(r,p,t,air){
 const [x,z,a]=SPAWNS[p.slot],clear=(u,v,yaw)=>hasFloor(u,v,r.removed)&&!kartBlocked(u,v,yaw,r.removed,r.walls)&&!wreckSolid(r,air,u,v,yaw)&&!r.players.some(q=>q!==p&&!q.respawn&&Math.hypot(u-q.x,v-q.z)<3.2);
 if(clear(x,z,a)){spawn(p,t);return true;}
 let best=Infinity,pos=null;
 for(let i=0;i<DECK_N*DECK_N;i++){
  const [u,v]=tileCenter(DECK_FIRST+i),d=(u-x)**2+(v-z)**2;
  if(d<best&&clear(u,v,a)){best=d;pos=[u,v];}
 }
 if(pos){spawn(p,t);[p.x,p.z]=pos;return true;}
 return false;
}
function smash(r,id,driver,power,x,z){
 if(id<0||id===null||r.removed.has(id))return false;
 const wall=r.walls.find(w=>w.id===id)??r.ramps.find(w=>w.id===id),deck=id>=DECK_FIRST&&id<DECK_FIRST+DECK_N*DECK_N,base=deck?{hp:2}:propSpecs.get(id);
 if(!wall&&!base)return false;
 const health=(r.damage.get(id)??(wall?2:base.hp))-power;
 if(health>0){r.damage.set(id,health);return false;}
 r.damage.delete(id);
 if(wall){r.walls=r.walls.filter(w=>w!==wall);r.ramps=r.ramps.filter(w=>w!==wall);}
 else{
  r.removed.add(id);driver.scrap=Math.min(8,(driver.scrap||0)+(base.hp>=3?2:1));
  if(deck){
   if(driver.id)r.holeOwners.set(id,driver.id);
   for(const supported of supportedProps.get(id)??[]){r.removed.add(supported);r.damage.delete(supported);}
   r.walls=r.walls.filter(w=>tileAt(w.x,w.z)!==id);
   r.ramps=r.ramps.filter(w=>hasFloor(w.x,w.z,r.removed)&&[-1.3,1.3].every(n=>hasFloor(w.x+Math.sin(w.a)*n,w.z+Math.cos(w.a)*n,r.removed)));
  }
 }
 if(!r.wheel&&r.removed.has(FERRIS.id))r.wheel={go:(r.simNow??Date.now())+FERRIS.warn,owner:driver.id,next:0,stopped:false};
 r.events.push({n:++r.serial,type:'demolish',id:driver.id,prop:id,x,z,wall:!!wall,deck,rail:id>=2000&&id<WRECK_ID,wreck:id===WRECK_ID,boat:id>=BOAT_FIRST&&id<BOAT_FIRST+BOAT_STARTS.length});
 return true;
}
function tryBuild(r,p,t,ramp=false){
 if(t<p.buildAt)return false;
 p.buildAt=t+460;
 function denied(why){r.events.push({n:++r.serial,type:'buildDenied',id:p.id,x:p.x,z:p.z,why});return false;}
 const cost=ramp?RAMP.cost:1,structures=[...r.walls,...r.ramps];
 if((p.scrap??0)<cost)return denied(ramp?'RAMPS COST 2 SCRAP':'SMASH PROPS TO EARN SCRAP');
 if(structures.length>=20||structures.filter(w=>w.owner===p.id).length>=3)return denied('BUILD LIMIT REACHED');
 const a=Math.round(angle(p.a)/(Math.PI/8))*Math.PI/8;
 const x=Math.round((p.x+Math.sin(a)*4.65)*2)/2,z=Math.round((p.z+Math.cos(a)*4.65)*2)/2;
 if(!buildClear(x,z,a,r.removed,structures,r.players)||Math.hypot(x-AIR.stopX,z-AIR.z)<5.1||
       AIR_CARGO.some(c=>Math.hypot(c.x-x,c.z-z)<2.8))return denied('NEED OPEN SPACE TO BUILD');
 if(ramp&&[-1.42,1.42].some(d=>[-1.45,0,1.45].some(w=>{const u=x+Math.sin(a)*d+Math.cos(a)*w,v=z+Math.cos(a)*d-Math.sin(a)*w;return !hasFloor(u,v,r.removed)||pointCollider(u,v,.18,r.removed,structures)!==null;})))return denied('NEED A SOLID LEVEL SPOT FOR THE RAMP');
 const wall=makeSolid({id:++r.buildSerial,x,z,a,...(ramp?{w:RAMP.width,d:RAMP.length}:{})});
 Object.assign(wall,{a,owner:p.id,slot:p.slot});
 (ramp?r.ramps:r.walls).push(wall);p.scrap-=cost;event(r,ramp?'rampBuilt':'built',p);return true;
}

function driveRamp(r,p,t){
 if(p.jump){
  p.jump.elapsed+=step*1000; const f=Math.min(1,p.jump.elapsed/RAMP.airMs),tile=tileAt(p.x,p.z);
  if(!hasFloor(p.x,p.z,r.removed)){p.jump.gap=true;if(r.holeOwners.get(tile)===p.id)p.jump.ownGap=true;}
  p.y=.62*(1-f)+3.25*Math.sin(Math.PI*f);
  if(f>=1){
   if(hasFloor(p.x,p.z,r.removed)){r.events.push({n:++r.serial,type:'rampJump',id:p.id,x:p.x,z:p.z,gap:p.jump.gap,ownGap:p.jump.ownGap});}
   p.jump=null;p.y=0;p.jumpRest=t+600;
  }
  return;
 }
 p.y=0;
 for(const ramp of r.ramps){
  p.y=Math.max(p.y,rampHeight(ramp,p.x,p.z));
  if(t>=(p.jumpRest??0)&&rampCanLaunch(ramp,p)){p.jump={elapsed:0,gap:false,ownGap:false};p.v=Math.max(p.v,RAMP.launchSpeed);p.y=.62;event(r,'rampLaunch',p);break;}
 }
}
function tickWheel(r,t){
 const w=r.wheel;if(!w||w.stopped||t<w.go)return;
 const pose=ferrisPose(t-w.go),owner=r.players.find(p=>p.id===w.owner)??{id:null,scrap:0};
 if(!w.rolled){w.rolled=true;r.events.push({n:++r.serial,type:'wheelRoll',id:owner.id,x:pose.x,z:pose.z});}
 for(const p of r.players){
  if(p.respawn||p.safe>t||p.y>2.5||!ferrisLane(p.x,p.z,pose))continue;
  if(p.shield>t){p.shield=0;p.safe=t+700;p.spin=t+410;event(r,'wheelHit',p);continue;}
  p.hp=0;p.item='';p.airGear=p.build=p.ramp=false;p.v=p.vx=p.vz=0;p.jump=null;p.y=0;p.respawn=t+1600;
  if(owner.id&&owner!==p)owner.score+=1;event(r,'wheelKO',p,owner.name);
 }
 if(t>=w.next){
  w.next=t+155;
  for(const p of PROP_DATA)if(p.id!==FERRIS.id&&ferrisLane(p.x,p.z,pose,5.1,3.4))smash(r,p.id,owner,5,p.x,p.z);
  for(const p of [...r.walls,...r.ramps])if(ferrisLane(p.x,p.z,pose,4.6,2.85))smash(r,p.id,owner,3,p.x,p.z);
  if(pose.t>.16&&pose.t<.75){
   const tile=tileAt(pose.x,pose.z);if(tile>=0&&hasFloor(pose.x,pose.z,r.removed))smash(r,tile,owner,2,pose.x,pose.z);
  }
 }
 if(pose.phase==='wreck'){w.stopped=true;r.events.push({n:++r.serial,type:'wheelStop',id:owner.id,x:pose.x,z:pose.z});}
}
function toss(r,p,kind,t){
 const a=p.a,dx=Math.sin(a),dz=Math.cos(a);
 const x=p.x+dx*1.6,z=p.z+dz*1.6;
 const life={rocket:1550,spike:2500,piano:950,glove:300,peel:9600,pie:850}[kind];
 const v={rocket:32,spike:17,piano:0,glove:21,peel:0,pie:24}[kind];
 const shot={id:++r.serial,owner:p.id,kind,x,z,vx:dx*v,vz:dz*v,a,born:t,expires:t+life,life,propDamage:kind==='spike'||kind==='piano'?2:1,bounces:2,ox:x,oz:z,y:.7};
 if(kind==='piano'){shot.tx=p.x+dx*14;shot.tz=p.z+dz*14;shot.y=1.2;}
 if(kind==='peel'){
  shot.x=p.x-dx*2.5;shot.z=p.z-dz*2.5;shot.y=.16;
  if(!hasFloor(shot.x,shot.z,r.removed)||pointCollider(shot.x,shot.z,.45,r.removed,r.walls)!==null)return false;
  const oldest=r.shots.find(s=>s.kind==='peel'&&s.owner===p.id);if(oldest)r.shots=r.shots.filter(s=>s!==oldest);
 }
 r.shots.push(shot);event(r,'toonCast',p,kind);return true;
}
function thud(r,s,p){
 r.events.push({n:++r.serial,type:'toonImpact',x:s.x,z:s.z,id:p.id,kind:s.kind});
}
function toonPiano(r,s,p,t,air){
 const f=Math.min(1,(t-s.born)/s.life);
 s.x=s.ox+(s.tx-s.ox)*f;s.z=s.oz+(s.tz-s.oz)*f;s.y=.65+(1-f)*.65+Math.sin(Math.PI*f)*5;
 if(f<1)return true;
 let id=propHit(r,s.x,s.z,.84);
 if(id===null)id=setpieceHit(r,air,s.x,s.z,0);
 // Driver damage first; a clean landing can also punch through the floor.
 let caught=false;
 for(const q of r.players)if(q!==p&&!q.respawn&&(q.safe<=t||q.shield>t)&&Math.hypot(q.x-s.x,q.z-s.z)<2.85){hit(r,q,p,t);caught=true;}
 if(id!==null&&hasFloor(s.x,s.z))smash(r,id,p,2,s.x,s.z);
 else if(!caught&&hasFloor(s.x,s.z,r.removed))smash(r,tileAt(s.x,s.z),p,2,s.x,s.z);
 thud(r,s,p);return false;
}
function ballRebound(r,s,oldX,oldZ){
 if(s.bounces<=0)return false;
 const xHit=pointCollider(s.x,oldZ,.42,r.removed,r.walls)!==null;
 const zHit=pointCollider(oldX,s.z,.42,r.removed,r.walls)!==null;
 if(xHit||!zHit)s.vx*=-1;
 if(zHit||!xHit)s.vz*=-1;
 s.x=oldX;s.z=oldZ;s.a=Math.atan2(s.vx,s.vz);s.bounces--;return true;
}
function bellSiteClear(r,x,z,air){
 // Built cover is a tactic, not a reason to teleport the objective away.
 if(blocked(x,z,BELL.radius,r.removed)||wreckBlocked(air,x,z,0)&&!r.removed.has(WRECK_ID))return false;
 for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++){
  if(Math.hypot(dx,dz)<=BELL.radius+1&&!hasFloor(x+dx,z+dz,r.removed))return false;
 }
 return Math.hypot(x-AIR.stopX,z-AIR.z)>BELL.radius+4;
}
function placeBell(r,b,air){
 const [sx,sz,name]=BELL.sites[b.wave];
 const candidates=[[sx,sz]];
 for(let id=DECK_FIRST;id<DECK_FIRST+DECK_N*DECK_N;id++)candidates.push(tileCenter(id));
 candidates.sort((a,c)=>(a[0]-sx)**2+(a[1]-sz)**2-((c[0]-sx)**2+(c[1]-sz)**2));
 const pos=candidates.find(([x,z])=>bellSiteClear(r,x,z,air));
 if(!pos)return false;
 [b.x,b.z]=pos;b.name=name;b.claimant=null;b.progress=0;b.contested=false;b.terrain=r.removed.size;return true;
}
function prepareBell(r,t,air){
 const elapsed=t-r.startAt;
 const wave=BELL.times.findIndex(start=>elapsed>=start-BELL.warning&&elapsed<start+BELL.duration);
 if(wave<0){r.bell=null;return;}
 if(!r.bell||r.bell.wave!==wave){
  const b={wave,phase:'warning',claimant:null,progress:0,contested:false,winner:null};
  r.bell=b;
  if(!placeBell(r,b,air)){b.phase='unavailable';return;}
  r.events.push({n:++r.serial,type:'bellWarning',x:b.x,z:b.z});
 }
 const b=r.bell;
 if(['claimed','unavailable'].includes(b.phase))return;
 if(b.terrain!==r.removed.size&&!bellSiteClear(r,b.x,b.z,air)){
  if(!placeBell(r,b,air)){b.phase='unavailable';return;}
  r.events.push({n:++r.serial,type:'bellMoved',x:b.x,z:b.z});
 }
 b.terrain=r.removed.size;
 const phase=elapsed>=BELL.times[wave]?'active':'warning';
 if(phase!==b.phase){b.phase=phase;r.events.push({n:++r.serial,type:'bellOpen',x:b.x,z:b.z});}
}
function captureBell(r,t,air){
 const b=r.bell;if(b?.phase!=='active')return;
 // Destruction and item hits resolve before capture, including a last-tick denial.
 if(b.terrain!==r.removed.size){prepareBell(r,t,air);return;}
 const inside=r.players.filter(p=>!p.respawn&&!p.jump&&Math.hypot(p.x-b.x,p.z-b.z)<=BELL.radius);
 b.contested=inside.length>1;
 const p=inside.length===1&&inside[0].spin<=t?inside[0]:null;
 if(!p){b.claimant=null;b.progress=0;return;}
 if(b.claimant!==p.id){b.claimant=p.id;b.progress=0;}
 b.progress=Math.min(BELL.hold,b.progress+step);
 if(b.progress+1e-6<BELL.hold)return;
 b.phase='claimed';b.winner=p.id;p.score++;p.bells++;p.scrap=Math.min(8,p.scrap+2);p.boost=Math.max(p.boost,t+1100);
 r.events.push({n:++r.serial,type:'bellScore',id:p.id,by:p.name,x:b.x,z:b.z});
}
function bellPacket(r,t){
 if(r.status!=='round'||t<r.startAt)return null;
 const b=r.bell;
 if(!b){const next=BELL.times.find(n=>n>t-r.startAt);return next===undefined?null:{phase:'waiting',ms:Math.max(0,r.startAt+next-t)};}
 const {terrain,...publicBell}=b;
 return {...publicBell,progress:Math.round(b.progress/BELL.hold*100),ms:Math.max(0,r.startAt+BELL.times[b.wave]+(b.phase==='warning'?0:BELL.duration)-t)};
}
function tick(r,t){
 if(r.status!=='round'||t<r.startAt)return;
 if(t>=r.endAt||r.players.some(p=>p.score>=GOAL)){finish(r);return;}
 r.simNow=t;tickWheel(r,t);
 const air=t-r.startAt-AIR.start;
 prepareBell(r,t,air);
 const solid=(x,z,a)=>kartBlocked(x,z,a,r.removed,r.walls)||wreckSolid(r,air,x,z,a);
 for(const p of r.players){
  if(p.respawn){p.build=p.slam=p.ramp=false;if(t<p.respawn)continue;if(!respawnDriver(r,p,t,air)){p.respawn=t+500;continue;}}
  if(!p.ws)bot(r,p,t,air);
  const i=p.ws&&t-p.last>500?{}:p.input,s=p.spin>t;
  const trim=(i.left?1:0)-(i.right?1:0),throttle=(i.up?1:0)-(i.down?1:0);
  const beforeTurn=p.a, previousSpeed=p.v;
  const sliding=!s&&i.drift&&throttle>=0&&p.v>6.8&&trim!==0;
  if(sliding)p.drift=Math.min(1,p.drift+step*1.03);
  else if(p.drifting){if(!i.drift&&!s&&p.drift>=.58){p.boost=Math.max(p.boost,t+(p.drift>.9?800:510));p.v=Math.max(p.v,18.5);event(r,'drift',p);}p.drift=0;}
  p.drifting=sliding;
  // Quick turn-in, quicker centering, and less sensitivity near top speed.
  p.steer+=((s?0:trim)-p.steer)*(1-Math.exp(-step*(trim&&!s?18:28)));
  if(s){p.a+=step*6;p.v*=.9;}
  else{
   const opposed=throttle*p.v<0,speed=Math.abs(p.v);
   if(opposed)p.v=Math.sign(p.v)*Math.max(0,speed-38*step);
   else if(throttle>0)p.v+= (34-8*Math.min(1,speed/11))*step;
   else if(throttle<0)p.v-=27*step;
   else p.v*=.935;
   const cap=p.boost>t?26:17;
   // Don't snap straight from boosted speed to the normal limit.
   if(p.v>cap)p.v=Math.min(26,Math.max(cap,previousSpeed-19*step));
   p.v=Math.max(-9,p.v);
   const fast=Math.max(0,Math.min(1,(Math.abs(p.v)-6)/16));
   p.a+=p.steer*step*(sliding?3.6-.30*fast:2.68-.78*fast)*Math.min(1,Math.abs(p.v)/2.7)*Math.sign(p.v);
  }
  if(solid(p.x,p.z,p.a))p.a=beforeTurn;
  p.yawRate=angle(p.a-beforeTurn)/step;
  const grip=sliding?.14:throttle*previousSpeed<0?.62:.40;
  p.vx+=(Math.sin(p.a)*p.v-p.vx)*grip;p.vz+=(Math.cos(p.a)*p.v-p.vz)*grip;
  if(p.jump){const v=Math.max(RAMP.launchSpeed,p.v);p.vx=Math.sin(p.a)*v;p.vz=Math.cos(p.a)*v;}
  const x=p.x+p.vx*step,z=p.z+p.vz*step;
  const driveAxis=(x,z)=>{
   const id=kartCollider(x,z,p.a,r.removed,r.walls)??setpieceHit(r,air,x,z,p.a);
   if(id!==null&&id>=0&&t>=(p.smashAt||0)&&Math.abs(previousSpeed)>=9){
    p.smashAt=t+320;
    smash(r,id,p,p.boost>t||Math.abs(previousSpeed)>=19?2:1,x,z);
   }
   return !solid(x,z,p.a);
  };
  if(driveAxis(x,p.z))p.x=x;else{p.vx=0;p.v*=.65;}
  if(driveAxis(p.x,z))p.z=z;else{p.vz=0;p.v*=.65;}
  driveRamp(r,p,t);
  if(p.slam&&!s&&!p.jump)slam(r,p,t,air);p.slam=false;
  if(!p.jump&&!hasFloor(p.x,p.z,r.removed)){
   p.hp=0;p.item='';p.airGear=p.build=false;p.shield=p.boost=0;p.v=p.vx=p.vz=0;p.respawn=t+1450;event(r,'splash',p);continue;
  }
  if((p.build||p.ramp)&&!s&&!p.jump)tryBuild(r,p,t,p.ramp);p.build=p.ramp=false;
  if(Math.abs(previousSpeed)>7&&Math.abs(p.v)<Math.abs(previousSpeed)*.73&&t>=p.impactAt){p.impactAt=t+330;event(r,'bump',p);}
  if(p.fire&&!s){
   const gear=p.airGear?AIR_LOOT[p.item]:null;
   if(p.item==='pulse'){r.shots.push({id:++r.serial,owner:p.id,x:p.x+Math.sin(p.a)*1.55,z:p.z+Math.cos(p.a)*1.55,vx:Math.sin(p.a)*36,vz:Math.cos(p.a)*36,propDamage:gear?.propDamage??1,expires:t+1500});event(r,'fire',p);}
   if(p.item==='boost'){p.boost=t+(gear?.duration??1500);p.v=Math.max(19,p.v);event(r,'boost',p);}
   if(p.item==='shield'){p.shield=t+5500;event(r,'bubble',p);}
   if(!TOON_ITEMS[p.item]||toss(r,p,p.item,t)){p.item='';p.airGear=false;}
  }
  p.fire=false;
  if(crashHits(air,r.airLast,p.x,p.z)||(r.airLast<AIR.stop&&wreckSolid(r,air,p.x,p.z,p.a))){
   p.hp=0;p.item='';p.airGear=false;p.build=false;p.shield=0;p.boost=0;p.v=p.vx=p.vz=0;p.respawn=t+1750;event(r,'airKO',p);
   continue;
  }
  if(!p.item){
   const idx=airdropAt(air,r.airTaken,p.x,p.z);
   if(idx>=0&&hasFloor(AIR_CARGO[idx].x,AIR_CARGO[idx].z,r.removed)){
    const item=rollCrate(r.airBag),loot=AIR_LOOT[item],oldScrap=p.scrap,oldHp=p.hp;
    r.airTaken|=1<<idx;p.item=item;p.airGear=!!loot;
    p.scrap=Math.min(8,p.scrap+(loot?.scrap??1));p.hp=Math.min(2,p.hp+(loot?.repair??0));
    r.events.push({n:++r.serial,type:'airPickup',id:p.id,x:AIR_CARGO[idx].x,z:AIR_CARGO[idx].z,item,scrap:p.scrap-oldScrap,repair:p.hp-oldHp});
   }
  }
  if(!p.item)for(let i=0;i<PADS.length;i++){
   const [x,z]=PADS[i];if(r.pads[i]<=t&&hasFloor(x,z,r.removed)&&Math.hypot(p.x-x,p.z-z)<1.7){
    p.item=rollCrate(p.lootBag);p.airGear=false;r.pads[i]=t+4500;event(r,'pickup',p,p.item);break;
   }
  }
 }
 tickGags(r,t,{
  collider:(x,z,radius)=>propHit(r,x,z,radius)??setpieceHit(r,air,x,z,0),
  smash:(id,by,x,z)=>{const driver=r.players.find(p=>p.id===by);if(driver)smash(r,id,driver,1,x,z);},
  event:(type,fields)=>r.events.push({n:++r.serial,type,...fields})
 });
 r.airLast=air;
 for(const p of r.players)for(const q of r.players){
  if(q.slot<=p.slot||q.respawn||p.respawn||Math.abs((q.y||0)-(p.y||0))>1.25)continue;
  if(Math.abs(p.x-q.x)>4||Math.abs(p.z-q.z)>4)continue;
  const bump=kartBump(p,q);if(!bump)continue;
  const [dx,dz]=bump;
  const free=(k,s)=>!solid(k.x+dx*s,k.z+dz*s,k.a);
  const move=(k,s)=>{k.x+=dx*s;k.z+=dz*s;};
  if(free(p,-.5)&&free(q,.5)){move(p,-.5);move(q,.5);}
  else if(free(p,-1))move(p,-1);
  else if(free(q,1))move(q,1);
  if(Math.abs(p.v)+Math.abs(q.v)>13&&t>=p.impactAt&&t>=q.impactAt){p.impactAt=q.impactAt=t+340;event(r,'bump',p);event(r,'bump',q);}
  p.v*=.88;q.v*=.88;
 }
 r.shots=r.shots.filter(s=>{
  const p=r.players.find(p=>p.id===s.owner);if(!p)return false;
  if(s.kind==='piano')return toonPiano(r,s,p,t,air);
  if(s.expires<t)return false;
  const oldX=s.x,oldZ=s.z;
  if(s.kind==='rocket'){
   const elapsed=(t-s.born)/1000,side=Math.sin(elapsed*15)*.87;
   s.x=s.ox+s.vx*elapsed+Math.cos(s.a)*side;s.z=s.oz+s.vz*elapsed-Math.sin(s.a)*side;s.y=.83+Math.sin(elapsed*12)*.16;
  }else{s.x+=s.vx*step;s.z+=s.vz*step;}
  if((s.kind==='spike'||s.kind==='peel')&&!hasFloor(s.x,s.z,r.removed)&&hasFloor(s.x,s.z))return false;
  if(!hasFloor(s.x,s.z)&&!r.removed.has(tileAt(s.x,s.z))){
   const elapsed=(t-r.startAt)/1000;
   for(let i=0;i<BOAT_STARTS.length;i++){
    const id=BOAT_FIRST+i;if(r.removed.has(id))continue;
    const b=boatPose(i,elapsed);
    if(Math.hypot(s.x-b.x,s.z-b.z)>3.1)continue;
    const driver=r.players.find(p=>p.id===s.owner);if(driver)smash(r,id,driver,s.propDamage??1,b.x,b.z);return false;
   }
  }
  if(air>=AIR.stop&&!r.removed.has(WRECK_ID)&&Math.abs(s.x-AIR.stopX)<AIR.halfX&&Math.abs(s.z-AIR.z)<AIR.halfZ){smash(r,WRECK_ID,p,s.propDamage??1,s.x,s.z);if(s.kind)thud(r,s,p);return false;}
  const radius=s.kind==='spike'?.42:s.kind==='glove'?.35:.15;
  const object=propHit(r,s.x,s.z,radius)??setpieceHit(r,air,s.x,s.z,0);
  if(object!==null&&s.kind!=='peel'){
   if(object>=0)smash(r,object,p,s.propDamage??1,s.x,s.z);
   if(s.kind)thud(r,s,p);
   if(s.kind==='spike'&&!r.removed.has(object))return ballRebound(r,s,oldX,oldZ);
   return s.kind==='spike';
  }
  if(s.kind==='spike'&&!hasFloor(s.x,s.z,r.removed))return false;
  const q=r.players.find(q=>q.id!==s.owner&&!q.respawn&&(q.safe<=t||q.shield>t)&&Math.hypot(q.x-s.x,q.z-s.z)<(s.kind==='spike'||s.kind==='glove'?1.6:1.22));
  if(q){
   if(s.kind==='peel'){if(q.shield>t){q.shield=0;event(r,'shield',q);}else{q.spin=t+900;q.v*=.48;event(r,'toonHit',q,'peel');}}
   else{const shielded=q.shield>t;hit(r,q,p,t);if(s.kind&&!shielded)event(r,'toonHit',q,s.kind);}
   if(s.kind)thud(r,s,p);return false;
  }
  return true;
 });
 captureBell(r,t,air);
}
let frame=0;
setInterval(()=>{const t=Date.now();frame++;for(const r of rooms.values()){
 tick(r,t);
 if(frame%2!==0)continue;
 const packet={type:'state',stamp:t,host:r.host,status:r.status,fill:r.status!=='round'?fillCount(r):0,rank:r.status==='results'?r.rank:null,gags:gagsPacket(r,t),wheel:r.wheel&&!r.removed.has(FERRIS.wreck)?t-r.wheel.go:null,ramps:r.ramps.map(w=>[w.id,w.x,w.z,w.a,w.slot]),bell:bellPacket(r,t),ms:r.status==='round'?Math.max(0,r.endAt-t):0,count:r.status==='round'?Math.max(0,r.startAt-t):0,air:r.status==='round'&&r.airLast>=0?[r.airLast,r.airTaken]:null,gone:[...r.removed],cracked:[...r.damage.keys()].filter(id=>id>=DECK_FIRST),walls:r.walls.map(w=>[w.id,w.x,w.z,w.a,w.slot]),pads:r.pads.map((n,i)=>n<=t&&hasFloor(...PADS[i],r.removed)),events:r.events.splice(0),shots:r.shots.map(s=>s.kind?[s.id,s.x,s.z,s.kind,s.y,s.a,Math.round(t-s.born),s.tx,s.tz]:[s.id,s.x,s.z]),players:r.players.map(p=>({id:p.id,name:p.name,slot:p.slot,bot:!p.ws,character:p.character,x:p.x,z:p.z,y:p.y??0,a:angle(p.a),v:p.v,vx:p.vx,vz:p.vz,steer:p.steer,yawRate:p.yawRate,spawnSeq:p.spawnSeq,drift:Math.round(p.drift*100),sliding:p.drifting,boost:p.boost>t,item:p.item,airGear:p.airGear,scrap:p.scrap,hp:p.hp,score:p.score,bells:p.bells,hits:p.hits,out:!!p.respawn,shield:p.shield>t}))};
 for(const p of r.players)send(p.ws,packet);
}},1000/30);

postMessage({ready:true});
