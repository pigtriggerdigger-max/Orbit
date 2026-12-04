// Etched material details. This module only draws to display objects.
const REGION=[
 {light:0xb4baa1,stone:0x617e72,dark:0x273d3c,metal:0xa8a185,pigment:0x4d6f6d},
 {light:0xd5b283,stone:0x7d7057,dark:0x413c35,metal:0xc1a16a,pigment:0x8d554c},
 {light:0xb8c9ac,stone:0x768375,dark:0x334341,metal:0xaba379,pigment:0x577971},
 {light:0xf1c08c,stone:0x90725a,dark:0x49372d,metal:0xd49a61,pigment:0x935743},
 {light:0xdfcda4,stone:0x847f65,dark:0x3b4237,metal:0xb3ab80,pigment:0x62796b},
 {light:0xd4cce6,stone:0x878b95,dark:0x353e4f,metal:0xaf9fc5,pigment:0x665879},
];
const rail=(g,x,y,u,v,c,a=.66,w=1)=>g.lineStyle(w,c,a).lineBetween(x,y,u,v);
const shape=(g,points,color,alpha=1)=>g.fillStyle(color,alpha).fillPoints(points.map(([x,y])=>({x,y})),true);
const cogPoint=(x,y,r,t)=>[x+Math.cos(t)*r,y+Math.sin(t)*r];
function incise(g,x,y,w,h,p,serial=0,alpha=1){
 // Manual shape structure, deterministic variation on individual masonry joints.
 for(let j=0;j<Math.floor(h/15);j++){
  const y0=y+6+j*15;
  rail(g,x+1,y0,x+w-1,y0,p.dark,.7*alpha,1);
  rail(g,x+1,y0+1,x+w-2,y0+1,p.light,.20*alpha);
  for(let k=x+7+(j%2?18:0);k<x+w-4;k+=37){
   const offset=(k+j+serial)%11;
   rail(g,k,y0,k+offset*.38,y0+14,p.dark,.49*alpha);
   rail(g,k+3,y0+3,Math.min(k+9,x+w-2),y0+2,p.light,.32*alpha,.9);
   if(offset%3===0)rail(g,k+10,y0+10,Math.min(k+21,x+w-1),y0+7,p.dark,.28*alpha,.8);
  }
 }
}
function brace(g,x,y,l,p,metal=false){
 shape(g,[[x-l,y],[x+l,y],[x+l-4,y+9],[x+6,y+24],[x-8,y+24],[x-l+3,y+8]],metal?p.metal:p.stone,.73);
 rail(g,x-l,y,x+l,y,p.light,.74,1.2);rail(g,x-l+3,y+11,x,y+22,p.dark,.87,2);
 const cy=y+5;for(const a of [-.58,.58]){
  g.fillStyle(p.dark,.95).fillCircle(x+a*l,cy,2.5);
  g.fillStyle(p.light,.75).fillCircle(x+a*l-.55,cy-.8,.75);
 }
}
function grate(g,x,y,w,h,p,arch=false){
 g.fillStyle(p.dark,.92).fillRoundedRect(x,y,w,h,arch?Math.min(w*.48,9):1);
 g.lineStyle(1.4,p.metal,.68).strokeRoundedRect(x,y,w,h,arch?Math.min(w*.48,9):1);
 for(let col=5;col<w-2;col+=4)rail(g,x+col,y+(arch?6:2),x+col,y+h-2,p.metal,.48,.9);
 rail(g,x+2,y+h*.68,x+w-2,y+h*.68,p.light,.39);
}
function scaleMedal(g,x,y,r,p,number){
 g.fillStyle(p.dark,.83).fillCircle(x,y,r+3);
 g.lineStyle(1.35,p.metal,.82).strokeCircle(x,y,r).strokeCircle(x,y,r-4);
 for(let i=0;i<8;i++){
  const a=(i/8)*Math.PI*2,from=cogPoint(x,y,r-5,a),to=cogPoint(x,y,r-1,a);
  rail(g,...from,...to,p.light,.55);
 }
 if(number%3===0)shape(g,[[x,y-r+6],[x+4,y],[x,y+r-6],[x-4,y]],p.pigment,.93);
 else if(number%3===1){rail(g,x-r+5,y+2,x+r-5,y+2,p.light,.68,1.4);rail(g,x,y-r+5,x,y+r-5,p.metal,.76);}
 else for(const off of [-3,0,3])g.fillStyle(p.light,.62).fillCircle(x+off,y,1.1);
}

