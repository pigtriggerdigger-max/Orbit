// Aethr, the Wound Beneath the World. Original inked planes and independently jointed regalia.
// All coordinates are in the 880 x 650 reference drawing. Gameplay never reads this module.
const ROOT=[440,604],SCALE=.63,DEPTH=7.1;
const PALETTE={
 cloth:['#142327','#1d373d','#50727a','#2a5559'],
 bone:['#283230','#59685b','#c8c3a3','#777763'],
 gold:['#262825','#706148','#ddb57b','#a78354'],
 slate:['#16232e','#364a57','#8b9f9b','#415f6a'],
 void:['#211c32','#3b3455','#8e7caa','#4c436e'],
 ember:['#422326','#864832','#e6a46b','#b96851']
};
const ORBIT=[[-134,-25,-.56],[-101,-87,-.31],[-42,-119,.12],[35,-116,.43],[101,-82,.67],[136,-18,.9],[82,52,1.17],[-86,55,-.95]];
const FEATHERS=[
 [[356,278],[78,100],33],[[342,269],[34,195],30],[[341,286],[46,281],33],[[344,305],[69,343],35],
 [[351,327],[90,412],29],[[366,343],[125,474],32],[[378,358],[176,521],27],[[390,378],[227,535],25],
 [[304,238],[135,144],22],[[298,258],[104,223],22],[[310,290],[124,306],22],[[326,314],[148,375],24],
 [[350,343],[187,430],20],[[373,364],[247,470],18],[[393,390],[303,487],19]
];
const PARTS=[];
function part(id,box,joint,order,min,paint,role=id,max=3){PARTS.push({id,box,joint,order,min,max,paint,role});}
function withInk(c){
 c.lineJoin=c.lineCap='round';
 const path=(d,pal,stroke='#111b20',width=2.6)=>{
  const p=new Path2D(d);
  if(pal){
   const col=PALETTE[pal];let fill=pal;
   if(col){const g=c.createLinearGradient(188,76,593,592);g.addColorStop(0,col[2]);g.addColorStop(.25,col[1]);g.addColorStop(.56,col[0]);g.addColorStop(.78,col[3]);g.addColorStop(1,col[0]);fill=g;}
   c.fillStyle=fill;c.fill(p);
  }
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  return p;
 };
 const line=(d,color='#91a69a',width=1.4)=>path(d,null,color,width);
 const etch=(clip,x1,x2,y1,y2,step=7)=>{
  c.save();c.clip(clip);
  for(let x=x1;x<x2;x+=step){
   c.strokeStyle=x%3?'#1b302b74':'#dec79b37';c.lineWidth=.9;
   c.beginPath();c.moveTo(x-53,y2);c.lineTo(x+41,y1);c.stroke();
  }c.restore();
 };
 const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();};
 return {path,line,etch,dot};
}
function feather(c,a,b,w,idx,echo=false){
 const [ax,ay]=a,[bx,by]=b,dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;
 const at=(t,k)=>[ax+dx*t+nx*k,ay+dy*t+ny*k].map(Math.round).join(' ');
 const {path,line}=withInk(c);
 path('M'+at(0,-w*.22)+' Q'+at(.35,-w)+' '+at(.72,-w*.61)+' L'+at(.81,-w*.47)+' '+at(.77,-w*.11)+' '+at(.92,-w*.26)+' '+at(1,0)+' '+at(.85,w*.17)+' '+at(.77,w*.08)+' '+at(.79,w*.32)+' Q'+at(.31,w*.83)+' '+at(0,w*.22)+'Z',echo?'void':idx%3===0?'slate':'cloth','#131d23',2.2);
 line('M'+at(.07,0)+' Q'+at(.48,-w*.30)+' '+at(.95,0),echo?'#887f9c':'#869997',1.45);
 for(const [j,t] of [.39,.48,.57,.65,.72,.8].entries()){
  line('M'+at(t,-w*.17)+' l'+[Math.round(dx*.088+nx*w*.23),Math.round(dy*.088+ny*w*.23)].join(' '),j%2?'#161f27aa':'#b1ac916d',1.1);
  if(j%2===0)line('M'+at(t,-w*.21)+' L'+at(t+.052,-w*.46),'#cad0ad6a',.95);
 }
}
function wing(c,echo=false){
 const {path,line,etch,dot}=withInk(c);
 const skin=path('M402 259Q371 178 315 142L220 109 168 57 111 46 138 83 75 81 21 114 71 116 49 160 26 202 80 170 53 251 35 293 80 269 61 347 117 302 85 400 141 367 125 457 182 428 177 517 227 470 257 531 271 468 312 498 335 438 377 432 408 368Z',echo?'void':'cloth','#101b20',4);
 for(const [i,[from,to,width]] of FEATHERS.entries())feather(c,from,to,width,i,echo);
 etch(skin,50,407,93,496,9);
 path('M397 281Q374 214 335 184Q290 150 231 142L192 116 147 105 121 77 168 84 207 114 271 131 320 142 373 172 412 225Z',echo?'void':'slate','#121d20',3.2);
 line('M151 95l48 30 43 11q92 22 137 83 M231 143l13 19 25 8 7 20 27 12 10 26 33 17 13 29 M320 163l-5 25 16 15v19l27 16 M275 198l-20 7-15 19-31 5-18 22-22 2 M358 249l-23 14 4 22-39 14-13 28-25 7-21 29',echo?'#9a8cc0':'#b4b398',1.8);
 for(const [x,y,r] of [[158,98,2],[207,126,2.4],[267,149,2.1],[316,177,2.8],[350,203,3.1],[375,235,2.6],[306,229,2],[252,215,1.8],[207,239,1.8],[339,288,2.4],[290,328,2]])dot(x,y,r,echo?'#c1a7cb9b':'#d1bc88a0');
}
part('pinion-left',[13,36,418,548],[391,268],0,1,c=>wing(c),'primaryL');
part('pinion-right',[449,36,416,548],[489,279],0.1,1,c=>{c.save();c.translate(880,16);c.scale(-1,.96);wing(c);c.restore();},'primaryR');
part('echo-left',[13,36,418,548],[391,268],-.75,3,c=>wing(c,true),'echoL');
part('echo-right',[449,36,416,548],[489,279],-.74,3,c=>{c.save();c.translate(880,16);c.scale(-1,.96);wing(c,true);c.restore();},'echoR');

