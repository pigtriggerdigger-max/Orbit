// Boss choreography for the restored Aetherbound runtime.
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const smooth = t => t * t * (3 - 2 * t);
const bound = x => clamp(x, 215, 1225);

const floorPaths = {
  // Short, readable steps for the tutorial, instead of a chase.
  9: { kind: 'chain-step', near: 137, stride: 116, slots: [790, 1000] },
  19: { kind: 'swing', slots: [755, 1040, 900] },
  22: { kind: 'march', near: 147, stride: 220, slots: [645, 990] },
  29: { kind: 'skiff', slots: [565, 905, 1130] },
  33: { kind: 'hound', near: 168, stride: 185, slots: [552, 834] },
  39: { kind: 'pistons', slots: [722, 1077] },
  43: { kind: 'retreat', near: 238, stride: 193, slots: [845, 1145] },
  49: { kind: 'regent', near: 167, slots: [690, 1030] },
  53: { kind: 'feint', near: 138, stride: 218, slots: [638, 983] },
  59: { kind: 'wings', slots: [580, 945, 1105] },
};

export function guardianTravel(fight, step, target) {
  const path = floorPaths[fight.spec.room];
  const from = fight.x;
  if (!path) return { from, to: from, kind: 'still' };

  const { id } = fight.move;
  const side = Math.sign(target.x - from) || fight.facing || -1;
  const beat = fight.cycle - 1 + fight.stepIndex;
  const slot = path.slots[beat % path.slots.length];
  const otherSlot = path.slots.find(x => Math.abs(x - from) >= 95) ?? slot;
  const targetEdge = distance => target.x - side * distance;
  const stride = aim => from + clamp(aim - from, -path.stride, path.stride);
  let desired;
  switch (path.kind) {
    case 'chain-step':
      desired = id === 'chain-cast' ? stride(targetEdge(190))
        : id === 'keeper-combo' ? stride(targetEdge(path.near)) : slot;
      break;
    case 'swing':
      desired = id === 'three-tolls' ? (fight.stepIndex % 2 ? 1040 : 755) : slot;
      break;
    case 'march':
      desired = id === 'standard-cut' ? stride(targetEdge(path.near)) : slot;
      break;
    case 'skiff':
      desired = step.relocate === 'flank' ? target.x + side * 165 : slot;
      break;
    case 'hound':
      desired = id === 'hound-pounce' || id === 'hound-double-pounce'
        ? stride(targetEdge(path.near)) : stride(from - side * 165);
      break;
    case 'pistons':
      desired = id === 'piston-hammer' && fight.stepIndex === 0
        ? (target.x < 900 ? 722 : 1077) : slot;
      break;
    case 'retreat':
      desired = id === 'keeper-embers' || id === 'keeper-bank-fire'
        ? stride(targetEdge(path.near)) : slot;
      break;
    case 'regent':
      desired = step.relocate === 'flank' ? target.x + side * path.near
        : id === 'royal-measure' ? targetEdge(142) : slot;
      break;
    case 'feint':
      desired = id === 'oath-crosscut' || id === 'oath-last-feint'
        ? stride(targetEdge(path.near)) : stride(from - side * 172);
      break;
    case 'wings':
      desired = id === 'aethr-wing-sweep-p' + fight.phase
        ? target.x + side * 157 : slot;
      break;
  }
  let to = bound(desired);
  // If already on the chosen mark, still change lanes. Leave tightly
  // targeted multi-hit combinations room for a small follow-up step.
  if (Math.abs(to - from) < 55) {
    const pocket = bound(from + (beat % 2 ? 1 : -1) * 82);
    to = ['chain-step','march','hound','retreat','feint'].includes(path.kind)
      && Math.abs(pocket - from) >= 55 ? pocket : otherSlot;
  }
  return {from, to, kind:path.kind};
}

export function guardianTravelFrame(travel, progress) {
  let t;
  switch (travel.kind) {
    case 'chain-step': t = smooth(clamp((progress - .18) / .61, 0, 1)); break;
    case 'swing': t = .5 - .5 * Math.cos(Math.PI * clamp(progress / .92, 0, 1)); break;
    case 'march': {
      const beat = clamp(progress / .9, 0, 1) * 3;
      t = (Math.floor(beat) + smooth(beat % 1)) / 3;
      break;
    }
    case 'skiff': t = smooth(clamp((progress - .04) / .76, 0, 1)); break;
    case 'hound': t = smooth(clamp((progress - .30) / .59, 0, 1)); break;
    case 'pistons': {
      const p = clamp(progress / .91, 0, 1);
      t = (p * 3 + Math.sin(p * 6 * Math.PI) * .13) / 3;
      break;
    }
    case 'retreat': t = smooth(clamp(progress / .62, 0, 1)); break;
    case 'regent': t = smooth(clamp((progress - .55) / .26, 0, 1)); break;
    case 'feint': {
      const p = clamp((progress - .13) / .72, 0, 1);
      t = smooth(p) - Math.sin(Math.PI * p) * .25;
      break;
    }
    case 'wings': t = smooth(clamp((progress - .08) / .83, 0, 1)); break;
    default: t = 0;
  }
  return bound(travel.from + (travel.to - travel.from) * t);
}

export function drawGuardianTravel(ink, fight, floor) {
  const {from, to, kind} = fight.travel ?? {};
  if (kind === 'still' || !Number.isFinite(to) || Math.abs(to - from) < 40) return;
  const color = fight.spec.color;
  const direction = Math.sign(to - from);
  const fade = .2 + .3 * fight.progress;
  const laneY = floor - 9;
  ink.lineStyle(1.5, color, fade).lineBetween(from, laneY, to, laneY);
  ink.lineStyle(2, color, fade + .17).strokeEllipse(to, laneY, 76, 14);
  for (const a of [.43, .69]) {
    const x = from + (to - from) * a;
    ink.beginPath().moveTo(x - direction * 6, laneY - 5).lineTo(x, laneY)
      .lineTo(x - direction * 6, laneY + 5).strokePath();
  }
}
