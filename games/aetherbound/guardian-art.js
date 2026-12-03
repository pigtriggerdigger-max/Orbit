const REGULAR_ART = {
  standard: ['#9a7550','#292825',
    'M168 379l18-94-34-58 19-61 49-19 12-48 37-17 29 15 18 49 43 10 41 40-32 78 19 105-43-8-49-52-30 63-49-18z',
    'M183 170l39-13 25-37 45-10 11 42 54 13-36 67-110 13z',
    'M318 156L409 74 447 92 432 193 393 162 374 173M409 74L318 368m-130-94 92-26 74 15m-108-118 43-7m27 37-22 43m-67-28 14 39'],
  slag: ['#b57d57','#332724',
    'M100 362l45-59 28-64 63-23 32-34 38 21 56-6 35 27 32-2 47 40-22 31-49-7-37 14 20 46 40 24-48 8-37-22-38-43-49 13-22 46-44-4 12-40-49 15-24 34-45-8z',
    'M173 260l68-38 26-29 18 23 59-6 37 24 56 6 28 23-54 0-42 19-42-25-64 7-29 20z',
    'M152 303l66-32 32 10m10-42 40 23-21 20 32 12m43-64 11 16 34 7 25 18m-181 47-24 34m132-46 25 38-15 11m44-83 39-2'],
  keeper: ['#a59578','#2d3330',
    'M171 377l29-75 0-58 20-43 20-24-14-18 14-47 22-25 36 12 22 37-11 36 14 21 31 17 15 53-20 84 32 39-52-14-25 14-30-24-17 20-21-14-32 9z',
    'M241 115l21-22 29 10 22 33-12 20-17 8-22-16-20 3zM216 227l35-41 39 1 26 42-18 40 12 87-36-23-28 18 5-102z',
    'M233 146l33-20 40 19m-39 21 16 10 16-10m-76 47 35 27 40-22m-80 62 22-24-9 56m59-55 29 63M332 263l56-19 44 6 13 16-10 18-39 12-45-12z'],
  oath: ['#77928b','#242e31',
    'M164 370l38-81-3-71 29-47 24-17 4-56 26-14 24 13 13 53 37 17 35 38-28 69 7 56 32 50-52-12-30-17-20 31-43-15-24 9-19-12z',
    'M221 200l31-31 14-50 27-13 21 56 40 29-40 38-40 15-35-16z',
    'M254 150l22-11 37 7m-30 15 17 4m-65 31 38 21 54-21m-29 37-13 34 20 17-31 34m86-100 66-81 10 31 30-6-76 106'],
};

function texture(scene, name, painter) {
  const key = `guardian-ink-${name}`;
  if (scene.textures.exists(key)) return key;
  const sheet = scene.textures.createCanvas(key, 560, 400);
  const ctx = sheet.context;
  ctx.lineJoin = ctx.lineCap = 'round';
  const draw = (shape, colors, outline = '#13191b', width = 3) => {
    const path = new Path2D(shape);
    if (colors) {
      const wash = ctx.createLinearGradient(180, 66, 382, 380);
      wash.addColorStop(0, colors[0]);
      wash.addColorStop(1, colors[1]);
      ctx.fillStyle = wash;
      ctx.fill(path);
    }
    ctx.strokeStyle = outline;
    ctx.lineWidth = width;
    ctx.stroke(path);
  };
  painter(draw);
  sheet.refresh();
  return key;
}

export function installGuardianArt(scene, boss) {
  const design = REGULAR_ART[boss.spec.art];
  if (!design) return;
  const [light, dark, form, plate, mark] = design;
  const key = texture(scene, boss.spec.art, draw => {
    draw(form, [light, dark]);
    draw(plate, [light, dark], '#3b3c34', 2);
    draw(mark, null, light, 2.6);
  });
  const body = scene.add.image(0, 0, key).setOrigin(.51, .962).setDepth(8.2);
  for (const part of Object.values(boss.actor.parts)) part.setVisible(false);
  boss.actor.draw = function (pose) {
    const { x, y, facing, entrance, wind, strike, dead, phase } = pose;
    const alpha = (1 - dead * .94) * Math.min(1, .25 + entrance);
    const descent = (1 - entrance) * 40 + dead * 32;
    const bank = (wind * -.06 + strike * .07 + dead * .18) * facing;
    const tint = (pose.flinch ?? 0) > .3 ? 0xffe3bb : phase === 2 ? 0xf7dfc0 : 0xffffff;
    body.setPosition(x + strike * facing * 8, y - descent).setScale(.59 * facing, .59)
      .setRotation(bank).setAlpha(alpha).setTint(tint);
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
