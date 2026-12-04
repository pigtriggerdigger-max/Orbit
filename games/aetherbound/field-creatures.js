// Inked field bestiary. Coordinates are in game pixels measured from the feet.
// Body textures are cached once per species; trailing layers share a separate
// texture so a cloak, shell fringe or chain loop can move without redrawing it.
const jade=['#152724','#35554c','#7d9480','#d0c49b'];
const slate=['#172026','#344953','#6c8388','#bfccc0'];
const stone=['#252a28','#4b5046','#8d8c74','#d8cca4'];
const silk=['#1c1d26','#383846','#625665','#9b8990'];
const bronze=['#291d19','#52362b','#a36d46','#ebbd82'];
const salt=['#202723','#586054','#a09d7d','#e3d2a7'];
const rust=['#261a1c','#633d37','#a65e48','#efba86'];
const coal=['#141a1d','#343c40','#555b5b','#a0ad9e'];
const glass=['#102c2c','#24514a','#67af9d','#daffe2'];
const gap=['#111820','#1c2528','#303636','#526361'];
const P=(material,shape,etch='',edge='',lit='')=>({material,shape,etch,edge,lit});
export const creatures={
 'silt-crawler':{name:'Silt Crawler',shadow:61,glow:'#e0c283', pivot:[-11,-15],flow:.21,
 back:[
  P(jade,'M-25-16l-9 0-14 10-5-3 6-12 13-6 11 3Z M-7-17l-8 9-10 6-11-1-4 4h17l11-4 10-7Z M19-14l11 8 13 3 6-3-5 8-17-2-14-9Z','M-42-13l10-6 7 1m9 10-9 4m47-4 12 7','M-45-10l7-4m65 7 7 4')
 ],
 main:[
  P(stone,'M-40-11l3-12 8-3 2-11 9 3 7-15 10 7 9-7 13 8 10 2 2 9 12 7-4 12-20 6-14-3-16 5-9-7Z','M-32-23l10-6 9 0 6-10 9 4 6-8 11 8 9 1 5 9m-62 7 12 3 8-10m9 4 9-11 9 4m-16 17 6-9 13 4','M-25-27l7-1m8-10 5-5m12 9 4-2m13 1 3 4'),
  P(jade,'M1-17l12-15 14 2 10 10 9 1 5 7-6 8-12-3-10 4-17-3Z','M7-15l8-12 11 1 7 8 12 3m-8 5 5 2','M14-22l6-2m7 6 5 1'),
  P(gap,'M26-18l9-3 5 4-6 4-8-1Z M35-10l12-1-4 6-7 1Z','','','M30-17l5-1m5 9 4-1')
 ]},
 'chain-keeper':{name:'Chain Keeper',shadow:49,glow:'#e3bd79',pivot:[-10,-49],flow:.19,
 back:[
  P(silk,'M-14-64l-18 13-4 24-7 17 15 3-6 7 23-8L3-5l-4-20 7-26Z','M-26-48l-4 23-6 10 12 1-3 8','M-29-32l-2 10'),
  P(bronze,'M-23-52l-12 2-6 12 2 15 7 8 6-4-5-14 8-9Z','M-35-39l2 10m2-21 6 1','M-37-37l1 5')
 ],
 main:[
  P(coal,'M-19-8l2-22-7-11 5-19 13-7 1-11 13-7 16 8-2 17 9 9-3 22-5 8 7 14-12 6-6-4-8-9-7 12-13 0Z','M-17-50l12-15 9 7 16-3 8 10-15 10-16-6m-14 16 12-5 11 11 6-12 10 1m-19 8-2 14m18-14 4 16','M-15-46l8-8m11 30 2 8m11-7 3 9'),
  P(bronze,'M-24-53l9-9 13 5 5 12-11 9-13-4Z M11-54l15-6 8 6 4 11-8 9-13-5Z','M-21-51l9-5 9 5m20 1 10-4 7 7','M-17-52l5-3m32 3 6-2'),
  P(salt,'M-7-71L-2-80 10-84 20-76 23-66 15-56 5-58-5-64Z M-7-42l15-4 13 6-6 18H-3Z','M-4-68l10-8 11 3-1 7-8 4m-11 26 12-6 8 5-7 11-9-2','M3-75l7-4m-7 44 5-2'),
  P(gap,'M-1-69l11-4 8 3-7 8-12-3Z','','','M5-68l8-2')
 ]},
 'drowned-lamplighter':{name:'Drowned Lamplighter',shadow:47,glow:'#c9ffee',pivot:[-4,-53],flow:.29,
 back:[
  P(jade,'M-15-60C-31-56-24-33-42-24l-2 14 16-5-3 9 20-15 17 2-4-29Z','M-22-51Q-20-32-35-26m19 4-7 9','M-31-30l5-5'),
  P(slate,'M7-50q17 1 22 18l-6 18 11 9-16-2-8-14-14-15Z','M22-36l-1 14 7 12','M21-19l3 5')
 ],
 main:[
  P(slate,'M-21-4l6-25-10-15 9-17-3-12 8-14 15 2 14 11-4 13 13 15-6 11 8 30-16-8L3-5l-9-7-13 9Z','M-14-50l15 9 17-6m-26 12 13 7 11-6m-18 12-8 13m19-9 7 8','M-13-50l7 5m8 18 6 4'),
  P(salt,'M-18-68l7-13 13-3 13 12-3 12-10 9-14-6Z M-16-41l13-7 13 4 13 2-7 12-14 5-12-6Z','M-13-70l9-8 10 3 6 7m-18 29 11 8 10-7','M-10-71l5-5m12 38 4-3'),
  P(gap,'M-13-67l10-6 9 4-4 7-7 3-8-3Z M7-69l7 0-2 7-6 2Z M-4-55l8-2 3 5-5 3Z','','','M-8-67l7-1m9 0 3-1'),
  P(bronze,'M15-47l8-5 7 5 1 11-7 6-9-6Z','M17-44l7-4 4 5','M22-45l4 0')
 ]},
 sentinel:{name:'Stone Sentinel',shadow:46,glow:'#e4d4a2',pivot:[-9,-53],flow:.18,
 back:[
  P(stone,'M-18-57l-13 10-10 20 4 15-6 7 15-2 10-20 5-17Z','M-28-46l-8 19 5 11','M-31-39l-4 10'),
  P(jade,'M9-48l16 11 5 16-7 8 5 13-11-3-7-16-8-10Z','M19-36l6 17-4 5','M20-29l2 7')
 ],
 main:[
  P(stone,'M-22-14l6-20-9-14 11-14 9 1 2-17 13-7 13 13-3 14 10 15-8 27 9 12-5 4-17-2-5-12-6 14-17 0Z','M-15-49l10-7 13 10 15-8m-19 10-5 16 10 10 13-16m-26 13-6 12m21-10 6 12','M-15-45l8-9m-3 41 4-7m20 5 5 5'),
  P(jade,'M-21-45l12-14 14 6 3 10-10 13-13-1Z M7-39l12-16 11 9-2 12-11 8Z','M-16-45l10-10 9 5m10 9 9-10','M-16-43l7-8m23 10 5-6'),
  P(salt,'M-3-67l4-10 10-6 10 8 2 9-7 10-8-3Z','M2-68l8-9 7 2 4 5','M5-72l5-4'),
  P(gap,'M1-67l11-3 8 4-6 6-10-2Z','','','M8-66l8-1')
 ]},
 'iron-sentinel':{name:'Iron Sentinel',shadow:61,glow:'#e9c59e',pivot:[-11,-44],flow:.11,
 back:[
  P(coal,'M-22-45l-15 12-8 20 7 11 22 1 14-33Z M18-38l18 6 5 14-3 15-20 3-11-18Z','M-36-29l17-5-8 15-9 4m63-13 9 10-5 12','M-35-25l6-5m58 8 4 8'),
  P(bronze,'M-31-20l8 3-4 12-13 1-4-6Z M27-16l11-2 3 10-6 6-13-3Z','M-39-9l10-1m55 1 9-3','M-36-9l4-2')
 ],
 main:[
  P(ironColor(),'M-35-42l4-20 18-9 8 7 4-14 11-8 15 5 7 11 19 11 2 19-10 11-6 24-18 4-16-7-23 7-13-9 7-20Z','M-30-47l14-13 15 10 13 3 19-15 15 12m-71 11 12 8 31 3 21-12m-56 21 16 8 18-7m-29-3-6 14m27-11 12 10','M-22-54l7-4m42-1 5-3m-37 28 11 3m-19 17 6 3'),
  P(bronze,'M-29-49l12-11 9 6 2 13-13 9-8-5Z M26-58l10-1 11 9-3 12-16 1-9-9Z M-14-36l17 7 16-7 10 15-13 13-20-2-8-11Z','M-25-49l9-7 6 4m35 4 11-6 6 6m-49 9 10 5 14-5','M-23-47l6-4m52 0 4 3m-41 27 6 3'),
  P(slate,'M-5-67l5-12 12-5 11 6 5 13-7 11-14 1-11-6Z','M-2-67l14-10 11 7m-15 7 9-3 5 2','M6-74l8-4'),
  P(gap,'M0-66l12-6 12 4-4 8-14 2Z','','','M6-65l11-2')
 ]},
 'ash-sentry':{name:'Ash Sentry',shadow:47,glow:'#ffbd94',pivot:[-7,-59],flow:.25,
 back:[
  P(silk,'M-16-63l-20 13-6 25 4-5-3 18-8 8 18-5 3 8 18-14 13 10L0-28l6-22Z','M-31-46l-6 16 9-3-3 17-6 4m24-11 5 12','M-34-22l2-7'),
  P(rust,'M9-57l17 11 9 26-6 8 6 9-17-5-7-21-12-11Z','M21-41l8 19-4 9','M23-35l4 9')
 ],
 main:[
  P(coal,'M-22-37l-2-18 10-13 2-11 14-8 16 9 3 16 11 10-6 24 10 22-16 4-11-12-14 15-14-4 4-18Z','M-17-51l13-10 10 8 12-11 8 12m-37 15 13 8 17-9m-19 18-7 9m22-10 9 11','M-14-49l7-7m17 20 7-4'),
  P(rust,'M-19-48l13-11 12 8 4 15-14 7-13-7Z M13-48l8-16 15 9 0 13-13 6Z M-8-18l9-13 12-1 8 13-14 10Z','M-15-46l9-6 10 4m17-5 8 4m-29 25 8 0 4 4','M-7-42l6 3m26-12 4 3'),
  P(bronze,'M-12-69l7-13 12-5 12 9 3 12-8 14-16-3Z','M-9-72l7-7 9-2 9 9m-16 10 10 4 7-9','M0-78l8-3'),
  P(gap,'M-8-67l12-7 15 5-6 7-13 0Z','','','M-3-67l8-2 8 2')
 ]},
 sweep:{name:'Gate Warden',shadow:55,glow:'#f8ca97',pivot:[-10,-61],flow:.13,
 back:[
  P(silk,'M-22-79l-13 15-10 37 3 15-5 7 16-3-5 9 23-16 11-18-2-25Z','M-33-59l-7 29 4 17m12-13-4 14','M-35-43l-3 12'),
  P(bronze,'M-7-62l-12-23-22 8-4 16 8 9 27 3Z','M-38-72l15-6 8 15-19 5Z','M-36-68l11-6'),
 ],
 main:[
  P(coal,'M-31-44l5-26 13-4 3-13 15-10 17 9 5 14 11 8-4 30-13 16 11 14-9 6-16-5-8-12-4 12-19 5-2-10 7-14Z','M-26-56l16-13 13 14 14-14 13 12m-45 11 11 10 16-12m-14 21-7 14m21-13 6 14','M-18-56l9-9m25 10 9-5'),
  P(rust,'M-34-63l16-15 15 8 2 16-14 14-13-6Z M9-59l9-17l19 7 6 13-9 11-15 1Z','M-29-58l10-13 9 3 3 10-11 9m35-10 7-12 12 10','M-26-61l8-8m38 7 5-6'),
  P(bronze,'M-8-80l8-12 15-4 12 11 1 10-12 10-15-3Z','M-4-80l12-8 9 0 7 8m-17 9 9 2 7-7','M7-88l6-3'),
  P(gap,'M-2-80l14-4 12 4-6 8-12-1Z','','','M5-79l13-1'),
  P(slate,'M25-43l17 12 12 8-5 9-13-5-16-15Z M45-21l10-4 26 17-5 6-9-7-9-3Z','M29-38l16 11m8 8 17 10','M48-22l9 3')
 ]},
 sigil:{name:'Sluice Adept',shadow:47,glow:'#aff9e4',pivot:[-8,-62],flow:.27,
 back:[
  P(jade,'M-17-76Q-35-63-27-45L-44-21l16-6-9 22 16-6-2 11 22-16 15 15-2-17-12-23 4-25Z','M-24-61l2 15-16 18m15-4-7 17','M-30-25l5-9'),
  P(slate,'M16-62l18 9 8 20-6 7 10 18-18-4-11-14-9-19Z','M23-54l11 15-3 8m1 11 5 6','M28-46l6 9')
 ],
 main:[
  P(silk,'M-20-14l7-19-14-17 14-16 1-15 11-7 7-14 13 7 9 15-3 12 14 17-12 20 11 24-12 4-13-7L6 0l-8-13-13 10-11-3Z','M-17-51l11-13 14 10 13-11 12 14m-41 8 14 8 17-9m-17 17-7 12m16-15 8 17','M-10-49l6-7m22 5 5-7'),
  P(jade,'M-11-78l10-9 8-11 14 6 8 16-6 14-14 6-17-10Z M-20-46l13-12 21 9 12-7 7 15-11 12-18-9-15 3Z','M-8-76l9-8 9-7 10 7 4 10m-34 32 14 8 11-8','M-2-81l7-7m16 42 6-5'),
  P(gap,'M-6-72l12-6 13 5-4 9-14-1Z','','','M-1-72l7-2 8 2'),
  P(bronze,'M25-48L38-61l7 0 2 22-3 33-5 7-4-3 4-38-4-9Z','M40-57l1 21-3 28','M41-53v11'),
  P(glass,'M34-60l-5-12 5-12 10-3 11 11-5 13-10 4Z','M34-71l3-9 7-3 6 8-4 9-8 2Z','M38-76l5-4','M37-71l7-6 4 4-6 6')
 ]}
};
// Species-specific headgear and implements retain distinct silhouettes when
// detail is lost in motion. They are shared with each Journal drawing.
const extra={
 sentinel:[
  P(stone,'M-4-65l-8-12 4-9 9 3 8-10 10 7 4 14-7 3-6-8-6 1-5 11Z','M-3-77l-4-5m16-3 8 5','M9-88l6 2'),
  P(jade,'M-13-42l-12 1-7 8-1 18 10-3 9-11 6-9Z','M-26-34l3-4 9-2m-11 15 9-10','M-27-28l6-4')
 ],
 'silt-crawler':[
  P(salt,'M-23-31l8-13 10-4 9 2-8 5-2 12-8 3Z M1-33l7-12 11 1 9 6-13-2-4 9Z','M-17-38l9-4m21 2 7 1','M-14-39l6-4m18 2h5'),
  P(bronze,'M31-12l5-5 11 1 8 6-6 5-13-1Z','M36-13l10 2 5 2','M43-10l4 1')
 ],
 'chain-keeper':[
  P(bronze,'M-15-64l-5-14 7-8 12 3-1 6-9-2 1 13-4 7Z M17-85l11-2 7 9-7 13-6 3-1-6 6-9-3-4-6 2Z','M-16-76l4-6 7 1m30-2 6 5-4 7','M-12-81l3 0m37 2 2 2'),
  P(salt,'M-3-46l5-3 5 6-2 8-6 2-4-5Z M8-32l5-5 7 5-2 8-5 3-5-4Z','M1-42l2-3 2 2-1 4m8 9 4-2 1 4','M2-43l2 1m11 12 2-1')
 ],
 'drowned-lamplighter':[
  P(jade,'M-16-69l-2-12 3-13 15-6 7 8 13 5 4 13-9-6-6 0-7-10-10 7 0 12Z','M-12-82l5-10 8-4 6 8','M-8-91l8-4'),
  P(bronze,'M22-57l5-5 7 5 1 7 6 6-1 12-7 6-12-3-4-8 3-12 4-2Z','M24-55l4-4 4 5m-11 14 17-3m-15 8 4 6 8-1','M26-55l4-2m6 13 3 3'),
  P(glass,'M24-47l10-2 4 5-3 11-9 1-4-5Z','M27-44l4 2-1 7','M25-42l4-4','M28-43l5-2-2 7-3 3')
 ],
 'iron-sentinel':[
  P(slate,'M-7-75l-5-13 10 2 13-7 10 7 11-2-4 13-8 4-7-10-8 2-4 11Z','M-3-85l13-5 8 4m7 4 4-3','M7-87l6-1'),
  P(bronze,'M-28-22l15 1 12 9-9 9-14-3-7-5Z M18-25l18-4 4 11-13 11-13-5Z','M-24-16l10-1 7 5m27-8 12-5 3 4','M-23-14l6-1m45-8 6-3')
 ],
 'ash-sentry':[
  P(rust,'M-16-74l4-19 9 3 11-9 8 13 13 4-7 10-6-5-10-12-10 9-2 7Z','M-11-83l3-7 5 3 10-8 5 8','M-5-90l9-5'),
  P(bronze,'M-16-38l6-6 6 8 2 7 9 7-7 3-10-6-3-7Z M9-43l10-8 5 8-2 10-7 6-5-4Z','M-12-38l3 5m26-11 3-4m-4 15 4-4','M-10-36l4 8','M-9-34l5 8m20-15 4-5')
 ],
 sweep:[
  P(bronze,'M-16-82l-2-15 8 4 14-11 11 5 3 9 12-4-6 12-5 4-6-10-12 2-5 7Z','M-8-91l12-9 8 4m10 7 5-2','M2-98l5-3'),
  P(rust,'M-31-48l13 5 9 12-7 11-10-4-9-9Z','M-27-44l7 4 5 9-4 7','M-25-38l5 4')
 ],
 sigil:[
  P(glass,'M28-72l4-12 10-5 12 7 2 14-14 8-11-4Z','M34-73l4-8 7-2 7 7-2 7-7 5Z','M40-79l4-1m1 12 4-4','M38-73l6-6 4 5-5 6'),
  P(salt,'M-8-70l7-9 8 1 9-7 9 8-3 12-8 6-7-10-8 4Z','M-3-72l10-2 9-6 7 5','M1-72l6 1')
 ]
};
for(const [k,plates] of Object.entries(extra))creatures[k].main.push(...plates);

