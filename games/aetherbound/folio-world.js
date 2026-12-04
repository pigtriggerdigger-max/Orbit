// Environmental art is display-only.
import {drawAscentArchitecture,mountAscentSky,drawSettlementFacade,inkAtmosphere} from './architectural-world.js';
import {streamCityScenery} from './city-scenery-cache.js';
const TAU=Math.PI*2;
const T=[
 {body:0x365050,shade:0x233939,metal:0x999273,light:0xb1c5ad,accent:0x82aeb0},
 {body:0x595040,shade:0x343831,metal:0xbd9b62,light:0xe3c38c,accent:0x974f46},
 {body:0x425b55,shade:0x2c4749,metal:0xa79e75,light:0xd4c69a,accent:0x76a29d},
 {body:0x5d4b3b,shade:0x3a342b,metal:0xc68a55,light:0xeeaf73,accent:0xb96847},
 {body:0x535448,shade:0x313a36,metal:0xaf9f70,light:0xe3cc9c,accent:0x829583},
 {body:0x47535b,shade:0x293841,metal:0xa59cb3,light:0xccc5e5,accent:0x9f88bb},
];
const take=(o,n)=>((Math.sin(o*17.117+n*13.918)*18371.17)%1+1)%1;
const palette=i=>T[Math.max(0,Math.min(5,i))];
const rule=(g,x,y,u,v,c,a=.5,w=1)=>g.lineStyle(w,c,a).lineBetween(x,y,u,v);
function polygon(g,points,c,a=1,edge){
 g.fillStyle(c,a).beginPath().moveTo(points[0][0],points[0][1]);
 for(const [x,y] of points.slice(1))g.lineTo(x,y);
 g.closePath().fillPath();
 if(edge){g.lineStyle(1,edge,a*.7);g.beginPath().moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))g.lineTo(x,y);g.strokePath();}
}
function lamp(g,x,y,p,s=1){
 rule(g,x,y-48*s,x,y-10*s,p.metal,.65,1.3);
 g.fillStyle(p.accent,.08).fillCircle(x,y,43*s).fillCircle(x,y,31*s);
 g.fillStyle(p.light,.11).fillCircle(x,y,17*s);
 polygon(g,[[x-10*s,y-10*s],[x+10*s,y-10*s],[x+7*s,y+11*s],[x-7*s,y+11*s]],p.shade,.98,p.metal);
 g.fillStyle(p.light,.76).fillEllipse(x,y,5*s,12*s);
 rule(g,x-8*s,y-10*s,x+8*s,y-10*s,p.metal,.84,2);
}
function terrace(g,x,y,w,h,p,style){
 // Broad stone shading with fine marks only under the top edge.
 g.fillGradientStyle(p.body,p.body,p.shade,p.shade,.91).fillRect(x,y,w,h);
 if(style===3)g.fillStyle(p.shade,.65).fillRect(x,y+5,w,h-6);
 for(let row=0;row<Math.ceil(h/19);row++){
  const yy=y+4+row*19;
  rule(g,x,yy,x+w,yy,p.shade,.76,1.2);
  for(let j=x+14+(row%2)*21;j<x+w-6;j+=41){
   rule(g,j,yy,j-3,Math.min(y+h,yy+17),p.shade,.68);
   rule(g,j+3,yy+3,Math.min(x+w,j+14),yy+3,p.light,.21);
   if(style===3){g.fillStyle(p.metal,.62).fillCircle(j+5,yy+7,1.8);}
  }
 }
 rule(g,x,y,x+w,y,p.light,.69,2);
 rule(g,x+3,y+3,x+w-3,y+3,p.metal,.44,1);
}
function ambient(scene,p,anchors,motion,parallax=1){
 const glow=scene.add.graphics().setDepth(1.7).setScrollFactor(parallax,1);
 let elapsed=0;const update=(_t,dt)=>{
  if(!scene.playing&&scene.scene.key==='duo')return;
  if(scene.paused||scene.journalOpen||scene.roadMapOpen||scene.cityDistrict?.active)return;
  if(!motion()){if(elapsed){glow.clear();elapsed=0;}return;}
  const prev=Math.floor(elapsed/55);elapsed+=Math.min(dt,40);if(prev===Math.floor(elapsed/55))return;
  glow.clear();
  const camera=scene.cameras.main,at=camera.scrollX*parallax;
  for(let i=0;i<anchors.length;i++){
   const [x,y]=anchors[i];if(Math.abs(x-at-610)>1150)continue;
   for(let q=0;q<3;q++){
    const phase=(elapsed/3200+i*.113+q*.34)%1,xx=x+Math.sin(phase*8+q)*24,yy=y-7-phase*66;
    const alpha=Math.sin(Math.PI*phase)*.23;
    glow.fillStyle(p.light,alpha).fillCircle(xx,yy,q===1?2.1:1.3);
    glow.lineStyle(1,p.accent,alpha*.58).lineBetween(xx-4,yy+1,xx-1,yy);
   }
  }
 };
 scene.events.on('postupdate',update);
 scene.events.once('shutdown',()=>scene.events.off('postupdate',update));
}
function heroReflections(scene,motion){
 const city=scene.scene.key==='after-breach';const g=scene.add.graphics().setDepth(city?7.95:8.1);let t=0;
 const u=(_time,dt)=>{
  g.clear();if((!city&&!scene.playing)||scene.paused||scene.journalOpen||scene.roadMapOpen||scene.resetting||scene.completed||!motion())return;t+=Math.min(40,dt);
  for(let i=0;i<scene.heroes.length;i++){
   const h=scene.heroes[i],s=h.sprite??h,b=s.body;
   if(!b||!b.enable||h.entered||!s.visible)continue;
   const color=i?0x8ccac6:0xe6a675;
   if(b.blocked.down||b.touching.down){
    g.fillStyle(color,.085).fillEllipse(s.x,b.bottom-1,50,9);
    g.lineStyle(1,color,.29).lineBetween(s.x-13,b.bottom-1,s.x+12,b.bottom-1);
   }
   const v=b.velocity.x;
   if(Math.abs(v)>250)for(let j=0;j<3;j++){
    const progress=(t/290+j*.33)%1;
    g.fillStyle(color,.24*Math.sin(Math.PI*progress)).fillCircle(s.x-Math.sign(v)*(19+progress*48),b.bottom-9+Math.sin(j+t*.012)*8,1+2*(1-progress));
   }
  }
 };
 scene.events.on('postupdate',u);scene.events.once('shutdown',()=>scene.events.off('postupdate',u));
}

