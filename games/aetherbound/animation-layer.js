import {buildWaystation,drawWaystation,updateWaystation,restoreWaystation} from './waystations.js';
import {installGuardianOmen} from './guardian-omens.js';
import {finishTrialMaterials} from './patina-detail.js';
import {paintAscentFolio} from './folio-world.js';
import { storyOnTrial, playingStory } from './story-cinema.js';
import { installEndingArt } from './boss-endings.js';
import { installFoundryBoss } from './boss-foundry.js';
import { installAethrRegalia } from './aethr-regalia.js';
// Reversible local extension of the restored public release.
// It animates the wall, adds three replacement mob types, and leaves saves and puzzles intact.
import { createJunctionMerchants } from './junction-merchant.js';
import { installEnemyArt } from './enemy-art.js';
import { aethrMoves } from './guardian-roster.js';
import { installGuardianArt, paintAethrHazards } from './guardian-art.js';
import { installArenaDestruction } from './arena-destruction.js';
import { paintRoomEtchings } from './aqueduct-finish.js';
import { observeCreatures } from './creature-index.js';

const AQUEDUCT_MOBS = { 5: 'silt-crawler', 6: 'chain-keeper', 7: 'drowned-lamplighter' };

const BOSS_COUNTERS = {
  sluice: {
    id:'orven-chain-rebuke', name:'Chain Rebuke', motion:'chains', tell:1550,
    active:850, recovery:2000, dodgeBonus:450,
    effects:()=>[{kind:'wave',at:'both',speed:275},{kind:'pool',at:'players',width:96,duration:350}]
  },
  ferryman: {
    id:'ilyr-undertow', name:'The Undertow', motion:'flood', tell:1400,
    active:940, recovery:1550, dodgeBonus:800, relocate:'opposite',
    effects:()=>[{kind:'pool',at:'players',width:116,duration:420},{kind:'phantom',at:'both',delay:500,speed:275}]
  },
  breach: {
    id:'aethr-wing-sweep', name:'The Unbound Wing Sweep', motion:'wings', tell:1500,
    active:720, recovery:1750, dodgeBonus:800, relocate:'flank',
    effects:phase=>[
      {kind:'slash',at:'both',width:phase>=3?260:235,height:phase>=3?142:126},
      {kind:'pool',at:'players',width:110,delay:220,duration:310},
      ...(phase>=2?[{kind:'wave',at:'both',delay:610,speed:phase>=3?355:325}]:[])
    ]
  },
  bell: {
    id:'bell-last-toll', name:'The Last Toll', motion:'toll', tell:1375,
    active:980, recovery:1550, dodgeBonus:850,
    effects:()=>[
      // The traveling waves start outside the bell. A low pulse also covers
      // the space between them, where standing under the robes was safe.
      {kind:'pool',at:'players',width:112,height:30,duration:290},
      {kind:'wave',at:'both',speed:320},
      {kind:'wave',at:'both',delay:540,speed:370}
    ]
  },
  kiln: {
    id:'siegeheart-pressure-release', name:'Pressure Release', motion:'stomp', tell:1500,
    active:1150, recovery:1750, dodgeBonus:850,
    effects:()=>[
      {kind:'pillar',at:'players',width:108,height:410,delay:240,duration:430},
      {kind:'wave',at:'both',height:38,delay:790,speed:315}
    ]
  },
  crown: {
    id:'serath-regent-crosscut', name:'The Regent’s Crosscut', motion:'blink', tell:1375,
    active:780, recovery:1600, dodgeBonus:850, relocate:'flank',
    effects:()=>[
      {kind:'slash',at:'both',width:214,height:126},
      {kind:'wave',at:'both',delay:420,speed:315}
    ]
  }
};

