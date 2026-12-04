import {ledger} from './capital-ledger.js';
const FLOOR = 700;

const WALKERS = [
  { from: 390, to: 760, speed: 35, color: 0x687566, trim: 0xa7885d, load: 'plank', phase: 0.2 },
  { from: 1135, to: 1785, speed: 48, color: 0x765d4e, trim: 0xb58c59, load: 'basket', phase: 0.6 },
  { from: 2375, to: 3220, speed: 54, color: 0x4c6667, trim: 0xb18c5b, load: 'bundle', phase: 0.1 },
  { from: 3460, to: 4320, speed: 41, color: 0x665f4d, trim: 0xa99c77, load: 'stone', phase: 0.45 },
  { from: 4820, to: 5535, speed: 31, color: 0x62586a, trim: 0xb99872, load: 'cloth', phase: 0.8 },
];

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

function routeAt(walker, elapsed) {
  const travel = (walker.to - walker.from) / walker.speed * 1000;
  const wait = 1250;
  const phase = (elapsed + walker.phase * 17000) % (travel * 2 + wait * 2);
  if (phase < travel) return { x: walker.from + (walker.to - walker.from) * phase / travel, dir: 1, walking: true };
  if (phase < travel + wait) return { x: walker.to, dir: 1, walking: false };
  if (phase < travel * 2 + wait) return { x: walker.to - (walker.to - walker.from) * (phase - travel - wait) / travel, dir: -1, walking: true };
  return { x: walker.from, dir: -1, walking: false };
}

function line(g, x1, y1, x2, y2, color, width = 2, alpha = 1) {
  g.lineStyle(width, color, alpha).lineBetween(x1, y1, x2, y2);
}

function drawPerson(g, actor, t, moving, direction, pose = 'carry') {
  const x = actor.x;
  const step = moving ? Math.sin(t * .012 + actor.phase * 7) : 0;
  const bob = moving ? Math.abs(step) * 2 : Math.sin(t * .0012 + actor.phase) * .7;
  const foot = actor.y + bob;
  const head = foot - (actor.vendor ? 59 : 52);
  const s = direction || 1;

  // Shadow and sturdy, layered clothes keep the small figures readable at map zoom.
  g.fillStyle(0x17201f, .28).fillEllipse(x, actor.y + 2, actor.vendor ? 30 : 22, 5);
  g.fillStyle(actor.coat, 1).fillRoundedRect(x - 9, head + 21, 18, actor.vendor ? 27 : 24, 4);
  g.fillStyle(actor.trim, .94).fillRect(x - 8, head + 39, 16, 3);
  g.fillStyle(actor.apron ?? 0x443e36, .95).fillRoundedRect(x - 7, head + 44, 14, 9, 2);
  g.fillStyle(0x272b28, 1).fillEllipse(x, head + 10, 19, 21);
  g.fillStyle(actor.skin ?? 0xc4a27e, 1).fillCircle(x, head + 10, 7.3);
  g.fillStyle(actor.hair ?? 0x44372f, 1).fillEllipse(x - 1, head + 5, 15, 6);
  g.fillStyle(0xd7c6a8, .9).fillCircle(x + s * 2.3, head + 10, 1);

  const hipY = head + 45;
  const kneeSwing = moving ? step * 7 : 0;
  line(g, x - 4, hipY, x - 5 + kneeSwing, foot - 5, 0x373734, 4.2);
  line(g, x + 4, hipY, x + 5 - kneeSwing, foot - 5, 0x373734, 4.2);
  g.fillStyle(0x252a28, 1).fillRoundedRect(x - 9 + kneeSwing, foot - 7, 8, 4, 2);
  g.fillStyle(0x252a28, 1).fillRoundedRect(x + 1 - kneeSwing, foot - 7, 8, 4, 2);

  const shoulderY = head + 27;
  const reach = actor.vendor && pose === 'rope' ? Math.sin(clamp((t - 300) / 1500, 0, 1) * Math.PI) * 17 : 0;
  const handY = actor.vendor
    ? (pose === 'rope' ? shoulderY - reach : shoulderY + 17 + Math.sin(t * .002 + actor.phase) * 2)
    : shoulderY + 17 + (moving ? Math.abs(step) * 2 : 0);
  line(g, x - 7, shoulderY, x - 12 - (moving ? step * 2 : 0), handY, actor.coat, 5);
  line(g, x + 7, shoulderY, x + 12 + (moving ? step * 2 : 0), handY, actor.coat, 5);
  g.fillStyle(actor.skin ?? 0xc4a27e, 1).fillCircle(x - 12 - (moving ? step * 2 : 0), handY, 3.2);
  g.fillStyle(actor.skin ?? 0xc4a27e, 1).fillCircle(x + 12 + (moving ? step * 2 : 0), handY, 3.2);

  if (pose === 'carry' && actor.load) {
    const lx = x - s * 18;
    const ly = head + 31 + (moving ? Math.abs(step) : 0);
    if (actor.load === 'basket') {
      g.fillStyle(0x9a7047, 1).fillRoundedRect(lx - 7, ly - 2, 15, 12, 3);
      line(g, lx - 5, ly, lx + 5, ly, 0xd1ae74, 1.3);
      line(g, lx - 4, ly - 4, lx + 4, ly - 4, 0x96734d, 1.3);
    } else if (actor.load === 'plank') {
      g.fillStyle(0x8b704d, 1).fillRoundedRect(lx - 20, ly - 11, 29, 8, 2);
      line(g, lx - 17, ly - 8, lx + 5, ly - 8, 0xc6a274, 1);
    } else if (actor.load === 'stone') {
      g.fillStyle(0x969183, 1).fillRoundedRect(lx - 9, ly - 10, 18, 14, 2);
      line(g, lx - 7, ly - 4, lx + 6, ly - 4, 0xc1b9a3, 1);
    } else if (actor.load === 'cloth') {
      g.fillStyle(0x9c775d, 1).fillRoundedRect(lx - 7, ly - 9, 15, 15, 4);
      line(g, lx - 5, ly - 5, lx + 5, ly - 5, 0xd0ae81, 1.4);
    } else {
      g.fillStyle(0x8c7557, 1).fillRoundedRect(lx - 8, ly - 7, 17, 12, 3);
      g.fillStyle(0xb29d76, .9).fillCircle(lx, ly - 8, 3);
    }
  }
}

