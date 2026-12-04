// Aetherbound campaign script. Trial indexes are zero-based.
// Every shot has a distinct composition and concurrent captions.
export const CHRONICLE=[
 {id:'shore',trial:0,chapter:'I · The Lower Reservoir',title:'No Water at Dawn',shots:[
  {art:'reservoir',focus:'wide',who:'Scene',line:'Before dawn, the city’s public fountains cough once and go quiet. Beneath them, two wardens wake at opposite ends of the same channel.'},
  {art:'reservoir',focus:'right',who:'Tide',line:'The lower ward draws from this cistern. There should be enough for the whole street. There isn’t enough to fill a cup.'},
  {art:'reservoir',focus:'left',who:'Ember',line:'Then we open the upper sluice. You take the water channel. I’ll take the heat. Neither gate turns for one of us alone.'},
 ]},
 {id:'bell',trial:10,chapter:'II · Banners at the Sluice',title:'Three Bells',shots:[
  {art:'bell',focus:'wide',who:'Scene',line:'On the sluice tower, three empty hooks hang beneath three ropes. The keeper’s chart has been torn straight down the middle.'},
  {art:'bell',focus:'left',who:'Ember',line:'My side says three bells means the north gate has fallen. I heard three when Orven sealed the stairs.'},
  {art:'bell',focus:'right',who:'Tide',line:'Mine says it means the water is rising. Someone sent the right warning. We just heard the war we were expecting.'},
 ]},
 {id:'crossing',trial:20,chapter:'III · The Divided City',title:'The Ferry List',shots:[
  {art:'ferry',focus:'wide',who:'Scene',line:'At the landing, the ferryman’s list is pinned beneath a stone. North and South are written in the same ink. The last six names are still waiting.'},
  {art:'ferry',focus:'right',who:'Tide',line:'My people are on this list. So are yours. The ferryman didn’t ask which bank they came from.'},
  {art:'ferry',focus:'left',who:'Ember',line:'We could go back and tell the captains what happened. Or we can get whoever’s left across before the next bell. We don’t have time for both.'},
 ]},
 {id:'foundry',trial:30,chapter:'IV · The Burning Foundry',title:'A City on Credit',shots:[
  {art:'foundry',focus:'wide',who:'Scene',line:'Above the landing, the missing water runs hot through copper pipes. The siege forge takes the whole channel. Nothing comes back.'},
  {art:'foundry',focus:'left',who:'Ember',line:'That’s my seal. I signed the diversion when they said it would buy us one night. They told me the reserve was full.'},
  {art:'foundry',focus:'right',who:'Tide',line:'You can tell me the rest when there’s water again. Right now I need you to help me close the forge.'},
 ]},
 {id:'ledger',trial:40,chapter:'V · The Fallen Crown',title:'The First Page',shots:[
  {art:'archive',focus:'wide',who:'Scene',line:'Under an overturned throne sits a ledger older than the city. The first page records no king and no battle. It records a crack in the earth.'},
  {art:'archive',focus:'right',who:'Tide',line:'They didn’t build the regulator to divide fire from water. They built it to make the two currents meet under the city.'},
  {art:'archive',focus:'left',who:'Ember',line:'Every wall we fought over sat on top of that agreement. We’ve been breaking the only thing that was holding us up.'},
 ]},
 {id:'breach',trial:50,chapter:'VI · The Aether Breach',title:'Leave the Seals Open',shots:[
  {art:'breach',focus:'wide',who:'Scene',line:'The breach is older than the stone around it. Warm air comes out of one half; cold air comes out of the other. Neither touches the floor.'},
  {art:'breach',focus:'left',who:'Ember',line:'I can burn the western seal shut. But the pressure would go straight through the lower ward.'},
  {art:'breach',focus:'right',who:'Tide',line:'Don’t shut it. Open your side when I open mine. The first wardens let both currents through because the city had nowhere else to put them.'},
 ]},
 {id:'unbound',trial:59,chapter:'VI · The Aether Breach',title:'What the Crown Could Not Command',shots:[
  {art:'aethr',focus:'wide',who:'Scene',line:'At the heart of the regulator, a broken crown hangs above the oldest seam. What rises beneath it was never a king.'},
  {art:'aethr',focus:'center',who:'Aethr',line:'I was here before the first doorway. Your Crown put a seal over the wound, then taught you to mistake the seal for a throne.'},
  {art:'aethr',focus:'left',who:'Ember',line:'We’re not here for the throne.'},
  {art:'aethr',focus:'right',who:'Tide',line:'Hold your channel. When it breaks, count to three. We open together.'},
 ]},
 {id:'dawn',trial:null,chapter:'Epilogue · After the Breach',title:'The Fourth Bell',shots:[
  {art:'dawn',focus:'wide',who:'Scene',line:'At dawn the lower fountain runs clear. A potter holds a cracked jug beneath it, then quietly puts the jug aside and fills her neighbour’s instead.'},
  {art:'dawn',focus:'left',who:'Ember',line:'I thought we’d hear three bells when it was over.'},
  {art:'dawn',focus:'right',who:'Tide',line:'We did. The fourth was the ferry. It’s running to both banks again.'},
 ]},
];
export const chapterAt=index=>CHRONICLE.find(scene=>scene.trial===(index===59?59:Math.floor(index/10)*10));
