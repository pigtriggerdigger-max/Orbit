import {browserRoomSocket, installRoomExchange} from './browser-rooms.mjs?v=cdn1';
import {SHENANIGANS} from './shenanigans.mjs';
import {createCrashReplay} from './crash-replay.mjs';
import {mountCosmetics} from './cosmetics.mjs';
import {RAMP,FERRIS,ferrisPose,ferrisLane} from './chaos.mjs';
import {CHARACTERS,profileName,validCharacter} from './profile.mjs';
import {audio} from './sound.mjs';
import {AIR,AIR_CARGO,AIR_LOOT,planePose,cargoHeight,wreckBlocked} from './airshow.mjs';
import * as T from './three.module.js';
import {OUTLINE,BOUNDS,SHORE_SCALE,SHORE_BOUNDS,DISTRICTS,SLALOM,SHORE_PADS,LANDMARKS,BLOCKS,PADS,COLORS,PROP_DATA,propKey,propAt,WALL_WIDTH,WALL_DEPTH,makeSolid,angle,kartBlocked,RAILS,DECK_N,DECK_UNIT,DECK_FIRST,tileCenter,hasFloor,WRECK_ID,BOAT_FIRST,boatPose,TOON_ITEMS,BELL} from './arena.mjs';
import {kartModel} from './kart-models.mjs';
const $=id=>document.getElementById(id);
const scene=new T.Scene();scene.fog=new T.Fog(0xd49a99,87,183);
const sunsetDirection=new T.Vector3(-.43,.17,-.89).normalize();
const skyDome=new T.Mesh(new T.SphereGeometry(158,24,12),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sunDir:{value:sunsetDirection}},
 vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`
 varying vec3 pos;uniform vec3 sunDir;
 float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise21(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
 }
 void main(){
  vec3 d=normalize(pos);float h=max(d.y,0.);
  float facing=dot(normalize(d.xz+vec2(.0001)),normalize(sunDir.xz));
  float warmth=smoothstep(-.30,.94,facing);
  vec3 haze=mix(vec3(.46,.32,.40),vec3(.94,.40,.22),warmth);
  vec3 sky=mix(haze,vec3(.22,.31,.56),smoothstep(-.025,.37,d.y));
  sky=mix(sky,vec3(.057,.17,.36),smoothstep(.27,.94,h));
  float sd=length(d-sunDir);
  sky+=vec3(.47,.18,.046)*exp(-sd*sd*17.)+vec3(.34,.14,.025)*exp(-sd*sd*159.);
  vec2 horizon=normalize(d.xz+vec2(.0001));
  vec2 uv=horizon*(14.+h*16.)+vec2(h*7.,h*46.);
  float wisps=.60*noise21(uv)+.28*noise21(2.15*uv+8.)+.12*noise21(uv*4.3+18.);
  float cloud=smoothstep(.54,.74,wisps)*smoothstep(.015,.105,h)*(1.-smoothstep(.46,.65,h));
  vec3 cloudColor=mix(vec3(.38,.27,.43),vec3(.99,.55,.34),clamp(warmth*.70+exp(-sd*sd*18.)*.35,0.,1.));
  sky=mix(sky,cloudColor,cloud*.77);
  float islands=smoothstep(.22,.76,sin(atan(d.z,d.x)*3.+1.1)*.5+.5);
  float farCoast=(.009+.038*noise21(horizon*10.+.4)+.011*noise21(horizon*23.+2.6))*islands;
  float land=(1.-smoothstep(farCoast-.001,farCoast+.0026,d.y))*smoothstep(-.038,.011,d.y);
  sky=mix(sky,mix(vec3(.24,.22,.34),vec3(.50,.27,.32),warmth),.83*land);
  sky=mix(sky,mix(vec3(.39,.29,.393),vec3(.81,.387,.253),warmth),1.-smoothstep(-.04,-.003,d.y));
  sky=mix(sky,vec3(1.,.865,.58),1.-smoothstep(.032,.034,sd));
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }`
}));
skyDome.renderOrder=-5;scene.add(skyDome);
let gl;
try{gl=new T.WebGLRenderer({canvas:$('arena'),antialias:true,powerPreference:'low-power'});}catch{
 $('notice').textContent='WebGL is not available in this browser.';for(const b of $('entry').querySelectorAll('button'))b.disabled=true;throw Error('WebGL unavailable');
}
gl.setPixelRatio(Math.min(devicePixelRatio||1,1.5));gl.outputColorSpace=T.SRGBColorSpace;
// Draw the original vector coordinates into the selected backing resolution.
// Keep the broad boardwalk map smaller on devices that report low memory.
const textureBudget=(navigator.deviceMemory??8)<4;
const textureSize=gl.capabilities.maxTextureSize;
const surfaceScale=Math.min(2,Math.max(1,Math.floor(textureSize/1024)));
const obliqueFilter=Math.min(textureBudget?8:16,gl.capabilities.getMaxAnisotropy()||1);
function paintedCanvas(width,height,requested=2){
 const canvas=document.createElement('canvas'),scale=Math.max(1,Math.min(requested,Math.floor(textureSize/Math.max(width,height))));
 canvas.width=width*scale;canvas.height=height*scale;
 const ctx=canvas.getContext('2d');
 ctx.setTransform(scale,0,0,scale,0,0);
 return {canvas,ctx};
}
function paintedTexture(canvas){
 const texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 texture.magFilter=T.LinearFilter;
 texture.minFilter=T.LinearMipmapLinearFilter;
 texture.anisotropy=obliqueFilter;
 return texture;
}
function materialNoise(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const camera=new T.PerspectiveCamera(62,1,.16,216);
const sky=new T.HemisphereLight(0xffebdf,0xa991bf,1.52);scene.add(sky);
const sun=new T.DirectionalLight(0xffe0b9,1.83);sun.position.copy(sunsetDirection).multiplyScalar(80);scene.add(sun);
// A tiny, prefiltered sky reflection gives satin paint a broad highlight. Generated
// once; no downloaded HDR, extra lights, shadow pass, or screen-space effects.
const reflectionArt=document.createElement('canvas');reflectionArt.width=256;reflectionArt.height=128;
const reflectionInk=reflectionArt.getContext('2d'),reflectionSky=reflectionInk.createLinearGradient(0,0,0,128);
for(const [stop,color] of [[0,'#526c93'],[.44,'#abc1cb'],[.51,'#efbb92'],[.62,'#5b7377'],[1,'#343d45']])reflectionSky.addColorStop(stop,color);
reflectionInk.fillStyle=reflectionSky;reflectionInk.fillRect(0,0,256,128);
const reflectionSource=new T.CanvasTexture(reflectionArt);reflectionSource.mapping=T.EquirectangularReflectionMapping;reflectionSource.colorSpace=T.SRGBColorSpace;
const reflectionFilter=new T.PMREMGenerator(gl),reflection=reflectionFilter.fromEquirectangular(reflectionSource);
scene.environment=reflection.texture;scene.environmentIntensity=.32;reflectionSource.dispose();reflectionFilter.dispose();
// Shared three-tone diffuse ramp. The set and the karts use the same ink/shade vocabulary.
const celRamp=new T.DataTexture(new Uint8Array([96,178,255]),3,1,T.RedFormat);
celRamp.minFilter=celRamp.magFilter=T.NearestFilter;celRamp.generateMipmaps=false;celRamp.needsUpdate=true;
const mats=new Map(),mat=color=>{if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color,flatShading:true}));return mats.get(color);};
const cube=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(1,1),tube=new T.CylinderGeometry(1,1,1,10), diamond=new T.OctahedronGeometry(1);
function mesh(group,geometry,color,x,y,z,w,h,d){const m=new T.Mesh(geometry,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;}
const box=(g,c,x,y,z,w,h,d)=>mesh(g,cube,c,x,y,z,w,h,d);
const orb=(g,c,x,y,z,w,h,d)=>mesh(g,ball,c,x,y,z,w,h,d);
const breakableFloorGroups=[];
const world=new T.Group(),living=new T.Group();scene.add(world,living);
const gagSigns=[],rubberProps=[],mapProps=new Map(),propInstances=[];
const goneProps=new Set(),builtWalls=new Map();
let clientWalls=[],destructionStamp='';
function setPiece(g,id){
 if(id===undefined)return g;
 if(!mapProps.has(id))mapProps.set(id,[]);
 mapProps.get(id).push(g);return g;
}
function trackInstance(mesh,i,id){
 if(id===undefined)return;
 const matrix=new T.Matrix4();mesh.getMatrixAt(i,matrix);propInstances.push({mesh,i,id,matrix});
}
function crookedSet(g,lean,curve=0){
 // Deform outward as the wall rises, leaving its grounded plan view intact.
 g.updateMatrix();
 g.matrix.multiply(new T.Matrix4().set(1,lean,0,0,0,1,0,0,0,curve,1,0,0,0,0,1));
 g.matrixAutoUpdate=false;
 g.matrixWorldNeedsUpdate=true;
}

const seaMat=new T.ShaderMaterial({
 uniforms:{time:{value:0},sunDir:{value:sunsetDirection},coast:{value:BOUNDS.map(e=>new T.Vector3(e.nx,e.nz,e.limit*SHORE_SCALE))}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`
 varying vec3 p;uniform float time;uniform vec3 sunDir;uniform vec3 coast[${BOUNDS.length}];
 void main(){
  vec2 q=p.xz,ray=q-cameraPosition.xz;
  float r=length(ray),edge=-180.;
  for(int i=0;i<${BOUNDS.length};i++)edge=max(edge,dot(q,coast[i].xy)-coast[i].z);
  vec2 heading=normalize(ray+vec2(.001)),sunward=normalize(sunDir.xz);
  float warm=smoothstep(-.30,.94,dot(heading,sunward));
  float t=time*.64, detail=1.-smoothstep(42.,140.,r);
  float waveA=dot(q,vec2(.48,.96))-t*.93, waveB=dot(q,vec2(-.76,1.47))+t*.57;
  float waveC=dot(q,vec2(.36,2.74))-t*.71;
  float da=1.-smoothstep(.28,1.45,fwidth(waveA)),db=1.-smoothstep(.25,1.35,fwidth(waveB)),dc=1.-smoothstep(.25,1.17,fwidth(waveC));
  vec3 wave=cos(vec3(waveA,waveB,waveC))*vec3(da,db,dc);
  vec3 n=normalize(vec3(dot(wave,vec3(.087,-.084,.046)),1.,dot(wave,vec3(.054,.082,.055))));
  vec3 view=normalize(cameraPosition-p);
  float fresnel=pow(1.-max(0.,dot(view,n)),4.);
  vec3 water=mix(vec3(.020,.265,.36),vec3(.045,.54,.49),(1.-smoothstep(1.,31.,edge))*.75);
  water*=.97+.05*da*sin(waveA*.36+sin(waveB*.28))+.039*detail*db*sin(waveB);
  water=mix(water,mix(vec3(.23,.26,.40),vec3(.70,.35,.28),warm),fresnel*.56);
  float spec=max(dot(n,normalize(view+sunDir)),0.);
  float field=pow(max(dot(heading,sunward),0.),11.)*smoothstep(0.,9.,r);
  float glints=pow(spec,135.)*.68+pow(spec,40.)*.30;
  water+=glints*field*vec3(.54,.28,.12)*(1.-smoothstep(97.,183.,r));
  float ripple=sin(waveA+sin(waveB*.43))+sin(waveC)*.36;
  float lace=smoothstep(.68,1.29,ripple)*(1.-smoothstep(.25,4.2,abs(edge-1.5)));
  float foam=(1.-smoothstep(.16,.73,abs(edge-1.12-.49*sin(waveA*.69))))*(.38+.52*smoothstep(-.45,.75,sin(waveB*.52)));
  water=mix(water,vec3(.55,.75,.67),clamp((foam+lace*.36)*detail*.71,0.,.7));
  vec3 farWater=mix(vec3(.39,.29,.393),vec3(.81,.387,.253),warm);
  water=mix(water,farWater,smoothstep(87.,174.,r));
  gl_FragColor=vec4(water,1.);
  #include <colorspace_fragment>
 }`
});
const seaInk=new T.Mesh(new T.PlaneGeometry(650,650),seaMat);
seaInk.rotation.x=-Math.PI/2;seaInk.position.y=-1.55;world.add(seaInk);
const deckPixels=new Uint8Array(DECK_N*DECK_N*4);
const deckMask=new T.DataTexture(deckPixels,DECK_N,DECK_N);
deckMask.minFilter=deckMask.magFilter=T.NearestFilter;deckMask.needsUpdate=true;
function cuttable(material){
 material.onBeforeCompile=shader=>{
  shader.uniforms.deckMask={value:deckMask};
  shader.vertexShader='varying vec2 deckXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndeckXZ=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='varying vec2 deckXZ;\nuniform sampler2D deckMask;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'vec2 tile=(deckXZ+65.)/5.;',
   'vec2 cut=texture2D(deckMask,(floor(tile)+.5)/26.).rg;',
   'if(cut.r>.5)discard;',
   'if(cut.g>.5){',
   ' vec2 q=fract(tile)-.5;',
   ' float theta=atan(q.y,q.x);',
   ' float branch=abs(sin(theta*4.+7.*length(q)+.42*sin(q.x*41.+q.y*23.)));',
   ' float crack=(1.-smoothstep(.055,.20,branch))*(1.-smoothstep(.37,.49,length(q)));',
   ' diffuseColor.rgb=mix(diffuseColor.rgb*.90,vec3(.07,.025,.045),crack*.94);',
   '}'
  ].join('\n'));
 };
 return material;
}
const cutSides=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
cutSides.visible=false;world.add(cutSides);
function syncDeck(removed,cracked){
 deckPixels.fill(0);
 for(const id of removed)if(id>=DECK_FIRST&&id<DECK_FIRST+DECK_N**2)deckPixels[(id-DECK_FIRST)*4]=255;
 for(const id of cracked)if(id>=DECK_FIRST&&id<DECK_FIRST+DECK_N**2)deckPixels[(id-DECK_FIRST)*4+1]=255;
 deckMask.needsUpdate=true;
 const xyz=[],colors=[],tints=[0x875438,0x996647,0x58384c,0x754931].map(x=>new T.Color(x));
 const tri=(a,b,c,t)=>{xyz.push(...a,...b,...c);const {r,g,b:blue}=tints[t];for(let i=0;i<3;i++)colors.push(r,g,blue);};
 for(const id of removed){
  if(id<DECK_FIRST||id>=DECK_FIRST+DECK_N**2)continue;
  const [x,z]=tileCenter(id),half=DECK_UNIT*.5;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   for(let k=0;k<10;k++){
    const at=-half+k*.5,ex=x+dx*half-dz*at,ez=z+dz*half+dx*at,ox=ex-dz*.5,oz=ez+dx*.5;
    if(!hasFloor((ex+ox)*.5+dx*.09,(ez+oz)*.5+dz*.09,removed))continue;
    const depth=-.77-((k*13+id)%7)*.08;
    tri([ex,0,ez],[ox,0,oz],[ex,depth,ez],k%4);
    tri([ox,0,oz],[ox,depth,oz],[ex,depth,ez],k%4);
    if(k%2===0)tri([ex,.014,ez],[ox,.014,oz],[(ex+ox)*.5-dx*.34,-.10,(ez+oz)*.5-dz*.34],k%4);
   }
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 cutSides.geometry.dispose();cutSides.geometry=geom;cutSides.visible=xyz.length>0;
}
function deckSurface(scale,y,material,artSpan=0){
 const shape=new T.Shape();
 OUTLINE.forEach(([x,z],i)=>i?shape.lineTo(x*scale,-z*scale):shape.moveTo(x*scale,-z*scale));
 shape.closePath();const geometry=new T.ShapeGeometry(shape);
 if(artSpan){
  const xy=geometry.attributes.position,uv=geometry.attributes.uv;
  for(let i=0;i<xy.count;i++)uv.setXY(i,(xy.getX(i)+artSpan*.5)/artSpan,(xy.getY(i)+artSpan*.5)/artSpan);
 }
 const m=new T.Mesh(geometry,cuttable(material));m.rotation.x=-Math.PI/2;m.position.y=y;world.add(m);
}
function deckRim(scale,y,h,color){
 for(const e of BOUNDS){
  const m=box(world,color,(e.x+e.u)*scale*.5,y,(e.z+e.v)*scale*.5,e.len*scale+.24,h,.42);
  m.rotation.y=-Math.atan2(e.v-e.z,e.u-e.x);
 }
}
const {canvas:pierTexture,ctx:pierInk}=paintedCanvas(1024,1024,textureBudget?1:surfaceScale);
const span=138,pp=v=>(v+span*.5)*1024/span,woodNoise=materialNoise(9013);
pierInk.fillStyle='#6d6255';pierInk.fillRect(0,0,1024,1024);
const plankColors=['#c28654','#bd7d52','#c58d61','#ad7454','#d0935a','#b87f60'];
for(let y=0;y<1024;y+=4.8){
 const shade=plankColors[Math.floor(woodNoise()*plankColors.length)];
 let x=-74+woodNoise()*70;
 while(x<1024){
  const length=48+woodNoise()*33;
  pierInk.fillStyle=woodNoise()<.28?plankColors[Math.floor(woodNoise()*plankColors.length)]:shade;
  pierInk.fillRect(x,y,length-.53,4.52);
  pierInk.fillStyle='rgba(255,222,175,.079)';pierInk.fillRect(x+.7,y+.20,length-1.8,.29);
  pierInk.fillStyle='rgba(63,44,34,.10)';pierInk.fillRect(x+.7,y+4.04,length-1.75,.27);
  for(let k=0;k<5;k++){
   const u=x+woodNoise()*(length-5),v=y+.62+woodNoise()*3.1,run=Math.min(x+length-1,u+4+woodNoise()*29);
   if(run<u)continue;
   pierInk.strokeStyle=k%3===0?'rgba(248,223,186,.095)':'rgba(61,52,47,.105)';
   pierInk.lineWidth=.21+woodNoise()*.19; pierInk.beginPath();pierInk.moveTo(u,v);
   pierInk.quadraticCurveTo((u+run)*.5,v+(woodNoise()-.5)*.73,run,v+(woodNoise()-.5)*.50);pierInk.stroke();
  }
  pierInk.fillStyle='rgba(48,46,42,.61)';
  for(const u of [x+1.7,x+length-2.15]) for(const v of [y+1.21,y+3.28]){
   pierInk.beginPath();pierInk.arc(u,v,.29,0,Math.PI*2);pierInk.fill();
  }
  if(woodNoise()<.16){
   const u=x+9+woodNoise()*(length-19),v=y+2.48;
   pierInk.strokeStyle='rgba(63,49,42,.14)';pierInk.lineWidth=.30;
   pierInk.beginPath();pierInk.ellipse(u,v,2+woodNoise()*3,.64,0,0,Math.PI*2);pierInk.stroke();
  }
  x+=length;
 }
}
// The raised docks use an unmarked timber sample with true repeated UVs;
// copying before the route paint keeps road markings off the planks.
const dockArt=document.createElement('canvas');
const dockResolution=pierTexture.width/1024;
dockArt.width=dockArt.height=256*dockResolution;
const dockInk=dockArt.getContext('2d');
dockInk.drawImage(pierTexture,0,0,dockArt.width,dockArt.height,0,0,dockArt.width,dockArt.height);
dockInk.fillStyle='rgba(159,88,39,.19)';dockInk.fillRect(0,0,dockArt.width,dockArt.height);
const dockMap=paintedTexture(dockArt);dockMap.wrapS=dockMap.wrapT=T.RepeatWrapping;
const dockFinish=new T.MeshStandardMaterial({map:dockMap,roughness:.94,metalness:0,envMapIntensity:.12});
function woodDeck(g,x,y,z,w,d){
 const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/18+.13,uv.getY(i)*d/18+.23);
 const m=new T.Mesh(geo,dockFinish);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);g.add(m);
}
const cord=(points,color,width,dash=[])=>{
 pierInk.save();pierInk.beginPath();points.forEach(([x,z],i)=>i?pierInk.lineTo(pp(x),pp(z)):pierInk.moveTo(pp(x),pp(z)));
 pierInk.strokeStyle=color;pierInk.lineWidth=width*1024/span;pierInk.lineCap='round';pierInk.lineJoin='round';
 pierInk.setLineDash(dash);pierInk.stroke();pierInk.restore();
};
const ring=OUTLINE.map(([x,z])=>[x*1.46,z*1.46]);
cord([...ring,ring[0]],'rgba(60,67,60,.30)',5.7);
cord([...ring,ring[0]],'rgba(246,203,133,.77)',.2,[10,9]);
const districtsPaint=[
 [[[-16,-36],[-18,-45],[-24,-49],[-31,-51]],'#daaa6f'],
 [[[37,-1],[44,1],[52,5],[58,6]],'#d88266'],
 [[[-15,36],[-9,45],[-4,53],[4,57]],'#e1bd6d'],
 [[[-36,0],[-43,-3],[-54,-3],[-59,-7]],'#7aa99c']
];
for(const [points,c] of districtsPaint){
 cord(points,'rgba(49,60,58,.34)',3.5);cord(points,c,.29,[13,7]);
}
for(const [i,d] of DISTRICTS.entries()){
 const [x,z]=d.point;
 pierInk.save();pierInk.translate(pp(x),pp(z));pierInk.rotate([0,Math.PI/2,Math.PI,-Math.PI/2][i]);
 pierInk.textAlign='center';pierInk.font='800 13px sans-serif';pierInk.fillStyle='#403f35';pierInk.fillRect(-68,-12,136,23);
 pierInk.fillStyle=d.color;pierInk.fillText(d.name.toUpperCase(),0,4,128);pierInk.restore();
}
for(const [x,z] of SHORE_PADS){
 pierInk.beginPath();pierInk.arc(pp(x),pp(z),17,0,Math.PI*2);pierInk.fillStyle='#477d75';pierInk.fill();
 pierInk.lineWidth=2;pierInk.strokeStyle='#f3d58e';pierInk.stroke();
}
// Stamp warm light into the deck art in world coordinates. Zero extra draw calls.
function deckLight(ctx,project,x,z,size,strength){
 const cx=project(x),cy=project(z),r=project(x+size)-cx;
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
 glow.addColorStop(0,'rgba(255,190,99,'+strength+')');
 glow.addColorStop(.38,'rgba(255,174,83,'+(strength*.45)+')');
 glow.addColorStop(1,'rgba(255,164,76,0)');
 ctx.fillStyle=glow;ctx.fillRect(cx-r,cy-r,2*r,2*r);
}
function deckShade(ctx,project,x,z,w,d,yaw,height){
 const u=sunsetDirection.x/sunsetDirection.y*height*.58;
 const v=sunsetDirection.z/sunsetDirection.y*height*.58;
 const co=Math.cos(yaw),si=Math.sin(yaw);
 const path=[[-w*.5,-d*.5,0],[w*.5,-d*.5,0],[w*.5,d*.5,0],[w*.5,d*.5,1],[-w*.5,d*.5,1],[-w*.5,-d*.5,1],[-w*.5,-d*.5,0]];
 const shade=ctx.createLinearGradient(project(x),project(z),project(x-u),project(z-v));
 shade.addColorStop(0,'rgba(40,40,72,.28)');shade.addColorStop(.45,'rgba(52,44,76,.17)');shade.addColorStop(1,'rgba(68,49,77,0)');
 ctx.beginPath();
 for(const [j,[i,k,f]] of path.entries()){
  const px=project(x+i*co+k*si-u*f),pz=project(z-i*si+k*co-v*f);
  if(j)ctx.lineTo(px,pz);else ctx.moveTo(px,pz);
 }
 ctx.closePath();ctx.fillStyle=shade;ctx.fill();
}
// Broad penumbra and a narrow foot shadow baked into the existing surface art.
// The rotated footprint follows each building; it adds no runtime draw calls.
function deckContact(ctx,project,x,z,w,d,yaw){
 ctx.save();ctx.translate(project(x),project(z));ctx.rotate(yaw);
 const unit=project(1)-project(0),u=w*unit,v=d*unit;
 ctx.shadowColor='rgba(28,35,51,.48)';ctx.shadowBlur=unit*.7;
 ctx.fillStyle='rgba(31,38,48,.30)';ctx.fillRect(-u/2,-v/2,u,v);
 ctx.shadowBlur=unit*.16;ctx.fillStyle='rgba(30,35,43,.35)';ctx.fillRect(-u/2,-v/2,u,v);ctx.restore();
}
for(const [x,z,w,d,yaw] of LANDMARKS.slice(0,10))deckShade(pierInk,pp,x,z,w,d,yaw,w>8?5.4:3.5);
for(const [x,z,w,d,a] of [[48,17,18,6,-Math.PI/2],[-48,-21,14,6,Math.PI/2],[26,-48,14,6,0],[-27,-46,7,5,0],[8,-47,7,5,0],[46,-9,7,5,-Math.PI/2],[-45,17,7,5,Math.PI/2]]){
 deckShade(pierInk,pp,x,z,w,d,a,4);deckContact(pierInk,pp,x,z,w,d,a);
}
const streetLights=[-40,40].flatMap(x=>[-30,-10,10,30].map(z=>[x,z]));
for(const [x,z] of streetLights)deckLight(pierInk,pp,x,z,4.9,.28);
for(const [x,z,r] of [[44,17,6.9],[-44,-21,6.1],[26,-44,6.4],[-9,40,5.2],[1,40,5.2],[-8,44,6.5]])deckLight(pierInk,pp,x,z,r,.24);
const pierMap=paintedTexture(pierTexture);
deckSurface(SHORE_SCALE,-.004,new T.MeshBasicMaterial({map:pierMap,color:0xf6dfc5}),span);