function renderLayer(ctx,plates,design,bright){
 ctx.lineJoin=ctx.lineCap='round';
 for(const {material:m,shape,etch,edge,lit} of plates){
  const path=new Path2D(shape),g=ctx.createLinearGradient(-27,-90,39,14);
  for(const [x,c] of [[0,m[3]],[.28,m[2]],[.55,m[1]],[.86,m[0]]])g.addColorStop(x,c);
  ctx.fillStyle=g;ctx.fill(path);
  ctx.save();ctx.clip(path);ctx.lineWidth=.5;
  for(let x=-66;x<106;x+=4){ctx.strokeStyle=x%3?m[0]+'61':m[3]+'3d';ctx.beginPath();ctx.moveTo(x-26,10);ctx.lineTo(x+33,-103);ctx.stroke();}
  ctx.restore();
  ctx.strokeStyle='#121a1c';ctx.lineWidth=2;ctx.stroke(path);
  ctx.save();ctx.clip(path);ctx.translate(.6,-.7);ctx.strokeStyle=m[3]+'94';ctx.lineWidth=1.4;ctx.stroke(path);ctx.restore();
  if(etch){ctx.strokeStyle=m[0];ctx.lineWidth=1.6;ctx.stroke(new Path2D(etch));}
  if(edge){ctx.strokeStyle=m[3]+'bd';ctx.lineWidth=.9;ctx.stroke(new Path2D(edge));}
  if(lit){ctx.strokeStyle=design.glow;ctx.lineWidth=bright?2.55:1.2;ctx.globalAlpha=bright?.98:.64;ctx.stroke(new Path2D(lit));ctx.globalAlpha=1;}
 }
}
function ironColor(){return coal;}
export function fieldTexture(scene,id,key,part='body',bright=false){
 const d=creatures[id];if(!d||scene.textures.exists(key))return key;
 const t=scene.textures.createCanvas(key,320,232),ctx=t.context;
 ctx.scale(2,2);ctx.translate(80,105);
 if(part==='whole'||part==='back')renderLayer(ctx,d.back,d,bright);
 if(part==='whole'||part==='body')renderLayer(ctx,d.main,d,bright);
 t.refresh();return key;
}
export function fieldSprite(scene,id,key,x=0,y=0,part='body',bright=false){
 return scene.add.image(x,y,fieldTexture(scene,id,key,part,bright)).setOrigin(.5,105/116).setScale(.5);
}
export function fieldPortrait(id){
 const d=creatures[id];if(!d)return '';
 const path=(d,extra)=>d?'<path d="'+d+'" '+extra+'/>':'';
 return '<svg viewBox="-55 -105 141 114" aria-hidden="true">'+[...d.back,...d.main].map(p=>
  path(p.shape,'fill="'+p.material[1]+'" stroke="#192325" stroke-width="1.6" stroke-linejoin="round"')+
  path(p.etch,'fill="none" stroke="'+p.material[0]+'" stroke-width="1.2"')+
  path(p.edge,'fill="none" stroke="'+p.material[3]+'" stroke-width=".9"')+
  path(p.lit,'fill="none" stroke="'+d.glow+'" stroke-width="1.3"')
 ).join('')+'</svg>';
}