export function paintAscentFolio(scene,room,index,canMove){
 if(!scene.playing||!room)return;
 const f=Math.floor(index/10),p=palette(f),w=scene.worldWidth||1440;
 mountAscentSky(scene,w,index);
 const distant=scene.add.graphics().setScrollFactor(.72,.84).setDepth(-12).setName('Folio horizon');
 const relief=scene.add.graphics().setDepth(-6).setName('Folio chapter silhouette');
 const wall=scene.add.graphics().setDepth(-3.6).setName('Folio set dressing');
 drawAscentArchitecture(distant,relief,w,index);
 const fixtures=[];
 for(let j=0;j<Math.ceil(w/440);j++){
  const x=158+j*440+(index%3)*31,y=529-(j%3)*29;
  if(f===1||f===3||f===4){lamp(wall,x,y,p,.62);fixtures.push([x,y]);}
  else if(f===0||f===2||f===5)fixtures.push([x+99,y-20]);
 }
 const trim=scene.add.graphics().setDepth(4.05).setName('Folio material engravings');
 for(const {x,y,w:width} of room.platforms??[])if(width>35){
  // The visible face ends at 18px; marks never extend into open jump space.
  for(let a=x+12;a<x+width-10;a+=26){
   const dy=5+(a%7);
   rule(trim,a,y+dy,a+4,y+dy+2,p.shade,.81,1);
   rule(trim,a+1,y+dy-1,a+8,y+dy-1,p.light,.39,1);
  }
 }
 // Fill only real safe ground segments so no decorative mark looks like a ledge across a pool.
 const pools=(room.hazards??[]).map(h=>[h.x,h.x+h.w]).sort((a,b)=>a[0]-b[0]);
 let at=0;
 for(const [l,r] of [...pools,[w,w]]){if(l-at>12)terrace(trim,at,704,l-at,32,p,f);at=Math.max(at,r);}
 scene.ascentScenery=streamCityScenery(scene,w,[{id:'ascent-far',sources:[distant],depth:-12,sx:.72,sy:.84,top:0,height:960,finish:inkAtmosphere(f,'far')},{id:'ascent-architecture',sources:[relief],depth:-6,top:0,height:880,finish:inkAtmosphere(f,'near')},{id:'ascent-fixtures',sources:[wall],depth:-3.6,top:0,height:710},{id:'ascent-inlay',sources:[trim],depth:4.05,top:0,height:740}]);
 ambient(scene,p,fixtures,canMove);heroReflections(scene,canMove);
}

const STREET_BAYS=[
 [489,0,'gate'],[1545,1,'market'],[2520,2,'quay'],[3840,4,'square'],[4970,0,'terrace'],
 [6320,2,'reed'],[7590,2,'weir'],[8530,3,'forge'],[10050,3,'yard'],
 [10945,4,'watch'],[12020,4,'cistern'],[13135,5,'lock'],[14450,5,'dock'],
];
export function paintStreetFolio(scene){
 const g=scene.add.graphics().setDepth(-2.6).setName('City architectural tableaux');
 const trim=scene.add.graphics().setDepth(2.1).setName('City stone and lantern patina');
 const fixtures=[];
 for(const [x,f,feature] of STREET_BAYS){
  const p=palette(f),y=feature==='terrace'?229:475;
  drawSettlementFacade(g,x,y,feature,f);
  for(const d of [-1,1]){
   const lx=x+d*(feature==='market'?243:218),ly=y+115+d*14;
   lamp(trim,lx,ly,p,.77);fixtures.push([lx,ly]);
  }
  // Inlaid pavement marks, restricted to below walking height.
  for(const side of [-1,1])for(let k=0;k<3;k++){
   const cx=x+side*(35+k*88),cy=729+(k%2)*13;
   polygon(trim,[[cx-21,cy],[cx,cy-6],[cx+19,cy],[cx,cy+6]],p.shade,.88,p.metal);
  }
  for(let j=-124;j<126;j+=24){
   rule(trim,x+j,710,x+j+18,710,p.metal,.43,1);
   rule(trim,x+j+7,721,x+j+21,718,p.light,.21,1);
  }
 }
 ambient(scene,palette(2),fixtures,()=>scene.motion);
 heroReflections(scene,()=>scene.motion);
 return {wall:g,trim};
}