const {canvas:floorArt,ctx:ink}=paintedCanvas(1024,1024,surfaceScale),px=v=>(v+38.5)*1024/77;
// Broad painted color fields and tapered strokes read like ink instead of asphalt.
const roadNoise=materialNoise(8312);
ink.fillStyle='#6073ae';ink.fillRect(0,0,1024,1024);
const wash=ink.createLinearGradient(0,34,840,1024);
wash.addColorStop(0,'#6666a7');wash.addColorStop(.57,'#526aab');wash.addColorStop(1,'#8182b9');
ink.fillStyle=wash;ink.fillRect(0,0,1024,1024);
function inkPoly(target,pts,fill,outline=null,width=2){
 target.beginPath();
 pts.forEach(([x,y],i)=>i?target.lineTo(x,y):target.moveTo(x,y));target.closePath();
 target.fillStyle=fill;target.fill();
 if(outline){target.strokeStyle=outline;target.lineWidth=width;target.lineJoin='round';target.stroke();}
}
for(let n=0;n<38;n++){
 const u=roadNoise()*1024,v=roadNoise()*1024,w=17+roadNoise()*95,h=4+roadNoise()*19;
 ink.fillStyle=n%2?'rgba(186,185,235,.12)':'rgba(43,53,110,.13)';
 ink.beginPath();ink.moveTo(u-w,v+h*.18);ink.quadraticCurveTo(u-3,v-h,u+w,v-h*.35);
 ink.quadraticCurveTo(u+15,v+h*.38,u-w,v+h*.18);ink.fill();
}
let seed=197;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const stroke=(c,w,coords,dash=[])=>{
 ink.strokeStyle=c;ink.lineWidth=w;ink.setLineDash(dash);ink.beginPath();
 coords.forEach(([x,z],j)=>j?ink.lineTo(px(x),px(z)):ink.moveTo(px(x),px(z)));ink.stroke();ink.setLineDash([]);
};
const cream=0xffe9b1,red=0xd84e45,teal=0x259887,darkPier=0x463755,wood=0xbc7850;
function drawnLoop(ctx,points){
 ctx.beginPath();const last=points.at(-1),first=points[0];
 ctx.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],[u,v]=points[(i+1)%points.length];
  ctx.quadraticCurveTo(x,z,(x+u)/2,(z+v)/2);
 }
 ctx.closePath();
}
const circuit=OUTLINE.flatMap(([x,z],i)=>{
 const [u,v]=OUTLINE[(i+1)%OUTLINE.length];
 return [[x*.958,z*.958],[(x*.75+u*.25)*.958,(z*.75+v*.25)*.958],[(x*.25+u*.75)*.958,(z*.25+v*.75)*.958]].map(p=>p.map(px));
});
function circuitLine(color,width,dash=[]){
 drawnLoop(ink,circuit);ink.strokeStyle=color;ink.lineCap='round';ink.lineJoin='round';ink.lineWidth=width;
 ink.setLineDash(dash);ink.stroke();ink.setLineDash([]);
}
circuitLine('#30274f',62);circuitLine('#ffe2a7',52);circuitLine('#ef6474',43,[30,29]);
circuitLine('#3c4d78',8);
for(const [x,z,a,num,name,color] of [
 [-23,-32,0,'01','LIGHTHOUSE','#e26079'],[29,-26,Math.PI/2,'02','ARCADE','#287c86'],
 [22,29,Math.PI,'03','MIDWAY','#be5585'],[-28,23,-Math.PI/2,'04','MARINA','#287c86']
]){
 ink.save();ink.translate(px(x),px(z));ink.rotate(a-.035);
 inkPoly(ink,[[-54,-22],[-41,-33],[39,-30],[54,-10],[42,30],[-49,31]],color,'#332b50',5);
 ink.fillStyle='#ffedb0';ink.textAlign='center';ink.font='900 italic 30px Georgia';ink.fillText(num,0,0);
 ink.font='900 10px sans-serif';ink.fillText(name,0,17);ink.restore();
}
// Big cream-and-coral scalloped hazard islands give every solid prop a readable base.
const hazards=['#d86ab0','#ef6973','#2eaaae','#f0a557','#d86ab0','#ef6973','#2eaaae'];
for(const [i,[x,z,w,d]] of BLOCKS.entries()){
 ink.save();ink.translate(px(x),px(z));const u=w*13.3+26,v=d*13.3+26;
 ink.beginPath();ink.roundRect(-u*.5,-v*.5,u,v,Math.min(22,v*.24,u*.24));ink.lineJoin='round';
 ink.fillStyle='#414169';ink.fill();ink.lineWidth=7;ink.strokeStyle='#302b53';ink.stroke();
 ink.lineWidth=4;ink.strokeStyle='#ffdd98';ink.stroke();
 ink.strokeStyle=hazards[i];ink.lineWidth=3;ink.setLineDash([9,11]);ink.stroke();ink.restore();
}
function brushArrow(x,z,a,color){
 ink.save();ink.translate(px(x),px(z));ink.rotate(a);
 inkPoly(ink,[[-37,-9],[-4,-12],[-8,-27],[36,-4],[31,4],[-9,23],[-5,8],[-38,10]],color,'#363552',4);
 ink.strokeStyle='#fff0bf';ink.lineWidth=2;ink.beginPath();ink.moveTo(-27,-4);ink.quadraticCurveTo(-12,-10,10,-7);ink.stroke();
 ink.restore();
}
for(const [x,z,a,c] of [
 [-32,-16,-Math.PI/2,'#ffe2a6'],[-32,-10,-Math.PI/2,'#f59695'],[31,13,Math.PI/2,'#ffe2a6'],
 [31,6,Math.PI/2,'#8bdbc9'],[7,29,0,'#ffe2a6'],[-1,29,0,'#f59695'],[-4,-30,Math.PI,'#ffe2a6'],[5,-30,Math.PI,'#8bdbc9']
])brushArrow(x,z,a,c);
for(const [x,z] of PADS){
 ink.beginPath();ink.arc(px(x),px(z),32,0,Math.PI*2);ink.fillStyle='#368983';ink.fill();ink.strokeStyle='#fff0b4';ink.lineWidth=4;ink.stroke();
 ink.fillStyle='#d3ca9d';ink.save();ink.translate(px(x),px(z));ink.rotate(Math.PI/4);ink.fillRect(-10,-10,20,20);ink.fillStyle='#628974';ink.fillRect(-7,-7,14,14);ink.restore();
 for(let j=0;j<4;j++){const a=j*Math.PI/2;stroke('#e5ddb5',3,[[x+Math.sin(a)*2.45,z+Math.cos(a)*2.45],[x+Math.sin(a)*2.8,z+Math.cos(a)*2.8]]);}
}
for(const z of [-20,20])for(let i=0;i<12;i++){
 ink.fillStyle=i%2?'#ffecaf':'#41426f';
 ink.fillRect(px(-7)+i*16,px(z),16,10);ink.fillRect(px(-7)+(11-i)*16,px(z)+10,16,10);
}
for(const [x,z,a] of [[0,-32,Math.PI],[0,32,0],[-31,3,Math.PI/2],[31,-3,-Math.PI/2]]){
 ink.save();ink.translate(px(x),px(z));ink.rotate(a-.025);inkPoly(ink,[[-154,-27],[147,-25],[139,22],[-143,20]],'#287b80','#322746',4);
 ink.fillStyle='#e9ddba';ink.textAlign='center';ink.font='bold italic 26px Georgia';ink.fillText(x?'KEEP MOVING':'PALM POINT DERBY',0,5);
 ink.fillStyle='#878978';for(let j=0;j<29;j++){const x=(j*43)%281-139;ink.fillRect(x,(j*13)%35-21,2+j%6,1+j%2);}
 ink.restore();
}
// Two printed-looking murals are part of the pavement, not additional obstacles.
function posterMark(x,z,turn,version){
 const {canvas,ctx:m}=paintedCanvas(192,120,textureBudget?4:6); m.save();m.translate(96,60);
 const path=(c,f)=>{m.beginPath();f(m);m.fillStyle=c;m.fill();};
 const oval=(c,x,y,rx,ry)=>path(c,m=>m.ellipse(x,y,rx,ry,0,0,Math.PI*2));
 const ivory='#ffe8af',surf='#60bcac',deep='#2e6b7a',salmon='#ef7b77',tan='#f3b878';
 m.globalAlpha=.83;m.fillStyle=deep;m.fillRect(-96,-60,192,120);
 m.strokeStyle=ivory;m.lineWidth=2;m.strokeRect(-91,-55,182,110);
 m.save();m.beginPath();m.rect(-89,-53,178,106);m.clip();
 if(version===0){
  oval(tan,43,-11,24,24);
  path(surf,p=>{p.moveTo(-90,23);p.bezierCurveTo(-17,26,8,-38,64,-21);p.bezierCurveTo(18,-15,37,14,91,16);p.lineTo(93,54);p.lineTo(-91,54);p.closePath();});
  path(ivory,p=>{p.moveTo(-90,30);p.bezierCurveTo(-7,31,13,-34,66,-22);p.bezierCurveTo(23,-9,26,13,91,20);p.bezierCurveTo(22,21,12,-2,19,-13);p.bezierCurveTo(-13,15,-42,32,-90,35);p.closePath();});
  path(ivory,p=>{p.moveTo(-45,-14);p.quadraticCurveTo(-37,-25,-27,-17);p.quadraticCurveTo(-17,-27,-9,-21);p.quadraticCurveTo(-18,-21,-26,-13);p.quadraticCurveTo(-37,-18,-45,-14);});
 }else{
  oval(tan,-33,-10,32,29);
  path(surf,p=>{p.moveTo(-89,13);p.bezierCurveTo(-43,5,-12,35,29,19);p.bezierCurveTo(57,6,68,10,89,17);p.lineTo(89,54);p.lineTo(-89,54);p.closePath();});
  path(ivory,p=>{p.moveTo(-44,23);p.bezierCurveTo(-33,10,-19,3,-3,7);p.bezierCurveTo(3,-11,19,-24,56,-29);p.bezierCurveTo(40,-18,31,-9,31,1);p.bezierCurveTo(57,-7,64,-1,70,2);p.lineTo(46,12);p.bezierCurveTo(39,25,9,31,-15,27);p.quadraticCurveTo(-36,29,-44,23);});
  m.strokeStyle=deep;m.lineWidth=2;m.beginPath();m.moveTo(8,12);m.quadraticCurveTo(33,3,45,0);m.stroke();
  path(salmon,p=>{p.moveTo(54,6);p.lineTo(77,9);p.lineTo(60,14);p.closePath();});
  oval(deep,52,6,2,2);
 }
 m.restore();
 m.fillStyle=ivory;m.font='italic bold 20px Georgia';m.textAlign='left';
 m.fillText(version?'GULL CLUB':'HIGH TIDE',-78,-26);
 m.font='bold 9px Georgia';m.fillText(version?'PALM POINT PIER':'COASTAL MOTOR CLUB',-77,45);
 m.globalAlpha=.35;m.fillStyle='#a0a090';
 for(let n=0;n<111;n++){const xx=(n*87)%176-87,yy=(n*49)%106-53;m.fillRect(xx,yy,1+(n%4),.6+(n%3));}
 m.restore();
 const resolution=77/1024;
 const decal=new T.Mesh(new T.PlaneGeometry(192*resolution,120*resolution),new T.MeshBasicMaterial({
  map:paintedTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }));
 decal.rotation.set(-Math.PI/2,0,-turn);decal.position.set(x,.017,z);decal.renderOrder=-1;world.add(decal);
}
posterMark(-13.7,7,0,0);posterMark(13.7,-7,Math.PI,1);
// Long, printed shadows tie the derby barriers to the afternoon light.

const ground=paintedTexture(floorArt);
deckSurface(1,.002,new T.MeshBasicMaterial({map:ground,color:0xf1e9f5}),77);

const pole=(g,c,x,y,z,r,h)=>mesh(g,tube,c,x,y,z,r,h,r);
const cone=(g,c,x,y,z,r0,r1,h,sides=10)=>{
 const geo=new T.CylinderGeometry(r1,r0,h,sides);
 return mesh(g,geo,c,x,y,z,1,1,1);
};
const sign=(g,words,x,y,z,w,h,face=0,fg='#f6e7bc',bg='#365b56')=>{
 const {canvas,ctx:p}=paintedCanvas(512,128,2);
 const shopStyle=words.length>10;
 const edge=(ox=0,oy=0)=>{
  p.beginPath();p.moveTo(13+ox,39+oy);p.quadraticCurveTo(40+ox,22+oy,30+ox,8+oy);
  p.quadraticCurveTo(229+ox,-1+oy,482+ox,13+oy);p.quadraticCurveTo(476+ox,33+oy,502+ox,38+oy);
  p.lineTo(485+ox,111+oy);p.quadraticCurveTo(248+ox,104+oy,22+ox,114+oy);p.closePath();
 };
 edge(2,7);p.fillStyle='#30243f';p.fill();edge();p.fillStyle=bg;p.fill();
 p.strokeStyle='#2e233d';p.lineWidth=8;p.lineJoin='round';p.stroke();
 p.save();p.translate(256,61);p.scale(.947,.81);p.translate(-256,-61);
 edge();p.strokeStyle=fg;p.lineWidth=2.5;p.globalAlpha=.82;p.stroke();p.restore();
 p.font=shopStyle?'900 italic 49px Georgia':'900 italic 57px Georgia';p.textBaseline='middle';
 const chars=[...words], widths=chars.map(c=>p.measureText(c).width),sum=widths.reduce((a,b)=>a+b,0)+chars.length*.8;
 p.save();p.translate(256,64);p.scale(Math.min(1,410/sum),1);
 let at=-sum/2;
 chars.forEach((c,i)=>{
  p.save();p.translate(at,2.7*Math.sin(i*1.65+words.length));p.rotate(.045*Math.sin(i*2.2));
  p.strokeStyle='#37283f';p.lineWidth=6;p.strokeText(c,1.6,2.2);p.fillStyle=fg;p.fillText(c,0,0);p.restore();at+=widths[i]+.8;
 });
 p.restore();
 p.strokeStyle=fg;p.globalAlpha=.36;p.lineWidth=1.5;
 for(let i=0;i<14;i++){const u=56+i*29,v=i%2?27:93;p.beginPath();p.moveTo(u,v);p.lineTo(u+5+i%3,v-1.8);p.stroke();}
 const texture=paintedTexture(canvas), m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,alphaTest:.42}));
 m.position.set(x,y,z);m.rotation.y=face;g.add(m);return m;
};
const shoreMeshes=Array.from({length:5},()=>{
 const m=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xffffff,flatShading:true}),RAILS.length);
 m.frustumCulled=false;world.add(m);return m;
});
const shorePose=new T.Object3D();
for(const [n,e] of RAILS.entries()){
 const tint=(e.i+e.j)%2?0xd96a72:0x45a795;
 const parts=[
  [0x675441,e.x,-.49,e.z,e.w+.05,.94,.42],
  [0x493459,e.x+e.nx*.42,.25,e.z+e.nz*.42,e.w+.06,.52,.89],
  [tint,e.x+e.nx*.42,.66,e.z+e.nz*.42,e.w+.06,.35,.87],
  [cream,e.x+e.nx*.42,.87,e.z+e.nz*.42,e.w+.06,.11,.89],
  [darkPier,e.x+e.nx*.40+Math.cos(e.yaw)*e.w*.47,.38,e.z+e.nz*.40-Math.sin(e.yaw)*e.w*.47,.24,.81,.94],
 ];
 for(const [i,[color,x,y,z,w,h,d]] of parts.entries()){
  const m=shoreMeshes[i];shorePose.position.set(x,y,z);shorePose.rotation.y=e.yaw;shorePose.scale.set(w,h,d);
  shorePose.updateMatrix();m.setMatrixAt(n,shorePose.matrix);m.setColorAt(n,new T.Color(color));trackInstance(m,n,e.id);
 }
}

