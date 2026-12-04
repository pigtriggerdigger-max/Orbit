// Flatten static city ink into bounded, camera-streamed texture strips. Text labels,
// actors, particles, collision bodies, and scripted mechanisms remain live.
const TILE=1120,TOP=-110,HEIGHT=1000;
let generation=0;

function blit(source,canvas,left,top,scale){
 const {x,y,scaleX,scaleY,scrollFactorX,scrollFactorY,visible}=source;
 // Phaser's Graphics.generateTexture sets its target camera scroll to the
 // graphics position; scrollFactor=0 keeps our explicit strip translation.
 source.setVisible(true).setScrollFactor(0).setPosition(-left*scale,-top*scale).setScale(scale);
 try{source.generateTexture(canvas,canvas.width,canvas.height);}
 finally{source.setPosition(x,y).setScale(scaleX,scaleY).setScrollFactor(scrollFactorX,scrollFactorY).setVisible(visible);}
}

export function streamCityScenery(scene,width,groups){
 const serial=++generation,tiles=new Map();
 groups=groups.map(g=>({...g,from:g.from??0,to:g.to??width,sx:g.sx??1,sy:g.sy??1,top:g.top??TOP,height:g.height??HEIGHT}));
 let frame=0,raw=0,dirty=true;
 for(const {sources} of groups)for(const src of sources){raw+=src.commandBuffer.length;src.setVisible(false);}
 const make=(group,tier,i)=>{
  const left=group.from+i*TILE,w=Math.min(TILE,group.to-left),factor=tier==='near'?1:.5;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*factor);canvas.height=Math.ceil(group.height*factor);
  for(const src of group.sources)blit(src,canvas,left,group.top,factor);
  group.finish?.(canvas,{left,top:group.top,factor});
  const key='city-scenery-'+serial+'-'+group.id+'-'+tier+'-'+i;
  scene.textures.addCanvas(key,canvas);
  const image=scene.add.image(left,group.top,key).setOrigin(0).setDisplaySize(w,group.height).setDepth(group.depth).setScrollFactor(group.sx,group.sy);
  return {key,image,last:frame};
 };
 const drop=(key,tile)=>{
  if(tile.image.scene)tile.image.destroy();
  if(scene.textures.exists(tile.key))scene.textures.remove(tile.key);
  tiles.delete(key);
 };
 const clear=()=>{for(const [key,tile] of tiles)drop(key,tile);};
 const update=()=>{
  if(scene.cityDistrict?.active){
   if(!dirty){dirty=true;for(const tile of tiles.values())tile.image.setVisible(false);}
   return;
  }
  const c=scene.cameras.main,z=Math.max(.08,c.zoom),half=c.width/(2*z);
  const tier=z>=.75?'near':'wide';
  const ranges=groups.map(group=>{
   const center=c.scrollX*group.sx+c.width/2,left=center-half,right=center+half;
   return {group,low:Math.max(0,Math.floor((left-group.from-10)/TILE)),
     high:Math.min(Math.ceil((group.to-group.from)/TILE)-1,Math.floor((right-group.from+10)/TILE))};
  });
  const signature=tier+':'+ranges.map(r=>r.low+':'+r.high).join(',');
  if(!dirty&&update.signature===signature)return;
  update.signature=signature;dirty=false;frame++;
  for(const tile of tiles.values())tile.image.setVisible(false);
  let onscreen=0;
  for(const {group,low,high} of ranges)for(let i=low;i<=high;i++){
   onscreen++;
   const key=group.id+':'+tier+':'+i;let tile=tiles.get(key);
   if(!tile){tile=make(group,tier,i);tiles.set(key,tile);}
   tile.last=frame;tile.image.setVisible(true);
  }
  const budget=Math.max(12,onscreen+2);
  if(tiles.size>budget){
   const inactive=[...tiles.entries()].filter(([,t])=>!t.image.visible).sort((a,b)=>a[1].last-b[1].last);
   for(const [key,tile] of inactive){if(tiles.size<=budget)break;drop(key,tile);}
  }
 };
 scene.events.on('postupdate',update);
 scene.events.once('shutdown',()=>{scene.events.off('postupdate',update);clear();});
 return {stats:()=>({rawCommands:raw,visible:[...tiles.values()].filter(t=>t.image.visible).length,cached:tiles.size,
   visibleRaw:groups.reduce((acc,g)=>acc+g.sources.filter(o=>o.visible).length,0),texturePixels:[...tiles.values()].reduce((a,t)=>a+t.image.width*t.image.height,0)})};
}
