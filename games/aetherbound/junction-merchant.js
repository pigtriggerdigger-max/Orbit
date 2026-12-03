const STOCK = [
  { id: 'ember', name: 'Cinder Wand', detail: 'Extends the reach of Ember’s strikes.', price: 2 },
  { id: 'tide', name: 'Reedglass Wand', detail: 'Extends the reach of Tide’s strikes.', price: 2 },
  { id: 'clasp', name: 'Quickstep Clasp', detail: 'Both wardens recover from dodges 20% sooner.', price: 3 },
];
const SAVE_KEY = 'aetherbound-crossroads-v1';
const keys = new Set(STOCK.map(item => item.id));

export function junctionsFor(nodes) {
  const branches = new Map();
  for (const { parent } of nodes) {
    if (parent >= 0) branches.set(parent, (branches.get(parent) ?? 0) + 1);
  }
  return new Set([...branches].filter(([, count]) => count > 1).map(([index]) => index));
}

function readLedger(junctions) {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    return {
      cleared: new Set((saved?.cleared ?? []).filter(index => junctions.has(index))),
      owned: new Set((saved?.owned ?? []).filter(id => keys.has(id))),
    };
  } catch {
    return { cleared: new Set(), owned: new Set() };
  }
}

function freeGround(level, width) {
  const blocks = level.hazards.map(({ x, w }) => [x - 80, x + w + 80]);
  for (const { x } of [...(level.dangers ?? []), ...level.doors]) blocks.push([x - 105, x + 105]);
  if (level.moving) blocks.push([level.moving.x - 75, level.moving.x + level.moving.w + 75]);
  if (level.puzzle === 'seals') {
    for (const x of [210, 720, 1230]) blocks.push([x - 85, x + 85]);
  }
  if (level.puzzle === 'weight') {
    const x = level.crate?.plate ?? 580;
    blocks.push([x - 90, x + 90], [width - 275, width - 115]);
  }
  for (let x = 270; x < width - 130; x += 40) {
    if (!blocks.some(([left, right]) => x >= left && x <= right)) return x;
  }
  return 100;
}

function drawMerchant(ink) {
  ink.fillStyle(0x0e1518, .42).fillEllipse(0, -1, 72, 12);
  ink.fillStyle(0x3a3025).fillRoundedRect(19, -28, 28, 27, 3);
  ink.lineStyle(2, 0xa28454, .9).strokeRect(21, -25, 24, 20).lineBetween(23, -19, 43, -19);
  ink.fillStyle(0x151d1c).fillTriangle(-29, -3, -16, -54, 14, -11).fillTriangle(-24, -4, 1, -65, 25, -4);
  ink.fillStyle(0x5b5340).fillTriangle(-22, -7, -9, -51, 18, -6);
  ink.lineStyle(2, 0xb49b6d, .9).lineBetween(-18, -6, -8, -48).lineBetween(-5, -7, 0, -34);
  ink.fillStyle(0x222b26).fillEllipse(-3, -55, 29, 31);
  ink.fillStyle(0x101b1a).fillEllipse(1, -53, 18, 15);
  ink.fillStyle(0xddc08c).fillRect(-1, -55, 5, 1);
  ink.lineStyle(2, 0x9d8052).lineBetween(-29, -1, -30, -58);
  ink.fillStyle(0xc89552, .17).fillCircle(-30, -56, 19);
  ink.fillStyle(0xc89552, .8).fillRoundedRect(-35, -61, 10, 11, 2);
  ink.fillStyle(0xffd695).fillRect(-32, -59, 4, 6);
}

