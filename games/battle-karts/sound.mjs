// Procedural audio: no downloads, bounded voice count, quiet engine under cues.
let ctx,master,engineOsc,engineGain,voices=0;
let windGain,surfGain,nextHarbor=0,lastCoast=-1,waveRate=0,coastalCues=0;
function layer(kind,frequency,quality){
 const duration=4,buffer=ctx.createBuffer(1,ctx.sampleRate*duration,ctx.sampleRate);
 const a=buffer.getChannelData(0);
 let seed=kind==='lowpass'?509:710,drift=0;
 for(let i=0;i<a.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const white=seed/2147483648-1;drift=.925*drift+.075*white;
  const tail=Math.min(1,i/720,(a.length-i-1)/720);
  a[i]=tail*(kind==='lowpass'?white*.28+drift*2.2:white*.66+drift*.52);
 }
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 src.buffer=buffer;src.loop=true;filter.type=kind;filter.frequency.value=frequency;filter.Q.value=quality;
 gain.gain.value=0;src.connect(filter).connect(gain).connect(master);src.start();return gain;
}
function harborNote(volume,gull){
 if(coastalCues>=2||volume<.018)return;
 coastalCues++;
 const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=gull?'sine':'triangle';
 const start=gull?1260:494,duration=gull?.37:.84;
 o.frequency.setValueAtTime(start,t);
 o.frequency.exponentialRampToValueAtTime(gull?1770:492,t+.085);
 if(gull)o.frequency.exponentialRampToValueAtTime(945,t+.26);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.047);
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(master);o.start(t);o.stop(t+duration+.02);
 o.onended=()=>{o.disconnect();g.disconnect();coastalCues--;};
}
export const audio={enabled:false,async toggle(){
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.18;master.connect(ctx.destination);
 engineOsc=ctx.createOscillator();engineOsc.type='triangle';engineGain=ctx.createGain();engineGain.gain.value=0;engineOsc.connect(engineGain).connect(master);engineOsc.start();surfGain=layer("lowpass",390,.37);windGain=layer("bandpass",1340,.62);nextHarbor=ctx.currentTime+3.8;}
 this.enabled=!this.enabled;await ctx.resume();master.gain.setTargetAtTime(this.enabled?.18:0,ctx.currentTime,.04);
 },engine(speed){if(!ctx)return;engineOsc.frequency.setTargetAtTime(45+speed*4,ctx.currentTime,.1);engineGain.gain.setTargetAtTime(this.enabled&&speed>.5?.055:0,ctx.currentTime,.1);},
 coast(x,z,inRound){
  if(!ctx||ctx.state!=='running'||!this.enabled)return;
  const t=ctx.currentTime;
  if(t-lastCoast<.09)return;
  lastCoast=t;waveRate=t;
  const rim=Math.min(1,Math.max(0,(Math.max(Math.abs(x),Math.abs(z))-13)/45));
  const swell=.64+.24*Math.sin(waveRate*.71)+.09*Math.sin(waveRate*1.23+.4);
  surfGain.gain.setTargetAtTime((inRound?.024+.058*rim:.055)*swell,t,.18);
  windGain.gain.setTargetAtTime((inRound?.011+.027*rim:.027)*(.73+.25*Math.sin(t*.89+1)),t,.29);
  if(t>=nextHarbor){
   const gull=Math.sin(t*.63)>.05;
   const distance=Math.hypot(x-(gull?-42:20),z-(gull?-21:56));
   const level=inRound?Math.max(.018,(gull?.112:.106)*(1-distance/119)):gull?.064:.054;
   harborNote(level,gull);nextHarbor=t+8.1+3.35*(1+Math.sin(t*.91));
  }
 },
 cue(type){if(!this.enabled||!ctx||ctx.state!=='running'||voices>=6)return;
 if(type==='kartBoom'){
  const t=ctx.currentTime,gain=ctx.createGain(),o=ctx.createOscillator(),rattle=ctx.createOscillator();voices++;
  o.type='triangle';o.frequency.setValueAtTime(112,t);o.frequency.exponentialRampToValueAtTime(29,t+.38);
  rattle.type='sawtooth';rattle.frequency.setValueAtTime(53,t+.018);rattle.frequency.exponentialRampToValueAtTime(24,t+.24);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.18,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+.4);
  gain.connect(master);o.connect(gain);rattle.connect(gain);o.start(t);rattle.start(t+.018);rattle.stop(t+.26);o.stop(t+.42);
  o.onended=()=>{o.disconnect();rattle.disconnect();gain.disconnect();voices--;};return;
 }
 if(type.startsWith('bell')){
  const notes=type==='bellScore'?[523,659,784,1047]:type==='bellOpen'?[392,523,784]:type==='bellWarning'?[392,330]:[880];
  // One bounded voice per phrase; no samples, downloads, or unattended timers.
  voices++;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.type='triangle';o.connect(g).connect(master);
  for(const [i,note] of notes.entries()){
   const at=t+i*.14;o.frequency.setValueAtTime(note,at);g.gain.setValueAtTime(.001,at);
   g.gain.linearRampToValueAtTime(type==='bellTick'?.10:.26,at+.008);g.gain.exponentialRampToValueAtTime(.001,at+.13);
  }
  o.start(t);o.stop(t+notes.length*.14);o.onended=()=>{o.disconnect();g.disconnect();voices--;};return;
 }
 const frequencies={pickup:740,fire:360,hit:120,bump:85,tag:180,shield:620,bubble:520,boost:260,drift:880,airIn:460,airAlert:820,airCrash:68,plonk:292,splat:163,pop:540,bonk:195};if(!frequencies[type])return;
 voices++;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
 o.type=['hit','bump','airCrash','airIn'].includes(type)?'triangle':'sine';o.frequency.setValueAtTime(frequencies[type],t);o.frequency.exponentialRampToValueAtTime(frequencies[type]*(type==='pickup'?1.6:.5),t+.16);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.24,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(master);o.start(t);o.stop(t+.21);o.onended=()=>{o.disconnect();g.disconnect();voices--;};}
};
document.addEventListener('visibilitychange',()=>{if(ctx&&document.hidden)ctx.suspend();else if(ctx&&audio.enabled)ctx.resume();});
