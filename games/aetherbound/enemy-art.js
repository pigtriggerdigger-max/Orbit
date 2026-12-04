import {creatures,fieldSprite,fieldTexture} from './field-creatures.js';
import { deathDebris, restingCollapse } from './boss-endings.js';
export const enemyKind = (enemy, index) => enemy.mobType ?? (enemy.heavy ? "iron-sentinel" : index >= 30 ? "ash-sentry" : "sentinel");

export function installEnemyArt(scene, settings) {
  const combat = scene.combat;
  if (!combat?.enemies.length) return;
  const actors = new Map();
  for (const enemy of combat.enemies) {
    const kind = enemyKind(enemy, scene.index);
    const design=creatures[kind]??creatures.sentinel, id=creatures[kind]?kind:'sentinel';
    const key='ink-enemy-'+id;
    const trail=fieldSprite(scene,id,'ink-creature-cloth-'+id,enemy.x,enemy.y,'back').setDepth(8.68);
    const sprite=fieldSprite(scene,id,key,enemy.x,enemy.y).setDepth(8.7);
    const charged=fieldTexture(scene,id,key+'-lit','body',true);
    actors.set(enemy,{kind:id,shadow:design.shadow,sprite,trail,key,charged,flow:design.flow,pivot:design.pivot});
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  combat.drawEnemy = function (enemy) {
    const {kind,shadow,sprite,trail,key,charged,flow,pivot}=actors.get(enemy);
    const { x, y, facing: face } = enemy;
    const ink = this.ink;
    const wind = enemy.state === 'windup';
    const strike = enemy.state === 'strike';
    const recover = enemy.state === 'recover';
    const motion = settings.settings.motion && !reducedMotion.matches;
    const step = motion && !wind && !strike && !recover ? Math.sin(scene.clock * .017 + x * .03) : 0;
    const crawler = kind === 'silt-crawler';
    const lamp = kind === 'drowned-lamplighter';
    const chains = kind === 'chain-keeper';
    const height = crawler ? 50 : lamp || kind === "ash-sentry" ? 102 : 95;
    const roll=motion?face*(wind?(chains?-.13:-.07):strike?.11:recover?.05:step*.018):0;
    const groundedY=y-Math.abs(step)*(crawler?1:2);
    const sy=crawler&&wind?.41:.5,sx=crawler&&strike?.57:.5;
    const poseTex=wind||strike?charged:key;
    if(sprite.texture.key!==poseTex)sprite.setTexture(poseTex);
    const tint=enemy.flash>0?0xffe6bd:enemy.stun>220?0xb7c7bc:0xffffff;
    sprite.setPosition(x,groundedY).setVisible(enemy.hp>0).setFlipX(face<0)
      .setTint(tint).setScale(sx,sy).setRotation(roll);
    const lag=motion?face*flow*(wind?-.81:strike?.95:recover?.26:step*.6):0;
    // Rotate the trailing artwork about its attachment, not around the feet.
    const [px,py]=pivot,ax=px*face,bx=ax*Math.cos(lag)-py*Math.sin(lag),by=ax*Math.sin(lag)+py*Math.cos(lag);
    trail.setPosition(x+ax-bx,groundedY+py-by).setVisible(enemy.hp>0).setFlipX(face<0)
      .setTint(tint).setScale(sx,sy).setRotation(roll+lag);
    if (enemy.hp <= 0) return;
    ink.fillStyle(0x111918, .52).fillEllipse(x, y + 2, shadow, 7);
    if (lamp) {
      const lx = x + face * 28, ly = y - 44;
      const charge = wind ? Math.max(0, Math.min(1, 1 - enemy.timer / 1160)) : 0;
      ink.fillStyle(0x72a99e, .15 + charge * .15).fillCircle(lx, ly, 11 + charge * 10);
      ink.fillStyle(0x25403c, .95).fillRect(lx - 5, ly - 8, 10, 16);
      ink.lineStyle(1.3, 0xb7c4a4, 1).strokeRect(lx - 5, ly - 8, 10, 16);
      ink.fillStyle(0xbde8d6, wind || strike ? .95 : .53).fillEllipse(lx, ly, 5, 9);
      if (wind) ink.lineStyle(1.8, 0xbde8d6, .8).strokeCircle(lx, ly, 11 + charge * 12);
    } else if (chains) {
      const progress = strike ? 1 - enemy.timer / 180 : 0;
      const tx = x + face * (wind ? -39 : strike ? 53 + progress * 33 : 26);
      const ty = y - (wind ? 82 : strike ? 59 - progress * 29 : 19);
      const hx = x + face * 18, hy = y - 36;
      ink.lineStyle(2.3, 0x1a201e, .95).lineBetween(hx, hy, tx, ty);
      for (let i = 1; i <= 6; i++) {
        const t = i / 7;
        ink.lineStyle(1.2, 0xb7a377, .94).strokeEllipse(hx + (tx - hx) * t, hy + (ty - hy) * t, 4, 6);
      }
      ink.lineStyle(3, wind ? 0xe5bf77 : 0xa09272, .96).beginPath().moveTo(tx, ty)
        .lineTo(tx + face * 9, ty + 4).lineTo(tx + face * 10, ty + 11)
        .lineTo(tx + face * 4, ty + 15).strokePath();
    } else if (!crawler) {
      const hx = x + face * 15, hy = y - 31;
      const tx = x + face * (wind ? 4 : strike ? 79 : 27), ty = y - (wind ? 89 : strike ? 38 : 16);
      ink.lineStyle(kind === 'iron-sentinel' ? 6 : 3.6, 0x292d2a, 1).lineBetween(hx, hy, tx, ty);
      ink.lineStyle(1.25, wind ? 0xefd28c : 0xb8ae98, .9).lineBetween(hx, hy - 2, tx, ty - 2);
      if (kind === 'iron-sentinel') ink.fillStyle(0x929181, .95).fillRect(tx - 6, ty - 3, 12, 8);
    }
    if (wind && !lamp) {
      const cueX = x + face * (crawler ? 32 : 21), cueY = y - height - 4;
      ink.lineStyle(1.7, 0xebc87d, .92).beginPath().moveTo(cueX - 5, cueY + 4)
        .lineTo(cueX, cueY - 4).lineTo(cueX + 5, cueY + 4).strokePath();
    }
    if (enemy.burn > 0) {
      ink.lineStyle(1.4, 0xe7aa6f, .8).lineBetween(x - 8, y - 7, x - 13, y - 22)
        .lineBetween(x + 10, y - 13, x + 14, y - 25);
    }
    if (enemy.hp < enemy.max) {
      for (let i = 0; i < enemy.max; i++) {
        ink.fillStyle(i < enemy.hp ? 0xd1b27b : 0x3d4137, .96).fillRect(x - enemy.max * 4 + i * 8, y - height - 17, 5, 3);
      }
    }
  };
  // Native combat intentionally skips dead mob drawing. Keep it visual-only.
  const remains=scene.add.graphics().setDepth(8.65);
  const showFalls=(_time,delta=16)=>{
    if(!scene.playing||scene.paused||scene.resetting)return;
    const motion=settings.settings.motion&&!reducedMotion.matches;
    remains.clear();
    for(const [enemy,actor] of actors){
      if(enemy.hp>0)continue;
      actor.fall=(actor.fall??0)+Math.min(delta,40);
      const p=Math.min(1,actor.fall/680);
      actor.sprite.setVisible(p<1);actor.trail.setVisible(p<1);
      if(p===1)continue;
      restingCollapse(actor.sprite,enemy.x,enemy.y,p,enemy.facing,motion);
      restingCollapse(actor.trail,enemy.x,enemy.y,p,enemy.facing,motion);
      deathDebris(remains,enemy.x,enemy.y,p,0xbdab84,motion);
    }
  };
  scene.events.on('postupdate',showFalls);
  scene.events.once('shutdown',()=>scene.events.off('postupdate',showFalls));

}