part('astrolabe',[240,18,400,318],[440,174],1.05,1,c=>{
 const {path,line,dot}=withInk(c);
 c.save();c.translate(440,166);c.scale(1,.77);
 for(const [r,col,w] of [[163,'#111a22',7],[161,'#a78858',2.1],[152,'#635b46',1.2],[132,'#818d7b',1.5],[104,'#b7b393',1.1]]){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,outer=i%4===0?158:151;
  line('M'+[Math.cos(a)*139,Math.sin(a)*139].join(' ')+' '+[Math.cos(a)*outer,Math.sin(a)*outer].join(' '),i%4===0?'#c0a477':'#645e4e',i%4===0?2:1);
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=Math.cos(a)*119,y=Math.sin(a)*119;
  path('M'+x+' '+(y-7)+'l5 7-5 7-5-7Z','gold','#1d2c2b',1.2);
  dot(x,y,1.6,'#efd1a0');
 }
 c.restore();
},'halo',2);

// Three broken seals form the outer 'crown' rather than another solid ring.
part('split-seal',[212,8,456,295],[440,160],1.03,1,c=>{
 const {path,line,dot}=withInk(c);
 path('M225 198L249 126 289 76 342 47 305 80 276 125 270 158 246 179 238 209Z M654 205L628 130 587 75 530 45 572 77 598 118 605 158 629 178 644 215Z','gold','#1a2429',4);
 path('M343 83L362 49 418 33 440 14 461 33 518 50 538 83 502 66 469 59 440 72 410 59 377 66Z','bone','#1b272a',3);
 line('M229 189l22-46 31-40m-28 53 17-37m303-18 42 41 21 55m-23-38-8-39 M363 63l54-18 23-18 24 20 53 16','#d2ad78',2.1);
 for(const [x,y] of [[257,148],[277,113],[305,81],[371,62],[410,47],[440,38],[471,49],[508,59],[570,78],[600,118],[623,160]])dot(x,y,2.5,'#d1bd89');
},'halo',2);
part('mantle',[239,182,402,448],[440,318],1.25,1,c=>{
 const {path,etch,line}=withInk(c);
 const sh=path('M392 239Q347 216 310 257L283 327 275 432 247 524 265 600 302 566 311 595 337 575 368 611 391 575 430 610 456 576 505 613 526 581 555 603 580 560 619 594 631 535 606 449 600 351 568 276 523 234Z','cloth','#141e21',5.2);
 path('M365 258L333 286 313 355 302 448 277 556 299 572 335 538 351 581 382 548 419 585 437 552 474 574 493 547 522 579 541 538 576 555 590 517 567 468 562 363 540 300 509 254Z','slate','#19282c',2.5);
 etch(sh,250,600,232,614,8);
 line('M333 294q-30 89-27 144l-27 91 M359 287q-20 55-22 130l-14 86 M386 301l-17 99 11 57-25 81 M418 326l-14 80 1 66 19 79 M468 320l6 69-14 75 20 77 M507 294l18 90-3 68 25 86 M545 306l17 89 4 78 15 42 M287 554l12 5 29-20 M378 550l15 15 M513 550l10 11','#7a9291a8',2.2);
 line('M347 300l-13 39-3 51-9 25 6 37-12 40 M556 363l-10 16 11 28-5 21 13 43-11 29 M367 478l11 10-12 27','#0c1e26',3);
});

