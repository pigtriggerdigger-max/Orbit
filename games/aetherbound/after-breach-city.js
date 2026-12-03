import { ledger, saveLedger } from './capital-ledger.js';
import { addCapitalCycle } from './capital-cycle.js';
import { addCityLife } from './city-life.js';

const WIDTH = 5760;
const FLOOR = 700;
const DISTRICTS = [
  { edge: 0, name: 'The Lower Gate', site: 460, y: 700, label: 'Gate warden',
    line: 'The canal is running again. I heard it before I saw daylight.' },
  { edge: 1080, name: 'The Canal Market', site: 1520, y: 700, label: 'Market keeper',
    line: 'I left the scales out through the siege. This morning someone brought bread to weigh.' },
  { edge: 2190, name: 'The Lantern Docks', site: 2575, y: 700, label: 'Ferryman',
    line: 'There’s a boat for either bank. I took the banners down so everyone can see the lanterns.' },
  { edge: 3360, name: 'The Commons', site: 3750, y: 700, label: 'Mason',
    line: 'The stone for the wall is going into a well. We decided that together.' },
  { edge: 4500, name: 'The Dawn Terrace', site: 5230, y: 460, label: 'Eastern overlook',
    line: 'Beyond the roofs, the first light catches both roads out of the city.' },
];
const ROUTES = [
  [660,598,170],[870,490,155],[1070,575,170],
  [1715,600,170],[1940,494,165],[2155,590,160],
  [2735,598,165],[2950,493,170],[3170,585,145],
  [3880,591,170],[4090,484,183],[4320,582,160],
  [4540,600,155],[4740,530,160],[4940,460,430],[5400,564,160],
];

function arch(g,x,y,w,h,edge,inside) {
  g.fillStyle(edge).fillRoundedRect(x,y,w,h,Math.min(w*.48,24));
  g.fillStyle(inside).fillRoundedRect(x+5,y+7,w-10,h-7,Math.min(w*.4,20));
  g.lineStyle(1,0xab8f64,.48).lineBetween(x+6,y+h-2,x+6,y+31);
}