function flag(g, x, y, phase, time, motion, color, length = 58) {
  line(g, x, y, x, y + 105, 0x353a34, 4.5, .95);
  g.fillStyle(0x9a815d, 1).fillCircle(x, y, 4);
  const wave = motion ? Math.sin(time * .0022 + phase) : 0;
  const prev = [];
  for (let i = 0; i <= 4; i++) {
    const q = i / 4;
    const dx = length * q;
    const flutter = wave * q * 5 + (motion ? Math.sin(time * .004 + phase + q * 5) * q * 2.5 : 0);
    prev.push({ x: x + dx, y: y + 9 + flutter });
  }
  for (let i = 0; i < 4; i++) {
    const a = prev[i], b = prev[i + 1];
    const lowA = { x: a.x, y: a.y + 37 }, lowB = { x: b.x, y: b.y + 37 };
    g.fillStyle(i % 2 ? color : 0x493e35, .96).fillPoints([a, b, lowB, lowA], true);
  }
  line(g, x + 10, y + 24, x + length - 5, y + 28 + wave * 3, 0xd0b787, 1, .68);
}

function lantern(g, x, y, phase, time, motion) {
  const swing = motion ? Math.sin(time * .0017 + phase) * 3 : 0;
  line(g, x, y - 27, x + swing, y, 0x403e35, 1.3, .8);
  g.fillStyle(0x544a3a, .92).fillRoundedRect(x + swing - 7, y, 14, 21, 4);
  g.fillStyle(0xb8894f, .95).fillRoundedRect(x + swing - 4, y + 4, 8, 12, 2);
  g.fillStyle(0xe2b76e, motion ? .14 + (Math.sin(time * .006 + phase) + 1) * .07 : .23)
    .fillCircle(x + swing, y + 10, 20);
  g.fillStyle(0xf0cb83, .9).fillCircle(x + swing, y + 10, 2.5);
}

function drawBoat(g, x, y, phase, time, motion, facing) {
  const bob = motion ? Math.sin(time * .0023 + phase) * 2.1 : 0;
  y += bob;
  g.fillStyle(0x252e2d, .38).fillEllipse(x, y + 17, 95, 7);
  g.fillStyle(0x58483a, 1).fillTriangle(x - 43, y, x + 43, y, x + 29, y + 17)
    .fillTriangle(x - 43, y, x + 29, y + 17, x - 30, y + 17);
  line(g, x - 29, y + 3, x + 30, y + 3, 0xb09162, 1.8);
  line(g, x + facing * 5, y - 1, x + facing * 5, y - 40, 0x40392f, 2.2);
  g.fillStyle(0x8c8268, .95).fillTriangle(x + facing * 4, y - 36, x + facing * 4, y - 5, x - facing * 24, y - 8);
  g.fillStyle(0x4e625d, .96).fillRoundedRect(x - 18, y - 10, 14, 8, 3);
  g.fillStyle(0xa8875d, .9).fillRoundedRect(x + 6, y - 9, 12, 7, 2);
  line(g, x - 48, y + 22, x - 27, y + 22 + (motion ? Math.sin(time * .002+phase)*3 : 0), 0xa2b6aa, 1.4, .62);
}