export function createJunctionMerchants(junctions) {
  const params = new URLSearchParams(location.search);
  const disposable = params.has('previewLevel') || params.get('playtest') === '1';
  const ledger = disposable ? { cleared: new Set(), owned: new Set() } : readLedger(junctions);
  const balance = () => ledger.cleared.size * 2 -
    STOCK.reduce((spent, item) => spent + (ledger.owned.has(item.id) ? item.price : 0), 0);
  function save() {
    if (!disposable) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ cleared: [...ledger.cleared], owned: [...ledger.owned] }));
      } catch { /* Keep this session playable when storage is unavailable. */ }
    }
  }

  function installUpgrades(scene) {
    scene.wandReach = (element, from, to) => {
      if (!ledger.owned.has(element === 'fire' ? 'ember' : 'tide')) return 0;
      const barrier = scene.barrier;
      if (barrier?.body.enable && (from < barrier.x) !== (to < barrier.x)) return 0;
      return 56;
    };
    const update = scene.combat.update;
    scene.combat.update = function (...args) {
      update.apply(this, args);
      this.wardens.forEach((warden, index) => {
        const hero = scene.heroes[index];
        if (!hero || hero.entered) return;
        if (ledger.owned.has('clasp') && warden.dodgeCooldown === 880) warden.dodgeCooldown = 704;
        if (warden.swing >= 220 || warden.swing <= 70) return;
        const { x, y } = hero.sprite.body.center;
        const edge = x + warden.facing * 144;
        if (!scene.wandReach(hero.element, x, edge)) return;
        const color = hero.element === 'fire' ? 0xf0bc82 : 0xa7dad4;
        this.ink.lineStyle(2, color, .76).lineBetween(x + warden.facing * 65, y, edge, y - 6);
        this.ink.fillStyle(color, .85).fillCircle(edge, y - 6, 3);
      });
    };
  }

  function install(scene, level, settings) {
    if (!scene.playing || !scene.combat) return null;
    installUpgrades(scene);
    if (!junctions.has(scene.index)) return null;
    const x = freeGround(level, scene.worldWidth ?? 1440);
    const art = scene.add.graphics().setDepth(8.5).setVisible(false);
    drawMerchant(art);
    const title = scene.add.text(x, 611, 'Crossroads merchant', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: '#f4deb0',
      stroke: '#101717', strokeThickness: 4,
    }).setOrigin(.5).setDepth(11).setVisible(false);
    const root = document.querySelector('#game-app');
    const prompt = document.createElement('button');
    prompt.className = 'crossroads-prompt';
    prompt.textContent = 'Trade · B';
    prompt.hidden = true;
    const dialog = document.createElement('dialog');
    dialog.className = 'crossroads-shop';
    dialog.setAttribute('aria-label', 'Crossroads merchant');
    root.append(prompt, dialog);
    let appeared = false;
    let arrival = 0;
    let near = false;

    function drawStock() {
      dialog.innerHTML = `<header><p>The traveler’s stock</p><h2>Crossroads merchant</h2><output aria-live="polite">${balance()} road marks</output></header>
        <ul>${STOCK.map(item => {
          const owned = ledger.owned.has(item.id);
          return `<li><div><strong>${item.name}</strong><small>${item.detail}</small></div>
            <button type="button" data-item="${item.id}" aria-label="${owned ? item.name + ', owned' : 'Buy ' + item.name + ' for ' + item.price + ' marks'}" ${owned || balance() < item.price ? 'disabled' : ''}>${owned ? 'Owned' : item.price + ' marks'}</button></li>`;
        }).join('')}</ul><button type="button" data-leave>Leave</button>`;
    }
    function open() {
      if (!near || scene.paused || scene.completed || scene.resetting || dialog.open) return;
      scene.keys.clear();
      scene.buffered.clear();
      scene.released.clear();
      scene.physics.pause();
      drawStock();
      dialog.showModal();
    }
    const onKey = event => {
      if (dialog.open) {
        if (event.key === 'Escape' || event.key.toLowerCase() === 'b') {
          event.preventDefault();
          dialog.close();
        } else if (event.key !== 'Tab' && event.key !== 'Enter' && event.key !== ' ') {
          event.preventDefault();
        }
        event.stopImmediatePropagation();
      } else if (event.key.toLowerCase() === 'b' && near && !event.repeat) {
        event.preventDefault();
        open();
      }
    };
    prompt.addEventListener('click', open);
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-leave]')) return dialog.close();
      const item = STOCK.find(({ id }) => id === event.target.closest('[data-item]')?.dataset.item);
      if (!item || ledger.owned.has(item.id) || balance() < item.price) return;
      ledger.owned.add(item.id);
      save();
      drawStock();
      dialog.querySelector('[data-leave]').focus();
    });
    dialog.addEventListener('close', () => {
      if (!scene.paused && !scene.completed && !scene.resetting) scene.physics.resume();
      root.focus();
    });
    window.addEventListener('keydown', onKey, true);
    scene.events.once('shutdown', () => {
      window.removeEventListener('keydown', onKey, true);
      prompt.remove();
      dialog.remove();
    });

    return {
      get trading() { return dialog.open; },
      update(dt) {
        if (scene.paused || scene.resetting || scene.completed) {
          prompt.hidden = true;
          return;
        }
        if (!appeared) {
          if (scene.combat.introActive || !scene.combat.victoryReady ||
              scene.combat.enemies.some(enemy => enemy.hp > 0)) return;
          appeared = true;
          ledger.cleared.add(scene.index);
          save();
          art.setVisible(true);
          title.setVisible(true);
        }
        const motion = settings.settings.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
        arrival = motion ? Math.min(1, arrival + dt / 450) : 1;
        art.setPosition(x - (1 - arrival) * 35, 700).setAlpha(arrival);
        near = scene.heroes.some(hero => !hero.entered &&
          Math.abs(hero.sprite.x - x) < 115 && Math.abs(hero.sprite.body.bottom - 700) < 65);
        prompt.hidden = !near;
      },
    };
  }
  return { install };
}
