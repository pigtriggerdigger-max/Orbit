// Static engravings are ink only; collision and hazard sizes come from the level.
const TONES = [
  [0x9baea0,0x283d3c], [0xb69a72,0x3d342c], [0x96a492,0x35413a],
  [0xc19767,0x4b382a], [0xa9a483,0x37433d], [0xa6bac1,0x303f48],
];
const HAZARD = { water:0x86c6be, fire:0xe9a36e, poison:0xb5be85, acid:0xb5be85 };
export function paintRoomEtchings(scene, level, index) {
  if (!scene.playing || !level) return;
  const [rim, shadow] = TONES[Math.min(TONES.length-1,Math.floor(index/10))];
  const stone = scene.add.graphics().setDepth(4.2);
  for (const {x,y,w} of level.platforms ?? []) {
    if (w < 48) continue;
    stone.lineStyle(1.2,shadow,.8).lineBetween(x+7,y+10,x+w-7,y+10);
    stone.lineStyle(1,rim,.55).lineBetween(x+9,y+5,x+w-9,y+5);
    const family = Math.floor(index/10);
    for(let t=17;t<w-12;t+=29) {
      const a=x+t, tick=y+13+(t%4);
      stone.lineStyle(1,rim,.28).lineBetween(a,tick,a+6,tick-4);
      if(family===1||family===3)stone.lineStyle(1,shadow,.6).lineBetween(a+2,tick+1,a+8,tick-3);
    }
  }
  const edge = scene.add.graphics().setDepth(6.1);
  const floor=700;
  for (const {x,w,type} of level.hazards ?? []) {
    const tint=HAZARD[type]??0xb5b98a;
    if (w<12) continue;
    // Match the exact pool edges instead of guessing from the surrounding art.
    edge.lineStyle(3,0x171c1e,.87).lineBetween(x,floor-2,x+w,floor-2);
    edge.lineStyle(1.4,tint,.72).lineBetween(x+2,floor-2,x+w-2,floor-2)
      .lineBetween(x+1,floor-10,x+1,floor+2).lineBetween(x+w-1,floor-10,x+w-1,floor+2);
    for(let i=x+14;i<x+w-8;i+=22)
      edge.lineStyle(1,tint,.47).lineBetween(i-3,floor+4,i+3,floor);
  }
}