function installBossBalance(scene) {
  if(!scene.playing)return; // Map transitions can retain the retired combat handle.
  const boss=scene.combat?.boss;
  if(!boss)return;
  const regular=boss.spec.tier==='regular';
  const tutorial=!regular&&boss.spec.kind==='sluice';
  const nativeCounter=regular?boss.spec.moves[1].steps[0]:null;
  const config=regular?{
    id:`${boss.spec.art}-rebuke`,name:'Relentless reply',motion:nativeCounter.motion,
    tell:Math.max(1250,nativeCounter.tell),active:nativeCounter.active+250,recovery:1700,dodgeBonus:500,
    effects:()=>[...nativeCounter.effects,{kind:'pool',at:'players',width:94,delay:330,duration:320}]
  }:BOSS_COUNTERS[boss.spec.kind];
  const fight=boss.fight;
  if(regular)fight.x=boss.spec.anchor;
  if(boss.spec.kind==='breach')installAethrRegalia(scene,boss);
  else if(!installFoundryBoss(scene,boss))installGuardianArt(scene,boss);
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let introObserved=!!scene.combat?.introActive;
  let openingGraceUntil=introObserved?null:(scene.time?.now??performance.now())+1200;

  // Report the defeat at the same frame as the felled banner. The death
  // animation still plays; the release's delayed defeated getter was keeping
  // the objective and empty health bar in the pre-victory state for 1.6s.
  Object.defineProperty(fight,'defeated',{configurable:true,get(){return this.state==='dead';}});
  if(!config)return;

  let repeatedStrikes=[];
  let pressureUntil=0;
  const isCounter=()=>fight.move?.id.startsWith(`${config.id}-p`);
  const guarding=()=>!tutorial&&!regular&&isCounter()&&fight.state==='windup'&&fight.timer>350;
  const inReach=boss.inReach;
  boss.inReach=function(...args){return !guarding()&&inReach.apply(this,args);};

  // Ordinary repeated water hits still deal full damage, but they no longer
  // farm a stagger loop. A clean dodge of a live threat restores full posture
  // gain for the short punish window.
  const addPosture=fight.addPosture;
  fight.addPosture=function(amount){
    const rewarded=this.dodgePunishUntil!==undefined&&this.elapsed<=this.dodgePunishUntil;
    return addPosture.call(this,amount*(rewarded?1.4:tutorial?.7:regular?.55:.27));
  };

  const chooseMove=fight.chooseMove;
  fight.chooseMove=function(players){
    const beforeThreatId=this.nextId;
    const firstMoveOfPhase=this.phase>this.phaseMove;
    const previousWasCounter=isCounter();
    const recentMoves=this.recent.slice(0,2);
    chooseMove.call(this,players);
    const grounded=players.filter(p=>!p.entered&&p.bottom>=660&&p.bottom<=735);
    // Allow the counter to be selected as a pair closes into melee. Boss
    // telegraphs still resolve their own geometry; this radius only selects
    // the anti-camping response.
    const crowding=grounded.length===2&&grounded.every(p=>Math.abs(p.x-this.x)<360);
    repeatedStrikes=repeatedStrikes.filter(time=>this.elapsed-time<3000);
    const repeatPressure=pressureUntil>this.elapsed;
    let move;
    if((repeatPressure||crowding&&!tutorial&&!regular)&&!previousWasCounter&&(!firstMoveOfPhase||this.phase===1)){
      // Replace the move just selected before its warning can create any
      // effects. Existing projectiles remain alive and retain their hit rules.
      move={
        id:`${config.id}-p${this.phase}`,
        name:config.name,
        phase:this.phase,
        range:'any',
        recovery:config.recovery,
        steps:[{
          motion:config.motion,
          tell:config.tell,
          active:config.active,
          effects:config.effects(this.phase),
          ...(config.relocate?{relocate:config.relocate}:{})
        }]
      };
      repeatedStrikes=[];
      pressureUntil=0;
    } else if(boss.spec.kind==='breach'&&(firstMoveOfPhase||Math.random()<.72)){
      const options=aethrMoves.filter(attack=>attack.phase<=this.phase&&!recentMoves.includes(attack.id));
      const phaseMoves=options.filter(attack=>attack.phase===this.phase);
      const available=firstMoveOfPhase&&phaseMoves.length?phaseMoves:options;
      move=available[Math.floor(Math.random()*available.length)];
    }
    if(move){
      this.threats=this.threats.filter(t=>t.id<=beforeThreatId);
      this.move=move;
      this.stepIndex=0;
      this.recent[0]=move.id;
      this.history[this.history.length-1]=move.id;
      this.beginStep(players);
      this.dodgedThisMove=false;
    }
    // A move-specific candidate lets the recovery reward recognize a dodge
    // that leaves a marked strike lane before impact, as well as an i-frame
    // dodge that is contacted by the hitbox.
    this.dodgeCandidate=this.move?{
      moveId:this.move.id,
      hp:scene.combat.wardens.map(w=>w.hp),
      players:scene.combat.wardens.map(()=>false)
    }:null;
    this.lastHeroX=players.map(p=>p.x);
  };

  const updateBoss=boss.update;
  boss.update=function(dt,heroes,onThreat,motion){
    // The release starts combat while the guardian title card is still on
    // screen. Keep the fight and its hazards frozen until the intro ends or
    // the player skips it; otherwise the opening can cost health before play.
    if(scene.combat?.introActive){introObserved=true;openingGraceUntil=null;return;}
    // Skipping a guardian's title card should not make the first attack land
    // at spawn before the player can read the arena. Start a short, neutral
    // opening beat after the card ends; it adds no health or extra defenses.
    if(introObserved&&openingGraceUntil===null)openingGraceUntil=(scene.time?.now??performance.now())+1200;
    if((scene.time?.now??performance.now())<openingGraceUntil)return;
    const positions=heroes.map(hero=>hero.sprite.body.center.x);
    const rewarded=this.fight.elapsed<(this.fight.dodgePunishUntil??0);
    if(rewarded){
      repeatedStrikes=[];
      pressureUntil=0;
    } else {
      for(const [index,warden] of scene.combat.wardens.entries()){
        const hero=heroes[index];
        if(warden.swing===260&&hero&&!hero.entered&&Math.abs(positions[index]-fight.x)<185){
          repeatedStrikes=repeatedStrikes.filter(time=>fight.elapsed-time<3000);
          repeatedStrikes.push(this.fight.elapsed);
          if(repeatedStrikes.length>=(tutorial?6:5))pressureUntil=fight.elapsed+5600;
        }
      }
    }
    const priorState=this.fight.state;
    const moveId=this.fight.move?.id;
    const previousX=this.fight.lastHeroX||positions;
    const candidate=this.fight.dodgeCandidate;
    if(candidate&&candidate.moveId===moveId&&['windup','active'].includes(this.fight.state)){
      for(let i=0;i<scene.combat.wardens.length;i++){
        const warden=scene.combat.wardens[i];
        const x=previousX[i]??positions[i];
        if((warden?.dodge||0)>90&&this.fight.threats.some(t=>Math.abs(x-t.x)<(t.w||0)/2+56))candidate.players[i]=true;
      }
    }
    const trackedThreat=(index,direction,force)=>{
      const warden=scene.combat.wardens[index];
      const hp=warden?.hp;
      const dodging=(warden?.dodge||0)>90;
      onThreat(index,direction,force);
      if(dodging&&warden&&warden.hp===hp){
        this.fight.dodgePunishUntil=this.fight.elapsed+2800;
        this.fight.dodgedThisMove=true;
      }
    };
    const result=updateBoss.call(this,dt,heroes,trackedThreat,motion);
    if(this.spec.kind==='breach')paintAethrHazards(this,motion&&!reducedMotion.matches);
    if(guarding())this.caption.setText(`${fight.move.name} · Guarded`);
    else if(isCounter()&&fight.state==='windup')this.caption.setText(`${fight.move.name} · Counter`);
    if(this.fight.state==='recover'&&priorState!=='recover'){
      const activeCandidate=this.fight.dodgeCandidate;
      const successfulDodge=activeCandidate&&activeCandidate.moveId===this.fight.move?.id&&
        activeCandidate.players.some((attempted,i)=>attempted&&scene.combat.wardens[i]?.hp===activeCandidate.hp[i]);
      if(successfulDodge){
        this.fight.dodgePunishUntil=this.fight.elapsed+2800;
        this.fight.dodgedThisMove=true;
      }
      this.fight.dodgeCandidate=null;
      if(this.fight.dodgedThisMove){
        this.fight.timer+=isCounter()?config.dodgeBonus:480;
      } else if(!isCounter()&&!tutorial&&!regular)this.fight.timer=Math.max(1100,this.fight.timer*.82);
      this.fight.dodgedThisMove=false;
    }
    this.fight.lastHeroX=positions;
    return result;
  };

  if(boss.spec.kind==='bell'&&!regular){
    // The Bell keeps its cowl and mantle, but the lower cloth recedes so both
    // warden silhouettes and the combat swing strokes stay readable. Visual only.
    const draw=boss.actor.draw;
    const mantle=boss.actor.parts.mantle;
    const mantleBase={scaleX:mantle.scaleX,scaleY:mantle.scaleY,alpha:mantle.alpha};
    boss.actor.draw=function(pose){
      draw.call(this,pose);
      this.parts.mantle.setDepth(6.5).setAlpha(mantleBase.alpha*.72)
        .setScale(mantleBase.scaleX*.9,mantleBase.scaleY*.78);
    };
    scene.combat.ink.setDepth(10.5);
  }
  installGuardianOmen(scene,boss);
  installEndingArt(scene,boss);
  scene.bossBalance={kind:boss.spec.kind,config};
}

