// Treat Patrol: the playing board. TP.mountBoard(canvas, api) draws the game and handles touch, mouse and keys.
(function () {
  const TP = (window.TP = window.TP || {});
  const INK = '#4a2b29', CORAL = '#ff9d8a', BUTTER = '#ffe08a', TOMATO = '#ec4a36', TAU = Math.PI * 2;
  const FONT = '"Sniglet", "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif';
  const PR = { yarn: '#ff8f7a', snow: '#ffffff', bone: '#fff3dc', water: '#7fd3ee', star: '#ffd34f', moon: '#fff0b0', shuriken: '#b9c4c9', stick: '#c98d56', coin: '#ffd34f', laser: '#ec4a36', royal: '#ffd34f', zap: '#fff07a', perfume: '#ffc2cf', bark: '#ff9d8a', howl: '#a9dcf2', slash: '#ffffff', roller: '#ff8a76', sun: '#ffd34f', squeak: '#ffb35c', caramel: '#d98a45', tennis: '#d6ee6e', wave: '#8adcf5', rocket: '#ff9d5c', meteor: '#ffc46b', cannon: '#d9d3dd', soup: '#ffcf8a', frost: '#9fe0f5', roar: '#ffb35c', flame: '#ff9a3d' };
  const PUDDLE = { perfume: ['#ffb3c4', '#ffd3dc', '#ffe3e9'], caramel: ['#c9702a', '#e29a4e', '#f5c484'], soup: ['#f0a848', '#ffcf8a', '#fff0d0'], smoke: ['#6f6488', '#9a8fb0', '#d6cfe4'] };
  const POWER = { captain: ['#ffd34f', 'star'], luna: ['#fff0a8', 'star'], bark: ['#dfeaf0', 'spark'], shadow: ['#b8aed0', 'fluff'], queen: ['#ffd34f', 'heart'], sue: ['#7fd8f5', 'bubble'], miso: ['#ffb46a', 'bubble'], puff: ['#a9e6fa', 'ice'], ryu: ['#ff8a3a', 'fire'] };
  const FOE = { roomba: '#c9d3d6', duck: '#ffd94f', cucumber: '#7fbf56', balloon: '#ff7d6b', umbrella: '#5cc0b8', vacuum: '#ec7a5c', vet: '#ffffff', boss: '#ec4a36', bigduck: '#ffd94f', pickle: '#7fbf56', thunder: '#8d94bd' };
  const PARTY = ['#ff9d8a', '#ffe08a', '#ec4a36', '#8fd0c4', '#ffffff', '#a9dc72'];
  const WASH = { howl: '#ffe08a', freeze: '#d3f1fb', charge: '#ffd0bd', strike: '#4a2b29', treats: '#ffe9a8', volley: '#cfd6e6', feast: '#ffe0b0', shrink: '#d9c8f5', blaze: '#ffb27a' };
  const MAXP = 170, MAXM = 36, MAXT = 14, MOVE = 8; // particles, marks, texts, pixels before a press becomes a drag
  const DOT = 0, STAR = 1, FLUFF = 2, PAPER = 3, HEART = 4, SPARK = 5, COIN = 6, NOTE = 7, PAW = 8, SHARD = 9, FLAME = 10, BUBBLE = 11;
  const BITS = { fluff: FLUFF, star: STAR, note: NOTE, paw: PAW, ice: SHARD, fire: FLAME, spark: SPARK, bubble: BUBBLE, heart: HEART, conf: PAPER, coin: COIN };
  const RAIN = ['#ff6fa8', '#4fd3e8', '#ffd34f', '#9fe07a', '#c79bff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // shape helpers: they only add to the current path
  function starPath(ctx, x, y, r, rot, n, inner) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, q = i & 1 ? r * inner : r;
      if (i) ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.closePath();
  }
  function heartPath(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * .85);
    ctx.bezierCurveTo(x - r * 1.5, y - r * .15, x - r * .8, y - r * 1.15, x, y - r * .35);
    ctx.bezierCurveTo(x + r * .8, y - r * 1.15, x + r * 1.5, y - r * .15, x, y + r * .85);
    ctx.closePath();
  }
  function roundPath(p, x, y, w, h, r) {
    p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r);
    p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath();
  }

  TP.mountBoard = function (canvas, api) {
    api = api || {};
    const W = TP.W, H = TP.H, ctx = canvas.getContext('2d'), box = canvas.parentElement;
    const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let g = null, s = 0, ox = 0, oy = 0, cw = 0, ch = 0, dpr = 1, T = 0, dead = false;
    let ground = null, groundDirty = true, frame = null;
    let placing = null, selected = null;
    let hover = null;            // mouse position over the board {x,y} in canvas pixels
    let press = null;            // the active pointer, see begin()
    let cur = { c: 4, r: 5, on: false };
    let shake = 0, washCol = '', washT = 0, washLen = 1, washA = 0, party = 0, rain = 0;
    let busy = null, busyS = 0, freeCount = -1, freeFor = null;
    const glide = { x: 0, y: 0, on: false }; // where the dragged pet is shown
    const anims = new Map();     // pet id -> {k:'place'|'up', t}
    const ents = [], marks = [], texts = [];
    const parts = Array.from({ length: MAXP }, () => ({ on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, life: 1, r: 0, a: 0, va: 0, col: '' }));
    let pi = 0, live = 0;
    const petO = { t: 0, face: 1, atk: 0, lv: 1, v: '' }, foeO = { t: 0, dir: 0, hit: 0, slow: false, stun: false };

    // ---------- setup ----------
    const css = canvas.style;
    if (box && getComputedStyle(box).position === 'static') box.style.position = 'relative';
    css.position = 'absolute'; css.left = css.top = '0'; css.display = 'block'; css.outline = 'none';
    css.touchAction = 'none'; css.userSelect = css.webkitUserSelect = 'none'; css.webkitTouchCallout = 'none'; css.webkitTapHighlightColor = 'transparent';
    canvas.tabIndex = 0;
    if (!canvas.getAttribute('aria-label')) canvas.setAttribute('aria-label', 'Game board. Use the arrow keys to move and Enter to place or pick a pet.');

    // a small floating pet for the part of a drag that happens outside the board canvas
    const float = document.createElement('canvas');
    float.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:9999;display:none';
    float.setAttribute('aria-hidden', 'true');
    document.body.appendChild(float);
    let floatK = '', floatS = 0;

    function resize() {
      if (dead || !box) return;
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (w !== cw || h !== ch || d !== dpr || !s) {
        cw = w; ch = h; dpr = d;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        css.width = w + 'px'; css.height = h + 'px';
        s = Math.max(8, Math.floor(Math.min((w - 20) / W, (h - 20) / H) * dpr) / dpr);
        ox = Math.round((w - s * W) / 2 * dpr) / dpr; oy = Math.round((h - s * H) / 2 * dpr) / dpr;
        frame = new Path2D(); roundPath(frame, 0, 0, W * s, H * s, s * .34);
        groundDirty = true; freeFor = null;
      }
      if (g) draw(0);
    }
    function paintGround() {
      groundDirty = false;
      if (!ground) ground = document.createElement('canvas');
      ground.width = Math.round(W * s * dpr); ground.height = Math.round(H * s * dpr);
      const c = ground.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      TP.paintBoard(c, g.level, s, { props: g.props, spots: g.spots });
    }

    // ---------- rules ----------
    // a point on the screen as the place of a pet standing with its middle there
    const cellAt = (x, y) => { const c = (x - ox) / s - .5, r = (y - oy) / s - .5; return c >= -.5 && r >= -.5 && c < W - .5 && r < H - .5 ? { c, r } : null; };
    const settle = (k, q) => (q && TP.nearSpot(g, q.c, q.r)) || q; // slides to the closest free spot
    const petAt = (c, r, reach = .55) => { let best = null, near = reach; for (const p of g.pets) { const d = Math.hypot(p.c - c, p.r - r); if (d < near) { near = d; best = p; } } return best; };
    function badReason(k, c, r) {
      const why = TP.spotTrouble(g, c, r); if (why) return why;
      if (TP.isHero(k) && g.pets.some(p => TP.isHero(p.k))) return 'hero';
      return 'coins';
    }
    function pick(p) {
      if (selected === p) return;
      selected = p;
      if (api.onPick) api.onPick(p);
    }
    function tryPlace(cell) {
      const k = placing;
      if (g.over) return;
      cell = settle(k, cell);
      if (TP.canPlace(g, k, cell.c, cell.r)) {
        placing = null; hover = null; // cleared first, so the app may select again inside onPlace
        if (api.onPlace) api.onPlace(k, cell.c, cell.r);
      } else {
        addMark('no', cell.c + .5, cell.r + .5, .3, .35, TOMATO);
        if (api.onBadPlace) api.onBadPlace(badReason(k, cell.c, cell.r));
      }
    }
    function act(cell) { // a tap or Enter on a cell
      if (placing) return tryPlace(cell); // while placing, a tap always places: next to a friend is fine
      const p = petAt(cell.c, cell.r), near = p ? Math.hypot(p.c - cell.c, p.r - cell.r) : .6;
      const o = g.over ? null : g.props.find(o => Math.hypot(o.c - cell.c, o.r - cell.r) < near);
      if (o) { pick(null); if (api.onProp) api.onProp(o); return; }
      if (p) { placing = null; if (selected === p) { if (api.onPick) api.onPick(p); } else pick(p); }
      else { pick(null); if (api.onProp) api.onProp(null); }
    }

    // ---------- pointers ----------
    const local = e => { const b = canvas.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    function begin(e, tray) {
      if (press) end();
      const p = local(e);
      press = { id: e.pointerId, tray, touch: e.pointerType === 'touch', sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, x: p.x, y: p.y, moved: false, lift: 0 };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    }
    function end() {
      const id = press && press.id;
      press = null; float.style.display = 'none';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      try { if (id != null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id); } catch (e) { /* already gone */ }
    }
    // the ghost rides about one cell above a finger so it stays visible
    const liftOf = p => p.touch && p.moved ? s * 1.05 : 0;
    const spot = p => cellAt(p.x, p.y - liftOf(p));
    function track(e) {
      const p = local(e);
      press.x = p.x; press.y = p.y; press.cx = e.clientX; press.cy = e.clientY;
      if (!press.moved && Math.hypot(e.clientX - press.sx, e.clientY - press.sy) >= MOVE) {
        press.moved = true;
        // from here the canvas owns the pointer, so a redrawn tray card cannot end the drag
        try { canvas.setPointerCapture(press.id); } catch (err) { /* synthetic or finished pointer */ }
      }
    }
    function onMove(e) { if (press && e.pointerId === press.id) { track(e); if (press.moved && e.cancelable) e.preventDefault(); } }
    function onUp(e) {
      if (!press || e.pointerId !== press.id) return;
      track(e);
      const p = press, cell = spot(p);
      end();
      if (!g || !s) return;
      if (p.tray) { if (p.moved && cell && placing) tryPlace(cell); return; }
      if (!cell) return;
      if (!p.moved) act(cell);
      else if (placing) tryPlace(cell);
      if (p.touch) hover = null;
    }
    function onCancel(e) { if (press && e.pointerId === press.id) end(); }
    function onDown(e) {
      if (!g || !s || press || (e.pointerType === 'mouse' && e.button !== 0)) return;
      cur.on = false;
      begin(e, false);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    }
    function onHover(e) { if (e.pointerType === 'mouse') { hover = local(e); cur.on = false; } }
    const onLeave = () => { hover = null; };
    const onMenu = e => e.preventDefault();

    // ---------- keyboard ----------
    const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    function onKey(e) {
      if (!g || e.altKey || e.ctrlKey || e.metaKey) return;
      const d = DIRS[e.key];
      if (d) {
        if (cur.on) { const q = e.shiftKey ? .1 : .5; cur.c = clamp(Math.round((cur.c + d[0] * q) * 10) / 10, 0, W - 1); cur.r = clamp(Math.round((cur.r + d[1] * q) * 10) / 10, 0, H - 1); }
        cur.on = true; hover = null; e.preventDefault();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (cur.on) act(cur); else cur.on = true;
      } else if (e.key === 'Escape' && (placing || selected || press)) {
        if (press) end();
        placing = null; selected = null;
        if (api.onPick) api.onPick(null);
        e.preventDefault(); e.stopPropagation();
      }
    }
    const onFocus = () => { try { if (canvas.matches(':focus-visible') && !press) cur.on = true; } catch (e) { /* older browser */ } };
    const onBlur = () => { cur.on = false; };
    const L = { pointerdown: onDown, pointermove: onHover, pointerleave: onLeave, contextmenu: onMenu, keydown: onKey, focus: onFocus, blur: onBlur };
    for (const k in L) canvas.addEventListener(k, L[k]);

    // ---------- effects ----------
    function part(k, x, y, vx, vy, life, r, col, grav) {
      const p = parts[pi]; pi = (pi + 1) % MAXP;
      p.on = true; p.k = k; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = 0; p.life = life; p.r = r; p.col = col; p.g = grav || 0;
      p.a = rnd(0, TAU); p.va = rnd(-5, 5);
    }
    function spray(k, n, x, y, speed, life, r, col, grav) {
      const a0 = rnd(0, TAU);
      for (let i = 0; i < n; i++) {
        const a = a0 + i * TAU / n + rnd(-.3, .3), v = speed * rnd(.6, 1.1);
        part(k, x, y, Math.cos(a) * v, Math.sin(a) * v, life * rnd(.75, 1.1), r * rnd(.75, 1.15), col, grav);
      }
    }
    function addMark(k, x, y, r, life, col, extra) {
      if (marks.length >= MAXM) marks.shift();
      marks.push({ k, x, y, r, t: 0, life, col, e: extra });
    }
    function addText(str, x, y, col, size) {
      if (texts.length >= MAXT) texts.shift();
      for (const o of texts) if (o.t < .25 && Math.abs(o.x - x) < .6 && Math.abs(o.y - y) < .35) y -= .36; // keep neighbours readable
      texts.push({ str, x: clamp(x, .6, W - .6), y: Math.max(.7, y), t: 0, col, size });
    }
    function wash(col, a, len) { if (!mq.matches) { washCol = col; washA = a; washT = washLen = len; } }
    const sfx = n => { if (TP.sfx) TP.sfx(n); };
    const heroPet = () => g.pets.find(p => TP.isHero(p.k));
    const bowlAt = i => { const p = g.paths[i].pts; return p[p.length - 1]; };

    function onFx(e) {
      const x = e.x, y = e.y, calm = live > MAXP * .6; // skip the small stuff when it gets crowded
      const L = e.v && TP.look ? TP.look(e.v) : null; // a pet on an upgrade path has its own colors, bits and rays
      if (L && lookFx(e, L, x, y, calm)) return;
      switch (e.k) {
        case 'hit':
          if (!calm) spray(DOT, 3, x, y, 1.6, .24, .055, PR[e.pr] || '#fff');
          sfx(TP.shotSound(e.pr)); break;
        case 'burst':
          if (e.pr === 'shuriken') addMark('cut', x, y, .8, .35, '#ffffff', Math.random() < .5 ? .75 : 2.35); // hero strikes
          else addMark('burst', x, y, e.r || .7, .28, PR[e.pr] || '#fff');
          if (!calm) spray(e.pr === 'snow' || e.pr === 'bone' ? FLUFF : STAR, 5, x, y, (e.r || .7) * 2.6, .34, .1, PR[e.pr] || '#fff');
          sfx(TP.shotSound(e.pr)); break;
        case 'pulse':
          addMark(e.pr === 'slash' ? 'slash' : 'pulse', x, y, e.r || 1.7, e.pr === 'howl' ? .55 : .38, PR[e.pr] || CORAL);
          sfx(TP.shotSound(e.pr)); break;
        case 'beam':
          addMark('beam', x, y, e.wide ? 1 : 0, e.wide ? .3 : .2, PR[e.pr] || TOMATO, [e.x2, e.y2]);
          if (!calm) spray(SPARK, 3, e.x2, e.y2, 1.5, .28, .12, PR[e.pr] || TOMATO);
          sfx(TP.shotSound(e.pr)); break;
        case 'chain': {
          const pts = (e.pts || []).map(p => Array.isArray(p) ? p : [p.x, p.y]);
          if (pts.length > 1) addMark('chain', x, y, 0, .24, PR.zap, pts);
          sfx(TP.shotSound(e.pr)); break;
        }
        case 'pop': {
          const k = e.foe && e.foe.k || e.foe, big = TP.FOES[k] && TP.FOES[k].boss ? 2.4 : k === 'vacuum' ? 1.4 : 1;
          addMark('puff', x, y, .5 * big, .26, '#ffffff');
          spray(FLUFF, calm ? 2 : 4, x, y, 1.5 * big, .45, .13 * big, FOE[k] || '#fff');
          spray(STAR, calm ? 1 : big > 2 ? 12 : 3, x, y, 2.4 * big, .5, .12 * Math.sqrt(big), '#ffd34f', 2);
          sfx('pop'); break;
        }
        case 'immune': addText('immune', x, y - .45, '#ffffff', .27); break;
        case 'coin': addText('+' + e.n, x, y - .3, BUTTER, .36); sfx('coin'); break;
        case 'kept': addText('saved', x, y - .8, '#c9f0a8', .4); sfx('tap'); break;
        case 'leak':
          if (!mq.matches) shake = .3;
          wash(TOMATO, .16, .3);
          addText('-' + (e.n || 1), x, y - .8, '#ff8b78', .46);
          spray(HEART, 4, x, y - .2, 1.6, .6, .12, TOMATO, 1.5);
          sfx('leak'); break;
        case 'place': {
          const p = e.pet && typeof e.pet === 'object' ? e.pet : g.pets.find(q => q.id === e.pet);
          if (p) anims.set(p.id, { k: 'place', t: 0 });
          addMark('puff', x, y + .3, .55, .3, '#ffffff');
          spray(FLUFF, 6, x, y + .3, 1.5, .4, .1, '#ffffff');
          sfx('place'); if (p) sfx(TP.def(p.k).sp === 'cat' ? 'meow' : 'woof'); break; // everyone says hello
        }
        case 'upgrade': {
          const p = e.pet && typeof e.pet === 'object' ? e.pet : g.pets.find(q => q.id === e.pet);
          if (p) anims.set(p.id, { k: 'up', t: 0 });
          addMark('pulse', x, y, .8, .45, BUTTER);
          for (let i = 0; i < 9; i++) part(SPARK, x + rnd(-.45, .45), y + rnd(-.1, .4), 0, rnd(-1.5, -.6), rnd(.45, .8), rnd(.1, .18), i % 3 ? '#ffd34f' : '#ffffff');
          sfx('upgrade'); break;
        }
        case 'clear': groundDirty = true; spray(COIN, 4, x, y, 1.8, .5, .1, '#ffd34f', 4); addMark('puff', x, y, .75, .4, '#ffffff'); addMark('puff', x - .2, y + .15, .5, .5, '#fff1d8'); sfx('sell'); break;
        case 'sell': spray(COIN, 5, x, y, 1.8, .5, .11, '#ffd34f', 4); addMark('puff', x, y, .5, .3, '#ffffff'); sfx('sell'); break;
        case 'heal': if (!calm) part(HEART, x + rnd(-.2, .2), y - .3, 0, -.7, .6, .1, '#8fce6a'); break;
        case 'heroUp': {
          anims.set(e.pet.id, { k: 'up', t: 0 }); addText('Level ' + e.n, x, y - .6, BUTTER, .42);
          const big = TP.HEROSKILLS[e.pet.k].some(q => q.at === e.n); addMark('pulse', x, y, big ? 1.8 : 1, big ? .7 : .45, BUTTER);
          for (let i = 0; i < (big ? 16 : 7); i++) part(i % 3 ? SPARK : STAR, x + rnd(-.45, .45), y + rnd(-.1, .4), rnd(-.4, .4), rnd(-1.7, -.6), rnd(.5, .9), rnd(.1, .19), i % 2 ? '#ffd34f' : '#ffffff');
          sfx(big ? 'unlock' : 'upgrade'); break;
        }
        case 'blast': {
          const [col, fx] = POWER[e.h];
          if (!mq.matches) shake = .22;
          e.at.forEach(([a, b]) => {
            addMark('burst', a, b, e.r, .5, col); addMark('pulse', a, b, e.r * 1.2, .7, col); addMark('art', a, b, e.r, .75, col, TP.POWERART[e.h]);
            for (let i = 0; i < 12; i++) spray(i % 4 ? BITS[fx] : SPARK, 1, a, b, e.r * 2.6, .7, .17, i % 3 ? col : '#ffffff');
          });
          wash(col, .28, .35); sfx('ability'); break;
        }
        case 'ability': ability(e); sfx('ability'); break;
        case 'wave': sfx('wave'); break;
        case 'waveEnd': if (e.bonus) { const b = bowlAt(0); addText('+' + e.bonus, b[0], b[1] - .9, BUTTER, .5); } sfx('coin'); break;
        case 'bossIn':
          if (!mq.matches) shake = .22;
          addMark('pulse', clamp(x, .5, W - .5), clamp(y, .5, H - .5), 2.4, .7, TOMATO);
          sfx('boss'); break;
        case 'bossAct':
          addText({ boss: 'Vroom!', bigduck: 'Quack!', pickle: 'Charge!', thunder: 'Boom!' }[e.foe] || '!', x, y - 1, BUTTER, .55);
          addMark('pulse', x, y, e.r, .6, e.foe === 'thunder' ? '#c8cdf0' : TOMATO);
          if (e.foe === 'thunder') { if (!calm) spray(SPARK, 10, x, y, 3, .6, .16, '#ffd34f'); wash('#dfe3ff', .35, .3); }
          sfx('boom'); break;
        case 'win': if (!mq.matches) party = 1.6; sfx('win'); break;
        case 'lose': wash(INK, .3, .9); sfx('lose'); break;
      }
    }
    const tone = L => L.rain ? RAIN[Math.random() * RAIN.length | 0] : L.col;
    function lookFx(e, L, x, y, calm) {
      const bit = BITS[L.fx], big = L.t > 2, n = calm ? 0 : L.t;
      if (e.k === 'hit') { for (let i = 0; i < Math.min(3, 1 + n); i++) spray(bit, 1, x, y, 1.7, .34, .07 + L.t * .012, tone(L)); sfx(TP.shotSound(e.pr)); return true; }
      if (e.k === 'burst') {
        const r = e.r || .7;
        addMark('burst', x, y, r, .3, L.col); if (big) addMark('pulse', x, y, r * 1.1, .4, L.t > 3 ? '#ffffff' : L.col);
        for (let i = 0; i < 3 + n; i++) spray(calm ? DOT : bit, 1, x, y, r * 2.8, .42, .1 + L.t * .012, tone(L));
        sfx(TP.shotSound(e.pr)); return true;
      }
      if (e.k === 'pulse') {
        const r = e.r || 1.7;
        addMark('pulse', x, y, r, .42 + L.t * .04, L.col); if (big) addMark('pulse', x, y, r * .62, .5, '#ffffff');
        spray(bit, calm ? 4 : 6 + L.t, x, y, r * 2.9, .55, .12 + L.t * .015, L.col); if (L.t > 3 && !calm) spray(SPARK, 5, x, y, r * 2.2, .5, .15, '#ffffff');
        sfx(TP.shotSound(e.pr)); return true;
      }
      if (e.k === 'beam') {
        const d = Math.hypot(e.x2 - x, e.y2 - y) || 1, q = Math.min(.42, d * .5) / d, c = tone(L);
        addMark('beam', x + (e.x2 - x) * q, y + (e.y2 - y) * q, e.wide ? 1 : 0, (e.wide ? .32 : .22) + L.t * .02, c, [e.x2, e.y2, L.beam, L.t]);
        if (L.t > 2) addMark('burst', e.x2, e.y2, .3 + L.t * .06, .26, c);
        if (!calm) spray(bit, 2 + L.t, e.x2, e.y2, 1.9, .38, .1 + L.t * .012, c);
        sfx(TP.shotSound(e.pr)); return true;
      }
      if (e.k === 'chain') {
        const pts = e.pts || []; if (pts.length > 1) addMark('chain', x, y, L.chain, .2 + L.t * .03, L.col, pts);
        if (!calm) for (const p of pts.slice(1, 5)) spray(SPARK, 2, p[0], p[1], 1.6, .32, .1 + L.t * .01, L.col);
        sfx(TP.shotSound(e.pr)); return true;
      }
      if (e.k === 'coin' && !calm) spray(bit, 3 + L.t, x, y - .2, 2, .6, .1 + L.t * .012, L.col, 2.5);
      return false;
    }
    function ability(e) {
      const h = heroPet(), x = h ? h.c + .5 : W / 2, y = h ? h.r + .5 : H / 2, ab = e.ab;
      wash(WASH[ab] || BUTTER, ab === 'strike' ? .34 : .5, ab === 'freeze' ? .8 : .55);
      if (h) anims.set(h.id, { k: 'up', t: 0 });
      if (ab === 'howl') { for (let i = 0; i < 3; i++) addMark('pulse', x, y, 9 - i * 2.4, .8, i & 1 ? '#ffffff' : '#ffd34f'); }
      else if (ab === 'freeze') { addMark('pulse', x, y, 9, .8, '#bfe9f7'); for (let i = 0; i < 26; i++) part(SPARK, rnd(0, W), rnd(0, H), 0, rnd(.2, .7), rnd(.6, 1.2), rnd(.1, .2), i & 1 ? '#ffffff' : '#a9dcf2'); }
      else if (ab === 'charge') { addMark('slash', x, y, 3.4, .5, '#ffffff'); addMark('pulse', x, y, 9, .6, CORAL); }
      else if (ab === 'treats') { addMark('pulse', x, y, 9, .8, BUTTER); rain = 1.1; }
      else if (ab === 'feast') { addMark('pulse', x, y, 9, .8, '#ffcf8a'); for (let i = 0; i < 18; i++) part(HEART, x + rnd(-1.5, 1.5), y + rnd(-1, .5), rnd(-1.5, 1.5), rnd(-2.6, -1), rnd(.7, 1.2), rnd(.1, .2), i & 1 ? CORAL : TOMATO); }
      else if (ab === 'shrink') { for (let i = 0; i < 3; i++) addMark('pulse', x, y, 9 - i * 2.4, .7, i & 1 ? '#ffffff' : '#b79be8'); }
      else if (ab === 'volley') { addMark('burst', x, y, 1.3, .4, '#ffffff'); addMark('pulse', x, y, 6, .6, '#8b93ad'); }
      else if (ab === 'blaze') { addMark('pulse', x, y, 9, .8, '#ff7a33'); for (let i = 0; i < 26; i++) part(DOT, rnd(0, W), rnd(H * .3, H), 0, rnd(-1.4, -.5), rnd(.7, 1.3), rnd(.08, .17), i & 1 ? '#ffd34f' : '#ff7a33'); }
    }

    // ---------- drawing ----------
    function drawParts(dt) {
      live = 0;
      ctx.lineJoin = 'round';
      for (const p of parts) {
        if (!p.on) continue;
        p.t += dt;
        if (p.t >= p.life) { p.on = false; continue; }
        live++;
        const drag = 1 - Math.min(1, dt * (p.k === PAPER || p.k === COIN ? .4 : 3));
        p.vx *= drag; p.vy = p.vy * drag + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        const q = p.t / p.life, x = p.x * s, y = p.y * s, r = p.r * s * (q < .6 ? 1 : 1 - (q - .6) / .4);
        if (r < .3) continue;
        ctx.fillStyle = p.col;
        if (p.k === PAPER) {
          const c = Math.cos(p.a), n = Math.sin(p.a), f = Math.cos(p.a * 1.7) * .5;
          ctx.beginPath(); ctx.moveTo(x - c * r - n * r * f, y - n * r + c * r * f); ctx.lineTo(x + c * r - n * r * f, y + n * r + c * r * f);
          ctx.lineTo(x + c * r + n * r * f, y + n * r - c * r * f); ctx.lineTo(x - c * r + n * r * f, y - n * r - c * r * f); ctx.closePath(); ctx.fill();
          continue;
        }
        if (p.k === STAR) starPath(ctx, x, y, r, p.a, 5, .5);
        else if (p.k === SPARK) starPath(ctx, x, y, r, 0, 4, .34);
        else if (p.k === HEART) heartPath(ctx, x, y, r);
        else if (p.k === FLUFF) {
          ctx.beginPath();
          for (let i = 0; i < 3; i++) { const a = p.a + i * TAU / 3, fx = x + Math.cos(a) * r * .55, fy = y + Math.sin(a) * r * .55; ctx.moveTo(fx + r * .7, fy); ctx.arc(fx, fy, r * .7, 0, TAU); }
          ctx.fill(); continue;
        } else if (p.k === NOTE) {
          ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + r * .7); ctx.lineTo(x, y - r); ctx.lineTo(x + r * .8, y - r * .6); ctx.strokeStyle = INK; ctx.lineWidth = r * .75; ctx.stroke(); ctx.strokeStyle = p.col; ctx.lineWidth = r * .36; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(x - r * .35, y + r * .75, r * .55, r * .42, -.3, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = r * .4; ctx.stroke(); ctx.fill(); continue;
        } else if (p.k === PAW) {
          ctx.beginPath(); ctx.ellipse(x, y + r * .3, r * .7, r * .55, 0, 0, TAU);
          for (let i = 0; i < 3; i++) { const fx = x + (i - 1) * r * .68, fy = y - r * (i === 1 ? .75 : .45); ctx.moveTo(fx + r * .3, fy); ctx.arc(fx, fy, r * .3, 0, TAU); }
          ctx.strokeStyle = INK; ctx.lineWidth = r * .5; ctx.stroke(); ctx.fill(); continue;
        } else if (p.k === BUBBLE) {
          ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, r * .28); ctx.stroke(); continue;
        } else if (p.k === SHARD) {
          const c = Math.cos(p.a), n = Math.sin(p.a); ctx.beginPath(); ctx.moveTo(x + c * r * 1.3, y + n * r * 1.3); ctx.lineTo(x - n * r * .55, y + c * r * .55); ctx.lineTo(x - c * r * 1.3, y - n * r * 1.3); ctx.lineTo(x + n * r * .55, y - c * r * .55); ctx.closePath();
        } else if (p.k === FLAME) {
          ctx.beginPath(); ctx.moveTo(x, y - r * 1.4); ctx.quadraticCurveTo(x + r * 1.3, y + r * .1, x + r * .5, y + r * .8); ctx.quadraticCurveTo(x, y + r * 1.2, x - r * .5, y + r * .8); ctx.quadraticCurveTo(x - r * 1.3, y + r * .1, x, y - r * 1.4); ctx.closePath();
        } else if (p.k === COIN) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.5, r * Math.abs(Math.cos(p.a))), r, 0, 0, TAU); }
        else { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
        if (p.k !== DOT) { ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * .05); ctx.stroke(); }
        ctx.fill();
      }
    }
    function drawMarks(dt) {
      ctx.lineCap = ctx.lineJoin = 'round';
      for (let i = marks.length - 1; i >= 0; i--) {
        const m = marks[i];
        m.t += dt;
        if (m.t >= m.life) { marks.splice(i, 1); continue; }
        const q = m.t / m.life, e = 1 - (1 - q) * (1 - q), x = m.x * s, y = m.y * s, r = Math.max(.1, m.r * s * (.25 + .75 * e));
        ctx.globalAlpha = 1 - q * q; ctx.strokeStyle = ctx.fillStyle = m.col;
        if (m.k === 'pulse') {
          ctx.lineWidth = s * .16 * (1 - q) + 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
          ctx.globalAlpha *= .6; ctx.lineWidth *= .6; ctx.beginPath(); ctx.arc(x, y, r * .7, 0, TAU); ctx.stroke();
          ctx.globalAlpha = (1 - q) * .16; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        } else if (m.k === 'puff' || m.k === 'burst') {
          ctx.globalAlpha *= m.k === 'puff' ? .75 : .5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1 - q; ctx.lineWidth = s * .07; ctx.strokeStyle = '#fff'; ctx.stroke();
        } else if (m.k === 'slash') {
          const a = -2.2 + e * 4.4; ctx.lineWidth = s * .2 * (1 - q) + 1;
          for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(x, y, m.r * s * .82, a + j * Math.PI - 1.1, a + j * Math.PI); ctx.stroke(); }
        } else if (m.k === 'beam') {
          const bw = m.e[2] || 1; ctx.lineWidth = s * (m.r ? .42 : .17) * bw * (1 - q) + 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(m.e[0] * s, m.e[1] * s); ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = s * (m.r ? .16 : .06) * bw * (1 - q) + .5; ctx.stroke();
          if (m.e[3] > 2) for (let j = 1; j < 5; j++) { const u = (j / 5 + q * .3) % 1; starPath(ctx, x + (m.e[0] * s - x) * u, y + (m.e[1] * s - y) * u, s * .12 * (1 - q), q * 3 + j, 4, .4); ctx.fillStyle = '#fff'; ctx.fill(); }
        } else if (m.k === 'chain') {
          ctx.beginPath();
          const step = Math.floor(m.t * 30);
          for (let j = 0; j < m.e.length; j++) {
            const b = m.e[j];
            if (!j) { ctx.moveTo(b[0] * s, b[1] * s); continue; }
            const a = m.e[j - 1], dx = b[0] - a[0], dy = b[1] - a[1];
            for (let n = 1; n < 4; n++) { const w = Math.sin((n + j * 5 + step) * 12.9) * .13; ctx.lineTo((a[0] + dx * n / 4 - dy * w) * s, (a[1] + dy * n / 4 + dx * w) * s); }
            ctx.lineTo(b[0] * s, b[1] * s);
          }
          const cw = m.r || 1; ctx.strokeStyle = INK; ctx.lineWidth = s * (.08 + .07 * cw); ctx.stroke(); ctx.strokeStyle = m.col; ctx.lineWidth = s * .08 * cw; ctx.stroke(); if (cw > 1.1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .03 * cw; ctx.stroke(); }
        } else if (m.k === 'cut') {
          const c = Math.cos(m.e) * m.r * s * e, n = Math.sin(m.e) * m.r * s * e;
          ctx.beginPath(); ctx.moveTo(x - c, y - n); ctx.lineTo(x + c, y + n); ctx.lineWidth = s * .15 * (1 - q) + 1; ctx.stroke();
        } else if (m.k === 'art') { // the big thing of a hero power drops in, squashes and fades
          const land = Math.min(1, q * 4), drop = mq.matches ? 0 : (1 - land * land) * 2.2 * s, sq = q > .25 && q < .45 ? 1 - Math.sin((q - .25) / .2 * Math.PI) * .18 : 1;
          ctx.globalAlpha = q > .7 ? (1 - q) / .3 : 1; ctx.save(); ctx.translate(x, y - drop); ctx.scale(2 - sq, sq); TP.drawArt(ctx, m.e, 0, 0, m.r * s * .95); ctx.restore(); ctx.lineCap = ctx.lineJoin = 'round';
        } else if (m.k === 'no') {
          const d = s * .2; ctx.lineWidth = s * .12; ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    function drawTexts(dt) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
      for (let i = texts.length - 1; i >= 0; i--) {
        const o = texts[i];
        o.t += dt;
        if (o.t > .95) { texts.splice(i, 1); continue; }
        const pop = o.t < .12 ? .6 + o.t / .12 * .5 : 1.1 - Math.min(.1, (o.t - .12));
        ctx.globalAlpha = o.t > .65 ? Math.max(0, (.95 - o.t) / .3) : 1;
        ctx.font = '800 ' + Math.max(12, Math.round(o.size * s * pop)) + 'px ' + FONT;
        const x = o.x * s, y = (o.y - (mq.matches ? 0 : o.t * .7)) * s;
        ctx.lineWidth = Math.max(3, s * .085); ctx.strokeText(o.str, x, y);
        ctx.fillStyle = o.col; ctx.fillText(o.str, x, y);
      }
      ctx.globalAlpha = 1;
    }
    function ring(x, y, range, ok) {
      const col = ok ? BUTTER : TOMATO, r = range * s;
      if (r <= 0) return;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.globalAlpha = ok ? .26 : .2; ctx.fillStyle = col; ctx.fill();
      ctx.globalAlpha = .55; ctx.strokeStyle = INK; ctx.lineWidth = s * .115; ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineWidth = s * .07; ctx.stroke();
    }
    function foot(c, r, col, fillA) { // the round footprint under a pet
      ctx.beginPath(); ctx.arc((c + .5) * s, (r + .5) * s, TP.FOOT * s, 0, TAU);
      ctx.fillStyle = col; ctx.globalAlpha = fillA; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = INK; ctx.lineWidth = s * .1; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = s * .055; ctx.stroke();
    }
    // while placing: everything a footprint may not touch, in one quiet red
    function drawFree() {
      if (!busy || freeFor !== g || freeCount !== g.pets.length + g.props.length * 1e3 || busyS !== s) {
        freeFor = g; freeCount = g.pets.length + g.props.length * 1e3; busyS = s; busy = busy || document.createElement('canvas'); busy.width = Math.ceil(W * s * dpr); busy.height = Math.ceil(H * s * dpr);
        const c = busy.getContext('2d'); c.scale(s * dpr, s * dpr); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = TOMATO; c.lineWidth = TP.ROADHALF * 2;
        for (const P of g.paths) { c.beginPath(); P.pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); }
        const dot = (p, r) => { c.beginPath(); c.arc(p.c + .5, p.r + .5, r, 0, TAU); c.fill(); };
        for (const p of g.props) dot(p, TP.PROPR); for (const p of g.pets) dot(p, TP.FOOT);
      }
      ctx.globalAlpha = .3 + (mq.matches ? 0 : Math.sin(T * 4) * .05); ctx.drawImage(busy, 0, 0, W * s, H * s); ctx.globalAlpha = 1;
    }
    function drawPetAt(p, dt) {
      const x = (p.c + .5) * s, y = (p.r + .5) * s, a = anims.get(p.id);
      let sx = 1, sy = 1;
      if (a) {
        a.t += dt;
        const len = a.k === 'place' ? .26 : .36;
        if (a.t >= len) anims.delete(p.id);
        else if (!mq.matches) { const u = a.t / len, w = a.k === 'place' ? Math.sin(u * Math.PI) * (1 - u) * .12 : Math.cos(a.t * 22) * (1 - u) * .16; /* landing is one soft squash, no wobble */ sx = 1 + w; sy = 1 - w; }
      }
      petO.t = T + p.id * .37; petO.face = p.face || 1; petO.atk = p.atk || 0; petO.lv = p.lv || 1; petO.sleepy = p.hide > 0; petO.v = p.v || '';
      if (sx !== 1) { const fy = y + s * .42; ctx.save(); ctx.translate(x, fy); ctx.scale(sx, sy); TP.drawPet(ctx, p.k, 0, -s * .42, s, petO); ctx.restore(); }
      else TP.drawPet(ctx, p.k, x, y, s, petO);
    }
    // ---------- the story ----------
    // actors walk along the first road: { k, foe, d, to, face, glad, hold, said, leave }. d is how far along, and may lie outside the board
    let cast = [], gold = null;
    function walk(dt) {
      const P = g.paths[0], n = P.pts.length, step = mq.matches ? 99 : dt * 5.5;
      for (const a of cast) {
        const was = a.d; a.d += clamp(a.to - a.d, -step, step); a.going = a.d !== was && dt > 0;
        const d = clamp(a.d, 0, P.len); let i = 1; while (i < n - 1 && P.at[i] < d) i++;
        const ux = Math.cos(P.dir[i - 1]), uy = Math.sin(P.dir[i - 1]), on = a.d - P.at[i - 1];
        a.x = P.pts[i - 1][0] + ux * on; a.y = P.pts[i - 1][1] + uy * on;
        // whoever has arrived steps in far enough to be seen from crown to paw
        const z = sizeOf(a), near = !a.leave && Math.abs(a.to - a.d) < .8 ? 1 : 0; a.in = clamp((a.in || 0) + clamp(near - (a.in || 0), -step, step), 0, 1);
        a.x += (clamp(a.x, z * .5, W - z * .5) - a.x) * a.in; a.y += (clamp(a.y, z * (a.foe && TP.FOES[a.k].boss ? .84 : .62), H - z * .42) - a.y) * a.in;
        if (a.going && Math.abs(ux) > .5) a.face = ux * (a.to > a.d ? 1 : -1) > 0 ? 1 : -1;
      }
      cast = cast.filter(a => !a.leave || a.d !== a.to);
    }
    const sizeOf = a => a.foe ? TP.FOES[a.k].boss ? 2.3 : 1.5 : 1.75;
    function drawActor(a) {
      const z = sizeOf(a) * s, u = T - a.said, hop = mq.matches ? 0 : a.going ? Math.abs(Math.sin(T * 9)) * z * .05 : u < .7 ? Math.abs(Math.sin(u * 9)) * (1 - u / .7) * z * .1 : 0, x = a.x * s, y = a.y * s - z * .12;
      if (a.foe) TP.drawFoe(ctx, a.k, x, y - hop, z, { t: T * (a.going ? 1 : .6), dir: a.face < 0 ? Math.PI : 0, glad: a.glad });
      else { ctx.fillStyle = 'rgba(74,43,41,.2)'; ctx.beginPath(); ctx.ellipse(x, y + z * .42, z * .34, z * .07, 0, 0, TAU); ctx.fill(); petO.t = T; petO.face = a.face; petO.atk = 0; petO.lv = 1; petO.v = ''; petO.sleepy = false; TP.drawPet(ctx, a.k, x, y - hop, z, petO); }
      if (a.hold) { gold = gold || TP.goldPic(90); ctx.drawImage(gold, a.x < W / 2 ? x + z * .26 : x - z * .88, y - z * .62 - hop, z * .62, z * .62); }
    }
    function petBadges(p) {
      const x = (p.c + .5) * s, y = (p.r + .5) * s;
      if (p.hl) { // heroes carry their level
        const by = y + s * .45, r = s * .17; ctx.beginPath(); ctx.arc(x, by, r, 0, TAU); ctx.fillStyle = p.hl > 9 ? '#ec4a36' : '#ffd34f'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * .055); ctx.fill(); ctx.stroke();
        ctx.font = '800 ' + Math.round(s * .25) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.hl > 9 ? '#fff' : INK; ctx.fillText(p.hl, x, by + s * .01);
      } else if (p.up[0] || p.up[1]) { // one dot per tier: tomato for the first path, teal for the second
        const n = p.up[0] + (p.up[1] || 0), gap = s * .125;
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * .045);
        for (let i = 0; i < n; i++) { ctx.fillStyle = i < p.up[0] ? '#ff6a55' : '#4fc3bb'; ctx.beginPath(); ctx.arc(x + (i - (n - 1) / 2) * gap, y + s * .47, s * .05, 0, TAU); ctx.stroke(); ctx.fill(); }
      }
      if (p.fan) { // helped by the hero
        starPath(ctx, x - s * .38, y - s * .32, s * .11, 0, 5, .52); ctx.fillStyle = '#ffd34f'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * .05); ctx.stroke(); ctx.fill();
      }
      if (p.buffed) {
        heartPath(ctx, x + s * .38, y - s * .34 + (mq.matches ? 0 : Math.sin(T * 3 + p.id) * s * .03), s * .1);
        ctx.fillStyle = CORAL; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * .05); ctx.stroke(); ctx.fill();
      }
    }
    function drawBar(f) {
      const boss = !!TP.FOES[f.k].boss, q = clamp(f.hp / f.max, 0, 1), w = s * (boss ? 1.25 : .52), h = s * (boss ? .13 : .075);
      const x = clamp(f.x * s, w / 2 + h * 2, W * s - w / 2 - h * 2), y = Math.max(h * 2, (f.y - (boss ? .85 : .52) * Math.max(1, boss ? 1 : f.scale || 1)) * s), l = x - w / 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = h + s * .07; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(l + w, y); ctx.stroke();
      ctx.strokeStyle = '#fff6e6'; ctx.lineWidth = h; ctx.stroke();
      if (q > 0) { ctx.strokeStyle = q > .5 ? '#7cc653' : q > .25 ? '#ffc53d' : TOMATO; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(l + w * q, y); ctx.stroke(); }
    }
    function drawClouds() {
      for (const c of g.clouds) {
        if (c.trap) {
          const u = Math.min(1, c.age * 5), hop = mq.matches ? 0 : Math.abs(Math.sin(T * 3 + c.x * 5)) * .05;
          ctx.globalAlpha = .18; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(c.x * s, (c.y + .17) * s, s * .22, s * .07, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
          const L = c.v && TP.look(c.v), ty = (c.y - hop - (1 - u) * .5) * s, ts = s * (.6 + .4 * u);
          if (L) TP.drawLookShot(ctx, L, c.x * s, ty, ts, 0, 0); else TP.drawShot(ctx, c.pr, c.x * s, ty, ts, 0, 0);
          continue;
        }
        const own = c.v ? TP.look(c.v) : null, tone = own && own.puddle || PUDDLE[c.pr] || PUDDLE.perfume;
        const left = clamp((c.max || 1) - c.t, 0, c.max || 1), a = Math.min(1, c.t * 5 + .1, left * 2.5), r = c.r * s;
        for (let i = 0; i < 6; i++) {
          const an = i * TAU / 6 + (mq.matches ? 0 : T * .35), d = r * .52;
          ctx.globalAlpha = a * .3; ctx.fillStyle = tone[i & 1 ? 0 : 1];
          ctx.beginPath(); ctx.arc(c.x * s + Math.cos(an) * d, c.y * s + Math.sin(an) * d, r * .5, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = a * .45; ctx.fillStyle = tone[2]; ctx.beginPath(); ctx.arc(c.x * s, c.y * s, r * .5, 0, TAU); ctx.fill();
        if (own) for (let i = 0; i < 1 + own.t; i++) { // bubbles, or candy bits on the sweet and party paths
          const u = mq.matches ? .4 : (T * .7 + i * .37) % 1, bx = (c.x + Math.sin(i * 2.4 + 1) * c.r * .6) * s, by = (c.y + Math.cos(i * 3.1) * c.r * .4 - u * .35) * s, br = s * .085 * Math.sin(u * Math.PI);
          ctx.globalAlpha = a * .95; ctx.fillStyle = own.fx === 'conf' ? RAIN[i % 5] : tone[2]; ctx.strokeStyle = own.fx === 'conf' ? '#fff' : tone[0]; ctx.lineWidth = Math.max(1, s * .03);
          if (own.fx === 'conf') starPath(ctx, bx, by, Math.max(.1, br * 1.4), u * 4, 5, .5); else { ctx.beginPath(); ctx.arc(bx, by, Math.max(.1, br), 0, TAU); } ctx.fill(); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    const isFoe = e => e.hp !== undefined;
    const depth = e => e.act ? e.y + .1 : isFoe(e) ? e.y + (TP.FOES[e.k] && TP.FOES[e.k].air ? .6 : 0) : e.r + .5;
    const byDepth = (a, b) => depth(a) - depth(b);

    // the ghost is one flat picture, so fading it does not show the layers inside the pet
    function paintGhost() {
      const px = Math.round(s * 1.5);
      if (floatK !== placing || floatS !== px) {
        floatK = placing; floatS = px;
        float.width = float.height = Math.round(px * dpr); float.style.width = float.style.height = px + 'px';
        const c = float.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        TP.drawPet(c, placing, px / 2, px / 2, s, { t: 0, face: 1, atk: 0, lv: 1, still: true });
      }
      return px;
    }
    function floatGhost(show) {
      if (!show) { if (float.style.display !== 'none') float.style.display = 'none'; return; }
      const px = paintGhost();
      float.style.display = 'block';
      float.style.transform = 'translate(' + (press.cx - px / 2) + 'px,' + (press.cy - press.lift - px / 2) + 'px)';
    }

    function draw(dt) {
      if (dead || !g || !s) return;
      dt = clamp(dt || 0, 0, .05); T += dt;
      if (groundDirty) paintGround();
      if (g.fx.length) { const ev = g.fx.splice(0); for (let i = 0; i < ev.length; i++) onFx(ev[i]); }
      if (selected && g.pets.indexOf(selected) < 0) selected = null;
      if (party > 0) { party -= dt; for (let i = 0; i < 2; i++) part(PAPER, rnd(0, W), -.2, rnd(-.6, .6), rnd(1.5, 3.5), rnd(1.8, 2.8), rnd(.09, .15), PARTY[Math.random() * PARTY.length | 0], 1.2); }
      if (rain > 0) { rain -= dt; if (Math.random() < .6) part(COIN, rnd(0, W), -.2, 0, rnd(4, 6), rnd(1, 1.7), .15, '#ffd34f', 3); }

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let kx = 0, ky = 0;
      if (shake > 0) { shake = Math.max(0, shake - dt); kx = Math.sin(T * 70) * shake * s * .16; ky = Math.cos(T * 83) * shake * s * .1; }
      ctx.setTransform(dpr, 0, 0, dpr, (ox + kx) * dpr, (oy + ky) * dpr);
      ctx.save(); ctx.clip(frame);
      ctx.drawImage(ground, 0, 0, W * s, H * s);

      // where the pet would land
      let cell = null, gx = 0, gy = 0, ok = false, ghost = false;
      if (placing) {
        drawFree();
        if (press && (press.moved || !press.tray)) {
          press.lift += (liftOf(press) - press.lift) * (mq.matches ? 1 : Math.min(1, dt * 22));
          cell = settle(placing, spot(press)); gx = press.x - ox; gy = press.y - press.lift - oy; ghost = true;
        } else if (hover && !press) { cell = settle(placing, cellAt(hover.x, hover.y)); ghost = !!cell; }
        else if (cur.on) { cell = settle(placing, cur); ghost = true; }
        if (cell) { gx = (cell.c + .5) * s; gy = (cell.r + .5) * s; }
        if (ghost) { // glides to a new spot instead of jumping there
          const e = glide.on && !mq.matches ? 1 - Math.exp(-dt * 26) : 1; glide.x += (gx - glide.x) * e; glide.y += (gy - glide.y) * e; gx = glide.x; gy = glide.y;
        }
        if (cell) {
          ok = TP.canPlace(g, placing, cell.c, cell.r);
          ring(gx, gy, TP.stats(placing, null, g.tricks).range || 0, ok);
          foot(gx / s - .5, gy / s - .5, ok ? BUTTER : TOMATO, .6);
        }
      }
      glide.on = ghost;
      if (selected) {
        const x = (selected.c + .5) * s, y = (selected.r + .5) * s;
        ring(x, y, selected.st.range || 0, true);
        foot(selected.c, selected.r, BUTTER, .5);
      }
      if (g.clouds.length) drawClouds();

      ents.length = 0;
      for (const p of g.pets) ents.push(p);
      for (const f of g.foes) ents.push(f);
      if (cast.length) { walk(dt); for (const a of cast) ents.push(a); }
      ents.sort(byDepth);
      for (const e of ents) {
        if (e.act) { drawActor(e); continue; }
        if (isFoe(e)) {
          foeO.t = T + e.id * .31; foeO.dir = e.dir; foeO.hit = e.hit; foeO.slow = e.slowT > 0; foeO.stun = e.stunT > 0;
          if (e.sneaky) ctx.globalAlpha = .36 + (mq.matches ? 0 : Math.sin(T * 3 + e.id) * .1);
          TP.drawFoe(ctx, e.k, e.x * s, e.y * s, s * (e.scale || 1), foeO);
          ctx.globalAlpha = 1;
        } else drawPetAt(e, dt);
      }
      for (const p of g.pets) {
        petBadges(p);
        if (g.rage > 0 && !mq.matches && Math.random() < dt * 2.5) part(SPARK, p.c + rnd(.1, .9), p.r + rnd(.2, .8), 0, -.7, .5, .11, '#ffd34f');
      }
      for (const h of g.shots) {
        const L = h.v ? TP.look(h.v) : null, x = h.x * s, y = h.y * s;
        if (!L) { TP.drawShot(ctx, h.pr, x, y, s, h.a, h.t); continue; }
        if (h.foe && L.t > 1 && !mq.matches) { // a soft streak behind it
          const len = Math.min(.3 + L.t * .16, h.t * 7) * s, w = s * (.04 + L.t * .02), c = Math.cos(h.a), n = Math.sin(h.a);
          ctx.globalAlpha = .55; ctx.fillStyle = L.rain ? RAIN[(h.t * 14 | 0) % 5] : L.col; ctx.beginPath(); ctx.moveTo(x - n * w, y + c * w); ctx.lineTo(x - c * len, y - n * len); ctx.lineTo(x + n * w, y - c * w); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        }
        TP.drawLookShot(ctx, L, x, y, s, h.a, h.t);
      }
      for (const f of g.foes) if (f.tr.length) TP.drawTraits(ctx, f.tr, f.x * s, (f.y + .36 * (f.scale || 1)) * s, s * .3);
      drawMarks(dt); drawParts(dt);
      for (const f of g.foes) if (f.hp < f.max && f.hp > 0) drawBar(f);
      if (washT > 0) { washT -= dt; ctx.globalAlpha = Math.max(0, washA * washT / washLen); ctx.fillStyle = washCol; ctx.fillRect(0, 0, W * s, H * s); ctx.globalAlpha = 1; }
      drawTexts(dt);
      if (cur.on && !placing) foot(cur.c, cur.r, '#ffffff', .15);
      ctx.restore();

      drawFrame();
      for (let i = 0; i < g.paths.length; i++) { // the bowl stands in the exit, over the frame, as far out as the screen allows
        const b = bowlAt(i), k = .5 * s;
        if (i && b[0] === bowlAt(0)[0] && b[1] === bowlAt(0)[1]) continue; // two paths, one bowl
        TP.drawBowl(ctx, clamp(b[0] * s, k - ox, W * s + ox - k), clamp(b[1] * s, k - oy, H * s + oy - k), s * 1.1, 1 - clamp(g.lives / g.maxLives, 0, 1));
      }
      const away = ghost && press && (press.x < 0 || press.x > cw || press.y - press.lift < s * .5 || press.y - press.lift > ch - s * .5);
      if (ghost && !away) { const px = paintGhost(); ctx.globalAlpha = ok || (press && !cell) ? .88 : .5; ctx.drawImage(float, gx - px / 2, gy - px / 2, px, px); ctx.globalAlpha = 1; }
      floatGhost(away);
    }

    // wooden planter frame with a peg on every corner
    let rim = null, rimS = 0;
    function drawFrame() {
      if (!rim || rimS !== s) {
        rimS = s; rim = [2.5, 4.5].map(o => { const p = new Path2D(); roundPath(p, -o, -o, W * s + o * 2, H * s + o * 2, s * .34 + o); return p; });
      }
      ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.stroke(rim[0]);
      ctx.strokeStyle = '#c98d56'; ctx.lineWidth = 8; ctx.stroke(rim[0]);
      ctx.strokeStyle = '#e6b57f'; ctx.lineWidth = 2; ctx.stroke(rim[1]);
      const k = s * .07, w = W * s, h = H * s;
      for (const [x, y] of [[k, k], [w - k, k], [k, h - k], [w - k, h - k]]) {
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fillStyle = '#ffd45e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(x - 1.8, y - 2, 1.6, 0, TAU); ctx.fillStyle = '#fff6cf'; ctx.fill();
      }
    }

    // ---------- public ----------
    let ro = null;
    if (window.ResizeObserver && box) { ro = new ResizeObserver(resize); ro.observe(box); }
    window.addEventListener('resize', resize);
    const B = {
      setGame(game) {
        if (press) end();
        g = game; placing = selected = hover = null; groundDirty = true; freeFor = null;
        marks.length = texts.length = 0; cast = []; anims.clear(); for (const p of parts) p.on = false;
        shake = washT = party = rain = 0; cur.c = 4; cur.r = 5; cur.on = false;
        if (g) resize();
      },
      draw, resize,
      get cast() { return cast; },
      get now() { return T; },
      enter(a) { cast.push(Object.assign({ act: 1, x: -9, y: -9, face: a.foe ? 1 : -1, said: -9 }, a)); return cast[cast.length - 1]; },
      exit() { for (const a of cast) { a.leave = true; a.hold = a.stays = false; a.to = a.home; } },
      sizeOf,
      select(k) { placing = k || null; if (placing) selected = null; else if (press) end(); },
      dragFrom(k, e) { if (!g) return; placing = k; selected = null; hover = null; cur.on = false; begin(e, true); },
      get selected() { return selected; },
      get placing() { return placing; },
      get cell() { return s; }, // CSS pixels per cell
      // center of a cell in page coordinates, handy for anchoring a popover
      point(c, r) { const b = canvas.getBoundingClientRect(); return { x: b.left + ox + (c + .5) * s, y: b.top + oy + (r + .5) * s }; },
      deselect() { selected = null; },
      destroy() {
        if (press) end();
        dead = true; if (ro) ro.disconnect();
        window.removeEventListener('resize', resize);
        for (const k in L) canvas.removeEventListener(k, L[k]);
        float.remove(); g = null;
      },
    };
    resize();
    return B;
  };
})();
