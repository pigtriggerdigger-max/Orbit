export const ROADS=[
 {id:'reed',name:'Reedwater',edge:5900,end:7930,arrival:6060,site:6320,warden:'Keeper of the ferries',
  line:'The reed bells used to count boats. Now they count the things that walk out of the water.',
  ground:0x404f48, sky:0x455d57, wall:0x526451, trim:0xa9a17b,
  boss:{name:'The Reed Cantor',hp:7,style:'roots',base:7235,arena:[6800,7700],color:0xabc6a4,
   ink:'M50 110 61 81 53 57 64 33 62 21 75 30 85 11 88 33 102 27 98 44 111 61 101 83 120 111 96 105 85 115 74 103Z M73 49l12-13 15 14-13 12M69 73l15-7 16 6m-42-9-24 13-9 30m79-45 23-15 1-34m-28 56 15-5 11-16',
   note:'The Cantor marks where you stand, then sends pairs of roots through the ground. Leave the marked ground and strike while its reeds go still.'}},
 {id:'cinder',name:'Cindergate',edge:8050,end:10560,arrival:8200,site:8490,warden:'The kiln mason',
  line:'The road is open. The foundry yard is another matter: the gate ram still thinks the city is under siege.',
  ground:0x655144, sky:0x65554b, wall:0x78604a, trim:0xc1a176,
  boss:{name:'The Brass Ram',hp:9,style:'charge',base:9560,arena:[9070,10050],color:0xe0ac76,
   ink:'M18 97l12-30 21-7 14-16 23 1 13 10 22-2 23 12 12 21-10 12-21-6-13 15-11-9-18 3-12-13-13 17-13-3 9-15-17 2-12 12z M115 61q22-23 42-10 5 15-14 22m-113 1 30-9 24-14 15 12m-27 14 18-4 10 10m23-9 13 4',
   note:'A bright line marks its charge lane. Jump or dodge through the rush, then close on the exposed plates.'}},
];
export const roadFor=id=>ROADS.find(t=>t.id===id);