part('harness',[315,180,270,433],[440,604],2.2,1,c=>{
 const {path,line,etch,dot}=withInk(c);
 const plate=(d,metal='bone')=>{const p=path(d,metal,'#172327',3.5);etch(p,333,565,196,609,6);};
 plate('M361 257l50-27 28 8 38-12 48 20 12 36-19 46-13 60-13 34-41 34-43-15-34-43-15-59-20-42Z','slate');
 plate('M343 255l22-21 35-7 28 26-16 31-45 13-33-19Z');
 plate('M465 254l20-25 39-3 28 13 16 31-17 26-42-3-33-19Z');
 plate('M368 300l34-18 38 19 40-19 43 18-18 32-24 22-40 3-39-6-25-24Z','gold');
 plate('M373 352l23-16 25 15 20 4 24-5 20-17 28 17-10 31-23 27-39 11-40-10-20-25Z','slate');
 plate('M366 393l35-9 40 20 35-13 32-8 10 27-28 21-48 15-47-14-27-13Z','gold');
 for(const d of [
  'M363 411l32 19 8 29-19 52-28 26-11-31Z',
  'M401 437l40 15-1 40-22 53-28 14-6-44Z',
  'M444 452l39-17 18 29 7 53-13 36-34-20-16-43Z',
  'M480 424l30-18 16 27 13 84-12 20-25-21-14-51Z',
  'M382 505l27 11-8 53-29 31-38-1 10-24 25-8Z',
  'M485 518l24-14 16 50 31 21 11 22-34 3-39-29Z',
 ])plate(d,'slate');
 plate('M340 283l27-11 20 14-4 31-16 21-30-7-16-20Z','slate');
 plate('M324 326l34-6 14 23-11 34-23 10-22-20Z');
 plate('M525 290l27-13 20 14 10 33-20 20-22-10Z','slate');
 plate('M547 325l28-10 13 29-5 32-22 12-23-21Z');
 line('M349 265l20-21 28-8 17 18 M341 272l20 8 39-12 M485 250l19-12 30 5 19 22 M508 277l28 4 18-10 M388 315l20 13 33 11 35-11 24-15 M395 369l24 22 21 7 36-11 13-17 M391 414l27 11 24 7 31-12 17-12 M362 452l15 12-7 29 M408 453l13 11-7 30-10 26 M474 462l-12 20 17 36 M515 442l-8 17 11 24 M376 540l-6 25-19 13 M508 534l9 24 19 18 M331 301l12-10 25-9 M333 342l19-3 7 9 M553 297l14 9 M554 344l15 7 9-9','#dad2a7',1.8);
 line('M348 266l15-6 8 2 15-14 M388 301l13-7 9 2 M478 299l11-4 8 2 10-6 M534 248l-4 10 15 7-6 9 M399 356l-3 11 12 8-2 10 M466 364l7-10 16 2 M406 450l12 7-4 11 M493 472l-5 10 9 10 M374 535l8 5-6 20 M516 530l-8 10 13 12','#162527',2.6);
 for(const [x,y] of [[348,270],[370,251],[399,255],[417,263],[484,252],[510,244],[536,256],[550,276],[389,322],[412,337],[469,337],[493,323],[403,377],[426,392],[472,390],[492,369],[394,416],[415,431],[470,420],[490,408],[384,463],[406,481],[464,487],[488,465],[340,352],[568,350],[380,554],[510,554]]){dot(x,y,3,'#202625');dot(x-.6,y-.5,1.25,'#d0ad78');}
},'armor',2);
part('unbound-harness',[315,185,270,429],[440,604],2.2,3,c=>{
 const {path,line,etch,dot}=withInk(c);
 const shell=path('M340 271l22-38 39 7 23 18 20 2 32-15 31-15 45 21 12 19-19 35-24 3-14 50-17 34 8 36-15 10 23 46-7 30 26 47-30 4-30-27-23-58-16 44-9 46-25-5-16-46 17-41-15-36-35-23 13-34-26-45-11-37-24-7Z','void','#141b24',4);
 etch(shell,342,550,227,590,6);
 path('M388 291l37-22 18 24 16-20 38 18 11 19-22 42-1 40-29 39-14 52-19-50-26-37-2-38-22-41Z','slate','#191b26',3);
 for(const d of ['M352 267l22-30 34 12 10 19-26 14-26-2Z','M475 259l35-21 28 12 15 19-19 16-38-7Z','M369 394l15-17 24 25 22 31-25-5-12-15Z','M460 432l19-31 24-19 13 14-14 22-22 5Z','M385 519l21 11-9 31-22 29-24 5 12-28Z','M481 526l19-12 17 44 28 27-22 6-29-20Z'])path(d,'bone','#1b2025',3);
 line('M365 265l16-13 20 4 M505 251l21-2 17 16 M399 306l28 10 9 17-19-6-21-12 M477 308l-22 10-10 17 21-8 20-14 M397 342l22 8 13 12-11-2-20-12 M484 341l-22 11-18 14 15-5 26-14 M404 374l18 6 17 17-15-5-15-11 M473 371l-17 13-13 13 19-9 13-10 M396 424l15 19-4 8 15 31-20-15 M484 424l-9 21 3 16-13 32 24-18 M379 548l12-10 M492 538l12 14','#d7c4b6',2.25);
 for(const [x,y] of [[370,261],[390,254],[510,253],[533,261],[421,384],[466,388],[381,551],[506,556]])dot(x,y,2.4,'#d5b8d4');
},'unbound');
part('helm',[362,58,160,220],[440,247],2.8,1,c=>{
 const {path,line,etch,dot}=withInk(c);
 path('M401 179l-16-35-7-47 22 19 6-47 22 32 14-41 10 38 27-26-5 43 30-16-12 41-21 35-28 17Z','gold','#1a2324',3.8);
 line('M389 112l9 31 15 14 M410 85l7 33-8 10 M440 77l1 28-7 9 M471 89l-14 32 7 8 M491 112l-13 25-11 9','#e0c695',1.8);
 const ps=path('M399 154l25-15 18 10 17-13 22 13 10 31-13 35-33 30-28-16-24-31Z','bone','#192429',4);
 etch(ps,401,478,160,241,5);
 path('M406 170l22-11 14 4 12-8 24 11 5 17-13 24-26 18-24-11-16-22Z','#19292d','#152022',2);
 path('M432 180l11-13 9 13-4 21-5 6-5-8Z','slate','#27383a',1.4);
 line('M410 183l17 4 M456 185l20-8 M415 203l8 8 12 4 M450 214l14-9 8-10 M433 232l10 5 14-10 M401 176l8-13 M477 159l6 11','#b8c4a7',1.8);
 for(const [x,y] of [[411,170],[471,169],[421,214],[466,204],[442,229],[417,126],[461,128]])dot(x,y,1.6,'#e6bf89');
},'head',2);
part('rift-mask',[357,67,170,212],[440,247],2.8,3,c=>{
 const {path,line,etch}=withInk(c);
 path('M398 167l-36-64 36 26 2-55 29 46 12-39 17 39 29-49-4 58 37-29-25 60-25 26-29 3Z','void','#1d1b26',3.5);
 const shell=path('M394 156l31-14 17 21 14-18 28 7 15 25-15 35-17 20-24 13-29-17-22-32Z','bone','#1a2429',3);
 etch(shell,390,501,150,244,5);
 path('M402 169l26-10 15 19 15-18 27 3 6 19-14 28-34 20-25-17-17-20Z','#211e31','#221d2d',2);
 line('M403 182l14 1 14 13 M486 181l-16 4-12 14 M439 173l10 21-9 14 4 21 M429 227l14 10 16-10 M385 117l14 32 M493 113l-11 34 M409 99l13 27 M468 102l-9 31','#bba4ce',2.25);
},'brokenHead');
part('sundered-scepter',[238,160,187,306],[366,351],3.05,1,c=>{
 const {path,line,dot}=withInk(c);
 path('M350 446l-69-226 10-17 14 8 67 228Z','gold','#182327',3.4);
 path('M285 230l-26-22-17-37 28 8 16-14 16 19 28-5-11 35-18 19Z','slate','#16272b',3.2);
 path('M268 203l12-24 17 8 11 15-11 14-18-3Z','bone','#2b4042',2.1);
 path('M344 338l16-12 15 7 6 17-12 17-18 2-13-14Z','bone','#23332f',3.1);
 line('M288 219l65 218 M256 180l11 23 9 8 M307 211l11-21 M351 342l20-5m-20 12 20-6m-18 13 17-5','#d6c398',2.1);
 dot(289,202,4,'#b9ead8');
},'scepter');
part('seal',[384,145,114,263],[441,302],3.18,1,c=>{
 const {path,line,dot}=withInk(c);
 path('M402 181l25 5 14-14 13 11 27-4-6 12-18 4-16 11-11-10-25-2Z','#8ac4b2','#163235',2);
 line('M398 301l14-11 19 1 10-11 10 11 18 1 13 11-13 12-19 2-10 11-11-11-20-2Z','#afd4b0',2);
 line('M439 285l-1 13-9 6 12 17 9-17-9-6Z','#e4e6a5',2.65);
 for(const [x,y] of [[411,303],[469,303],[439,320],[420,187],[465,186]])dot(x,y,1.5,'#f0e3b5');
},'seal',1);
part('furnace',[377,145,132,292],[441,302],3.18,2,c=>{
 const {path,line,dot}=withInk(c);
 path('M410 180l17 5 14-14 11 17 25-7-6 13-18 7-14 15-12-13-15-7Z','#d6a17e','#2c2926',2);
 path('M386 311l25-14 22-26 15 12 33-7 9 18-11 23 4 14-28 12-11 21-19-15-24 3 4-16Z','ember','#3e2526',2.2);
 line('M398 311l20 2 15-16 14 10 12-14 15-9 M439 286l-3 14 10 11-13 12 11 22-11 15 M401 339l19-5 13-11 M450 345l11-20 18-12 M427 359l-8 16 10 15-13 24 M461 351l13 17-7 9 16 12','#f3b085',2.7);
 for(const [x,y] of [[419,313],[448,310],[434,330],[446,341],[474,312],[427,388],[470,376]])dot(x,y,2.3,'#ffdfaa');
},'furnace',2);
part('rift',[373,145,142,299],[441,302],3.18,3,c=>{
 const {path,line,dot}=withInk(c);
 path('M400 182l20 6 11-10 11 15 14-15 13 9 18-7-14 20-18-3-14 15-14-14-13 3Z','#d6afee','#221c2e',2);
 path('M402 329l15-31 18-4 3-24 17 17 18 7-9 19 20 17-13 25-24 12-7 30-15-26-18-1 5-27Z','#58395f','#241b31',2.8);
 line('M441 277l6 27-14 10 9 18-8 20 8 22-4 20 M411 335l14-5 17 2 12 4 20-8 M446 305l15-9 M428 350l-15 19 10 10-11 21 5 18 M449 364l12 17 20 4-6 17 12 17 M406 312l-11 16 2 28-9 11 M477 304l17 14 3 20 10 8','#bc98e3',2.9);
 line('M439 308l-4 6 10 17-8 20 5 20 M421 331l17 1 19 3 M414 190l19 4m24 0 19-6','#f0d5ff',2.7);
 for(const [x,y] of [[395,318],[403,359],[418,382],[435,356],[448,361],[472,382],[493,324],[487,410],[416,420]])dot(x,y,2.1,'#e3c7f5');
},'rift');
// Fractured second crown, visible only when the wings fully break open.
part('void-crown',[285,29,309,171],[440,150],3.03,3,c=>{
 const {path,line}=withInk(c);
 path('M291 157L304 113 345 81 361 44 380 70 392 117 370 103 349 132 331 138 309 172Z M587 152L576 108 535 79 521 46 502 64 482 124 507 108 528 132 550 135 570 171Z M405 84L420 56 438 31 458 51 474 84 457 108 441 93 422 106Z','void','#1c192d',3.6);
 line('M304 150l44-43 12-45m-25 61 24-14 14 3m201 36-42-40-13-47m24 66-23-14-13 4M438 43l-12 29 13 15 18-11-8-17','#d1a9eb',2.5);
},'halo');
// Dedicated regalia for each state: the seal locks the wings, the fracture
// opens the rib rack, and the final form wears torn rift armour.
part('vow-locks',[290,230,304,267],[440,303],1.66,1,c=>{
 const {path,line,dot}=withInk(c);
 path('M302 283l20-32 33-13 21 17-10 31 23 28-14 23-25-1-12 24-21-19 9-30z M575 278l-20-28-33-14-20 18 9 33-19 29 12 21 26-2 12 23 20-19-10-29z','gold','#202321',3.2);
 line('M310 288l17-28 22-10 17 10-7 26 20 27m-57 19 15 16 14-21 13 1m202-46-15-23-22-10-15 10 8 27-18 27m56 20-14 16-16-20-14 1','#e2be87',1.9);
 for(const [x,y] of [[327,267],[349,253],[363,273],[368,319],[335,331],[551,266],[527,251],[512,273],[511,321],[546,334]])dot(x,y,2.2,'#ead3a7');
},'harness',1);
part('broken-rib-rack',[282,208,312,325],[440,332],2.0,2,c=>{
 const {path,line,dot}=withInk(c);
 path('M294 269l42-40 36-12 18 23-25 31-12 47 15 37-23 30 18 23-13 29-23-17-19 18-17-18 18-27-13-28 20-37-8-34z M585 269l-43-40-34-12-14 25 27 29 10 48-16 40 24 25-18 26 15 28 22-19 18 19 16-20-16-24 12-31-20-37 8-32z','ember','#232230',3.4);
 line('M310 276l21-24 34-17 13 6-27 28-8 28m-13 36-16 28 13 29-20 24m35-26 12 19-10 20m229-149-28-27-34-15-8 8 25 28 9 29m10 32 17 30-13 26 20 26m-33-25-13 18 10 20','#ffd6ab',2.5);
 for(const [x,y] of [[329,263],[350,245],[352,277],[332,335],[323,361],[338,390],[321,416],[552,265],[529,246],[528,275],[548,335],[558,360],[543,390],[563,416]])dot(x,y,2.5,'#eab487');
},'harness',2);
part('rift-clasps',[290,234,310,300],[440,331],2.08,3,c=>{
 const {path,line}=withInk(c);
 path('M292 283l34-38 40-12 25 22-16 23-29 7-16 43 8 41-21 25 4 23-16 12-14-12 13-32-8-36 11-21-11-21Z M589 283l-33-38-40-12-25 22 16 23 29 7 16 43-8 41 21 25-4 23 16 12 14-12-13-32 8-36-11-21 11-21Z','void','#171827',3.1);
 line('M302 282l32-27 29-10 15 12-11 16-29 4-16 45 7 42-23 25m11-66-10 26 6 28m264-97-29-26-31-10-16 13 11 15 31 6 16 44-7 42 23 25m-11-66 11 26-7 28','#d3bbeb',2.4);
 line('M310 284l19-5 4 9-6 20m24-43 10-9m207 28-19-5-4 9 6 20m-24-43-10-9','#8d71a8',2);
},'harness',3);

