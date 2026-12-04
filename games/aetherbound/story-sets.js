// Small, original theater backdrops. Inline vectors keep cutscenes offline and crisp.
const sets={
 reservoir:{sky:'#294850',far:'#223e43',wall:'#344d49',ink:'#142a2e',metal:'#9cb3a2',floor:'#263d39',water:'#6faca8',light:'#a4d2bb'},
 bell:{sky:'#535147',far:'#3b443e',wall:'#515447',ink:'#272e2b',metal:'#ba9b69',floor:'#3f443c',water:'#897f5d',light:'#d8b078'},
 ferry:{sky:'#55665c',far:'#3c5853',wall:'#52625a',ink:'#233b37',metal:'#a2b09b',floor:'#4a4a39',water:'#9cb2a1',light:'#d7ce9d'},
 foundry:{sky:'#614639',far:'#483c34',wall:'#4e4942',ink:'#2f2926',metal:'#b2875e',floor:'#3e3430',water:'#c2865c',light:'#f1b47c'},
 archive:{sky:'#555747',far:'#43483e',wall:'#535045',ink:'#292e2a',metal:'#b5a47d',floor:'#414239',water:'#bca37a',light:'#edd2a0'},
 breach:{sky:'#384958',far:'#2c3f49',wall:'#414f56',ink:'#1e2d37',metal:'#928ea7',floor:'#33434a',water:'#8e9dbc',light:'#c4b1dc'},
 aethr:{sky:'#394954',far:'#283c42',wall:'#35464a',ink:'#182a35',metal:'#ada083',floor:'#3b4440',water:'#a6a2c1',light:'#d9c2ba'},
 dawn:{sky:'#b58661',far:'#7b7760',wall:'#73745f',ink:'#39463d',metal:'#cfb98c',floor:'#5c5b45',water:'#aed4bb',light:'#ffe0a1'},
};
const arch=(x,y,w,h,col,ins)=>'<path d="M'+x+' '+(y+h)+'v-'+(h-w*.5)+'a'+w*.5+' '+w*.5+' 0 0 1 '+w+' 0v'+(h-w*.5)+'" fill="'+(ins||'none')+'" stroke="'+col+'" stroke-width="7"/>';
const line=(d,color,w=2,alpha=1)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" opacity="'+alpha+'"/>';
function motif(place,p){
 const {metal,ink,wall,light,water}=p;
 if(place==='reservoir'){
  return arch(507,94,266,402,metal,ink)+arch(537,121,206,373,wall,'#284650')+
  '<path d="M549 480v-76l51-16 76 3 88 14v83Z" fill="'+ink+'"/><path d="M554 405l48-11 78 2 69 9" fill="none" stroke="'+light+'" stroke-width="4"/>'+
  line('M615 265h68m-34-36v73m-45-24 14 44h63l15-44',metal,4)+line('M649 315v89m-39-46 39 7 34-7',light,2,.7);
 }
 if(place==='bell'){
  return [-1,0,1].map((k,i)=>{const x=640+k*151,y=226+(k!==0?40:0);return '<g class="story-bell bell-'+i+'">'+line('M'+x+' 51v'+(y-51),metal,4)+
   '<path d="M'+(x-52)+' '+(y+80)+'h104q-18-12-24-49q-5-38-28-41q-24 4-28 41q-6 35-24 49z" fill="'+ink+'" stroke="'+metal+'" stroke-width="5"/><ellipse cx="'+x+'" cy="'+(y+81)+'" rx="48" ry="8" fill="'+ink+'" stroke="'+light+'" stroke-width="2"/>'+line('M'+x+' '+(y+82)+'v16',metal,3)+'</g>';}).join('');
 }
 if(place==='ferry'){
  return '<g class="story-boat"><path d="M474 431l41 49h283l52-61-81 25H562Z" fill="'+ink+'" stroke="'+metal+'" stroke-width="4"/>'+line('M576 447v-129m0 14 206 57m-131-7h103',light,3)+
   '<path d="M581 337l164 52-164-5Z" fill="'+wall+'" opacity=".75"/></g>'+line('M336 444h190m-94 0v75m435-84h97m-57 0v82',metal,5);
 }
 if(place==='foundry'){
  return arch(508,125,263,364,metal,ink)+arch(544,167,190,310,wall,'#4e352a')+
   '<path class="story-fire" d="M553 481q-12-38 29-70l11 32 43-101 30 82 28-26 27 85Z" fill="'+light+'" opacity=".77"/>'+
   line('M230 121h291v280m-156-220h514v208m-659 3h304m247-1h256',ink,26)+line('M230 121h291v280m-156-220h514v208m-659 3h304m247-1h256',metal,13);
 }
 if(place==='archive'){
  return arch(464,111,350,381,metal,ink)+arch(500,149,276,345,wall,'#364239')+
   '<path d="M498 414l114-59h74l100 59-27 44H516Z" fill="'+ink+'" stroke="'+metal+'" stroke-width="4"/><path d="M549 415l55-36 42 7 39-7 56 36-49 14-46-9-45 10Z" fill="#c29d69" stroke="'+light+'" stroke-width="2"/>'+
   line('M646 387v36m-69-13 28-18 29 4m25 0 24-4 29 18',ink,2,.82);
 }
 if(place==='breach'||place==='aethr'){
  return arch(449,94,381,408,metal,ink)+arch(492,142,293,357,wall,'#293742')+
   '<g class="story-rift">'+line('M646 71l-29 76 39 39-31 59 29 38-27 68 25 29-18 123',light,12,.21)+line('M646 71l-29 76 39 39-31 59 29 38-27 68 25 29-18 123',light,3,.9)+line('M623 147l-60 34m90 4 66-61m-62 165 52 27m-81 38-75 31',metal,1.7,.69)+'</g>';
 }
 return '<g class="story-dawn"><circle cx="640" cy="207" r="72" fill="'+light+'" opacity=".66"/><path d="M299 423L465 353 541 361 636 339 719 365 835 353 971 421v74H299Z" fill="'+ink+'"/><path d="M464 458l47 35h252l51-38-114-13H583Z" fill="'+wall+'" stroke="'+metal+'" stroke-width="4"/>'+line('M639 409q-28 19-40 42m40-42q29 18 43 41m-43-34v49',water,5)+'</g>';
}
export function storySet(place){
 const p=sets[place]??sets.reservoir;
 let far='',near='',ripples='',masonry='',ribs='',patina='';
 for(const [i,h] of [129,198,160,224,149,223,180,148,208].entries()){
  const x=i*145-28;far+='<path d="M'+x+' 505v-'+h+'l49-34 75 17v'+(h+17)+'Z" fill="'+p.far+'" opacity="'+(i%3?.77:.9)+'"/>';
 }
 for(const x of [-32,282,807,1112]){
  near+=arch(x,239,186,282,p.wall,p.ink)+arch(x+15,252,156,273,p.metal,'none');
  for(let i=0;i<=12;i++){
   const a=Math.PI+i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
   ribs+=line('M'+Math.round(x+93+c*80)+' '+Math.round(306+s*67)+'L'+Math.round(x+93+c*97)+' '+Math.round(306+s*76),p.metal,1.5,.44);
  }
  for(const edge of [x+5,x+181])for(let j=0;j<9;j++){
   const y=332+j*19;masonry+=line('M'+(edge-7)+' '+y+'h18',p.metal,1,.30);
   masonry+=line('M'+(edge-7)+' '+(y+4)+'l-6 4m4 2-8 4',p.ink,1.4,.38);
  }
  ribs+=line('M'+(x+18)+' 506h154m-168 13h182',p.metal,1.1,.46);
 }
 for(const x of [208,1062]){
  patina+='<ellipse class="story-lamp-glow" cx="'+x+'" cy="382" rx="106" ry="78" fill="url(#scene-wash)" opacity=".42"/>'+
    '<path d="M'+(x-8)+' 372h16l-3 20h-10Z" fill="'+p.ink+'" stroke="'+p.metal+'" stroke-width="1.6"/>'+
    '<path d="M'+(x-2)+' 378l2-4 3 6-2 6-3-5Z" fill="'+p.light+'"/>'+
    line('M'+x+' 344v28m-15 21h30',p.metal,1.3,.55);
 }
 for(let i=0;i<26;i++){
  const x=i*54-20,y=525+(i%3)*12;
  patina+=line('M'+x+' '+y+'l16 0 8 5 16-1',p.metal,1.05,.23);
 }
 for(let i=0;i<18;i++){const x=i*79-32,y=526+i*17%75;ripples+=line('M'+x+' '+y+'h'+(22+i%6*9),p.water,1.8,.32);}
 return '<svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="scene-sky" x2="0%" y2="100%"><stop stop-color="'+p.sky+'"/><stop offset="1" stop-color="'+p.ink+'"/></linearGradient><radialGradient id="scene-wash"><stop stop-color="'+p.light+'" stop-opacity=".36"/><stop offset="1" stop-color="'+p.light+'" stop-opacity="0"/></radialGradient><linearGradient id="scene-floor" x2="0%" y2="100%"><stop stop-color="'+p.floor+'"/><stop offset="1" stop-color="'+p.ink+'"/></linearGradient></defs><path d="M0 0h1280v620H0Z" fill="url(#scene-sky)"/><ellipse class="story-wash" cx="640" cy="250" rx="490" ry="306" fill="url(#scene-wash)"/><g class="story-distant">'+far+'</g><g opacity=".73">'+near+ribs+masonry+'</g>'+motif(place,p)+'<path d="M0 510h1280v110H0Z" fill="url(#scene-floor)"/><g class="story-current">'+ripples+'</g>'+patina+'<path d="M0 505h1280" stroke="'+p.metal+'" stroke-width="3" opacity=".49"/></svg>';
}