function writeBossDiagnostics(scene) {
  if(new URLSearchParams(location.search).get('playtest')!=='1')return;
  const root=document.querySelector('#game');
  if(!root)return;
  const boss=scene.combat?.boss,fight=boss?.fight;
  if(!fight){root.removeAttribute('data-boss-playtest');return;}
  const s=fight.snapshot();
  const crowdingNow=scene.heroes.length===2&&scene.heroes.every(h=>
    !h.entered&&Math.abs(h.sprite.x-fight.x)<360&&h.sprite.body.bottom>=660&&h.sprite.body.bottom<=735);
  root.setAttribute('data-boss-playtest',JSON.stringify({
    name:s.name,kind:boss.spec.kind,bossX:Math.round(fight.x),hp:s.hp,max:s.max,phase:s.phase,state:s.state,
    attack:s.attack,moveName:s.move,motion:s.motion,vulnerable:s.vulnerable,warning:s.warning,posture:Math.round(s.posture*100)/100,
    recovery:Math.round(fight.timer),threats:s.threats.length,lives:scene.lives,
    crowdingNow,history:s.history,
    punishWindow:Math.max(0,Math.round((fight.dodgePunishUntil||0)-fight.elapsed)),dodgedThisMove:!!fight.dodgedThisMove,
    threatDetails:s.threats.map(t=>({kind:t.kind,x:t.x,y:t.y,width:t.w,warning:t.warning})),
    heroes:scene.heroes.map(h=>({element:h.element,x:Math.round(h.sprite.x),bottom:Math.round(h.sprite.body.bottom),entered:h.entered})),
    wardens:scene.combat.wardens.map(w=>({hp:w.hp,dodge:Math.round(w.dodge),dodgeReady:w.dodgeCooldown===0,immune:Math.round(w.immune)})),
    counters:fight.history.filter(id=>String(id).startsWith('aethr-')||String(id).startsWith('bell-')||String(id).startsWith('siegeheart-')||String(id).startsWith('serath-')).length
  }));
  // Optional read-only local QA panel. It is present only when explicitly
  // requested in a playtest URL and never enters the regular game UI.
  const debugOn=new URLSearchParams(location.search).get('bossDebug')==='1';
  let panel=document.querySelector('#boss-debug');
  if(!debugOn){panel?.remove();return;}
  if(!panel){
    panel=document.createElement('pre');panel.id='boss-debug';
    Object.assign(panel.style,{position:'fixed',left:'12px',top:'70px',zIndex:'10000',margin:'0',padding:'9px 11px',maxWidth:'330px',background:'rgba(8,13,17,.88)',border:'1px solid rgba(221,194,139,.5)',color:'#e8dec6',font:'11px/1.45 ui-monospace,Consolas,monospace',whiteSpace:'pre-wrap',pointerEvents:'none'});
    root.append(panel);
  }
  panel.textContent=[
    `${s.name} · ${s.state} · ${s.attack}`,
    `HP ${s.hp}/${s.max} · phase ${s.phase} · ${s.motion||'idle'}`,
    `warning ${Math.round(s.warning)}ms · recovery ${Math.round(fight.timer)}ms`,
    `threats ${s.threats.length} · lives ${scene.lives} · near pair ${crowdingNow}`,
    `punish ${Math.max(0,Math.round((fight.dodgePunishUntil||0)-fight.elapsed))}ms`,
    `dodge candidate ${fight.dodgeCandidate?.players.map(Boolean).map(Number).join('/')||'none'}`,
    ...scene.combat.wardens.map((w,i)=>`${i?'Tide':'Ember'} HP ${w.hp} · x ${Math.round(scene.heroes[i]?.sprite.x||0)} · dodge ${Math.round(w.dodge)} · cd ${Math.round(w.dodgeCooldown)}`),
    `threats: ${s.threats.map(t=>`${t.kind}@${Math.round(t.x)} ±${Math.round(t.w/2)} / tell ${Math.round(t.warning)}ms`).join(', ')||'none'}`
  ].join('\n');
}

