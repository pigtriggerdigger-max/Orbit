export const LIMIT=38;
// Clockwise on the map canvas (x right, z down): long lighthouse straight,
// angled arcade turn, oblique midway apron and a narrower marina corner.
export const OUTLINE=[[-37,-28],[-25,-38],[19,-38],[36,-30],[38,-15],[38,10],[31,30],[17,37],[-16,37],[-35,30],[-38,12]];
export const BOUNDS=OUTLINE.map(([x,z],i)=>{
 const [u,v]=OUTLINE[(i+1)%OUTLINE.length],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
 const nx=dz/len,nz=-dx/len;
 return {x,z,u,v,nx,nz,limit:nx*x+nz*z,len};
});
// The pier is one contiguous driveable deck. OUTLINE now only marks the
// inner battle plaza; SHORE_BOUNDS follows the visible outer seawall.
export const SHORE_SCALE=1.70;
export const SHORE_BOUNDS=BOUNDS.map(e=>({...e,x:e.x*SHORE_SCALE,z:e.z*SHORE_SCALE,u:e.u*SHORE_SCALE,v:e.v*SHORE_SCALE,len:e.len*SHORE_SCALE,limit:e.limit*SHORE_SCALE}));
export const DECK_N=26,DECK_UNIT=5,DECK_MIN=-65,DECK_FIRST=3000,WRECK_ID=2500;
export const RAILS=SHORE_BOUNDS.flatMap((e,j)=>{
 const count=Math.ceil(e.len/4.5),yaw=-Math.atan2(e.v-e.z,e.u-e.x);
 return Array.from({length:count},(_,i)=>{
  const t=(i+.5)/count;
  return {id:2000+j*32+i,j,i,x:e.x+(e.u-e.x)*t,z:e.z+(e.v-e.z)*t,w:e.len/count,yaw,hp:2,nx:e.nx,nz:e.nz};
 });
});
const EDGE_RAILS=SHORE_BOUNDS.map((_,j)=>RAILS.filter(e=>e.j===j));
export function tileAt(x,z){
 const u=Math.floor((x-DECK_MIN)/DECK_UNIT),v=Math.floor((z-DECK_MIN)/DECK_UNIT);
 return u>=0&&u<DECK_N&&v>=0&&v<DECK_N?DECK_FIRST+v*DECK_N+u:-1;
}
export function tileCenter(id){
 const i=id-DECK_FIRST;
 return [DECK_MIN+(i%DECK_N+.5)*DECK_UNIT,DECK_MIN+(Math.floor(i/DECK_N)+.5)*DECK_UNIT];
}
export function hasFloor(x,z,removed=null){
 return !pastShore(x,z,()=>0)&&!removed?.has(tileAt(x,z));
}
export function railCollider(x,z,margins,removed=null){
 for(let j=0;j<SHORE_BOUNDS.length;j++){
  const e=SHORE_BOUNDS[j];
  if(x*e.nx+z*e.nz+margins(e)<=e.limit+1e-8)continue;
  const rails=EDGE_RAILS[j],t=((x-e.x)*(e.u-e.x)+(z-e.z)*(e.v-e.z))/(e.len*e.len);
  const k=Math.min(rails.length-1,Math.max(0,Math.floor(t*rails.length))),id=rails[k].id;
  if(!removed?.has(id))return id;
 }
 return null;
}
export const BOAT_STARTS=[[-70,-61],[64,-74],[76,34],[-78,46]];
export const BOAT_FIRST=2600;
export function boatPose(i,t){
 const [x,z]=BOAT_STARTS[i],a=Math.atan2(z,x)+t*(i%2?.012:.017),r=88+i*1.75;
 return {x:Math.cos(a)*r,z:Math.sin(a)*(r-3),yaw:Math.atan2(-Math.sin(a)*r,Math.cos(a)*(r-3))};
}
export const DISTRICTS=[
 {name:'Lighthouse Loop',point:[-21,-51],color:'#f3c78b'},
 {name:'Arcade Alley',point:[54,5],color:'#eb9678'},
 {name:'Midway Run',point:[-6,52],color:'#f4d77d'},
 {name:'Marina Slalom',point:[-51,-4],color:'#9fd4c1'}
];
export const SLALOM=[[-52,-13,3.6,1.65,.30],[-57,-4,3.6,1.65,-.32],[-50,3,3.6,1.65,.32]];
export const SHORE_PADS=[[-21,-50],[6,-53],[22,-54],[54,-19],[53,5],[54,24],[-16,54],[9,55],[-53,13],[-48,-8]];
export const LANDMARKS=[
 [-27,-46,6.8,4.8,0],[8,-47,6.8,4.8,0],[46,-9,6.8,4.8,-Math.PI/2],[-45,17,6.8,4.8,Math.PI/2],
 [7,47,6.8,4.8,Math.PI],[-23,46,6.8,4.8,Math.PI],
 [48,17,17.6,6.0,-Math.PI/2],[-48,-21,13.4,6.0,Math.PI/2],[26,-48,13.4,6.0,0],
 [-10,-56,5.8,5.8,0],[15,56,1.2,4.1,0],[25,56,1.2,4.1,0],
 [-11,42.5,.85,.85,0],[3,42.5,.85,.85,0],
 [-17.8,-44,.48,.48,0],[-2.2,-44,.48,.48,0],[17.8,44,.48,.48,0],[2.2,44,.48,.48,0],
 [-44,-20.8,.48,.48,0],[-44,-5.2,.48,.48,0],[44,5.2,.48,.48,0],[44,20.8,.48,.48,0],
 ...[[-46,-34],[-46,-9],[-45,-24],[45,28],[42,40],[24,45],[-25,43],[40,-35],[-31,45]].map(([x,z])=>[x,z,.65,.65,0]),
 ...[[-49,8],[49,-25],[-23,49],[30,-51]].map(([x,z])=>[x,z+.54,3.0,2.13,0]),
 ...[-30,-10,10,30].flatMap(z=>[[-40,z,.38,.38,0],[40,z,.38,.38,0]]),
 ...SLALOM
];
export const BLOCKS=[[-16,-12,15,3],[16,12,15,3],[-22,12,4,14],[22,-12,4,14],[0,0,5,10],[-1,-25,12,2],[1,25,12,2]];
export const PADS=[[-29,-25],[29,25],[29,-26],[-29,26],[-11,0],[11,0],[0,-15],[0,15],[-25,0],[25,0],...SHORE_PADS];
export const SPAWNS=[[-12,19,Math.PI],[12,-19,0],[-28,-19,0],[28,19,Math.PI],[-15,-31,Math.PI/2],[15,31,-Math.PI/2],[29,0,-Math.PI/2],[-29,0,Math.PI/2]];
export const COLORS=[0x19bddd,0xff625a,0xfbd14b,0x865bd3,0x8bdd6d,0xff96c4,0x6d91ec,0xf2974b];
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// A common oriented footprint wraps the three visual bodies equally.
const W=1.36,L=1.49;
const axes=a=>{const c=Math.cos(a),s=Math.sin(a);return [[c,-s],[s,c]];};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const reach=(n,b,w=W,l=L)=>w*Math.abs(dot(n,b[0]))+l*Math.abs(dot(n,b[1]));
// IDs follow BLOCKS, then LANDMARKS. Connected props share one destruction ID.
export function propKey(i){return i===18?17:i===20?19:i===22?21:i===24?23:i===26?25:i===28?27:i;}
export const PROP_DATA=[...BLOCKS,...LANDMARKS].map(([x,z,w,d,a=0],i)=>{
 const id=propKey(i),land=i-BLOCKS.length;
 const hp=land<0?2:land<6?3:land<14?4:land<31?1:2;
 return {id,x,z,w,d,a,hp};
});
export function propAt(x,z){
 let hit,best=2.75;
 for(const p of PROP_DATA){
  const d=Math.hypot(p.x-x,p.z-z);if(d<best){best=d;hit=p.id;}
 }
 return hit;
}
export const WALL_WIDTH=3.35,WALL_DEPTH=.84;
export function makeSolid({id,x,z,w=WALL_WIDTH,d=WALL_DEPTH,a=0}){
 const b=axes(a),hw=w*.5+.045,hd=d*.5+.045;
 return {id,x,z,b,hw,hd,rx:reach([1,0],b,hw,hd),rz:reach([0,1],b,hw,hd)};
}
const SOLIDS=PROP_DATA.map(makeSolid);
function pastShore(x,z,margins){
 for(const e of SHORE_BOUNDS)if(x*e.nx+z*e.nz+margins(e)>e.limit+1e-8)return true;
 return false;
}
function overlaps(x,z,b,w,l,s){
 const dx=s.x-x,dz=s.z-z;
 if(Math.abs(dx)>reach([1,0],b,w,l)+s.rx||Math.abs(dz)>reach([0,1],b,w,l)+s.rz)return false;
 return [...b,...s.b].every(n=>Math.abs(n[0]*dx+n[1]*dz)<reach(n,b,w,l)+reach(n,s.b,s.hw,s.hd));
}
export function blocked(x,z,r=.85,removed=null,walls=[]){
 return pointCollider(x,z,r,removed,walls)!==null;
}
export function pointCollider(x,z,r,removed=null,walls=[]){
 const rail=railCollider(x,z,()=>r,removed);if(rail!==null)return rail;
 for(const list of [SOLIDS,walls])for(const s of list){
  if(removed?.has(s.id))continue;
  const dx=x-s.x,dz=z-s.z;
  if(Math.abs(dx)>s.rx+r||Math.abs(dz)>s.rz+r)continue;
  if(Math.abs(dx*s.b[0][0]+dz*s.b[0][1])<s.hw+r&&Math.abs(dx*s.b[1][0]+dz*s.b[1][1])<s.hd+r)return s.id;
 }
 return null;
}
export function kartCollider(x,z,a,removed=null,walls=[]){
 const b=axes(a);
 const rail=railCollider(x,z,e=>reach([e.nx,e.nz],b),removed);if(rail!==null)return rail;
 for(const list of [SOLIDS,walls])for(const s of list){
  if(!removed?.has(s.id)&&overlaps(x,z,b,W,L,s))return s.id;
 }
 return null;
}
export function kartBlocked(x,z,a,removed=null,walls=[]){return kartCollider(x,z,a,removed,walls)!==null;}
export function buildClear(x,z,a,removed,walls,players){
 const b=axes(a),w=WALL_WIDTH*.5+.28,d=WALL_DEPTH*.5+.28;
 if(pastShore(x,z,e=>reach([e.nx,e.nz],b,w+1.4,d+1.4)))return false;
 if(![[0,0],...[-1,1].flatMap(i=>[-1,1].map(j=>[i,j]))].every(([i,j])=>hasFloor(x+i*w*b[0][0]+j*d*b[1][0],z+i*w*b[0][1]+j*d*b[1][1],removed)))return false;
 if([...SPAWNS,...PADS].some(([u,v])=>Math.hypot(u-x,v-z)<3.65))return false;
 for(const q of players)if(!q.respawn&&overlaps(x,z,b,w+.30,d+.30,makeSolid({x:q.x,z:q.z,a:q.a,w:W*2,d:L*2})))return false;
 for(const list of [SOLIDS,walls])for(const s of list){
  if(!removed.has(s.id)&&overlaps(x,z,b,w+.66,d+.66,s))return false;
 }
 return true;
}
export function kartBump(p,q){
 const b=axes(p.a),c=axes(q.a),diff=[q.x-p.x,q.z-p.z];
 let best=Infinity,normal;
 for(const n of [...b,...c]){
  const side=dot(n,diff),overlap=reach(n,b)+reach(n,c)-Math.abs(side);
  if(overlap<=0)return null;
  if(overlap<best){best=overlap;normal=side>=0?n:[-n[0],-n[1]];}
 }
 return [normal[0]*(best+.001),normal[1]*(best+.001)];
}