part('shard',[413,140,54,70],[440,174],3.02,3,c=>{
 const {path,line}=withInk(c);
 path('M442 143l12 22-4 11 13 16-16-3-13 18 3-21-17-6 12-10Z','void','#1e2030',2.3);
 line('M441 149l-5 21 13 5-8 10-3 12 M429 180l15-2 8 7','#b5a1cf',1.6);
},'shard');

function paint(part,c){
 c.save();c.translate(-part.box[0],-part.box[1]);part.paint(c);c.restore();
}
function locate(role,phase,wind,strike,facing,time,reveal,index=0,action){
 const t=time/1000,wings=action==='wings'?1:.63,push=(strike*.26-wind*.19)*wings;
 const hover=time?Math.sin(t*1.65):0,ripple=time?Math.sin(t*3.4+.9):0;
 if(role==='primaryL'||role==='primaryR'){
  const side=role.endsWith('L')?-1:1,spread=phase===1?-.10:phase===2?.115:-.21;
  return {dx:side*(phase===1?0:phase===2?13:27),dy:phase===3?-27:0,rot:side*(spread+hover*.026+push),alpha:phase===3?.80:1};
 }
 if(role==='echoL'||role==='echoR'){
  const side=role.endsWith('L')?-1:1;
  return {dx:side*56,dy:67,rot:side*(.62+push*.7+hover*.045),alpha:.83*reveal,s:.69};
 }
 if(role==='halo')return {dx:0,dy:time?Math.sin(t*.9)*4:0,rot:time?t*.105:0,alpha:phase===2?.66:.91,s:phase===2?1.065:1};
 if(role==='shard'){
  const [x,y,a]=ORBIT[index],d=1+(1-reveal)*.27;
  return {dx:(x*d+hover*5*(index%3-1))*facing,dy:y*d+ripple*6*Math.cos(index),rot:a+(time?Math.sin(t*1.2+index)*.18:0),alpha:reveal*(index%2?.86:1),s:.53+(index%3)*.11};
 }
 if(role==='scepter')return {rot:(strike*.34-wind*.23),alpha:1};
 if(role==='seal'||role==='furnace'||role==='rift')return {alpha:(.89+hover*.09)*reveal};
 return {alpha:1,rot:role==='head'||role==='brokenHead'?(hover*.014-wind*.025)*facing:0};
}
export function installAethrRegalia(scene,boss){
 if(boss.spec.kind!=='breach')return;
 const layers=[];
 for(const p of PARTS){
  const key='aethr-regalia-'+p.id;
  if(!scene.textures.exists(key)){
   const sheet=scene.textures.createCanvas(key,p.box[2],p.box[3]);paint(p,sheet.context);sheet.refresh();
  }
  const count=p.role==='shard'?ORBIT.length:1;
  for(let index=0;index<count;index++){
   const img=scene.add.image(0,0,key)
    .setOrigin((p.joint[0]-p.box[0])/p.box[2],(p.joint[1]-p.box[1])/p.box[3])
    .setDepth(DEPTH+p.order*.44).setVisible(false);
   layers.push({p,img,index});
  }
 }
 for(const obj of Object.values(boss.actor.parts))obj.setVisible(false);
 boss.actor.draw=function(pose){
  const {x,y,wind=0,strike=0,dead=0,time=0,entrance=1,phase=1,action}=pose;
  const facing=pose.facing<0?-1:1,baseAlpha=(1-dead*.96)*Math.min(1,entrance+.2);
  const bodyAngle=(strike*.055-wind*.042+dead*.24)*facing;
  const transition=pose.state==='transition',prior=transition?Math.max(1,phase-1):phase;
  const raw=transition?Math.max(0,Math.min(1,pose.phaseReveal??1)):1;
  const reveal=raw*raw*(3-2*raw),fracture=time?dead*dead:0;
  const c=Math.cos(bodyAngle),s=Math.sin(bodyAngle);
  for(const {p,img,index} of layers){
   const next=phase>=p.min&&phase<=p.max,old=transition&&prior>=p.min&&prior<=p.max;
   const visible=next||old;
   if(img.visible!==visible)img.setVisible(visible);
   if(!visible)continue;
   const delta=locate(p.role,next?phase:prior,wind,strike,facing,time,next&&!old?reveal:1,index,action);
   let cross=next?1:1-reveal;
   if(next&&!old&&!['shard','echoL','echoR','seal','furnace','rift'].includes(p.role))cross=reveal;
   if(next&&old){
    const previous=locate(p.role,prior,wind,strike,facing,time,1,index,action);
    for(const k of ['dx','dy','rot','alpha','s']){
     const fallback=k==='s'||k==='alpha'?1:0;
     delta[k]=(previous[k]??fallback)*(1-reveal)+(delta[k]??fallback)*reveal;
    }
   }
   if(p.role.startsWith('primary')&&time&&entrance<1)delta.rot+=(p.role.endsWith('L')?1:-1)*(1-entrance)*.58;
   const side=p.role.endsWith('L')?-1:p.role.endsWith('R')?1:Math.sign(p.joint[0]-ROOT[0]);
   const falling=p.role.startsWith('echo')||p.role.startsWith('primary');
   const localScale=SCALE*(delta.s??1);
   const dx=((p.joint[0]-ROOT[0])+(delta.dx??0)+fracture*side*(falling?71:28))*SCALE*facing;
   const dy=((p.joint[1]-ROOT[1])+(delta.dy??0)+fracture*(falling?98:p.role==='shard'?-46:39))*SCALE;
   img.setPosition(x+strike*8*facing+dx*c-dy*s,y-(1-entrance)*62+dead*33+dx*s+dy*c)
    .setScale(localScale*facing,localScale).setRotation(bodyAngle+facing*((delta.rot??0)+fracture*(falling?side*.75:p.role==='scepter'?-.95:0)))
    .setAlpha(baseAlpha*delta.alpha*cross).setTint((pose.flinch??0)>.4?0xffe6cb:0xffffff);
  }
 };
}
export function renderAethrPlate(phase){
 const c=document.createElement('canvas');c.width=1040;c.height=660;
 const cx=c.getContext('2d');
 for(const p of PARTS.slice().sort((a,b)=>a.order-b.order)){
  if(phase<p.min||phase>p.max)continue;
  const tile=document.createElement('canvas');tile.width=p.box[2];tile.height=p.box[3];paint(p,tile.getContext('2d'));
  for(let k=0;k<(p.role==='shard'?ORBIT.length:1);k++){
   const d=locate(p.role,phase,.1,.1,1,0,1,k);
   cx.save();cx.translate(80+p.joint[0]+(d.dx??0),p.joint[1]+(d.dy??0));cx.rotate(d.rot??0);cx.scale(d.s??1,d.s??1);
   cx.globalAlpha=d.alpha;cx.drawImage(tile,p.box[0]-p.joint[0],p.box[1]-p.joint[1]);cx.restore();
  }
 }
 return c;
}