const barrierSponsors=[
 ['BRAKE-ISH','Stopping is a suggestion.','AUTO REPAIR', '#a24232','#f8e5af','#e5a050','wheel'],
 ['LOW TIDE FRIES','Ask for the dry ones.','PIER SNACKS','#f4d58b','#693a31','#b84b36','fries'],
 ['GULL GUARD','We cover theft by bird.','PIER INSURANCE','#365d72','#f4e7bd','#e29a51','bird'],
 ['WAVE GOODBYE','One-way boat rentals.','THE MARINA','#e6cba0','#305f61','#cb734a','boat'],
 ['QUARTER EATER','Insert coin. Regret instantly.','PALM POINT ARCADE','#423253','#ffe8bd','#dc7854','coin'],
 ['EXTRA MEDIUM','One size fits nobody.','BOARDWALK T-SHIRTS','#2c645d','#fbe9b4','#d99454','shirt'],
 ['RUST-O-RAMA','Patina sold separately.','USED KART PARTS','#973f37','#f9e3b4','#e8af61','bolt']
];
const adTextures=[];
function drawBarrierAd(s){
 const [name,tag,category,bg,fg,spot,mark]=s;
 const {canvas,ctx:p}=paintedCanvas(768,128,2);

 const line=(c,w,f)=>{p.beginPath();f(p);p.strokeStyle=c;p.lineWidth=w;p.lineCap='round';p.lineJoin='round';p.stroke();};
 const shape=(c,f)=>{p.beginPath();f(p);p.fillStyle=c;p.fill();};
 const dot=(c,x,y,r)=>shape(c,p=>p.arc(x,y,r,0,Math.PI*2));
 p.fillStyle=bg;p.fillRect(0,0,768,128);
 p.strokeStyle=fg;p.globalAlpha=.70;p.lineWidth=2;p.strokeRect(8,8,752,112);p.globalAlpha=1;
 p.fillStyle=spot;p.fillRect(16,16,5,96);p.fillRect(747,16,5,96);
 p.save();p.translate(74,65);
 dot(fg,0,0,41);dot(bg,0,0,37);dot(spot,0,0,32);dot(bg,0,0,28);
 if(mark==='wheel'){
  dot(fg,0,0,20);dot(bg,0,0,14);dot(spot,0,0,6);
  for(let n=0;n<3;n++){let a=n*Math.PI*2/3;line(fg,4,p=>{p.moveTo(Math.sin(a)*5,Math.cos(a)*5);p.lineTo(Math.sin(a)*15,Math.cos(a)*15);});}
 }else if(mark==='fries'){
  for(let n=0;n<4;n++){p.save();p.rotate((n-1.5)*.17);p.fillStyle=fg;p.fillRect(-14+n*8,-22+(n%2)*4,6,22);p.restore();}
  shape(spot,p=>{p.moveTo(-17,-4);p.lineTo(18,-4);p.lineTo(13,20);p.lineTo(-12,20);p.closePath();});
 }else if(mark==='bird'){
  shape(fg,p=>{p.moveTo(-24,-1);p.quadraticCurveTo(-10,-20,1,-3);p.quadraticCurveTo(12,-19,24,-5);p.quadraticCurveTo(12,-8,1,7);p.quadraticCurveTo(-9,-7,-24,-1);});
  line(spot,3,p=>{p.moveTo(-16,14);p.quadraticCurveTo(0,9,14,14);});
 }else if(mark==='boat'){
  shape(fg,p=>{p.moveTo(1,-22);p.lineTo(1,8);p.lineTo(20,8);p.closePath();});
  shape(spot,p=>{p.moveTo(-3,-16);p.lineTo(-3,8);p.lineTo(-17,8);p.closePath();});
  shape(fg,p=>{p.moveTo(-23,12);p.lineTo(23,12);p.lineTo(15,20);p.lineTo(-15,20);p.closePath();});
 }else if(mark==='coin'){
  dot(spot,0,0,22);dot(fg,0,0,17);dot(spot,0,0,14);
  line(bg,4,p=>{p.moveTo(-7,-7);p.quadraticCurveTo(-9,-14,4,-12);p.quadraticCurveTo(14,-9,2,-1);p.lineTo(-6,8);p.lineTo(8,8);});
 }else if(mark==='shirt'){
  shape(fg,p=>{p.moveTo(-9,-18);p.lineTo(-24,-9);p.lineTo(-20,3);p.lineTo(-13,0);p.lineTo(-13,20);p.lineTo(13,20);p.lineTo(13,0);p.lineTo(20,3);p.lineTo(24,-9);p.lineTo(9,-18);p.quadraticCurveTo(0,-10,-9,-18);});
  p.fillStyle=spot;p.fillRect(-9,5,18,4);
 }else{
  shape(spot,p=>{p.moveTo(5,-24);p.lineTo(-16,3);p.lineTo(-3,3);p.lineTo(-8,22);p.lineTo(17,-7);p.lineTo(4,-7);p.closePath();});
 }
 p.restore();
 p.textAlign='left';p.textBaseline='alphabetic';p.fillStyle=fg;p.font='bold 16px Georgia';p.fillText(category,130,27);
 p.font=(mark==='fries'?'italic ':'')+'900 64px Georgia';
 p.fillStyle=spot;p.fillText(name,132,80,604);
 p.fillStyle=fg;p.fillText(name,130,78,604);
 p.font='bold 28px Georgia';p.fillText(tag,132,110,604);
 // Scuffed paint collects at the edges; keep the driving-distance lettering intact.
 p.globalAlpha=.32;p.fillStyle=bg;
 for(let n=0;n<74;n++){const y=n%2?10+(n*7)%7:116+(n*3)%6;p.fillRect(12+(n*193)%742,y,3+n%11,1+n%2);}
 p.globalAlpha=.12;
 for(let n=0;n<36;n++)p.fillRect(25+(n*193)%710,20+(n*61)%88,1+n%3,1);
 p.globalAlpha=1;
 return canvas;
}
function barrierAd(i,x,y,z,w,h,yaw){
 if(!adTextures[i]){
  const tex=paintedTexture(drawBarrierAd(barrierSponsors[i]));

  adTextures[i]=new T.MeshBasicMaterial({map:tex});
 }
 const sign=new T.Mesh(new T.PlaneGeometry(w,h),adTextures[i]);
 sign.position.set(x,y,z);sign.rotation.y=yaw;world.add(sign);rubberProps[i].g.attach(sign);sign.rotation.z=(yaw>0?-1:1)*.065;
}
// Each obstacle keeps exactly the same gameplay footprint. Soft silhouettes
// and inked color blocks are attached to the existing squash-and-stretch pivots.
const candyRing=new T.TorusGeometry(1,.29,7,14);
const bumperInks=[0x433254,0x563453,0x335173];
function softBarrierPart(g,c,w,h,d,x,y,z,r=.17){
 const hw=w*.5,hh=h*.5,k=Math.min(r,hw*.5,hh*.83),s=new T.Shape();
 s.moveTo(-hw+k,-hh);s.quadraticCurveTo(-hw,-hh,-hw,-hh+k);
 s.lineTo(-hw,hh-k);s.quadraticCurveTo(-hw,hh,-hw+k,hh);s.lineTo(hw-k,hh);
 s.quadraticCurveTo(hw,hh,hw,hh-k);s.lineTo(hw,-hh+k);
 s.quadraticCurveTo(hw,-hh,hw-k,-hh);s.closePath();
 const bevel=Math.min(.06,d*.14),depth=d-2*bevel;
 const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});
 geo.translate(x,y,z-depth*.5);
 const m=new T.Mesh(geo,mat(c));g.add(m);return m;
}
const bumperDecals=new Map();
// Merge identical decal quads per obstacle, keeping their parent spring motion.
function batchBumperBadges(g){
 const groups=new Map(),v=new T.Vector3();
 for(const m of [...g.children]){
  if(!m.userData.bumperBadge)continue;
  m.updateMatrix();
  const out=groups.get(m.material)||{p:[],uv:[]};groups.set(m.material,out);
  const a=m.geometry.attributes;
  for(let i=0;i<m.geometry.index.count;i++){
   const j=m.geometry.index.getX(i);v.fromBufferAttribute(a.position,j).applyMatrix4(m.matrix);
   out.p.push(v.x,v.y,v.z);out.uv.push(a.uv.getX(j),a.uv.getY(j));
  }
  m.removeFromParent();m.geometry.dispose();
 }
 for(const [material,{p,uv}] of groups){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.add(new T.Mesh(geo,material));
 }
}
function bumperFace(g,x,y,z,face,style,width,height){
 if(!bumperDecals.has(style)){
 const {canvas,ctx:p}=paintedCanvas(192,112,2),dark='#442746',paper='#ffefb6';
 const ellipse=(x,y,a,b,c,stroke=null)=>{
  p.beginPath();p.ellipse(x,y,a,b,0,0,Math.PI*2);p.fillStyle=c;p.fill();
  if(stroke){p.lineWidth=4;p.strokeStyle=stroke;p.stroke();}
 };
 if(style==='chevron'){
  for(let i=0;i<3;i++){
   const x=2+i*61;
   inkPoly(p,[[x+9,13],[x+38,14],[x+60,55],[x+38,99],[x+8,99],[x+33,55]],paper,dark,5);
  }
 }else{
  ellipse(96,56,83,50,style==='crate'?'#f6bd65':'#fff0b0',dark);
  if(style==='crate'){
   p.strokeStyle='#a55e5b';p.lineWidth=4;
   for(const yy of [37,62,83]){p.beginPath();p.moveTo(32,yy);p.quadraticCurveTo(78,yy-7,153,yy+2);p.stroke();}
   inkPoly(p,[[57,78],[139,30],[151,44],[69,88]],'#ffe6a3',dark,5);
  }else{
   ellipse(74,47,15,21,paper,dark);ellipse(116,43,16,22,paper,dark);
   ellipse(79,49,5,9,dark);ellipse(122,44,5,9,dark);
   p.beginPath();p.moveTo(70,76);p.quadraticCurveTo(101,97,129,69);p.lineWidth=6;p.strokeStyle=dark;p.stroke();
   ellipse(55,69,10,5,'#ed806e');ellipse(137,65,9,5,'#ed806e');
  }
 }
 bumperDecals.set(style,new T.MeshBasicMaterial({map:paintedTexture(canvas),alphaTest:.40}));
 }
 const m=new T.Mesh(new T.PlaneGeometry(width,height),bumperDecals.get(style));
 m.position.set(x,y,z);m.rotation.y=face;m.userData.bumperBadge=true;g.add(m);
}
function rubberCritter(g,k,tint){
 const egg=(c,x,y,z,w,h,d)=>orb(g,c,x*k,y*k,z*k,w*k,h*k,d*k);
 egg(0x462f54,0,0,0,.68,.38,.19);egg(tint,0,.011,.08,.61,.33,.17);
 for(const s of [-1,1]){
  egg(0x523556,s*.24,.17,0,.12,.30,.105);
  egg(0xffedb8,s*.24,.31+(s===1?.076:0),.15,s===1?.20:.15,s===1?.25:.19,.145);
  egg(0x352943,s*.24+.045,.31+(s===1?.051:0),.276,.072,.108,.058);
  egg(0xfff7dc,s*.24+.018,.372+(s===1?.045:0),.317,.025,.036,.019);
 }
 egg(0x492d52,.052,-.084,.222,.228,.101,.051);
 egg(0xffe2aa,.019,-.058,.263,.102,.040,.020);
 egg(0xe55d88,.112,-.113,.262,.095,.026,.019);
}
function raceBarrier(idx,x,z,w,d){
 const g=new T.Group();g.position.set(x,0,z);world.add(g);
 rubberProps.push({g,x,z,w,d,hit:-1});setPiece(g,idx);
 const long=w>d,length=Math.max(w,d),depth=Math.min(w,d);
 g.rotation.y=long?0:Math.PI/2;
 const base=bumperInks[idx%3];
 softBarrierPart(g,base,length-.14,.25,depth-.15,0,.16,0,.22);
 if(idx===0||idx===6){
  // Taffy-colored rubber stacks with staggered silhouettes and painted rings.
  const n=Math.ceil(length/1.33),pitch=length/n;
  // Leave the center open. The previous tall solid insert visibly cut through the rings.
  softBarrierPart(g,base,length-.22,.48,depth-.50,0,.35,0,.22);
  const colors=idx===0?[0xe06f96,0x9762b1,0xca84bd,0x885da2]:[0x49ad9d,0x59c2b9,0x5a82b0,0x68a7b4];
  for(let i=0;i<n;i++)for(const side of [-1,1])for(let level=0;level<2;level++){
   const tire=new T.Mesh(candyRing,mat(colors[(i+level*2)%4])),f=i*4.3+level*1.4;
   tire.position.set(-length*.5+pitch*(i+.5)+.043*Math.sin(f),.34+level*.48+.030*Math.sin(f),side*depth*.248);
   tire.rotation.set(Math.PI*.5+.115*Math.sin(f),.045*Math.cos(f),.035*Math.sin(f));
   tire.scale.set(pitch*.365,depth*.175,.78);g.add(tire);
   if(level===1&&(i+1)%3===0){
    const tag=box(g,0xffdd9d,tire.position.x,.88,side*(depth*.475),.16,.15,.045);tag.rotation.z=.12*Math.sin(f);
   }
  }
  // A real sculpted face on a low carnival medallion, not a flat label.
  for(const side of [-1,1]){
   const mask=new T.Group();mask.rotation.y=side>0?0:Math.PI;mask.position.set(0,.60,side*(depth*.47));g.add(mask);
   rubberCritter(mask,1.05,idx===0?0xf58eaa:0x66c5ae);
  }
  return false;
 }
 if(idx===1||idx===5){
  // Inflated parade bumpers, in alternating offset panels rather than concrete.
  const n=Math.ceil(length/3.3),pitch=length/n;
  for(let i=0;i<n;i++){
   const u=-length*.5+pitch*(i+.5),bump=(i%2===0?.1:-.01),shade=i%2?0xf8a753:0xea6c77;
   softBarrierPart(g,base,pitch-.10,1.16+bump,depth-.13,u,.71,0,.24);
   softBarrierPart(g,shade,pitch-.35,.90+bump,depth-.05,u,.73,0,.19);
   for(const side of [-1,1]){
    box(g,0xffca85,u,1.14+bump*.5,side*(depth*.482),pitch-.69,.077,.06).rotation.z=(i%2?-.016:.021);
    if(i%3===1){
     const mask=new T.Group();mask.position.set(u,.64,side*(depth*.485));mask.rotation.y=side>0?0:Math.PI;g.add(mask);
     rubberCritter(mask,.92,i%2?0xffb95e:0xf37585);
    }else bumperFace(g,u,.70,side*(depth*.516),side>0?0:Math.PI,'chevron',pitch*.62,.61);
   }
  }
  return false;
 }
 // Cartoon shipping blocks, with contrasting taped corners and painted badges.
 const n=Math.ceil(length/2.75),pitch=length/n;
 const colors=idx===2?[0x39afaa,0x56bbb1]:idx===3?[0xf1ab60,0xe88a52]:[0xe977a2,0xcb72ac];
 for(let i=0;i<n;i++){
  const u=-length*.5+pitch*(i+.5),h=(i%2?.97:1.12);
  softBarrierPart(g,base,pitch-.08,h+.09,depth-.12,u,h*.5+.13,0,.15);
  softBarrierPart(g,colors[i%2],pitch-.29,h-.08,depth-.01,u,h*.5+.17,0,.14);
  for(const side of [-1,1]){
   for(const end of [-1,1]){
    const strap=box(g,0xffd691,u+end*pitch*.33,h*.53+.09,side*(depth*.486),.21,h-.16,.052);
    strap.rotation.z=.11*end;
   }
   if(i!==Math.floor(n/2))bumperFace(g,u,h*.51+.07,side*(depth*.51),side>0?0:Math.PI,'crate',pitch*.46,.61);
  }
  const cap=box(g,0xffd391,u,h+.132,0,.22,.045,depth-.20);cap.rotation.y=.075*Math.sin(i*2.1);
  const end=i===0?-1:i===n-1?1:0;
  if(end){
   const pad=new T.Group();pad.rotation.y=end*Math.PI*.5;pad.position.set(end*(length*.5-.04),0,0);g.add(pad);
   softBarrierPart(pad,colors[i%2],depth-.47,h-.18,.135,0,h*.5+.11,-.072,.22);
   const tip=new T.Color(colors[i%2]).lerp(new T.Color(0xffe8b8),.58);
   softBarrierPart(pad,tip,(depth-.38)*.74,.09,.11,0,h*.76+.14,-.015,.038);
  }
 }
 return true;
}
for(const [idx,[x,z,w,d]] of BLOCKS.entries()){
 const hasAds=raceBarrier(idx,x,z,w,d),long=w>d;
 if(!hasAds)continue;
 if(long){
  const panel=Math.min(3.4,w-1.04);
  barrierAd(idx,x,.72,z+d/2+.14,panel,.52,0);
  barrierAd(idx,x,.72,z-d/2-.14,panel,.52,Math.PI);
 }else{
  const panel=Math.min(3.4,d-1.02);
  barrierAd(idx,x+w/2+.14,.72,z,panel,.52,Math.PI/2);
  barrierAd(idx,x-w/2-.14,.72,z,panel,.52,-Math.PI/2);
  if(idx===4){
   barrierAd(idx,x,.72,z+d/2+.14,3,.52,0);
   barrierAd(idx,x,.72,z-d/2-.14,3,.52,Math.PI);
  }
 }
}
for(const [x,z,a] of [[-3,-45,0],[3,45,Math.PI],[-45,4,Math.PI/2],[45,-4,-Math.PI/2]]){
 const pier=new T.Group();pier.position.set(x,0,z);pier.rotation.y=a;world.add(pier);breakableFloorGroups.push(pier);
 box(pier,wood,0,-.23,-3,33,.49,13);woodDeck(pier,0,.057,-3,32.8,12.98);
 for(let k=0;k<15;k++){box(pier,k%3?0xb78454:0xa6754c,0,.026,-9+k*.91,32.8,.055,.89);}
 for(const side of [-1,1])for(let n=-3;n<=3;n++){
  const px=n*4.70;pole(pier,darkPier,px,-1.09,side<0?-9.25:2.75,.20,2.17);
  if(side<0)box(pier,cream,px,.066,-9.21,.35,.04,.36);
 }
 box(pier,wood,0,.061,-9.19,32.2,.04,.15);
 box(pier,wood,0,.061,-8.94,32.2,.04,.14);
}
// Authored profiles, rather than scaled primitive blocks, carry the hero forms.
function craftedShell(g,color,w,h,d){
 const s=new T.Shape(),r=.16;
 s.moveTo(-w/2+r,0);s.lineTo(w/2-r,0);s.quadraticCurveTo(w/2,0,w/2,r);
 s.lineTo(w/2,h-r);s.quadraticCurveTo(w/2,h,w/2-r,h);s.lineTo(-w/2+r,h);
 s.quadraticCurveTo(-w/2,h,-w/2,h-r);s.lineTo(-w/2,r);s.quadraticCurveTo(-w/2,0,-w/2+r,0);
 const geo=new T.ExtrudeGeometry(s,{depth:d-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.055,bevelSegments:1,steps:1,curveSegments:3});
 geo.translate(0,0,-d/2+.06);const m=new T.Mesh(geo,mat(color));g.add(m);return m;
}
function seamedRoof(g,color,w,h,d){
 const s=new T.Shape(),e=d/2;
 s.moveTo(-e,h);s.quadraticCurveTo(-e-.08,h+.35,-e+.19,h+.32);
 s.quadraticCurveTo(-e*.47,h+.20,0,h+1.12);
 s.quadraticCurveTo(e*.47,h+.20,e-.19,h+.32);
 s.quadraticCurveTo(e+.08,h+.35,e,h);
 s.quadraticCurveTo(e*.47,h-.02,0,h+.88);
 s.quadraticCurveTo(-e*.47,h-.02,-e,h);s.closePath();
 const add=(width,x,c)=>{const geo=new T.ExtrudeGeometry(s,{depth:width,bevelEnabled:false,curveSegments:3,steps:1});
 const m=new T.Mesh(geo,mat(c));m.rotation.y=-Math.PI/2;m.position.x=x+width/2;g.add(m);};
 add(w,0,color);
 const seam=new T.Color(color).multiplyScalar(.78);
 for(let x=-w/2+.35;x<w/2;x+=.84)add(.035,x,seam);
}
function facadeCraft(g,w,h,d,body){
 const shade=new T.Color(body).multiplyScalar(.76),highlight=new T.Color(body).lerp(new T.Color(cream),.14);
 // Overlapping clapboards run around the side walls, with shadow at each lap.
 for(let y=.78;y<h-.35;y+=.32){
  box(g,shade,0,y,d/2+.025,w-.2,.035,.035);
  box(g,highlight,0,y+.04,d/2+.035,w-.2,.025,.035);
  for(const side of [-1,1]){
   box(g,shade,side*(w/2+.025),y,0,.045,.045,d-.15);
   box(g,highlight,side*(w/2+.039),y+.045,0,.035,.032,d-.15);
  }
 }
 for(const side of [-1,1]){
  const x=side*(w/2-.24),z=d/2+.15;
  // Bent rainwater pipe with a real elbow and fixing collars.
  const curve=new T.CatmullRomCurve3([new T.Vector3(x,h-.03,z),new T.Vector3(x,h-.3,z+.16),new T.Vector3(x,.48,z+.16),new T.Vector3(x,.23,z+.38)]);
  const pipe=new T.Mesh(new T.TubeGeometry(curve,12,.065,6,false),mat(darkPier));g.add(pipe);
  for(const y of [1.05,h-.8])box(g,cream,x,y,z+.16,.22,.075,.19);
  // Shaped corbel tapers into the post beneath the overhanging roof.
  const s=new T.Shape();s.moveTo(0,0);s.lineTo(.62,0);s.quadraticCurveTo(.13,-.12,.10,-.65);s.lineTo(0,-.65);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:false,curveSegments:5});
  const m=new T.Mesh(geo,mat(cream));m.rotation.y=-Math.PI/2;m.position.set(x,h-.15,z);g.add(m);
 }
}
function archProfile(w,h){
 const s=new T.Shape(),r=w/2;
 s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);
 s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);return s;
}
function archedBay(g,x,z,w,h,glass){
 const outline=archProfile(w,h);
 const r=(w-.20)/2,cut=new T.Path();cut.moveTo(-r,.10);cut.lineTo(r,.10);cut.lineTo(r,h-w/2);
 cut.absarc(0,h-w/2,r,0,Math.PI,false);cut.lineTo(-r,.10);outline.holes.push(cut);
 const trim=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.16,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:1,curveSegments:8}),mat(cream));
 trim.position.set(x,1.12,z);g.add(trim);
 const paneGeo=new T.ShapeGeometry(archProfile(w-.16,h-.13),10),pos=paneGeo.attributes.position,uv=paneGeo.attributes.uv;
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/(w-.16)+.5,pos.getY(i)/(h-.13));
 const pane=new T.Mesh(paneGeo,glass);pane.position.set(x,1.16,z+.015);g.add(pane);
 box(g,darkPier,x,1.22,z+.09,w-.16,.12,.12);
 box(g,cream,x,2.10,z+.11,.065,1.80,.055);
 box(g,cream,x,2.50,z+.11,w-.16,.055,.055);
}
function curvedAwning(g,w,y,z,color){
 // Each stripe follows the same bowed fabric profile, including a scalloped hem.
 const count=Math.ceil(w/.66),stripe=w/count;
 const curlAt=i=>.10*Math.sin(i*.77)+.055*Math.cos(i*1.48);
 for(let i=0;i<count;i++){
  const p=[],idx=[],x=-w/2+i*stripe;
  const curl=curlAt(i),right=curlAt(i+1)-curl;
  for(let n=0;n<=6;n++){
   const t=n/6,py=y-.50*t+.24*Math.sin(t*Math.PI)+curl*t,pz=z+1.42*t;
   p.push(x,py,pz,x+stripe,py+right*t,pz);
   if(n<6){const a=n*2;idx.push(a,a+3,a+1,a,a+2,a+3);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat(i%2?cream:color));g.add(m);
  const hem=new T.Shape();hem.moveTo(0,0);hem.lineTo(stripe,right);hem.lineTo(stripe,right-.14);
  hem.quadraticCurveTo(stripe*.34,-.53+right*.5,0,-.14);hem.closePath();
  const h=new T.Mesh(new T.ExtrudeGeometry(hem,{depth:.035,bevelEnabled:false,curveSegments:5}),mat(i%2?cream:color));
  h.position.set(x,y-.5+curl,z+1.424);g.add(h);
 }
 for(const side of [-1,1]){
  const x=side*w*.47,curve=new T.CatmullRomCurve3([new T.Vector3(x,y-.7,z),new T.Vector3(x,y-1.12,z+.57),new T.Vector3(x,y-.55,z+1.42)]);
  g.add(new T.Mesh(new T.TubeGeometry(curve,8,.035,5,false),mat(darkPier)));
 }
}
// Painted cel cutouts: original boardwalk mascots and cloud shapes.
function toonMarquee(g,kind,x,y,z,size){
 const {canvas,ctx:p}=paintedCanvas(256,256,2);
 const ink='#382541',egg='#fff0b7';
 p.lineJoin=p.lineCap='round';
 const poly=(points,color,width=7)=>{
  p.beginPath();points.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b));p.closePath();
  p.fillStyle=color;p.fill();p.lineWidth=width;p.strokeStyle=ink;p.stroke();
 };
 const eggShape=(a,b,w,h,color,width=4)=>{
  p.beginPath();p.ellipse(a,b,w,h,0,0,Math.PI*2);p.fillStyle=color;p.fill();
  if(width){p.lineWidth=width;p.strokeStyle=ink;p.stroke();}
 };
 const curve=(a,b,c,d,e,f,color=ink)=>{
  p.beginPath();p.moveTo(a,b);p.quadraticCurveTo(c,d,e,f);p.strokeStyle=color;p.lineWidth=6;p.stroke();
 };
 if(kind==='fries'){
  for(const [a,b,k] of [[53,60,-14],[77,44,-8],[103,29,-3],[127,48,8],[157,33,9],[179,63,15]]){
   poly([[a,141],[a+k,b],[a+k+20,b-4],[a+20,141]],'#ffc34f',5);
   curve(a+9,117,a+k+7,b+36,a+k+7,b+11,'#ffdc83');
  }
  poly([[48,109],[93,119],[139,114],[200,102],[177,214],[75,213]],'#db444f',8);
  curve(66,130,111,152,181,119,'#ff8f69');
  eggShape(105,157,12,16,egg);eggShape(143,154,12,16,egg);
  eggShape(109,158,4,8,ink,0);eggShape(148,155,4,8,ink,0);curve(109,183,133,205,152,176);
 }else if(kind==='fish'){
  poly([[69,135],[19,98],[26,173],[73,149]],'#fa8b64');
  eggShape(132,132,73,46,'#3bbd9c',8);
  eggShape(170,120,15,19,egg);eggShape(175,121,5,8,ink,0);
  curve(171,150,190,162,200,142);
  poly([[119,134],[92,158],[144,149]],'#ffca64',5);
  eggShape(207,83,10,9,'#91d7c2');eggShape(225,58,14,12,'#91d7c2');
 }else{
  poly(Array.from({length:20},(_,i)=>{const a=i*Math.PI/10-.15,k=i%2?76:112+(i%3)*4;return [128+Math.cos(a)*k,128+Math.sin(a)*k*.86];}),'#ffb841',8);
  eggShape(128,127,54,41,'#7b3d85',5);
  if(kind==='burst')poly([[110,92],[148,89],[129,120],[152,119],[107,166],[120,135],[102,136]],egg,4);
  else{eggShape(109,121,12,16,egg);eggShape(145,120,12,16,egg);eggShape(113,122,4,7,ink,0);eggShape(148,121,4,7,ink,0);curve(112,145,128,159,150,139,egg);}
 }
 const m=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:paintedTexture(canvas),alphaTest:.42,side:T.DoubleSide}));
 m.position.set(x,y,z);g.add(m);gagSigns.push({m,base:kind==='fish'?.08:-.09,phase:x+y});
}
function stall(x,z,a,body,roof,words){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;world.add(g);
 setPiece(g,propAt(x,z));crookedSet(g,(x<0?-1:1)*.145,.095);
 box(g,wood,0,-.43,0,8.05,.82,5.49);
 for(const u of [-3.4,3.4])for(const v of [-2.3,2.3])pole(g,darkPier,u,-1.07,v,.23,1.30);
 box(g,darkPier,0,.17,0,6.9,.34,4.5);
 const shell=craftedShell(g,body,6.55,2.28,4.18);shell.position.y=.2;
 facadeCraft(g,6.55,3.4,4.18,body);
 box(g,0x4a4a42,0,2.48,2.10,5.22,1.69,.08);
 box(g,0xc19265,0,1.55,2.28,5.77,.18,.82);
 for(const u of [-3.00,3.00,-1.84,1.84])box(g,cream,u,2.05,2.16,.15,2.99,.14);
 for(let n=0;n<10;n++){
  const u=(n-4.5)*.683,c=n%2?roof:cream;
  box(g,c,u,3.65,1.71,.687,.12,2.68,.24);
  box(g,c,u,3.17,3.025,.687,.34,.11);
 }
 seamedRoof(g,roof,7.09,3.16,5.15);
 for(const side of [-1,1]){
  box(g,cream,side*3.27,1.02,0,.07,.13,4.11);
 }
 const placard=sign(g,words,.06,3.37,3.17,6.15,1.02,0,'#fff0bb',roof===red?'#aa343c':'#286c70');
 gagSigns.push({m:placard,base:x<0?.055:-.046,phase:z*.8});
 if(words.includes('FRIES'))toonMarquee(g,'fries',-.7,5.37,1.74,3.3);
 else if(words.includes('BAIT'))toonMarquee(g,'fish',.18,5.26,1.72,3.15);
 else {const badge=depthBadge(g,words.includes('REPAIRS')?'buoy':'ticket',.45,4.55,1.47,1.04);badge.rotation.z=words.includes('TOKEN')?.18:-.22;}
 curvedAwning(g,5.85,3.00,2.22,roof);
 // Open counter: a lit recess, trays and stock rather than a blank dark panel.
 box(g,0x9b704b,0,2.02,2.18,4.95,.10,.13);
 for(let i=0;i<7;i++){
  const c=words.includes('FRIES')||words.includes('SNACK')?[0xe5ba61,red,cream][i%3]:[teal,cream,0xc38950][i%3];
  pole(g,c,(i-3)*.57,1.79,2.25,.12,.31+(i%3)*.06);
 }
}
stall(-27,-46,0,0xc78c56,red,'LOW TIDE FRIES');
stall(8,-47,0,0x609287,teal,'PIER REPAIRS');
stall(46,-9,-Math.PI/2,0xc48c5d,red,'TOKEN BOOTH');
stall(-45,17,Math.PI/2,0x63998b,teal,'BAIT & ICE');