function streets(scene) {
  const sky=scene.add.graphics().setDepth(-10).setScrollFactor(0);
  sky.fillStyle(0x273a47).fillRect(-3000,-2500,7500,5200);
  const far=scene.add.graphics().setDepth(-8).setScrollFactor(.42,.5);
  far.fillGradientStyle(0x273a47,0x273a47,0xb88c68,0xb1876b,1).fillRect(-800,-390,7200,1250);
  far.fillStyle(0xd6a77a,.2).fillCircle(1970,242,170);
  far.fillStyle(0xe0b890,.74).fillCircle(1970,242,94);
  for(let i=0;i<30;i++){
    const x=i*178-120, roof=407-(i*37%121), w=154+(i*17%49);
    far.fillStyle(i%3?0x3e4c50:0x4f5451,1).fillRect(x,roof,w,450).fillTriangle(x-12,roof,x+w*.5,roof-45,x+w+12,roof);
    if(i%4===0)far.fillRect(x+w*.63,roof-97,19,106);
  }
  const town=scene.add.graphics().setDepth(-4);
  const front=scene.add.graphics().setDepth(2);
  const colors=[0x46524d,0x5d5449,0x475553,0x555b52,0x6e6050];
  for(let d=0;d<DISTRICTS.length;d++){
    const left=DISTRICTS[d].edge;
    const end=DISTRICTS[d+1]?.edge??WIDTH;
    const color=colors[d];
    for(let x=left+40,i=0;x<end-150;x+=188,i++){
      const river=d===2 && i===2;
      const y=485-((d*43+i*57)%145), w=162+(i%3)*12;
      if(river) continue;
      town.fillStyle(color,1).fillRect(x,y,w,FLOOR-y);
      town.fillStyle(0x252e2e,1).fillTriangle(x-12,y+3,x+w*.48,y-46,x+w+12,y+3);
      town.lineStyle(2,0x9c835e,.62).lineBetween(x-12,y+3,x+w+12,y+3);
      town.fillStyle(0x292e2d,.36).fillRect(x+w-18,y+7,18,FLOOR-y-7);
      for(let k=0;k<3;k++){
        const wx=x+23+k*45;
        arch(town,wx,y+31,23,47,0x303735,(i+k)%3?0x655f49:0xb78453);
        town.fillStyle(0x282e2a,.62).fillRect(wx+10,y+38,2,36);
      }
      arch(town,x+w*.42,FLOOR-101,50,101,0x6f6b58,0x212929);
      for(let h=y+95;h<FLOOR-27;h+=29){
        town.lineStyle(1,0xa18d70,.22).lineBetween(x+5,h,x+w-5,h);
        town.lineBetween(x+24+(h%92),h,x+24+(h%92),h+16);
      }
      if(d===1||d===3){
        const awning=d===1?(i%2?0x756046:0x745044):0x5d6a50;
        town.fillStyle(awning,1).fillTriangle(x+13,628,x+43,591,x+w-11,628).fillRect(x+13,628,w-24,10);
        town.lineStyle(2,0xb28762,.58).lineBetween(x+15,630,x+w-12,630).lineBetween(x+25,636,x+25,700);
      }
    }
    const pillar=left+9;
    town.fillStyle(0x313b36,1).fillRect(pillar,465,30,235);
    town.fillStyle(0xab936c,.65).fillRect(pillar-6,465,42,9).fillRect(pillar-6,620,42,10);
    front.fillStyle(0xcc9a5d,.13).fillCircle(left+275,601,49);
    front.fillStyle(0xe3af6c,.9).fillRect(left+272,593,7,16);
  }
  // A different landmark breaks the roofline in each district.
  arch(town,300,372,275,328,0x6f6c57,0x344042);
  town.fillStyle(0x888068).fillRect(278,421,30,279).fillRect(568,421,30,279);
  town.fillStyle(0x373e3a).fillRect(273,407,48,18).fillRect(560,407,48,18);
  town.lineStyle(2,0xb59970,.65).strokeEllipse(438,412,40,32);
  town.fillStyle(0x685748).fillRect(1380,582,280,14).fillRect(1411,596,8,104).fillRect(1630,596,8,104);
  town.fillStyle(0x80684d).fillTriangle(1370,581,1529,534,1671,581);
  town.lineStyle(2,0xd1ad7d,.7).lineBetween(1370,582,1671,582).lineBetween(1455,582,1529,535)
    .lineBetween(1605,582,1529,535);
  town.lineStyle(9,0x3b3730,.98).beginPath().moveTo(2680,699).lineTo(2680,445)
    .lineTo(2965,473).lineTo(2680,514).strokePath();
  town.lineStyle(2,0xa18e66,.89).lineBetween(2965,475,2965,588)
    .lineBetween(2965,588,2953,602).lineBetween(2953,602,2945,593);
  town.fillStyle(0x646558).fillEllipse(3678,672,145,46).fillRect(3606,670,144,22);
  town.fillStyle(0x343e3c).fillEllipse(3678,670,116,29);
  town.lineStyle(2,0x9cb1ac,.65).strokeEllipse(3678,670,100,20);
  town.fillStyle(0x767266).fillRect(5100,296,190,160).fillRect(5084,280,222,21);
  for(let x=5108;x<5290;x+=45)arch(town,x,320,21,60,0x908166,0x3b4443);
  town.fillStyle(0x665849).fillTriangle(5068,282,5196,211,5323,282);
  front.fillStyle(0x424948).fillRect(0,FLOOR,WIDTH,160);
  front.fillStyle(0x9e9274).fillRect(0,FLOOR,WIDTH,5);
  front.fillStyle(0x62675e,.86).fillRect(0,FLOOR+6,WIDTH,12);
  for(let x=15;x<WIDTH;x+=86){
    front.lineStyle(1.4,0x252d2e,.7).beginPath().moveTo(x,718).lineTo(x+13,754).lineTo(x+4,795).strokePath();
  }
  // The dock district is carried by the masonry bridge over the restored canal.
  front.fillStyle(0x344b4b).fillRect(2340,751,910,105);
  front.fillStyle(0x757363).fillRect(2340,720,910,27);
  for(let x=2390;x<3230;x+=225)front.fillStyle(0x4e5350).fillRect(x,740,32,100);
  for(let i=0;i<18;i++){
    const x=2364+i*48,y=773+(i*13%52);
    front.lineStyle(1.4,0xb0c1a2,.4).lineBetween(x,y,x+30,y);
  }
  return front;
}

function makeOverlay(root) {
  const overlay=document.createElement('section');
  overlay.className='city-overlay';
  overlay.setAttribute('aria-label','City exploration');
  overlay.innerHTML='<div class="city-heading"><small>The capital · After the breach</small><h1></h1><p class="city-count"></p></div><button type="button" class="city-return">Return to the Ascent</button><div class="city-discovery" aria-live="polite" hidden><strong></strong><p></p></div>';
  root.append(overlay);
  return overlay;
}

