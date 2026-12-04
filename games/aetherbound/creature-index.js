import {fieldPortrait} from './field-creatures.js';
import { foundryPortrait } from './boss-foundry.js';
import { portrait } from './frontier-ink.js';
import { FRONTIER_CREATURES } from "./frontier-creatures.js";
import { ROADS, roadFor } from "./road-roster.js";
import { enemyKind } from './enemy-art.js';
import { guardianPortrait } from './guardian-forge.js';

const KEY='aetherbound-creature-index-v1';
const lesser={
 'sentinel':['Stone Sentinel','A patient blade patrols the high ledges. Bait its swing before you cross.','Melee'],
 'silt-crawler':['Silt Crawler','Watch the shell dip. It springs forward, then drags itself back through the silt.','Lunge'],
 'chain-keeper':['Chain Keeper','The raised chain gives it away. Let the hook pass before closing in.','Hook swing'],
 'drowned-lamplighter':['Drowned Lamplighter','Cold light gathers in its lantern before it throws a shot down the passage.','Water bolt'],
 'iron-sentinel':['Iron Sentinel','Heavy armour and a longer windup. Step out of reach and return after the swing.','Heavy melee'],
 'ash-sentry':['Ash Sentry','A blade keeper of the upper aqueduct. Its strike is easiest to punish from the flank.','Melee'],
};
const guardians={
 9:['Chain hammer','Short chained advances, hammer strikes, and a wave along the floor.','M44 96 53 69 47 47 59 28 70 20 83 29 95 54 87 70 97 95Z M59 49l21-9-8-10M79 46l40-27 10 12-26 22-24 5M45 51 24 63l-8 19'],
 19:['Pendulum & tolls','Swings between marks; the bell waves change lanes between tolls.','M35 88 47 71 52 43l8-14h24l9 14 5 28 13 17-21 7H54Z M64 33l12-15 9 10M55 75h45M65 95q8 12 16 0 M61 42l-7 27m29-26 9 28'],
 22:['Banner charge','Marches in three beats. At half health the banner leads a rush and a delayed wave.'],
 29:['Undertow','Glides across the arena and calls drowned passengers into the crossing.','M40 94l13-25L50 50l7-20 12-15 19 14 8 21-10 21 14 23Z M55 48l30-10-14-16M84 64l22-20 18-26 8 4-16 32-23 22M22 94q48 19 105-4'],
 33:['Furnace pounce','A low crouch comes before a real lunge. Later pounces leave a burning mark.'],
 39:['Pressure vent','Shifts on heavy pistons, then releases floor shockwaves and long beams.','M30 92l9-29-4-20 13-15 17 5h18l16-5 13 15-5 20 8 29ZM56 58h34v27H56ZM63 65l8 12 11-12M52 30V19h15v14m15 0V19h14v12M26 57l23 2m49 0 24-2'],
 43:['Banked embers','Retreats while setting the floor alight. Later, embers rise as a spread of pillars.'],
 49:['Regent crosscut','A delayed sidestep turns into a sudden crosscut. Look above for hanging swords.','M45 94l14-26-6-18 8-12 5-19 9 11 12-12 1 23 12 9-10 20 17 24ZM62 45l23-5m-16 16 14-4M95 80l25-24 11-31-24 21-16 30M53 54 28 27l10 30 10 9'],
 53:['Feint & falling blades','Draws back before the cut; the late strike is followed by blades from above.'],
 59:['Rifts & wing sweeps','Sweeps between lanes, then layers rifts, wing strikes, and stars across three phases.','M70 80 49 64 23 59 9 34 33 42 19 16 52 36 59 48 67 22 76 11 82 34 95 16 96 42 116 29 107 53 135 41 121 62 96 78 106 101 82 91 62 103Z M61 42l14-16 15 16-14 23z M66 44l10-7 9 7-9 6z M76 65v23m-9-19 18 3m-18 4 19 2'],
};
let records={};
try {const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.version===1&&s.records&&typeof s.records==='object')records=s.records;}catch{}
function remember(id,hp,room){
 if(!Number.isInteger(hp)||hp<1)return;
 const previous=records[id];
 if(previous&&previous.min<=hp&&previous.max>=hp)return;
 records[id]={min:previous?Math.min(previous.min,hp):hp,max:previous?Math.max(previous.max,hp):hp,room:previous?.room??room};
 try {localStorage.setItem(KEY,JSON.stringify({version:1,records}));}catch{}
}
export function discoverRoadCreature(id,hp){if(roadFor(id))remember("road-"+id,hp,0);}
export function discoverFrontierCreature(type,town){const c=FRONTIER_CREATURES[type];if(c&&typeof town==="string")remember("frontier-"+type,c.hp,town);}
export function creditKnownGuardians(wins,bossFor){
 for(const room of wins){const b=bossFor(room);if(guardians[room]&&b)remember('g'+room,b.hp,room);}
}
export function observeCreatures(scene){
 if(!scene.playing||scene.paused||scene.resetting||!scene.combat)return;
 const seen=scene.creatureSightings??(scene.creatureSightings=new WeakSet());
 const boss=scene.combat.boss;
 if(boss){if(!seen.has(boss)&&guardians[scene.index]){seen.add(boss);remember('g'+scene.index,boss.spec.hp,scene.index);}return;}
 for(const enemy of scene.combat.enemies){
  if(seen.has(enemy))continue;
  if(!scene.heroes.some(h=>!h.entered&&Math.abs(h.sprite.x-enemy.x)<230&&Math.abs(h.sprite.y-enemy.y)<125))continue;
  const kind=enemyKind(enemy,scene.index);
  if(lesser[kind]){seen.add(enemy);remember(kind,enemy.max,scene.index);}
 }
}
const keys=[...Object.keys(lesser),...Object.keys(guardians).map(i=>'g'+i),...ROADS.map(s=>'road-'+s.id),...Object.keys(FRONTIER_CREATURES).map(t=>'frontier-'+t)];
export const totalCreatures=keys.length;
function entry(id,bossFor){
 if(id.startsWith("frontier-")){const c=FRONTIER_CREATURES[id.slice(9)];return {name:c.name,note:c.note,attack:c.attack,phases:1,category:"Frontier patrol",site:records[id].room,svg:portrait(id.slice(9))};}
 if(id.startsWith("road-")){const t=roadFor(id.slice(5)),b=t.boss;return {name:b.name,note:b.note,attack:b.style==="charge"?"Brass charge":"Marked roots",phases:1,category:"Roadside miniboss",site:t.name,svg:portrait(t.id)};}
 if(lesser[id]){
  const [name,note,attack]=lesser[id],svg=fieldPortrait(id);
  return {name,note,attack,phases:1,svg,category:'Aqueduct creature'};
 }
 const room=Number(id.slice(1)),boss=bossFor(room),[attack,note,ink]=guardians[room];
 const svg=foundryPortrait(boss?.tier==='regular'?boss.art:boss?.kind)||guardianPortrait(boss?.art)||'<svg viewBox="0 0 145 112" aria-hidden="true"><path class="creature-ink" d="'+ink+'"/></svg>';
 return {name:boss?.name??'Guardian',note,attack,phases:boss?.kind==='breach'?3:2,svg,category:boss?.tier==='regular'?'Guardian':'Legendary guardian'};
}
export function creatureCount(){return keys.filter(id=>records[id]).length;}
export function creatureIndex(bossFor,selected){
 const known=keys.filter(id=>records[id]);
 const active=known.includes(selected)?selected:known[0];
 const list=keys.map((id,i)=>records[id]?
  '<button type="button" data-creature="'+id+'" aria-pressed="'+String(active===id)+'"><small>'+String(i+1).padStart(2,'0')+'</small><span>'+entry(id,bossFor).name+'</span></button>':
  '<span class="unknown-creature"><small>'+String(i+1).padStart(2,'0')+'</small>Undiscovered</span>').join('');
 let page='<div class="unwritten"><span aria-hidden="true">&#10023;</span><h2>Blank pages</h2><p>Get close to an enemy or enter a guardian encounter. Its name and stats will appear here.</p></div>';
 if(active){
  const e=entry(active,bossFor),rec=records[active];
  const hp=rec.min===rec.max?rec.max:rec.min+'–'+rec.max;
  page='<figure class="creature-plate">'+e.svg+'<figcaption>'+e.category+'</figcaption></figure><h2>'+e.name+'</h2><dl class="creature-stats"><div><dt>Health</dt><dd>'+hp+' HP</dd></div><div><dt>Phases</dt><dd>'+e.phases+'</dd></div><div><dt>Attack</dt><dd>'+e.attack+'</dd></div><div><dt>First sighting</dt><dd>'+(e.site??('Trial '+(rec.room+1)))+'</dd></div></dl><p class="creature-note">'+e.note+'</p>';
 }
 return '<div class="field-index"><div class="field-directory" aria-label="Creature entries">'+list+'</div><div class="field-leaf" aria-live="polite">'+page+'</div></div>';
}
