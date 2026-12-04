import { createForgeLayers, FORGED_GUARDIANS, GUARDIAN_SHEET } from './guardian-forge.js';

export function installGuardianArt(scene,boss){
  if(!FORGED_GUARDIANS.includes(boss.spec.art))return;
  const layers=createForgeLayers(scene,boss.spec.art),scale=.59;
  for(const part of Object.values(boss.actor.parts))part.setVisible(false);
  boss.actor.draw=function(pose){
    const {x,y,entrance,wind,strike,dead,phase,time}=pose,facing=pose.facing<0?-1:1;
    const alpha=(1-dead*.94)*Math.min(1,.25+entrance);
    const floor=y-(1-entrance)*40-dead*32;
    const bank=(wind*-.06+strike*.07+dead*.18)*facing;
    const sin=Math.sin(bank),cos=Math.cos(bank);
    const tint=(pose.flinch??0)>.3?0xffe3bb:phase===2?0xf7dfc0:0xffffff;
    for(const {joint:[jx,jy],flex,sprite} of layers){
      const cast=time?dead*dead:0;
      const dx=(jx-GUARDIAN_SHEET.x)*scale*facing+flex*cast*35*facing,dy=(jy-GUARDIAN_SHEET.y)*scale+Math.abs(flex)*cast*38;
      sprite.setPosition(x+strike*facing*8+dx*cos-dy*sin,floor+dx*sin+dy*cos)
        .setScale(scale*facing,scale).setRotation(bank+facing*flex*(strike*.16-wind*.12+cast*.9))
        .setAlpha(alpha).setTint(tint);
    }
  };
}

export function paintAethrHazards(boss, motion) {
  const ink = boss.fx;
  const { phase, threats, elapsed } = boss.fight;
  const accent = phase === 3 ? 0xe3b2ff : phase === 2 ? 0xffc08c : 0xa5eee2;
  // A few strokes per lane sharpen the existing cue and follow the real bounds.
  for (const hazard of threats.slice(0, 14)) {
    const { kind,x,y,w,h,warning,life } = hazard;
    if (!['beam','pillar','slash','pool'].includes(kind)) continue;
    const left=x-w/2, right=x+w/2, top=y-h/2, floor=y+h/2;
    if (warning>0) {
      ink.lineStyle(3,0x151c22,.92).lineBetween(left,floor-4,right,floor-4);
      ink.lineStyle(1.5,accent,.85).lineBetween(left,floor-4,right,floor-4)
        .lineBetween(left,floor-15,left,floor).lineBetween(right,floor-15,right,floor);
      continue;
    }
    const alpha=Math.min(1,life/160);
    const jag=motion?Math.sin(elapsed*.009+hazard.id)*5:0;
    ink.fillStyle(accent,alpha*.08).fillRect(left,top,w,h);
    ink.lineStyle(2.5,accent,alpha*.78);
    if(kind==='pillar'){
      ink.beginPath().moveTo(x-8,top).lineTo(x+jag,y-h*.22)
        .lineTo(x-10,y+h*.1).lineTo(x+4+jag,floor).strokePath();
    } else {
      ink.beginPath().moveTo(left,y).lineTo(x-w*.24,y-9+jag)
        .lineTo(x-7,y+3).lineTo(x+w*.21,y-7-jag).lineTo(right,y).strokePath();
    }
  }
}
