const GROUND = 700;
const IMPACTS = new Set(['slash', 'rush', 'chain', 'beam', 'pillar', 'wave']);

function stone(ink, x, height, cracked) {
  const top = GROUND - height;
  ink.clear().fillStyle(0x202627, 1).fillRect(x - 35, top + 8, 70, height - 8);
  ink.fillStyle(0x60605a, 1).fillRect(x - 30, top + 4, 60, height - 6);
  ink.fillStyle(0x8c8065, 1).fillRect(x - 35, top, 70, 8);
  ink.fillStyle(0x424542, 1).fillRect(x - 23, top + 15, 46, height - 18);
  ink.lineStyle(1.5, 0x9c8c70, .58).lineBetween(x - 25, top + 14, x + 24, top + 14)
    .lineBetween(x - 25, top + 15, x - 24, GROUND - 5);
  ink.lineStyle(cracked ? 3 : 1.25, cracked ? 0x241f1c : 0x776f5e, 1).beginPath()
    .moveTo(x - 7, top + 3).lineTo(x + 4, top + 14).lineTo(x - 3, top + 25)
    .lineTo(x + 12, top + 38).strokePath();
}

export function installArenaDestruction(scene, level, settings) {
  const boss = scene.combat?.boss;
  if (!scene.playing || !boss) return null;
  const placements = boss.spec.tier === 'regular' ? [470, 570, 710, 830, 980, 1220] : [382, 550, 720, 906, 1054];
  const bounds = (level.hazards ?? []).map(({x,w}) => [x - 62, x + w + 62]);
  for (const hazard of level.dangers ?? []) bounds.push([hazard.x - 90, hazard.x + 90]);
  for (const door of level.doors) bounds.push([door.x - 69, door.x + 69]);
  const rubble = scene.add.graphics().setDepth(6.3);
  const fragments = scene.add.graphics().setDepth(8);
  const props = placements.filter(x => !bounds.some(([min,max]) => x >= min && x <= max)).map((x,i) => {
    const height = i%2 ? 59 : 47;
    // The cap is a low optional ledge. The floor and authored puzzle route stay solid.
    const cap = scene.platforms.create(x, GROUND-height+4, 'solid').setDisplaySize(70,8)
      .setData('oneway',true).setVisible(false).refreshBody();
    const art = scene.add.graphics().setDepth(5.7);
    stone(art,x,height,false);
    return { x,height,cap,art,health:boss.spec.kind==='breach'?1:2,hits:new Set() };
  });
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const debris=[];
  const airborne = (x,y) => {
    if (!settings.settings.motion || preference.matches) return;
    for(let i=0;i<7;i++)debris.push({x,y,vx:(i-3)*40,vy:-76-(i%4)*31,age:0,size:3+i%4});
    if(debris.length>28)debris.splice(0,debris.length-28);
  };
  return dt => {
    if(scene.paused||scene.resetting||scene.completed) return;
    for(const prop of props){
      if(!prop.health) continue;
      const impact=boss.fight.threats.find(threat=>!prop.hits.has(threat.id)&&IMPACTS.has(threat.kind)&&
        threat.warning===0&&threat.life>0&&Math.abs(threat.x-prop.x)<threat.w/2+30&&
        threat.y+threat.h/2>=GROUND-prop.height&&threat.y-threat.h/2<=GROUND);
      if(!impact) continue;
      // Record each unique hit so lingering or crossing attacks cannot drain the cap every frame.
      prop.hits.add(impact.id);
      prop.health-=1;
      airborne(prop.x,GROUND-prop.height+6);
      if(prop.health){
        stone(prop.art,prop.x,prop.height,true);
      } else {
        prop.cap.disableBody(true,true);
        prop.art.destroy();
        rubble.fillStyle(0x4c4e48,1).fillTriangle(prop.x-41,GROUND,prop.x-18,GROUND-19,prop.x+8,GROUND)
          .fillTriangle(prop.x-2,GROUND,prop.x+17,GROUND-14,prop.x+43,GROUND);
        rubble.lineStyle(1.3,0xa39374,.7).lineBetween(prop.x-18,GROUND-19,prop.x-4,GROUND-11)
          .lineBetween(prop.x+17,GROUND-14,prop.x+29,GROUND-8);
      }
    }
    fragments.clear();
    if(preference.matches||!settings.settings.motion)debris.length=0;
    for(let i=debris.length-1;i>=0;i--){
      const f=debris[i];
      f.age+=dt;
      if(f.age>=680){debris.splice(i,1);continue;}
      const t=f.age/1000, y=Math.min(GROUND-f.size,f.y+f.vy*t+430*t*t);
      fragments.fillStyle(i%2?0xaf9b77:0x68685b,1-f.age/700)
        .fillRect(f.x+f.vx*t,y,f.size,f.size*.7);
    }
  };
}
