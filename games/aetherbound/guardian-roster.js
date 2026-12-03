function move(id, name, motion, tell, active, recovery, effects, relocate) {
  return { id, name, phase: 1, range: 'any', recovery, steps: [{ motion, tell, active, effects, relocate }] };
}

export const regularGuardians = [
  {
    room: 22, kind: 'sluice', art: 'standard', tier: 'regular', anchor: 820, hp: 15, color: 0xc5a67a,
    name: 'The Standard-Bearer', epithet: 'Custodian of the common road', entrance: 'Two armies claim this street. Only one banner remains.',
    moves: [
      move('standard-cut', 'Rend the banner', 'hook', 1200, 430, 1750, [{kind:'slash',width:170,height:105}]),
      move('standard-march', 'Last march', 'stomp', 1350, 690, 1750, [{kind:'wave',at:'both',speed:275}]),
      { ...move("standard-charge", "The banner goes first", "hook", 1250, 570, 1820, [{"kind":"rush","speed":350,"width":111,"height":108},{"kind":"wave","at":"both","delay":380,"speed":310}]), phase: 2 },
    ],
  },
  {
    room: 33, kind: 'kiln', art: 'slag', tier: 'regular', anchor: 705, hp: 17, color: 0xd99762,
    name: 'The Slag Hound', epithet: 'The furnace’s stray', entrance: 'Something came out of the mold before the iron set.',
    moves: [
      move('hound-pounce', 'The mold breaks', 'stomp', 1250, 570, 1800, [{kind:'rush',speed:390,width:111,height:92}]),
      move('hound-cinders', 'Cinder breath', 'vent', 1350, 850, 1800, [{kind:'pillar',at:'players',width:72,height:270}]),
      { ...move("hound-double-pounce", "A furnace with teeth", "stomp", 1220, 615, 1740, [{"kind":"rush","speed":463,"width":110,"height":95},{"kind":"pool","at":"target","delay":435,"width":118,"duration":440}]), phase: 2 },
    ],
  },
  {
    room: 43, kind: 'bell', art: 'keeper', tier: 'regular', anchor: 1015, hp: 18, color: 0xcbc0a2,
    name: 'The Ash Keeper', epithet: 'Watcher at the last hearth', entrance: 'She has kept this fire since the palace shut its gates.',
    moves: [
      move('keeper-embers', 'Bank the embers', 'prayer', 1300, 900, 1800, [{kind:'pool',at:'players',width:90,duration:490}]),
      move('keeper-raze', 'The scattered hearth', 'toll', 1350, 750, 1750, [{kind:'wave',at:'both',speed:270}]),
      { ...move("keeper-bank-fire", "The last hearth burns", "prayer", 1450, 1250, 1840, [{"kind":"pool","at":"players","width":106,"duration":490},{"kind":"pillar","at":"spread","count":4,"width":77,"height":260,"delay":350,"interval":190,"duration":350}]), phase: 2 },
    ],
  },
  {
    room: 53, kind: 'crown', art: 'oath', tier: 'regular', anchor: 805, hp: 20, color: 0x9cc8bd,
    name: 'The Forsworn', epithet: 'Bearer of the severed oath', entrance: 'The crown broke its promise before he broke his sword.',
    moves: [
      move('oath-fragments', 'Broken oath', 'swords', 1450, 870, 1800, [{kind:'sword',at:'players',width:58,duration:450}]),
      move('oath-crosscut', 'The severed blade', 'cleave', 1220, 440, 1750, [{kind:'slash',at:'both',width:177,height:108}]),
      { ...move("oath-last-feint", "The oath comes due", "cleave", 1430, 850, 1850, [{"kind":"slash","at":"both","width":194,"height":106},{"kind":"sword","at":"players","delay":460,"width":64,"duration":390}]), phase: 2 },
    ],
  },
];

export const aethrMoves = [
  move('aethr-rift-weave', 'Where the world splits', 'rift', 1400, 1180, 1720, [
    {kind:'pillar',at:'players',width:88,duration:420},
    {kind:'pillar',at:'spread',count:4,width:74,delay:300,interval:140,duration:360},
  ]),
  move('aethr-starfall', 'The drowned constellation', 'stars', 1450, 1240, 1630, [
    {kind:'bolt',at:'players',count:3,interval:320,speed:285},
    {kind:'pool',at:'players',width:105,delay:770,duration:400},
  ]),
  { ...move('aethr-ashen-horizon', 'The ash horizon', 'wings', 1460, 950, 1700, [
    {kind:'beam',at:'both',width:420,height:34,duration:520},
    {kind:'wave',at:'both',delay:640,speed:330},
  ], 'opposite'), phase: 2 },
  { ...move('aethr-unwritten', 'The unwritten sky', 'unmaking', 1700, 1410, 1850, [
    {kind:'pillar',at:'gaps',count:5,width:91,interval:170,duration:410},
    {kind:'bolt',at:'players',count:2,delay:800,interval:300,speed:310},
  ]), phase: 3 },
];