export function finishCapitalMaterials(walls,street){
 // Align decoration to the actual facade and road rather than stacking a screen filter.
 const edges=[0,1080,2190,3360,4500,5760];
 for(let district=0;district<5;district++){
  const p=REGION[[0,1,2,4,4][district]];
  for(let x=edges[district]+40,i=0;x<edges[district+1]-150;x+=188,i++){
   if(district===2&&i===2)continue;
   const y=485-((district*43+i*57)%145),width=162+(i%3)*12;
   incise(walls,x+3,y+157,width-6,Math.max(12,690-y-157),p,district+i,.72);
   for(let k=0;k<3;k++){
    const wx=x+23+k*45;
    if((i+k)%3!==2){
     rail(walls,wx-2,y+79,wx+18,y+79,p.light,.45,1.6);
     rail(walls,wx-1,y+51,wx-1,y+75,p.dark,.70,1.6);
     for(let n=0;n<3;n++)rail(walls,wx+1,y+50+n*7,wx+13,y+51+n*7,p.metal,.35,.85);
    }
   }
   for(let a=x+6;a<x+width-3;a+=15){
    const shadow=take(i,a);
    rail(walls,a,y+8,a+7,y+11,p.light,.2+shadow*.21,.9);
    rail(walls,a,y+12,a-2,y+23,p.dark,.48,1);
   }
   if((i+district)%3===0)grate(walls,x+width*.74,y+117,18,26,p,true);
   if((i+district)%4===1)scaleMedal(walls,x+width*.61,y+101,13,p,i+district);
  }
 }
 // Streets are dry laid except under the actual canal span.
 for(let x=5;x<14953;x+=74){
  if(x>2334&&x<3253)continue;
  const p=x<5760?REGION[0]:x<8000?REGION[2]:x<10730?REGION[3]:REGION[5];
  for(let k=0;k<3;k++){
   const y=724+k*16,dx=(k%2)*21;
   rail(street,x+dx,y,Math.min(x+dx+48,14950),y,p.dark,.52);
   rail(street,x+dx,y+1,Math.min(x+dx+26,14950),y+1,p.light,.18);
  }
 }
 // Readable location-specific craft, all built into the streamed backplates.
 const facade=[
  [445,478,0,'gate'],[1533,522,1,'market'],[2490,573,2,'quay'],[3688,544,4,'well'],
  [5130,402,4,'dawn'],[6300,489,2,'reed'],[7827,604,2,'sluice'],[8550,475,3,'foundry'],
  [9830,538,3,'forge'],[11059,507,4,'watch'],[12054,529,0,'cistern'],[13275,506,5,'lock'],[14373,554,2,'quay'],
 ];
 for(const [x,y,r,kind] of facade){
  const p=REGION[r];
  if(kind==='market'){
   for(let j=0;j<9;j++)rail(walls,x-100+j*23,y+20,x-93+j*23,y+41,p.light,.43,1.5);
   brace(walls,x-90,y+59,17,p);brace(walls,x+90,y+59,17,p);
   for(let j=0;j<4;j++){const xx=x-69+j*45;
    gBox(street,xx,y+146-j%2*4,p);}
  }else if(kind==='quay'||kind==='reed'){
   for(const n of [-88,-40,28,76]){
    rail(walls,x+n,y+45,x+n,y+108,p.dark,.9,3.5);
    rail(walls,x+n,y+54,x+n+29,y+82,p.metal,.6,1.5);
   }
   for(let j=0;j<5;j++){const xx=x-103+j*44;rail(street,xx,y+112,xx+13,y+108,p.light,.45);}
  }else if(kind==='foundry'||kind==='forge'||kind==='lock'||kind==='sluice'){
   for(const u of [-81,77]){
    rail(walls,x+u,y-12,x+u,y+132,p.dark,.75,10);
    rail(walls,x+u-3,y-11,x+u-3,y+132,p.metal,.48,1.7);
    for(let j=0;j<5;j++)brace(walls,x+u,y+j*26,9,p,true);
   }
   grate(walls,x-36,y+82,74,49,p,true);
  }else{
   for(const side of [-1,1]){brace(walls,x+side*70,y-17,14,p);grate(walls,x+side*39-8,y+31,16,28,p,true);}
   scaleMedal(walls,x,y-37,21,p,r);
  }
 }
}
function take(i,x){return ((Math.sin(x*.381+i*39.2)*1000)%1+1)%1;}
function gBox(g,x,y,p){g.fillStyle(p.dark,.84).fillRoundedRect(x,y,29,22,2);g.lineStyle(1,p.metal,.63).strokeRoundedRect(x,y,29,22,2);rail(g,x+3,y+16,x+25,y+6,p.metal,.57);rail(g,x+3,y+5,x+25,y+4,p.light,.52);}

