// Short, world-space reveals behind the actors. Cached once; they never mask the hazard layer.
const signs={
 sluice:[0xb09b73,270,204,'M65 177l42-26 4-35 30-14 24-48 22 48 31 13 4 36 41 24 M63 205h204'],
 bell:[0xa46d68,405,277,'M42 230Q63 164 104 136Q124 49 165 26Q207 49 227 136Q267 164 288 230 M57 239Q164 274 272 239 M90 253Q164 276 239 253 M165 36v158'],
 ferryman:[0x5da999,422,258,'M36 228Q155 243 294 212 M44 246Q191 257 284 231 M79 217q31-55 63-83l8-56 22-27 29 30 12 55q22 36 59 47 M112 160v-58 m126 14v55'],
 kiln:[0xc37b51,444,268,'M42 221l33-142 28 38 30-25 5-59 42 0 13 65 25 18 34-37 34 144 M78 203l15-56m141 0 15 56 M122 230l35-13h37l29 13'],
 crown:[0xa59abb,428,291,'M51 214l25-55-12-46 48-34 9-52 35 40 10-53 10 53 36-40 8 52 45 34-9 46 26 55 M95 220L240 68 M240 220L95 68 M112 248l54-25 53 25'],
 standard:[0xaa765f,315,240,'M66 211l33-118 21 5 13 38 24-99 59 15 13 38-56-18-34 133 M215 204l12-67 39-19-17 82'],
 slag:[0xbd684d,330,202,'M54 211l55-77 47 1 37-39 29 42 56 75 M106 185l44-22m-11 44 48-27m3 28 28-20'],
 keeper:[0xba7859,296,244,'M66 223l41-74 4-40 22-19 30-56 31 56 24 19 6 40 41 76 M104 208q60 40 120-1 M120 190q43 26 89 0'],
 oath:[0x7a96a2,327,251,'M55 231L189 75l40-30-17 53L80 232 M253 203l-70-58m-21-17-43-41m-14-15-17-15 M76 239q68 14 137 3'],
 breach:[0xa996cf,550,360,'M47 231L87 137 127 107 164 41 201 106 245 137 284 231 M73 261L112 187 166 159 223 187 260 261 M165 28v34 M116 160h96 M133 189h66']
};
const clamp=v=>Math.max(0,Math.min(1,v));
function hex(n){return '#'+n.toString(16).padStart(6,'0');}
export function installGuardianOmen(scene,boss){
 const id=boss.spec.tier==='regular'?boss.spec.art:boss.spec.kind, data=signs[id];if(!data)return;
 const [color,w,h,mark]=data,k='guardian-omen-'+id;
 if(!scene.textures.exists(k)){
  const c=scene.textures.createCanvas(k,330,280),g=c.context;
  const mist=g.createRadialGradient(165,160,17,165,160,148);
  mist.addColorStop(0,'#0c1018ed');mist.addColorStop(.56,'#10131aaa');mist.addColorStop(1,'#11131c00');
  g.fillStyle=mist;g.fillRect(0,0,330,280);
  g.lineJoin=g.lineCap='round';const p=new Path2D(mark);
  g.strokeStyle='#0f1217cc';g.lineWidth=7;g.stroke(p);
  g.strokeStyle=hex(color)+'85';g.lineWidth=2;g.stroke(p);
  g.translate(1,-1.5);g.strokeStyle=hex(color)+'54';g.lineWidth=1;g.stroke(p);
  c.refresh();
 }
 const image=scene.add.image(0,0,k).setOrigin(.5,.91).setDepth(6.76).setVisible(false);
 // Keep the title out of the enlarged actor's face. Native HUD positions
 // are restored by advanceIntro when combat starts, including on skip.
 boss.title?.setPosition(720,150).setShadow(0,3,'#101217',8,true,true);
 boss.caption?.setPosition(720,192).setShadow(0,2,'#101217',6,true,true);
 const draw=boss.actor.draw, reducedPreference=matchMedia('(prefers-reduced-motion: reduce)');
 let wasIntro=false,released=null;
 boss.actor.draw=function(pose){
  const now=scene.time?.now??0,intro=!!scene.combat?.introActive,transition=pose.state==='transition';
  if(intro)wasIntro=true;else if(wasIntro){wasIntro=false;released=now;}
  const reduced=!pose.time || reducedPreference.matches;
  const linger=released===null?0:1-clamp((now-released)/590);
  const turn=transition?Math.sin(Math.PI*clamp(pose.phaseReveal??1)):0;
  const active= intro?.75: Math.max(linger*.68,turn*.64);
  if(active>.01 && (pose.dead??0)===0 && !reduced){
   const power=transition?turn:intro?1:linger;
   image.setVisible(true).setPosition(pose.x,pose.y-2).setAlpha(active)
    .setScale(w/330*(1+.08*power),h/280*(1+.07*power));
  }else if(image.visible)image.setVisible(false);
  draw.call(this,pose);
 };
}