// Low-poly toy shapes are modeled in depth, not painted onto billboard cards.
function depthBadge(parent,kind,x,y,z,k){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(k);parent.add(g);
 const colors={star:[0xf9bc58,0xee706f],buoy:[0x5abbb0,0xf2936f],ticket:[0xef8da8,0xa45392]};
 const [base,trim]=colors[kind];
 if(kind==='buoy'){
  const body=orb(g,base,0,0,0,.56,.66,.57);body.rotation.z=-.18;
  const band=new T.Mesh(new T.TorusGeometry(.52,.074,6,16),mat(cream));band.rotation.x=Math.PI/2;band.rotation.y=-.18;g.add(band);
  const cap=orb(g,trim,-.12,.57,0,.38,.32,.36);cap.rotation.z=-.23;
  orb(g,darkPier,-.17,.89,0,.18,.17,.16);
 }else{
  const shape=new T.Shape(),steps=kind==='star'?12:24;
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps+Math.PI*.5,rad=kind==='star'?(i%2?.53:.98):(i%2?.82:.88);
   const x=Math.cos(a)*rad,y=Math.sin(a)*rad*.91;if(i)shape.lineTo(x,y);else shape.moveTo(x,y);
  }
  shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:.18,bevelThickness:.10,bevelSize:.08,curveSegments:2,bevelSegments:1});
  geo.translate(0,0,-.09);g.add(new T.Mesh(geo,mat(base)));
  orb(g,trim,-.26,-.06,.16,.16,.18,.065);orb(g,trim,.27,-.09,.16,.16,.18,.065);
  orb(g,darkPier,-.22,.13,.17,.083,.14,.08);orb(g,darkPier,.21,.162,.18,.086,.15,.079);
  orb(g,0xfff1b9,-.245,.181,.237,.023,.037,.021);orb(g,0xfff1b9,.182,.211,.241,.024,.038,.022);
  orb(g,darkPier,.011,-.24,.19,.17,.072,.052);
 }
 return g;
}
const lightHalos=[];
function lighthouse(x,z){
 const g=new T.Group();g.position.set(x,0,z);world.add(g);setPiece(g,propAt(x,z));
 orb(g,0x7c809d,0,-1.69,0,7.6,3.0,6.1);
 orb(g,0xccab86,-.9,-.65,-1.1,6.0,1.90,4.8);
 cone(g,0xb79e73,0,1.02,0,3.0,2.26,2.05,14);
 // Continuous matching rings make the leaning striped tower one clean shell.
 const pathY=[2,3.85,5.72,7.6,9.58,11.61,13.80],pathX=[0,-.12,-.32,-.38,-.12,.47,1.22],radius=[2.29,2.31,2.22,2.04,1.82,1.67,1.68];
 for(let j=0;j<6;j++){
  const pos=[],ind=[],steps=18;
  for(let i=0;i<=steps;i++){
   const a=i*Math.PI*2/steps;
   for(let k=j;k<=j+1;k++)pos.push(pathX[k]+Math.cos(a)*radius[k],pathY[k],Math.sin(a)*radius[k]);
   if(i<steps){const n=i*2;ind.push(n,n+1,n+2,n+1,n+3,n+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ind);geo.computeVertexNormals();
  g.add(new T.Mesh(geo,mat(j%2?0xee6b70:0xffe5a9)));
 }
 const top=new T.Group();top.position.set(1.22,13.75,0);top.rotation.z=-.12;g.add(top);
 cone(top,0x4c426d,0,.12,0,2.13,2.07,.42,18);
 cone(top,0x3cab9b,0,.355,0,2.15,1.80,.21,18);
 const lens=new T.Mesh(new T.CylinderGeometry(1.39,1.37,1.54,12),new T.MeshBasicMaterial({color:0xffcb77}));
 lens.position.y=1.31;top.add(lens);lightHalos.push([x+1.38,15.1,z,5.0,0xffac64,propAt(x,z)]);
 for(let i=0;i<10;i++){
  const a=i*Math.PI*.2;pole(top,darkPier,Math.sin(a)*1.42,1.31,Math.cos(a)*1.42,.059,1.64);
 }
 const rim=new T.Mesh(new T.TorusGeometry(1.98,.07,5,22),mat(cream));
 rim.rotation.x=Math.PI/2;rim.position.y=.65;top.add(rim);
 const roof=orb(top,0xe26083,0,2.27,0,2.23,.85,2.23);roof.rotation.z=.07;
 orb(top,0xf9bb56,.23,3.11,0,.31,.34,.30);
 for(let i=0;i<3;i++){
  const y=4.35+i*2.88,x=pathX[1+i]+(i%2?.56:-.54),z=radius[2+i]*.989;
  const frame=orb(g,darkPier,x,y,z,.29,.46,.105);frame.rotation.z=i%2?.08:-.12;
  orb(g,0xf8ae61,x+.025,y+.04,z+.076,.202,.325,.066);
 }
 const tag=sign(g,'PALM',-.28,9.10,2.15,1.89,.67,.02,'#ffeac0','#a2405c');tag.rotation.z=-.10;
}
lighthouse(-10,-56);
// Opposite the lighthouse, silhouettes from an old boardwalk fair.
const fair=new T.Group();fair.position.set(20,0,56);world.add(fair);setPiece(fair,17);
box(fair,wood,0,-.29,0,27,.53,12.9);woodDeck(fair,0,.014,0,26.9,12.84);
const beam=(g,c,a,b,r)=>{
 const v=new T.Vector3(...a),delta=new T.Vector3(...b).sub(v),m=v.addScaledVector(delta,.5);
 const tubePart=pole(g,c,m.x,m.y,m.z,r,delta.length());
 tubePart.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
};
for(const x of [-1,1])for(const z of [-1,1])
 beam(fair,darkPier,[x*5.2,.28,z*1.90],[0,10.45,z*.58],.21);
const wheelRadius=7.55,rotor=new T.Group(),cabins=[];
rotor.position.set(20,10.52,56);living.add(rotor);setPiece(rotor,17);
for(const z of [-.56,.56]){
 mesh(rotor,new T.TorusGeometry(wheelRadius,.22,7,44),z>0?0x4cabb3:0xc66091,0,0,z,1,1,1);
 for(let n=0;n<10;n++){
  const a=n*Math.PI*.2;
  const edge=[Math.sin(a)*wheelRadius,Math.cos(a)*wheelRadius,z],mid=[Math.sin(a+.13)*wheelRadius*.53,Math.cos(a+.13)*wheelRadius*.53,z];
  beam(rotor,n%2?0xf7aa61:cream,[0,0,z],mid,.071);beam(rotor,n%2?0xf7aa61:cream,mid,edge,.071);
  orb(rotor,0xf3cd7f,mid[0],mid[1],z,.145,.145,.099);
 }
}
const ferrisBulbs=new T.InstancedMesh(new T.SphereGeometry(.103,6,4),new T.MeshBasicMaterial({color:0xffffff}),80);
const ferrisColors=new T.Color(),ferrisTM=new T.Matrix4();
for(let n=0;n<80;n++){
 const a=(n%40)*Math.PI/20,z=n<40?-.72:.72;
 ferrisBulbs.setMatrixAt(n,ferrisTM.makeTranslation(Math.sin(a)*wheelRadius,Math.cos(a)*wheelRadius,z));
 ferrisBulbs.setColorAt(n,ferrisColors.setHex([0xffc474,0xffe5af,0x9ed8cc,0xef846f][Math.floor(n/3)%4]));
}
rotor.add(ferrisBulbs);
for(const z of [-.85,.85]){
 const hub=depthBadge(rotor,'star',0,0,z,1.44);
 if(z<0)hub.rotation.y=Math.PI;
}
for(let n=0;n<10;n++){
 const theta=n*Math.PI*.2,c=[0xf1748d,0x45b3ab,0xfab763,0x9d7dc5][n%4],g=new T.Group();
 g.position.set(20+Math.sin(theta)*wheelRadius,10.52+Math.cos(theta)*wheelRadius,56);
 living.add(g);cabins.push({g,theta});setPiece(g,17);
 beam(g,darkPier,[0,0,.39],[0,-.67,.39],.064);
 softBarrierPart(g,0x4c385e,1.52,.66,1.45,0,-1.05,0,.21);
 softBarrierPart(g,c,1.46,.51,1.48,0,-.96,0,.21);
 const canopy=orb(g,0xffe4a2,0,-.35,0,.83,.16,.82);canopy.rotation.z=(n%2?.12:-.11);
 for(const side of [-1,1]){
  const pole=box(g,c,side*.56,-.70,side*.57,.11,.70,.10);pole.rotation.z=side*.14;
  orb(g,0xffe9b2,side*.38,-.92,-.752,.146,.125,.049);
 }
 orb(g,0x584066,0,-.91,-.774,.125,.072,.043);
}
sign(fair,'PALM POINT PIER',0,2.2,-5.2,8.3,1.04,Math.PI);
stall(7,47,Math.PI,0xc58c58,red,'RIDE TOKENS');
stall(-23,46,Math.PI,0x609287,teal,'SUNSET SNACKS');

const flagPlacements=[];
for(const [cx,cz,a,id] of [[-10,-44,0,21],[10,44,Math.PI,23],[-44,-13,Math.PI/2,25],[44,13,-Math.PI/2,27]]){
 const g=new T.Group();g.position.set(cx,0,cz);g.rotation.y=a;world.add(g);setPiece(g,id);
 for(const x of [-7.8,7.8]){pole(g,darkPier,x,2.9,0,.10,5.8);orb(g,cream,x,5.91,0,.19,.19,.19);}
 const y=x=>4.35+1.40*(x/7.8)**2;
 for(let k=0;k<12;k++){
  const x=-7.8+k*1.3;beam(g,darkPier,[x,y(x),0],[x+1.30,y(x+1.3),0],.026);
  const u=x+.64;
  flagPlacements.push([cx+Math.cos(a)*u,y(u),cz-Math.sin(a)*u,a,[red,cream,teal,0xce9a51][k%4],id]);
 }
}
const flagGeometry=new T.BufferGeometry();
flagGeometry.setAttribute('position',new T.Float32BufferAttribute([-.44,0,0,.44,0,0,0,-.72,.08],3));
flagGeometry.computeVertexNormals();
const breeze={value:0},flagMaterial=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
flagMaterial.onBeforeCompile=shader=>{
 shader.uniforms.breeze=breeze;
 shader.vertexShader='uniform float breeze;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>' + '\n' +
  'transformed.z+=max(0.,-position.y)*sin(breeze*3.1+instanceMatrix[3].x*.41+instanceMatrix[3].z*.29)*.45;');
};
const flags=new T.InstancedMesh(flagGeometry,flagMaterial,flagPlacements.length),flagDummy=new T.Object3D();
flagPlacements.forEach(([x,y,z,a,c,id],i)=>{
 flagDummy.position.set(x,y,z);flagDummy.rotation.y=a;flagDummy.updateMatrix();
 flags.setMatrixAt(i,flagDummy.matrix);flags.setColorAt(i,new T.Color(c));trackInstance(flags,i,id);
});
living.add(flags);
// A tapered midrib and folded leaflets read as palms even from kart height.
function palmFrond(){
 const verts=[],colors=[];
 const deep=new T.Color(0x286255),mid=new T.Color(0x558b5b),tip=new T.Color(0x9fa95f);
 const path=t=>[.16*t*t,.86*Math.sin(t*2.15)-.78*t*t*t,3.35*t];
 const triangle=(a,b,c,colors3)=>{
  verts.push(...a,...b,...c);for(const col of colors3)colors.push(col.r,col.g,col.b);
 };
 for(let j=0;j<15;j++){
  const t=.065+j*.060,pt=path(t),next=path(Math.min(1,t+.072));
  const width=.68*Math.pow(Math.sin(t*Math.PI),.74)*(1.-.34*t);
  for(const side of [-1,1]){
   const ridge=[pt[0]+side*width*.61,pt[1]-.042,pt[2]+.24-.14*t];
   const end=[pt[0]+side*width,pt[1]-.14-width*.24,pt[2]+.42-.15*t];
   triangle(pt,ridge,end,[mid,tip,mid]);triangle(pt,end,next,[deep,mid,deep]);
  }
  const rib=.027*(1-t)+.008;
  const edge=[pt[0]+rib,pt[1]+.007,pt[2]];
  const end=[next[0]+rib*.76,next[1]+.007,next[2]];
  triangle(pt,edge,end,[tip,tip,mid]);triangle(pt,end,next,[tip,mid,mid]);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();return geo;
}
const palmLocations=[[-46,-34,.22],[-46,-9,.43],[-45,-24,-.35],[45,28,-.3],[42,40,.16],[24,45,.15],[-25,43,-.35],[40,-35,.14],[-31,45,-.29]];
const fronds=new T.InstancedMesh(palmFrond(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),palmLocations.length*10);
const frondPose=new T.Object3D();
palmLocations.forEach(([x,z,a],i)=>{
 const trunk=setPiece(new T.Group(),propAt(x,z));world.add(trunk);
 const len=5.55+(i%3)*.28, lean=Math.sin(a),up=Math.cos(a);
 cone(trunk,0x9a6a51,x-lean*len*.5,up*len*.5,z,.33,.15,len,10).rotation.z=a;
 for(let j=0;j<10;j++){
  const h=.31+j*(len-.6)/10,r=.33-.18*h/len;
  pole(trunk,j%3===0?0x795140:0x845844,x-lean*h,up*h,z,r,.045).rotation.z=a;
 }
 const crownX=x-lean*(len-.06),crownY=up*len;
 orb(trunk,0x65773f,crownX,crownY,z,.32,.29,.32);
 for(let n=0;n<10;n++){
  const theta=n*Math.PI*.2+i*.83;
  frondPose.position.set(crownX,crownY+(n%3===0?.15:0),z);
  frondPose.rotation.set((n%3===0?-.30:.15)+.11*Math.sin(n*3.27),theta,.1*Math.cos(n*4.6),'YXZ');
  frondPose.scale.setScalar(.73+.42*Math.sin(i*1.98+n*2.71)**2);
  frondPose.updateMatrix();fronds.setMatrixAt(i*10+n,frondPose.matrix);trackInstance(fronds,i*10+n,propAt(x,z));
 }
});
world.add(fronds);
const stones=[[-57,-28,9,4,6],[59,-46,12,4,6],[-64,39,11,4,7],[73,25,13,8,9],[-62,-67,16,6,13],[42,-75,15,7,11],[72,58,18,6,12],[-64,74,21,8,13]];
for(const [x,z,w,h,d] of stones){
 const base=orb(world,0x8b709c,x*1.32,-2.4,z*1.32,w,h,d);base.rotation.z=.13*Math.sin(x);
 const ledge=orb(world,0xaf8eab,x*1.32-.9,h-4.2,z*1.32,w*.72,h*.49,d*.85);ledge.rotation.x=.23*Math.cos(z);
 orb(world,0x6fa595,x*1.32+1.1,h-3.22,z*1.32-.9,w*.57,h*.37,d*.69).rotation.z=.17*Math.cos(x);
}
const boats=[];
function sail(x,z,a,size){
 const g=new T.Group();g.position.set(x,-1.48,z);g.rotation.y=a;g.scale.setScalar(size);living.add(g);boats.push({g,theta:Math.atan2(z,x),size});
 const tone=x<0?0xe16383:0x3aa8a9;
 orb(g,0x514068,0,.12,0,1.12,.54,3.27);
 orb(g,tone,0,.31,0,1.05,.34,3.17);
 orb(g,cream,0,.53,0,.84,.13,2.74);
 const mast=pole(g,darkPier,0,2.31,0,.074,3.85);mast.rotation.x=-.14;
 for(const small of [false,true]){
  const outline=new T.Shape();outline.moveTo(0,.70);outline.quadraticCurveTo(.18,2.64,.25,small?3.32:4.22);
  outline.bezierCurveTo(1.28,3.47,small?1.61:2.43,1.8,small?1.59:2.40,.79);
  outline.quadraticCurveTo(.88,.49,0,.70);outline.closePath();
  const cloth=new T.Mesh(new T.ShapeGeometry(outline,8),new T.MeshBasicMaterial({color:small?0xffbc69:0xffecd0,side:T.DoubleSide}));
  cloth.position.set(small?.16:-.12,0,0);cloth.rotation.y=small?Math.PI*.60:-Math.PI*.58;g.add(cloth);
  const graphic=depthBadge(g,'ticket',0,2.05,small?-.41:.88,.37);
  graphic.rotation.y=small?Math.PI*.60:-Math.PI*.58;
 }
}
sail(-70,-61,.51,1.24);sail(64,-74,1.0,1.23);sail(76,34,-.8,.87);sail(-78,46,.38,1.24);

// A flock in two loose formations, and soft V wakes behind the sailing circuit.
const gullGeometry=new T.BufferGeometry();
gullGeometry.setAttribute('position',new T.Float32BufferAttribute([
 0,.02,.54, -.61,.09,.22, -1.58,.02,-.45, -.61,.09,.22, 0,.02,-.39, -1.58,.02,-.45,
 0,.02,.54, 1.58,.02,-.45, .61,.09,.22, .61,.09,.22, 1.58,.02,-.45, 0,.02,-.39,
 0,.045,.66, -.16,.045,.26, .16,.045,.26, -.16,.045,.26, .16,.045,.26, 0,.045,-.48
],3));
const gullMaterial=new T.MeshBasicMaterial({color:0xf8ebd4,side:T.DoubleSide});
gullMaterial.onBeforeCompile=shader=>{
 shader.uniforms.breeze=breeze;shader.vertexShader='uniform float breeze;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>'+'\n'+'transformed.y+=abs(position.x)*(.15+.23*sin(breeze*7.3+instanceMatrix[3].x*.23));');
};
const gulls=new T.InstancedMesh(gullGeometry,gullMaterial,10);gulls.frustumCulled=false;living.add(gulls);
const wakeGeo=new T.PlaneGeometry(1,1),wakeMat=new T.MeshBasicMaterial({color:0xb9e2ca,transparent:true,opacity:.23,depthWrite:false});
const wakes=new T.InstancedMesh(wakeGeo,wakeMat,boats.length*4);wakes.frustumCulled=false;living.add(wakes);
const seaMover=new T.Object3D();let pierClock=0,idleClock=-1;
const wheelLaneArt=paintedCanvas(512,54,1);
wheelLaneArt.ctx.fillStyle='rgba(230,62,92,.25)';wheelLaneArt.ctx.fillRect(0,0,512,54);
wheelLaneArt.ctx.strokeStyle='rgba(255,216,137,.9)';wheelLaneArt.ctx.lineWidth=3;
wheelLaneArt.ctx.strokeRect(2,2,508,50);
for(let x=17;x<512;x+=37){const c=wheelLaneArt.ctx;c.beginPath();c.moveTo(x,13);c.lineTo(x+13,27);c.lineTo(x,41);c.stroke();}
const wheelWarning=new T.Group(),wheelTrack=new T.Mesh(new T.PlaneGeometry(Math.hypot(FERRIS.ex-FERRIS.x,FERRIS.ez-FERRIS.z),5.0),new T.MeshBasicMaterial({map:paintedTexture(wheelLaneArt.canvas),transparent:true,depthWrite:false}));
wheelTrack.rotation.x=-Math.PI/2;wheelWarning.rotation.y=ferrisPose(1).yaw;wheelWarning.add(wheelTrack);
wheelWarning.position.set((FERRIS.x+FERRIS.ex)*.5,.095,(FERRIS.z+FERRIS.ez)*.5);wheelWarning.visible=false;scene.add(wheelWarning);
const wheelOffset=new T.Vector3();
function renderFerrisChaos(now){
 const phase=state?.status==='round'&&state.wheel!==null?state.wheel:null;
 if(!Number.isFinite(phase)){wheelWarning.visible=false;rotor.visible=!goneProps.has(FERRIS.id);for(const {g} of cabins)g.visible=rotor.visible;return;}
 const clock=phase+Math.min(110,Math.max(0,now-airArrived)),pose=ferrisPose(clock);
 wheelWarning.visible=pose.phase==='warning';
 rotor.visible=true;rotor.position.set(pose.x,pose.y,pose.z);
 const wobble=wheelWarning.visible&&!reduced?.052*Math.sin(now*.022):0;
 rotor.rotation.set(pose.tilt,pose.yaw,pose.spin+wobble,'YXZ');
 for(const {g,theta} of cabins){
  wheelOffset.set(Math.sin(theta)*wheelRadius,Math.cos(theta)*wheelRadius,0).applyQuaternion(rotor.quaternion);
  g.visible=true;g.position.copy(rotor.position).add(wheelOffset);g.rotation.set(0,pose.yaw,reduced?0:.17*Math.sin(now*.013+theta));
 }
}
function animatePier(t,boatTime=t){
 rotor.position.set(FERRIS.x,10.52,FERRIS.z);rotor.rotation.set(0,0,0);
 breeze.value=t;rotor.rotation.z=-t*.155;
 for(const {m,base,phase} of gagSigns)m.rotation.z=base+.028*Math.sin(t*1.65+phase);
 for(const {g,theta} of cabins){
  const a=theta+t*.155;g.position.set(20+Math.sin(a)*wheelRadius,10.52+Math.cos(a)*wheelRadius,56);
  g.rotation.z=.055*Math.sin(t*1.12+theta*1.3);
 }
 for(let i=0;i<boats.length;i++){
  const {g,size}=boats[i],b=boatPose(i,boatTime),show=!goneProps.has(BOAT_FIRST+i);
  g.visible=show;g.position.set(b.x,-1.51+Math.sin(t*1.82+i*1.6)*.13,b.z);
  g.rotation.set(.05*Math.sin(t*1.68+i),b.yaw,.085*Math.sin(t*1.37+i));
  const yaw=g.rotation.y;
  for(let k=0;k<4;k++){
   const side=k%2?1:-1,row=k>>1,spread=(.61+row*.50)*side,trail=3.0+row*1.78;
   seaMover.position.set(g.position.x-Math.sin(yaw)*trail+Math.cos(yaw)*spread,-1.535,g.position.z-Math.cos(yaw)*trail-Math.sin(yaw)*spread);
   seaMover.rotation.set(-Math.PI/2,0,-yaw+side*.30);seaMover.scale.set(.095*size,(2.4+row*.72)*size,1);
   seaMover.updateMatrix();wakes.setMatrixAt(i*4+k,show?seaMover.matrix:hiddenInstance);
  }
 }
 for(let i=0;i<10;i++){
  const group=i<5?0:1,k=i%5,side=k%2?1:-1,a=t*.105+(group?2.58:-.84)-k*.039;
  const rx=73+k*1.05,rz=67+k*.73;
  seaMover.position.set(Math.cos(a)*rx,14+group*4+k*.48+Math.sin(t*1.4+i)*.49,Math.sin(a)*rz+side*k*.52);
  seaMover.rotation.set(.065*Math.sin(t+i),Math.atan2(-Math.sin(a)*rx,Math.cos(a)*rz),.09*Math.sin(t+i*.6));
  const scale=.44+(i%3)*.08;seaMover.scale.setScalar(scale);seaMover.updateMatrix();gulls.setMatrixAt(i,seaMover.matrix);
 }
 gulls.instanceMatrix.needsUpdate=true;wakes.instanceMatrix.needsUpdate=true;
}
// Instanced painted sea foam, one draw call for all distant strokes.
const foam=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xb3dfca,transparent:true,opacity:.6,depthWrite:false}),220);
const dummy=new T.Object3D();
for(let n=0;n<220;n++){
 let x=(random()-.5)*209,z=(random()-.5)*209;
 if(Math.max(Math.abs(x),Math.abs(z))<43){if(Math.abs(x)>Math.abs(z))x=Math.sign(x)*47;else z=Math.sign(z)*47;}
 dummy.position.set(x,-1.54,z);dummy.scale.set(1+random()*5.2,.07+random()*.18,1);dummy.rotation.set(-Math.PI/2,0,random()*.4-.20);
 dummy.updateMatrix();foam.setMatrixAt(n,dummy.matrix);
}
world.add(foam);
// Merge untextured scenery by spatial cell so small plank and rail details
// don't each cost a draw call. Signs, track art and instanced water stay separate.
function batchBoardwalk(root=world,scale=35){
 const groups=new Map();root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),local=new T.Matrix4();
 const v=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3();
 const sources=[];root.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material.isMeshLambertMaterial)sources.push(m);});
 for(const m of sources){
  local.multiplyMatrices(inv,m.matrixWorld);const tileX=Math.floor((local.elements[12]+scale*.5)/scale),tileZ=Math.floor((local.elements[14]+scale*.5)/scale);
  const surface=m.userData.surface||'paint',key=tileX+':'+tileZ+':'+surface;
  if(!groups.has(key))groups.set(key,{p:[],n:[],c:[],surface});
  const out=groups.get(key),geo=m.geometry,p=geo.attributes.position,g=geo.attributes.normal,idx=geo.index;
  normal.getNormalMatrix(local);
  const {r,g:green,b}=m.material.color;
  for(let i=0,count=idx?.count??p.count;i<count;i++){
   const j=idx?.getX(i)??i;
   v.fromBufferAttribute(p,j).applyMatrix4(local);n.fromBufferAttribute(g,j).applyNormalMatrix(normal);
   out.p.push(v.x,v.y,v.z);out.n.push(n.x,n.y,n.z);out.c.push(r,green,b);
  }
 }
 // Smooth source normals survive batching, so bent tube and shaped profiles read
 // as manufactured surfaces while the painted silhouettes remain colorful.
 const finishes={paint:new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp}),
  rubber:new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp}),
  concrete:new T.MeshToonMaterial({vertexColors:true,gradientMap:celRamp})};
 for(const o of groups.values()){
  const geo=new T.BufferGeometry();
  for(const [key,values] of [['position',o.p],['normal',o.n],['color',o.c]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
  geo.computeBoundingSphere();root.add(new T.Mesh(geo,finishes[o.surface]));
 }
 for(const m of sources)m.removeFromParent();
}
// Emissive cores plus a single collected batch of restrained optical halos.
for(const [x,z] of streetLights){
 const lampSet=setPiece(new T.Group(),propAt(x,z));world.add(lampSet);
 const side=x>0?1:-1,head=x-side*.52;
 lightHalos.push([head,4.25,z,1.8,0xffb965,propAt(x,z)]);
 const curve=new T.CatmullRomCurve3([[x,.06,z],[x+side*.13,2.1,z],[x+side*.08,3.72,z],[head,4.63,z]].map(a=>new T.Vector3(...a)));
 lampSet.add(new T.Mesh(new T.TubeGeometry(curve,8,.11,7),mat(0x493858)));
 cone(lampSet,0xdc6e7d,head,4.49,z,.51,.34,.22,12).rotation.z=side*.11;
 box(lampSet,0xffe3a3,head,4.37,z,.74,.055,.65).rotation.z=side*.11;
 const lamp=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xffdc8c}));
 lamp.position.set(head,4.18,z);lamp.scale.set(.31,.24,.27);lampSet.add(lamp);
}
// Palm Point landmarks are outside the collision boundary; batch them with the pier.
const harborNavy=0x294a53, harborTeal=0x399e94, ivoryTrim=0xffdeb0, signalRed=0xcc664a;
const shopGlass=[0xecae68,0xffc67f].map(color=>{
 const art=document.createElement('canvas');art.width=64;art.height=128;const p=art.getContext('2d'),f=p.createLinearGradient(0,0,0,128);
 f.addColorStop(0,'#694c3e');f.addColorStop(.42,'#b68d59');f.addColorStop(.86,'#ffe0a2');f.addColorStop(1,'#b28a5e');p.fillStyle=f;p.fillRect(0,0,64,128);
 p.fillStyle='rgba(255,238,188,.15)';p.beginPath();p.moveTo(8,0);p.lineTo(23,0);p.lineTo(53,128);p.lineTo(38,128);p.fill();
 const texture=paintedTexture(art);return new T.MeshBasicMaterial({color,map:texture});
});
function facade(x,z,a,label,body,roof,tall=false){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;world.add(g);
 setPiece(g,propAt(x,z));crookedSet(g,tall?-.158:(x<0?.138:-.143),tall?.042:.021);
 const w=tall?17.4:13.2,h=tall?6.4:4.65,d=5.5;
 box(g,wood,0,-.36,0,w+1.7,.7,d+2);
 for(const u of [-.44,-.22,0,.22,.44])for(const v of [-2.7,2.7])pole(g,darkPier,w*u,-1.17,v,.17,1.7);
 craftedShell(g,body,w,h,d);facadeCraft(g,w,h,d,body);
 box(g,harborNavy,0,.34,0,w+.17,.6,d+.12);
 box(g,ivoryTrim,0,h*.46,d*.505,w+.17,.12,.14);
 for(const u of [-.42,-.21,0,.21,.42]){
  box(g,harborNavy,u*w,2.3,d*.507,w*.16,2.50,.11);
  archedBay(g,u*w,d*.535,w*.14,2.47,shopGlass[Number(tall)]);
  box(g,ivoryTrim,u*w,1.11,d*.56,w*.17,.13,.34);
  // Shop-specific silhouettes sit inside the bays, behind the projecting trim.
  if(tall){
   for(const dx of [-.30,.30]){
    const s=new T.Shape();s.moveTo(-.18,0);s.lineTo(.18,0);s.lineTo(.18,.44);s.lineTo(.10,.55);s.lineTo(.15,.94);s.lineTo(-.15,.94);s.closePath();
    const cabinet=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false}),mat(dx<0?teal:red));cabinet.position.set(u*w+dx,1.26,d*.547);g.add(cabinet);
    box(g,0x84c2ba,u*w+dx,1.96,d*.57,.21,.24,.025);
    box(g,cream,u*w+dx,1.75,d*.575,.24,.055,.03);
   }
  }else{
   box(g,wood,u*w,1.67,d*.557,w*.12,.09,.07);
   for(let i=0;i<3;i++)pole(g,[teal,red,cream][i],u*w+(i-1)*w*.035,1.89,d*.56,.09,.31+i*.055);
  }
 }
 curvedAwning(g,w+.35,3.90,d*.56,tall?red:teal);
 // A projecting blade sign and a lit shop interior bring each frontage to life.
 const bracket=new T.CatmullRomCurve3([new T.Vector3(-w*.40,4.72,d*.55),new T.Vector3(-w*.40,4.85,d*.55+.75),new T.Vector3(-w*.40,4.60,d*.55+1.03)]);
 g.add(new T.Mesh(new T.TubeGeometry(bracket,8,.038,6,false),mat(harborNavy)));
 sign(g,tall?'PLAY':'OPEN',-w*.40,4.35,d*.55+.81,1.20,.52,Math.PI/2,'#ffe7b3',tall?'#9b493b':'#305557');
 for(const edge of [-1,1]){
  box(g,ivoryTrim,edge*w*.49,h*.5,d*.51,.19,h,.18);
  box(g,ivoryTrim,0,h-.06,edge*3.15,w+.64,.19,.18);
 }
 seamedRoof(g,roof,w+.75,h-.12,6.65);
 // A swept, chunky false front makes a distinct boardwalk silhouette, not a box
 // with a label. The arcade has a broad crown; the harbor shops a smaller crest.
 const crownW=w*(tall?.80:.78),half=crownW/2,crown=new T.Shape();
 crown.moveTo(-half,0);crown.lineTo(half,0);crown.lineTo(half,1.10);
 crown.quadraticCurveTo(half*.75,.91,half*.58,1.15);
 crown.quadraticCurveTo(0,tall?2.24:1.83,-half*.58,1.15);
 crown.quadraticCurveTo(-half*.75,.91,-half,1.10);crown.closePath();
 const crest=new T.Mesh(new T.ExtrudeGeometry(crown,{depth:.26,bevelEnabled:true,bevelThickness:.07,bevelSize:.09,bevelSegments:2,curveSegments:8}),mat(ivoryTrim));
 crest.position.set(0,h-.16,d*.61);g.add(crest);
 const inset=new T.Mesh(new T.ShapeGeometry(crown,8),mat(body));inset.scale.set(.965,.89,1);inset.position.set(0,h-.08,d*.61+.34);g.add(inset);
 const title=sign(g,label,0,h+.58,d*.61+.46,w*.84,1.28,0,'#fff0ae',tall?'#b6384f':'#197b84');
 gagSigns.push({m:title,base:tall?-.037:.038,phase:z});
 if(tall){
  const crown=depthBadge(g,'star',1.5,h+2.35,2.3,1.87);crown.rotation.z=-.15;
  for(const q of [-1,1]){const ear=depthBadge(g,'ticket',q*4.31,h+1.20,2.86,.81);ear.rotation.z=q*.25;}
 }else{
  const bobber=depthBadge(g,'buoy',x<0?-3.7:2.9,h+1.34,1.69,1.45);
  bobber.rotation.z=x<0?-.42:.37;
 }
 // A recessed entrance, kick plate and brass pull break the repeated window row.
 box(g,harborNavy,0,1.13,d*.565,w*.112,2.17,.12);
 box(g,body,0,.69,d*.58,w*.086,.96,.07);
 box(g,ivoryTrim,0,.25,d*.59,w*.09,.19,.045);
 box(g,0xc79962,w*.031,1.17,d*.60,.065,.28,.06);
 if(tall)for(let y=h-.88;y<h-.35;y+=.14)box(g,harborNavy,0,y,d*.52,1.15,.075,.16);
 for(const u of [-.32,.32]){
  box(g,harborNavy,w*u,h-.52,d*.60,.18,.44,.16);
  box(g,0xffca78,w*u,h-.67,d*.65,.26,.19,.17);
  lightHalos.push([x+w*u*Math.cos(a)+d*.65*Math.sin(a),h-.67,z-w*u*Math.sin(a)+d*.65*Math.cos(a),1.35,0xffb15f,propAt(x,z)]);
 }
}
facade(48,17,-Math.PI/2,'PALM POINT ARCADE',0xc65d4e,0x367f86,true);
facade(-48,-21,Math.PI/2,'MARINA SERVICE',harborTeal,0xa65343);
facade(26,-48,0,'HARBOR MASTER',0x438d9d,harborNavy);
const gate=new T.Group();gate.position.set(-4,0,42.5);gate.rotation.y=Math.PI;world.add(gate);setPiece(gate,19);
for(const x of [-7,7]){
 box(gate,harborNavy,x,2.47,0,.53,5.09,.58);
 box(gate,signalRed,x,2.6,.32,.13,4.5,.07);
 box(gate,ivoryTrim,x,.48,0,.74,.91,.75);
}
box(gate,harborNavy,0,5.46,0,15.3,1.31,.58);
box(gate,signalRed,0,6.19,0,15.53,.15,.72);
box(gate,ivoryTrim,0,4.77,0,15.53,.15,.72);
const midwayTitle=sign(gate,'PALM POINT MIDWAY',0,5.50,.39,15.55,1.54,0,'#ffed9f','#285977');
gagSigns.push({m:midwayTitle,base:-.030,phase:2.5});
toonMarquee(gate,'midway',4.8,7.20,.19,3.25);
const lampFields=[];
for(const [side,start,axis,id] of [[-1,-32,'x',7],[1,11,'x',11],[-1,4,'z',10],[1,-33,'z',9]]){
 const rig=setPiece(new T.Group(),id);world.add(rig);
 const pos=t=>axis==='x'?[start+t*19,4.2-3.2*t*(1-t),side*42.2]:[side*42.2,4.2-3.2*t*(1-t),start+t*19];
 for(const t of [0,1]){const [x,y,z]=pos(t);pole(rig,harborNavy,x,y*.5,z,.09,y);box(rig,ivoryTrim,x,y,z,.22,.12,.22);}
 for(let i=0;i<12;i++){
  beam(rig,harborNavy,pos(i/12),pos((i+1)/12),.029);
  const [x,y,z]=pos((i+.5)/12);lampFields.push([x,y-.105,z,[0xffb46b,0xffe2a7,0xf394ac,0x9dd7bc][i%4],id]);
 }
}
for(let i=0;i<23;i++)lampFields.push([(i-11)*.59-4,6.11,42.11,0xffd18c,19]);
const bulbs=new T.InstancedMesh(new T.SphereGeometry(.09,6,4),new T.MeshBasicMaterial({color:0xffffff}),lampFields.length);
const bulbTM=new T.Matrix4(),bulbColor=new T.Color();
lampFields.forEach(([x,y,z,c,id],i)=>{bulbs.setMatrixAt(i,bulbTM.makeTranslation(x,y,z));bulbs.setColorAt(i,bulbColor.setHex(c));trackInstance(bulbs,i,id);});
world.add(bulbs);
for(const [x,y,z,c,id] of lampFields)lightHalos.push([x,y,z,.64,c,id]);
const haloGeo=new T.PlaneGeometry(1,1);
const haloMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
  varying vec2 lightUV;varying vec3 bulbTint;varying float bulbDist;
  void main(){
   vec4 center=modelViewMatrix*instanceMatrix[3];
   float size=instanceMatrix[0].x;lightUV=uv;bulbTint=instanceColor;bulbDist=length(center.xyz);
   gl_Position=projectionMatrix*(center+vec4(position.xy*size,0.,0.));
  }`,
 fragmentShader:`
  varying vec2 lightUV;varying vec3 bulbTint;varying float bulbDist;
  void main(){
   float r=length(lightUV-.5)*2.;
   float fall=exp(-5.4*r*r)*(1.-smoothstep(.70,1.,r));
   gl_FragColor=vec4(bulbTint,fall*.31*smoothstep(2.2,5.,bulbDist)*(1.-smoothstep(45.,115.,bulbDist)));
   #include <colorspace_fragment>
  }`
});
const halos=new T.InstancedMesh(haloGeo,haloMaterial,lightHalos.length);
lightHalos.forEach(([x,y,z,size,c,id],i)=>{
 bulbTM.makeScale(size,size,size).setPosition(x,y,z);
 halos.setMatrixAt(i,bulbTM);halos.setColorAt(i,bulbColor.setHex(c));trackInstance(halos,i,id);
});
halos.frustumCulled=false;halos.renderOrder=3;world.add(halos);
for(const [cx,cz,side] of [[-49,8,-1],[49,-25,1],[-23,49,-1],[30,-51,1]]){
 const pile=setPiece(new T.Group(),propAt(cx,cz+.54));world.add(pile);
 for(let i=0;i<5;i++){
  const x=cx+(i%3-1)*1.04,z=cz+Math.floor(i/3)*1.15;
  box(pile,i%2?0xaa7652:0x6f8273,x,.40,z,.91,.67,.85);
  box(pile,ivoryTrim,x,.46,z+.432,.71,.08,.035);
  if(i%2===0)box(pile,wood,x,.88,z,.78,.39,.74);
 }
 for(let i=0;i<3;i++){
  const x=cx+side*(3.8+i*1.35);pole(world,harborNavy,x,-.59,cz,.13,1.22);
  box(world,signalRed,x,.085,cz,.36,.16,.35);
 }
}
// Join the backdrop buildings and rides to the deck with visible service gangways.
function gangway(x,z,u,v,w){
 const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),a=Math.atan2(dx,dz);
 const g=new T.Group();g.position.set((x+u)*.5,0,(z+v)*.5);g.rotation.y=a;world.add(g);breakableFloorGroups.push(g);
 box(g,darkPier,0,-.31,0,w,.52,len);
 woodDeck(g,0,.030,0,w-.018,len-.02);const rows=Math.ceil(len/.75);
 for(let k=0;k<rows;k++){
  box(g,k%3===0?0xa87654:0xc08c60,0,-.018,(k+.5)*len/rows-len*.5,w,.088,len/rows-.014);
 }
 for(const sx of [-1,1]){
  box(g,wood,sx*w*.475,.049,0,.13,.026,len);
  const supports=Math.max(2,Math.ceil(len/3.4));
  for(let k=0;k<supports;k++){
   const z=(k/(supports-1)-.5)*(len-.55);
   pole(g,darkPier,sx*w*.46,-.57,z,.12,2.0);
   box(g,cream,sx*w*.475,.058,z,.17,.025,.17);
  }
 }
}
gangway(25,-37,26,-47,4.4);
gangway(-37,-21,-47,-21,4.3);
gangway(-42,17,-47,17,3.4);
gangway(39,16,48,17,4.7);
gangway(-22,37,-22,46,5.0);
gangway(-19,47,-10,47,3.5);
gangway(14,52,20,54,4.5);
for(const [x,z,w,d,a] of SLALOM){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;world.add(g);setPiece(g,propAt(x,z));
 softBarrierPart(g,0x50364f,w-.08,.59,d-.08,0,.35,0,.22);
 softBarrierPart(g,0xe8886e,w-.28,.36,d-.03,0,.53,0,.23);
 box(g,ivoryTrim,0,.52,d*.517,w-.48,.095,.025);
 for(let i=-1;i<=1;i++){
  const leaf=orb(g,i%2?0x8dc477:0x559c73,i*.9,.94,0,.58,.47,.49);leaf.rotation.z=i*.19;
 }
}
for(const {g} of rubberProps){batchBumperBadges(g);batchBoardwalk(g,1000);}
for(const groups of mapProps.values())for(const g of groups)batchBoardwalk(g,1000);
for(const floor of breakableFloorGroups){batchBoardwalk(floor,1000);floor.traverse(m=>{if(m.isMesh)m.material=cuttable(m.material.clone());});}
batchBoardwalk();for(const {g} of boats)batchBoardwalk(g,1000);
// Cheap permanent marks under demolished props that still have a deck.
const smashArt=paintedCanvas(128,128,2),smashInk=smashArt.ctx;
smashInk.lineJoin='round';smashInk.lineCap='round';
smashInk.beginPath();smashInk.ellipse(64,64,48,37,-.21,0,Math.PI*2);
smashInk.fillStyle='rgba(57,40,77,.46)';smashInk.fill();
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,r=38+(i*13)%20,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;
 smashInk.beginPath();smashInk.moveTo(64,64);smashInk.lineTo(64+(x-64)*.33,64+(y-64)*.57);
 smashInk.lineTo(64+(x-64)*.70+3,64+(y-64)*.68-4);smashInk.lineTo(x,y);
 smashInk.strokeStyle=i%3===0?'#f4b879':'#382c53';smashInk.lineWidth=i%3===0?2.4:3.1;smashInk.stroke();
}
const breakMarks=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:paintedTexture(smashArt.canvas),transparent:true,depthWrite:false}),PROP_DATA.length);
breakMarks.count=0;breakMarks.frustumCulled=false;scene.add(breakMarks);
const hiddenInstance=new T.Matrix4().makeScale(0,0,0),markPose=new T.Object3D();
let wallStamp='',rampStamp='';
const rampModels=new Map();
function spawnScrapWall(row){
 const [id,x,z,a,slot]=row,g=new T.Group(),tone=COLORS[slot]??0x7acaae;
 g.position.set(x,0,z);g.rotation.y=a;scene.add(g);
 softBarrierPart(g,0x50375d,WALL_WIDTH-.04,1.16,WALL_DEPTH-.08,0,.60,0,.19);
 softBarrierPart(g,tone,WALL_WIDTH-.25,.83,WALL_DEPTH-.035,0,.62,0,.13);
 for(const side of [-1,1]){
  for(const u of [-1.13,-.38,.38,1.13]){
   const tape=box(g,0xffdea1,u,.64,side*.425,.18,.71,.034);tape.rotation.z=.34*side;
  }
  box(g,0xffce81,0,.20,side*.40,WALL_WIDTH-.38,.07,.065);
 }
 for(const u of [-1,1])orb(g,0xffe59b,u*1.31,1.18,0,.102,.076,.102);
 batchBoardwalk(g,1000);
 builtWalls.set(id,g);
}
function spawnRamp([id,x,z,a,slot]){
 const root=new T.Group(),w=RAMP.width*.5,l=RAMP.length*.5,h=RAMP.lip;
 root.position.set(x,0,z);root.rotation.y=a;scene.add(root);
 const rampGeo=new T.BufferGeometry();
 rampGeo.setAttribute('position',new T.Float32BufferAttribute([-w,.06,-l,w,.06,-l,-w,h,l,w,h,l,-w,.03,l,w,.03,l],3));
 rampGeo.setIndex([0,2,1,1,2,3,0,4,2,1,3,5,2,4,3,3,4,5]);rampGeo.computeVertexNormals();
 const skin=new T.MeshToonMaterial({color:COLORS[slot]??0xffc969,gradientMap:celRamp,side:T.DoubleSide});root.add(new T.Mesh(rampGeo,skin));root.userData.rampResources=[rampGeo,skin];
 for(let i=0;i<6;i++){const z=-l+.24+i*.50,y=.11+(z+l)/RAMP.length*(h-.06);box(root,0xffdc90,0,y,z,2.97,.062,.105);}
 for(const n of [-1,1]){const rail=box(root,0x482c4e,n*1.43,.49,0,.18,.17,3.20);rail.rotation.x=-.245;orb(root,0xffefb0,n*1.42,.94,1.35,.121,.121,.121);}
 rampModels.set(id,root);
}
function syncRamps(packet){
 const rows=packet?.ramps??[],stamp=rows.map(r=>r[0]).join(',');if(stamp===rampStamp)return;rampStamp=stamp;
 const ids=new Set(rows.map(r=>r[0]));
 for(const [id,g] of rampModels)if(!ids.has(id)){g.removeFromParent();for(const resource of g.userData.rampResources)resource.dispose();rampModels.delete(id);}
 for(const row of rows)if(!rampModels.has(row[0]))spawnRamp(row);
}
function syncDemolition(packet){
 syncRamps(packet);
 const changes=packet?.gone??[],cracks=packet?.cracked??[],stamp=changes.join(',')+'|'+cracks.join(',');
 if(stamp!==destructionStamp){
  destructionStamp=stamp;goneProps.clear();
  for(const id of changes)goneProps.add(id);
  syncDeck(goneProps,cracks);
  for(const [id,groups] of mapProps)for(const g of groups)g.visible=!goneProps.has(id);
  for(const {mesh,i,id,matrix} of propInstances){mesh.setMatrixAt(i,goneProps.has(id)?hiddenInstance:matrix);mesh.instanceMatrix.needsUpdate=true;}
  let n=0;
  for(const p of PROP_DATA){
   if(!goneProps.has(p.id)||!hasFloor(p.x,p.z,goneProps))continue;
   markPose.position.set(p.x,.119,p.z);markPose.rotation.set(-Math.PI*.5,0,-p.a);
   markPose.scale.set(Math.min(9,1.05+p.w),Math.min(8,1.05+p.d),1);markPose.updateMatrix();breakMarks.setMatrixAt(n++,markPose.matrix);
  }
  breakMarks.count=n;breakMarks.instanceMatrix.needsUpdate=true;
 }
 const rows=packet?.walls??[],next=rows.map(w=>w[0]).join(',');
 if(next!==wallStamp){
  wallStamp=next;const ids=new Set(rows.map(w=>w[0]));
  for(const [id,g] of builtWalls)if(!ids.has(id)){g.removeFromParent();g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});builtWalls.delete(id);}
  for(const row of rows)if(!builtWalls.has(row[0]))spawnScrapWall(row);
  clientWalls=rows.map(([id,x,z,a])=>makeSolid({id,x,z,a}));
 }
}

function shadow(g,w,d){const o=mesh(g,tube,0x354453,0,.032,0,w,.02,d);return o;}
const crates=PADS.map(([x,z],i)=>{
 const g=new T.Group();g.position.set(x,0,z);world.add(g);shadow(g,.83,.83);
 const ring=new T.Mesh(new T.RingGeometry(1.05,1.35,24),new T.MeshBasicMaterial({color:0xffdf70,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.065;g.add(ring);
 const float=new T.Group();g.add(float);
 softBarrierPart(float,0xd47c42,1.11,.94,1.03,0,0,0,.19);
 softBarrierPart(float,0xffd567,1.01,.26,1.07,0,.31,0,.12);
 for(const j of [-1,1]){
  const coin=orb(float,0xffe69b,0,.025,j*.546,.28,.28,.070);
  coin.rotation.z=j*.15;
  box(float,0x8d4e5a,0,.034,j*.613,.063,.22,.024).rotation.z=j*.12;
 }
 for(const j of [-1,1])orb(float,0xffecad,j*.41,.37,-.36,.11,.095,.10);
 batchBoardwalk(float,1000);
 return {g,float,ring,i};
});
// The mail plane is a toy prop with an exaggerated grin and a big wooden spinner.
const airPlane=new T.Group(),airBody=new T.Group(),spinner=new T.Group();
airPlane.add(airBody,spinner);scene.add(airPlane);airPlane.visible=false;
const orangeAir=0xff9966,mintAir=0x69c4ae,airInk=0x513951;
orb(airBody,airInk,0,-.05,0,.90,.63,2.58);
orb(airBody,orangeAir,0,.055,.10,.83,.58,2.47);
orb(airBody,0xffdda7,0,-.22,.48,.74,.35,1.98);
orb(airBody,0xf7bc66,0,.09,1.75,.68,.66,.55);
orb(airBody,airInk,0,.40,.35,.57,.57,.84);
orb(airBody,0x7bc9c7,0,.50,.47,.515,.51,.72);
for(const side of [-1,1]){
 const wing=orb(airBody,mintAir,side*1.06,-.13,-.19,1.22,.17,.67);
 wing.rotation.y=side*.24;wing.rotation.z=side*.09;
 const cap=orb(airBody,0xf57d95,side*2.06,-.039,-.38,.33,.15,.56);cap.rotation.y=side*.22;
 orb(airBody,0xffecd2,side*.257,.49,1.79,.165,.198,.075);
 orb(airBody,airInk,side*.257+.036,.492,1.842,.063,.098,.050);
 orb(airBody,0xf16f80,side*.45,.25,1.92,.12,.06,.073);
 const wheelStem=box(airBody,airInk,side*.49,-.59,.35,.10,.33,.115);wheelStem.rotation.z=side*.22;
 const wheel=new T.Mesh(new T.TorusGeometry(.20,.085,6,12),mat(airInk));
 wheel.rotation.y=Math.PI*.50;wheel.position.set(side*.60,-.76,.39);airBody.add(wheel);
}
orb(airBody,airInk,.01,.16,2.226,.23,.071,.06);
orb(airBody,0xffdc95,-.012,.178,2.271,.103,.031,.033);
orb(airBody,mintAir,0,.063,-1.99,1.01,.12,.45);
const fin=orb(airBody,0xe16f95,0,.55,-1.84,.125,.67,.45);fin.rotation.x=-.21;
sign(airBody,'AIR MAIL',-.85,.10,-.15,1.48,.42,-Math.PI/2,'#ffedc0','#b74d63');
sign(airBody,'AIR MAIL',.85,.10,-.15,1.48,.42,Math.PI/2,'#ffedc0','#b74d63');
spinner.position.set(0,.05,2.37);
for(const side of [-1,1]){const blade=orb(spinner,airInk,0,side*.39,0,.12,.48,.09);blade.rotation.z=.165;}
orb(spinner,0xffe1aa,0,0,.07,.16,.16,.13);
batchBoardwalk(airBody,1000);batchBoardwalk(spinner,1000);

// One shared fabric mesh with twelve scalloped panels, sized to read from the road.
function mailCanopy(){
 const pos=[],tint=[],idx=[],panels=12,steps=3,bands=6;
 const colors=[new T.Color(0xf475a2),new T.Color(0xffe4a2),new T.Color(0x68c6b8),new T.Color(0xffecc0)];
 for(let panel=0;panel<panels;panel++){
  const base=pos.length/3;
  for(let j=0;j<=bands;j++)for(let k=0;k<=steps;k++){
   const a=(panel+k/steps)*Math.PI*2/panels,f=j/bands,h=f*Math.PI*.51,scallop=Math.sin(Math.PI*k/steps);
   const radius=Math.sin(h)*(1.45+.10*scallop);
   pos.push(Math.cos(a)*radius,2.13+.94*Math.cos(h)-.12*scallop*f*f,Math.sin(a)*radius);
   const c=colors[panel%4],shade=.74+.22*(1-f)+.085*scallop*f;
   tint.push(c.r*shade,c.g*shade,c.b*shade);
   if(j&&k){const n=base+j*(steps+1)+k;idx.push(n-steps-2,n-1,n,n-steps-2,n,n-steps-1);}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(idx);return geo;
}
const mailCanopyGeo=mailCanopy();
const mailCanopyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function lootPlate(loot){
 const {canvas,ctx}=paintedCanvas(384,140,2),color='#'+loot.color.toString(16).padStart(6,'0');
 ctx.beginPath();ctx.roundRect(6,7,372,123,31);ctx.fillStyle='#332542';ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=color;ctx.stroke();
 ctx.beginPath();ctx.roundRect(20,21,76,94,20);ctx.fillStyle=color;ctx.fill();
 ctx.font='900 23px system-ui';ctx.textAlign='center';ctx.fillStyle='#332542';ctx.fillText(loot.badge,58,76,68);
 ctx.textAlign='left';ctx.fillStyle='#fff2d3';ctx.font='900 italic 38px system-ui';ctx.fillText(loot.name,112,59,246);
 ctx.font='700 25px system-ui';ctx.fillStyle=color;ctx.fillText(loot.detail+'  /  +1 scrap',112,95,248);
 return paintedTexture(canvas);
}
const mysteryAir={name:'Mystery Air Mail',badge:'?',detail:'RANDOM ITEM',color:0xd6aeff};
function airCrate(){
 const loot=mysteryAir;
 const group=new T.Group(),canopy=new T.Group();scene.add(group);group.add(canopy);
 softBarrierPart(group,loot.color,.97,.81,.91,0,0,0,.15);
 softBarrierPart(group,0x5b3d5b,.87,.73,.95,0,0,0,.13);
 box(group,0xffe8a9,0,.01,.506,.18,.66,.038).rotation.z=.12;
 box(group,0xffe8a9,0,.01,-.506,.18,.66,.038).rotation.z=-.12;
 box(group,0xffe8a9,0,.403,0,.19,.055,.86);
 canopy.add(new T.Mesh(mailCanopyGeo,mailCanopyMat));
 for(let n=0;n<8;n++){
  const a=(n+.5)*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
  beam(canopy,0x734a6b,[dx*.39,.35,dz*.39],[dx*1.45,2.07,dz*1.45],.019);
 }
 batchBoardwalk(canopy,1000);batchBoardwalk(group,1000);
 const tag=new T.Sprite(new T.SpriteMaterial({map:lootPlate(loot),transparent:true,depthWrite:false}));
 tag.position.y=1.2;tag.scale.set(3.25,1.19,1);tag.visible=false;group.add(tag);
 return {group,canopy,tag};
}
const cargoViews=AIR_CARGO.map(airCrate);
const airCargoRings=AIR_CARGO.map(d=>{
 const ring=new T.Mesh(new T.RingGeometry(1.08,1.36,28),new T.MeshBasicMaterial({color:mysteryAir.color,transparent:true,opacity:.86,side:T.DoubleSide,depthWrite:false}));ring.position.set(d.x,.103,d.z);
 ring.rotation.x=-Math.PI*.5;scene.add(ring);ring.visible=false;return ring;
});
const ribbonArt=paintedCanvas(384,192,2),ribbonInk=ribbonArt.ctx;
ribbonInk.beginPath();ribbonInk.roundRect(10,10,364,172,58);ribbonInk.clip();
ribbonInk.fillStyle='#e65d75';ribbonInk.fillRect(0,0,384,192);
for(let i=-190;i<390;i+=58){ribbonInk.fillStyle='#ffd985';inkPoly(ribbonInk,[[i,0],[i+24,0],[i+214,192],[i+190,192]],'#ffd985');}
ribbonInk.fillStyle='rgba(87,35,75,.84)';ribbonInk.beginPath();ribbonInk.roundRect(45,45,294,102,25);ribbonInk.fill();
ribbonInk.fillStyle='#fff1b7';ribbonInk.font='900 italic 36px Georgia';ribbonInk.textAlign='center';ribbonInk.fillText('CLEAR THE DECK!',192,108,265);
const ribbon=new T.Mesh(new T.PlaneGeometry(16.25,7.0),new T.MeshBasicMaterial({map:paintedTexture(ribbonArt.canvas),transparent:true,opacity:.94,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
ribbon.rotation.x=-Math.PI*.5;ribbon.position.set((AIR.touchX+AIR.stopX)*.5,.102,AIR.z);scene.add(ribbon);ribbon.visible=false;
const skid=new T.Mesh(new T.PlaneGeometry(11,3.9),new T.MeshBasicMaterial({map:paintedTexture((()=>{
 const {canvas,ctx:p}=paintedCanvas(256,96,2);
 p.fillStyle='rgba(55,35,68,.43)';p.beginPath();p.ellipse(126,48,123,39,-.032,0,Math.PI*2);p.fill();
 p.strokeStyle='rgba(53,31,60,.70)';p.lineWidth=5;p.lineCap='round';
 for(const y of [28,43,60,70]){p.beginPath();p.moveTo(22+y*.5,y);p.quadraticCurveTo(141,y-17,246-y*.18,y+9);p.stroke();}
 return canvas;
})()),transparent:true,depthWrite:false}));
skid.rotation.x=-Math.PI*.5;skid.position.set(5.7,.088,AIR.z);scene.add(skid);skid.visible=false;
const airSmokeMat=[0xa081a2,0xf5b491,0xcb87a2].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.60,depthWrite:false}));
const airPuffs=Array.from({length:8},(_,i)=>{
 const m=new T.Mesh(ball,airSmokeMat[i%3]);scene.add(m);m.visible=false;return m;
});
const alert=document.createElement('div');alert.id='air-alert';alert.setAttribute('role','status');alert.hidden=true;document.body.append(alert);
let airArrived=0,lastAirPhase;
function renderAirshow(now){
 const payload=state?.status==='round'?state.air:null;
 const t=payload?payload[0]+Math.max(0,Math.min(66,now-airArrived)):-1,taken=payload?.[1]??0;
 const pose=planePose(t),phase=pose?.phase;
 const wreckGone=goneProps.has(WRECK_ID);
 if(phase!==lastAirPhase){
  if(phase==='fly')audio.cue('airIn');
  if(phase==='warning')audio.cue('airAlert');
  if(phase==='slide'||phase==='wreck'&&lastAirPhase==='warning')audio.cue('airCrash');
  lastAirPhase=phase;
 }
 airPlane.visible=!!pose&&!(wreckGone&&phase==='wreck');skid.visible=hasFloor(5.7,AIR.z,goneProps)&&(phase==='wreck'||phase==='slide');ribbon.visible=phase==='warning';
 if(pose){
  airPlane.position.set(pose.x,pose.y,pose.z);
  airPlane.rotation.set(-pose.pitch,Math.PI/2,pose.roll,'YXZ');
  spinner.rotation.z=phase==='wreck'?.73:reduced?.27:t*(phase==='slide'?.013:.027);
  if(phase==='warning'&&!reduced)ribbon.material.opacity=.89+.08*Math.sin(t*.005);
  else ribbon.material.opacity=.95;
 }
 for(let i=0;i<cargoViews.length;i++){
  const {group,canopy,tag}=cargoViews[i],d=AIR_CARGO[i],alive=t>=d.release&&!(taken&(1<<i))&&(t<d.land||hasFloor(d.x,d.z,goneProps)),falling=t<d.land;
  const opened=falling?T.MathUtils.smoothstep(t-d.release,160,460):1;
  const collapse=falling?0:T.MathUtils.smoothstep(t-d.land,0,580);
  group.visible=alive;canopy.visible=alive&&(falling?opened>.015:!reduced&&collapse<.97);
  airCargoRings[i].visible=alive&&!falling;
  tag.visible=alive&&!falling&&(reduced||collapse>.90);
  if(!alive)continue;
  const f=T.MathUtils.clamp((t-d.release)/(d.land-d.release),0,1);
  const swing=!reduced&&falling?Math.sin(f*Math.PI)*Math.sin(f*10.2+i*.5):0;
  const width=falling?.12+.88*opened:1-.67*collapse;
  const height=falling?.35+.65*opened:1-.93*collapse;
  canopy.scale.set(width,height,width);
  canopy.rotation.z=-.13*swing+collapse*.26;
  canopy.position.set(collapse*.47,-collapse*.36,0);
  group.position.set(d.x+swing*.38,cargoHeight(d,t)+(!falling&&!reduced?Math.sin(t*.003+i)*.04:0),d.z-swing*.13);
  group.rotation.set(0,i*.55+(falling?.21*swing:0),swing*.16);
 }
 for(const [i,puff] of airPuffs.entries()){
  const impact=t-AIR.touch,smoke=phase==='slide'||phase==='wreck'&&!wreckGone;
  puff.visible=smoke&&(reduced?i<3:impact>i*105);
  if(!puff.visible)continue;
  const a=reduced?i*.26:((impact-i*264)%2440+2440)%2440/2440;
  puff.position.set((pose?.x??AIR.stopX)-.65-a*2.35+Math.sin(i*3.0)*a,1.45+a*4.0,AIR.z+Math.sin(i+a*4.)*.73);
  puff.scale.set(.27+a*.73,.24+a*.52,.25+a*.58);
 }
 const message=phase==='warning'?'PLANE GOING DOWN · CLEAR THE RED ZONE':phase==='fly'&&t<3150?'AIR MAIL INBOUND · COLLECT THE DROPS':phase==='slide'?'WHUMP!':phase==='wreck'&&t<AIR.stop+2650?'WRECK ON TRACK · DRIVE AROUND':'';
 if(alert.textContent!==message)alert.textContent=message;
 alert.hidden=!message;alert.dataset.level=phase==='warning'||phase==='slide'?'danger':'cargo';
}

const shieldMat=new T.MeshBasicMaterial({color:0x8de8ed,transparent:true,opacity:.24,wireframe:true});
const contactArt=document.createElement('canvas');contactArt.width=contactArt.height=64;
const contact=contactArt.getContext('2d'),fade=contact.createRadialGradient(32,32,5,32,32,31);
fade.addColorStop(0,'rgba(24,34,44,.59)');fade.addColorStop(.55,'rgba(24,34,44,.45)');fade.addColorStop(1,'rgba(24,34,44,0)');
contact.fillStyle=fade;contact.fillRect(0,0,64,64);
// Soft baked-style grounding for the barriers; no shadow map or postprocessing.
for(const [x,z,w,d] of BLOCKS){
 const shade=new T.Mesh(new T.PlaneGeometry(w+2.4,d+2.4),new T.MeshBasicMaterial({map:paintedTexture(contactArt),transparent:true,opacity:.72,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.position.set(x+.35,.045,z+.45);scene.add(shade);
}
const contactGeometry=new T.PlaneGeometry(2.95,3.65);
const kartContact=document.createElement('canvas');kartContact.width=kartContact.height=128;
const kartContactInk=kartContact.getContext('2d');kartContactInk.drawImage(contactArt,12,10,104,110);
for(const x of [19,109])for(const y of [33,95]){
 const f=kartContactInk.createRadialGradient(x,y,1,x,y,16);f.addColorStop(0,'rgba(16,23,33,.87)');f.addColorStop(.45,'rgba(20,28,37,.53)');f.addColorStop(1,'rgba(20,28,37,0)');
 kartContactInk.fillStyle=f;kartContactInk.fillRect(x-16,y-16,32,32);
}
const contactMaterial=new T.MeshBasicMaterial({map:paintedTexture(kartContact),transparent:true,depthWrite:false});
function kart(slot,character=slot%3){
 const g=new T.Group();scene.add(g); const shade=new T.Mesh(contactGeometry,contactMaterial);shade.rotation.x=-Math.PI/2;shade.position.y=.047;g.add(shade);
 const {root,body,wheels}=kartModel(slot,celRamp,character);g.add(root);
 const shield=new T.Mesh(ball,shieldMat);shield.position.y=.78;shield.scale.set(1.32,1.15,1.63);g.add(shield);
 return {g,body,wheels,shield,shade,rear:wheels.filter(w=>!w.front).map(w=>w.pivot.position),roll:0,steer:0,initialized:false};
}
// Fixed-size trail meshes keep wheel effects cheap even in eight-driver rooms.
const MAX_SKIDS=1536,MAX_PUFFS=36;
const skidGeometry=new T.BufferGeometry();
const skidXYZ=new Float32Array(MAX_SKIDS*18),skidDates=new Float32Array(MAX_SKIDS*6),skidEdge=new Float32Array(MAX_SKIDS*6);
const dynamic=(geometry,name,array,size)=>geometry.setAttribute(name,new T.BufferAttribute(array,size).setUsage(T.DynamicDrawUsage));
dynamic(skidGeometry,'position',skidXYZ,3);dynamic(skidGeometry,'born',skidDates,1);dynamic(skidGeometry,'edge',skidEdge,1);
const skidClock={value:0},skidMaterial=cuttable(new T.MeshBasicMaterial({color:0x221522,transparent:true,depthWrite:false,side:T.DoubleSide}));
const clipSkids=skidMaterial.onBeforeCompile;
skidMaterial.onBeforeCompile=(shader,renderer)=>{
 clipSkids(shader,renderer);shader.uniforms.skidClock=skidClock;
 shader.vertexShader='attribute float born,edge;varying vec2 trail;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrail=vec2(born,edge);');
 shader.fragmentShader='uniform float skidClock;varying vec2 trail;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',
  'float age=skidClock-trail.x; if(age>=22.)discard; float edgeFade=1.-smoothstep(.56,1.,abs(trail.y)); diffuseColor.a*=.66*edgeFade*(1.-smoothstep(9.,22.,age));\n#include <alphatest_fragment>');
};
const tireMarks=new T.Mesh(skidGeometry,skidMaterial);tireMarks.name='Twin tire skid trails';
tireMarks.frustumCulled=false;tireMarks.renderOrder=0;scene.add(tireMarks);
skidGeometry.setDrawRange(0,0);
let skidHead=0,skidCount=0,skidDirty=false,lastSkid=-Infinity,puffHead=0,puffUntil=0;
const puffGeometry=new T.BufferGeometry(),puffXYZ=new Float32Array(MAX_PUFFS*3),puffData=new Float32Array(MAX_PUFFS*3);
dynamic(puffGeometry,'position',puffXYZ,3);dynamic(puffGeometry,'puff',puffData,3);
const puffViewport={value:1};
const driftSmoke=new T.Points(puffGeometry,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{clock:skidClock,screenHeight:puffViewport},
 vertexShader:`
 attribute vec3 puff;uniform float clock,screenHeight;varying vec3 ink;
 void main(){
  float age=(clock-puff.x)/.57;ink=vec3(age,puff.y,puff.z);
  if(age<0.||age>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  vec4 mv=modelViewMatrix*vec4(position+vec3(age*.44*puff.z,age*.57,age*.25*puff.z),1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((.48+age*1.0)*puff.y*screenHeight*projectionMatrix[1][1]/max(2.,-mv.z)*.5,2.,72.);
 }`,
 fragmentShader:`
 varying vec3 ink;
 float lobe(vec2 p,vec2 c,float r){return 1.-smoothstep(r*.73,r,length(p-c));}
 void main(){
  vec2 uv=gl_PointCoord;
  float a=max(max(lobe(uv,vec2(.45,.54),.33),lobe(uv,vec2(.64,.48),.26)),lobe(uv,vec2(.46,.32),.26));
  vec3 cream=mix(vec3(.84,.75,.72),vec3(1.,.96,.83),1.-uv.y);
  vec3 color=mix(cream,vec3(1.,.73,.36),max(0.,abs(ink.z)-1.)*1.8);
  gl_FragColor=vec4(color,a*.55*(1.-smoothstep(.12,1.,ink.x)));
 }`
}));
driftSmoke.name='Cartoon tire puffs';driftSmoke.frustumCulled=false;driftSmoke.renderOrder=3;
scene.add(driftSmoke);driftSmoke.visible=false;puffData.fill(-100);
function clearDriftMarks(){
 skidHead=skidCount=puffHead=puffUntil=0;lastSkid=-Infinity;skidGeometry.setDrawRange(0,0);
 puffData.fill(-100);puffGeometry.attributes.puff.needsUpdate=true;
 driftSmoke.visible=false;
 for(const c of cars.values())c.skidContacts=null;
}
function layRubber(last,x,z,now,index){
 const dx=x-last.x,dz=z-last.z,d=Math.hypot(dx,dz);
 if(d<.28)return false;
 if(d>2.75||!hasFloor(x,z,goneProps)||!hasFloor(last.x,last.z,goneProps)||!hasFloor(last.x+dx*.5,last.z+dz*.5,goneProps)){
  last.x=x;last.z=z;last.nx=last.nz=0;return false;
 }
 const width=.16,nx=dz/d*width,nz=-dx/d*width;
 const ox=last.nx||last.nz?last.nx:nx,oz=last.nx||last.nz?last.nz:nz;
 const i=skidHead*6,y=.033+(index%2)*.0005;
 const ax=last.x,az=last.z;
 skidXYZ.set([ax+ox,y,az+oz,ax-ox,y,az-oz,x+nx,y,z+nz,x+nx,y,z+nz,ax-ox,y,az-oz,x-nx,y,z-nz],i*3);
 skidEdge.set([1,-1,1,1,-1,-1],i);skidDates.fill(now,i,i+6);
 skidHead=(skidHead+1)%MAX_SKIDS;skidCount=Math.min(MAX_SKIDS,skidCount+1);skidDirty=true;lastSkid=now;
 last.x=x;last.z=z;last.nx=nx;last.nz=nz;
 return true;
}
function driftFeedback(c,p,pose,now,reset){
 if(reset||p.out||p.y>.2||!pose.sliding||Math.abs(pose.v)<6||state?.status!=='round'||state.count){c.skidContacts=null;return;}
 const a=c.g.rotation.y,co=Math.cos(a),si=Math.sin(a),origin=c.g.position;
 const contacts=c.skidContacts??=[],firstWheel=c.puffWheel??0;
 for(let j=0;j<c.rear.length;j++){
  const n=(j+firstWheel)%c.rear.length,wheel=c.rear[n],x=origin.x+wheel.x*co+wheel.z*si,z=origin.z-wheel.x*si+wheel.z*co;
  if(!contacts[n]){contacts[n]={x,z,nx:0,nz:0};continue;}
  if(layRubber(contacts[n],x,z,now,n)&&!reduced&&now>=(c.nextPuff??0)){
   const k=puffHead*3,warm=p.drift>=58?.42:0;
   puffXYZ.set([x,.27,z],k);puffData.set([now,.83+Math.random()*.24,(n===0?1:-1)*(1+warm)],k);
   puffHead=(puffHead+1)%MAX_PUFFS;c.puffWheel=1-n;c.nextPuff=now+.071;puffUntil=now+.58;
   puffGeometry.attributes.position.needsUpdate=puffGeometry.attributes.puff.needsUpdate=true;
  }
 }
}
function renderDriftMarks(now){
 skidClock.value=now;puffViewport.value=gl.domElement.height;
 if(skidDirty){
  skidDirty=false;skidGeometry.setDrawRange(0,skidCount*6);
  for(const k of ['position','born','edge'])skidGeometry.attributes[k].needsUpdate=true;
 }
 tireMarks.visible=now<lastSkid+22;
 driftSmoke.visible=!reduced&&now<puffUntil;
}
// Title-only turntable. The character payload does not change collision or handling.
const turntable=new T.Group();turntable.position.set(-5.9,0,14.2);turntable.visible=false;scene.add(turntable);
const stageBase=new T.Mesh(new T.CylinderGeometry(2.32,2.40,.15,36),new T.MeshToonMaterial({color:0x264659,gradientMap:celRamp}));
stageBase.position.y=.074;turntable.add(stageBase);
const stageRim=new T.Mesh(new T.RingGeometry(2.07,2.20,48),new T.MeshBasicMaterial({color:0xf3d395}));
stageRim.rotation.x=-Math.PI/2;stageRim.position.y=.152;turntable.add(stageRim);
const rimMarks=new T.InstancedMesh(new T.BoxGeometry(.16,.033,.073),new T.MeshBasicMaterial({color:0xffefd1}),20),rimPose=new T.Object3D();
for(let j=0;j<20;j++){
 const a=j/20*Math.PI*2;
 rimPose.position.set(Math.sin(a)*2.25,.156,Math.cos(a)*2.25);
 rimPose.rotation.y=a;rimPose.updateMatrix();rimMarks.setMatrixAt(j,rimPose.matrix);
 rimMarks.setColorAt(j,new T.Color(j%5===0?0xffc568:j%2?0x6d8b86:0xf2d9ad));
}
turntable.add(rimMarks);
const stageColors=[0xf3d395,0xffa571,0x95d3bf].map(c=>new T.Color(c));
const titleKarts=CHARACTERS.map((_,id)=>{
 const c=kart(id,id);c.g.position.set(-5.9,.15,14.2);c.g.visible=false;c.shield.visible=false;return c;
});
function paintOwnKart(c){
 const paint=cosmetics.equipped.paint??null;if(c.appliedPaint===paint)return;
 c.appliedPaint=paint;if(!c.paintSkins){c.paintSkins=[];c.body.traverse(m=>{if(m.isMesh){m.material=m.material.clone();c.paintSkins.push(m.material);}});}for(const skin of c.paintSkins)skin.color.setHex(paint??0xffffff);
}
function stageTitle(now,victory=false){
 const active=!state||victory;
 const shown=garagePreview??profile.character;
 turntable.visible=active;
 if(active)stageRim.material.color.copy(stageColors[shown]);
 for(let i=0;i<titleKarts.length;i++){
  const c=titleKarts[i];c.g.visible=active&&i===shown;
  if(c.g.visible){paintOwnKart(c);c.g.rotation.y=reduced?-.67:-.67+(now-profile.yawAt)*(victory?.0032:.00078);}
 }
 if(!active)return false;
 const phone=innerWidth<701,sway=reduced?0:Math.sin(now*.00047)*.34;
 camera.position.set(-13.5+sway,phone?4.8:3.75,22.9+sway*.2);
 look.set(phone?2.2:-10,phone?1.2:2.3,5);
 return true;
}
const toonModels=new Map();
const toonCone=new T.ConeGeometry(1,1,7),toonDisc=new T.CylinderGeometry(1,1,1,20),toonUp=new T.Vector3(0,1,0);
const warningGeo=new T.RingGeometry(2.63,2.87,32),warningFillGeo=new T.CircleGeometry(2.64,32);
const warningMat=new T.MeshBasicMaterial({color:0xff697f,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false});
const warningFillMat=new T.MeshBasicMaterial({color:0xff697f,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false});
function toy(kind){
 if(toonModels.has(kind))return toonModels.get(kind).clone(true);
 const g=new T.Group(),ink=0x382743,ivory=0xffedcd;
 if(kind==='rocket'){
  orb(g,ink,0,-.045,0,.30,.282,.79);orb(g,0xf85c59,0,.035,.025,.292,.29,.79);
  for(const z of [-.35,.28]){const stripe=mesh(g,toonDisc,ivory,0,.034,z,.28,.16,.28);stripe.scale.x=stripe.scale.z=.297;stripe.rotation.x=Math.PI/2;}
  orb(g,0xffcd67,0,.01,-.7,.34,.34,.44);
  const nozzle=mesh(g,toonCone,0xffa45f,0,0,-1.07,.19,.65,.19);nozzle.rotation.x=-Math.PI/2;
  const spark=mesh(g,toonCone,ivory,0,0,-.98,.10,.46,.10);spark.rotation.x=-Math.PI/2;
  for(const side of [-1,1]){
   const fin=box(g,0xf8c567,side*.29,-.08,-.52,.29,.045,.41);fin.rotation.y=side*.45;
   orb(g,ivory,side*.114,.235,.52,.15,.16,.17);orb(g,ink,side*.111,.248,.58,.071,.078,.072);
  }
 }else if(kind==='spike'){
  orb(g,ink,0,-.065,0,.58,.535,.58);orb(g,0x5683b5,0,.02,0,.552,.545,.552);
  for(let n=0;n<12;n++){
   const y=1-(n+.5)/6,r=Math.sqrt(1-y*y),a=n*2.399963;
   const v=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
   const base=orb(g,0x3c4d6b,v.x*.49,v.y*.49,v.z*.49,.34,.34,.34);
   const spike=mesh(g,toonCone,n%2?0xd8edf0:0x96bfde,v.x*.64,v.y*.64,v.z*.64,.15,.40,.15);
   spike.quaternion.setFromUnitVectors(toonUp,v);base.rotation.y=a;
  }
  for(const side of [-1,1]){orb(g,ivory,side*.175,.045,.50,.24,.30,.15);orb(g,ink,side*.15,.082,.565,.098,.128,.072);}
 }else if(kind==='piano'){
  const wood=0x783b52,trim=0xc78265;
  softBarrierPart(g,ink,2.03,1.36,1.21,0,.05,-.12,.09);
  softBarrierPart(g,wood,1.94,1.26,1.15,0,.095,-.086,.08);
  box(g,ink,0,.75,-.10,2.16,.12,1.30);box(g,trim,0,.37,.51,1.78,.43,.068);
  box(g,ink,0,-.033,.66,2.04,.18,.55);box(g,0xc08b62,0,-.13,.55,2.05,.06,.54);
  for(let i=0;i<12;i++){
   const x=(i-5.5)*.149;box(g,ivory,x,.067,.68,.139,.068,.44);
   if(![2,6,9,11].includes(i))box(g,ink,x+.071,.108,.56,.068,.071,.23);
  }
  for(const x of [-.79,.79])for(const z of [-.47,.51]){
   const leg=box(g,wood,x,-.67,z,.21,.47,.20);leg.rotation.z=x*.12;
   orb(g,0xe2a96d,x,-.89,z,.25,.13,.24);
  }
  for(const x of [-.29,0,.29])box(g,0xeaba74,x,-.54,.51,.12,.09,.25);
  box(g,ivory,0,.42,.56,.39,.058,.012);
 }else if(kind==='glove'){
  const red=0xf35776;
  orb(g,ink,0,-.058,.17,.62,.41,.62);orb(g,red,0,.03,.205,.608,.415,.61);
  orb(g,red,.44,-.12,.14,.26,.27,.375);orb(g,0xff9bae,-.14,.29,.57,.25,.075,.21);
  box(g,ivory,0,-.08,-.45,.74,.59,.24);box(g,0x5b4870,0,-.08,-.55,.72,.54,.20);
  const coil=[];
  for(let i=0;i<65;i++){const t=i/64,a=t*8*Math.PI;coil.push(new T.Vector3(Math.cos(a)*.25,Math.sin(a)*.25-.08,-.56-t*1.62));}
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coil),64,.042,6,false),mat(0xafbcc9)));
 }else if(kind==='peel'){
  orb(g,0xaf6843,0,-.04,0,.20,.20,.20);
  for(let i=0;i<4;i++){
   const v=i*Math.PI*.5+.38,dx=Math.sin(v),dz=Math.cos(v);
   for(let j=0;j<4;j++){
    const t=(j+.5)/4,seg=orb(g,j%2?0xffd658:0xffdf76,dx*t*.61,.04+.54*t*t,dz*t*.61,(.41-.18*t),.12,.34);
    seg.rotation.set(dx*t*.6,v,-dz*t*.54);
   }
   orb(g,0x925740,dx*.58,.56,dz*.58,.15,.12,.15);
  }
 }else if(kind==='pie'){
  mesh(g,toonDisc,0x6a4b66,0,-.13,0,.59,.11,.59);
  mesh(g,toonDisc,0xd99054,0,-.03,0,.56,.16,.56);
  orb(g,ivory,0,.08,0,1.05,.33,1.05);
  for(let i=0;i<9;i++){const v=i*Math.PI*2/9;orb(g,0xfff5df,Math.sin(v)*.4,.14,Math.cos(v)*.4,.23,.19,.23);}
  orb(g,0xf36a78,0,.255,0,.22,.23,.22);
 }
 batchBoardwalk(g,1000);toonModels.set(kind,g);return g.clone(true);
}
function toonShot(kind,x,y,z,tx,tz){
 const root=new T.Group(),body=toy(kind);root.add(body);root.position.set(x,y,z);scene.add(root);
 let target;
 if(kind==='piano'){
  target=new T.Group();target.add(new T.Mesh(warningGeo,warningMat),new T.Mesh(warningFillGeo,warningFillMat));
  target.rotation.x=-Math.PI/2;target.position.set(tx,.134,tz);scene.add(target);
 }
 return {root,body,target};
}
const cueLabels=new Map();
function toonImpactTexture(kind){
 if(cueLabels.has(kind))return cueLabels.get(kind);
 const {canvas,ctx:p}=paintedCanvas(320,144,2);
 const item=TOON_ITEMS[kind];p.beginPath();
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,r=i%2?.73:1,x=160+153*Math.cos(a)*r,y=72+66*Math.sin(a)*r;
  if(!i)p.moveTo(x,y);else p.lineTo(x,y);
 }
 p.closePath();p.fillStyle='#'+item.color.toString(16).padStart(6,'0');p.fill();p.strokeStyle='#49304e';p.lineJoin='round';p.lineWidth=6;p.stroke();
 p.textAlign='center';p.textBaseline='middle';p.font='900 italic 53px Georgia';p.fillStyle='#49304e';p.fillText(item.word,159,74,232);
 const texture=paintedTexture(canvas);cueLabels.set(kind,texture);return texture;
}
const cars=new Map(),shots=new Map(),fx=[],pops=[];
const popArt=paintedCanvas(256,128,2),popInk=popArt.ctx;
popInk.lineJoin='round';popInk.beginPath();
for(let i=0;i<20;i++){
 const a=i*Math.PI*.1-.1,r=i%2?.69:1,x=128+Math.cos(a)*121*r,y=64+Math.sin(a)*55*r;
 if(i)popInk.lineTo(x,y);else popInk.moveTo(x,y);
}
popInk.closePath();popInk.fillStyle='#ffbf4d';popInk.strokeStyle='#49304e';popInk.lineWidth=7;popInk.fill();popInk.stroke();
popInk.font='900 italic 55px Georgia';popInk.textAlign='center';popInk.textBaseline='middle';
popInk.fillStyle='#65304b';popInk.fillText('BONK!',129,67,164);
const popTexture=paintedTexture(popArt.canvas);
// One reusable marker: opaque unlit rings and a batched rubber bell, no new lights.
const bellRoot=new T.Group(),bellBody=new T.Group();scene.add(bellRoot);bellRoot.add(bellBody);bellRoot.visible=false;
mesh(bellBody,new T.CylinderGeometry(.45,.85,.95,12),0x49304e,0,0,0,1,1,1);
mesh(bellBody,new T.CylinderGeometry(.40,.78,.92,12),0xffce59,0,.06,0,1,1,1);
mesh(bellBody,tube,0xffe8a2,0,-.40,0,1.03,.15,1.03);
orb(bellBody,0x844764,0,-.63,0,.34,.38,.34);
orb(bellBody,0xffe8a2,0,.61,0,.32,.38,.32);
batchBoardwalk(bellBody,1000);
const bellRingMat=new T.MeshBasicMaterial({color:0xffcf58,side:T.DoubleSide,depthWrite:false});
const bellRing=new T.Mesh(new T.RingGeometry(BELL.radius-.18,BELL.radius,48),bellRingMat);
bellRing.rotation.x=-Math.PI/2;bellRing.position.y=.16;bellRoot.add(bellRing);
const bellProgress=new T.Mesh(new T.RingGeometry(BELL.radius-.53,BELL.radius-.29,48),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,depthWrite:false}));
bellProgress.rotation.x=-Math.PI/2;bellProgress.position.y=.17;bellRoot.add(bellProgress);
const bellBeacon=new T.Mesh(new T.CylinderGeometry(.055,.055,7,5),new T.MeshBasicMaterial({color:0xffe6a0}));
bellBeacon.position.y=3.7;bellRoot.add(bellBeacon);
const dingArt=paintedCanvas(256,128,2),dingInk=dingArt.ctx;
dingInk.fillStyle='#ffcf58';dingInk.beginPath();dingInk.ellipse(128,64,122,55,0,0,Math.PI*2);dingInk.fill();
dingInk.strokeStyle='#49304e';dingInk.lineWidth=6;dingInk.stroke();dingInk.fillStyle='#49304e';dingInk.font='900 italic 51px Georgia';dingInk.textAlign='center';dingInk.fillText('DING!',128,81);
const dingTexture=paintedTexture(dingArt.canvas);
let lastBellCue='',lastBellBeat=-1,bellCelebratedAt=-Infinity;
function renderBell(now){
 const b=state?.status==='round'?state.bell:null,local=state?.players.find(p=>p.id===you),panel=$('bell');
 panel.hidden=!b;bellRoot.visible=!!b&&['warning','active','claimed'].includes(b.phase);
 if(!b){lastBellCue='';lastBellBeat=-1;return;}
 panel.dataset.phase=b.phase;
 const seconds=Math.ceil(b.ms/1000),capturing=b.phase==='active'&&b.claimant===you;
 const title=b.phase==='waiting'?'SCRAP BELL IN '+seconds+'s':b.phase==='unavailable'?'BELL LOST AT SEA':b.phase==='claimed'?(b.winner===you?'DING! +1 POINT · +2 SCRAP':'BELL CLAIMED'):b.phase==='warning'?'SCRAP BELL IN '+seconds+'s':b.contested?'CONTESTED! CLEAR THE RING':capturing?'HOLD IT… '+Math.floor(b.progress)+'%':'RING THE BELL · '+seconds+'s';
 const distance=local&&Number.isFinite(b.x)?Math.round(Math.hypot(b.x-local.x,b.z-local.z)):null;
 const hint=b.phase==='waiting'?'Three scrambles · hold alone to score':b.phase==='unavailable'?'Keep battling · knockouts still score':b.phase==='claimed'?((state.players.find(p=>p.id===b.winner)?.name??'Driver')+' rang it · next scramble soon'):b.phase==='warning'?(b.name+' · '+distance+'m · get ready'):'Hold alone 2.4s · +1 point +2 scrap'+(capturing?'':' · '+distance+'m');
 $('bellTitle').textContent=title;$('bellHint').textContent=hint;
 $('bellFill').style.width=(b.phase==='active'?b.progress:0)+'%';
 const arrow=$('bellArrow');arrow.hidden=distance===null||b.phase==='claimed';
 if(!arrow.hidden)arrow.style.transform='rotate('+(-angle(Math.atan2(b.x-local.x,b.z-local.z)-local.a))+'rad)';
 if(!bellRoot.visible)return;
 bellRoot.position.set(b.x,0,b.z);
 const won=b.phase==='claimed',age=(now-bellCelebratedAt)/1000;
 bellBody.position.y=won?3.6:3.0;
 bellBody.rotation.z=reduced?0:won&&age<1.2?Math.sin(age*30)*.5*Math.exp(-age*2):b.phase==='warning'?Math.sin(now*.008)*.16:Math.sin(now*.003)*.055;
 bellRingMat.color.setHex(b.contested?0xff7896:won?0xb6f8d0:0xffcf58);
 bellRing.scale.setScalar(reduced||won?1:1+.018*Math.sin(now*(b.phase==='warning'?.008:.004)));
 bellProgress.visible=b.phase==='active'&&b.progress>0;
 // drawRange changes the existing ring; no per-frame geometry allocation.
 bellProgress.geometry.setDrawRange(0,Math.floor(b.progress/100*48)*6);
 bellBeacon.visible=!won;bellRoot.visible=!won||age<2.4;
 const cue=b.wave+':'+b.phase;
 if(cue!==lastBellCue){if(b.phase==='warning')audio.cue('bellWarning');if(b.phase==='active')audio.cue('bellOpen');lastBellCue=cue;lastBellBeat=-1;}
 const beat=capturing?Math.floor(b.progress/25):-1;
 if(beat!==lastBellBeat&&beat>=0)audio.cue('bellTick');lastBellBeat=beat;
}
function cartoonPop(x,z,at,tex=popTexture){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,rotation:-.12}));
 sprite.position.set(x,1.2,z);sprite.scale.set(.2,.10,1);scene.add(sprite);
 pops.push({sprite,at});
 if(pops.length>5){const old=pops.shift().sprite;old.removeFromParent();old.material.dispose();}
}
// World-space knockout VFX only. No collider, damage radius, or gameplay timer.
const blastRingGeo=new T.RingGeometry(.92,1,48),blastPuffGeo=new T.IcosahedronGeometry(1,3);
{
 const {position:pos,normal}=blastPuffGeo.attributes;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const a=5*x+3*z,b=5*y-2*z,c=11*z+6*y,d=8*x;
  const sa=Math.sin(a),sb=Math.sin(b),sc=Math.sin(c),sd=Math.sin(d);
  const ca=Math.cos(a),cb=Math.cos(b),cc=Math.cos(c),cd=Math.cos(d);
  const swell=1+.085*sa*sb+.045*cc*sd;
  const gx=.425*ca*sb+.36*cc*cd,gy=.425*sa*cb-.27*sc*sd,gz=.255*ca*sb-.17*sa*cb-.495*sc*sd;
  const radial=x*gx+y*gy+z*gz;
  const nx=x-(gx-radial*x)*.72,ny=y-(gy-radial*y)*.72,nz=z-(gz-radial*z)*.72;
  const len=Math.hypot(nx,ny,nz);
  pos.setXYZ(i,x*swell,y*swell,z*swell);normal.setXYZ(i,nx/len,ny/len,nz/len);
 }
}
const hubGeo=new T.TorusGeometry(.35,.105,6,12),hubMat=new T.MeshBasicMaterial({color:0x3e3854});
const boomPose=new T.Object3D(),giantBooms=[],boomDedupe=new Map();
const blastSoot=[0x504650,0x786573,0x82717a,0x9a8185,0x675a6a].map(c=>new T.Color(c));
const blastFire=[0xffb04c,0xffd982,0xff7839,0xff963b].map(c=>new T.Color(c));
const puffColor=new T.Color();
const blastPuffs=[];
// The curled outer lip, billowing crown, narrow stem, and deck-hugging dust.
for(let i=0;i<13;i++){
 const a=i*Math.PI*2/13,stagger=Math.sin(i*4.8);
 blastPuffs.push({a,d:5.25+.48*stagger,y:11.35+.53*stagger,r:2.7+.49*Math.cos(i*2.1),ratio:.84,kind:0});
}
for(let i=0;i<7;i++){
 blastPuffs.push({a:i*Math.PI*2/7+.45,d:3.1+.26*(i%2),y:13.3+.72*Math.sin(i*1.9),r:2.8+.33*(i%3),ratio:.92,kind:0});
}
blastPuffs.push({a:0,d:.45,y:14.25,r:3.6,ratio:.87,kind:0},{a:1,d:.4,y:10.8,r:3.6,ratio:.7,kind:0});
for(let i=0;i<12;i++){
 blastPuffs.push({a:i*2.399,d:.62+.39*(i%3),y:1.65+.77*i,r:1.13+.08*i+.19*Math.sin(i*2),ratio:1.21,kind:1});
}
for(let i=0;i<11;i++){
 blastPuffs.push({a:i*Math.PI*2/11,d:5.5+.55*(i%3),y:.54+.34*(i%3),r:1.1+.25*(i%3),ratio:.54,kind:2});
}
function removeBoom(b){
 b.cloud.removeFromParent();b.cloud.dispose();b.cloud.material.dispose();
 if(b.ring){b.ring.removeFromParent();b.ring.material.dispose();}
 if(b.hubs){b.hubs.removeFromParent();b.hubs.dispose();}
}
function clearGiantBooms(){while(giantBooms.length)removeBoom(giantBooms.pop());boomDedupe.clear();}
function giantKartBoom(e,now=performance.now()){
 if(!Number.isFinite(e.x)||!Number.isFinite(e.z))return;
 const key=e.id??e.n??null,previous=boomDedupe.get(key);
 if(key!==null&&previous!==undefined&&now-previous<250)return;
 if(key!==null)boomDedupe.set(key,now);
 while(giantBooms.length>=3)removeBoom(giantBooms.shift());
 const local=state?.players.find(p=>p.id===you),near=e.id===you||local&&Math.hypot(local.x-e.x,local.z-e.z)<28;
 if(near)audio.cue('kartBoom');
 const mat=new T.MeshStandardMaterial({roughness:.98,alphaHash:true,emissive:0xf76a2f,emissiveIntensity:0});
 const cloud=new T.InstancedMesh(blastPuffGeo,mat,blastPuffs.length);
 cloud.name='3D knockout mushroom cloud';cloud.frustumCulled=false;cloud.position.set(e.x,0,e.z);scene.add(cloud);
 const b={x:e.x,z:e.z,at:now,cloud,low:reduced};
 if(!b.low){
  b.ring=new T.Mesh(blastRingGeo,new T.MeshBasicMaterial({color:0xffd19a,transparent:true,depthWrite:false,side:T.DoubleSide}));
  b.ring.rotation.x=-Math.PI/2;b.ring.position.set(e.x,.13,e.z);scene.add(b.ring);
  b.hubs=new T.InstancedMesh(hubGeo,hubMat,4);b.hubs.frustumCulled=false;scene.add(b.hubs);
 }
 giantBooms.push(b);renderGiantBooms(now);
}
function renderGiantBooms(now){
 const smooth=T.MathUtils.smoothstep;
 for(const [id,t] of boomDedupe)if(now-t>1600)boomDedupe.delete(id);
 for(let i=giantBooms.length-1;i>=0;i--){
  const b=giantBooms[i],age=Math.max(0,(now-b.at)/1000),end=b.low?1.36:3.45;
  if(age>=end){removeBoom(b);giantBooms.splice(i,1);continue;}
  const rise=b.low?1:smooth(age,.06,.96),bloom=b.low?1:smooth(age,.02,1.12);
  const loft=b.low?0:smooth(age,1.05,3.45),fade=smooth(age,b.low?.58:1.7,end);
  const fire=b.low?0:1-smooth(age,.29,1.43);
  b.cloud.material.emissiveIntensity=.23*fire;
  const nearView=camera.position.distanceTo(b.cloud.position);
  // Preserve the chase view when a knockout happens right in front of the camera.
  b.cloud.material.opacity=(1-fade)*(.46+.54*smooth(nearView,4.5,11));
  for(let n=0;n<blastPuffs.length;n++){
   const p=blastPuffs[n],cap=p.kind===0,stem=p.kind===1;
   const curl=b.low?0:Math.sin(age*2.8+n*.76)*.32;
   const size=(b.low?.68:1)*(cap?(.29+.98*bloom):stem?(.54+.39*bloom):(.27+.83*bloom));
   const d=p.d*(cap?(.22+1.06*bloom+.2*loft):stem?(.35+.75*rise):(.17+1.42*bloom+.6*loft));
   const a=p.a+(b.low?0:age*(cap?.19:stem?.40:.09));
   const y=(cap?.92+rise*p.y:stem?.5+rise*p.y:p.y)+loft*(cap?3.2:stem?1.85:.26);
   boomPose.position.set(Math.cos(a)*d+(cap?loft*1.7:0),y*(b.low?.68:1)+curl,Math.sin(a)*d);
   const r=Math.max(.025,p.r*size*(1+curl*.29));
   boomPose.scale.set(r,r*p.ratio,r*.94);
   boomPose.rotation.set(n*.81+curl,n*.43+a,n*.29-curl);
   boomPose.updateMatrix();b.cloud.setMatrixAt(n,boomPose.matrix);
   puffColor.copy(blastSoot[(n+Math.floor(n/4))%blastSoot.length]).lerp(blastFire[n%4],fire*(cap?(.72-.28*smooth(p.y,11,15)):stem?.98:.48));
   if(!cap&&!stem)puffColor.multiplyScalar(.78);
   b.cloud.setColorAt(n,puffColor);
  }
  b.cloud.instanceMatrix.needsUpdate=b.cloud.instanceColor.needsUpdate=true;
  if(!b.ring)continue;
  b.ring.visible=age<.77;b.ring.scale.setScalar(1.4+18.5*age);
  b.ring.material.opacity=.64*(1-smooth(age,.07,.77));
  b.hubs.visible=age<1.13;
  if(b.hubs.visible){
   for(let n=0;n<4;n++){
    const a=n*Math.PI/2+.4,along=age*(8.5+(n%3));
    boomPose.position.set(b.x+Math.sin(a)*along,Math.max(.24,.58+age*(8+n%2)-age*age*7.6),b.z+Math.cos(a)*along);
    boomPose.scale.setScalar(Math.max(.001,1-smooth(age,.76,1.13)));
    boomPose.rotation.set(a+age*10,age*9,a);boomPose.updateMatrix();b.hubs.setMatrixAt(n,boomPose.matrix);
   }
   b.hubs.instanceMatrix.needsUpdate=true;
  }
 }
}
function sparks(e){
 if(e.type==='tag'||e.type==='airKO'||e.type==='wheelKO')giantKartBoom(e);
 if(['hit','bump','toonHit'].includes(e.type)){const c=cars.get(e.id);if(c)c.bonkAt=performance.now();}
 if(e.type==='bellScore'){
  bellCelebratedAt=performance.now();audio.cue('bellScore');
  feed(e.id===you?'DING! +1 POINT · +2 SCRAP · ESCAPE TURBO!':e.by+' rang the Scrap Bell!');
  if(!reduced){cartoonPop(e.x,e.z,bellCelebratedAt,dingTexture);for(let i=0;i<16;i++){
   const a=i*2.399,k=mesh(scene,diamond,i%2?0xffd458:0xb6f8d0,e.x,1.2,e.z,.17,.27,.17);
   fx.push({k,at:bellCelebratedAt,vx:Math.sin(a)*7,vz:Math.cos(a)*7,vy:6+i%3});
  }}
  while(fx.length>55)scene.remove(fx.shift().k);return;
 }
 if(e.type==='bellMoved'){feed('DECK GONE! THE SCRAP BELL MOVED');return;}
 if(e.type==='bellWarning'||e.type==='bellOpen')return;
 if(e.type==='toonCast'){
  if(e.id===you){audio.cue('fire');feed(TOON_ITEMS[e.by]?.name??'');}return;
 }
 if(e.type==='pieRainSplat'){
  if(!reduced)cartoonPop(e.x,e.z,performance.now(),toonImpactTexture('pie'));
  const p=state?.players.find(p=>p.id===you);if(p&&Math.hypot(p.x-e.x,p.z-e.z)<17)audio.cue('splat');return;
 }
 if(e.type==='beachBallRam'||e.type==='beachBallBump'||e.type==='beachBallSplash'){
  if(e.id===you){audio.cue('bonk');if(e.type!=='beachBallSplash')feed(e.type==='beachBallRam'?'BEACH BALL BANK SHOT!':'BONK!');}
  if(!reduced&&e.type==='beachBallBump')cartoonPop(e.x,e.z,performance.now());return;
 }
 if(e.type==='toonHit'){
  if(e.id===you){const word=TOON_ITEMS[e.by]?.word;if(word)feed(word);if(e.by==='pie'&&!reduced){document.getElementById('hud').classList.remove('cream-splat');void document.getElementById('hud').offsetWidth;document.getElementById('hud').classList.add('cream-splat');}}return;
 }
 if(e.type==='toonImpact'){
  const item=TOON_ITEMS[e.kind];if(!item)return;
  if(!reduced)cartoonPop(e.x,e.z,performance.now(),toonImpactTexture(e.kind));
  const local=state?.players.find(p=>p.id===you);
  if(local&&Math.hypot(local.x-e.x,local.z-e.z)<24)audio.cue(e.kind==='piano'?'plonk':e.kind==='pie'?'splat':e.kind==='rocket'?'pop':'bump');
  return;
 }
 if(e.type==='deckCrack'){if(e.id===you){audio.cue('bump');feed('DECK CRACKED! SMASH AGAIN');}return;}
 if(e.type==='splash'){
  if(e.id===you){audio.cue('bump');feed('SPLASH! BACK ON THE PIER IN A MOMENT');}
  if(!reduced)for(let i=0;i<10;i++){
   const t=i*2.399,k=mesh(scene,diamond,i%2?0xaeeeee:0x65cec1,e.x,-1.35,e.z,.18,.34,.18);
   fx.push({k,at:performance.now(),vx:Math.sin(t)*4.2,vz:Math.cos(t)*4.2,vy:5+i%3});
  }
  while(fx.length>55)scene.remove(fx.shift().k);return;
 }
 if(e.type==='demolish'){
  if(!reduced)for(let i=0;i<10;i++){
   const t=i*2.399,k=mesh(scene,i%2?cube:diamond,[0xf4b375,0xa76a86,0xd9a380][i%3],e.x,.68,e.z,.18+i*.025,.15,.20);
   k.rotation.y=t;fx.push({k,at:performance.now(),vx:Math.sin(t)*(4+i*.23),vz:Math.cos(t)*(4+i*.23),vy:3.7+i%4});
  }
  while(fx.length>55)scene.remove(fx.shift().k);
  if(e.id===you){audio.cue('bump');feed(e.deck?'DECK COLLAPSED! WATCH THE GAP':e.rail?'SEAWALL BREACHED!':e.wreck?'PLANE WRECK CLEARED!':e.boat?'SAILBOAT SUNK!':e.wall?'SCRAP BARRIER SMASHED!':'PROP SMASHED!  B / BUILD TO PLACE A BARRIER');}
  return;
 }
 if(e.type==='built'||e.type==='buildDenied'){
  if(e.id===you){if(e.type==='built')audio.cue('pickup');feed(e.type==='built'?'SCRAP BARRIER BUILT!':e.why);}
  return;
 }
 if(e.type==='bump'&&!reduced){
  let best=1.8,hit;
  for(const b of rubberProps){
   const gap=Math.hypot(Math.max(Math.abs(e.x-b.x)-b.w/2,0),Math.max(Math.abs(e.z-b.z)-b.d/2,0));
   if(gap<best){best=gap;hit=b;}
  }
  if(hit){
   const at=performance.now();
   if(at-hit.hit>240)cartoonPop(e.x,e.z,at);
   hit.hit=at;
  }
 }
 const total=e.type==='tag'?11:e.type==='hit'?7:4;
 for(let i=0;i<total;i++){
  const t=i*2.399, k=mesh(scene,diamond,e.type==='airPickup'?(AIR_LOOT[e.item]?.color??TOON_ITEMS[e.item]?.color??0xffd458):e.type==='pickup'?0xffd458:e.type==='shield'?0x7ae5ee:0xff8c55,e.x,.5,e.z,.16,.23,.16);
  fx.push({k,at:performance.now(),vx:Math.sin(t)*(3+i*.25),vz:Math.cos(t)*(3+i*.25),vy:3+i%4});
 }
 while(fx.length>55)scene.remove(fx.shift().k);
}
let ws=null,room='',you='',state=null,practice=false,noticeTimer=0,pendingFire=false,pendingBuild=false,pendingSlam=false,pendingRamp=false;
const profile={name:'',character:0,yawAt:performance.now()};
const crashReplay=createCrashReplay($('results'));
const cosmetics=mountCosmetics($('garage'),{canPreviewHorn:()=>audio.enabled});
let garagePreview=null;
try{
 const saved=JSON.parse(localStorage.getItem('battle-karts.profile')||'null');
 if(saved){profile.name=profileName(saved.name).name;profile.character=validCharacter(saved.character);}
}catch{}
function persistProfile(){try{localStorage.setItem('battle-karts.profile',JSON.stringify({name:profile.name,character:profile.character}));}catch{}}
function showProfileMessage(message,kind){
 $('profileNotice').textContent=message;$('profileNotice').dataset.state=kind;
 if(kind==='error')$('driver').setAttribute('aria-invalid','true');else $('driver').removeAttribute('aria-invalid');
}
function setDriverName(name){profile.name=name;persistProfile();$('driver').value=name;showProfileMessage('Username saved.','saved');}
function showGaragePreview(value){garagePreview=value;$('kartName').textContent=CHARACTERS[value??profile.character];}
function updateGarage(){
 showGaragePreview(null);
 for(const button of document.querySelectorAll('[data-character]'))button.setAttribute('aria-pressed',String(Number(button.dataset.character)===profile.character));
}
function setGarageOpen(open){
 showGaragePreview(null);$('characterChoices').hidden=!open;$('changeCharacter').setAttribute('aria-expanded',String(open));
 $('garage').dataset.picking=String(open);
}

const poseHistory=[];
let clockOffset=null;
const input={up:false,down:false,left:false,right:false,drift:false};
const heldInputs=Object.fromEntries(Object.keys(input).map(k=>[k,new Set()]));
function setInput(k,source,on){const held=heldInputs[k];if(on)held.add(source);else held.delete(source);input[k]=held.size>0;}
function clear(){for(const k of Object.keys(input)){heldInputs[k].clear();input[k]=false;}pendingFire=pendingBuild=pendingSlam=pendingRamp=false;}
function send(m){if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(m));}
const roomExchange=installRoomExchange();
function setMenuBusy(busy){for(const id of ['practice','create','joinSubmit','openJoin'])$(id).disabled=busy;}
function connect(type){
 if(ws)return;
 $('code').removeAttribute('aria-invalid');setMenuBusy(true);
 const next=browserRoomSocket(type,roomExchange,()=>room);ws=next;
 $('notice').textContent=type==='practice'?'Starting practice...':type==='create'?'Opening your room...':'Joining room...';
 next.addEventListener('open',()=>send({type,name:profile.name,character:profile.character,code:type==='join'?roomExchange.code:$('code').value}));
 next.addEventListener('message',({data})=>{
  const d=JSON.parse(data);
  if(d.type==='error'){$('notice').textContent=d.message;if(!you)next.close();return;}
  if(d.type==='profileSaved'){setDriverName(d.name);return;}
  if(d.type==='profileError'){showProfileMessage(d.message,'error');return;}
  if(d.type==='joined'){if(type==='join')roomExchange.connected();you=d.id;room=d.code;practice=d.practice;setMenuBusy(false);$('notice').textContent='';$('roomCode').textContent=room;return;}
  if(d.type==='state'){crashReplay.ingest(d);cosmetics.observe(d.events,you);const was=state?.status;state=d;airArrived=performance.now();recordPoses(d,airArrived,was!==d.status);syncDemolition(d);if(was!==d.status){clear();if(d.status==='round'){clearDriftMarks();clearGiantBooms();}}paintUI();for(const e of d.events){sparks(e);if(e.id===you){audio.cue(e.type);if(['hit','bump','tag'].includes(e.type)){$('hud').classList.remove('impact');void $('hud').offsetWidth;$('hud').classList.add('impact');}if(e.type==='pickup')feed(TOON_ITEMS[e.by]?TOON_ITEMS[e.by].name+' / USE READY':'Pickup ready · SPACE / USE');if(e.type==='drift')feed('DRIFT TURBO!');if(e.type==='rampBuilt')feed('RAMP BUILT');if(e.type==='rampJump'&&e.gap)feed('GAP JUMP!');if(e.type==='wheelKO')feed('FLATTENED BY THE FERRIS WHEEL!');}if(e.type==='tag')feed(e.by+' scored a knockout');
   if(e.type==='wheelRoll')feed('RUNAWAY FERRIS WHEEL!');
   if(e.type==='airKO')feed(e.id===you?'WIPED OUT BY AIR MAIL!':'Air mail took out '+(d.players.find(p=>p.id===e.id)?.name||'a driver'));
   if(e.type==='airPickup'&&e.id===you){audio.cue('pickup');const loot=AIR_LOOT[e.item]??TOON_ITEMS[e.item];feed((loot?.name??'Airdrop')+(e.repair?' +1 HP':'')+(e.scrap?' +'+e.scrap+' scrap':'')+' / USE READY');}}return;}
 });
 next.addEventListener('close',()=>{if(ws!==next)return;const was=!!you;ws=null;state=null;poseHistory.length=0;clockOffset=null;you=room='';clear();clearDriftMarks();clearGiantBooms();crashReplay.ingest(null);syncDemolition(null);paintUI();setMenuBusy(false);if(was)$('notice').textContent='Disconnected. Start Practice or create another room.';else if($('notice').textContent.endsWith('...'))$('notice').textContent='Could not connect. Try again.';});
}
function feed(s){$('feed').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{$('feed').textContent='';},2400);}
function list(node,values){const key=values.join('\n');if(node.dataset.values===key)return;node.dataset.values=key;node.replaceChildren(...values.map(v=>{const e=document.createElement('li');e.textContent=v;return e;}));}
function paintUI(){
 const playing=state?.status==='round',results=state?.status==='results',local=state?.players.find(p=>p.id===you),isHost=state?.host===you;
 const view=playing?'round':results?'results':you?'lobby':'entry',previous=$('menu').dataset.view;
 $('menu').dataset.view=view;$('menu').hidden=playing;$('entry').hidden=!!you;$('lobby').hidden=!you||playing||results;$('results').hidden=!results;$('leave').hidden=!you;$('liveSettingsHint').hidden=!playing;
 if(previous!==view&&view!=='entry')setGarageOpen(false);
 if(previous!==view&&view==='round')for(const id of ['controlsDialog','settingsDialog']){if($(id).open)$(id).close();}
 if(previous!==view&&(view==='lobby'||view==='results'))requestAnimationFrame(()=>$(view==='lobby'?'lobbyTitle':'winner').focus({preventScroll:true}));
 $('hud').hidden=!playing;$('touch').hidden=!playing;
 if(!state)return;
 $('matchLabel').textContent=practice?'PRACTICE':'PRIVATE BATTLE';const fill=state.fill??0,humans=state.players.filter(p=>!p.bot).length;
 $('roomStatus').textContent=practice?'Practice with two bots':humans+'/8 players'+(fill?' | Starts with '+fill+(fill===1?' bot':' bots'):'');
 $('resultsStatus').textContent='Knockouts + Scrap Bells · First to 7 points or lead at 90s';
 $('timer').classList.toggle('urgent',state.ms<15000&&!state.count);
 $('start').hidden=!isHost;$('start').disabled=!isHost;
 list($('players'),state.players.map(p=>p.name+(p.bot?' (bot)':'')+(p.id===you?' (you)':'')+(p.id===state.host?' ★':'')));
 let sec=Math.ceil(Math.min(90000,state.ms)/1000);$('timer').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 $('count').textContent=state.count?Math.ceil(state.count/1000):local?.out?'RESPAWNING':'';
 const scrap=local?.scrap??0;$('scrapCount').textContent='SCRAP '+scrap+' | B WALL / R RAMP';$('touchBuild').disabled=scrap<1;$('touchRamp').disabled=scrap<2;
 const gag=state.gags,gagAlert=$('gagAlert');gagAlert.hidden=!playing||!gag;
 if(!gagAlert.hidden){
  const title=gag.kind==='balls'?'BEACH BALL STAMPEDE':'PIE WEATHER';const tip=gag.wait?' in '+Math.ceil(gag.wait/1000)+'s':gag.kind==='balls'?' | Ram the balls':' | Dodge the pink circles';
  const label=title+tip;if(gagAlert.textContent!==label)gagAlert.textContent=label;gagAlert.dataset.kind=gag.kind;
 }
 const wheel=state.wheel,wheelAlert=$('wheelAlert');wheelAlert.hidden=!playing||!Number.isFinite(wheel)||wheel>FERRIS.roll;
 if(!wheelAlert.hidden){const label=wheel<0?'FERRIS WHEEL LOOSE IN '+Math.ceil(-wheel/1000)+'s':'RUNAWAY FERRIS WHEEL!';if(wheelAlert.textContent!==label)wheelAlert.textContent=label;}
 $('health').textContent=local?'HP '+local.hp+'/2  ·  POINTS '+local.score+'/7':'';
 const airGear=local?.airGear?AIR_LOOT[local.item]:null,toon=TOON_ITEMS[local?.item];
 $('itemName').textContent=(airGear?.name??toon?.name)?.toUpperCase()||({pulse:'PULSE ORB',boost:'TURBO',shield:'BUBBLE SHIELD'})[local?.item]||'NO PICKUP';
 const item=local?.item||'none';$('item').dataset.kind=item;$('item').style.setProperty('--toy-accent',toon?'#'+toon.color.toString(16).padStart(6,'0'):'');$('item').classList.toggle('toon-item',!!toon);
 $('itemIcon').textContent=toon?.icon||({pulse:'◉',boost:'»',shield:'◈'})[item]||'?';
 $('itemHint').textContent=toon?('USE / '+toon.hint):({pulse:'SPACE · FIRE STRAIGHT',boost:'SPACE · SPEED BURST',shield:'SPACE · BLOCK ONE HIT'})[item]||'DRIVE THROUGH A CRATE';
 $('driftMeter').hidden=!local?.sliding;$('driftFill').style.width=(local?.drift||0)+'%';
 $('driftLabel').textContent=local?.drift>=58?'RELEASE SHIFT · TURBO':'HOLD TURN + SHIFT';
 if(results){const order=(state.rank?.length?state.rank:state.players).slice().sort((a,b)=>b.score-a.score);$('winner').textContent=order.length>1&&order[0].score===order[1].score?'Tie game':order[0].name+' wins';list($('rank'),order.map(p=>p.name+(p.bot?' (bot)':'')+' · '+p.score+' points ('+(p.score-(p.bells??0))+' KOs + '+(p.bells??0)+' bells)'));$('rematch').hidden=!isHost;}
}
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 $('motion').onclick=()=>{reduced=!reduced;$('motion').textContent=reduced?'Motion low':'Motion full';$('motion').setAttribute('aria-pressed',String(reduced));};
 $('sound').onclick=async()=>{await audio.toggle();$('sound').textContent=audio.enabled?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(audio.enabled));};
 $('create').onclick=()=>connect('create');
 $('practice').onclick=()=>connect('practice');
 function showJoin(open,focus=true){
  $('menu').dataset.joining=String(open);$('joinFields').hidden=!open;$('openJoin').setAttribute('aria-expanded',String(open));
  if(open&&focus)$('code').focus();if(!open)$('code').removeAttribute('aria-invalid');
 }
 $('openJoin').onclick=()=>roomExchange.join(()=>connect('join'));
 $('code').addEventListener('input',()=>{$('code').value=$('code').value.toUpperCase().replace(/[^A-F0-9]/g,'');$('code').removeAttribute('aria-invalid');$('notice').textContent='';});
 $('entry').onsubmit=e=>{
  e.preventDefault();
  if($('joinFields').hidden){connect('practice');return;}
  if(!/^[A-F0-9]{6}$/.test($('code').value)){$('notice').textContent='Enter the six-character room code.';$('code').setAttribute('aria-invalid','true');$('code').focus();return;}
  connect('join');
 };
 $('start').onclick=$('rematch').onclick=()=>send({type:'start'});
 $('leave').onclick=()=>{const prev=ws;ws=null;prev?.close();you=room='';state=null;poseHistory.length=0;clockOffset=null;clear();clearDriftMarks();clearGiantBooms();crashReplay.ingest(null);syncDemolition(null);setMenuBusy(false);$('notice').textContent='';paintUI();$('practice').focus();};
 $('copy').onclick=()=>roomExchange.host(room);
 setMenuBusy(false);$('notice').textContent='';
 let inviteHash=location.hash;
 if(window.parent!==window){try{inviteHash=window.parent.location.hash;}catch{}}
 const relayInvite=new URLSearchParams(inviteHash.slice(1)).get('relay');
 if(/^[a-f0-9]{24}$/.test(relayInvite??''))roomExchange.join(()=>connect('join'),relayInvite);
 const requested=null;
 if(requested&&/^[A-F0-9]{6}$/i.test(requested)){$('code').value=requested.toUpperCase();showJoin(true,false);}
 if(reduced){$('motion').textContent='Motion low';$('motion').setAttribute('aria-pressed','true');}
 $('openControls').onclick=()=>{clear();$('controlsDialog').showModal();};
 $('openSettings').onclick=()=>{
  clear();setGarageOpen(false);$('settingsNotice').textContent='';$('driver').value=profile.name;showProfileMessage('','');$('settingsDialog').showModal();
 };
 $('profileForm').onsubmit=e=>{
  e.preventDefault();
  const parsed=profileName($('driver').value);
  if(parsed.error){showProfileMessage(parsed.error,'error');$('driver').focus();return;}
  if(you&&ws?.readyState===WebSocket.OPEN){showProfileMessage('Saving...','');send({type:'profile',name:parsed.name});}
  else setDriverName(parsed.name);
 };
 $('driver').addEventListener('input',()=>showProfileMessage('',''));
 $('changeCharacter').onclick=()=>{const open=$('characterChoices').hidden;setGarageOpen(open);if(open)document.querySelector('[data-character][aria-pressed=true]')?.focus();};
 for(const button of document.querySelectorAll('[data-character]'))button.onclick=()=>{
  profile.character=validCharacter(Number(button.dataset.character));profile.yawAt=performance.now();
  persistProfile();updateGarage();setGarageOpen(false);$('changeCharacter').focus();
 };
 const choices=[...document.querySelectorAll('[data-character]')];
 for(const button of choices){
  const preview=()=>{if(!$('characterChoices').hidden)showGaragePreview(validCharacter(Number(button.dataset.character)));};
  button.addEventListener('focus',preview);
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview();});
 }
 $('characterChoices').addEventListener('pointerleave',()=>{showGaragePreview(document.activeElement?.matches('[data-character]')?Number(document.activeElement.dataset.character):null);});
 $('garage').addEventListener('keydown',e=>{
  if($('characterChoices').hidden)return;
  if(e.key==='Escape'){e.stopPropagation();setGarageOpen(false);$('changeCharacter').focus();return;}
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();
   const at=Math.max(0,choices.indexOf(document.activeElement)),step=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;
   choices[(at+step+choices.length)%choices.length].focus();
  }
 });
 $('driver').value=profile.name;updateGarage();

 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen();}
  catch{$('settingsNotice').textContent='Fullscreen is unavailable in this browser.';}
 };
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';});
const keys={w:'up',a:'left',s:'down',d:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Shift:'drift'};
function handle(e,on){if(state?.status!=='round'||$('settingsDialog').open)return;const k=keys[e.key]||keys[e.key.toLowerCase()];
 if(k){setInput(k,'key:'+(e.code||e.key),on);e.preventDefault();}else if(e.code==='Space'){if(on&&!e.repeat)pendingFire=true;e.preventDefault();}
 else if(e.code==='KeyH'){if(on&&!e.repeat&&audio.enabled)cosmetics.playHorn();e.preventDefault();}
 else if(e.code==='KeyR'){if(on&&!e.repeat)pendingRamp=true;e.preventDefault();}
 else if(e.code==='KeyB'){if(on&&!e.repeat)pendingBuild=true;e.preventDefault();}
 else if(e.code==='KeyX'){if(on&&!e.repeat)pendingSlam=true;e.preventDefault();}
}
window.addEventListener('keydown',e=>handle(e,true));window.addEventListener('keyup',e=>handle(e,false));
window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setInput(b.dataset.key,'pointer:'+e.pointerId,true);};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{setInput(b.dataset.key,'pointer:'+e.pointerId,false);};
}
$('touchFire').onpointerdown=e=>{e.preventDefault();pendingFire=true;};
$('touchBuild').onclick=e=>{e.preventDefault();pendingBuild=true;};
$('touchRamp').onclick=e=>{e.preventDefault();pendingRamp=true;};
$('touchSlam').onclick=e=>{e.preventDefault();pendingSlam=true;};
setInterval(()=>{if(state?.status==='round'){send({type:'input',...input,fire:pendingFire,build:pendingBuild,slam:pendingSlam,ramp:pendingRamp});pendingFire=pendingBuild=pendingSlam=pendingRamp=false;}},34);
// Time-based positions remove the stop/start rhythm of the 15 Hz snapshots.
function recordPoses(d,at,reset){
 if(reset){poseHistory.length=0;clockOffset=null;}
 if(!Number.isFinite(d.stamp))return;
 const offset=at-d.stamp;
 if(poseHistory.length&&(d.stamp<=poseHistory.at(-1).stamp||Math.abs(offset-clockOffset)>800)){
  poseHistory.length=0;clockOffset=null;
 }
 if(clockOffset===null||Math.abs(offset-clockOffset)>800)clockOffset=offset;
 else clockOffset=Math.min(offset,clockOffset+.12);
 poseHistory.push({stamp:d.stamp,players:new Map(d.players.map(p=>[p.id,p]))});
 if(poseHistory.length>5)poseHistory.shift();
}
function samplePose(p,now,local){
 if(!poseHistory.length||clockOffset===null||p.out||state?.status!=='round'||state.count)return p;
 if(local){
  // Small visual-only prediction for your kart. Never run game rules on the client.
  const lead=Math.max(0,Math.min(.082,(now-clockOffset-poseHistory.at(-1).stamp)/1000));
  return {x:p.x+(p.vx??0)*lead,z:p.z+(p.vz??0)*lead,a:p.a+(p.yawRate??0)*lead,y:p.y??0,steer:p.steer,v:p.v,sliding:p.sliding};
 }
 const target=now-clockOffset-86;
 let older=poseHistory[0],newer=older;
 for(const snapshot of poseHistory){newer=snapshot;if(snapshot.stamp>=target)break;older=snapshot;}
 const from=older.players.get(p.id),to=newer.players.get(p.id);
 if(!from||!to||from.out||to.out||from.spawnSeq!==p.spawnSeq||to.spawnSeq!==p.spawnSeq)return p;
 const k=older===newer?0:T.MathUtils.clamp((target-older.stamp)/(newer.stamp-older.stamp),0,1);
 return {x:from.x+(to.x-from.x)*k,z:from.z+(to.z-from.z)*k,a:from.a+angle(to.a-from.a)*k,y:(from.y??0)+((to.y??0)-(from.y??0))*k,steer:(from.steer??0)+((to.steer??0)-(from.steer??0))*k,v:from.v+(to.v-from.v)*k,sliding:k<.5?from.sliding:to.sliding};
}
let cameraYaw=0;
const camPos=new T.Vector3(),sideCam=new T.Vector3(),aim=new T.Vector3(),look=new T.Vector3();
const cameraAnchor=1.74;
const cameraBoxes=[
 ...LANDMARKS.map(([x,z,w,d,a],i)=>[x,z,w,d,a,0,i<6?3.5:i<9?4.6:i===9?17.9:i<14?5.2:i<22?5.3:i<31?5.8:i<35?1.2:i<43?4.5:1.35,.23,propKey(i+BLOCKS.length)]),
 ...LANDMARKS.slice(0,9).map(([x,z,w,d,a],i)=>[x,z,w+(i<6?1.58:2.57),d+(i<6?2.12:2.88),a,i<6?2.73:3.19,i<6?5.68:i===6?10.85:7.9,.42,propKey(i+BLOCKS.length)]),
 [-8.70,-56,4.8,4.7,0,13.65,17.7,.41,16],
 ...BLOCKS.map(([x,z,w,d],i)=>[x,z,w+.16,d+.16,0,0,1.52,.12,i]),
 [-4,42.5,16.3,1.3,0,4.55,8.7,.36,19],
 [20,56,15.8,1.54,0,5.0,18.7,.46,17],
].map(([x,z,w,d,a,lo,hi,pad,id])=>({x,z,c:Math.cos(a),s:Math.sin(a),w:w*.5,d:d*.5,lo,hi,pad,id}));
const wreckCameraBox={x:AIR.stopX,z:AIR.z,c:1,s:0,w:AIR.halfX,d:AIR.halfZ,lo:0,hi:1.62,pad:.40,id:WRECK_ID};
function clearChase(out,p){
 const dx=out.x-p.x,dy=out.y-cameraAnchor,dz=out.z-p.z,len=Math.hypot(dx,dy,dz);
 let best=1;
 for(let i=0,max=cameraBoxes.length+(state?.air?.[0]>=AIR.stop?1:0);i<max;i++){
  const b=cameraBoxes[i]??wreckCameraBox;if(goneProps.has(b.id))continue;
  if(Math.abs(p.x-b.x)>19||Math.abs(p.z-b.z)>19)continue;
  const ox=p.x-b.x,oz=p.z-b.z;
  const xx=ox*b.c-oz*b.s,zz=ox*b.s+oz*b.c;
  // In a close squeeze do not let the padded shell trap the camera at its anchor.
  const starts=[xx,cameraAnchor,zz],deltas=[dx*b.c-dz*b.s,dy,dx*b.s+dz*b.c];
  const insidePad=Math.abs(xx)<=b.w+b.pad&&Math.abs(zz)<=b.d+b.pad&&cameraAnchor>b.lo-b.pad&&cameraAnchor<b.hi+b.pad;
  const pad=insidePad?0:b.pad;
  const lo=[-b.w-pad,b.lo-pad,-b.d-pad],hi=[b.w+pad,b.hi+pad,b.d+pad];let near=0,far=best;
  for(let j=0;j<3&&near<=far;j++){
   if(Math.abs(deltas[j])<1e-6){if(starts[j]<lo[j]||starts[j]>hi[j])near=Infinity;continue;}
   const u=(lo[j]-starts[j])/deltas[j],v=(hi[j]-starts[j])/deltas[j];
   near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v));
  }
  if(near<=far&&far>=0)best=Math.min(best,Math.max(0,near-.34/Math.max(.3,len)));
 }
 if(best<1)out.set(p.x+dx*best,cameraAnchor+dy*best,p.z+dz*best);
 return best;
}
function placeChase(p,sx,sz,dt,first){
 camPos.set(p.x-sx*8.4,5.45,p.z-sz*8.4);
 const distance=()=>Math.hypot(camPos.x-p.x,camPos.z-p.z,camPos.y-cameraAnchor);
 if(clearChase(camPos,p)<.72){
  let best=distance();
  for(const side of [-1,1,0]){
   const behind=side?5.45:3.2,across=side*4.35;
   sideCam.set(p.x-sx*behind+sz*across,side?5.65:8.1,p.z-sz*behind-sx*across);
   clearChase(sideCam,p);
   const d=Math.hypot(sideCam.x-p.x,sideCam.z-p.z,sideCam.y-cameraAnchor)*(side?1:.91);
   if(d>best){camPos.copy(sideCam);best=d;}
  }
 }
 const k=first?1:1-Math.exp(-dt*(reduced?7:11));
 camera.position.lerp(camPos,k);
 // Pull in immediately when obstructed; ease back out rather than jumping sides.
 clearChase(camera.position,p);
 const horizontal=Math.hypot(camera.position.x-p.x,camera.position.z-p.z),lead=Math.min(5,horizontal*.54);
 aim.set(p.x+sx*lead,Math.min(1.65,1.05+(8.4-horizontal)*.17)+Math.min(.9,p.y*.34),p.z+sz*lead);
 look.lerp(aim,k);
}
function resize(){gl.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
let last=performance.now(),hadCar=false,cameraSpawn;
const gagBallArt=paintedCanvas(384,160,1);
for(let i=0;i<8;i++){
 const c=gagBallArt.ctx,x=i*48;c.fillStyle=['#ff7465','#fff1c9','#50b4c6','#fff1c9','#f7c058','#fff1c9','#a98bd7','#fff1c9'][i];c.fillRect(x,0,49,160);
 c.fillStyle='#3e315353';c.fillRect(x,0,2,160);c.fillStyle='#ffffff75';c.fillRect(x+2,0,1,160);
}
gagBallArt.ctx.fillStyle='#f9edd2';gagBallArt.ctx.fillRect(0,0,384,8);gagBallArt.ctx.fillRect(0,152,384,8);
const gagBallGeometry=new T.SphereGeometry(SHENANIGANS.ballRadius,26,16);
const gagBallMaterial=new T.MeshToonMaterial({map:paintedTexture(gagBallArt.canvas),gradientMap:celRamp});
const pieTargetGeo=new T.RingGeometry(SHENANIGANS.pieRadius-.23,SHENANIGANS.pieRadius,36),pieFillGeo=new T.CircleGeometry(SHENANIGANS.pieRadius-.25,36);
const pieTargetMat=new T.MeshBasicMaterial({color:0xff9d8d,transparent:true,opacity:.97,depthWrite:false,side:T.DoubleSide});
const pieFillMat=new T.MeshBasicMaterial({color:0xdb5469,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
const ballRingGeo=new T.RingGeometry(1.33,1.54,30),ballRingMat=new T.MeshBasicMaterial({color:0xffe6a6,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
const gagBalls=new Map(),ballSpots=new Map(),gagPies=new Map();
function renderGags(now,dt){
 const g=state?.status==='round'?state.gags:null,age=Math.min(.085,Math.max(0,(now-airArrived)/1000)),seen=new Set();
 for(const [id,x,z,a,vx,vz] of g?.balls??[]){
  seen.add(id);let m=gagBalls.get(id);if(!m){m=new T.Mesh(gagBallGeometry,gagBallMaterial);m.name='Giant beach ball';m.position.set(x,SHENANIGANS.ballRadius,z);scene.add(m);gagBalls.set(id,m);}
  let mark=ballSpots.get(id);if(!mark){mark=new T.Mesh(ballRingGeo,ballRingMat);mark.name='Beach ball drop marker';mark.rotation.x=-Math.PI/2;scene.add(mark);ballSpots.set(id,mark);}
  mark.visible=g.wait>0&&hasFloor(x,z,goneProps);mark.position.set(x,.085,z);
  const k=1-Math.exp(-dt*20);m.position.x+=(x+vx*age-m.position.x)*k;m.position.z+=(z+vz*age-m.position.z)*k;
  const mSpeed=Math.hypot(vx,vz);m.rotation.z=-a*.61;m.rotation.x=a*.78;
  m.position.y=SHENANIGANS.ballRadius+(g.wait>0?(reduced?1.7:g.wait*.006):reduced?0:Math.abs(Math.sin(a*.77))*Math.min(.16,mSpeed*.009));
 }
 for(const [id,m] of gagBalls)if(!seen.has(id)){m.removeFromParent();gagBalls.delete(id);ballSpots.get(id)?.removeFromParent();ballSpots.delete(id);}
 seen.clear();
 for(const [id,x,z,t] of g?.pies??[]){
  seen.add(id);let e=gagPies.get(id);
  if(!e){
   const root=new T.Group(),ring=new T.Mesh(pieTargetGeo,pieTargetMat),fill=new T.Mesh(pieFillGeo,pieFillMat),pie=toy('pie').clone();
   root.name='Pie rain target';root.position.set(x,0,z);ring.rotation.x=fill.rotation.x=-Math.PI/2;ring.position.y=.083;fill.position.y=.081;
   root.add(ring,fill,pie);scene.add(root);pie.scale.setScalar(2.85);e={root,ring,fill,pie};gagPies.set(id,e);
  }
  const f=Math.min(1,(t+age*1000)/SHENANIGANS.fall);
  e.root.visible=hasFloor(x,z,goneProps);e.pie.visible=f<1;
  e.pie.position.y=.58+Math.pow(1-f,1.14)*21;e.pie.rotation.set(.35+f*1.1,0,reduced?0:f*3.5);
  const s=f>=1?1.0:1.0-f*.24;e.fill.scale.setScalar(s);
 }
 for(const [id,e] of gagPies)if(!seen.has(id)){e.root.removeFromParent();gagPies.delete(id);}
}
function render(now){
 const dt=Math.min(.06,(now-last)/1000);last=now;
 renderAirshow(now);
 renderBell(now);renderGags(now,dt);renderGiantBooms(now);
 if(!reduced)pierClock+=dt; if(pierClock!==idleClock||state?.status==='round'){animatePier(pierClock,state?.status==='round'?Math.max(0,(90000-state.ms)/1000):pierClock);idleClock=pierClock;} seaMat.uniforms.time.value=pierClock;renderFerrisChaos(now);
 for(const b of rubberProps){
  const age=(now-b.hit)/1000;
  if(reduced||b.hit<0||age>.55){b.g.scale.setScalar(1);b.g.rotation.z=0;if(age>.55||reduced)b.hit=-1;}
  else{const wobble=Math.sin(age*30)*Math.exp(-8*age);b.g.scale.set(1,1-.24*wobble,1);b.g.rotation.z=.031*wobble;}
 }
 for(let i=pops.length-1;i>=0;i--){
  const {sprite,at}=pops[i],age=(now-at)/1000;
  if(reduced||age>.48){sprite.removeFromParent();sprite.material.dispose();pops.splice(i,1);continue;}
  const scale=2.05*(1-Math.exp(-age*38))*(1+.13*Math.sin(age*23)*Math.exp(-age*4));
  sprite.scale.set(scale,scale*.5,1);sprite.position.y=1.25+age*2.35;
  sprite.material.opacity=1-T.MathUtils.smoothstep(age,.28,.48);
 }
 const seen=new Set();
 for(const p of state?.players??[]){
  seen.add(p.id);let c=cars.get(p.id);if(!c){c=kart(p.slot,validCharacter(p.character,p.slot%3));cars.set(p.id,c);}
  const a=c.g, own=p.id===you,pose=samplePose(p,now,own);if(own)paintOwnKart(c);
  const reset=!c.initialized||p.spawnSeq!==c.spawnSeq||(c.wasOut&&!p.out)||Math.hypot(a.position.x-p.x,a.position.z-p.z)>9;
  const k=reset||!own?1:1-Math.exp(-dt*28);
  const x=a.position.x+(pose.x-a.position.x)*k,z=a.position.z+(pose.z-a.position.z)*k,yaw=a.rotation.y+angle(pose.a-a.rotation.y)*k;
  if(reset||(!p.out&&(kartBlocked(x,z,yaw,goneProps,clientWalls)||!hasFloor(x,z,goneProps)||(!goneProps.has(WRECK_ID)&&wreckBlocked(state?.air?.[0]??-1,x,z,yaw))))){
   a.position.x=p.x;a.position.z=p.z;a.rotation.y=p.a;
  }else{a.position.x=x;a.position.z=z;a.rotation.y=yaw;}
  if(reset)c.steer=0;
  c.wasOut=p.out;c.spawnSeq=p.spawnSeq;
  a.position.y=reset?(p.y??0):a.position.y+((pose.y??0)-a.position.y)*(1-Math.exp(-dt*26));
  c.shade.position.y=.047-a.position.y;c.shade.scale.setScalar(1+Math.min(.35,a.position.y*.09));
  a.visible=!p.out;c.shield.visible=p.shield;
  const velocity=Math.min(1,Math.abs(pose.v)/14);
  const trim=(input.left?1:0)-(input.right?1:0);
  const target=(own&&!p.out&&!state.count?trim*.35+(pose.steer??0)*.65:pose.steer??0)*.29;
  c.steer+=(target-c.steer)*(1-Math.exp(-dt*18));
  c.roll=(c.roll+pose.v*dt/.39)%(2*Math.PI);
  c.body.position.y=reduced?0:velocity*.045*Math.sin(now*.021+p.slot);
  c.body.rotation.z=reduced?0:-c.steer*.22*velocity;
  const bonkAge=(now-(c.bonkAt??-Infinity))/1000;
  const squash=reduced||bonkAge>.38?0:Math.sin(bonkAge*23)*Math.exp(-bonkAge*9);
  c.body.scale.set(1+squash*.11,1-squash*.20+(reduced?0:velocity*.023*Math.sin(now*.020+p.slot)),1+squash*.08);
  c.body.rotation.x=-squash*.075;
  for(const wheel of c.wheels){wheel.pivot.rotation.y=wheel.front?c.steer:0;wheel.tire.rotation.x=c.roll;}
  driftFeedback(c,p,pose,now/1000,reset);
  c.initialized=true;
 }
 for(const [id,c] of cars)if(!seen.has(id)){scene.remove(c.g);cars.delete(id);}
 renderDriftMarks(now/1000);
 const shown=new Set();
 for(const [id,x,z,kind,y=.58,a=0,age=0,tx,tz] of state?.shots??[]){
  shown.add(id);let shot=shots.get(id);
  if(!shot){shot=kind?toonShot(kind,x,y,z,tx,tz):{root:orb(scene,0xffd86b,x,.58,z,.36,.32,.36)};shots.set(id,shot);}
  const root=shot.root,k=1-Math.exp(-dt*26);
  root.position.x+=(x-root.position.x)*k;root.position.y+=(y-root.position.y)*k;root.position.z+=(z-root.position.z)*k;
  if(!shot.body){root.rotation.y+=dt*11;continue;}
  root.rotation.y=a;
  if(kind==='spike')shot.body.rotation.x+=dt*18;
  if(kind==='rocket')shot.body.rotation.y=reduced?0:Math.cos(age*.015)*.32;
  if(kind==='piano'){
   shot.body.rotation.set(reduced?0:-.34+age*.00069,0,reduced?0:Math.sin(age*.006)*.28);
   shot.target.visible=hasFloor(tx,tz,goneProps);shot.target.scale.setScalar(.66+.34*Math.min(1,age/950));
  }
  if(kind==='glove')shot.body.scale.z=.7+.55*Math.min(1,age/180);
  if(kind==='pie')shot.body.rotation.set(.28,age*.023,0);
 }
 for(const [id,shot] of shots)if(!shown.has(id)){shot.root.removeFromParent();shot.target?.removeFromParent();shots.delete(id);}
 for(const e of crates){const ready=state?.pads?.[e.i]??true;const grounded=hasFloor(PADS[e.i][0],PADS[e.i][1],goneProps);e.g.visible=grounded;e.float.visible=ready&&grounded;e.ring.visible=grounded;e.ring.material.color.setHex(ready?0xffdf70:0x647b79);e.float.position.y=1.05+Math.sin(now*.003+e.i)*.16;e.float.rotation.y=now*.0016+e.i;}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i],age=(now-f.at)/1000;if(age>.45){scene.remove(f.k);fx.splice(i,1);continue;}f.k.position.x+=f.vx*dt;f.k.position.z+=f.vz*dt;f.k.position.y+=dt*(f.vy-age*15);}
 const local=state?.players.find(p=>p.id===you);audio.engine(state?.status==='round'&&!state.count&&!local?.out?Math.abs(local?.v||0):0);
 audio.coast(local?.x??0,local?.z??0,state?.status==='round'); const c=cars.get(you);
 if(state?.status==='round'&&c){
  turntable.visible=false;for(const staged of titleKarts)staged.g.visible=false;
  const p=c.g.position;
  const reset=!hadCar||cameraSpawn!==c.spawnSeq;
  if(reset)cameraYaw=c.g.rotation.y;
  cameraYaw+=angle(c.g.rotation.y-cameraYaw)*(1-Math.exp(-dt*(local?.sliding?5.5:7.5)));
  const a=cameraYaw,sx=Math.sin(a),sz=Math.cos(a);
  placeChase(p,sx,sz,dt,reset);hadCar=true;cameraSpawn=c.spawnSeq;
 }else if(!stageTitle(now,state?.status==='results'&&cosmetics.equipped.pose==='pirouette'&&!!local&&state.rank?.every(p=>p.id===you||p.score<local.score))){
  const t=reduced?.60:.60+Math.sin(now*.00024)*.13;camera.position.set(Math.sin(t)*49,23,Math.cos(t)*68);look.set(innerWidth>700?-11:0,2,1);hadCar=false;
 }else{hadCar=false;}
 skyDome.position.copy(camera.position);
 const targetFov=!reduced&&state?.status==='round'&&!local?.out?62+(local?.boost?4:Math.min(1,Math.abs(local?.v??0)/20)):62;
 const nextFov=camera.fov+(targetFov-camera.fov)*(1-Math.exp(-dt*7));
 if(Math.abs(nextFov-camera.fov)>.005){camera.fov=nextFov;camera.updateProjectionMatrix();}
 camera.lookAt(look);gl.render(scene,camera);requestAnimationFrame(render);
}
requestAnimationFrame(render);