export function finishTrialMaterials(scene,level,index){
 if(!scene.playing||!level)return;
 const r=Math.min(5,Math.floor(index/10)),p=REGION[r],w=scene.worldWidth||1440;
 const hardware=scene.add.graphics().setDepth(4.09).setName('Patina stone joints');
 const background=scene.add.graphics().setDepth(-3.3).setName('Patina environmental detail');
 for(const {x,y,w:width} of level.platforms??[]){
  if(width<32)continue;
  incise(hardware,x+3,y+7,width-6,14,p,index,.7);
  if(width>=96){brace(hardware,x+width*.5,y+8,Math.min(22,width*.17),p,r===3);rail(hardware,x+5,y+6,x+width-6,y+6,p.light,.32);}
 }
 for(let x=118+(index%4)*27,j=0;x<w-34;x+=270,j++){
  const y=374+(j%3)*26;
  if(r===0||r===3){
   grate(background,x-15,y+47,30,56,p,true);
   rail(background,x-26,y+63,x-26,y+107,p.metal,.46,1.8);
   rail(background,x+27,y+62,x+27,y+109,p.metal,.46,1.8);
  }else if(r===2){
   rail(background,x-41,y+97,x+41,y+97,p.dark,.58,6);
   rail(background,x-35,y+92,x-33,y+130,p.metal,.46,1.6);
   rail(background,x+29,y+94,x+32,y+129,p.metal,.46,1.6);
   incise(background,x-38,y+109,75,39,p,j,.52);
  }else{scaleMedal(background,x,y+73,18,p,index+j);ruleScar(background,x-26,y+53,p);}
  for(let i=0;i<4;i++)rail(background,x-39+i*13,y+155+(i%2)*8,x-29+i*13,y+153+(i%2)*8,p.light,.20,.8);
 }
}
function ruleScar(g,x,y,p){rail(g,x,y,x+8,y+10,p.dark,.59,1.5);rail(g,x+8,y+10,x+2,y+23,p.dark,.51,1);}
export function finishSluiceMaterials(g,origin,i){
 const p=REGION[i%4===3?3:0];
 for(const x0 of [160,481,772,1080,1320]){
  const x=origin+x0,y=204+i%4*16;
  grate(g,x-19,y+52,38,82,p,true);
  brace(g,x,y+129,24,p,true);
  for(let j=0;j<4;j++)rail(g,x-29,y+150+j*17,x+27,y+150+j*17,p.light,.25);
  if((x0+i)%3===1)scaleMedal(g,x,y+27,18,p,i);
 }
}
