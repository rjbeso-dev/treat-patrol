// Treat Patrol: screens, dialogs, HUD, tray, loop, save and sync.
(function () {
  const TP = (window.TP = window.TP || {});
  const root = document.getElementById('app'), live = document.getElementById('live');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const LAST = TP.LEVELS.length - 1;

  /* ---------- icons ---------- */
  const O = 'stroke="#4a2b29" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const L = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const STAR = 'M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z';
  const ICONS = {
    heart: `<path ${O} fill="#ec4a36" d="M12 20.5C5 15.500 2.500 12 2.500 8.500a4.900 4.900 0 0 1 9.500-1.700 4.900 4.900 0 0 1 9.500 1.700c0 3.500-2.500 7-9.500 12z"/><path d="M6 8.200c.2-1.200.9-1.800 2-2" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/>`,
    coin: `<circle ${O} fill="#ffc94a" cx="12" cy="12" r="9.500"/><ellipse cx="12" cy="14.800" rx="3.800" ry="3" fill="#4a2b29"/><circle cx="7.600" cy="11" r="1.500" fill="#4a2b29"/><circle cx="10.400" cy="8.600" r="1.600" fill="#4a2b29"/><circle cx="13.600" cy="8.600" r="1.600" fill="#4a2b29"/><circle cx="16.400" cy="11" r="1.500" fill="#4a2b29"/>`,
    star: `<path ${O} fill="#ffc94a" d="${STAR}"/>`,
    star0: `<path stroke="#b99e97" stroke-width="2" stroke-linejoin="round" fill="#f3e4df" d="${STAR}"/>`,
    lock: `<path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" ${O}/><rect ${O} fill="#ffe08a" x="4.500" y="10.500" width="15" height="10.500" rx="3"/><path d="M12 14.500v2.500" ${O}/>`,
    gear: `<path ${O} fill="#ffd34f" d="M9.32 4.89L9.48 1.7L14.52 1.7L14.68 4.89L16.82 6.12L19.66 4.67L22.18 9.03L19.5 10.76L19.5 13.24L22.18 14.97L19.66 19.33L16.82 17.88L14.68 19.11L14.52 22.3L9.48 22.3L9.32 19.11L7.18 17.88L4.34 19.33L1.82 14.97L4.5 13.24L4.5 10.76L1.82 9.03L4.34 4.67L7.18 6.12z"/><circle ${O} fill="#fff" cx="12" cy="12" r="3"/>`,
    pause: `<path d="M8.500 6v12M15.500 6v12" ${L} stroke-width="4.500"/>`,
    close: `<path d="M6 6l12 12M18 6L6 18" ${L}/>`,
    back: `<path d="M14.500 5l-7 7 7 7" ${L}/>`,
    tick: `<circle ${O} fill="#ec4a36" cx="12" cy="12" r="10"/><path d="M7.500 12.300l3.200 3.200 5.800-6.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    up: `<path d="M12 19V5M5.500 11.500L12 5l6.500 6.500" ${L}/>`,
    howl: `<path ${O} fill="#ec4a36" d="M3 9.500l8-4.500v14l-8-4.500z"/><path ${O} fill="none" d="M14.500 9c1.500 1.800 1.500 4.200 0 6M17.500 6.500c3 3.200 3 7.800 0 11"/>`,
    freeze: `<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500" fill="none" stroke="#4a2b29" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500" fill="none" stroke="#8fd8ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    charge: `<path ${O} fill="#8edff0" d="M12 2.500l8 2.800v6.200c0 5-3.500 8.300-8 10-4.500-1.700-8-5-8-10V5.300z"/><path d="M12 6v11.500M7 10.500h10" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>`,
    strike: `<path ${O} fill="#ec4a36" d="M4 4c4 3.500 6 8.500 6 16C5.500 15.500 3.500 10 4 4zM10.500 3c4 4 5.500 9 5 17-4-5-5.500-11-5-17zM17 4c3 3.500 4 7.500 3.300 13C17.500 13 16.500 9 17 4z"/>`,
    treats: `<path ${O} fill="#fff" d="M7.200 9.800a3 3 0 1 1 2.600-2.600l7 7a3 3 0 1 1-2.600 2.600z" transform="translate(0 1)"/><path ${O} fill="#ffc94a" d="M17.500 2.500v4M15.500 4.500h4M4.500 17v4M2.500 19h4"/>`,
  };
  const DARK = 'stroke="#4a2b29" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"';
  const TONE = { toss: '#ffa996', sound: '#cdb8f3', cold: '#93daf0', light: '#ffd86b', scent: '#f9aecb', none: '#b4e07f' }; // card colour per attack type
  Object.assign(ICONS, {
    paw: `<g fill="currentColor"><ellipse cx="12" cy="16" rx="5.200" ry="4.300"/><ellipse cx="5.500" cy="10.800" rx="2" ry="2.800" transform="rotate(-24 5.500 10.800)"/><ellipse cx="9.700" cy="7" rx="2" ry="2.900" transform="rotate(-6 9.700 7)"/><ellipse cx="14.300" cy="7" rx="2" ry="2.900" transform="rotate(6 14.300 7)"/><ellipse cx="18.500" cy="10.800" rx="2" ry="2.800" transform="rotate(24 18.500 10.800)"/></g>`,
    volley: `<circle ${O} fill="#5a5560" cx="10.500" cy="14" r="7.500"/><path d="M15.500 8.500C17 6 19 7 19.500 4.500" fill="none" ${O}/><circle cx="19.800" cy="4" r="2.300" fill="#ffb52e"/><path d="M7 12c.5-1.500 1.500-2.500 3-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    feast: `<path ${O} fill="#4bb3d8" d="M3 11.500h18c0 5.500-3.800 9-9 9s-9-3.500-9-9z"/><path d="M8.500 8c-1.300-1.500 1.300-2.500 0-4.500M12.500 8c-1.300-1.500 1.300-2.500 0-4.500M16.500 8c-1.300-1.500 1.300-2.500 0-4.500" fill="none" ${O}/><path d="M12 18.500c-3-1.700-3.300-4-1.700-4.300.8-.1 1.400.4 1.700 1 .3-.6.900-1.100 1.700-1 1.600.3 1.300 2.600-1.700 4.300z" fill="#fff"/>`,
    shrink: `<path ${O} fill="#e9f7fb" d="M9.500 3h5v6l5 8.500c.8 1.600 0 3.500-2 3.500h-11c-2 0-2.800-1.900-2-3.500l5-8.500z"/><path d="M7 15.500h10l1.500 3c.3.700 0 1.200-.8 1.200H6.300c-.8 0-1.100-.5-.8-1.200z" fill="#9a78dd"/><path d="M8 3h8" ${O}/>`,
    blaze: `<path ${O} fill="#ff7a33" d="M12 21.500c-5 0-7.500-3.300-7.500-7 0-3 2-4.500 2.500-7 2 1 2.500 2.500 2.500 3.500C11 9 11.500 5.500 10.500 2.500c5 2 9 6.500 9 11.500 0 4.200-2.700 7.500-7.500 7.500z"/><path fill="#ffe08a" d="M12 19.500c-2 0-3.300-1.300-3.300-3 0-2 1.800-2.700 2.800-4.800 1.800 1.300 3.800 2.600 3.800 4.900 0 1.700-1.300 2.900-3.300 2.900z"/>`,
    treat: `<path ${O} fill="#e9a565" d="M7.300 10.700a3.100 3.100 0 1 1 1.300-4.300 3.100 3.100 0 1 1 4 1.900l3.100 3.100a3.100 3.100 0 1 1 1.900 4 3.100 3.100 0 1 1-4.300 1.300z" transform="translate(-.5 .5)"/>`,
    see: `<path ${DARK} fill="#fff" d="M2.500 12C7 4.800 17 4.800 21.500 12 17 19.200 7 19.200 2.500 12z"/><circle cx="12" cy="12" r="3.600" fill="#4a2b29"/>`,
    pierce: `<path ${DARK} fill="#c9d2d6" d="M7 3.500h10l5 8.500-5 8.500H7L2 12z"/><path ${DARK} fill="#ffc94a" d="M13.500 5.500L7.500 13H12l-1.500 5.500L16.500 11H12z"/>`,
    multi: `<g ${DARK} fill="#ff8b78"><circle cx="12" cy="6.500" r="3.700"/><circle cx="6.500" cy="16" r="3.700"/><circle cx="17.500" cy="16" r="3.700"/></g>`,
    burst: `<path ${DARK} fill="#ffc94a" d="M12 2l2.400 5.300 5.500-2.200-2.200 5.500L23 13l-5.300 2.300 1.700 5.500-5.400-2L12 23l-2-4.200-5.400 2 1.700-5.500L1 13l5.300-2.400L4.100 5.100l5.500 2.200z"/>`,
    fast: `<path ${DARK} fill="#ffc94a" d="M3 5l8 7-8 7zM12.500 5l8 7-8 7z"/>`,
    range: `<circle ${DARK} fill="#fff" cx="12" cy="12" r="9.300"/><circle ${DARK} fill="#ff8b78" cx="12" cy="12" r="4"/>`,
    dizzy: `<path ${DARK} fill="none" d="M12 12c1.500-1.500 3.500.5 2 2.500s-6 1.500-6.300-2C7.400 8 12 6 15.500 8s4.500 7 1.500 10.500-9.500 3-12.500-1"/>`,
    cold: `<path ${DARK} fill="none" d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800"/>`,
    power: `<path ${DARK} fill="#ff6a55" d="M12 21c-4 0-6-1.800-6-4.300C6 14 9 11.500 12 11.500s6 2.500 6 5.200c0 2.500-2 4.300-6 4.300z"/><g ${DARK} fill="#ff6a55"><circle cx="4.500" cy="10.500" r="2.300"/><circle cx="9" cy="5" r="2.500"/><circle cx="15" cy="5" r="2.500"/><circle cx="19.500" cy="10.500" r="2.300"/></g>`,
    book: `<path ${O} fill="#ffe08a" d="M12 6.500C9.500 4.300 6 3.900 2.500 4.300v14.200c3.500-.4 7 0 9.500 2.200 2.500-2.200 6-2.600 9.500-2.200V4.300C18 3.900 14.500 4.300 12 6.500z"/><path ${O} fill="none" d="M12 6.500v14"/>`,
    tree: `<path ${DARK} fill="#ffe08a" d="M3 19h18v3H3zM5 11h7v3H5zM12 3h8v3h-8z"/><path ${DARK} d="M8.500 14v5M16 6v13"/>`,
  });
  for (const t in TP.TRAITS) ICONS['t-' + t] = null; // drawn from TP.TRAIT_ART below
  function traitPic(t) { const A = TP.TRAIT_ART[t]; ICONS['t-' + t] = ICONS['t-' + t] || `<circle ${O} cx="12" cy="12" r="10.800" fill="${A.bg}"/><path d="${A.d}" transform="translate(2.200 2.200) scale(.82)" fill="#fff" ${DARK}/>`; return svg('t-' + t, 'trait'); }
  function svg(name, cls) {
    const t = document.createElement('template');
    t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
    const el = t.content.firstChild;
    if (cls) el.setAttribute('class', cls);
    return el;
  }

  /* ---------- tiny DOM helper; strings always become text nodes ---------- */
  function h(tag, props, ...kids) {
    const [name, ...cls] = tag.split('.');
    const el = document.createElement(name || 'div');
    if (cls.length) el.className = cls.join(' ');
    if (name === 'button') el.type = 'button';
    for (const k in props || {}) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') for (const s in v) el.style.setProperty(s, v[s]);
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat(9).filter(x => x != null && x !== false));
    return el;
  }
  // icon functions return shared cached canvases, so each use gets its own copy
  function copy(src) {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    c.style.width = src.style.width || src.width / 2 + 'px';
    c.style.height = src.style.height || src.height / 2 + 'px';
    c.getContext('2d').drawImage(src, 0, 0);
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  const petPic = (k, px, silhouette, v) => copy(TP.petIcon(k, px, { silhouette: !!silhouette, v }));
  const lookAt = (k, path, tier) => (tier > 0 ? `${k}|${path}|${tier}` : ''); // what a pet wears at a tier, see looks.js
  const foePic = (k, px) => copy(TP.foeIcon(k, px));
  const sfx = n => { try { TP.sfx(n); } catch (e) { /* sound is optional */ } };
  const say = t => { live.textContent = t; };
  const btn = (cls, label, on, props) => h('button.btn' + (cls ? '.' + cls : ''), { onclick: on, ...props }, label);
  const icoBtn = (name, label, on, cls) => btn('ico' + (cls ? '.' + cls : ''), svg(name), on, { 'aria-label': label, title: label });
  const starRow = n => h('div.stars', { role: 'img', 'aria-label': `${n} of 3 stars` }, [1, 2, 3].map(i => svg(i <= n ? 'star' : 'star0')));

  /* ---------- state ---------- */
  const KEY = 'treat-patrol';
  const PREF = ['mochi', 'biscuit', 'duke', 'pixel', 'nori', 'pepper', 'salem', 'storm', 'mango', 'duchess', 'latte', 'goldie', 'maple', 'cleo', 'clover', 'toffee', 'tinker', 'pearl', 'cinder', 'nova'];
  const plain = o => !!o && typeof o === 'object' && !Array.isArray(o);
  function cleanTeam(a) { return Array.isArray(a) ? [...new Set(a.filter(k => own(TP.PETS, k)))].slice(0, 5) : []; }
  function cleanStars(o) {
    const out = {};
    if (plain(o)) for (let l = 0; l <= LAST; l++) for (let d = 0; d < 3; d++) {
      const k = l + '-' + d;
      if (own(o, k) && isInt(o[k], 1, 3)) out[k] = o[k];
    }
    return out;
  }
  const cleanMet = a => Array.isArray(a) ? Object.keys(TP.FOES).filter(k => a.includes(k)) : [];
  function cleanUp(q) {
    if (TP.isHero(q.k)) return [0]; // its level comes from the xp of the run
    const u = Array.isArray(q.up) ? [0, 1].map(i => isInt(q.up[i], 0, TP.TIERS) ? q.up[i] : 0) : [0, 0];
    if (u[0] > 2 && u[1] > 2) u[1] = 2;
    return u;
  }
  function cleanRun(r) {
    if (!plain(r) || !isInt(r.level, 0, LAST) || !isInt(r.diff, 0, 2) || !own(TP.HEROES, r.hero) || !plain(r.data)) return null;
    const team = cleanTeam(r.team), s = r.data, num = (v, a, b) => (Number.isFinite(v) ? clamp(v, a, b) : a);
    if (!team.length || !Array.isArray(s.pets) || !isInt(s.wave, 0, TP.LEVELS[r.level].waves - 1)) return null;
    const pets = [];
    let nid = 1;
    for (const q of s.pets.slice(0, 400)) {
      if (!plain(q) || !(q.k === r.hero || team.includes(q.k)) || !Number.isFinite(q.c) || !Number.isFinite(q.r) || q.c < -.2 || q.r < -.2 || q.c > TP.W - .8 || q.r > TP.H - .8) continue;
      if (pets.some(x => Math.hypot(x.c - q.c, x.r - q.r) < .45) || (q.k === r.hero && pets.some(x => x.k === q.k))) continue;
      pets.push({ id: nid++, k: q.k, c: q.c, r: q.r, up: cleanUp(q), mode: ['first', 'last', 'close', 'strong'].includes(q.mode) ? q.mode : 'first', face: q.face === -1 ? -1 : 1, spent: num(q.spent, 0, 1e5) });
    }
    const tricks = TP.cleanTricks(r.tricks, 1e4), data = { v: 2, level: r.level, diff: r.diff, team, hero: r.hero, coins: num(s.coins, 0, 1e6), lives: Math.round(num(s.lives, 1, TP.DIFF[r.diff].lives + TP.trickSum(tricks, 'lives'))),
      wave: s.wave, over: 0, t: num(s.t, 0, 1e7), ab: num(s.ab, 0, 120), ab2: num(s.ab2, 0, 120), hxp: Number.isFinite(s.hxp) ? clamp(s.hxp, 0, 1e5) : undefined, hx: s.hx === 2 ? 2 : 0, nid, dust: num(s.dust, 0, 1), pets, gone: Array.isArray(s.gone) ? s.gone.filter(q => typeof q === 'string' && /^\d{1,2},\d{1,2}$/.test(q)).slice(0, 40) : [] };
    return { level: r.level, diff: r.diff, team, hero: r.hero, own: plain(r.own) ? cleanTree(r.own) : undefined, tricks, data };
  }
  function cleanTree(o) {
    const out = {};
    for (const k in TP.SKILLS) { const v = plain(o) && own(o, k) && Array.isArray(o[k]) ? o[k] : []; out[k] = [0, 1].map(i => isInt(v[i], 1, TP.TIERS) ? v[i] : 1); }
    return out;
  }
  // saves from before xp: skills already learned stay, as if their xp was earned
  const treeXP = t => t.reduce((n, x) => { for (let i = 1; i < x; i++) n += TP.skillXP(i); return n; }, 0);
  // scenes already seen. Saves from before the story count everything up to their level as seen, it can be read in the story book
  const cleanTales = (a, stars) => Object.keys(TP.TALES).filter(id => Array.isArray(a) ? a.includes(id) : [0, 1, 2].some(d => stars[TP.TALES[id].level + '-' + d]));
  function cleanXP(o, tree) {
    const out = {};
    for (const k in TP.SKILLS) out[k] = Math.max(treeXP(tree[k]), plain(o) && own(o, k) && isInt(o[k], 0, 1e8) ? o[k] : 0);
    return out;
  }
  // before 31 Dec 2026 beating a fixed level brought each friend, so older saves keep everyone they had
  const HAD = { queen: 12 }, had = (stars, u) => !u || [0, 1, 2].some(d => stars[u - 1 + '-' + d]);
  const cleanPals = (a, stars) => Object.keys(TP.PETS).filter(k => !TP.PETS[k].u || (Array.isArray(a) ? a.includes(k) : had(stars, TP.PETS[k].u)));
  const cleanHired = (a, stars) => Object.keys(TP.HEROES).filter(k => TP.HEROES[k].treats && (Array.isArray(a) ? a.includes(k) : had(stars, HAD[k] || TP.HEROES[k].u)));
  // saves from before skill trees get treats for the levels already beaten
  function backPay(stars) { let n = 15; for (const k in stars) n += stars[k] * 8 + TP.LEVELS[+k.split('-')[0]].waves * 2; return n; }
  // paid heroes that an older save already had: they never cost treats
  const cleanGifts = (a, saved, hired) => Array.isArray(saved) ? hired.filter(k => Array.isArray(a) && a.includes(k)) : hired.slice();
  function clean(o) {
    o = plain(o) ? o : {};
    const team = cleanTeam(o.team), stars = cleanStars(o.stars), tree = cleanTree(o.tree), hired = cleanHired(o.hired, stars);
    return {
      v: 1, gen: isInt(o.gen, 0, 1e9) ? o.gen : 0, stars, tree, xp: cleanXP(o.xp, tree), pals: cleanPals(o.pals, stars), hired,
      gifts: cleanGifts(o.gifts, o.hired, hired), earned: isInt(o.earned, 0, 1e7) ? o.earned : backPay(stars),
      team: team.length ? team : ['mochi', 'biscuit'], hero: own(TP.HEROES, o.hero) ? o.hero : 'captain',
      diff: isInt(o.diff, 0, 2) ? o.diff : 1, sound: o.sound !== false, vol: isInt(o.vol, 1, 100) ? o.vol : 50, mus: isInt(o.mus, 0, 100) ? o.mus : o.music === false ? 0 : 50, speed: isInt(o.speed, 1, 3) ? o.speed : 1,
      met: cleanMet(o.met), hints: o.hints === true, run: cleanRun(o.run), tricks: TP.cleanTricks(o.tricks, TP.trickPoints(stars)), tv: isInt(o.tv, 0, 1e9) ? o.tv : 0, tales: cleanTales(o.tales, stars), // tv counts changes, so the newest set wins between devices
    };
  }
  let localOk = false;
  function load() {
    try { const raw = localStorage.getItem(KEY); localOk = true; return clean(raw ? JSON.parse(raw) : {}); }
    catch (e) { return clean({}); }
  }
  let state = load();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); localOk = true; } catch (e) { localOk = false; }
    queueSync();
  }
  const starsOf = (l, d) => state.stars[l + '-' + d] || 0;
  const beaten = l => [0, 1, 2].some(d => starsOf(l, d) > 0);
  const isOpen = l => l === 0 || beaten(l - 1);
  const unlocked = k => TP.isHero(k) ? (TP.HEROES[k].treats ? state.hired.includes(k) : !TP.HEROES[k].u || beaten(TP.HEROES[k].u - 1)) : state.pals.includes(k);
  const treats = () => Math.max(0, state.earned - state.hired.reduce((n, k) => n + (state.gifts.includes(k) ? 0 : TP.HEROES[k].treats), 0));
  const xpOf = k => Math.max(0, state.xp[k] - treeXP(state.tree[k]));
  const ready = k => unlocked(k) && state.tree[k].some(t => t < TP.TIERS && TP.skillXP(t) <= xpOf(k)); // something new to learn
  const canLearn = () => Object.keys(TP.SKILLS).some(ready);
  const left = g => TP.GROUPS[g].pets.filter(k => !unlocked(k));
  // picks waiting in a group: slots of beaten levels minus friends already chosen
  const picks = g => Math.max(0, Math.min(left(g).length, TP.SLOTS.filter(q => q.g === g && beaten(q.at - 1)).length - TP.GROUPS[g].pets.filter(k => TP.PETS[k].u && unlocked(k)).length));
  const nextPick = g => { const q = TP.SLOTS.find(q => q.g === g && !beaten(q.at - 1)); return q ? q.at : 0; };
  const forSale = k => !unlocked(k) && !!TP.HEROES[k].treats && beaten(TP.HEROES[k].u - 1);
  const canHire = k => forSale(k) && TP.HEROES[k].treats <= treats();
  const petNews = () => TP.GROUPS.some((q, g) => picks(g)), heroNews = () => Object.keys(TP.HEROES).some(canHire);
  const trickPoints = () => TP.trickPoints(state.stars), canTrick = () => Object.keys(TP.TRICKS).some(id => TP.trickState(state.tricks, id, trickPoints()) === 'ok');
  const num = n => n.toLocaleString('en-US');
  const totalStars = () => Object.values(state.stars).reduce((a, b) => a + b, 0);
  const currentLevel = () => { for (let l = 0; l <= LAST; l++) if (!beaten(l) && isOpen(l)) return l; return LAST; };
  function savedRun() {
    const r = state.run;
    return r && isOpen(r.level) && unlocked(r.hero) && r.team.every(unlocked) ? r : null;
  }

  /* ---------- account sync ---------- */
  const sync = { doc: null, last: null, busy: false, again: false, timer: 0, ok: false, reset: false, seen: 0 };
  const syncable = () => ({ v: 1, gen: state.gen, stars: { ...state.stars }, met: [...state.met].sort(), earned: state.earned, tree: cleanTree(state.tree), xp: { ...state.xp }, pals: [...state.pals], hired: [...state.hired], gifts: [...state.gifts], tricks: [...state.tricks], tv: state.tv, tales: [...state.tales] });
  const syncKey = o => JSON.stringify([o.gen, Object.keys(o.stars).sort().map(k => [k, o.stars[k]]), [...o.met].sort(), o.earned, Object.keys(TP.SKILLS).map(k => [o.tree[k], o.xp[k]]), o.pals, o.hired, o.gifts, o.tricks, o.tv, o.tales]);
  function merge(raw) {
    const r = clean(raw), before = syncKey(syncable());
    if (sync.reset) { state.gen = Math.max(state.gen, r.gen + 1); sync.reset = false; }
    if (r.gen > state.gen) {
      state.gen = r.gen; state.stars = r.stars; state.met = r.met; state.earned = r.earned; state.tree = r.tree; state.xp = r.xp; state.pals = r.pals; state.hired = r.hired; state.gifts = r.gifts; state.tricks = r.tricks; state.tv = r.tv; state.tales = r.tales; state.run = null;
    } else if (r.gen === state.gen) {
      for (const k in r.stars) state.stars[k] = Math.max(state.stars[k] || 0, r.stars[k]);
      state.met = cleanMet([...state.met, ...r.met]); state.earned = Math.max(state.earned, r.earned);
      for (const k in state.tree) state.tree[k] = state.tree[k].map((t, i) => Math.max(t, r.tree[k][i]));
      for (const k in state.xp) state.xp[k] = Math.max(state.xp[k], r.xp[k], treeXP(state.tree[k]));
      const both = (a, b, set) => Object.keys(set).filter(k => a.includes(k) || b.includes(k));
      state.pals = both(state.pals, r.pals, TP.PETS); state.hired = both(state.hired, r.hired, TP.HEROES); state.gifts = both(state.gifts, r.gifts, TP.HEROES); state.tales = both(state.tales, r.tales, TP.TALES);
      if (r.tv > state.tv || (r.tv === state.tv && r.tricks.length > state.tricks.length)) { state.tricks = r.tricks; state.tv = r.tv; }
    }
    if (syncKey(syncable()) !== before) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* account copy still holds it */ }
      if (screen !== 'game' && !dialogs.length) go(screen);
    }
  }
  function queueSync(ms = 1500) {
    if (!sync.doc) return;
    if (sync.last !== null && syncKey(syncable()) === sync.last) return;
    clearTimeout(sync.timer); sync.timer = setTimeout(runSync, ms);
  }
  // read, merge, then write if anything differs; one pass at a time
  async function runSync() {
    if (!sync.doc) return;
    if (sync.busy) { sync.again = true; return; }
    sync.busy = true;
    let retry = 0;
    try {
      const snap = await sync.doc.get();
      if (snap.metadata && snap.metadata.fromCache === true) retry = 8000;
      else {
        const data = snap.exists ? snap.data() : null;
        const remote = data ? clean(data) : null;
        if (data) merge(data); else sync.reset = false;
        const mine = syncable(), key = syncKey(mine);
        if (!remote || syncKey(remote) !== key) await sync.doc.set(mine);
        sync.last = key; sync.ok = true; sync.seen = Date.now();
      }
    } catch (e) { sync.ok = false; retry = 20000; }
    sync.busy = false;
    if (sync.again) { sync.again = false; retry = retry || 500; }
    if (retry) { clearTimeout(sync.timer); sync.timer = setTimeout(runSync, retry); }
    else queueSync();
    paintSaved();
  }
  async function connect() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      sync.doc = db.doc('data/users/' + id + '/save');
      runSync();
    } catch (e) { /* stays on this device */ }
  }
  function paintSaved() {
    const el = document.querySelector('.saved');
    if (!el) return;
    const synced = sync.ok && sync.last === syncKey(syncable());
    el.textContent = synced ? 'Saved to your account' : localOk ? 'Saved on this device' : 'This browser is not keeping saves, so progress lasts until you close the page';
  }

  /* ---------- dialogs ---------- */
  const dialogs = [];
  function dialog({ cls, label, title, x = true, sticky, onclose }, ...body) {
    const el = h('dialog' + (cls ? '.' + cls : ''), { 'aria-label': label || title, tabindex: '-1' });
    const d = { el, close(quiet) {
      const i = dialogs.indexOf(d);
      if (i < 0) return;
      dialogs.splice(i, 1); el.close(); el.remove();
      if (!quiet && onclose) onclose();
    } };
    if (title && x) el.append(h('.top', null, h('h2', null, title), icoBtn('close', 'Close', () => d.close())));
    else if (title) el.append(h('h2', null, title));
    el.append(...body.flat(9).filter(Boolean));
    el.addEventListener('cancel', e => { e.preventDefault(); if (!sticky) d.close(); });
    let downOut = false;
    el.addEventListener('pointerdown', e => { downOut = e.target === el && outside(el, e); });
    el.addEventListener('click', e => { if (!sticky && downOut && e.target === el && outside(el, e)) d.close(); });
    document.body.append(el);
    dialogs.push(d);
    el.showModal(); el.focus(); el.scrollTop = 0;
    return d;
  }
  function outside(el, e) { const r = el.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }
  const closeAll = () => { while (dialogs.length) dialogs[dialogs.length - 1].close(true); };

  // a 0 to 100 slider: heard while it moves, saved when it is let go
  function dial(label, get, set) {
    const n = h('output', null, String(get())), i = h('input', { type: 'range', min: '0', max: '100', step: '1', 'aria-label': label, style: { '--v': get() } });
    i.value = get();
    i.addEventListener('input', () => { set(+i.value); n.textContent = i.value; i.style.setProperty('--v', i.value); });
    i.addEventListener('change', () => { persist(); sfx('tap'); });
    return h('label.dial', null, h('span', null, label), n, i);
  }
  function setMusic(v) { state.mus = v; try { TP.setMusic(v); } catch (e) { /* no audio */ } }
  // 0 is off, the last volume is kept
  function setVolume(v) { if (v) state.vol = v; state.sound = v > 0; try { TP.setVolume(state.vol); TP.setMuted(!v); } catch (e) { /* no audio */ } }
  // each world plays the tune in its own key
  function tune(name, level) { try { TP.music(name, level === undefined ? 0 : [0, 2, -3, 3, -1, 4, -2, 1, 5, -4, 2, -3][TP.LEVELS[level].w % 12]); } catch (e) { /* no audio */ } }
  function openSettings() {
    const zone = h('div', { style: { 'margin-top': '14px' } });
    const idle = () => zone.replaceChildren(h('.row', null, btn('', 'Reset progress', () => {
      zone.replaceChildren(h('.note', { role: 'group', 'aria-label': 'Reset progress' },
        h('p', null, h('b', null, 'Start over? '), 'All stars, treats, XP, skills, friends and the level you are in will be cleared. Your 3 saves stay.'),
        h('.row', { style: { 'margin-top': '12px' } }, btn('butter', 'Keep playing', idle), btn('', 'Clear it all', reset))));
      zone.querySelector('button').focus(); zone.scrollIntoView({ block: 'nearest' });
    })));
    const reset = () => {
      const keep = state;
      state = clean({ gen: keep.gen + 1, sound: keep.sound, vol: keep.vol, mus: keep.mus, speed: keep.speed });
      sync.reset = !!(window.claude && window.claude.use) && sync.last === null;
      leaveGame(true); closeAll(); persist(); go('home'); say('Progress cleared');
    };
    idle();
    dialog({ title: 'Settings', onclose: () => { if (screen === 'home') go('home'); } },
      dial('Volume', () => (state.sound ? state.vol : 0), setVolume),
      dial('Music', () => state.mus, setMusic),
      h('.row.keep', null, btn('butter', 'Save or load', openSaves)),
      zone, h('p.saved'));
    paintSaved();
  }

  /* ---------- the three saves ---------- */
  // each one is a copy of the whole game. They live next to the automatic save, on this device
  const SAVES = KEY + '-saves';
  function readSaves() {
    let a = []; try { a = JSON.parse(localStorage.getItem(SAVES)) || []; } catch (e) { /* none yet */ }
    return [0, 1, 2].map(i => (Array.isArray(a) && plain(a[i]) && plain(a[i].state) ? { at: Number.isFinite(a[i].at) ? a[i].at : 0, state: clean(a[i].state) } : null));
  }
  function openSaves() {
    const list = h('.saves'), word = h('p.sub', { role: 'status' }, 'The game also saves by itself after every wave.');
    const day = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    let ask = null; // { i, what } while a save waits for a yes
    const save = i => {
      keepRun();
      const all = readSaves(); all[i] = { at: Date.now(), state };
      try { localStorage.setItem(SAVES, JSON.stringify(all)); word.textContent = `Saved in ${i + 1}`; sfx('unlock'); } catch (e) { word.textContent = 'This browser is not keeping saves'; }
      ask = null; paint();
    };
    const load = i => {
      const q = readSaves()[i], keep = state; if (!q) return;
      state = clean({ ...q.state, gen: keep.gen + 1, sound: keep.sound, vol: keep.vol, mus: keep.mus, speed: keep.speed }); // the newer count makes the account copy follow
      sync.reset = !!(window.claude && window.claude.use) && sync.last === null;
      leaveGame(true); closeAll(); persist(); go('home'); say('Game loaded');
    };
    const paint = () => list.replaceChildren(...readSaves().map((q, i) => {
      const s = q && q.state, stars = s ? Object.values(s.stars).reduce((a, b) => a + b, 0) : 0;
      let next = 0; if (s) while (next < LAST && [0, 1, 2].some(d => s.stars[next + '-' + d])) next++;
      if (ask && ask.i === i) return h('.saveat.ask', null, h('p', null, ask.what === 'load' ? 'Load this save? The game you are playing now will be replaced.' : 'Replace this save with your game now?'),
        h('.row', null, btn('butter', 'Cancel', () => { ask = null; paint(); }), btn('go', ask.what === 'load' ? 'Load' : 'Replace', () => (ask.what === 'load' ? load : save)(i))));
      return h('.saveat' + (s ? '' : '.none'), null, h('span.pic', null, s ? petPic(s.hero, 48) : String(i + 1)),
        h('span.txt', null, h('b', null, s ? (s.run ? `Level ${s.run.level + 1}, wave ${s.run.data.wave + 1}` : `Level ${next + 1}`) : `Save ${i + 1}`), h('small', null, s ? [svg('star'), `${stars}, ${day(q.at)}`] : 'Empty')), h('span.acts', null,
        btn('butter', 'Save', () => { if (s) { ask = { i, what: 'save' }; paint(); } else save(i); }, { 'aria-label': `Save in ${i + 1}` }),
        s && btn('go', 'Load', () => { ask = { i, what: 'load' }; paint(); }, { 'aria-label': `Load save ${i + 1}` })));
    }));
    paint();
    dialog({ title: 'Save game' }, word, list);
  }

  /* ---------- screens ---------- */
  let screen = 'home', view = null, game = null; // game = live session, see enterGame
  // iPhones frost whatever lies under the status bar unless something solid is pinned there: .cap is that strip, in the color of the screen's top edge
  function mount(el, top = '#ff9d8a') {
    root.replaceChildren(el, h('i.cap', { 'aria-hidden': 'true', style: { '--top': top } })); view = el;
    document.body.style.backgroundColor = top;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = top;
  }
  const from = { pets: 'home', skills: 'home', heroes: 'home', story: 'home' };
  function go(name, back) {
    const now = game ? 'map' : screen;
    if (!back && from[name] && now !== name) from[name] = now === 'home' || now === 'map' || (name === 'skills' && now === 'pets') ? now : from[now] && from[now] !== name ? from[now] : 'home';
    if (name === 'game') { if (!game) { const r = savedRun(); if (r) return resume(r); name = 'map'; } else return; }
    leaveGame(); tune('home');
    screen = name;
    ({ home: showHome, map: showMap, pets: showPets, skills: showSkills, heroes: showHeroes, story: showStory }[name] || showHome)();
  }

  let homeCv = null;
  function showHome() {
    screen = 'home';
    const run = savedRun();
    homeCv = h('canvas', { 'aria-hidden': 'true' });
    homeCv.t0 = -1;
    mount(h('main.screen.home', null, homeCv,
      h('.title', null, h('h1', null, 'Treat Patrol'), h('p', null, 'Cats and dogs guard the treat bowl')),
      h('.corner', null, icoBtn('gear', 'Settings', openSettings)),
      h('.menu', null,
        run ? btn('go.big', `Continue level ${run.level + 1}`, () => resume(run)) : btn('go.big', 'Play', () => totalStars() ? go('map') : openPrep(0)),
        (run || totalStars() > 0) && run && btn('butter', 'Level map', () => go('map')),
        h('i.turn'), btn('butter' + (petNews() ? '.fresh' : ''), 'Pets', () => go('pets')), btn('butter' + (heroNews() ? '.fresh' : ''), 'Heroes', () => go('heroes')), btn('butter' + (canLearn() || canTrick() ? '.fresh' : ''), 'Skills', () => { skillTab = 'tricks'; go('skills'); }), btn('butter', 'Story', () => go('story')))));
  }

  const bar = (title, ...more) => h('header.bar', null, screen === 'pets' && petTab === 'foes' ? icoBtn('back', 'Pets', () => { petTab = 'pets'; showPets(); }) : from[screen] ? icoBtn('back', 'Back', () => go(from[screen], true)) : icoBtn('back', 'Home', () => go('home')), h('h1', null, title), more);
  let spot = null, mapWatch = null, page = null; // spot = stop where the hero was last seen, page = trail being looked at
  const pageOf = level => TP.MAPS.findIndex(m => level <= m.to);
  const pageStars = m => { let n = 0; for (let l = m.from; l <= m.to; l++) for (let d = 0; d < 3; d++) n += starsOf(l, d); return n; };
  function turnTo(p) { page = p; showMap(); }
  function openWorlds() {
    const d = dialog({ title: 'Worlds', cls: 'worlds' }, TP.MAPS.map((m, i) => {
      const open = isOpen(m.from);
      return h('button.wrow' + (i === page ? '.on' : ''), { onclick: () => { d.close(true); turnTo(i); } },
        h('span.swatch', { style: { background: `linear-gradient(135deg, ${TP.WORLDS[m.worlds[0]].g1} 50%, ${TP.WORLDS[m.worlds[0]].path} 50%)` } }, open ? null : svg('lock')),
        h('span.wn', null, h('b', null, m.n), h('small', null, `Levels ${m.from + 1} to ${m.to + 1}`)), h('span.tally', null, svg('star'), `${pageStars(m)}/${(m.to - m.from + 1) * 9}`));
    }));
    const on = d.el.querySelector('.on'); if (on) on.scrollIntoView({ block: 'center' });
  }
  function showMap() {
    const here = pageOf(currentLevel());
    if (screen !== 'map' || page === null) page = here;
    screen = 'map';
    if (mapWatch) mapWatch.disconnect();
    const cur = currentLevel(), hero = unlocked(state.hero) ? state.hero : 'captain';
    const cv = h('canvas', { 'aria-hidden': 'true' }), stops = h('.stops'), trail = h('.trail', null, cv, stops), M = TP.MAPS[page], mine = page === here;
    const el = h('main.screen.scroll.map', null, bar('Map', h('span.tally', { 'aria-label': `${totalStars()} of ${(LAST + 1) * 9} stars` }, svg('star'), `${totalStars()}/${(LAST + 1) * 9}`), btn('butter' + (petNews() ? '.fresh' : ''), 'Pets', () => go('pets'))),
      h('nav.trip', { 'aria-label': 'Worlds' }, h('button.arr', { 'aria-label': 'Previous world', disabled: page === 0, onclick: () => turnTo(page - 1) }, svg('back')),
        h('button.now', { onclick: openWorlds, 'aria-label': `${M.n}, levels ${M.from + 1} to ${M.to + 1}. Choose a world` }, h('b', null, M.n), h('small', null, `Levels ${M.from + 1} to ${M.to + 1}`)),
        h('button.arr.nx', { 'aria-label': 'Next world', disabled: page === TP.MAPS.length - 1, onclick: () => turnTo(page + 1) }, svg('back'))), trail,
      h('.dockbtn', null, btn('coral' + (canLearn() || canTrick() ? '.fresh' : ''), [svg('tree'), 'Skills'], () => { skillTab = 'tricks'; go('skills'); }), btn('coral' + (heroNews() ? '.fresh' : ''), [svg('charge'), 'Heroes'], () => go('heroes'))));
    mount(el);
    let width = 0;
    const draw = () => {
      const w = Math.round(trail.clientWidth);
      if (!w || w === width) return;
      const first = !width, mid = first ? 0 : (el.scrollTop + el.clientHeight / 2) / trail.clientHeight;
      width = w;
      const L = TP.mapLayout(w, page), q = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(9e6 / (w * L.h)));
      // world signs stand on the side the road is not using
      const y = page ? [] : [L.h - 28, ...L.borders.map(b => b - 2)], at = l => L.at[l - M.from];
      L.signs = y.map((sy, i) => {
        const near = L.road.reduce((m, p) => Math.abs(p.y - sy) < Math.abs(m.y - sy) ? p : m);
        return { x: i ? (near.x > w / 2 ? Math.max(108, w * .2) : w - Math.max(108, w * .2)) : Math.max(76, w * .2), y: sy };
      });
      trail.style.height = L.h + 'px';
      cv.width = Math.round(w * q); cv.height = Math.round(L.h * q);
      const c = cv.getContext('2d'); c.scale(q, q);
      TP.paintMap(c, L, mine ? at(cur) : page < here ? 1e9 : -1);
      const pos = p => ({ left: p.x + 'px', top: p.y + 'px' });
      const me = mine && h('.me', { 'aria-hidden': 'true', style: pos(L.stops[cur - M.from]) }, h('div', null, petPic(hero, 62)));
      const gate = page < TP.MAPS.length - 1 && h('button.gate', { style: { left: '50%', top: (page ? 48 : 60) + 'px' }, onclick: () => turnTo(page + 1) }, `To ${TP.MAPS[page + 1].n}`);
      stops.replaceChildren(
        ...L.signs.map((q, i) => h('h2.sign', { style: pos(q) }, TP.WORLDS[i].n)),
        ...L.stops.map((q, i) => stopAt(TP.LEVELS[M.from + i], M.from + i, M.from + i === cur, q, w)),
        ...[gate, me].filter(Boolean));
      if (first) {
        el.scrollTop = mine ? L.stops[cur - M.from].y - el.clientHeight * .5 : L.h;
        if (!mine) return;
        const from = spot; spot = cur;
        if (from !== null && from >= M.from && from < cur && !calm.matches && me.animate) {
          const path = L.road.slice(at(from), at(cur) + 1), end = L.stops[cur - M.from];
          me.animate(path.map(p => ({ transform: `translate(${p.x - end.x}px, ${p.y - end.y}px)` })), { duration: 1500, easing: 'ease-in-out', delay: 250, fill: 'backwards' });
        }
      } else el.scrollTop = mid * L.h - el.clientHeight / 2;
    };
    draw();
    if (window.ResizeObserver) { mapWatch = new ResizeObserver(draw); mapWatch.observe(trail); }
  }
  function stopAt(lv, i, now, p, w) {
    const open = isOpen(i), got = beaten(i), best = Math.max(...[0, 1, 2].map(d => starsOf(i, d)));
    const gift = TP.rewards(i + 1), any = gift.picks.length + gift.heroes.length > 0;
    const c = h('button.stop.w' + lv.w + (got ? '.done' : '') + (now && !got ? '.now' : '') + (open ? '' : '.shut') + (p.x > w / 2 ? '.right' : ''), {
      style: { left: p.x + 'px', top: p.y + 'px' }, 'aria-disabled': open ? null : 'true',
      'aria-label': `Level ${i + 1}, ${lv.n}. ${TP.bossOf(i) ? 'Boss level. ' : ''}` + (open ? `Best: ${best} of 3 stars. ` : `Beat level ${i} to open. `) + (!any || got ? '' : gift.picks.length ? `Lets you choose a new ${TP.GROUPS[gift.picks[0]].one}` : 'Brings a new hero'),
      onclick: () => { if (open) return openPrep(i); shake(c.firstChild); say(`Beat level ${i} to open`); },
    }, h('span.disc', null, open ? h('b', null, String(i + 1)) : svg('lock')),
      TP.bossOf(i) && h('span.bossy', null, foePic(TP.bossOf(i), 34)),
      open && h('span.stars', null, [1, 2, 3].map(n => svg(n <= best ? 'star' : 'star0'))),
      h('span.name', null, lv.n),
      !got && any && h('span.gift', null, gift.picks.map(g => h('span.q', { style: { '--tone': HUE[g] } }, petPic(TP.GROUPS[g].lead, 34, true), h('b', null, '?'))), gift.heroes.map(k => petPic(k, 34, true))));
    return c;
  }
  function shake(el) { if (!calm.matches && el.animate) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], 220); }

  /* ---------- the story ---------- */
  const reached = q => q.after ? beaten(q.level) : isOpen(q.level), pieces = () => TP.CHAPTERS.map((c, i) => i).filter(i => beaten(TP.CHAPTERS[i].to));
  const nameOf = k => TP.def(k) ? TP.def(k).n : TP.FOES[k].n;
  // plays scenes one after the other, then calls done. A tap goes on, Skip or Escape ends it
  function playTales(list, done) {
    const Q = list.flatMap(q => q.lines.map((l, i) => ({ l, q, i }))); let at = -1, cast = [], who = '', t0 = performance.now(), live = true;
    const cv = h('canvas', { 'aria-hidden': 'true' }), name = h('b.who'), text = h('p'), pic = h('.shown', { 'aria-hidden': 'true' }), step = h('.dots', { 'aria-hidden': 'true' });
    const box = h('.say', { 'aria-live': 'polite' }, name, text, h('.went', null, step, btn('go', 'Next', null)));
    const sec = () => (performance.now() - t0) / 1000;
    const end = () => { if (!live) return; live = false; for (const q of list) if (!state.tales.includes(q.id)) state.tales.push(q.id); state.tales = cleanTales(state.tales, state.stars); persist(); d.close(true); if (done) done(); };
    const enter = (q, k, when) => { // foes stand on the right. Without foes the friends share both sides
      const foe = !!TP.FOES[k], calmly = !q.lines.some(([x]) => TP.FOES[x]), p = { k, foe, at: when, said: -9, right: foe || (calmly && cast.filter(x => x.right).length < cast.filter(x => !x.right).length) };
      cast.push(p); if (when >= 0) sfx(foe ? TP.FOES[k].boss ? 'boss' : 'tap' : TP.def(k).sp === 'cat' ? 'meow' : 'woof');
      return p;
    };
    const next = () => {
      const was = Q[at]; if (++at >= Q.length) return end();
      const { l: [k, words, show], q, i } = Q[at];
      if (!was || was.q !== q) { cast = []; step.replaceChildren(...q.lines.map(() => h('i'))); if (!q.lines[0][0]) for (const x of q.id === '100a' ? ['captain', 'luna', 'boss'] : ['captain']) if (q.id !== '1b' && q.lines.some(([y]) => y === x)) enter(q, x, -1); }
      if (k) {
        const p = cast.find(x => x.k === k) || enter(q, k, sec());
        if (p.foe && q.glad <= i) p.glad = true;
        p.said = sec();
      }
      who = k; name.textContent = k ? nameOf(k) : ''; name.hidden = !k; text.textContent = words; box.classList.toggle('told', !k); box.classList.toggle('byfoe', !!TP.FOES[k]);
      [...step.children].forEach((e, n) => e.classList.toggle('on', n <= i));
      pic.replaceChildren(...(show === 'gold' ? [TP.goldPic(150)] : show === 'scrap' ? [TP.scrapPic(q.w, 170)] : show === 'photo' ? [TP.photoPic(Math.min(300, innerWidth - 60), TP.CHAPTERS.map((c, n) => n))] : []));
      if (at === Q.length - 1) box.querySelector('.btn').textContent = 'Done';
    };
    const d = dialog({ cls: 'tale', label: 'Story', x: false, sticky: true }, cv, btn('skip', 'Skip', e => { e.stopPropagation(); sfx('tap'); end(); }), pic, box);
    d.el.addEventListener('cancel', end); d.el.addEventListener('click', next);
    const draw = () => {
      if (!live || !d.el.isConnected) return; requestAnimationFrame(draw);
      const w = d.el.clientWidth, H = d.el.clientHeight, q = Math.min(2, window.devicePixelRatio || 1); if (!w || !Q[at]) return;
      if (cv.width !== Math.round(w * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(w * q); cv.height = Math.round(H * q); }
      TP.paintStage(cv.getContext('2d'), w, H, Math.round(H - Math.max(box.offsetHeight, 150) - (H < 480 ? 26 : 62)), Q[at].q.w, cast, who, sec(), calm.matches);
    };
    next(); draw(); box.querySelector('.btn').focus();
  }
  // ---- on the board ----
  // A scene of the level plays on the road: foes come in at the entrance, friends from the bowl. The level waits until it is over
  const NEWCOMER = { '3a': 'luna', '6a': 'bark', '9a': 'shadow', '15a': 'queen', '25a': 'sue', '45a': 'miso', '65a': 'puff', '85a': 'ryu' }, WAITING = { '12a': ['boss'], '60b': ['thunder'], '100b': ['boss', 'luna'], '100a': ['boss', 'luna'] };
  const unseen = (level, after) => { const q = TP.TALES[level + 1 + (after ? 'a' : 'b')]; return q && !state.tales.includes(q.id) ? q : null; };
  function actOut(S, q, done) {
    const g = S.g, B = S.B, u = S.u, P = g.paths[0], who = q.lines.map(l => l[0]).filter(Boolean), name = h('b.who'), text = h('p'), go = btn('go', 'Next', null);
    const box = h('.speech', { 'aria-live': 'polite' }, name, text, h('.went', null, btn('link', 'Skip', e => { e.stopPropagation(); end(); }), go)), wrap = h('.acting', { onclick: () => next() }, box);
    let at = -1, pic = null, drop = null, friends = 0, strangers = 0;
    const shut = [u.row, u.tray.parentNode, u.pod, u.up], lock = on => shut.forEach(e => { e.inert = on; });
    const find = k => g.pets.find(p => p.k === k) || B.cast.find(x => x.k === k && !x.leave);
    const enter = (k, there) => {
      const foe = !!TP.FOES[k], far = foe || NEWCOMER[q.id] === k, home = far ? -1.6 : P.len + 1.4, to = far ? (foe && TP.FOES[k].boss ? 1.9 : 1.5) + strangers++ * 1.8 : P.len - 1.7 - friends++ * 1.75;
      if (!there) sfx(foe ? TP.FOES[k].boss ? 'boss' : 'tap' : TP.def(k).sp === 'cat' ? 'meow' : 'woof');
      return B.enter({ k, foe, home, to, d: there ? to : home });
    };
    const end = () => {
      if (S.act !== act) return; S.act = null; wrap.remove(); lock(false); B.exit();
      if (!state.tales.includes(q.id)) state.tales.push(q.id); state.tales = cleanTales(state.tales, state.stars); persist(); S.sig = S.traySig = ''; done();
    };
    const next = () => {
      if (drop && !drop.got) { drop.got = true; drop.el.classList.add('got'); sfx('unlock'); go.textContent = 'Next'; return; } // the piece is picked up off the road
      if (drop) { drop.el.remove(); drop = null; } if (pic) { pic.remove(); pic = null; }
      if (++at >= q.lines.length) return end();
      const [k, words, show] = q.lines[at], was = act.man, boss = B.cast.find(x => x.k === 'boss');
      const man = act.man = k ? find(k) || enter(k) : null;
      if (boss && q.glad <= at) boss.glad = true;
      if (man) { if (man.act) man.said = B.now; else man.atk = 1; if (k && was !== man) for (const x of [...B.cast, ...g.pets]) if (x !== man && Math.abs(spotOf(man).x - spotOf(x).x) > .4) x.face = spotOf(man).x > spotOf(x).x ? 1 : -1; }
      name.hidden = !k; name.textContent = k ? nameOf(k) : ''; text.textContent = words; box.classList.toggle('told', !k); box.classList.toggle('byfoe', !!TP.FOES[k]);
      go.textContent = show === 'scrap' ? 'Pick it up' : at === q.lines.length - 1 ? q.after ? 'Done' : 'Play' : 'Next';
      if (show === 'gold') { if (boss && q.id !== '100a') boss.hold = true; else wrap.append(pic = h('.held', null, TP.goldPic(130))); }
      if (show === 'photo') wrap.append(pic = h('.held', null, TP.photoPic(Math.min(250, u.board.clientWidth - 40), TP.CHAPTERS.map((c, n) => n))));
      if (show === 'scrap') { const o = S.last || B.cast[0] || { x: TP.W / 2, y: TP.H / 2 }; drop = { el: h('.drop', { 'aria-hidden': 'true' }, TP.scrapPic(q.w, 150)), x: clamp(o.x, 1, TP.W - 1), y: clamp(o.y, 1, TP.H - 1) }; wrap.append(drop.el); }
      act.place();
    };
    const act = S.act = { q, man: null, next, end, place() {
      const b = u.board.getBoundingClientRect(), to = (x, y) => { const p = B.point(x - .5, y - .5); return { x: p.x - b.left, y: p.y - b.top }; };
      if (drop) { const p = to(drop.x, drop.y); drop.el.style.setProperty('--x', p.x + 'px'); drop.el.style.setProperty('--y', p.y + 'px'); }
      sayAt(S, box, act.man, b);
    } };
    for (const x of q.after && TP.bossOf(q.level) && who.includes(TP.bossOf(q.level)) ? [TP.bossOf(q.level)] : WAITING[q.id] || []) if (!find(x)) enter(x, x !== 'luna' || q.after);
    if (!q.lines[0][0] && q.id !== '1b' && who.includes('captain') && !find('captain')) enter('captain');
    showClear(S, null); select(null); lock(true); u.board.append(wrap); next(); go.focus({ preventScroll: true });
  }
  const spotOf = p => (p.act || p.hp !== undefined ? p : { x: p.c + .5, y: p.r + .5 }); // actors and foes know their place, pets stand in a cell
  // puts a bubble above somebody, or below or beside where there is more room, and always inside the board
  function sayAt(S, el, man, b) {
    b = b || S.u.board.getBoundingClientRect(); const w = el.offsetWidth, hh = el.offsetHeight, W = b.width, H = b.height, st = el.style;
    if (!man) { st.left = (W - w) / 2 + 'px'; st.top = H - hh - 14 + 'px'; el.dataset.tip = ''; return; }
    const at = spotOf(man), p = S.B.point(at.x - .5, at.y - .5), z = (man.act ? S.B.sizeOf(man) : man.scale || 1) * S.B.cell, x = p.x - b.left, y = p.y - b.top, up = y - z * .72 - hh - 12, low = y + z * .5 + 14;
    let left = clamp(x - w / 2, 6, W - w - 6), top, tip;
    if (up >= 2) { top = up; tip = 'down'; } else if (low + hh <= H - 4) { top = low; tip = 'up'; }
    else { top = clamp(y - hh / 2, 6, H - hh - 6); const right = x + z * .6 + 14; left = right + w < W - 4 ? right : clamp(x - z * .6 - 14 - w, 6, W - w - 6); tip = 'none'; }
    st.left = left + 'px'; st.top = top + 'px'; el.dataset.tip = tip; st.setProperty('--tip', clamp(x - left, 24, w - 24) + 'px');
  }
  // ---- while a wave runs: short words that ask for nothing and do not stop the game ----
  function speak(S, man, words) { if (words && man) { S.talks = S.talks || []; if (S.talks.length < 3) S.talks.push({ man, words }); } }
  const onBoard = (g, m) => g.foes.includes(m) || g.pets.includes(m);
  function talkTick(S, dt) {
    const g = S.g, hero = g.pets.find(p => p.k === g.hero), once = id => !S.told.has(id) && !!S.told.add(id), V = TP.VOICE[g.hero], T = TP.TAUNT[g.level + 1];
    for (const f of g.foes) if (TP.FOES[f.k].boss && T && f.d > 1) { if (once('say-boss')) { speak(S, f, T[0]); speak(S, hero, V[1]); } if (f.hp < f.max / 2 && once('say-half')) speak(S, f, T[1]); }
    if (g.foes.length) { const f = g.foes.find(f => TP.FOES[f.k].boss) || g.foes[0]; S.last = { x: f.x, y: f.y }; } // where the last foe was: a photo piece lies there
    if (S.lives !== undefined && g.lives < S.lives && g.lives > 0 && once('say-leak')) speak(S, hero, V[2]);
    S.lives = g.lives;
    if (S.talk && ((S.talk.t -= dt) <= 0 || !onBoard(g, S.talk.man) || g.over)) { S.talk.el.remove(); S.talk = null; }
    while (!S.talk && !g.over && S.talks && S.talks.length) {
      const q = S.talks.shift(); if (!onBoard(g, q.man)) continue;
      const foe = !!TP.FOES[q.man.k], el = h('.speech.mini' + (foe ? '.byfoe' : ''), { role: 'status' }, h('p', null, q.words)); S.u.board.append(el); S.talk = { man: q.man, el, t: 1.6 + q.words.length * .045 };
      if (!foe) sfx(TP.def(q.man.k).sp === 'cat' ? 'meow' : 'woof');
    }
    if (S.talk) sayAt(S, S.talk.el, S.talk.man);
  }
  function showStory() {
    screen = 'story';
    const got = pieces(), all = Object.values(TP.TALES), seen = all.filter(reached).length, cur = pageChapter();
    const card = (c, i) => {
      const list = TP.talesOf(i), open = list.filter(reached), done = beaten(c.to), W = TP.WORLDS[i];
      return h('button.chap' + (open.length ? '' : '.shut') + (i === cur ? '.now' : ''), { 'aria-disabled': open.length ? null : 'true', 'aria-label': open.length ? `Read chapter ${i + 1}, ${c.n}` : `Chapter ${i + 1}. Opens at level ${c.from + 1}`, onclick: e => { if (open.length) playTales(open); else shake(e.currentTarget); } },
        h('span.swatch', { style: { background: `linear-gradient(135deg, ${W.g1} 50%, ${W.path} 50%)` } }, open.length ? h('b', null, String(i + 1)) : svg('lock')),
        h('span.txt', null, h('b', null, open.length ? c.n : W.n), h('small', null, !open.length ? `Opens at level ${c.from + 1}` : done ? c.sum : `${W.n}, ${open.length} of ${list.length} scenes`)), open.length > 0 && h('span.read', { 'aria-hidden': 'true' }, 'Read'));
    };
    mount(h('main.screen.scroll.story', null, bar('Story', h('span.tally', { 'aria-label': `${seen} of ${all.length} scenes` }, svg('book'), `${seen}/${all.length}`)),
      h('.storypage', null, h('section.album', null, h('.frame', { role: 'img', 'aria-label': `Torn photo, ${got.length} of 12 pieces found` }, TP.photoPic(300, got)), h('h2', null, got.length === 12 ? 'The whole family' : 'The torn photo'),
        h('p', null, got.length === 12 ? 'Boop, Wam and their very first friend.' : got.length ? `${got.length} of 12 pieces found. Finish a world to find the next one.` : 'Finish a world to find a piece of it. There are 12.')), h('.chaps', null, TP.CHAPTERS.map(card)))));
  }
  const pageChapter = () => TP.LEVELS[currentLevel()].w;

  let petTab = 'pets', petGroup = 0;
  const HUE = ['#ffa996', '#93daf0', '#ffd86b', '#b4e07f', '#cdb8f3'], SCENE = [0, 1, 3, 6, 2];
  const xpTag = n => h('span.xp', null, h('i', null, 'XP'), num(n));
  function showFoes() {
    const wrap = h('.wrap'), max = f => Math.max(...Object.values(TP.FOES).filter(x => !x.boss).map(x => x[f]));
    wrap.append(h('h2', null, 'Special foes'), h('p', null, 'Some foes ignore some attacks. Pick upgrade paths that get through.'), h('.foes', null, Object.entries(TP.TRAITS).map(([k, t]) => h('article.foe', null, traitPic(k), h('div', null, h('h3', null, t.n), h('p', null, t.d), h('small', null, `From level ${t.from}`))))), h('h2', null, 'Foes'));
    wrap.append(h('.foes', null, Object.entries(TP.FOES).map(([k, f]) => {
      const met = state.met.includes(k);
      return h('article.foe' + (met ? '' : '.unmet'), null, foePic(k, 72), met
        ? h('div', null, h('h3', null, f.n), h('p', null, f.d), h('.facts', null, meter('Health', f.hp / max('hp')), meter('Speed', f.spd / max('spd'))))
        : h('div', null, h('h3', null, 'Not met yet'), h('p', null, `Shows up from level ${f.from}`)));
    })));
    mount(h('main.screen.scroll.pets', null, bar('Foes'), wrap));
  }
  function showPets() {
    screen = 'pets';
    if (petTab === 'foes') return showFoes();
    const scene = h('canvas.scene', { 'aria-hidden': 'true' });
    const line = h('p.line', { 'aria-live': 'polite' }), cards = h('.crew', { role: 'tabpanel' }), dock = h('.dock', { role: 'tablist', 'aria-label': 'Groups' });
    const turn = n => { petGroup = (petGroup + n + 4) % 4; paint(n); };
    const names = TP.GROUPS.map(q => q.n), leads = TP.GROUPS.map(q => q.lead);
    dock.append(...names.map((n, g) => h('button.badge', { role: 'tab', style: { '--tone': HUE[g] }, onclick: () => { const way = Math.sign(g - petGroup); petGroup = g; paint(way); } }, h('span.disc', null, petPic(leads[g], 58)), h('b', null, n))));
    const card = k => {
      const p = TP.def(k), have = unlocked(k), pick = !have && picks(petGroup) > 0, full = have && state.tree[k].every(t => t >= TP.TIERS), fresh = have && ready(k);
      const foot = have ? h('span.foot' + (fresh ? '.good' : ''), null, full ? 'All learned' : xpTag(xpOf(k)))
        : pick ? h('span.foot.good', null, 'Choose') : h('span.foot', null, svg('lock'), nextPick(petGroup) ? `Level ${nextPick(petGroup)}` : 'Later');
      const say = have ? full ? 'Everything learned' : `${xpOf(k)} XP${fresh ? ', can learn something' : ''}` : pick ? 'You can choose this pet' : `Locked. Opens after level ${nextPick(petGroup)}`;
      return h('button.crewcard' + (have ? '' : pick ? '.offer' : '.shut') + (fresh ? '.fresh' : ''), { 'aria-label': `${p.n}, ${p.breed}. ${say}`, onclick: () => { if (have) { skillPet = k; skillTab = 'paths'; go('skills'); } else openPet(k); } }, h('b', null, p.n), h('span.art', null, petPic(k, 132)), foot);
    };
    function paint(way) {
      const n = picks(petGroup), G = TP.GROUPS[petGroup], next = nextPick(petGroup);
      cards.style.setProperty('--tone', HUE[petGroup]); cards.setAttribute('aria-label', names[petGroup]);
      cards.replaceChildren(...G.pets.map(card));
      line.classList.toggle('good', n > 0);
      line.replaceChildren(n > 1 ? `Choose ${n} new ${G.one}s` : n ? `Choose a new ${G.one}` : !left(petGroup).length ? G.d : next ? `Your next ${G.one} pick comes after level ${next}` : G.d);
      [...dock.children].forEach((b, g) => { b.setAttribute('aria-selected', String(g === petGroup)); b.classList.toggle('fresh', picks(g) > 0 || TP.GROUPS[g].pets.some(ready)); });
      const w = Math.ceil(innerWidth / 2), hh = Math.ceil(innerHeight / 2); scene.width = w; scene.height = hh; const c = scene.getContext('2d'); c.scale(.5, .5); TP.paintBackdrop(c, w * 2, hh * 2, SCENE[petGroup]);
      if (way && !calm.matches && cards.animate) cards.animate([{ transform: `translateX(${way * 40}px)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
    }
    const arrow = (n, label) => h('button.side' + (n > 0 ? '.nx' : ''), { 'aria-label': label, onclick: () => turn(n) }, svg('back'));
    const stage = h('.crewstage', null, arrow(-1, 'Previous group'), h('.crewroll', null, cards), arrow(1, 'Next group'));
    let x0 = null, y0 = 0; // a sideways swipe turns the page too
    stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) turn(dx < 0 ? 1 : -1); }, { passive: true });
    mount(h('main.screen.crewscreen', null, scene, bar('Pets', btn('butter' + (heroNews() ? '.fresh' : ''), 'Heroes', () => go('heroes')), btn('butter', 'Foes', () => { petTab = 'foes'; showPets(); })), line, stage, dock));
    paint(0);
  }
  const meter = (n, v, text) => [h('span', null, n), h('.meter', null, h('i', { style: { width: clamp(v * 100, 6, 100) + '%' } })), h('span', null, text == null ? '' : String(text))];
  function factsOf(k) {
    const p = TP.def(k), facts = [];
    if (p.dmg) facts.push(meter('Damage', Math.sqrt(p.dmg / 62), p.dmg), meter('Speed', Math.sqrt(p.rate / 4.2), `${p.rate}/s`));
    if (p.range) facts.push(meter('Range', Math.min(1, p.range / 4.6), p.range > 9 ? 'Everywhere' : p.range));
    if (p.buff) facts.push(meter('Boost', p.buff * 2, `+${Math.round(p.buff * 100)}%`));
    if (p.coin) facts.push(meter('Coins', .6, `${p.coin} every ${p.every} s`));
    return facts;
  }
  function openPet(k) {
    const p = TP.def(k), g = TP.groupOf(k), have = unlocked(k), pick = !have && picks(g) > 0;
    const d = dialog({ title: p.n, cls: 'petdlg' }, h('.portrait', null, petPic(k, 124)), h('p.sub.center', null, `${p.breed}, costs ${p.cost} coins`),
      h('p.center', null, p.d), h('.facts', null, factsOf(k)),
      p.dmg && !p.air && h('.note', null, 'Cannot hit flying foes.'),
      p.ty && h('p.center', null, h('b', null, TP.TYPES[p.ty]), ' attack'),
      pick && p.cost > 160 && currentLevel() < 12 && h('.note', null, 'Strong, but expensive. You can place fewer of these early on.'),
      pick && h('.row', null, btn('go', `Choose ${p.n}`, () => { if (unlocked(k) || !picks(g)) return; state.pals = cleanPals([...state.pals, k]); joined(d, k); })),
      !have && !pick && h('p.sub.center', null, svg('lock', 'small'), `You can choose again after level ${nextPick(g)}`));
  }

  /* ---------- heroes: everyone in one row on top, the chosen one below with every skill ---------- */
  let heroPick = null;
  function showHeroes() {
    screen = 'heroes';
    if (!heroPick) heroPick = unlocked(state.hero) ? state.hero : 'captain';
    const scene = h('canvas.scene', { 'aria-hidden': 'true' }), purse = h('span.purse', { 'aria-label': `${treats()} treats` }, svg('treat'), num(treats())), page = h('.heropage'), box = h('.herobox'), act = h('.heroact');
    const row = h('nav.squad.nine', { 'aria-label': 'All heroes', style: { '--tone': HUE[4] } }, Object.keys(TP.HEROES).map(k => h('button.mate' + (unlocked(k) ? '' : forSale(k) ? '.shut.sale' : '.shut') + (canHire(k) ? '.up' : ''), { 'data-k': k, title: TP.def(k).n, onclick: () => { heroPick = k; shown = 0; paint(); say(TP.def(k).n); } }, petPic(k, 54, !unlocked(k) && !forSale(k)), h('b', null, TP.def(k).n), h('i.dot'), unlocked(k) ? svg('tick', 'tick') : svg('lock', 'lock'))));
    let shown = 0; // skill whose look is on the big picture
    function paint() {
      const k = heroPick, p = TP.def(k), have = unlocked(k), sale = forSale(k), short = sale ? p.treats - treats() : 0, Q = TP.HEROSKILLS[k], lead = have && state.hero === k;
      for (const b of row.children) { const q = b.dataset.k; b.setAttribute('aria-pressed', String(q === k)); b.classList.toggle('lead', q === state.hero && unlocked(q)); b.setAttribute('aria-label', TP.def(q).n + (!unlocked(q) ? forSale(q) ? ', for sale' : ', locked' : q === state.hero ? ', leads your team' : '')); }
      const face = h('.face', null, petPic(k, 150, false, TP.heroForm(k, Q[shown].at)));
      box.replaceChildren(
        h('.heroid', { style: { '--tone': HUE[4] } }, face, h('.about', null, h('h2', null, p.n), h('p', null, p.breed), h('p.say', null, p.d)), h('.facts', null, factsOf(k))),
        h('ol.hskills', { 'aria-label': 'Skills' }, Q.map((q, i) => h('li', null, h('button.hs' + (i === shown ? '.on' : ''), { 'aria-pressed': String(i === shown), 'aria-label': `${q.n}, level ${q.at}. ${q.d}. Show this look`, onclick: () => { shown = i; const y = page.scrollTop; paint(); page.scrollTop = y; } },
          h('span.pic', null, skillPic(k, q, 40)), h('div', null, h('h3', null, q.n), h('p', null, q.d + (q.cd ? `. Ready again after ${q.cd} seconds` : ''))), h('span.lv', null, `Lv ${q.at}`))))));
      const buy = sale && btn('go', ['Buy', svg('treat'), num(p.treats)], () => { if (!canHire(k)) return; state.hired = cleanHired([...state.hired, k]); joined(null, k); });
      if (buy) buy.disabled = short > 0;
      act.replaceChildren(...[lead ? h('span.leads', null, svg('tick'), 'Leads your team') : have ? btn('go', 'Choose as leader', () => { state.hero = k; persist(); sfx('unlock'); paint(); say(`${p.n} leads your team`); }) : buy || h('span.leads.no', null, svg('lock'), `Beat level ${p.u} to ${p.treats ? 'buy' : 'meet'} ${p.n}`),
        short > 0 && h('small', null, `${num(short)} more treats to go`)].filter(Boolean));
    }
    page.append(row, box);
    mount(h('main.screen.crewscreen.herosc', null, scene, bar('Heroes', purse), page, act)); paint();
    const w = Math.ceil(innerWidth / 2), hh = Math.ceil(innerHeight / 2); scene.width = w; scene.height = hh; const c = scene.getContext('2d'); c.scale(.5, .5); TP.paintBackdrop(c, w * 2, hh * 2, SCENE[4]);
  }
  function joined(d, k) {
    const hero = TP.isHero(k), p = TP.def(k);
    if (hero) state.hero = k; else if (state.team.length < 5) state.team.push(k);
    persist(); sfx('unlock'); if (d) d.close(true); if (hero) showHeroes(); else showPets(); say(`${p.n} joined the patrol`);
    const e = dialog({ cls: 'center.petdlg', title: 'Welcome to the patrol' }, h('.joined', null, h('div', null, petPic(k, 110), h('b', null, p.n), hero ? 'New hero' : 'New ' + TP.GROUPS[TP.groupOf(k)].one)),
      h('p.sub.center', null, hero ? `${p.n} leads your next level.` : 'Bring them along to earn XP for their skills.'),
      h('.col', null, btn('go', 'Next level', () => { e.close(true); go('map'); openPrep(currentLevel()); }), h('.stack', null, btn('', 'Stay here', () => e.close()))));
  }

  /* ---------- skills: both paths read from the first step at the top to the last, nothing hidden behind a tap ---------- */
  let skillPet = null, skillWay = 0; // skillWay = path shown on narrow screens
  const beats = e => [...new Set([...(e.see || e.shareSee ? ['sneaky'] : []), ...(e.hits || []), ...(e.shareHits || []), ...(e.any || e.shareAny ? ['metal', 'muffled', 'frosty', 'shiny'] : [])])];
  let skillTab = 'tricks', treeAt = 0, trickAt = null;
  const skillBar = purse => bar('Skills', h('.seg.sk', { role: 'tablist', 'aria-label': 'Skills' }, [['tricks', 'Tricks', canTrick()], ['paths', 'Pet paths', canLearn()]].map(([id, n, up]) => h('button' + (up && id !== skillTab ? '.fresh' : ''), { role: 'tab', 'aria-selected': String(id === skillTab), onclick: () => { if (skillTab !== id) { skillTab = id; showSkills(); } } }, n))), purse);
  // the big skill tree: six trees, one trick chosen at a time, its story and the button always in view
  function showTricks() {
    const points = trickPoints(), scene = h('canvas.scene', { 'aria-hidden': 'true' }), board = h('.tricks'), info = h('.trickinfo', { 'aria-live': 'polite' }), dock = h('.dock.trees', { role: 'tablist', 'aria-label': 'Trees' }), left = h('b'), free = () => points - TP.trickSpent(state.tricks);
    const pic = (x, px) => (x.to && x.to.k ? petPic(x.to.k, px) : svgOf(x.i)), svgOf = i => (i.startsWith('t-') ? traitPic(i.slice(2)) : svg(i));
    const purse = h('button.purse.pts', { onclick: openPoints }, svg('paw'), left);
    TP.TREES.forEach((T, t) => dock.append(h('button.badge', { role: 'tab', style: { '--tone': HUE[t] || '#ffc48a' }, onclick: () => { treeAt = t; trickAt = null; paint(); } }, h('span.disc', null, petPic(T.face, 58)), h('b', null, T.n), h('small'))));
    const line = (x, q) => { const y = TP.TRICKS[q], a = y.c + .5, b = y.r + .5, c = x.c + .5, d = x.r + .5, on = state.tricks.includes(q) ? state.tricks.includes(x.id) ? 'on' : 'near' : ''; return `<path class="${on}" d="M${a} ${b}C${a} ${b + .55} ${c} ${d - .55} ${c} ${d}"/>`; };
    function paint() {
      const T = TP.TREES[treeAt], own = state.tricks, spent = TP.trickSpent(own, treeAt), st = id => TP.trickState(own, id, points);
      if (!trickAt || TP.TRICKS[trickAt].t !== treeAt) trickAt = T.list.find(id => st(id) === 'ok') || T.list.find(id => st(id) !== 'has') || T.list[0];
      left.textContent = String(free()); purse.setAttribute('aria-label', `${free()} trick points. How to get more`);
      board.style.setProperty('--tone', HUE[treeAt] || '#ffc48a');
      const wires = document.createElement('template'); wires.innerHTML = `<svg viewBox="0 0 5 6" preserveAspectRatio="none" aria-hidden="true">${T.list.flatMap(id => TP.TRICKS[id].from.map(q => line(TP.TRICKS[id], q))).join('')}</svg>`;
      board.replaceChildren(wires.content.firstChild, ...TP.TRICKGATE.map((g, r) => g > spent && h('span.spendline', { style: { 'grid-row': String(r + 1) } }, svg('lock'), `${g - spent} more point${g - spent === 1 ? '' : 's'} here`)).filter(Boolean), ...T.list.map(id => {
        const x = TP.TRICKS[id], s = st(id);
        return h('button.trick.' + (s === 'gate' ? 'later' : s) + (id === trickAt ? '.at' : ''), { 'data-id': id, style: { 'grid-row': String(x.r + 1), 'grid-column': String(x.c + 1) }, 'aria-pressed': String(id === trickAt), 'aria-label': `${x.n}. ${x.d}. ${s === 'has' ? 'Learned' : s === 'ok' ? 'Can be learned' : 'Not yet'}`, onclick: () => { trickAt = id; sfx('tap'); paint(); } },
          h('span.disc', null, pic(x, 44), x.to && x.to.k && h('i.what', null, svgOf(x.i)), s === 'has' && svg('tick', 'tick'), s !== 'has' && h('i.cost', null, String(x.cost))), h('b', null, x.n)); }));
      const x = TP.TRICKS[trickAt], s = st(trickAt), away = x.to && x.to.k && !unlocked(x.to.k), pt = n => `${n} point${n === 1 ? '' : 's'}`;
      info.replaceChildren(h('span.disc' + (s === 'has' ? '.has' : ''), { style: { '--tone': HUE[treeAt] || '#ffc48a' } }, pic(x, 60)), h('div', null, h('h3', null, x.n), h('p', null, x.d, away && h('em', null, ` You do not have ${TP.def(x.to.k).n} yet.`))),
        s === 'has' ? h('span.done', null, svg('tick'), 'Learned') : s === 'ok' ? btn('go', ['Learn', h('span.pt', null, svg('paw'), String(x.cost))], learn, { 'aria-label': `Learn ${x.n} for ${pt(x.cost)}` })
          : h('span.why', null, s === 'gate' ? `Spend ${x.gate - spent} more point${x.gate - spent === 1 ? '' : 's'} here` : s === 'above' ? 'Learn one above it first' : `Needs ${pt(x.cost)}`));
      [...dock.children].forEach((b, t) => { const n = own.filter(id => TP.TRICKS[id].t === t).length; b.setAttribute('aria-selected', String(t === treeAt)); b.lastChild.textContent = `${n}/18`; b.classList.toggle('fresh', t !== treeAt && TP.TREES[t].list.some(id => st(id) === 'ok')); });
    }
    function learn() {
      const id = trickAt; if (TP.trickState(state.tricks, id, points) !== 'ok') return;
      state.tricks = [...state.tricks, id]; state.tv++; persist(); sfx('unlock'); say(`Learned ${TP.TRICKS[id].n}`);
      const y = board.parentNode.scrollTop; paint(); board.parentNode.scrollTop = y;
      const el = board.querySelector(`[data-id=${id}] .disc`); if (!calm.matches && el.animate) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 320);
    }
    function openPoints() {
      const d = dialog({ title: 'Trick points', cls: 'center' }, h('p', null, `You have ${free()} to spend and used ${TP.trickSpent(state.tricks)}.`),
        h('ul.earn', null, [['paw', 'Beat a new level', 1], ['star', 'Beat its boss too', 1], ['star', 'Every 5 stars', 1]].map(([i, t, n]) => h('li', null, svg(i), h('span', null, t), h('b', null, `+${n}`)))),
        h('p.sub', null, 'Tricks work in every level you start from now on.'),
        state.tricks.length > 0 && h('.row', null, btn('butter', 'Take all points back', () => { state.tricks = []; state.tv++; persist(); d.close(true); trickAt = null; paint(); say('All points are back'); })));
    }
    mount(h('main.screen.crewscreen.tricksc', null, scene, skillBar(purse), h('.trickroll', null, board), info, dock)); paint();
    const w = Math.ceil(innerWidth / 2), hh = Math.ceil(innerHeight / 2); scene.width = w; scene.height = hh; const c = scene.getContext('2d'); c.scale(.5, .5); TP.paintBackdrop(c, w * 2, hh * 2, 7);
  }
  function showSkills() {
    screen = 'skills';
    if (skillTab === 'tricks') return showTricks();
    const mates = TP.GROUPS.flatMap(q => q.pets).filter(unlocked);
    if (!mates.includes(skillPet)) skillPet = mates.find(ready) || 'mochi';
    const scene = h('canvas.scene', { 'aria-hidden': 'true' }), page = h('.skillpage'), box = h('.detail');
    const bestWay = () => { const t = state.tree[skillPet], can = p => t[p] < TP.TIERS && TP.skillXP(t[p]) <= xpOf(skillPet); return can(0) !== can(1) ? (can(0) ? 0 : 1) : t[1] > t[0] && t[1] < TP.TIERS || t[0] === TP.TIERS ? 1 : 0; };
    const meet = k => { if (k === skillPet) return; skillPet = k; skillWay = bestWay(); shown = null; paint(); page.scrollTop = 0; say(TP.def(k).n); if (!calm.matches) for (const el of box.children) if (el.animate) el.animate([{ transform: 'translateY(8px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 180, easing: 'ease-out' }); };
    const turn = n => meet(mates[(mates.indexOf(skillPet) + n + mates.length) % mates.length]); // swipes
    // everyone at once: tap a friend to see their skills, tap a locked one to see how to meet them
    const squad = h('nav.squad', { 'aria-label': 'All pets' }, TP.GROUPS.map((q, g) => h('section', { style: { '--tone': HUE[g] } }, h('h3', null, q.n), h('.faces', null, q.pets.map(k => { const have = unlocked(k);
      return h('button.mate' + (have ? '' : '.shut'), { 'data-k': k, onclick: () => (have ? meet(k) : openPet(k)) }, petPic(k, 46, !have), h('b', null, TP.def(k).n), have ? h('i.dot') : svg('lock', 'lock')); })))));
    const paintSquad = () => { for (const b of squad.querySelectorAll('.mate')) { const k = b.dataset.k, have = mates.includes(k), up = have && ready(k); b.classList.toggle('up', up); if (have) b.setAttribute('aria-pressed', String(k === skillPet)); b.setAttribute('aria-label', TP.def(k).n + (!have ? ', locked' : up ? ', can learn a skill' : '')); b.title = TP.def(k).n; } };
    function step(k, p, i) {
      const u = TP.SKILLS[k][p].t[i], at = state.tree[k][p], has = i < at, now = i === at, cost = TP.skillXP(i), have = xpOf(k), can = now && have >= cost, tr = beats(u.e);
      return h('li.step' + (has ? '.has' : now ? '.now' : '.far') + (can ? '.can' : ''), null,
        h('button.knob', { 'aria-label': `See ${TP.def(k).n} with ${u.n}`, onclick: () => { skillWay = p; shown = lookAt(k, p, i + 1); mark(); page.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); }, 'data-look': lookAt(k, p, i + 1) }, petPic(k, 54, false, lookAt(k, p, i + 1)), has && svg('tick', 'tick')),
        h('div.what', null, h('h3', null, u.n), h('p', null, u.d, tr.length > 0 && h('span.gets', { role: 'img', 'aria-label': 'Works on ' + tr.map(t => TP.TRAITS[t].n.toLowerCase()).join(', ') + ' foes' }, tr.map(traitPic)))),
        has ? h('span.state.paid', { role: 'img', 'aria-label': `Learned. Costs ${TP.skillCoins(k, p, i)} coins in a level` }, h('span', null, svg('coin'), String(TP.skillCoins(k, p, i))), h('small', null, 'in a level'))
          : can ? btn('go', ['Learn', xpTag(cost)], () => learn(k, p, i), { 'aria-label': `Learn ${u.n} for ${cost} XP` })
          : now ? h('span.need', { role: 'img', 'aria-label': `${have} of ${cost} XP` }, h('b', null, `${num(have)} / ${num(cost)}`), h('.meter', null, h('i', { style: { width: clamp(have / cost * 100, 4, 100) + '%' } })), h('small', null, 'XP'))
          : h('span.state', { 'aria-label': `Needs ${cost} XP and the step before` }, svg('lock'), xpTag(cost)));
    }
    function learn(k, p, i) {
      if (state.tree[k][p] !== i || TP.skillXP(i) > xpOf(k)) return;
      state.tree[k][p]++; persist(); sfx('unlock'); say(`${TP.def(k).n} learned ${TP.SKILLS[k][p].t[i].n}`); skillWay = p; shown = lookAt(k, p, i + 1);
      const y = page.scrollTop; paint(); page.scrollTop = y;
      const way = page.querySelectorAll('.way')[p], el = way.querySelectorAll('.step')[i], nx = way.querySelector('.step .btn') || page.querySelector('.waytabs [aria-selected=true]');
      if (nx && nx.offsetParent) nx.focus({ preventScroll: true });
      if (!calm.matches && el.animate) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 300);
    }
    const pips = n => h('span.pips', { role: 'img', 'aria-label': `${n} of ${TP.TIERS} learned` }, TP.SKILLS.mochi[0].t.map((u, q) => h('i' + (q < n ? '.on' : ''))));
    function paint() {
      const k = skillPet, d = TP.def(k), t = state.tree[k], P = TP.SKILLS[k], g = TP.groupOf(k), can = p => t[p] < TP.TIERS && TP.skillXP(t[p]) <= xpOf(k);
      const tabs = P.map((path, p) => h('button.p' + p + (can(p) && p !== skillWay ? '.fresh' : ''), { role: 'tab', 'aria-selected': String(p === skillWay), onclick: () => { skillWay = p; shown = null; paint(); page.querySelector('.waytabs [aria-selected=true]').focus({ preventScroll: true }); } }, h('b', null, path.n), pips(t[p])));
      box.replaceChildren(
        h('.whois', { style: { '--tone': HUE[g] } }, h('button.face', { 'aria-label': `About ${d.n}`, onclick: () => openPet(k) }, stage, h('span.info', null, 'i')),
          h('.about', null, h('h2', null, d.n), h('p', null, d.ty ? TP.TYPES[d.ty] + ' attack' : 'Helps the others'), h('span.purse', { role: 'img', 'aria-label': `${xpOf(k)} XP to spend` }, xpTag(xpOf(k))))),
        h('.waybox', null, h('.waytabs', { role: 'tablist', 'aria-label': 'Paths' }, tabs),
          P.map((path, p) => h('section.way.p' + p + (p === skillWay ? '.on' : ''), { 'aria-label': path.n }, h('h2', null, path.n, pips(t[p])), h('ol', null, path.t.map((u, i) => step(k, p, i)))))),
        h('p.line', null, 'Learn both. One path can go all the way, the other stops at 2.'));
      if (!shown) shown = lookAt(k, skillWay, t[skillWay]);
      mark(); paintSquad();
      const w = Math.ceil(innerWidth / 2), hh = Math.ceil(innerHeight / 2); scene.width = w; scene.height = hh; const c = scene.getContext('2d'); c.scale(.5, .5); TP.paintBackdrop(c, w * 2, hh * 2, SCENE[g]);
    }
    // the big picture shows the chosen look and swings its weapon now and then
    let shown = null, seen = null, t0 = 0;
    const stage = h('canvas', { width: 300, height: 300, 'aria-hidden': 'true' }), pen = stage.getContext('2d');
    function mark() { for (const b of page.querySelectorAll('.knob')) b.classList.toggle('on', b.dataset.look === shown); t0 = 0; seen = null; }
    function show(now) {
      if (!page.isConnected) return;
      if (!t0) t0 = now;
      const t = (now - t0) / 1000, key = skillPet + shown, still = calm.matches;
      if (!still || seen !== key) { seen = key; pen.clearRect(0, 0, 300, 300); TP.drawPet(pen, skillPet, 146, 160, 236, { t, atk: still ? 0 : Math.max(0, 1 - ((t + 1.3) % 1.6) * 3), lv: 1, still, v: shown || '' }); }
      requestAnimationFrame(show);
    }
    let x0 = null, y0 = 0;
    page.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    page.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (mates.length > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) turn(dx < 0 ? 1 : -1); }, { passive: true });
    skillWay = bestWay(); page.append(squad, box);
    mount(h('main.screen.crewscreen.skills', null, scene, skillBar(from.skills !== 'pets' && btn('butter', 'Pets', () => go('pets'))), page));
    paint(); requestAnimationFrame(show);
  }

  /* ---------- prep ---------- */
  function fillTeam(want) {
    const team = cleanTeam(want).filter(unlocked);
    for (const k of PREF) if (team.length < 5 && unlocked(k) && !team.includes(k)) team.push(k);
    return team;
  }
  function levelFoes(level) {
    const set = new Set();
    for (let w = 0; w < TP.LEVELS[level].waves; w++) for (const f of TP.waveInfo(level, w)) set.add(f.k);
    return [...set];
  }
  function levelTraits(level) {
    const set = new Set();
    for (let w = 0; w < TP.LEVELS[level].waves; w++) for (const f of TP.waveInfo(level, w)) f.tr.forEach(t => set.add(t));
    return Object.keys(TP.TRAITS).filter(t => set.has(t));
  }
  function openPrep(level) {
    const traits = levelTraits(level), plan = h('.plan'), chips = h('.chips', { 'aria-label': 'Special foes in this level' });
    let diff = state.diff, team = fillTeam(state.team), hero = unlocked(state.hero) ? state.hero : 'captain';
    const about = h('p.sub'), heat = h('.heat', { role: 'img' }), best = h('.best'), count = h('span'), run = savedRun();
    const seg = h('.seg', { role: 'radiogroup', 'aria-label': 'Difficulty' }, TP.DIFF.map((d, i) => h('button', { role: 'radio', onclick: () => { diff = i; paint(); } }, d.n)));
    const pick = (k, role) => h('button.pick', { role, 'data-k': k, onclick: () => {
      if (role) hero = k;
      else if (team.includes(k)) team = team.filter(x => x !== k);
      else if (team.length < 5) team.push(k);
      else { shake(count); say('Your team is full. Tap a pet to leave it home.'); }
      paint();
    } }, petPic(k, 46), h('span', null, TP.def(k).n), svg('tick', 'tick'));
    const heroes = h('.picks.heroes', { role: 'radiogroup', 'aria-label': 'Hero' }, Object.keys(TP.HEROES).filter(unlocked).map(k => pick(k, 'radio')));
    const pets = h('.picks', { role: 'group', 'aria-label': 'Pets' }, Object.keys(TP.PETS).filter(unlocked).map(k => pick(k)));
    const teach = h('.teach', null, btn('butter', 'Learn new skills', () => { const k = team.find(ready); if (k) skillPet = k; skillTab = 'paths'; d.close(true); state.team = team; persist(); go('skills'); }));
    const start = btn('go', 'Start', () => { state.team = team; state.hero = hero; state.diff = diff; d.close(true); startLevel(level, diff); });
    function paint() {
      [...seg.children].forEach((b, i) => b.setAttribute('aria-checked', String(i === diff)));
      about.textContent = `${TP.DIFF[diff].d} ${TP.DIFF[diff].lives + TP.trickSum(state.tricks, 'lives')} hearts.`;
      const hot = TP.challenge(level, diff); heat.setAttribute('aria-label', `Challenge ${hot} of 10`);
      heat.replaceChildren(h('b', null, 'Challenge'), h('span.beads', null, Array.from({ length: 10 }, (_, i) => h('i' + (i < hot ? hot > 7 ? '.on.hot' : hot > 4 ? '.on.warm' : '.on' : '')))), h('b', null, `${hot}/10`));
      best.replaceChildren('Your best', starRow(starsOf(level, diff)));
      for (const b of heroes.children) b.setAttribute('aria-checked', String(b.dataset.k === hero));
      for (const b of pets.children) b.setAttribute('aria-pressed', String(team.includes(b.dataset.k)));
      count.textContent = `${team.length} of 5`;
      start.disabled = !team.length; const can = team.filter(ready); teach.hidden = !can.length; // skills are learned before a level
      if (can.length) teach.firstChild.setAttribute('aria-label', `Learn new skills. ${can.map(k => TP.def(k).n).join(', ')} can learn`);
      chips.replaceChildren(...traits.map(t => { const sure = team.some(k => TP.counters(k, t, state.tree[k], state.tricks));
        return h('span.chip' + (sure ? '' : '.bad'), { title: sure ? 'Your team can handle these' : 'Nobody on this team can handle these yet' }, traitPic(t), TP.TRAITS[t].n, sure && svg('tick')); }));
      plan.replaceChildren(...traits.map(t => {
        const who = team.filter(k => TP.counters(k, t, state.tree[k], state.tricks)), sure = who.length > 0;
        return h('.trow' + (sure ? '' : '.bad'), null, traitPic(t), h('div', null, h('b', null, TP.TRAITS[t].n), h('span', null, sure ? TP.TRAITS[t].d : t === 'sneaky' ? 'Nobody on this team can spot them yet' : 'Nobody on this team gets through yet')), h('span.who', { role: 'img', 'aria-label': who.map(k => TP.def(k).n).join(', ') }, who.slice(0, 3).map(k => petPic(k, 30))));
      }));
    }
    paint();
    const d = dialog({ title: TP.LEVELS[level].n, cls: 'wide.prep' }, h('p.plot', null, TP.PLOT[level]), seg, about, heat, best, chips,
      h('h3', null, 'Hero'), heroes, h('h3', null, 'Pets', count), pets, teach,
      h('h3', null, 'Foes in this level', h('span', null, `${TP.LEVELS[level].waves} waves`)),
      h('.foerow', null, levelFoes(level).map(k => h('span', { role: 'img', 'aria-label': TP.FOES[k].n, title: TP.FOES[k].n }, foePic(k, 38)))),
      traits.length > 0 && h('h3', null, 'Plan for these', btn('link', 'Pet paths', () => { skillTab = 'paths'; d.close(true); state.team = team; persist(); go('skills'); })), plan,
      run && h('.note', null, `Starting here replaces your saved game on level ${run.level + 1}.`),
      h('.row', null, run && run.level === level && btn('butter', 'Continue saved', () => { d.close(true); resume(run); }), start));
  }

  /* ---------- game ---------- */
  function startLevel(level, diff) {
    level = clamp(level | 0, 0, LAST); diff = isInt(diff, 0, 2) ? diff : state.diff;
    const team = fillTeam(state.team).filter((k, i, a) => state.team.includes(k) || a.length < 1);
    if (!team.length) team.push('mochi');
    const hero = unlocked(state.hero) ? state.hero : 'captain';
    enterGame(TP.newGame({ level, diff, team, hero, own: cleanTree(state.tree), tricks: state.tricks.slice(), auto: true }));
  }
  function resume(run) {
    try {
      enterGame(TP.newGame({ level: run.level, diff: run.diff, team: run.team, hero: run.hero, run: run.data, own: run.own || cleanTree(state.tree), tricks: run.tricks || [], auto: true }));
    } catch (e) { state.run = null; persist(); go('map'); }
  }
  function keepRun() {
    if (!game || game.g.over) return;
    const g = game.g;
    state.run = { level: g.level, diff: g.diff, team: [...g.team], hero: g.hero, own: g.own, tricks: g.tricks, data: TP.saveRun(g) }; // own = what the pets knew when the level began
    persist();
  }
  function leaveGame(drop) {
    if (!game) return;
    if (!drop) keepRun();
    window.removeEventListener('resize', game.paintBack); window.removeEventListener('resize', game.unclear); game.B.destroy(); game = null;
  }

  function enterGame(g) {
    leaveGame(true); closeAll(); screen = 'game';
    const S = game = { g, sel: null, picked: null, sig: '', traySig: '', acc: 0, was: false, treats: 0, xp: {}, told: new Set(), ended: 0, toastT: 0, news: [], newsT: 0, u: {} }, u = S.u;
    const world = TP.WORLDS[TP.LEVELS[g.level].w];
    const cv = h('canvas', { tabindex: '0', role: 'application', 'aria-label': 'Game board. Use the arrow keys to move and Enter to place or pick a pet.' });
    u.lives = h('span'); u.coins = h('span'); u.wave = h('b');
    const bosses = []; for (let w = 0; w < g.waves; w++) if (TP.waveInfo(g.level, w).some(f => TP.FOES[f.k].boss)) bosses.push(w);
    u.trail = h('i.trail', { 'aria-hidden': 'true' }, h('i.done'), bosses.map(w => h('i.boss', { style: { left: `${(w + .5) / g.waves * 100}%` } })), h('i.me', null, svg('paw')));
    u.pLives = h('.pill.lives', { title: 'Hearts' }, svg('heart'), h('span.sr', null, 'Hearts'), u.lives);
    u.pCoins = h('.pill.coins', { title: 'Coins' }, svg('coin'), h('span.sr', null, 'Coins'), u.coins);
    u.speed = btn('ico', '', () => { state.speed = state.speed % 3 + 1; persist(); S.sig = ''; });
    u.next = h('.next');
    u.start = btn('go', '', callWave); u.up = h('.upslot', { hidden: true });
    const ab = TP.HEROES[g.hero], Q = TP.HEROSKILLS[g.hero], lock = q => h('i.at', { 'aria-hidden': 'true' }, String(q.at));
    u.sec = h('span.sec', { 'aria-hidden': 'true' }); u.sec2 = h('span.sec', { 'aria-hidden': 'true' });
    u.ab = h('button.ab', { onclick: () => useAbility(), title: `${ab.abn}. ${ab.abd}`, 'aria-label': ab.abn }, svg(ab.ab), u.sec);
    u.ab2 = h('button.ab.two', { onclick: () => useAbility(true), title: `${Q[2].n}. ${Q[2].d}`, 'aria-label': Q[2].n }, TP.artPic(TP.POWERART[g.hero], 34), u.sec2, lock(Q[2]));
    // the hero lives in a round button at the bottom left with the five skills in a ring around it
    u.skills = Q.map((q, i) => i === 0 ? u.ab : i === 2 ? u.ab2 : h('button.ab.perk', { title: `${q.n}. ${q.d}`, 'aria-label': `${q.n}, level ${q.at}`, onclick: () => { sfx('tap'); toast((S.hl >= q.at ? `${q.n}. ` : `${q.n} comes at level ${q.at}. `) + q.d, 3); } }, skillPic(g.hero, q, 34), lock(q)));
    u.aim = h('span'); const man = () => g.pets.find(p => p.k === g.hero), hd = TP.def(g.hero);
    u.tools = h('.tools', { hidden: true }, hd.dmg && hd.kind !== 'pulse' && h('button.mini', { title: 'Who to target first', onclick: () => { const p = man(); if (p) { p.mode = TP.MODES[(TP.MODES.indexOf(p.mode) + 1) % TP.MODES.length]; keepRun(); S.sig = ''; } } }, svg('range'), u.aim),
      h('button.mini', { 'aria-label': `Pick up ${hd.n}`, onclick: () => { const p = man(); if (p) { TP.sell(g, p); closePicked(); keepRun(); } } }, 'Move'));
        u.tray = h('.tray'); u.toast = h('.toast', { hidden: true, role: 'status' }); u.news = h('.news', { hidden: true, role: 'status' });
    u.hint = h('.hint', { hidden: true }, u.hintText = h('span', { role: 'status' }), h('button', { 'aria-label': 'Hide hints', onclick: () => { state.hints = true; persist(); S.sig = ''; } }, svg('close')));
    u.board = h('.board', null, cv, u.notes = h('.notes', null, u.toast, u.news)); u.tip = h('.tip', { hidden: true, 'aria-hidden': 'true' });
    const back = h('canvas.backdrop', { 'aria-hidden': 'true' });
    mount(h('main.screen.game', { style: { '--sky': world.sky, '--road': world.path, '--edge2': world.edge } }, back, h('.play', null,
      h('.hud', null, u.pLives, u.pCoins, h('.pill.wave', null, h('span.count', null, h('span.word', null, 'Wave '), u.wave), u.trail), u.speed, icoBtn('pause', 'Pause', openPause)),
      h('.where', null, h('h1', null, TP.LEVELS[g.level].n), `${world.n}, level ${g.level + 1}, ${TP.DIFF[g.diff].n}`),
      u.board, u.row = h('.waverow', null, u.next, u.start), h('.shelf', null, u.tray, u.tip), u.up, u.pod = h('.heropod'))), world.sky);
    S.paintBack = () => {
      const w = back.clientWidth, hh = back.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !hh || S.backAt === w + 'x' + hh + d) return;
      S.backAt = w + 'x' + hh + d; back.width = Math.round(w * d); back.height = Math.round(hh * d);
      const c = back.getContext('2d'); c.scale(d, d); TP.paintBackdrop(c, w, hh, TP.LEVELS[g.level].w);
    };
    S.paintBack(); window.addEventListener('resize', S.paintBack); window.addEventListener('resize', S.unclear = () => showClear(S, null));
    S.cards = [g.hero, ...g.team].map((k, i) => makeCard(S, k, i)); S.hero = S.cards[0]; u.pod.append(S.hero.el, h('.orbs', { role: 'group', 'aria-label': `${TP.def(g.hero).n}'s skills` }, u.skills), u.tools);
    S.B = TP.mountBoard(cv, {
      onPlace(k, c, r) {
        if (game !== S) return;
        const there = () => g.pets.find(p => Math.hypot(p.c - c, p.r - r) < .01);
        if (!there() && !TP.place(g, k, c, r)) return;
        say(`${TP.def(k).n} is on patrol`);
        if (TP.isHero(k) && !S.told.has('say-hero')) { S.told.add('say-hero'); speak(S, there(), TP.VOICE[k][0]); }
        select(null); keepRun(); S.sig = '';
      },
      onPick(p) { if (game === S) { const was = S.picked; S.picked = p || null; if (p) S.menu = TP.isHero(p.k); else if (was && TP.isHero(was.k)) S.menu = false; if (S.sel) { S.sel = null; S.B.select(null); if (p) S.picked = p; } S.sig = S.traySig = ''; } },
      onProp(o) { if (game === S) showClear(S, o); },
      onBadPlace(why) { if (game === S) { sfx('no'); toast(badPlace(why, S)); } },
    });
    S.B.setGame(g);
    keepRun(); paintGame();
    const tale = unseen(g.level, false); if (tale && !g.wave && !g.pets.length) actOut(S, tale, () => {});
  }
  // a small price bubble at an obstacle: one tap clears it
  function showClear(S, o) {
    if (S.clear) { S.clear.el.remove(); S.clear = null; }
    if (!o) return;
    const g = S.g, cost = TP.clearCost(g), low = o.r < 2, A = S.B.point(o.c, o.r), Z = S.B.point(o.c, o.r + (low ? .55 : -.55)), box = S.u.board.getBoundingClientRect();
    const el = h('button.clearit' + (low ? '.low' : ''), { 'aria-label': `Clear this obstacle for ${cost} coins`, onclick: () => {
      if (!TP.clearProp(g, o)) return toast(`Needs ${Math.ceil(cost - g.coins)} more coins`);
      showClear(S, null); say('Obstacle cleared'); keepRun(); S.sig = '';
    } }, 'Clear', h('span.cost', null, svg('coin'), String(cost)));
    S.u.board.append(el); S.clear = { el, cost, sel: S.sel };
    const w = el.offsetWidth / 2, x = clamp(A.x, Math.max(w + 6, box.left + w), Math.min(innerWidth - w - 6, box.right - w));
    el.style.left = x - box.left + 'px'; el.style.top = Z.y - box.top + 'px'; el.style.setProperty('--tip', A.x - x + 'px');
    if (document.activeElement && document.activeElement.tagName === 'CANVAS' && document.activeElement.matches(':focus-visible')) el.focus();
  }
  function badPlace(why, S) {
    const w = String(why || '');
    if (/coin/i.test(w)) return 'Not enough coins yet';
    if (/hero|once/i.test(w)) return 'Your hero is already on patrol';
    if (/path/i.test(w)) return 'Keep the path clear';
    if (/taken/i.test(w)) return 'Too close to another pet';
    if (/prop/i.test(w)) return 'Tap the obstacle to clear it first';
    if (/ /.test(w)) return w;
    return 'Pick a free spot next to the path';
  }
  function toast(t, sec) { if (!game) return; const e = game.u.toast; e.textContent = t; e.hidden = false; game.toastT = sec || 1.8; }
  // foes that need explaining: a picture, a name and what they do, one after the other along the bottom of the board
  const TRICK = { sneaky: 'Hard to see. Someone must spot them', metal: 'Thrown things and scents bounce off', muffled: 'They cannot hear barks', frosty: 'Snow and water do nothing', shiny: 'Lasers and sparks bounce off' };
  function nextNews(S) {
    const e = S.u.news, n = S.news.shift(); e.hidden = !n; if (!n) return;
    const F = TP.FOES[n.k], T = n.t && TP.TRAITS[n.t]; S.newsT = 5;
    e.classList.toggle('boss', !T && !!F.boss);
    e.replaceChildren(h('span.pic', null, foePic(n.k, 60), T && traitPic(n.t)), h('div', null, h('b', null, T ? `${T.n} foes` : F.n), h('span', null, T ? TRICK[n.t] : F.d)));
    e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '';
  }

  const heroOut = g => g.pets.some(p => p.k === g.hero);
  const price = k => TP.isHero(k) ? 0 : game ? TP.petCost(game.g, k) : TP.def(k).cost;
  function select(k) { if (!game) return; if (k && game.picked) { game.B.deselect(); game.picked = null; } game.sel = k; game.B.select(k); game.sig = game.traySig = ''; }
  function tapCard(k) {
    const g = game.g;
    if (TP.isHero(k) && heroOut(g)) { // the round button shows who to target and Move
      const open = !game.menu; sfx('tap'); if (game.picked) closePicked(); game.menu = open; game.sig = ''; return;
    }
    if (price(k) > g.coins) { sfx('no'); return toast(`${TP.def(k).n} needs ${Math.ceil(price(k) - g.coins)} more coins`); }
    sfx('tap'); select(game.sel === k ? null : k);
  }
  function makeCard(S, k, i) {
    const p = TP.def(k), cost = h('span.cost'), hero = TP.isHero(k);
    const el = hero ? h('button.herobtn', { 'aria-keyshortcuts': '1' }, h('span.face'), h('b', { 'aria-hidden': 'true' })) : h('button.card', { 'aria-label': `${p.n}, ${p.cost} coins. ${p.d}`, 'aria-keyshortcuts': String(i + 1), style: { '--tone': TONE[p.ty || 'none'] } }, h('span.face', null, petPic(k, 42)), h('span.nm', null, p.n), cost);
    let down = null, dragged = false;
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { S.u.tip.replaceChildren(h('b', null, p.n), p.d); S.u.tip.hidden = false; } });
    el.addEventListener('pointerleave', () => { S.u.tip.hidden = true; });
    el.addEventListener('pointerdown', e => { S.u.tip.hidden = true; down = { x: e.clientX, y: e.clientY, id: e.pointerId }; dragged = false; try { el.setPointerCapture(e.pointerId); } catch (err) { /* fast drags still work on touch */ } });
    el.addEventListener('pointermove', e => {
      if (!down || dragged || e.pointerId !== down.id || Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) return;
      dragged = true;
      if (hero && heroOut(S.g)) { dragged = false; down = null; return; }
      if (price(k) > S.g.coins) return tapCard(k);
      if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      select(null); S.B.dragFrom(k, e); S.sel = k; S.sig = '';
    });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { down = null; });
    el.addEventListener('click', e => { if (e.detail) el.blur(); if (dragged && e.detail) { dragged = false; return; } tapCard(k); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    return { k, el, cost };
  }

  // waves come by themselves; the button only calls the next one early
  function callWave() { const S = game; if (S && !S.g.active && !S.g.over && (S.g.pets.length || S.g.wave)) { S.g.next = 0; } }
  function waveBegan(S) {
    const g = S.g, kinds = TP.waveInfo(g.level, g.wave).map(f => f.k);
    for (const k of kinds) for (const q of TP.FOES[k].kids || []) if (!kinds.includes(q)) kinds.push(q);
    const wave = TP.waveInfo(g.level, g.wave), add = (id, n) => { if (!S.told.has(id)) { S.told.add(id); S.news.push(n); } };
    S.news.length = 0;
    for (const f of wave) if (TP.FOES[f.k].boss) add(f.k, { k: f.k }); // the boss speaks first
    for (const f of wave) if (!state.met.includes(f.k)) add(f.k, { k: f.k });
    for (const f of wave) for (const t of f.tr) add(t, { k: f.k, t });
    if (S.news.length) nextNews(S);
    if (g.wave === Math.floor(g.waves / 2) && g.pets.length) speak(S, g.pets[Math.floor(Math.random() * g.pets.length)], TP.MID[g.level]);
    if (g.wave === g.waves - 1 && !TP.bossOf(g.level)) speak(S, g.pets.find(p => p.k === g.hero), TP.VOICE[g.hero][3]);
    state.met = cleanMet([...state.met, ...kinds]); S.sig = '';
    if (g.level === 0) state.hints = true;
    persist(); say(`Wave ${g.wave + 1} started`);
  }
  function useAbility(second) {
    const S = game; if (!S) return;
    const g = S.g, q2 = TP.HEROSKILLS[g.hero][2];
    if (TP.useAbility(g, second)) { S.sig = ''; return; }
    if (second && heroOut(g) && S.hl < q2.at) return toast(`${q2.n} comes at level ${q2.at}. ${q2.d}`, 3);
    toast(!heroOut(g) ? `Place ${TP.def(g.hero).n} first` : (second ? g.ab2 : g.ab) > 0 ? `Ready in ${Math.ceil(second ? g.ab2 : g.ab)} seconds of wave time` : g.active ? 'No foes to hit yet' : 'Use this during a wave');
  }

  function closePicked() { if (!game) return; game.B.deselect(); game.picked = null; game.menu = false; game.sig = game.traySig = ''; }
  // the face or thing that stands for a hero skill
  const skillPic = (k, q, px) => (q.act === 0 ? svg(TP.HEROES[k].ab) : q.act ? TP.artPic(TP.POWERART[k], px) : q.top ? petPic(k, px, false, TP.heroForm(k, 10)) : petPic(q.pic, px));
  function paintHero(S, man, hl) { // the ring fills with xp, so it is checked every frame
    const u = S.u, g = S.g, el = S.hero.el, X = TP.HEROLV.xp, a = X[hl - 1], z = X[hl], xp = !man ? 0 : z ? Math.round(clamp((g.hxp - a) / (z - a) * 100, 0, 100)) : 100;
    if (S.xpAt !== xp) { S.xpAt = xp; el.style.setProperty('--xp', xp); }
    const look = hl || 0; if (S.faceAt !== look) { S.faceAt = look; el.firstChild.replaceChildren(petPic(g.hero, 64, false, hl ? TP.heroForm(g.hero, hl) : undefined)); if (hl > 1) bump(el); }
  }
  const MODE = { first: 'First', last: 'Last', strong: 'Strong', close: 'Close' };
  function upgradePanel(S, p) {
    const g = S.g, d = TP.def(p.k), worth = TP.sellValue(p, g);
    const redo = () => { keepRun(); S.sig = S.traySig = ''; };
    const head = h('.id', null, petPic(p.k, 36, false, p.v), h('b', null, d.n),
      d.dmg && d.kind !== 'pulse' && h('button.mini', { 'aria-label': `Target ${MODE[p.mode]}. Tap to change`, onclick: () => { p.mode = TP.MODES[(TP.MODES.indexOf(p.mode) + 1) % TP.MODES.length]; redo(); } }, svg('range', 'aim'), MODE[p.mode]),
      h('button.mini', { 'aria-label': `Sell for ${worth} coins`, onclick: () => { TP.sell(g, p); closePicked(); keepRun(); } }, 'Sell', svg('coin'), String(worth)),
      h('button.x', { 'aria-label': 'Close', onclick: closePicked }, svg('close')));
    return h('.up', { role: 'group', 'aria-label': d.n }, head, h('.paths' + (p.up[0] || p.up[1] ? '' : '.choose'), null, TP.SKILLS[p.k].map((P, i) => {
      const n = p.up[i], is = TP.pathState(g, p, i), u = P.t[Math.min(n, TP.TIERS - 1)], cost = is === 'ok' ? TP.upgradeCost(g, p, i) : null;
      const top = h('.lane', null, h('span', null, P.n), h('span.pips', { role: 'img', 'aria-label': `${n} of ${TP.TIERS}` }, TP.SKILLS.mochi[0].t.map((u, q) => h('i' + (q < n ? '.on' : '')))));
      const look = lookAt(p.k, i, is === 'max' ? TP.TIERS : n + 1);
      return h('button.path.p' + i + '.' + is, { 'data-cost': cost, 'aria-disabled': is === 'ok' ? null : 'true', onclick: () => {
        if (is === 'learn') return toast(`${d.n} has not learned ${u.n}. Learn it under Pet paths before a level`, 3);
        if (is === 'closed') return toast('Only one path can go past 2 upgrades', 2.5);
        if (is !== 'ok') return;
        if (TP.upgrade(g, p, i)) { say(`${d.n}: ${u.n}`); redo(); } else toast(`Needs ${Math.ceil(cost - g.coins)} more coins`);
      } }, top, is !== 'closed' && h('span.wear', null, petPic(p.k, 64, false, look)), h('b', null, is === 'max' ? 'Fully grown' : is === 'closed' ? 'Stops at 2' : u.n), h('span.what', null, is === 'max' ? u.n : is === 'closed' ? 'Only one path goes further' : u.d),
        is === 'ok' ? h('span.cost', null, svg('coin'), String(cost)) : is === 'learn' ? h('span.cost', null, svg('lock'), 'Not learned') : null);
    })));
  }

  function hintFor(g) {
    if (state.hints || g.level !== 0 || g.wave > 0 || g.active || beaten(0)) return null;
    if (!heroOut(g)) return { t: `Drag ${TP.def(g.hero).n} anywhere next to the path`, k: g.hero };
    if (g.pets.length < 2) return { t: `Now add ${TP.def(g.team[0]).n} near a corner`, k: g.team[0] };
    return { t: 'All set! Waves come by themselves. Tap a pet to upgrade it', k: 'start' };
  }
  function setText(el, v) { v = String(v); if (el.textContent !== v) { const had = el.textContent !== ''; el.textContent = v; return had; } return false; }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  // cheap per frame check; the DOM is touched only when the signature changes
  function paintGame() {
    const S = game, g = S.g, u = S.u, d = TP.HEROES[g.hero];
    if (!g.over) tune(g.active && g.wave === g.waves - 1 && TP.bossOf(g.level) ? 'boss' : 'play', g.level);
    const cool = g.ab > 0 ? Math.ceil(g.ab) : 0, out = heroOut(g), set = g.pets.length > 0 || g.wave > 0, left = Math.max(0, Math.ceil(g.next));
    if (g.ab > 0) u.ab.style.setProperty('--cd', Math.round(g.ab / (d.cd * (1 - TP.trickSum(g.tricks, 'cool'))) * 100)); else if (S.cooled) u.ab.style.setProperty('--cd', 0);
    S.cooled = g.ab > 0;
    const Q = TP.HEROSKILLS[g.hero], man = g.pets.find(p => p.k === g.hero), hl = man ? man.hl : 0, cool2 = g.ab2 > 0 ? Math.ceil(g.ab2) : 0;
    if (g.ab2 > 0) u.ab2.style.setProperty('--cd', Math.round(g.ab2 / (Q[2].cd * (1 - TP.trickSum(g.tricks, 'cool2'))) * 100)); else if (S.cooled2) u.ab2.style.setProperty('--cd', 0);
    S.cooled2 = g.ab2 > 0;
    if (S.hl !== hl) { // a new level: tell which skill came with it
      const got = S.hl && hl > S.hl ? Q.filter(q => q.at > S.hl && q.at <= hl).pop() : null; if (hl) S.hl = hl;
      if (got) { toast(`New skill: ${got.n}. ${got.d}`, 3.4); say(`${d.n} is level ${hl}. ${got.n}. ${got.d}`); }
      S.sig = '';
    }
    if (!man) S.menu = false;
    if (S.clear) { if (S.sel || S.picked || g.over) showClear(S, null); else S.clear.el.classList.toggle('poor', g.coins < S.clear.cost); }
    u.notes.classList.toggle('lift', !!S.menu); u.notes.classList.toggle('aside', !!S.sel); // room for the hero buttons, and a clear board while placing
    paintHero(S, man, hl);
    const sig = [g.coins | 0, g.lives, g.wave, g.active, g.over, g.pets.length, S.sel, S.picked && S.picked.id + '.' + S.picked.up + S.picked.mode, S.menu, man && man.mode, cool, cool2, hl, left, set, g.active ? g.foes.length + g.queue.length - g.qi : 0, state.speed, state.hints].join('|');
    if (sig === S.sig) return;
    S.sig = sig;
    if (setText(u.lives, Math.max(0, g.lives))) bump(u.pLives);
    setText(u.coins, Math.floor(g.coins));
    const nowWave = Math.min(g.waves, g.wave + 1);
    setText(u.wave, `${nowWave}/${g.waves}`);
    u.trail.style.setProperty('--at', (g.wave + (g.active ? .5 : 0)) / g.waves * 100 + '%');
    u.pLives.classList.toggle('low', g.lives <= g.maxLives * .3);
    setText(u.speed, state.speed + 'x'); u.speed.setAttribute('aria-label', `Speed ${state.speed}x`);
    u.speed.classList.toggle('butter', state.speed > 1);
    // preview
    const w = g.active ? g.wave + 1 : g.wave, ns = w + '';
    if (S.nextSig !== ns) {
      S.nextSig = ns;
      if (w >= g.waves) u.next.replaceChildren(h('span.lbl', null, 'Last wave, hold on'));
      u.row.classList.toggle('many', TP.waveInfo(g.level, w).length > 3);
      if (w < g.waves) u.next.replaceChildren(h('span.lbl', null, 'Next'), ...TP.waveInfo(g.level, w).map(f => h('div', { title: [...f.tr.map(t => TP.TRAITS[t].n), TP.FOES[f.k].n].join(' '), role: 'img', 'aria-label': `${f.n} ${f.tr.join(' ')} ${TP.FOES[f.k].n}` }, foePic(f.k, 28), h('i.n', null, String(f.n)), f.tr.length > 0 && h('span.tb', null, f.tr.map(traitPic)))));
    }
    const togo = g.active ? g.foes.length + g.queue.length - g.qi : 0;
    u.start.classList.toggle('busy', g.active);
    setText(u.start, g.active ? `${togo} to go` : set ? `Next in ${left}` : 'Place a pet');
    u.start.disabled = !!(g.active || g.over || !set); u.start.title = 'Tap to call the wave now';
    // ability
    const ready = out && g.active && !cool;
    u.ab.classList.toggle('ready', ready); u.ab.classList.toggle('cool', cool > 0); u.ab.classList.toggle('off', !out || (!g.active && !cool));
    u.ab.setAttribute('aria-disabled', String(!ready)); setText(u.sec, cool || '');
    const on2 = hl >= Q[2].at, ready2 = on2 && g.active && !cool2;
    u.skills.forEach((b, i) => b.classList.toggle('locked', hl < Q[i].at));
    const hb = S.hero.el; u.tools.hidden = !S.menu; hb.classList.toggle('open', !!S.menu); hb.classList.toggle('in', !out); hb.classList.toggle('sel', S.sel === g.hero);
    setText(hb.lastChild, out ? hl : 'Place'); setText(u.aim, man ? MODE[man.mode] : ''); if (out) hb.setAttribute('aria-expanded', String(!!S.menu)); else hb.removeAttribute('aria-expanded');
    hb.setAttribute('aria-label', out ? `${d.n}, level ${hl}. Target and move` : `Place ${d.n}, your hero`); hb.title = out ? `${d.n}, level ${hl}${TP.HEROLV.xp[hl] ? `, ${Math.floor(g.hxp - TP.HEROLV.xp[hl - 1])} of ${TP.HEROLV.xp[hl] - TP.HEROLV.xp[hl - 1]} XP` : ', top level'}` : `Drag ${d.n} onto the board`;
    u.ab2.classList.toggle('ready', ready2); u.ab2.classList.toggle('cool', cool2 > 0); u.ab2.classList.toggle('off', !on2 || (!g.active && !cool2)); u.ab2.setAttribute('aria-disabled', String(!ready2)); setText(u.sec2, cool2 || '');
    // hints
    const hint = hintFor(g);
    u.tray.classList.toggle('hinting', !!hint); u.hint.hidden = !hint; if (hint) setText(u.hintText, hint.t);
    u.start.classList.toggle('point', !!hint && hint.k === 'start');
    // tray
    if (S.picked && !g.pets.includes(S.picked)) S.picked = null;
    const pick = S.picked && !TP.isHero(S.picked.k) ? S.picked : null, ts = pick ? `p${pick.id}.${pick.up}.${pick.mode}` : 'cards';
    hb.classList.toggle('point', !!hint && hint.k === g.hero && S.sel !== g.hero);
    if (S.traySig !== ts) {
      S.traySig = ts;
      u.up.hidden = !pick; u.up.parentNode.classList.toggle('picking', !!pick);
      if (pick) u.up.replaceChildren(upgradePanel(S, pick)); else u.tray.replaceChildren(h('.cards', null, S.cards.slice(1).map(c => c.el), Array.from({ length: Math.max(0, 6 - S.cards.length) }, () => h('span.slot', { 'aria-hidden': 'true' }, svg('paw'))), u.hint));
    }
    if (pick) {
      for (const b of u.up.querySelectorAll('[data-cost]')) b.classList.toggle('poor', +b.dataset.cost > g.coins);
    } else for (const c of S.cards.slice(1)) {
      const label = String(price(c.k));
      if (c.label !== label) { c.label = label; c.cost.replaceChildren(svg('coin'), label); }
      c.el.style.setProperty('--have', Math.min(100, Math.floor(g.coins / price(c.k) * 100)));
      c.el.classList.toggle('poor', price(c.k) > g.coins); c.el.classList.toggle('sel', S.sel === c.k);
      c.el.setAttribute('aria-pressed', String(S.sel === c.k));
      c.el.classList.toggle('point', !!hint && hint.k === c.k && S.sel !== c.k);
    }
  }

  function tickGame(dt) {
    const S = game, g = S.g, paused = dialogs.length > 0 && !S.ended;
    if (paused) { S.B.draw(0); return; }
    if (!S.act && (!dialogs.length || S.ended)) {
      const wasActive = g.active;
      S.acc = Math.min(S.acc + dt * state.speed, state.speed * 6 / 60);
      while (S.acc >= 1 / 60) { TP.step(g, 1 / 60); S.acc -= 1 / 60; }
      if (!wasActive && g.active) waveBegan(S);
      if (wasActive && !g.active && g.over >= 0) { const n = g.diff + 1 + TP.trickSum(g.tricks, 'treat'); state.earned += n; S.treats += n; const got = TP.waveXP(g, g.wave - 1); for (const k in got) { state.xp[k] += got[k]; S.xp[k] = (S.xp[k] || 0) + got[k]; } S.sig = ''; if (!g.over) keepRun(); }
    }
    if (S.act) { paintGame(); S.B.draw(dt); if (S.act) S.act.place(); return; } // the story has the board, the level waits
    if (S.newsT > 0 && (S.newsT -= dt) <= 0) nextNews(S);
    if (S.toastT > 0 && (S.toastT -= dt) <= 0) S.u.toast.hidden = true;
    if (g.over && !S.ended) { S.ended = 1; S.endT = 1.5; finish(S); }
    if (S.endT > 0 && (S.endT -= dt) <= 0) S.show();
    paintGame(); S.B.draw(dt); talkTick(S, dt);
  }

  function finish(S) {
    tune('home');
    const g = S.g;
    state.run = null; select(null);
    if (g.over > 0) {
      const first = !beaten(g.level), n = clamp(TP.stars(g) | 0, 1, 3), key = g.level + '-' + g.diff;
      const more = Math.max(0, n - (state.stars[key] || 0)) * 8; state.earned += more; S.treats += more;
      state.stars[key] = Math.max(state.stars[key] || 0, n);
      const fresh = first ? TP.rewards(g.level + 1) : { picks: [], heroes: [] };
      S.show = () => { const q = unseen(g.level, true), end = () => { if (game === S) showWin(g, n, fresh, S); }; if (q) actOut(S, q, end); else end(); };
    } else S.show = () => showLose(g, S);
    persist();
  }
  const leaveTo = (d, fn) => () => { d().close(true); leaveGame(true); fn(); };
  function showWin(g, n, fresh, S) {
    const last = g.level === LAST, pick = fresh.picks.find(q => picks(q) > 0), shop = fresh.heroes.filter(k => TP.HEROES[k].treats && !unlocked(k)), free = fresh.heroes.filter(k => !TP.HEROES[k].treats), news = pick !== undefined || shop.length + free.length > 0;
    if (news) sfx('unlock');
    const toPets = q => leaveTo(() => d, () => { petTab = 'pets'; petGroup = q; go('map'); go('pets'); });
    const d = dialog({ cls: 'center', x: false, sticky: true, title: last ? 'Everyone is home' : ['Phew, that was close', 'Good patrol', 'Not a treat missing'][n - 1] },
      h('.bigstars', { role: 'img', 'aria-label': `${n} of 3 stars` }, [1, 2, 3].map(i => svg(i <= n ? 'star' : 'star0', i <= n ? 'on' : ''))),
      h('p.sub', null, `${TP.LEVELS[g.level].n} on ${TP.DIFF[g.diff].n} with ${g.lives} of ${g.maxLives} hearts left`), gains(S),
      news && h('.joined', null, pick !== undefined && h('div', { style: { '--tone': HUE[pick] } }, h('.line3', null, left(pick).slice(0, 3).map(k => petPic(k, 56))), h('b', null, `Choose a new ${TP.GROUPS[pick].one}`)),
        free.map(k => h('div', null, petPic(k, 92), h('b', null, TP.def(k).n), 'New hero')), shop.map(k => h('div', null, petPic(k, 92), h('b', null, TP.def(k).n), `For sale, ${num(TP.HEROES[k].treats)} treats`))),
      h('.col', null, pick !== undefined ? btn('go', 'Choose a friend', toPets(pick)) : shop.length ? btn('go', 'See the hero', toPets(4)) : last ? btn('go', 'See the photo', leaveTo(() => d, () => go('story'))) : btn('go', 'Next level', leaveTo(() => d, () => { go('map'); openPrep(g.level + 1); })),
        h('.stack', null, news && !last ? btn('', 'Next level', leaveTo(() => d, () => { go('map'); openPrep(g.level + 1); })) : btn('', 'Replay', leaveTo(() => d, () => startLevel(g.level, g.diff))), btn('butter' + (canLearn() ? '.fresh' : ''), 'Skills', leaveTo(() => d, () => go('skills'))), !last && btn('', 'Map', leaveTo(() => d, () => go('map'))))));
    say(`You won with ${n} stars`);
  }
  const haul = n => n > 0 && h('p.haul', null, svg('treat'), `${n} treats earned`);
  const gains = S => [haul(S.treats), Object.keys(S.xp).length > 0 && h('.gains', null, S.g.team.filter(k => S.xp[k]).map(k => h('span' + (ready(k) ? '.fresh' : ''), { 'aria-label': `${TP.def(k).n} earned ${S.xp[k]} XP` }, petPic(k, 42), h('b', null, '+' + num(S.xp[k])))), h('small', null, 'XP earned'))];
  function tipFor(g) {
    const foes = levelFoes(g.level), tips = ['Corners are the best spots, since foes pass them for longer.', 'Something in a good spot? Tap it to clear it for coins.', 'Two pets high up one path often beat five small ones.', `Save ${TP.HEROES[g.hero].abn} for the most crowded moment.`];
    if (foes.includes('balloon') && !g.team.some(k => TP.def(k).dmg && TP.def(k).air)) return 'Balloons fly over some pets. Bring one that can reach them, like Mochi.';
    if (foes.includes('cucumber')) tips.push('Cucumbers are fast. Barks and snowballs help to stop a rush.');
    if (foes.includes('umbrella')) tips.push('Umbrellas block a bit of every hit, so pick pets with big single hits.');
    if (foes.includes('vet')) tips.push('Set a strong pet to target the strongest foe when vet bags show up.');
    for (const t of levelTraits(g.level)) if (!g.team.some(k => TP.counters(k, t, state.tree[k], state.tricks))) return `${TP.TRAITS[t].n} foes got you. Bring a pet, or learn a path, that gets through them.`;
    if (g.diff > 0) tips.push('Cozy unlocks the same friends, if you want a softer round.');
    return tips[Math.floor(Math.random() * tips.length)];
  }
  function showLose(g, S) {
    const d = dialog({ cls: 'center', x: false, sticky: true, title: 'The treats got away' },
      h('.portrait', { style: { 'margin-top': '10px' } }, petPic(g.hero, 96)),
      h('p', null, `You held on until wave ${Math.min(g.waves, g.wave + 1)} of ${g.waves}. Everyone is fine and ready for another go.`),
      gains(S), h('.note', null, h('b', null, 'Tip. '), tipFor(g)),
      h('.col', null, btn('go', 'Try again', leaveTo(() => d, () => startLevel(g.level, g.diff))),
        h('.stack', null, btn('butter' + (canLearn() ? '.fresh' : ''), 'Skills', leaveTo(() => d, () => go('skills'))), btn('', 'Change team', leaveTo(() => d, () => { go('map'); openPrep(g.level); })), btn('', 'Map', leaveTo(() => d, () => go('map'))))));
    say('The treats got away');
  }
  function openPause() {
    if (!game || game.g.over || dialogs.length) return;
    const g = game.g; keepRun();
    const d = dialog({ cls: 'center', x: false, title: 'Paused' },
      h('p.sub', { style: { 'margin-top': '6px' } }, g.active ? 'If you leave now, you come back at the start of this wave.' : 'Your spot is saved.'),
      h('.col', null, btn('go', 'Resume', () => d.close()), btn('', 'Restart level', () => { d.close(true); leaveGame(true); state.team = [...g.team]; state.hero = g.hero; startLevel(g.level, g.diff); }),
        btn('', 'Save game', openSaves), btn('', 'Settings', openSettings), btn('', 'Level map', () => { d.close(true); go('map'); })));
  }

  /* ---------- loop and input ---------- */
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0, .1); last = now;
    if (game) tickGame(dt);
    else if (screen === 'home' && homeCv) {
      const w = homeCv.clientWidth, hh = homeCv.clientHeight, q = Math.min(2, window.devicePixelRatio || 1);
      const size = w + 'x' + hh + '@' + q;
      if (!w || (calm.matches && homeCv.size === size)) return;
      if (homeCv.size !== size) { homeCv.width = Math.round(w * q); homeCv.height = Math.round(hh * q); homeCv.size = size; }
      const c = homeCv.getContext('2d');
      c.setTransform(q, 0, 0, q, 0, 0);
      TP.paintHome(c, w, hh, calm.matches ? 1 : now / 1000);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (!b.classList.contains('card')) sfx('tap');
    if (e.detail && b.closest('.play')) b.blur();
  });
  document.addEventListener('keydown', e => {
    if (game && game.act && !dialogs.length) { if (e.key === 'Escape') game.act.end(); return; }
    if (!game || dialogs.length || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const onBtn = e.target.closest && e.target.closest('button');
    if (e.key >= '1' && e.key <= '6') { const c = game.cards[+e.key - 1]; if (c) tapCard(c.k); }
    else if (e.key === ' ' && !onBtn) { e.preventDefault(); callWave(); }
    else if (e.key === 'q' || e.key === 'Q') useAbility();
    else if (e.key === 'w' || e.key === 'W') useAbility(true);
    else if (e.key === 'p' || e.key === 'P') openPause();
    else if (e.key === 'Escape') { if (game.clear) showClear(game, null); else if (game.sel) select(null); else if (game.picked || game.menu) closePicked(); else openPause(); }
  });
  // a long press opens nothing: no menu, no text selection, no saving of pictures
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('selectstart', e => e.preventDefault());
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (game) { keepRun(); openPause(); } }
    else if (sync.doc && Date.now() - sync.seen > 60000) runSync();
  });
  window.addEventListener('pagehide', keepRun);

  TP.app = { get state() { return state; }, get game() { return game && game.g; }, get board() { return game && game.B; }, go, startLevel, tale: id => playTales([TP.TALES[id]]), get scene() { return game && game.act; } };

  function start(data) {
    data = data || {};
    try { TP.setVolume(state.vol); TP.setMuted(!state.sound); TP.setMusic(state.mus); } catch (e) { /* no audio */ }
    tune('home');
    const back = cleanRun(data.run);
    if (back && data.screen === 'game') { state.run = back; resume(back); }
    else go(['home', 'map', 'pets', 'skills', 'heroes', 'story'].includes(data.screen) ? data.screen : 'home');
    requestAnimationFrame(t => { last = t; frame(t); });
    connect();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => { keepRun(); return { run: state.run, screen }; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