export function makeCityScene(Phaser) {
  return class AfterBreach extends Phaser.Scene {
    constructor() { super('after-breach'); }

    create(data) {
      const root=document.querySelector('#game-app');
      root.classList.add('in-capital');
      this.physics.world.setBounds(0,0,WIDTH,810);
      this.physics.resume();
      this.cameras.main.setZoom(1).setScroll(0,0).setBounds(0,-460,WIDTH,1600);
      const front=streets(this);
      const ground=this.add.rectangle(WIDTH/2,FLOOR+26,WIDTH,52).setVisible(false);
      this.physics.add.existing(ground,true);
      const ledges=ROUTES.map(([x,y,w])=>{
        const ledge=this.add.rectangle(x+w/2,y+8,w,16).setVisible(false);
        this.physics.add.existing(ledge,true);
        front.fillStyle(0x424943).fillRect(x+4,y+4,w-8,22);
        front.fillStyle(0x9d8d71).fillRect(x,y,w,5);
        front.lineStyle(1.2,0x212e2c,.65).lineBetween(x+w*.36,y+6,x+w*.36+8,y+24);
        return ledge;
      });
      this.heroes=['fire','water'].map((element,index)=>{
        const hero=this.physics.add.sprite(100+84*index,FLOOR-42,`hero-${element}`,'0').setScale(.85).setDepth(9);
        hero.body.setSize(34,77).setOffset(31,29);
        hero.setCollideWorldBounds(true).setMaxVelocity(330,950);
        this.physics.add.collider(hero,ground);
        this.physics.add.collider(hero,ledges,undefined,(player,platform)=>
          player.body.velocity.y>=0&&player.body.prev.y+player.body.height<=platform.body.top+8);
        hero.play(`${element}-idle`);
        return hero;
      });
      for(const [i,district] of DISTRICTS.entries()){
        const {site,y}=district;
        if(i<4){
          front.fillStyle(0x293331).fillTriangle(site-17,y,site-7,y-49,site+12,y)
            .fillTriangle(site-10,y,site+7,y-49,site+20,y);
          front.fillStyle(0x706653).fillEllipse(site+1,y-48,22,27);
          front.fillStyle(0x2d3330).fillEllipse(site+4,y-47,13,13);
          front.fillStyle(0xe1ba81,.19).fillCircle(site+22,y-31,18);
          front.fillStyle(0xe2ac6b,.92).fillCircle(site+22,y-31,4);
        }else{
          front.fillStyle(0x6c6757).fillRect(site-20,y-48,40,48);
          front.lineStyle(2,0xc0a375,.78).strokeRect(site-19,y-47,38,45).lineBetween(site-10,y-33,site+10,y-33);
        }
        this.add.text(site,y-76,'◆',{fontFamily:'Georgia',fontSize:'15px',color:'#efd1a0'}).setOrigin(.5).setDepth(6);
      }
      this.overlay=makeOverlay(root);
      this.heading=this.overlay.querySelector('h1');
      this.count=this.overlay.querySelector('.city-count');
      this.card=this.overlay.querySelector('.city-discovery');
      this.activeDistrict=null;
      this.activeSite=null;
      this.discovered=new Set(ledger.landmarks);
      this.solo=false;this.controlled=0;
      const mode=document.createElement("button");mode.className="city-mode";mode.textContent="Co-op · switch to Solo";this.overlay.append(mode);mode.onclick=()=>{this.solo=!this.solo;mode.textContent=this.solo?"Solo · Tab swaps wardens · switch to Co-op":"Co-op · switch to Solo";this.inputKeys.clear();};
      this.inputKeys=new Set();
      this.jumpQueue=[0,0];
      this.coyote=[0,0];
      this.motionSetting=data?.motion!==false;
      this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
      const syncMotion=()=>{this.motion=this.motionSetting&&!this.reducedMotion.matches;};
      syncMotion();
      this.motionChange=syncMotion;
      this.reducedMotion.addEventListener?.('change',this.motionChange);
      this.cityLife=addCityLife(this);
      this.cycle=addCapitalCycle(this);
      if(Array.isArray(ledger.positions)&&ledger.positions.length===2)ledger.positions.forEach((p,i)=>{if(Number.isFinite(p.x)&&Number.isFinite(p.y))this.heroes[i].setPosition(Phaser.Math.Clamp(p.x,40,WIDTH-40),Phaser.Math.Clamp(p.y,100,650));});
      const leave=()=>{
        if (!this.sys.isActive())return;
        this.scene.start('duo',{playing:false});
        this.game.events.emit('duo:city-exit');
      };
      const press=(key,down)=>{
        if(down){
          this.inputKeys.add(key);
          if(key==='w'||key==='arrowup')this.jumpQueue[this.solo?this.controlled:key==='w'?0:1]=130;
        }else this.inputKeys.delete(key);
      };
      const keydown=event=>{
        const key=event.key.toLowerCase();
        if(this.journalOpen)return;
        if(key==='tab'&&this.solo){event.preventDefault();this.controlled=1-this.controlled;this.inputKeys.clear();return;}
        if(key==='escape'){event.preventDefault();leave();return;}
        if(!['a','d','w','arrowleft','arrowright','arrowup'].includes(key))return;
        event.preventDefault();
        if(!event.repeat)press(key,true);
      };
      const keyup=event=>press(event.key.toLowerCase(),false);
      const touch=event=>press(event.detail.key,event.detail.down);
      const blur=()=>{this.inputKeys.clear();this.jumpQueue.fill(0);};
      this.overlay.querySelector('.city-return').addEventListener('click',leave);
      window.addEventListener('keydown',keydown);
      window.addEventListener('keyup',keyup);
      window.addEventListener('duo-touch',touch);
      window.addEventListener('blur',blur);
      this.events.once('shutdown',()=>{
        window.removeEventListener('keydown',keydown);
        window.removeEventListener('keyup',keyup);
        window.removeEventListener('duo-touch',touch);
        window.removeEventListener('blur',blur);
        this.reducedMotion.removeEventListener?.('change',this.motionChange);
        ledger.positions=this.heroes.map(h=>({x:h.x,y:h.y}));saveLedger();
        this.cycle.destroy();this.cityLife.destroy();
        root.classList.remove('in-capital');
        this.overlay.remove();
      });
      if(this.motion)this.cameras.main.fadeIn(450,16,25,29);
      this.showDistrict(DISTRICTS[0]);
    }

    showDistrict(district) {
      this.activeDistrict=district;
      this.heading.textContent=district.name;
      this.count.textContent=`${this.discovered.size} / ${DISTRICTS.length} city landmarks`;
    }

    update(_time,delta) {
      if(this.journalOpen){this.heroes.forEach(h=>h.setVelocity(0,0));return;}
      const dt=Math.min(delta,40);
      this.cycle.update(dt);
      this.heroes.forEach((hero,i)=>{
        const [left,right]=this.solo?i===this.controlled?['a','d']:['none','none']:i?['arrowleft','arrowright']:['a','d'];
        const direction=Number(this.inputKeys.has(right))-Number(this.inputKeys.has(left));
        const grounded=hero.body.blocked.down||hero.body.touching.down;
        this.coyote[i]=grounded?95:Math.max(0,this.coyote[i]-dt);
        this.jumpQueue[i]=Math.max(0,this.jumpQueue[i]-dt);
        hero.setVelocityX(direction*300);
        if(direction)hero.setFlipX(direction<0);
        if(this.jumpQueue[i]&&this.coyote[i]){
          hero.setVelocityY(-650);
          this.jumpQueue[i]=this.coyote[i]=0;
        }
        const element=i?'water':'fire';
        if(grounded)hero.play(`${element}-${direction?'run':'idle'}`,true);
        else{hero.anims.stop();hero.setFrame(hero.body.velocity.y<0?'10':'11');}
      });
      const [a,b]=this.heroes;
      const middle=(a.x+b.x)/2;
      const camera=this.cameras.main;
      const top=Math.min(a.body.top,b.body.top),bottom=Math.max(a.body.bottom,b.body.bottom);
      const zoom=Math.max(1440/WIDTH,Math.min(1,1250/(Math.abs(a.x-b.x)+155),690/(bottom-top+130)));
      camera.setZoom(this.motion?camera.zoom+(zoom-camera.zoom)*(1-Math.exp(-dt/160)):zoom);
      const half=720/camera.zoom;
      camera.scrollX=Phaser.Math.Clamp(middle,half,WIDTH-half)-720;
      camera.scrollY=300-300/camera.zoom;
      const district=DISTRICTS.findLast(entry=>entry.edge<=middle)??DISTRICTS[0];
      if(district!==this.activeDistrict)this.showDistrict(district);
      this.cityLife.update(dt,[a.x,b.x]);
      const near=DISTRICTS.find(entry=>this.heroes.some(hero=>
        Math.abs(hero.x-entry.site)<110&&Math.abs(hero.body.bottom-entry.y)<82));
      if(near!==this.activeSite){
        this.activeSite=near;
        this.card.hidden=!near;
        if(near){
          this.discovered.add(near.name);
          ledger.landmarks=[...this.discovered];saveLedger();
          this.card.querySelector('strong').textContent=near.label;
          this.card.querySelector('p').textContent=near.line;
          this.showDistrict(district);
        }
      }
    }
  };
}
