// Hand inked silhouettes. Each body is painted once to a small local texture.
// The combat layer still owns position, facing, windup, and hit detection.
const silhouettes = {
  'silt-crawler': {
    shadow: 62, salt: '#c3ab76', dark: '#202a28', light: '#777459',
    body: 'M-35-10 Q-32-18-24-19 Q-19-29-9-30 Q1-40 13-29 L24-25 33-17 39-15 31-8 14-7 -6-9 -19-6Z',
    shade: 'M-24-20Q-12-22-6-29Q5-37 13-28L20-23Q8-26 4-16Q-8-19-17-13Z',
    limbs: 'M-21-13l-9 10-10 2m29-13-6 11-9 3M10-14l9 10 11 2m-5-15 8 8 9 3',
    ink: 'M-21-17l3-5 9 2m-2-5 5-4 8 3M4-31l6 5-1 5m7-5 5 5-1 5m6-3 5 2m-1 5 6-2M-15-11l5-2 5 1',
    detail: 'M29-18l5 2-5 1zM-8-27l4-1-1 2z',
  },
  'chain-keeper': {
    shadow: 48, salt: '#b79b68', dark: '#242728', light: '#776854',
    body: 'M-25-4l3-18-4-20 7-15 11-6 4-11 16-1 5 13 8 6 5 12-10 20 6 19-14-1-9-7-10 9z',
    shade: 'M-23-43l8-12 9-1 2-13 13-3 5 11-3 12 10 3-7 13-23 4-7-8z',
    limbs: 'M-10-16l-3 14-9 1M12-15l4 12 10 2m-41-51-9 12 5 13m33-27 9 13-6 12',
    ink: 'M-7-65l15-4 7 7m-17 3 12-2 2 4m-28 10 8 9 13 4 12-9m-28 1 15 10 1 7m-16-1 24-2m-17 8 3 10m10-11 5 15',
    detail: 'M2-62l9 1-2 2-7-1zM-5-46l3 2-3 3-3-3zM12-39l3 2-3 3-3-3z',
  },
  'drowned-lamplighter': {
    shadow: 43, salt: '#91bcad', dark: '#172e31', light: '#617d75',
    body: 'M-24-3l11-22-4-20 8-11-7-10 8-9 2-7 13 4 8 11-3 9 5 8 1 23 11 23-13-7 1 10-12-8-10 7-3-8z',
    shade: 'M-11-46l7-11-7-11 6-8 10 1 7 9-5 8 5 11-7 9 7 28-10-6L-4-9l2-25z',
    limbs: 'M-11-47l-11 12 2 13m33-24 9 3 5-3M-3-18l-6 14-7 2m22-18 5 15 9 1',
    ink: 'M-10-67l8 6 11-4m-14 11 14 6m-17 2 13 6m-13 2 11 8M-7-17l-2 10m14-15 5 13m-24-5-3 6m31-14 4 6',
    detail: 'M3-68l8 2-3 2-5-2zM-7-44l3 2-3 2-2-2zM5-34l4 2-1 3-3-2z',
  },
  sentinel: {
    shadow: 44, salt: '#b7aa80', dark: '#30352e', light: '#79745d',
    body: 'M-22-3l8-17-4-20 6-13 4-5 1-9 9-5 12 6 1 12-4 6 10 14-3 16 8 15L10-7 2-2-9-9z',
    shade: 'M-12-52l6-7 2-10 10 1 5 9-4 9-3 10 6 7-5 24-8-7-6 4 4-20-7-8z',
    limbs: 'M-7-19l-6 16-6 1m26-17 7 16 9 1M-12-46l-9 10 3 9m29-20 10 11-1 7',
    ink: 'M-4-63l7-4 9 4M-4-58l7 2 11-3m-23 12 13 8 11-5M-10-33l23 4m-11 2-4 17m11-15 4 15m-24-6-4 7',
    detail: 'M3-61l9 1-2 2-7-1zM-5-34l3 2-3 2-3-2z',
  },
  'ash-sentry': {
    shadow: 47, salt: '#ce9d78', dark: '#392b2b', light: '#88564a',
    body: 'M-23-3l7-25-5-15 8-14 8-5-1-13 10-5 11 7 2 15 7 11-6 18 12 23-12-4-4 6-10-7-7 8-8-6z',
    shade: 'M-15-50l11-11 3-12 10-2 5 7-3 11 6 11-9 8 9 30-12-8-9 8 1-20-6-8z',
    limbs: 'M-9-20l-7 16-8 2m33-17 8 14 8 1m-35-44-11 10 2 11m30-22 11 9 2 10',
    ink: 'M-4-71l14-1 5 8m-18 9 17-4m-24 9 8 8 17-5M-6-33l13 5m-9 6-5 13m15-16 6 16m-25-9-3 6',
    detail: 'M4-66l10-1-3 3-7 1zM-1-49l4 3-4 2-3-2z',
  },
  'iron-sentinel': {
    shadow: 62, salt: '#b0a084', dark: '#24282a', light: '#6a6b62',
    body: 'M-31-4l3-20-7-15 9-16 14-4 2-14 9-5 13 5 4 14 13 3 9 12-6 20 2 20-16 1-8-9-14 5z',
    shade: 'M-33-41l9-13 13 2 4-17 7-5 10 6 4 14 11 1 9 11-17 4-10 4-23-2z',
    limbs: 'M-16-22l-5 18-13 1m48-19 9 17 11 1m-54-48-10 11 6 13m44-22 11 7-2 13',
    ink: 'M-7-66l15-2 6 7m-17 2 14-2m-38 19 13 4 8-10m14 1 9 10 13-3m-50 9 38 2M-14-20l10 6h13m-23-6-4 12m28-13 8 10',
    detail: 'M-2-63l14-1-3 3-11 1zM-17-35l4 1-3 3zM21-32l3 1-3 3z',
  },
};

