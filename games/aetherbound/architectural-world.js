// Hand-composed environmental plates. Geometry here is illustration, never collision.
export const PLATES=[
 // high haze, low haze, far mass, shade, body, lit face, line, accent
 [0x1b3036,0x607c73,0x3a5556,0x182d33,0x2d4847,0x46655d,0x94a688,0x9ec6af],
 [0x251f2c,0x89605b,0x553e4b,0x292331,0x463843,0x6e5053,0xb38b75,0xde9e68],
 [0x152a3b,0x77939a,0x405e6a,0x1e303c,0x334b55,0x52717a,0xa9bcc1,0xb6d3cd],
 [0x261f26,0xa26a4d,0x62473b,0x2c2327,0x493735,0x795340,0xbd9670,0xe5a563],
 [0x232135,0x777380,0x524c62,0x2b283a,0x453f53,0x696376,0xa9a294,0xcdb98d],
 [0x1c1d35,0x5f6485,0x3d405c,0x1b2035,0x343752,0x535673,0xa09fbb,0xc2a7dd],
];
const mix=(a,b,t)=>(((a>>16)*(1-t)+(b>>16)*t)<<16)|((((a>>8&255)*(1-t)+(b>>8&255)*t)|0)<<8)|(((a&255)*(1-t)+(b&255)*t)|0);
function pen(g,x,y,s=1,sx=1){
 const X=a=>x+a*s*sx,Y=b=>y+b*s;
 return {
  poly(c,p,a=1){g.fillStyle(c,a).beginPath().moveTo(X(p[0]),Y(p[1]));for(let i=2;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.closePath().fillPath();},
  rect(c,u,v,w,h,a=1){g.fillStyle(c,a).fillRect(Math.min(X(u),X(u+w)),Y(v),w*s,h*s);},
  line(c,w,a,p){g.lineStyle(w*s,c,a).beginPath().moveTo(X(p[0]),Y(p[1]));for(let i=2;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.strokePath();},
  disc(c,u,v,r,a=1){g.fillStyle(c,a).fillCircle(X(u),Y(v),r*s);},
  ring(c,u,v,r,w,a=1){g.lineStyle(w*s,c,a).strokeCircle(X(u),Y(v),r*s);},
 };
}
function stone(q,x,y,w,h,p,slant=0){
 const [,,,shadow,body,light,edge]=p;
 q.poly(body,[x,y,x+w,y+slant,x+w,y+h,x,y+h]);
 q.poly(shadow,[x+w*.77,y+slant*.77,x+w,y+slant,x+w,y+h,x+w*.79,y+h]);
 q.line(edge,1.5,.51,[x,y,x+w,y+slant]);
 for(let iy=1;iy<Math.min(19,h/19);iy++){
  const t=iy*19,v=y+t; q.line(shadow,1,.6,[x,v,x+w-1,v+slant]);
  for(let u=19+iy%2*24;u<w-18;u+=52){q.line(shadow,.9,.54,[x+u,v,x+u-1,v+16]);if((iy+u)%4!==0)q.line(light,.9,.75,[x+u+2,v+3,x+u+14,v+3]);}
 }
}
function lancet(q,x,y,w,h,p,lit=false){
 const [,,,shadow,body,light,edge,accent]=p;
 const k=[x,y+h,x,y+w*.68,x+w/2,y,x+w,y+w*.68,x+w,y+h];
 q.poly(shadow,k);
 q.line(edge,1.3,.58,k);
 if(lit)q.poly(accent,[x+4,y+h-5,x+4,y+w*.70,x+w/2,y+9,x+w-4,y+w*.70,x+w-4,y+h-5],.43);
 q.line(body,2,.83,[x+w*.5,y+9,x+w*.5,y+h]);
 q.line(light,1,.57,[x,y+h,x+w,y+h]);
}
function wheel(q,x,y,r,p,teeth=false){
 const [,,,shadow,body,light,edge,accent]=p;
 q.disc(shadow,x,y,r+6,.98);q.ring(body,x,y,r,9);q.ring(edge,x,y,r-2,1.4,.75);q.ring(light,x,y,r*.78,1.2);
 for(let i=0;i<12;i++){const a=Math.PI*i/6,b=Math.cos(a),c=Math.sin(a);
  if(teeth)q.line(light,7,.9,[x+b*(r-4),y+c*(r-4),x+b*(r+7),y+c*(r+7)]);
  if(i%2===0)q.line(edge,3,.63,[x+b*r*.18,y+c*r*.18,x+b*(r-10),y+c*(r-10)]);
 }
 q.disc(light,x,y,r*.17);q.disc(shadow,x,y,r*.10);q.disc(accent,x,y,2.4,.88);
}
function cables(q,x,u,y,v,p,sag){
 const [,,,shadow,,,edge]=p;
 const k=[x,y,x+(u-x)*.24,y+(v-y)*.24+sag*.72,(x+u)/2,(y+v)/2+sag,x+(u-x)*.76,y+(v-y)*.76+sag*.72,u,v];
 q.line(shadow,4,.94,k);q.line(edge,1,.46,k.map((n,i)=>n-(i%2)));
}
function moss(q,x,y,w,p){
 for(let i=0;i<14;i++){const a=x+i*w/13,h=[12,18,6,11,8,15,24,7,15,6,20,12,9,15][i],d=(i%3-1)*7;
  q.line(p[4],2,.83,[a,y+3,a+d,y-h*.73,a+d*1.6,y-h]);
  q.line(p[6],.9,.50,[a,y-1,a+d,y-h*.73]);
 }
}
// Iconic architectural silhouettes, laid out against distant haze rather than repeated bays.
function reservoir(q,p,v){
 const [,,,d,b,l,e,a]=p;
 q.poly(d,[-640,495,-477,401,-423,374,-345,424,-304,537,-214,612,-640,690]);
 q.poly(b,[-634,488,-472,407,-424,382,-346,429,-311,513,-386,467,-454,454,-570,514]);
 q.line(e,2,.31,[-636,490,-472,407,-424,382,-346,429,-315,501]);
 const gx=v%2?104:15;
 for(const [i,dx] of [-222,-103,89,198].entries()){const x=gx+dx;
  q.poly(b,[x-30,594,x-20,325+i%2*19,x+26,318+i%2*15,x+39,598]);
  q.poly(d,[x+11,329,x+26,318+i%2*15,x+39,598,x+17,598]);
  for(let y=362;y<586;y+=24)q.line(e,1,.34,[x-17,y,x+13,y-3]);
 }
 stone(q,gx-259,289,504,48,p,9);
 q.poly(b,[gx-218,306,gx-188,241,gx-110,205,gx+96,212,gx+156,244,gx+190,313]);
 q.line(e,2,.68,[gx-218,306,gx-188,241,gx-110,205,gx+96,212,gx+156,244,gx+190,313]);
 for(const [x,y,w] of [[gx-126,230,69],[gx+63,244,74],[gx-169,264,70],[gx+56,281,111]]){
  q.line(d,2,.82,[x,y,x+w,y+2]);q.line(e,.9,.48,[x+3,y+4,x+w-6,y+5]);
 }
 q.poly(l,[gx-187,241,gx-109,205,gx+96,212,gx+155,244,gx+89,225,gx-114,218],.59);
 q.line(d,2,.77,[gx-80,210,gx-79,234,gx-89,251,gx-78,268]);
 wheel(q,gx-8,263,30,p);
 for(const u of [-204,-92,74,185]){
  q.line(d,8,.78,[gx+u,310,gx+u,364]);q.line(e,1,.62,[gx+u-2,311,gx+u-2,355]);
 }
 for(const [x,y,w] of [[gx-166,369,55],[gx+31,380,40],[596,385,83]]){
  q.poly(a,[x,y,x+w,y,x+w-10,478,x+w+7,625,x-16,625,x-5,506],.21);
  for(let i=0;i<10;i++)q.line(a,i%3===0?2:1,.31,[x+5+i*w/13,y+4,x+i*w/9+3,587+i%3*17]);
  for(const [ox,oy,len] of [[-30,608,103],[-42,619,86],[1,633,109],[47,602,43],[-71,645,71]]){
   q.line(a,1,.48,[x+ox,oy,x+ox+len*.48,oy-1,x+ox+len,oy]);}

 }
 q.poly(d,[428,578,475,493,506,471,559,487,612,451,730,417,780,442,801,686,446,684]);
 moss(q,481,492,283,p);
}
function bell(q,p,v){
 const [,,,d,b,l,e,a]=p;
 for(const [x,y,w,h] of [[-490,389,176,297],[-327,315,185,345],[277,403,192,269],[455,354,183,311]]){
  stone(q,x,y,w,h,p);q.poly(d,[x-18,y,x+w*.38,y-61,x+w+12,y,x+w,y+16,x,y+10]);
  for(let i=0;i<3;i++)lancet(q,x+32+i*40,y+50,21,57,p,(i==1));
 }
 const x=v%2?-3:78;
 q.poly(b,[x-135,663,x-107,419,x-91,273,x-65,248,x-65,186,x-39,181,x-38,144,x+36,144,x+37,179,x+59,186,x+59,242,x+89,269,x+109,416,x+135,667]);
 q.line(e,1.8,.57,[x-135,663,x-107,419,x-91,273,x-65,248,x-65,186,x-39,181,x-38,144,x+36,144,x+37,179,x+59,186,x+59,242,x+89,269]);
 lancet(q,x-54,251,109,190,p);q.line(l,5,.9,[x,267,x,312]);
 q.poly(l,[x-47,381,x-31,366,x-22,324,x-8,311,x+9,310,x+24,326,x+31,365,x+48,382,x+47,392,x-45,390]);
 q.line(a,1.7,.65,[x-35,381,x+39,383]);q.disc(e,x+4,398,6);
 for(const [u,z] of [[-111,446],[82,474]]){q.line(e,3,.73,[x+u-8,z,x+u+37,z]);q.poly(0x815557,[x+u-3,z+2,x+u+33,z+1,x+u+27,z+96,x+u+20,z+90,x+u+11,z+112,x+u,z+92]);}
 cables(q,-511,-118,430,567,p,54);cables(q,207,641,519,416,p,72);
}
function viaduct(q,p,v){
 const [,,,d,b,l,e,a]=p;
 for(const [x,y,w] of [[-680,337,444],[148,311,500]]) {
  for(const k of [0,1,2]){const u=x+24+k*(w-62)/3;
   q.poly(b,[u,y+18,u+44,y+12,u+89,662,u-28,662]);
   q.line(e,1.2,.55,[u,y+20,u+8,414,u-18,640]);
   for(let j=0;j<14;j++)q.line(d,2,.56,[u+5-j,y+49+j*19,u+48+j,y+46+j*19]);
  }
  const k=x<0?1:-1;
  q.poly(l,[x,y,x+w,y-7,x+w-5*k,y+6,x+w-33*k,y+26,x+w-61*k,y+25,x+w-83*k,y+41,x,y+53]);
  q.line(e,2,.69,[x,y,x+w,y-7]);
 }
 q.poly(d,[-95,516,-72,489,-58,453,-2,448,17,438,46,456,79,458,107,489,83,484,23,502,-49,529]);
 q.line(e,1.5,.58,[-61,477,-56,429,2,417,63,429,77,463]);
 q.line(e,2,.63,[3,450,4,374,11,365]);
 q.poly(a,[4,377,44,390,24,402,3,393],.52);
 for(const [x,y] of [[-613,556],[-456,571],[-71,606],[164,581],[349,557]]){
  q.line(a,1.6,.32,[x,y,x+34,y-2,x+104,y-2]);q.line(e,1,.48,[x+12,y+12,x+61,y+11]);
 }
}
function foundry(q,p,v){
 const [,,,d,b,l,e,a]=p;
 for(const [x,w,top] of [[-550,87,247],[-419,68,191],[327,112,193],[479,70,283]]){
  q.poly(b,[x-17,654,x,top,x+w,top,x+w+38,655]);q.rect(d,x-8,top-10,w+18,23);
  q.rect(l,x,top+11,w,8);q.poly(l,[x,top+20,x+13,top+20,x+2,644,x-13,649],.68);
  q.poly(p[2],[x+5,top-15,x-10,top-36,x-35,top-69,x-22,top-98,x-69,top-142,x+8,top-119,x+48,top-90,x+39,top-56,x+61,top-17],.54);
  q.poly(p[2],[x+12,top-15,x-7,top-42,x-21,top-64,x-14,top-94,x+23,top-73,x+27,top-42,x+52,top-17],.42);
  for(let y=top+32;y<620;y+=27){q.line(d,1.7,.7,[x+13,y,x+w-4,y]);q.line(e,.8,.48,[x+12,y+4,x+31+y%17,y+5]);}
 }
 const x=v%2?-22:62;
 q.poly(d,[x-319,665,x-288,453,x-228,440,x-204,352,x-109,305,x+82,313,x+197,370,x+228,433,x+305,460,x+335,671]);
 q.poly(l,[x-288,453,x-204,354,x-109,305,x+82,313,x+197,370,x+228,433,x+176,414,x+141,373,x+78,348,x-103,339,x-180,378]);
 q.line(e,2,.78,[x-288,453,x-204,354,x-109,305,x+82,313,x+197,370,x+227,433]);
 for(const iy of [472,504,583]){q.rect(b,x-252,iy,447,15);q.line(e,1,.61,[x-252,iy,x+195,iy]);}
 q.poly(a,[x-88,509,x-59,464,x+48,463,x+82,509,x+66,621,x-63,621],.47);
 for(let k=0;k<9;k++)q.line(a,k%3?2:3,.55,[x-56+k*13,509,x-49+k*12,618]);
 wheel(q,x-157,478,61,p,true);wheel(q,x+151,439,51,p,true);
 for(const k of [0,1,2,3])q.line(e,1,.38,[x-65+k*13,630,x-146+k*48,685]);
}
function crown(q,p,v){
 const [,,,d,b,l,e,a]=p;
 const x=v%2?-83:37;
 q.poly(b,[x-330,674,x-308,311,x-270,278,x-242,287,x-219,248,x-195,257,x-170,220,x-149,217,x-119,173,x-56,225,x-8,203,x+33,220,x+96,162,x+183,278,x+249,288,x+285,338,x+294,677]);
 q.poly(l,[x-313,312,x-270,278,x-242,287,x-219,248,x-195,257,x-170,220,x-149,217,x-119,173,x-56,225,x-8,203,x+19,219,x-22,232,x-70,252,x-120,212,x-173,247,x-201,305,x-279,311]);
 for(const [u,y,w,h] of [[-265,329,62,241],[-138,262,51,247],[143,277,51,242],[208,351,60,227]])lancet(q,x+u,y,w,h,p,true);
 const cx=x+22,cy=376;
 q.disc(d,cx,cy,101);
 q.ring(e,cx,cy,96,2.5,.72);q.ring(l,cx,cy,88,5,.83);
 for(let i=0;i<12;i++){
  if(i===2||i===3||i===8)continue;
  const t=i*Math.PI/6,r=(n,j)=>[cx+Math.cos(t+j)*n,cy+Math.sin(t+j)*n];
  q.poly(i%3?a:l,[...r(18,0),...r(63,-.22),...r(82,0),...r(63,.22)],i%2?.39:.62);
  q.line(e,1.2,.68,[...r(20,0),...r(82,0)]);
 }
 q.ring(e,cx,cy,17,1.4,.9);
 q.poly(d,[cx+21,283,cx+76,303,cx+123,378,cx+145,390,cx+95,421,cx+59,395,cx+36,346],.94);
 for(const u of [-586,385]){q.poly(d,[u,670,u+28,371,u+93,291,u+68,429,u+72,668]);q.line(e,2,.55,[u+29,384,u+93,291,u+68,429,u+72,517]);}
}
function breach(q,p,v){
 const [,,,d,b,l,e,a]=p;
 const pieces=[
  [-573,381,-438,327,-366,370,-297,514,-312,633,-399,564,-439,519,-598,532],
  [-307,386,-267,271,-181,196,-213,270,-227,373,-261,431],
  [-141,188,-93,132,-20,92,73,97,145,106,177,141,58,130,-32,143,-88,165],
  [179,118,257,150,337,254,369,356,327,361,290,276,218,205],
  [384,382,432,470,395,563,335,600,289,578,353,519,358,455],
  [500,476,545,397,625,421,698,520,649,624,612,601,574,547,504,551],
 ];
 for(const k of pieces){
  q.poly(d,k);q.poly(b,k.map((n,i)=>n+(i%2?3:-6)),.8);q.line(e,1.5,.62,k.slice(0,10));
  for(let i=0;i<k.length-3;i+=4)q.line(l,1.1,.82,[k[i]+5,k[i+1]+6,(k[i]+k[i+2])*.5,k[i+1]+19]);
 }
 const dx=v%2?11:-23;
 const fault=[dx+44,94,dx+17,185,dx+30,240,dx-14,327,dx+11,405,dx-19,457,dx-6,542,dx-43,616];
 q.line(a,24,.08,fault);q.line(a,9,.13,fault);q.line(a,2,.67,fault);
 q.line(l,2,.78,[dx+17,185,dx-45,246,dx-68,277]);q.line(l,1,.88,[dx+11,405,dx+73,438,dx+88,468]);
 for(const [x,y,r] of [[-380,260,12],[126,235,16],[273,407,9],[-171,458,28],[-111,346,8],[254,501,17],[72,576,21]]){
  q.poly(l,[x-r,y,x,y-r*.57,x+r,y+4,x+5,y+r,x-r*.77,y+r*.65]);q.line(e,1,.55,[x-r,y,x,y-r*.57,x+r,y+4]);
 }
}
const sets=[reservoir,bell,viaduct,foundry,crown,breach];

const css=c=>'#'+c.toString(16).padStart(6,'0');
let skyId=0;
export function mountAscentSky(scene,w,index){
 const f=Math.floor(index/10),p=PLATES[f],canvas=document.createElement('canvas');
 canvas.width=672;canvas.height=720;const c=canvas.getContext('2d');
 const gradient=c.createLinearGradient(0,215,0,670);
 gradient.addColorStop(0,css(mix(p[0],0x101620,.49)));
 gradient.addColorStop(.30,css(p[0]));
 gradient.addColorStop(.71,css(mix(p[0],p[1],.69)));
 gradient.addColorStop(1,css(mix(p[0],p[1],.19)));
 c.fillStyle=gradient;c.fillRect(0,0,672,720);
 c.save();c.translate([378,342,424,390,278,371][f],485);c.scale(1.85,.74);
 const halo=c.createRadialGradient(0,0,17,0,0,197);
 halo.addColorStop(0,css(p[1])+'a5');halo.addColorStop(.4,css(p[1])+'54');halo.addColorStop(1,css(p[1])+'00');
 c.fillStyle=halo;c.fillRect(-400,-430,800,860);c.restore();
 const dust=c.getImageData(0,0,672,720),d=dust.data;let hash=40771+index;
 for(let k=0;k<d.length;k+=4){
  hash=(Math.imul(hash,1664525)+1013904223)>>>0;
  const n=(hash>>>29)-3.5;d[k]+=n;d[k+1]+=n;d[k+2]+=n;
 }
 c.putImageData(dust,0,0);
 c.lineCap='round';
 for(let k=0;k<11;k++){
  const y=[424,401,431,399,451,466,420,454,478,435,388][k],x=[-15,67,167,285,241,405,496,565,91,352,411][k];
  c.strokeStyle=css(p[7])+(k%3===0?'19':'0c');c.lineWidth=k%3===0?1.5:1;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+30,y-6,x+92,y+4,x+149,y-3);c.stroke();
 }
 const key='ascent-painted-sky-'+(++skyId);scene.textures.addCanvas(key,canvas);
 scene.add.image(0,-610,key).setOrigin(0).setDisplaySize(w,1810).setDepth(-13).setName('Ascent painted sky');
 scene.events.once('shutdown',()=>{if(scene.textures.exists(key))scene.textures.remove(key);});
}
export function drawAscentArchitecture(far,near,w,index){
 const f=Math.floor(index/10),p=PLATES[f],v=index%10,horizon=pen(far,0,0);
 const hx=[0,100,210,309,460,584,714,847,970,1101,1266,1430,1590,1760],hy=[
  [411,351,376,272,304,237,294,276,366,281,323,415,398,314],
  [347,287,339,346,242,342,285,370,298,335,288,363,299,341],
  [390,267,295,241,333,390,399,326,323,248,279,371,327,388],
  [411,374,331,360,284,346,387,358,403,337,319,383,342,372],
  [366,311,317,209,331,253,334,236,285,271,342,330,287,380],
  [389,313,236,336,294,156,318,357,331,261,351,310,285,376]
 ][f];
 for(let anchor=-160;anchor<w+200;anchor+=1760){
  const pts=hx.flatMap((x,i)=>[x+anchor,hy[i]+((v%3)-1)*24]);
  horizon.poly(p[2],[...pts,anchor+1760,960,anchor,960],.87);
  horizon.line(p[6],1,.36,pts);
  for(let j=1;j<hx.length-1;j++){
   const x=anchor+hx[j],y=hy[j]+((v%3)-1)*24;
   horizon.poly(p[0],[x-8,y+19,x+14,y+5,x+48,y+118,x+58,y+182,x+33,y+185],.38);
   for(let k=0;k<6;k++){
    const dy=17+k*18,xx=x+k*6;
    horizon.line(p[6],.8,.23,[xx-19,dy+y+17,xx-7,dy+y+8,xx+10,dy+y+4]);
   }
   horizon.line(p[0],1.2,.44,[x-3,y+11,x+11,y+30,x+19,y+65,x+33,y+92,x+47,y+132]);
  }
 }
 const shift=[96,-19,148,55,-112,164,82,-48,137,0][v], isArena=index===59||index===19;
 // A room begins at a different viewpoint on its chapter landscape.
 const count=Math.max(1,Math.ceil(w/1380));
 for(let i=0;i<count;i++){
  const cx=650+i*1350+shift, flip=(v+i)%3===2?-1:1;
  sets[f](pen(near,cx,0,.98+(v%4)*.044,flip),p,v+i);
 }
 if(isArena){
  const q=pen(near, w*.5,0);
  q.line(p[6],1,.37,[-510,158,-474,129,-332,105,332,105,474,129,510,158]);
 }
}
export function inkAtmosphere(f,layer){
 const p=PLATES[f];
 return (canvas,{top,factor})=>{
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,Y=n=>(n-top)*factor;
  ctx.save();ctx.globalCompositeOperation='source-atop';
  const tint=ctx.createLinearGradient(0,Y(100),0,Y(730));
  tint.addColorStop(0,css(p[7])+(layer==='near'?'13':'27'));
  tint.addColorStop(.44,css(p[1])+'0e');
  tint.addColorStop(.68,css(p[0])+'15');
  tint.addColorStop(1,css(p[0])+(layer==='near'?'b1':'91'));
  ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
  let seed=f*377+95441;ctx.lineWidth=Math.max(.45,.65*factor);
  for(let i=0;i<4600;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed*w/4294967296;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed*h/4294967296;
   ctx.fillStyle=i%3===0?css(p[7])+'0d':css(p[0])+'13';
   ctx.fillRect(x,y,(1+i%3)*factor,Math.max(.75,factor));
  }
  ctx.restore();
 };
}
export function drawSettlementFacade(g,x,y,kind,f){
 const p=PLATES[f],q=pen(g,x,y,1),[,,,d,b,l,e,a]=p;
 if(kind==='market'||kind==='square'||kind==='reed'){
  if(kind==='square'){
   stone(q,-198,-81,396,302,p);
   for(const i of [-155,-73,19,101])lancet(q,i,-59,44,105,p,i!==19);
   q.poly(l,[-215,-78,-166,-117,-48,-126,18,-166,80,-125,182,-114,217,-79]);q.line(e,2,.75,[-215,-78,-166,-117,-48,-126,18,-166,80,-125,182,-114,217,-79]);
   wheel(q,18,-97,21,p);
  }else{
   const fabric=kind==='market'?0x88523f:0x557269;
   for(const [u,w,h] of [[-210,135,127],[-51,148,94],[119,126,138]]){
    q.line(e,2,.67,[u+9,h+6,u+9,218]);q.line(e,2,.67,[u+w-9,h+6,u+w-9,218]);
    q.poly(fabric,[u-14,h+19,u+12,h-20,u+w-7,h-22,u+w+17,h+20,u+w+12,h+32,u-11,h+31]);q.line(e,1.9,.78,[u-14,h+19,u+w+17,h+20]);
    for(let i=0;i<5;i++)q.line(a,2,.34,[u+16+i*w/5,h-18,u+6+i*w/5,h+23]);
    q.rect(d,u+9,h+75,w-18,29);q.line(e,2,.67,[u+9,h+75,u+w-9,h+75]);
   }
   cables(q,-243,220,55,18,p,46);
  }
 }else if(['forge','yard','lock','weir','cistern'].includes(kind)){
  const f=kind==='forge'||kind==='yard';
  stone(q,-202,-42,401,270,p,4);
  for(const offset of [-182,167]){
   q.line(d,18,.84,[offset,-101,offset+9,137,offset+(offset<0?64:-59),188,offset+(offset<0?96:-88),188]);
   q.line(l,8,.92,[offset-3,-101,offset+5,139,offset+(offset<0?64:-59),186,offset+(offset<0?96:-88),186]);
   for(let h=-65;h<=95;h+=35)q.line(e,2,.8,[offset-12,h,offset+17,h+1]);
  }
  for(const u of [-92,57])lancet(q,u,-20,39,131,p,f);
  wheel(q,0,54,f?56:44,p,f);
  if(!f){for(const u of [-153,114]){q.poly(a,[u,95,u+18,95,u+12,174,u+24,216,u-2,216,u+1,166],.38);}}
 }else if(['quay','dock','terrace'].includes(kind)){
  const t=kind==='terrace';
  for(const [i,dx] of [-220,-94,51,177].entries()){
   stone(q,dx,66+(i%2)*24,t?63:38,166,p);
   q.line(e,2,.72,[dx-8,69+(i%2)*24,dx+(t?73:48),69+(i%2)*24]);
   if(!t)cables(q,dx,dx+94,107,106,p,24);
  }
  q.poly(t?l:b,[-265,188,-203,154,-99,158,-54,132,59,143,110,157,253,145,267,220,-265,220]);
  q.line(e,1.8,.75,[-265,188,-203,154,-99,158,-54,132,59,143,110,157,253,145]);
  if(!t){q.line(d,10,.9,[78,157,79,-25,223,11,79,40]);q.line(e,1.4,.78,[79,-27,223,11,220,93,210,100]);}
 }else{
  for(const [i,dx] of [-241,-129,72,175].entries()){
   const h=[-49,5,-9,-68][i];stone(q,dx,h,73,216-h,p);
   q.poly(l,[dx-11,h,dx+35,h-70,dx+87,h,dx+68,h+8,dx+1,h+8]);
   lancet(q,dx+26,h+25,21,83,p,i%2===0);
  }
  cables(q,-144,149,25,6,p,50);
 }
}
// The tint fades across the world boundary, without introducing a new wall.
export function paintRegionalMist(g,from,to,tint,base){
 const blend=335, dx=17;
 for(let x=from-blend;x<to+blend;x+=dx){
  const t=Math.max(0,Math.min(1,(x+dx/2-from+blend)/blend,(to+blend-x-dx/2)/blend));
  const a=t*t*(3-2*t);
  for(let j=0;j<12;j++)g.fillStyle(mix(tint,base,j/14),.53*a).fillRect(x,-510+j*114,dx,114);
 }
}
export function drawSluicePlate(g,origin,i){
 const p=PLATES[i===9?5:i%3===1?3:0];
 const q=pen(g,origin,0),[haze,low,far,d,b,l,e,a]=p;
 for(let j=0;j<27;j++){const y=j*30; q.rect(mix(haze,low,.55*Math.sin(Math.PI*j/31)),0,y,1440,30.2);}
 q.poly(mix(d,far,.35),[0,0,1440,0,1440,275,1315,220,1153,130,906,111,767,144,531,121,292,156,128,190,0,291],.92);
 q.line(e,1.4,.27,[0,290,128,190,292,156,531,121,767,144,906,111,1153,130,1315,220,1440,275]);
 for(const [u,dy,wide] of [[0,319,196],[190,260,121],[572,338,206],[818,251,147],[1210,303,230]]){
  for(let row=0;row<10;row++){
   const y=dy+row*29,lx=u+(row%2)*9;
   q.line(d,1.1,.5,[lx,y,lx+wide-13,y+(row%2)*3]);
   q.line(e,.9,.21,[lx+4,y+2,lx+wide*.66,y+3]);
   for(let col=29;col<wide-12;col+=54)q.line(d,1,.47,[lx+col,y,lx+col-2,y+23]);
  }
 }
 const sites=[[285,991],[318,1114],[583,1065],[388,956],[591,875],[319,1090],[606,1180],[326,728,1135],[442,1046],[467,1030]][i];
 for(const [j,x] of sites.entries()){
  const dx=i===8&&j===1?101:70,top=134+(i+j*3)%5*24;
  q.poly(b,[x-dx-64,660,x-dx-53,top+154,x-dx,top+50,x-44,top,x+43,top,x+dx,top+48,x+dx+56,top+150,x+dx+73,660]);
  q.poly(d,[x-dx-18,630,x-dx-13,top+128,x-42,top+60,x,top+33,x+41,top+59,x+dx+10,top+129,x+dx+13,630]);
  q.line(e,2,.61,[x-dx-64,640,x-dx-53,top+154,x-dx,top+50,x-44,top,x+43,top,x+dx,top+48,x+dx+56,top+150]);
  for(let y=top+171;y<624;y+=27)for(const s of [-1,1])q.line(e,1,.36,[x+s*(dx+15),y,x+s*(dx+46),y]);
  if(i!==8||j!==1){
   q.poly(a,[x-40,top+135,x+39,top+135,x+51,637,x-55,637],.10);
   for(let k=0;k<9;k++)q.line(a,k%3?1:2,.33,[x-35+k*8,top+133,x-45+k*11,636]);
   for(let k=0;k<12;k++){const yy=637+(k%3)*5,xx=x-72+k*14;q.line(a,1,.39,[xx,yy,xx+24,yy]);}
   for(const d0 of [-1,1]){q.rect(l,x+d0*(dx+28)-5,top+157,11,19,.83);q.disc(a,x+d0*(dx+28),top+166,2.4,.8);}
   q.line(l,5,.85,[x-dx,top+131,x+dx,top+131]);
  }else{
   const y=top+187;wheel(q,x,y,85,p,true);q.line(a,3,.78,[x-27,y-49,x,y,x+45,y-15]);
  }
 }
 for(let j=0;j<sites.length-1;j++){
  cables(q,sites[j],sites[j+1],110,126,p,115);cables(q,sites[j],sites[j+1],140,150,p,126);
 }
 q.rect(d,0,675,1440,135);q.line(e,1.6,.68,[0,675,1440,675]);
 for(let k=0;k<27;k++){const x=k*57,y=691+k*17%102;q.line(a,1,.36,[x,y,x+21,y,x+48,y+1]);}
}