export const TOON_ITEMS={
 rocket:{name:'Fizz Rocket',icon:'↝',hint:'ZIGZAGS AHEAD',color:0xfa725d,word:'FWOOSH!'},
 spike:{name:'Spiky Roller',icon:'✹',hint:'BOUNCES OFF WALLS',color:0x9ac6f3,word:'CLANK!'},
 piano:{name:'Flying Piano',icon:'♫',hint:'LOBS OVER COVER',color:0xf4bb6a,word:'KA-PLONK!'},
 glove:{name:'Spring Glove',icon:'✊',hint:'CLOSE-RANGE UPPERCUT',color:0xff769a,word:'POW!'},
 peel:{name:'Banana Peel',icon:'✦',hint:'DROPS BEHIND YOUR KART',color:0xffdd64,word:'SKID!'},
 pie:{name:'Cream Pie',icon:'◉',hint:'A FACE FULL OF CREAM',color:0xffedbd,word:'SPLAT!'},
};
export const PICKUP_POOL=['pulse','boost','shield','rocket','spike','piano','glove','peel','pie'];

// Shared presentation contract; only the server advances or awards the bell.
export const BELL={times:[12000,40000,68000],warning:5000,duration:14000,hold:2.4,radius:4.6,
 sites:[[-11,8,'Bell Bend'],[12,-8,'Arcade Cut'],[0,17,'Midway Apron']]};