function prepare(scene, kind, design) {
  const key = `ink-enemy-${kind}`;
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, 104, 100);
  const ctx = texture.context;
  ctx.translate(52, 88);
  ctx.lineCap = ctx.lineJoin = 'round';
  function stroke(path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  }
  stroke(design.limbs, '#141918', 7);
  stroke(design.limbs, design.dark, 4);
  const wash = ctx.createLinearGradient(-22, -70, 20, 0);
  wash.addColorStop(0, design.light);
  wash.addColorStop(1, design.dark);
  ctx.fillStyle = wash;
  ctx.fill(new Path2D(design.body));
  ctx.fillStyle = design.light;
  ctx.globalAlpha = .54;
  ctx.fill(new Path2D(design.shade));
  ctx.globalAlpha = 1;
  stroke(design.body, '#151a19', 2.4);
  stroke(design.ink, design.salt, .75);
  ctx.fillStyle = design.salt;
  ctx.fill(new Path2D(design.detail));
  texture.refresh();
  return key;
}

export function installEnemyArt(scene, settings) {
  const combat = scene.combat;
  if (!combat?.enemies.length) return;
  const actors = new Map();
  for (const enemy of combat.enemies) {
    const kind = enemy.mobType ?? (enemy.heavy ? 'iron-sentinel' : scene.index >= 30 ? 'ash-sentry' : 'sentinel');
    const design = silhouettes[kind];
    actors.set(enemy, {
      kind,
      shadow: design.shadow,
      sprite: scene.add.image(enemy.x, enemy.y, prepare(scene, kind, design)).setOrigin(.5, .88).setDepth(8.7),
    });
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  combat.drawEnemy = function (enemy) {
    const { kind, shadow, sprite } = actors.get(enemy);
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
    const height = crawler ? 35 : 78;
    sprite.setPosition(x, y - Math.abs(step) * (crawler ? 1 : 2))
      .setVisible(enemy.hp > 0).setFlipX(face < 0)
      .setTint(enemy.flash > 0 ? 0xffe6bd : enemy.stun > 220 ? 0xb7c7bc : 0xffffff)
      .setScale(crawler && strike ? 1.14 : 1, crawler && wind ? .82 : 1)
      .setRotation(motion ? face * (wind ? (chains ? -.13 : -.07) : strike ? .11 : recover ? .05 : step * .018) : 0);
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
  // The release skips its draw callback for defeated enemies.
  const hideDefeated = () => {
    for (const [enemy, actor] of actors) if (enemy.hp <= 0) actor.sprite.setVisible(false);
  };
  scene.events.on('postupdate', hideDefeated);
  scene.events.once('shutdown', () => scene.events.off('postupdate', hideDefeated));
}