export function addCityLife(scene) {
  const people = WALKERS.map((walker, i) => ({
    ...walker,
    phase: walker.phase + i * .19,
    y: 684,
    coat: walker.color,
    trim: walker.trim,
    apron: [0x594c3e,0x53423a,0x394d4e,0x49473e,0x51445b][i],
    skin: [0xc3a37c,0xb58e71,0xc7a783,0xa98a6b,0xc9a989][i],
    graphics: scene.add.graphics().setDepth(6 + i * .001),
  }));
  const vendor = {
    x: 1525, y: 582, vendor: true, coat: 0x796044, trim: 0xd1ae73, apron: 0x4c4740,
    skin: 0xc5a17a, hair: 0x38342e, phase: .43, load: null,
    graphics: scene.add.graphics().setDepth(6.1),
  };
  const wind = scene.add.graphics().setDepth(1.4);
  const water = scene.add.graphics().setDepth(2.2);
  const boats = scene.add.graphics().setDepth(2.4);
  const stall = scene.add.graphics().setDepth(5.7);
  const counter = scene.add.graphics().setDepth(7);
  const repair = scene.add.graphics().setDepth(3.2);
  const builders = [
    { x: 4100, y: 666, coat: 0x59624d, trim: 0xb09a70, apron: 0x49483d, skin: 0xb99470, phase: .4 },
    { x: 4240, y: 666, coat: 0x62584a, trim: 0xb18d62, apron: 0x49443b, skin: 0xc1a17c, phase: 1.8 },
  ];
  let elapsed = 0, redraw = 0;
  let marketStarted = null;
  const ferryWalk={x:2490,dir:1,rest:0};
  const crossingLit=()=>[0,1,2].every(i=>ledger.lanterns.includes(i));
  // Residents stayed on the near bank before the crossing was relit.
  // Expand the walk without teleporting the pedestrian in progress.
  const patrol=(dt,lit)=>{
    const to=lit?3220:2592,from=2375;
    if(!motion)return {x:lit?2960:2490,dir:1,walking:false};
    if(ferryWalk.rest>0)ferryWalk.rest=Math.max(0,ferryWalk.rest-dt);
    else{
      ferryWalk.x+=ferryWalk.dir*WALKERS[2].speed*dt/1000;
      if(ferryWalk.x>=to||ferryWalk.x<=from){
        ferryWalk.x=clamp(ferryWalk.x,from,to);
        ferryWalk.dir*=-1;ferryWalk.rest=850;
      }
    }
    return {...ferryWalk,walking:!ferryWalk.rest};
  };

  let motion = scene.motion;

  // Market counter is above the street layer, so the seller can work behind it.
  counter.fillStyle(0x554433, 1).fillRect(1380, 582, 280, 13);
  counter.fillStyle(0x95754b, 1).fillRect(1380, 581, 280, 3);
  counter.lineStyle(1.5, 0xc0a476, .65).lineBetween(1385, 587, 1655, 587);
  counter.fillStyle(0x252c29, .55).fillRect(1386, 595, 268, 6);

  const draw = (dt, players = []) => {
    motion = scene.motion;
    if (motion) elapsed += dt;
    redraw+=dt;const c=scene.cameras.main,x=c.scrollX+c.width/2,half=c.width/(2*c.zoom)+155;const near=(l,r)=>r>=x-half&&l<=x+half;
    const time = motion ? elapsed : 0, lit=crossingLit(), ferry=patrol(dt,lit);
    if (marketStarted === null && players.some(x => Math.abs(x - 1520) < 500)) marketStarted = elapsed;
    if(dt&&redraw<50)return;redraw=0;
    repair.clear();repair.setVisible(near(4030,4400));
    if(repair.visible){
    // A low scaffold sits behind the walking lane; workers dress the stone here.
    repair.fillStyle(0x493f34, .36).fillEllipse(4295, 671, 150, 9);
    repair.fillStyle(0x554838, 1).fillRect(4075, 663, 280, 7);
    repair.fillStyle(0x9c825e, .85).fillRect(4078, 663, 275, 2);
    line(repair, 4100, 670, 4100, 684, 0x554939, 2.2, .9);
    line(repair, 4329, 670, 4329, 684, 0x554939, 2.2, .9);
    repair.fillStyle(0x8a806d, 1).fillRoundedRect(4260, 640, 33, 21, 3);
    repair.fillStyle(0x6d756c, 1).fillRoundedRect(4267, 621, 27, 19, 3);
    repair.fillStyle(0x9c9078, 1).fillRoundedRect(4274, 603, 21, 17, 3);
    repair.fillStyle(0x8f704a, 1).fillRoundedRect(4317, 648, 33, 14, 3);
    line(repair, 4322, 648, 4322, 639, 0x6d604b, 1.7);
    line(repair, 4345, 648, 4345, 639, 0x6d604b, 1.7);
    if(ledger.delivery===2){
      // The stored delivery becomes a standing community table on revisits.
      repair.fillStyle(0x49392c).fillRoundedRect(4123,632,131,13,3).fillRect(4130,644,8,41).fillRect(4235,644,8,41);
      repair.fillStyle(0xb59b71).fillRect(4125,631,126,3);
      for(const [x,y] of [[4143,627],[4155,624],[4172,627],[4203,623],[4216,626],[4232,626]]){
        repair.fillStyle(0xb47f4e).fillEllipse(x,y,19,10);
        line(repair,x-3,y-1,x+1,y-3,0xf2c98b,1.15,.85);
      }
      const guest={...builders[0],x:4141,y:684,load:null};
      drawPerson(repair,guest,time,false,1);
      drawPerson(repair,{...builders[1],x:4269,y:684,load:'basket'},time,false,-1);
    }else builders.forEach((builder, i) => {
      const actor = { ...builder, x: builder.x + (motion ? Math.sin(time * .0017 + builder.phase) * 1.2 : 0), load: null };
      drawPerson(repair, actor, time, false, i ? -1 : 1);
      const swing = motion ? Math.max(0, Math.sin(time * .00175 + builder.phase)) : 0;
      const shoulderY = actor.y - 24;
      const hammerX = actor.x + 12;
      const hammerY = shoulderY - 8 - swing * 17;
      line(repair, actor.x + (i ? -7 : 7), shoulderY, hammerX, hammerY, actor.coat, 4.2);
      line(repair, hammerX - 5, hammerY - 1, hammerX + 5, hammerY - 1, 0x4c4235, 3.4);
      if (motion && swing > .97) {
        repair.fillStyle(0xd2b87d, .8).fillCircle(4285 + i * 7, 601, 1.6);
      }
    });

    }
    // The stall opens when the wardens approach, so they see it happen in play.
    const open = marketStarted === null ? 0 : motion ? ease((elapsed - marketStarted) / 2700) : 1;
    const marketTime = marketStarted === null ? 0 : time - marketStarted;
    stall.clear();vendor.graphics.clear();const marketVisible=near(1210,1800);
    stall.setVisible(marketVisible);vendor.graphics.setVisible(marketVisible);counter.setVisible(marketVisible);
    if(marketVisible){
    stall.fillStyle(0x40382f, 1).fillRoundedRect(1402, 537, 244, 9, 4);
    stall.fillStyle(0xa67d53, .95).fillRoundedRect(1407, 538, 234, 5, 2);
    const drop = 35 * open;
    const clothColors = [0x765649,0x998363,0x755549,0x9b8260,0x665247,0x9c805b];
    const segW = 234 / clothColors.length;
    clothColors.forEach((color, i) => {
      const x = 1407 + i * segW;
      stall.fillStyle(color, .98).fillTriangle(x, 544, x + segW, 544, x + segW, 544 + drop);
      stall.fillStyle(color, .98).fillTriangle(x, 544, x + segW, 544 + drop, x, 544 + drop);
      if (open > .94) stall.fillStyle(i % 2 ? 0x382f28 : 0x514237, 1).fillEllipse(x + segW / 2, 544 + drop, segW + 1, 6);
    });
    stall.lineStyle(2.5, 0x493d31, 1).lineBetween(1405, 542 + drop, 1643, 542 + drop);
    const shutter = open * 94;
    const panels = [[1410 - shutter, 1410 - shutter + 114], [1524 + shutter, 1638 + shutter]];
    panels.forEach(([left, right], i) => {
      stall.fillStyle(i ? 0x69513a : 0x785b3c, .98).fillRect(left, 547, 114, 29);
      stall.fillStyle(0x3e352c, .92).fillRect(left, 548, 4, 27).fillRect(right - 4, 548, 4, 27);
      line(stall, left + 8, 554, right - 8, 554, 0xb08c5d, 1.1, .8);
      line(stall, left + 8, 562, right - 8, 562, 0x4e4030, 1, .7);
      line(stall, left + 8, 570, right - 8, 570, 0xb08c5d, 1, .75);
    });
    if (open > .7) {
      const reveal = clamp((open - .7) / .3, 0, 1);
      for (let i = 0; i < 4; i++) {
        const gx = 1430 + i * 57;
        const gy = 575 - (i % 2) * 2;
        stall.fillStyle([0x8d6840,0x687252,0xa18049,0x775d48][i], reveal)
          .fillEllipse(gx, gy, 14, 9 + (i % 2) * 3);
        stall.fillStyle(0xd5bc88, reveal * .78).fillCircle(gx - 3, gy - 2, 1.4);
      }
    }

    vendor.graphics.clear();
    vendor.x = 1520 + Math.sin(time * .0011) * 2;
    const pose = marketStarted !== null && open < .58 ? 'rope' : 'serve';
    drawPerson(vendor.graphics, vendor, marketStarted === null ? 0 : marketTime, false, 1, pose);
    if (marketStarted !== null && open < .58) {
      const ropeX = 1538 + Math.sin(marketTime*.003)*2;
      line(vendor.graphics, 1532, 546, ropeX, 526, 0xa98c61, 1.2, .85);
      vendor.graphics.fillStyle(0xb69a68, .9).fillCircle(ropeX, 526, 3);
    } else if (motion && Math.sin(time * .002) > .92) {
      line(vendor.graphics, 1530, 544, 1541, 526, 0xc8ad7c, 1.2, .8);
    }

    }
    for (let i = 0; i < people.length; i++) {
      const actor = people[i];
      const route = i===2?ferry:routeAt(actor,time);
      if(i===2&&(scene.cityNight??0)>.65){actor.load=null;actor.coat=0x536b75;}else{actor.load=WALKERS[i].load;actor.coat=actor.color;}
      actor.x = route.x;
      actor.graphics.setVisible(near(actor.x-40,actor.x+40));if(!actor.graphics.visible)continue;
      actor.graphics.clear();
      drawPerson(actor.graphics, actor, time, motion && route.walking, route.dir);
      if(i===2&&(scene.cityNight??0)>.65)lantern(actor.graphics,actor.x+16,647,0,time,motion);
    }

    wind.clear();
    if(near(430-80,430+80))flag(wind, 430, 349, .2, time, motion, 0x756048, 46);
    if(near(2774-80,2774+80))flag(wind, 2774, 397, 1.6, time, motion, 0x685345, 51);
    if(near(4192-80,4192+80))flag(wind, 4192, 353, 2.3, time, motion, 0x62705d, 49);
    if(near(5237-80,5237+80))flag(wind, 5237, 218, .8, time, motion, 0x8c7250, 56);
    if(near(1192-80,1192+80))lantern(wind, 1192, 488, .1, time, motion);
    if(near(1842-80,1842+80))lantern(wind, 1842, 501, 1.6, time, motion);
    if(near(2906-80,2906+80))lantern(wind, 2906, 455, 2.1, time, motion);
    if(near(4274-80,4274+80))lantern(wind, 4274, 478, .9, time, motion);
    if(near(5090-80,5090+80))lantern(wind, 5090, 343, 1.2, time, motion);

    water.clear();boats.clear();const canalVisible=near(2220,3380);water.setVisible(canalVisible);boats.setVisible(canalVisible);
    if(canalVisible){
    water.fillStyle(0x385455, .98).fillRect(2340, 751, 910, 105);
    water.fillStyle(0x526b66, .22).fillRect(2340, 754, 910, 8);
    for (let i = 0; i < 22; i++) {
      const x = 2352 + i * 42 + (motion ? (time * .032) % 42 : 0);
      const y = 769 + (i * 17 % 73) + (motion ? Math.sin(time * .002 + i) * 2 : 0);
      line(water, x, y, Math.min(x + 22 + i % 4 * 5, 3248), y - .5, i % 4 ? 0xb2c2a3 : 0xd1c39a, 1.3, .26 + (i % 3) * .08);
    }
    boats.clear();
    const drift = motion ? Math.sin(time * .0005) * 22 : 0;
    drawBoat(boats, 2510 + drift, 778, .2, time, motion, 1);
    const cargo=lit?(motion?2910+Math.sin(time*.00028)*177:3097):2940-drift*.7;
    drawBoat(boats,cargo,807,1.4,time,motion,-1);
    if((scene.cityNight??0)>.65){lantern(boats,2510+drift,744,0,time,motion);lantern(boats,cargo,773,1,time,motion);}
    }
  };

  draw(0);
  return {
    update: draw,
    destroy() {
      for (const g of [...people.map(p => p.graphics), vendor.graphics, wind, water, boats, stall, counter, repair]) g.destroy();
    },
  };
}
