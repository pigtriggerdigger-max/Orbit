import * as T from './three.module.js';
import { COLORS } from './arena.mjs';

// Directly authored body cross-sections, with the nose pointing along +Z.
// Each rigid part is baked once per livery; the four rolling pivots stay separate.
const cube=new T.BoxGeometry(), dome=new T.SphereGeometry(1,12,7);
const cyl=new T.CylinderGeometry(1,1,1,12), ring=new T.TorusGeometry(1,.12,5,14);
const whitewall=new T.RingGeometry(.283,.334,28);
const tread=new T.LatheGeometry([
 [.13,-.179],[.24,-.179],[.315,-.156],[.366,-.116],[.386,-.061],
 [.386,.061],[.366,.116],[.315,.156],[.24,.179],[.13,.179]
].map(([x,y])=>new T.Vector2(x,y)),20);
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.08,envMapIntensity:.8});
const soft=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.12});
const wheelMetal=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.58,envMapIntensity:.75});
const cached=new Map();

function hull(sections){
 const a=[],idx=[];
 for(const [z,w,lo,hi,b] of sections){
  const c=Math.min(b,(hi-lo)*.38);
  for(const [x,h] of [[-w+b,lo],[w-b,lo],[w,lo+c],[w,hi-c],[w-b,hi],[-w+b,hi],[-w,hi-c],[-w,lo+c]])a.push(x,h,z);
 }
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<8;i++){
  const b=j*8+i,n=j*8+(i+1)%8;idx.push(b,n,n+8,b,n+8,b+8);
 }
 const e=a.length/3-8;for(let i=1;i<7;i++)idx.push(0,i+1,i,e,e+i,e+i+1);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx);
 const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();return flat;
}
function batch(draw){
 const positions=[],normals=[],colors=[], v=new T.Vector3(),norm=new T.Vector3();
 const add=(geo,color,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
  const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
  const n=new T.Matrix3().getNormalMatrix(m),p=geo.attributes.position,g=geo.attributes.normal,c=new T.Color(color);
  for(let i=0,k=geo.index?.count??p.count;i<k;i++){
   const j=geo.index?.getX(i)??i;v.fromBufferAttribute(p,j).applyMatrix4(m);norm.fromBufferAttribute(g,j).applyNormalMatrix(n);
   positions.push(v.x,v.y,v.z);normals.push(norm.x,norm.y,norm.z);colors.push(c.r,c.g,c.b);
  }
 };
 draw(add,(s,c)=>{const h=hull(s);add(h,c);h.dispose();});
 const g=new T.BufferGeometry();
 for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
 g.computeBoundingSphere();return g;
}
const dark=0x263245, cream=0xffe7af, sea=0x278985, coral=0xe65b43, gold=0xf2a84a, bone=0xfff6d9;
const ribbonBox=new T.BoxGeometry(), flat=new T.IcosahedronGeometry(1,1);
function chassis(slot,kind){
 const accent=new T.Color(COLORS[slot]??COLORS[0]).lerp(new T.Color([0x229e9b,0xec653e,0xe2a040][kind]),.28);
 return batch((part,shell)=>{
  const box=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(ribbonBox,c,x,y,z,w,h,d,rx,ry,rz);
  const ball=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(dome,c,x,y,z,w,h,d,rx,ry,rz);
  const lump=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(flat,c,x,y,z,w,h,d,rx,ry,rz);
  const hoop=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>part(ring,c,x,y,z,w,h,d,rx,ry,rz);
  const link=(c,a,b,r,w=r)=>{
   const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start),m=start.addScaledVector(v,.5);
   const ang=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));
   if(w===r)part(cyl,c,m.x,m.y,m.z,r,v.length(),r,ang.x,ang.y,ang.z);
   else box(c,m.x,m.y,m.z,w,v.length(),r,ang.x,ang.y,ang.z);
  };
  // Bent marine tubing and small suspension springs are baked into the body mesh.
  const pipe=(color,points,r=.035)=>{
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
   const geo=new T.TubeGeometry(curve,Math.max(8,points.length*3),r,6,false);part(geo,color);geo.dispose();
  };
  for(const side of [-1,1]){
   // A continuous rounded bumper protects each end without changing the collision footprint.
   pipe(0x394952,[[-.75,.36,side*1.06],[-.70,.36,side*1.29],[0,.36,side*1.39],[.70,.36,side*1.29],[.75,.36,side*1.06]],.065);
   pipe(cream,[[-.48,.385,side*1.32],[0,.385,side*1.40],[.48,.385,side*1.32]],.021);
   for(const x of [-1,1]){
    link(0xa7b9ba,[x*.62,.34,side*.84],[x*.866,.418,side*.876],.035);
    const spring=[];for(let i=0;i<=32;i++){const a=i/32*Math.PI*8;spring.push([x*.685+Math.cos(a)*.047,.36+i/32*.19,side*.876+Math.sin(a)*.047]);}
    pipe(0xe3bc68,spring,.012);
    box(dark,x*.43,.44,side*1.27,.19,.105,.055);
    box(side>0?0xffedb0:0xe66b4c,x*.43,.45,side*1.303,.139,.065,.025);
    box(0xfff2c9,x*.46,.469,side*1.318,.036,.018,.008);
   }
  }
  const decal=(color,verts)=>{
   const g=new T.BufferGeometry(),p=[];for(let k=1;k<verts.length-1;k++)p.push(...verts[0],...verts[k],...verts[k+1]);
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();part(g,color);g.dispose();
  };
  const face=(x,y,z,r,h=1,look=0)=>{
   ball(dark,x,y,z,r*1.08,r*h*1.07,r*.69);
   ball(bone,x,y+.006,z+r*.27,r,r*h,r*.60);
   ball(dark,x+look,y-r*.10,z+r*.78,r*.39,r*.58,r*.21);
   ball(0xffffff,x+look-r*.15,y+r*.13,z+r*.94,r*.12,r*.14,r*.10);
  };
  // The low safety frame is the only bodywork they share.
  for(const x of [-1,1]){
   link(dark,[x*.63,.31,-.91],[x*.62,.31,.87],.068,.14);
   link(0x59616a,[x*.12,.36,-.85],[x*.85,.37,-.85],.053);
   link(0x59616a,[x*.12,.36,.85],[x*.85,.37,.85],.051);
  }
  if(kind===0){
   // The Lookout: a rolling lifeguard perch with a gull in charge.
   shell([[-1.28,.67,.30,.46,.08],[-.92,.65,.32,.49,.08],[.28,.53,.31,.49,.07],[.96,.61,.28,.43,.10],[1.31,.51,.30,.40,.07]],accent);
   // Brass fixings and a pair of faded safety stripes on the timber deck.
   for(const x of [-1,1])for(const z of [-.78,-.10,.62])ball(0xeac88f,x*.43,.527,z,.025,.010,.025);
   box(coral,0,.51,1.02,.68,.018,.10);
   for(let n=0;n<6;n++){
    const z=-.88+n*.35;
    box(n%2?0x3c9d91:accent,0,.493-n*.014,z,.97-n*.034,.067,.283,0,(n-3)*.027);
    box(0xe9cb8f,-.43+n*.035,.532-n*.014,z,.051,.007,.11,0,.09);
   }
   for(const x of [-1,1]){
    link(cream,[x*.54,.43,.57],[x*.33,1.34,-.59],.095,.15);
    link(sea,[x*.56,.45,-1.17],[x*.32,1.23,.13],.087,.132);
    link(cream,[x*.38,1.40,-.75],[x*.34,1.40,.07],.097,.112);
    link(cream,[x*.38,.94,-.8],[x*.394,1.78,-1.06],.088,.10);
   }
   for(let n=0;n<5;n++){
    const z=.49-n*.24;
    box(cream,0,.55+n*.159,z,.72,.047,.124,-.09,(n%3)*.013);
   }
   for(let n=0;n<3;n++)box(n===2?coral:accent,0,1.21+n*.204,-.875-n*.05,.73-n*.025,.174,.092,-.22,0,n===2?.04:0);
   box(cream,0,1.614,-1.018,.18,.035,.019,-.18);
   box(cream,0,1.614,-1.023,.039,.153,.018,-.18);
   hoop(0xa84936,-.477,1.19,-.565,.287,.287,.236,.11,Math.PI/2-.36,.23);
   hoop(cream,-.488,1.19,-.566,.225,.225,.208,.11,Math.PI/2-.36,.23);
   box(cream,0,1.141,-.43,.67,.108,.61);
   // Scrawny gull, orange beak and a salvaged striped pennant off the rear.
   ball(bone,.032,1.395,-.38,.238,.277,.206,-.24);
   // Swollen dome, lop-sided heavy-lidded eyes and a curved tangerine bill.
   ball(bone,.047,1.757,-.266,.303,.242,.264,-.12);
   face(-.105,1.815,-.071,.109,1.21,.018);
   face(.180,1.798,-.065,.101,1.04,-.006);
   ball(0xf3a742,.048,1.645,.067,.174,.088,.238,-.115,0,-.09);
   ball(0xd57436,.093,1.602,.098,.125,.039,.200,-.105,0,-.061);
   ball(dark,.096,1.670,.24,.022,.009,.012);
   for(let i=0;i<3;i++)ball(bone,.026+(i-1)*.083,1.958+i*.03,-.32-i*.045,.050,.160-i*.018,.041,.55,0,.18-.23*i);
   for(const s of [-1,1])for(let i=0;i<3;i++)ball(0xd7dfd7,s*(.171+i*.033),1.392-i*.070,-.36-i*.046,.157,.041,.086,-.40,0,s*-.44);
   // Separate brow and wing feathers make the gull legible from chase distance.

   for(let n=0;n<3;n++)ball(0xd3dcda,.16+n*.018,1.38-n*.037,-.33-n*.028,.12,.045,.095,-.35,0,-.2);

   lump(0xb5c1c6,.097,1.843,-.341,.035,.079,.090,-.29,0,.20);
   ball(0x8c9da6,.151,1.367,-.26,.155,.124,.097,-.39,0,-.16);
   link(dark,[-.43,1.12,-1.03],[-.52,2.20,-1.25],.022);
   const f=[[-.52,2.18,-1.22],[-.32,2.116,-1.04],[-.501,1.93,-1.177]];
   decal(coral,f);decal(coral,[...f].reverse());
  } else if(kind===1) {
   // Order No. 3: a folded carton on axles, with a fry crown and receipt.
   const brown=0xac6542,paper=0xe6b679,red=0xb63f30;
   // Open carton: a low tray plus folded walls, not a solid cap through the eyes.
   shell([[-1.24,.54,.37,.50,.10],[-1.04,.68,.33,.51,.13],[.54,.64,.31,.50,.12],[1.18,.57,.37,.51,.12],[1.31,.50,.40,.51,.10]],paper);
   box(paper,0,.658,1.208,1.05,.333,.156,.16,0,0);
   box(paper,0,.660,-1.113,1.08,.306,.135,-.20,0,0);
   for(const x of [-1,1]){
    box(paper,x*.566,.676,.044,.085,.365,2.218,0,-x*.012,x*-.25);
    box(brown,x*.623,.861,.050,.060,.058,2.159,0,-x*.012,0);
   }
   shell([[-1.26,.62,.43,.51,.10],[-1.10,.74,.40,.52,.13],[.54,.69,.40,.52,.13],[1.22,.62,.43,.53,.11],[1.32,.52,.45,.53,.10]],accent);
   // Open lid leans back; lid stripes continue onto the front wall.
   box(brown,0,1.31,-.99,1.41,.068,.99,1.06,0,-.08);
   box(cream,.004,1.346,-.918,1.35,.025,.96,1.06,0,-.08);
   for(let n=0;n<5;n++){
    const x=-.53+n*.268;
    box(n%2?0xedc281:accent,x,1.360+x*.065,-.890,.137,.013,.864,1.06,0,-.08);
    box(n%2?paper:red,x,.681,1.294-(Math.abs(x)>.45?.045:0),.109,.23,.013,.16,Math.abs(x)>.45?Math.sign(x)*.31:0,(n-2)*.012);
   }
   for(const x of [-1,1]){
    box(cream,x*.712,.903,-.16,.237,.048,1.35,-.071,0,x*.31);
    box(brown,x*.715,.545,.253,.038,.084,.57,0,0,x*.05);
   }
   const fries=[[-.43,.81,-.41,.121,.85,-.22],[-.24,.84,-.44,.118,1.08,-.07],[.14,.85,-.42,.143,1.34,.16],[.29,.80,-.25,.114,.85,.18],[.43,.81,-.60,.118,1.04,.28],[-.41,.85,-.64,.118,.99,-.33]];
   for(const [x,y,z,w,l,a] of fries){
    box(gold,x,y+l*.46,z,w,l,.108,-.10,0,a);
    // Round ends are part of the silhouette; no nearly coplanar fry decals.
    ball(0xffd36a,x-Math.sin(a)*l*.46,y+l*.89,z-.04,w*.48,.079,.054,-.10,0,a);
   }
   for(let n=0;n<9;n++)ball(bone,-.48+(n%5)*.2,.89+(n%3)*.035,.22+Math.floor(n/5)*.30,.014,.012,.017);
   shell([[-.58,.37,.76,1.02,.08],[-.45,.43,.76,1.05,.09],[-.02,.40,.76,.99,.09],[.074,.35,.77,.95,.074]],red);
   face(-.191,1.123,.075,.159,1.23,.026);face(.163,1.085,.083,.138,1.1,-.026);
   ball(dark,-.025,.922,.185,.145,.073,.056,0,0,-.10);
   ball(0xffe4b0,-.058,.944,.228,.068,.030,.020,0,0,-.06);
   ball(0xef7f7e,.013,.894,.227,.060,.025,.019,0,0,-.08);
   for(let n=0;n<4;n++)box(n%2?red:accent,-.44+n*.292,1.296+.064*(-.44+n*.292),-1.037,.155,.019,.73,1.06,0,-.08);
   // Ketchup squeeze bottle strapped across the lid and a loose receipt at the nose.
   ball(red,-.51,1.28,-1.12,.130,.145,.338,.86,0,-.21);
   link(cream,[-.547,1.455,-1.003],[-.575,1.570,-.947],.070);
   link(red,[-.575,1.570,-.947],[-.591,1.654,-.915],.033);
   const tag=[[.19,.829,1.321],[.38,.802,1.292],[.44,.613,1.322],[.225,.628,1.345]];
   decal(bone,tag);decal(bone,[...tag].reverse());
   for(let n=0;n<3;n++)box(brown,.308,.749-n*.029,1.325+n*.004,.092-n*.014,.012,.005,0,0,-.10);
  } else {
   // Quarter Pincher V2: one clean fairground casting and an inset bumper.
   // Side ornaments stay inside the casting. Only the eyes rise off the deck.
   const copper=0xcf6649,navy=0x294e52, biscuit=0xf4ce8b,melon=0xea7753;
   const foot=[[-1.29,.36,.34,.46,.078],[-1.11,.56,.31,.48,.12],[-.67,.62,.30,.48,.12],[.58,.60,.30,.49,.11],[1.03,.58,.32,.50,.10],[1.26,.43,.36,.50,.09]];
   shell(foot,navy);
   shell([[-1.18,.37,.45,.73,.11],[-.94,.49,.45,.99,.13],[-.63,.60,.45,1.14,.16],[-.22,.62,.45,1.19,.19],[.17,.60,.45,1.14,.18],[.48,.55,.45,1.02,.15],[.80,.50,.46,.88,.13],[1.12,.49,.48,.81,.09],[1.245,.409,.49,.755,.07]],accent);
   shell([[.57,.456,.47,.583,.075],[.84,.521,.457,.611,.083],[1.13,.52,.451,.632,.084],[1.255,.431,.465,.624,.07],[1.33,.344,.494,.597,.062]],biscuit);
   // Cast side vents and inset shell seams catch the light like a vintage ride.
   for(const x of [-1,1]){
    for(let n=0;n<4;n++)box(navy,x*(.584-n*.012),.62,-.50+n*.16,.016,.075,.065,0,0,x*.12);
    pipe(biscuit,[[x*.32,.72,-1.03],[x*.48,.98,-.68],[x*.46,1.09,-.22],[x*.40,1.02,.16]],.016);
    for(const z of [-.72,.15])ball(0xffdf9f,x*.54,.73,z,.027,.025,.027);
   }
   // Raised claw logos on the flat nose, like the molding on an old coin-op ride.
   const pincer=new T.Shape();
   pincer.moveTo(-.068,0);pincer.quadraticCurveTo(-.088,.045,-.043,.075);
   pincer.lineTo(-.039,.037);pincer.quadraticCurveTo(-.010,.019,.007,.039);
   pincer.lineTo(.033,.075);pincer.quadraticCurveTo(.082,.045,.065,.013);
   pincer.quadraticCurveTo(.045,-.023,.007,-.032);pincer.quadraticCurveTo(-.046,-.030,-.068,0);
   const pg=new T.ShapeGeometry(pincer,6);
   for(const x of [-1,1])part(pg,copper,x*.181,.560,1.332,1,.83,1,0,0,x*.14);
   pg.dispose();
   // Eye sockets sit on the sloped top; keep them inside the wheel track.
   for(const x of [-1,1]){
    const y=x<0?1.675:1.467,z=x<0?.481:.552;
    pipe(navy,[[x*.19,1.025,.375],[x*.255,1.22,.41],[x*.37,y-.031,z]],.069);
    ball(copper,x*.369,y,z,.186,.216,.134);
    face(x*.369,y+.015,z+.073,x<0?.155:.142,1.19,-x*.057);
   }
   // Front grin is one inset badge, not a separate jaw sticking through the shell.
   const mouth=new T.Shape();mouth.moveTo(-.14,.009);
   mouth.quadraticCurveTo(-.005,-.036,.13,.027);
   mouth.quadraticCurveTo(.086,-.061,-.01,-.066);
   mouth.quadraticCurveTo(-.11,-.070,-.14,.009);
   const mg=new T.ShapeGeometry(mouth,8);part(mg,dark,.018,.697,1.247);mg.dispose();
   // Upturned claws, scrawny wrists and a mismatched tail, all inside the tire width.
   for(const x of [-1,1]){
    const hi=x<0?1.53:1.13;
    pipe(navy,[[x*.39,.71,.26],[x*.61,.83,.43],[x*.683,hi-.13,.75]],.070);
    ball(copper,x*.70,hi,.82,.169,.189,.166,0,0,x*.38);
    ball(melon,x*.78,hi+.144,.90,.078,.141,.100,.28,0,x*.43);
    ball(melon,x*.645,hi+.133,.94,.073,.119,.094,.32,0,x*-.31);
   }
   // Dropped coin panel and two bolt-on tail lamps face the chase camera.
   box(navy,.012,.659,-1.188,.304,.167,.048,-.05,0,-.065);
   box(biscuit,.014,.669,-1.217,.255,.121,.021,-.05,0,-.065);
   box(dark,.015,.688,-1.230,.115,.018,.010,-.05,0,-.065);
   box(copper,.022,.638,-1.230,.049,.026,.010,-.05,0,-.065);
   for(const x of [-1,1])box(melon,x*.262,.578,-1.184,.112,.073,.039,0,x*.11,0);
  }
 });
}
const wheel=batch((add)=>{
 add(tread,0x232733,0,0,0,1,1,1,0,0,Math.PI/2);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  for(const side of [-1,1])add(cube,0x343a47,side*.069,.379*Math.sin(a),.379*Math.cos(a),.13,.042,.016,-a,side*.21,0);
 }
});
const rim=batch((add)=>{
 for(const side of [-1,1]){
  add(cyl,0x414e61,side*.163,0,0,.237,.053,.237,0,0,Math.PI/2);
  add(ring,0xded3ab,side*.198,0,0,.201,.201,.201,0,Math.PI/2,0);
  add(whitewall,0xffebc3,side*.1785,0,0,1,1,1,0,side*Math.PI/2,0);
  for(let lug=0;lug<5;lug++){const a=lug*Math.PI*.4;add(dome,0xead9a9,side*.228,.081*Math.sin(a),.081*Math.cos(a),.018,.018,.018);}
  add(cyl,0xd7b788,side*.207,0,0,.083,.044,.083,0,0,Math.PI/2);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4;add(cube,0xbed0cf,side*.197,.126*Math.sin(a),.126*Math.cos(a),.035,.053,.13,-a);
  }
 }
});
const cartoonFinishes=new WeakMap();
export function kartModel(slot,ramp,kind=slot%3){
 if(ramp&&!cartoonFinishes.has(ramp))cartoonFinishes.set(ramp,new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp}));
 const inked=ramp?cartoonFinishes.get(ramp):null;
 const variant=slot*3+kind;
 if(!cached.has(variant))cached.set(variant,chassis(slot,kind));
 const root=new T.Group(),body=new T.Group();root.add(body);body.name='Suspended chassis';
 body.add(new T.Mesh(cached.get(variant),inked||paint));
 const wheels=[];
 for(const x of [-1,1])for(const z of [-1,1]){
  const pivot=new T.Group(), tire=new T.Mesh(wheel,inked||soft);
  const hub=new T.Mesh(rim,inked||wheelMetal);tire.add(hub);
  pivot.name=(z>0?'Front':'Rear')+(x>0?' left':' right');
  const rear=z<0;
  pivot.position.set(x*1.096,rear?.429:.414,z*.876);
  tire.scale.set(rear?.90:.82,rear?1.035:1,rear?1.035:1);
  pivot.add(tire);wheels.push({pivot,tire,front:!rear});root.add(pivot);
 }
 return {root,body,wheels};
}