function installAqueductMob(scene) {
  const type=AQUEDUCT_MOBS[scene.index],combat=scene.combat;
  // The authored level already owns this mob slot; never append another body.
  const enemy=type&&combat?.enemies?.[0];
  if(!enemy)return;
  enemy.mobType=type;enemy.mobClock=0;
  if(type==='chain-keeper')enemy.heavy=true;
  const oldUpdate=combat.update;
  combat.update=function(dt,heroes,pressed,onDeath,motion,held){
    const mob=this.enemies.find(e=>e.mobType),prior=mob?.state,priorTimer=mob?.timer;
    if(mob){
      mob.mobClock+=dt;
      if(mob.mobType==='drowned-lamplighter'){
        mob.mobCooldown=Math.max(0,(mob.mobCooldown||0)-dt);
        // Suppress the melee impact on the last windup frame; the same tell
        // instead releases one bounded, dodgeable water projectile.
        if(mob.state==='windup'&&mob.timer<=dt+2)mob.hit=true;
      }
      if(mob.mobType==='silt-crawler'&&mob.mobLungeOrigin!==undefined){
        if(mob.state==='strike'){
          const p=Math.max(0,Math.min(1,1-mob.timer/180));
          mob.x=mob.mobLungeOrigin+(mob.mobLungeTarget-mob.mobLungeOrigin)*p;
        } else if(mob.state==='recover'){
          const p=1-Math.max(0,Math.min(1,mob.timer/(mob.mobReturnDuration||900)));
          mob.x=mob.mobLungeTarget+(mob.mobLungeOrigin-mob.mobLungeTarget)*p;
        }
      }
    }
    this.mobDeath=onDeath;
    const result=oldUpdate.call(this,dt,heroes,pressed,onDeath,motion,held);
    if(mob){
      const changed=prior!==mob.state;
      if(mob.mobType==='silt-crawler'){
        if(changed&&mob.state==='strike'){
          mob.mobLungeOrigin=mob.x;
          mob.mobLungeTarget=Math.max(mob.left,Math.min(mob.right,mob.x+mob.facing*48));
        }
        if(changed&&mob.state==='recover'){
          mob.timer=900;mob.mobReturnDuration=900;
        }
        if(changed&&mob.state==='patrol'){
          mob.mobLungeOrigin=undefined;mob.mobLungeTarget=undefined;
        }
      }
      if(mob.mobType==='chain-keeper'){
        if(changed&&mob.state==='windup')mob.timer=1220;
        if(changed&&mob.state==='recover')mob.timer=1450;
      }
      if(mob.mobType==='drowned-lamplighter'){
        if(changed&&mob.state==='windup'){
          const aim=heroes.map((h,i)=>({h,i})).filter(o=>!o.h.entered)
            .sort((a,b)=>Math.abs(a.h.sprite.x-mob.x)-Math.abs(b.h.sprite.x-mob.x))[0];
          if(aim){mob.mobAimIndex=aim.i;mob.facing=aim.h.sprite.x<mob.x?-1:1;}
          mob.mobChargeLength=1160;mob.timer=1160;mob.hit=false;
        }
        if(prior==='windup'&&mob.state==='strike'){
          mob.hit=true;mob.mobCooldown=2300;
          const target=heroes[mob.mobAimIndex]||heroes.filter(h=>!h.entered).sort((a,b)=>Math.abs(a.sprite.x-mob.x)-Math.abs(b.sprite.x-mob.x))[0];
          const startX=mob.x+mob.facing*28,startY=mob.y-44;
          if(target&&!target.entered){
            const b=target.sprite.body,dx=b.center.x-startX,dy=b.center.y-startY,d=Math.max(1,Math.hypot(dx,dy)),speed=320;
            mob.waterShot={x:startX,y:startY,vx:dx/d*speed,vy:dy/d*speed,ttl:Math.min(1600,d/speed*1000+250),age:0};
          }
        }
        if(changed&&mob.state==='recover'){
          mob.timer=mob.state==='recover'&&prior==='strike'?1550:1120;
          if(prior==='windup')mob.waterShot=null;
        }
        const targetIndex=heroes.map((h,i)=>({h,i})).filter(o=>!o.h.entered)
          .sort((a,b)=>Math.abs(a.h.sprite.x-mob.x)-Math.abs(b.h.sprite.x-mob.x))[0];
        if(targetIndex&&mob.state==='patrol'&&mob.stun===0&&mob.mobCooldown===0&&
           Math.abs(targetIndex.h.sprite.body.center.x-mob.x)<340&&Math.abs(targetIndex.h.sprite.body.center.y-mob.y)<145){
          mob.mobAimIndex=targetIndex.i;mob.facing=targetIndex.h.sprite.x<mob.x?-1:1;
          mob.state='windup';mob.timer=1160;mob.hit=false;mob.waterShot=null;
        }
        const shot=mob.waterShot;
        if(shot){
          shot.x+=shot.vx*dt/1000;shot.y+=shot.vy*dt/1000;shot.ttl-=dt;shot.age+=dt;
          if(mob.flash>0&&mob.state==='recover')mob.waterShot=null;
          else if(shot.ttl<=0||Math.abs(shot.x-mob.x)>550)mob.waterShot=null;
          else for(let i=0;i<heroes.length;i++){
            const hero=heroes[i],warden=this.wardens[i],b=hero.sprite.body;
            if(hero.entered||!warden||Math.hypot(b.center.x-shot.x,b.center.y-shot.y)>18)continue;
            if(warden.hp>0&&warden.immune<=0&&warden.dodge<=90&&warden.hurtLock<=0){
              warden.hp--;warden.immune=1400;warden.hurtLock=160;warden.dodge=0;
              warden.hurtVelocity=(shot.vx<0?-1:1)*260;
              if(warden.hp<=0&&onDeath)onDeath(hero);
            }
            mob.waterShot=null;break;
          }
        }
      }
    }
    return result;
  };
  scene.aqueductMobType=type;
}

export function installAnimationLayer(Scene, settings, levels, junctions) {
  if (new URLSearchParams(location.search).get('animation') === 'off') return;
  const merchants = createJunctionMerchants(junctions);
  const originalCreate = Scene.prototype.create;
  const originalUpdate = Scene.prototype.update;
  const nativeResetHero=Scene.prototype.resetHero;
  Scene.prototype.resetHero=function(hero){
    if(!this.resetting&&!this.completed)this.retryWaystation=this.lives>1?this.ascentCheckpoint?.record??null:null;
    return nativeResetHero.call(this,hero);
  };
  const nativeMechanism=Scene.prototype.updateMechanism;
  const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
  // Native plate rules still decide the request. Only the shutter's travel
  // decides when the opening is clear for collision and door checks.
  Scene.prototype.updateMechanism=function(dt){
    const a=this.animationState,wall=this.barrier;
    if(!a||!wall||!this.playing)return nativeMechanism.call(this,dt);
    const prevPass=!!this.mechanism, motion=settings.settings.motion&&!noMotion.matches;
    this.mechanism=a.open;
    nativeMechanism.call(this,dt);
    const changed=a.open!==!!this.mechanism;
    if(changed){a.open=!!this.mechanism;a.pulse=650;a.moving=true;}
    const target=Number(a.open),span=Math.min(50,dt);
    const step=motion?Math.min(Math.abs(target-a.travel),span/1180):Math.abs(target-a.travel);
    let travel=a.travel+Math.sign(target-a.travel)*step;
    if(Math.abs(travel-target)<.00001)travel=target;
    const nx=wall.x,top=320+travel*travel*(3-2*travel)*382;
    a.blocked=travel<a.travel&&[
      ...this.heroes.filter(h=>!h.entered).map(h=>h.sprite.body),this.crate?.body
    ].some(b=>b?.enable&&b.right>nx-20&&b.left<nx+20&&b.bottom>top-3&&b.top<700);
    if(!a.blocked)a.travel=travel;
    if(a.moving&&a.travel===target){a.moving=false;a.dust=motion?850:0;}
    a.dust=motion?Math.max(0,a.dust-span):0;
    const progress=a.travel*a.travel*(3-2*a.travel),y=320+progress*382;
    this.barrierArt.setAlpha(1).setY(progress*382);
    wall.setPosition(nx,(y+700)/2).setDisplaySize(38,Math.max(1,700-y)).refreshBody();
    wall.body.enable=y<700;
    this.mechanism=!wall.body.enable;
    if(changed||prevPass!==this.mechanism){this.progress();this.paintGate();}
  };
  Scene.prototype.updateCamera = function(dt) {
    if(this.worldWidth===1440)return;
    const camera=this.cameras.main,[a,b]=this.heroes.map(h=>h.sprite);
    const top=Math.min(...this.heroes.map(h=>h.sprite.body.top)),bottom=Math.max(...this.heroes.map(h=>h.sprite.body.bottom));
    const vertical=this.index===4?630/(bottom-top+120):1;
    const target=Math.max(1440/this.worldWidth,Math.min(1,vertical,1220/(Math.abs(a.x-b.x)+220)));
    const zoom=camera.zoom+(target-camera.zoom)*(1-Math.exp(-dt/240));
    camera.setZoom(zoom);
    const half=720/zoom,center=Math.max(half,Math.min(this.worldWidth-half,(a.x+b.x)/2));
    camera.scrollX=center-720;
    camera.scrollY=295-295/zoom;
    if(this.index===4){const halfY=405/zoom,base=camera.scrollY+405;camera.scrollY=Math.max(bottom-halfY+60,Math.min(base,top+halfY-60))-405;}
  };
  Scene.prototype.create = function (...args) {
    // Explicit local QA entrance, without changing map unlocks.
    const preview=Number(new URLSearchParams(location.search).get('previewLevel'));
    if(this.playing&&Number.isInteger(preview)&&preview>=1&&preview<=levels.length)this.index=preview-1;
    originalCreate.apply(this, args);
    this.animationBackdrop=this.children.list.find(o=>o.texture?.key?.startsWith('scene-backdrop-'));
    if(this.animationBackdrop){
      const source=this.animationBackdrop.texture.getSourceImage(),key='local-sky-'+this.index;
      for(const old of this.textures.getTextureKeys())if(old.startsWith('local-sky-')&&old!==key)this.textures.remove(old);
      if(!this.textures.exists(key)){
        const tex=this.textures.createCanvas(key,768,384),c=tex.context;
        // Continue this room's own upper pigment wash, reflected at its top
        // edge so the join matches exactly. No replacement scene or black fill.
        c.translate(0,384);c.scale(1,-1);c.drawImage(source,0,0,source.width,120,0,0,768,384);tex.refresh();
      }
      const height=Math.max(700,Math.ceil(810*(this.worldWidth/1440-1))+600);
      this.add.image(0,1,key).setOrigin(0,1).setDisplaySize(this.worldWidth,height).setDepth(-21);
      this.animationBackdrop.setOrigin(0).setPosition(0,0).setScale(1);
    }
    if(this.index===4&&this.platforms){
      const authoredInscription=this.children.list.find(o=>o.type==='Text'&&o.text===levels[4]?.inscription);
      if(authoredInscription){
        // The release creates this as a short, screen-fixed opening message.
        // Reuse that same text in the refuge instead of leaking it from ground view.
        this.tweens.killTweensOf(authoredInscription);
        this.refugeInscription=authoredInscription.setOrigin(.5).setScrollFactor(1).setPosition(485,-205)
          .setDepth(10).setFontSize(15).setWordWrapWidth(190).setAlpha(.96).setVisible(false);
      }
      this.physics.world.setBounds(12,-600,this.worldWidth-24,1410);
      // One authored optional route. Existing platforms, shards and doors stay.
      for(const p of [{x:1040,y:260,w:155},{x:825,y:150,w:155},{x:610,y:40,w:155},{x:390,y:-70,w:190}])this.stone(p);
      const ink=this.add.graphics().setDepth(2);
      ink.fillStyle(0x17282c,.95).fillRect(384,-252,203,183);
      ink.lineStyle(8,0x4b5650,.95).beginPath().moveTo(383,-70).lineTo(383,-202).lineTo(420,-250).lineTo(552,-250).lineTo(588,-202).lineTo(588,-70).strokePath();
      ink.lineStyle(1.2,0xb3aa87,.65).beginPath().moveTo(389,-74).lineTo(389,-199).lineTo(424,-244).lineTo(549,-244).lineTo(582,-199).lineTo(582,-74).strokePath();
      // A worn pilgrim's bench, a folded river chart and an extinguished lamp.
      ink.fillStyle(0x554e3b,1).fillRect(432,-96,100,7).fillRect(439,-89,5,19).fillRect(520,-89,5,19);
      ink.fillStyle(0xb6a784,.9).fillTriangle(459,-99,487,-113,508,-99);
      ink.lineStyle(1,0x655f4e,1).lineBetween(478,-104,490,-101);
      ink.fillStyle(0x93805e,1).fillRect(440,-111,9,12);
      ink.lineStyle(1,0xb5a987,.8).strokeCircle(444,-114,5);
      this.refugeTitle=this.add.text(485,-238,'The keeper’s refuge',{fontFamily:'Georgia,serif',fontSize:'14px',fontStyle:'italic',color:'#b9ae8d'}).setOrigin(.5).setDepth(10).setVisible(false);
    }
    this.animationInk = this.add.graphics().setDepth(7.5);
    this.mobInk=this.add.graphics().setDepth(9.5);
    installAqueductMob(this);
    if (this.playing) installEnemyArt(this, settings);
    installBossBalance(this);
    paintRoomEtchings(this, levels[this.index], this.index);
    const folioMotion=matchMedia('(prefers-reduced-motion: reduce)');
    paintAscentFolio(this,levels[this.index],this.index,()=>settings.settings.motion&&!folioMotion.matches&&!playingStory(this));
    finishTrialMaterials(this,levels[this.index],this.index);
    this.creatureSightings = new WeakSet();
    this.arenaDestruction = installArenaDestruction(this, levels[this.index], settings);
    this.junctionMerchant = merchants.install(this, levels[this.index], settings);
    if (this.barrierArt) {
      const clip = this.add.graphics().setVisible(false);
      clip.fillStyle(0xffffff).fillRect(-100, -2000, (this.worldWidth || 1440) + 200, 2700);
      this.barrierArt.setMask(clip.createGeometryMask());
      const gate=this.barrierArt,x=this.barrier.x;
      gate.clear().fillStyle(0x273633,1).fillRect(x-19,320,38,380);
      gate.fillStyle(0x141f22).fillRect(x+10,320,9,380);
      gate.lineStyle(2,0x9e9273,.83).lineBetween(x-18,321,x-18,700).lineBetween(x-19,321,x+18,321);
      for(let y=326;y<686;y+=43){
        gate.fillStyle(0x3c4e46).fillRect(x-13,y+5,24,36);
        gate.fillStyle(0x252d2a).fillRect(x-18,y,36,6);
        gate.lineStyle(1,0xa29674,.67).lineBetween(x-18,y+1,x+17,y+1);
        gate.fillStyle(0xb4a27c,.85).fillCircle(x-13,y+4,1.7).fillCircle(x+13,y+4,1.7);
        gate.lineStyle(1.2,0x8a987d,.62).strokeTriangle(x-8,y+15,x+7,y+15,x,y+28);
      }
    }
    this.animationState = { clock: 0, open: !!this.mechanism, travel: this.mechanism ? 1 : 0,
      pulse: 0, feet: [], shards: [], ripples: [], tick: -1, plates: [], dust: 0, moving: false };
    // A lost life is already a fresh attempt at the same room. Do not
    // make the player wait through the entrance again; deliberate rematches retain it.
    if(this.playing&&this.lives<3&&this.combat?.boss?.introducing)this.combat.boss.advanceIntro(0,true,false);
    this.ascentCheckpoint=buildWaystation(levels[this.index],this);
    if(this.playing&&this.lives<3)restoreWaystation(this,this.retryWaystation);
    this.retryWaystation=null;
    drawWaystation(this.ascentCheckpoint);
    storyOnTrial(this,settings);
  };
  Scene.prototype.update = function (...args) {
    if (playingStory(this)||this.junctionMerchant?.trading) return;
    originalUpdate.apply(this, args);
    this.arenaDestruction?.(Math.min(50, args[1] || 16));
    this.junctionMerchant?.update(Math.min(50, args[1] || 16));
    writeBossDiagnostics(this);
    observeCreatures(this);
    updateWaystation(this);
    const a = this.animationState, g = this.animationInk;
    if (!a || !g || !this.playing || this.paused || this.completed || this.resetting) return;
    // Replace the plate's native draw call with its articulated presentation.
    this.switches?.clear();
    const dt = Math.min(50, args[1] || 16), level = levels[this.index];
    if(this.index===4&&this.refugeTitle){
      const revealed=this.heroes.some(h=>{
        const b=h.sprite.body;
        return (h.grounded||b.blocked.down||b.touching.down)&&b.right>390&&b.left<580&&Math.abs(b.bottom+70)<18;
      });
      this.refugeTitle.setVisible(revealed);
      this.refugeInscription?.setVisible(revealed);
    }
    const motion = settings.settings.motion && !noMotion.matches;
    a.clock += dt;
    a.pulse=Math.max(0,a.pulse-dt);
    const progress=a.travel*a.travel*(3-2*a.travel);
    this.heroes?.forEach((h, i) => {
      const body = h.sprite.body, ground = body.blocked.down || body.touching.down;
      if (motion && ground && a.feet[i] === false) a.ripples.push({x:h.sprite.x,y:body.bottom,age:0,color:0xb6aa8c});
      if (motion && h.shard && a.shards[i] === false) a.ripples.push({x:h.sprite.x,y:body.center.y,age:0,color:i?0x9dc8c2:0xe1b779});
      a.feet[i] = ground; a.shards[i] = h.shard;
    });
    a.ripples.forEach(r => r.age += dt); a.ripples = motion ? a.ripples.filter(r => r.age < 480).slice(-6) : [];
    this.mobInk?.clear();
    for(const e of this.combat?.enemies||[]){
      const shot=e.waterShot;if(!shot)continue;
      const trailX=shot.x-shot.vx*.045,trailY=shot.y-shot.vy*.045;
      this.mobInk.lineStyle(5,0x7dbdb5,.22).lineBetween(trailX,trailY,shot.x,shot.y);
      this.mobInk.lineStyle(2,0xbbe1d9,.9).strokeCircle(shot.x,shot.y,8);
      this.mobInk.fillStyle(0x9ed5cd,.72).fillCircle(shot.x,shot.y,4.5);
    }
    const tick = Math.floor(a.clock / 33);
    if (tick === a.tick) return; a.tick = tick; g.clear();
    const wheel = (x,y,angle) => {
      g.fillStyle(0x172124,1).fillCircle(x,y,12);
      g.fillStyle(0x49594c,.98).fillCircle(x,y,10.5);
      g.lineStyle(1.65,0xb4a079,.87).strokeCircle(x,y,11).strokeCircle(x,y,8).strokeCircle(x,y,3);
      for(let k=0;k<4;k++){const t=angle+k*Math.PI/2;g.lineStyle(1.5,0xb5a47e,.8).lineBetween(x+Math.cos(t)*4,y+Math.sin(t)*4,x+Math.cos(t)*10,y+Math.sin(t)*10);}
    };
    const chain = (x,y,end,offset) => {
      g.lineStyle(2,0x101b20,.9).lineBetween(x,y,x,end);
      for(let yy=y+((offset%13)+13)%13; yy<end; yy+=13) g.lineStyle(1,0xa29778,.7).strokeEllipse(x,yy,4,8);
    };
    if(level.puzzle){
      const positions=level.puzzle==='seals'?[210,1230]:[level.crate?.plate??580];
      positions.forEach((x,i)=>{
        const pressed=level.puzzle==='weight'?!!this.crate&&Math.abs(this.crate.x-x)<42:!!this.heroes?.[i]&&Math.abs(this.heroes[i].sprite.x-x)<40&&Math.abs(this.heroes[i].sprite.body.bottom-700)<14;
        a.plates[i] ??= Number(pressed);
        a.plates[i] = motion ? a.plates[i]+(Number(pressed)-a.plates[i])*(1-Math.exp(-dt/65)) : Number(pressed);
        const sink=a.plates[i], color=pressed?0xd9c08a:0x827c65;
        g.fillStyle(0x10191c,.9).fillRect(x-36,697,72,7);
        g.fillStyle(0x555849,1).fillRect(x-32,690+sink*6,64,5);
        g.lineStyle(2,color,.9).lineBetween(x-33,690+sink*6,x+33,690+sink*6);
        // A real plate depression drives the visible latch and linkage.
        g.lineStyle(2,0x9d8f70,.8).lineBetween(x+38,699,x+48,681+sink*9);
        g.fillStyle(color,.85).fillCircle(x+48,681+sink*9,3);
        if(pressed)g.lineStyle(1,color,.5).strokeEllipse(x,698,57,8);
      });
      const bx=level.puzzle==='seals'?720:(level.width??1440)-195;
      const feed=progress*382;
      chain(bx-25,500,698,feed);chain(bx+25,500,698,-feed);
      wheel(bx-25,495,feed*.035);wheel(bx+25,495,-feed*.035);
      const latch=progress*17;
      for(const side of [-1,1])g.lineStyle(3,0x9e9173,.9).lineBetween(bx+side*(15+latch),655,bx+side*(29+latch),655);
      g.fillStyle(0x0d171a,.95).fillRect(bx-23,698,46,5);
      g.lineStyle(1,0xb6a581,.65).lineBetween(bx-26,704,bx+26,704);
      if(motion&&(a.moving||a.dust>0)){
        const settling=a.dust>0,age=settling?1-a.dust/850:progress;
        for(let k=0;k<12;k++){
          const side=k%2?1:-1, spread=settling?16+age*65:12+(a.clock*.025+k*7)%38;
          const y=696-Math.sin(k*2.3+age*2)*3-(settling?Math.sin(age*Math.PI)*6:0);
          g.fillStyle(k%3?0x998b70:0x685f4f,(settling?(1-age)*.12:.075)).fillEllipse(bx+side*spread,y,22+age*28,5+age*6);
        }
        if(a.moving)for(let k=0;k<5;k++){
          const fall=(a.clock*.12+k*17)%54,x=bx+(k%2?21:-21);
          g.fillStyle(0xb0a082,.55).fillRect(x,Math.min(697,650+fall),1.5,2.5);
        }
      }
    }
    if(this.elevator&&level.moving){
      const m=level.moving,e=this.elevator,top=Math.min(m.y,m.toY)-65,travel=m.y-(e.y-15);
      for(const x of [m.x+16,m.x+m.w-16]){chain(x,top,e.y-15,travel);wheel(x,top-10,travel*.035);}
      const x=m.x+m.w+28,cy=top+45+travel*.48;
      chain(x,top,cy,-travel*.48);
      g.fillStyle(0x303b3a,1).fillRect(x-10,cy,20,32);
      g.lineStyle(1.5,0xa99d7b,.9).strokeRect(x-10,cy,20,32).lineBetween(x-9,cy+8,x+9,cy+8);
    }
    if(this.crate){
      const c=this.crate,speed=c.body.velocity.x;
      g.lineStyle(1,0xc3b18b,.6).lineBetween(c.x-18,c.y-20,c.x+17,c.y-20);
      if(motion&&Math.abs(speed)>18){const spread=(a.clock*.04)%24;g.lineStyle(1,0xa89a7e,.35).lineBetween(c.x-Math.sign(speed)*29,c.y+24,c.x-Math.sign(speed)*(38+spread),c.y+22);}
    }
    for(const r of a.ripples){const p=r.age/480;g.lineStyle(1.2,r.color,(1-p)*.65).strokeEllipse(r.x,r.y,12+p*47,4+p*9);}
    if(motion){
      // Sparse water drips follow actual water hazard locations.
      for(const h of level.hazards.filter(h=>h.type==='water')){const p=(a.clock%1700)/1700,x=h.x+h.w*.37,y=624+p*66;g.lineStyle(1,0xa3c7bf,.38).lineBetween(x,y,x,y+4);if(p>.84)g.lineStyle(1,0x9cbfb7,(1-p)*2).strokeEllipse(x,699,7+(p-.84)*90,3);}
    }
    document.querySelector('#game')?.setAttribute('data-animation',JSON.stringify({enabled:motion,mechanism:!!this.mechanism,travel:Math.round(a.travel*100),wallY:Math.round(progress*382),wallTop:this.barrier?.body.top,blocked:a.blocked,heroes:this.heroes?.map(h=>({x:Math.round(h.sprite.x),top:Math.round(h.sprite.body.top),bottom:Math.round(h.sprite.body.bottom)})),zoom:this.cameras.main.zoom,dust:Math.round(a.dust),moving:a.moving,effects:a.ripples.length,mobs:this.combat?.enemies?.filter(e=>e.mobType).map(e=>({type:e.mobType,state:e.state,hp:e.hp,shot:!!e.waterShot}))}));
  };
}
