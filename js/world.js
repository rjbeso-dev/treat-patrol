// Treat Patrol: world art. Foes, shots, boards, bowl, thumbnails and the home scene, all vector drawn.
(function (root) {
  const TP = (root.TP = root.TP || {});
  const OUT = '#4a2b29', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

  /* ---------- helpers ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixes = new Map();
  function mix(a, b, t) {
    const key = a + b + t;
    let v = mixes.get(key);
    if (!v) {
      const p = hex(a), q = hex(b);
      v = '#' + p.map((n, i) => Math.round(n + (q[i] - n) * t).toString(16).padStart(2, '0')).join('');
      mixes.set(key, v);
    }
    return v;
  }
  // tint applies while a sprite is being painted: 0 none, 1 hit flash, 2 slowed
  let tint = 0;
  const col = c => (!tint || c[0] !== '#' ? c : tint === 1 ? mix(c, '#ffffff', c === OUT ? 0.25 : 0.78) : mix(c, '#a4e0ff', c === OUT ? 0.2 : 0.58));
  const pathCache = new Map();
  const P2 = d => { let p = pathCache.get(d); if (!p) pathCache.set(d, (p = new Path2D(d))); return p; };

  // paint: fill and outline an SVG path string. lw 0 means no outline.
  function D(c, d, fill, lw = 5, stroke = OUT) {
    const p = P2(d);
    if (fill) { c.fillStyle = col(fill); c.fill(p); }
    if (lw) { c.strokeStyle = col(stroke); c.lineWidth = lw; c.stroke(p); }
  }
  function E(c, x, y, rx, ry, fill, lw = 5, rot = 0, stroke = OUT) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
    if (fill) { c.fillStyle = col(fill); c.fill(); }
    if (lw) { c.strokeStyle = col(stroke); c.lineWidth = lw; c.stroke(); }
  }
  function L(c, pts, lw, stroke = OUT) {
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.strokeStyle = col(stroke); c.lineWidth = lw; c.stroke();
  }
  // body with a soft shade plane kept inside its outline
  function B(c, d, fill, inside, lw = 5) {
    D(c, d, fill, 0);
    c.save(); c.clip(P2(d)); inside(c); c.restore();
    if (lw) D(c, d, null, lw);
  }
  const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  function star(c, x, y, r, fill, lw, rot = 0, inner = 0.5, n = 5) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r;
      c.lineTo(x + cos(a) * q, y + sin(a) * q);
    }
    c.closePath();
    c.fillStyle = col(fill); c.fill();
    if (lw) { c.strokeStyle = col(OUT); c.lineWidth = lw; c.stroke(); }
  }
  function heart(c, x, y, s, fill, lw) {
    c.save(); c.translate(x, y); c.scale(s, s);
    D(c, 'M0 9C-14 0 -11 -11 -4.500 -10C-1.500 -9.500 0 -6 0 -6C0 -6 1.500 -9.500 4.500 -10C11 -11 14 0 0 9z', fill, lw ? lw / s : 0);
    c.restore();
  }
  function paw(c, x, y, r, a, fill) {
    c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.scale(r, r); c.fillStyle = fill;
    c.beginPath(); c.ellipse(0, 0.35, 0.62, 0.5, 0, 0, TAU);
    [[-0.72, -0.2, -0.4], [-0.27, -0.62, -0.1], [0.27, -0.62, 0.1], [0.72, -0.2, 0.4]].forEach(p => { c.moveTo(p[0], p[1]); c.ellipse(p[0], p[1], 0.22, 0.31, p[2], 0, TAU); });
    c.fill(); c.restore();
  }
  const round = c => { c.lineJoin = 'round'; c.lineCap = 'round'; };
  function canvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h));
    return cv;
  }
  const density = ctx => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) || 1; };
  let calmQuery;
  const calm = () => { if (calmQuery === undefined) calmQuery = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null; return !!(calmQuery && calmQuery.matches); };

  // Sprites: art is painted once in a 100 unit box (canvas is 1.6 times that) and then stamped each frame.
  const PAD = 1.6;
  let sprites = new Map();
  function sprite(ctx, key, s, paint, mode = 0) {
    const want = s * density(ctx), px = want > 384 ? Math.ceil(want / 64) * 64 : Math.max(16, Math.ceil(want / 16) * 16);
    const id = key + '|' + mode + '|' + px;
    let cv = sprites.get(id);
    if (!cv) {
      if (sprites.size > 700) sprites = new Map();
      cv = canvas(px * PAD, px * PAD);
      const c = cv.getContext('2d');
      c.translate(cv.width / 2, cv.height / 2); c.scale(px / 100, px / 100); round(c);
      const was = tint; tint = mode; paint(c); tint = was;
      sprites.set(id, cv);
    }
    return cv;
  }
  const stamp = (ctx, cv, s) => ctx.drawImage(cv, (-s * PAD) / 2, (-s * PAD) / 2, s * PAD, s * PAD);

  /* ---------- foe faces ---------- */
  function eyes(c, x, y, gap, r, o = {}) {
    for (const k of [-1, 1]) {
      const ex = x + k * gap;
      E(c, ex, y, r, r * 1.12, '#ffffff', 3.4);
      E(c, ex + r * 0.26, y + r * 0.2, r * 0.56, r * 0.64, OUT, 0);
      E(c, ex + r * 0.48, y - r * 0.08, r * 0.2, r * 0.2, '#ffffff', 0);
      const f = o.brow === undefined ? 1 : o.brow;
      L(c, [[ex - k * r * 1.05, y - r * (1.05 - 0.45 * f)], [ex + k * r * 1.15, y - r * (1.15 + 0.5 * f)]], o.bw || 5.5);
    }
  }
  const cheeks = (c, x, y, gap, r = 5) => { c.globalAlpha = 0.75; E(c, x - gap, y, r, r * 0.66, '#ff8b86', 0); E(c, x + gap, y, r, r * 0.66, '#ff8b86', 0); c.globalAlpha = 1; };
  const frown = (c, x, y, w, lw = 4) => { c.beginPath(); c.moveTo(x - w, y + w * 0.4); c.quadraticCurveTo(x, y - w * 0.75, x + w, y + w * 0.4); c.strokeStyle = col(OUT); c.lineWidth = lw; c.stroke(); };
  const shoe = (c, x, y, a, fill) => { c.save(); c.translate(x, y); c.rotate(a); D(c, 'M-7 -6h7c3 4 10 3 10 9c0 3 -2 3 -4 3h-13c-3 0 -4 -2 -3 -6z', fill, 4); c.restore(); };

  /* ---------- foes, painted in a 100 unit box, facing right, p = walk phase ---------- */
  const FOE = {
    roomba(c, p) {
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) {
        const a = p / 2 + (i * Math.PI) / 2;
        L(c, [[k * 31, 30], [k * 31 + cos(a) * 13, 30 + sin(a) * 5]], 3.6);
      }
      const side = 'M-43 -8v22c0 13 19 22 43 22s43 -9 43 -22v-22z';
      B(c, side, '#4fb3ae', q => { D(q, 'M14 40C32 34 34 10 34 -10h14v50z', '#3a938f', 0); D(q, 'M-46 27c14 12 78 12 92 0v14h-92z', '#3a938f', 0); });
      B(c, 'M-43 -9a43 19 0 1 0 86 0a43 19 0 1 0 -86 0z', '#fff4e4', q => { E(q, 5, -3, 40, 15, '#f3dfc9', 0); E(q, -3, -11, 37, 14, '#fff4e4', 0); });
      E(c, 0, -13, 15, 6, '#8fdcd3', 3.6);
      D(c, 'M-7 -16c0 -12 14 -12 14 0c-3 3 -11 3 -14 0z', sin(p) > 0 ? '#ff6d57' : '#d63f30', 4);
      E(c, -2.500, -20, 2, 1.500, '#ffd1c6', 0);
      eyes(c, 3, 15, 13, 9);
      cheeks(c, 3, 24, 26);
      frown(c, 3, 28.500, 5);
    },
    duck(c, p) {
      const body = 'M-41 -6C-38 -15 -30 -9 -25 -5C-14 -7 -6 -9 2 -8L30 0C40 6 38 34 14 36H-14C-36 36 -42 12 -41 -6z';
      B(c, body, '#ffd23f', q => D(q, 'M-46 14C-30 32 16 36 42 6V44H-46z', '#f2ad2b', 0));
      B(c, 'M-10 -20a22 22 0 1 0 44 0a22 22 0 1 0 -44 0z', '#ffd23f', q => D(q, 'M-12 -10C0 4 26 4 36 -20V8H-12z', '#f2ad2b', 0));
      D(c, 'M4 -1C12 3 20 3 27 -1', null, 7, '#ffd23f');
      D(c, 'M-26 10C-18 2 -4 4 2 12C-2 24 -20 24 -26 10z', '#ffe27a', 4.500);
      D(c, 'M22 -14C30 -19 44 -17 46 -11C46 -4 32 0 23 -5z', '#ff8a3c', 4.500);
      L(c, [[28, -9], [42, -10]], 3);
      eyes(c, 13, -22, 9, 7.500);
      cheeks(c, 3, -9, 0, 5);
      // bath foam
      E(c, -2, -41, 7, 6, '#ffffff', 4); E(c, 15, -42, 6, 5, '#ffffff', 4); E(c, 6, -46, 8, 7, '#ffffff', 4); E(c, 6, -41, 10, 5, '#ffffff', 0);
      const f = sin(p) * 1.500;
      [[-30, 33, 8], [30, 33, 8], [-15, 37, 9], [14, 37, 9], [0, 38, 10]].forEach((b, i) => E(c, b[0], b[1] + (i % 2 ? f : -f), b[2], b[2] * 0.72, '#eafaff', 3.600));
    },
    cucumber(c, p) {
      const a = sin(p) * 15, b = -a;
      // back leg and arm
      L(c, [[-8, 22], [-8 + b * 0.5, 30], [-8 + b, 35 - Math.max(0, -cos(p)) * 8]], 6.500); shoe(c, -8 + b, 36 - Math.max(0, -cos(p)) * 8, -b * 0.02, '#d63f30');
      c.save(); c.rotate(0.16);
      const body = 'M-20 -22C-20 -52 20 -52 20 -22V12C20 36 -20 36 -20 12z';
      B(c, body, '#77c050', q => {
        D(q, 'M8 -52C14 -30 14 14 0 36H28V-52z', '#559c3a', 0);
        [[-14, -38, 26], [-15, -6, 34], [4, 12, 14]].forEach(l => L(q, [[l[0], l[1]], [l[0], l[1] + l[2]]], 3.500, '#a9e07c'));
        [[-8, 20], [9, 6], [13, -8], [-3, 26]].forEach(d => E(q, d[0], d[1], 2.200, 2.200, '#3f7f2b', 0));
      });
      D(c, 'M-20.500 -34C-8 -29 8 -29 20.500 -34L20.500 -26C8 -21 -8 -21 -20.500 -26z', '#ff5d48', 4);
      D(c, 'M-20 -31L-34 -37L-33 -27z', '#ff5d48', 4); D(c, 'M-20 -29L-35 -24L-28 -18z', '#ff5d48', 4);
      eyes(c, 4, -10, 9.500, 8);
      cheeks(c, 4, 0, 15, 4.500);
      E(c, 5, 6, 5, 4.500, '#7c2b28', 3.600);
      c.restore();
      L(c, [[10, 22], [10 + a * 0.5, 30], [10 + a, 35 - Math.max(0, cos(p)) * 8]], 6.500); shoe(c, 10 + a, 36 - Math.max(0, cos(p)) * 8, -a * 0.02, '#ff5d48');
      L(c, [[-18, 6], [-26 + a * 0.3, 12], [-24 + a * 0.6, 3]], 5.500);
      L(c, [[16, 8], [27 - a * 0.3, 14], [30 - a * 0.4, 5]], 5.500);
    },
    balloon(c, p) {
      const w = sin(p) * 4;
      c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-10 + w, 30, 10 - w, 36, w, 45); c.strokeStyle = col(OUT); c.lineWidth = 3.600; c.stroke();
      D(c, 'M0 18L-8 28H8z', '#e05580', 4.500);
      B(c, 'M0 21C-26 14 -36 -4 -35 -18C-34 -38 -18 -48 0 -48S34 -38 35 -18C36 -4 26 14 0 21z', '#ff86a8', q => {
        D(q, 'M20 -50C30 -20 18 4 -14 14L0 26L44 10V-50z', '#ec628b', 0);
        E(q, -20, -33, 5, 10, '#ffd3df', 0, 0.6); E(q, -28, -18, 3, 4, '#ffd3df', 0, 0.2);
      });
      eyes(c, 3, -17, 12, 9.500);
      cheeks(c, 3, -5, 23, 5);
      D(c, 'M-4 0C0 -6 7 -6 11 0C7 3 0 3 -4 0z', '#7c2b28', 3.600);
    },
    umbrella(c, p) {
      D(c, 'M0 -6V28C0 41 -17 41 -17 29', null, 12); D(c, 'M0 -6V28C0 41 -17 41 -17 29', null, 5, '#e8a35c');
      const dome = 'M-45 6C-45 -28 -22 -42 0 -42S45 -28 45 6C38 -2 28 -2 22 6C15 -2 6 -2 0 6C-6 -2 -15 -2 -22 6C-28 -2 -38 -2 -45 6z';
      B(c, dome, '#3f9fd0', q => {
        D(q, 'M0 -44C-16 -30 -22 -12 -22 10H22C22 -12 16 -30 0 -44z', '#fff1d8', 0);
        D(q, 'M22 10C24 -14 14 -34 0 -44H50V10z', '#2f83b3', 0);
        D(q, 'M10 10C14 -12 8 -30 0 -42C16 -30 22 -12 22 10z', '#f0d9b8', 0);
        D(q, 'M-38 -8C-36 -20 -30 -28 -24 -32', null, 5, '#a4dcf4');
      });
      D(c, 'M0 -41C-15 -28 -22 -12 -22 5M0 -41C15 -28 22 -12 22 5', null, 3.600);
      D(c, 'M-4 -41L0 -52L4 -41z', '#ffd45e', 4);
      eyes(c, 2, -16, 11, 9);
      frown(c, 2, -2.500, 4.500);
    },
    vacuum(c, p) {
      const j = sin(p * 2) * 1.200;
      D(c, 'M-14 6C-44 10 -44 -22 -36 -30', null, 5);
      D(c, 'M-41 -39h10v8c0 4 -10 4 -10 0zM-39 -39v-6M-33 -39v-6', '#fff1d8', 3.600);
      D(c, 'M-9 -36V-46C-9 -53 9 -53 9 -46V-36', null, 11); D(c, 'M-9 -36V-46C-9 -53 9 -53 9 -46V-36', null, 4, '#c9bdb2');
      B(c, 'M-10 -39H10C28 -34 31 2 25 14H-25C-31 2 -28 -34 -10 -39z', '#ffc94d', q => {
        D(q, 'M12 -42C20 -20 18 6 8 18H34V-42z', '#eda02f', 0);
        D(q, 'M-24 -20C-22 -28 -18 -32 -13 -34', null, 4.500, '#ffe7a6');
      });
      D(c, 'M-12 -42h24v8h-24z', '#e8503d', 4.500);
      B(c, 'M-34 12C-34 6 -30 4 -26 4H26C30 4 34 6 34 12L41 29C42 34 40 36 36 36H-36C-40 36 -42 34 -41 29z', '#e8503d', q => { D(q, 'M-46 27H46V40H-46z', '#b93527', 0); D(q, 'M24 0L34 40H50V0z', '#b93527', 0); });
      for (let i = -3; i <= 3; i++) L(c, [[i * 10 + j, 37], [i * 10 - j, 41]], 4);
      E(c, 0, 17, 8, 5.500, '#fff3b8', 4);
      E(c, -25, 18, 3, 2.500, '#ffb3a4', 0);
      eyes(c, 3, -17, 11, 9);
      cheeks(c, 3, -6, 19, 4.500);
      frown(c, 3, -2, 5);
    },
    vet(c, p) {
      const a = sin(p) * 4;
      L(c, [[-16, 26], [-16, 36 + Math.min(0, a)]], 7); L(c, [[16, 26], [16, 36 + Math.min(0, -a)]], 7);
      shoe(c, -15, 37 + Math.min(0, a), 0, '#4fb3ae'); shoe(c, 17, 37 + Math.min(0, -a), 0, '#4fb3ae');
      D(c, 'M-17 -26V-36C-17 -48 17 -48 17 -36V-26', null, 12); D(c, 'M-17 -26V-36C-17 -48 17 -48 17 -36V-26', null, 4.500, '#4fb3ae');
      B(c, 'M-26 -29H26C32 -29 35 -26 36 -20L41 24C42 30 38 32 33 32H-33C-38 32 -42 30 -41 24L-36 -20C-35 -26 -32 -29 -26 -29z', '#fffaf0', q => {
        D(q, 'M22 -32C28 -4 26 14 14 34H46V-32z', '#ecd8c4', 0);
        D(q, 'M-46 22H46V36H-46z', '#4fb3ae', 0); D(q, 'M22 22H46V36H18z', '#3a938f', 0);
      });
      D(c, 'M-37 -15H-14M14 -15H37', null, 4);
      E(c, 0, -17, 13, 13, '#ff5d48', 4.500);
      D(c, 'M-3 -25H3V-20H8V-14H3V-9H-3V-14H-8V-20H-3z', '#ffffff', 0);
      eyes(c, 2, 5, 13, 8.500);
      cheeks(c, 2, 14, 24, 5);
      frown(c, 2, 16, 4.500);
    },
    boss(c, p) {
      const w = sin(p) * 3;
      // hose arms
      for (const k of [-1, 1]) {
        c.save(); c.scale(k, 1);
        const d = `M30 -2C46 -8 50 ${8 + w * k} 45 ${18 + w * k}`;
        D(c, d, null, 13); D(c, d, null, 6.500, '#8a7f7a');
        c.translate(45, 21 + w * k); D(c, 'M-6 -4H6L10 9H-10z', '#ffd45e', 4);
        c.restore();
      }
      // cape
      D(c, 'M-28 -22C-42 0 -46 24 -43 36H43C46 24 42 0 28 -22z', '#ff9d8a', 5);
      E(c, -31, 36, 9, 7, '#574743', 4.500); E(c, 31, 36, 9, 7, '#574743', 4.500);
      B(c, 'M-22 -34H22C34 -30 37 -6 37 14C37 32 30 38 20 38H-20C-30 38 -37 32 -37 14C-37 -6 -34 -30 -22 -34z', '#e0402f', q => {
        D(q, 'M18 -38C30 -12 30 18 10 42H46V-38z', '#b52c20', 0);
        D(q, 'M-30 -8C-29 -18 -26 -24 -21 -28', null, 5, '#ff9685');
      });
      if (glad) { // the way he was at the party
        D(c, 'M-17 9C-8 13 8 13 17 9C17 27 -17 27 -17 9z', '#5a1f1d', 4.5); c.save(); c.clip(P2('M-17 9C-8 13 8 13 17 9C17 27 -17 27 -17 9z')); E(c, 0, 25, 10, 6, '#ff8b86', 0); c.restore();
        for (const x of [-14, 14]) { E(c, x, -7, 9, 10, '#fff', 4); E(c, x, -6, 5.5, 7, OUT, 0); E(c, x + 2, -9, 2.3, 2.6, '#fff', 0); }
      } else {
      // intake mouth
      B(c, 'M-24 12C-12 7 12 7 24 12C28 22 24 33 14 33H-14C-24 33 -28 22 -24 12z', '#5a1f1d', q => {
        E(q, 1, 34, 13, 7, '#ff8b86', 0);
        [-18, -7, 4, 15].forEach(x => D(q, `M${x - 5} 6H${x + 7}L${x + 1} 18z`, '#fffaf0', 0));
      });
      eyes(c, 2, -8, 14, 11, { bw: 7 });
      }
      cheeks(c, 0, 6, 29, 5);
      // fluffy collar and crown
      D(c, 'M-21 -31L-27 -53L-13 -43L0 -58L13 -43L27 -53L21 -31C8 -27 -8 -27 -21 -31z', '#ffd45e', 5);
      D(c, 'M-20 -33C-8 -29 8 -29 20 -33', null, 4, '#e8a52e');
      E(c, 0, -39, 4, 4.500, '#ff5d48', 3.200); E(c, -14, -39, 2.500, 2.500, '#4fb3ae', 0); E(c, 14, -39, 2.500, 2.500, '#4fb3ae', 0);
      E(c, -27, -54, 3.500, 3.500, '#fff1b8', 3.200); E(c, 0, -59, 4, 4, '#fff1b8', 3.200); E(c, 27, -54, 3.500, 3.500, '#fff1b8', 3.200);
    },
  };
  FOE.bigduck = (c, p) => {
    FOE.duck(c, p); // the same family, with a towel cape and a shower cap crown
    D(c, 'M-24 0C-40 4 -50 20 -48 34L-34 28L-24 34C-26 20 -22 8 -14 2z', '#ff9d8a', 4.5);
    B(c, 'M-14 -31C-20 -56 4 -64 14 -62C32 -62 44 -46 34 -29C20 -36 0 -37 -14 -31z', '#8fdcf2', q => { D(q, 'M22 -66C34 -50 32 -36 24 -28H50V-66z', '#5fb9d8', 0); [[-4, -46], [10, -54], [12, -41], [27, -46]].forEach(d => E(q, d[0], d[1], 3.2, 3.2, '#ffffff', 0)); }, 4.5);
    D(c, 'M-17 -29C0 -38 22 -37 37 -27', null, 9); D(c, 'M-17 -29C0 -38 22 -37 37 -27', null, 3.6, '#ffffff');
    D(c, 'M0 -58L-3 -72L7 -66L13 -76L18 -66L28 -71L25 -58z', '#ffd45e', 4);
  };
  FOE.pickle = (c, p) => {
    FOE.cucumber(c, p);
    c.save(); c.rotate(0.16); // officer's cap, moustache and a medal
    D(c, 'M-16 5C-8 -2 -1 0 4 4C9 0 16 -2 24 5C19 12 9 12 4 8C-1 12 -11 12 -16 5z', '#fff1d8', 4);
    B(c, 'M-24 -34C-32 -50 -18 -58 2 -58S36 -50 26 -34C12 -40 -10 -40 -24 -34z', '#35608c', q => D(q, 'M14 -62C26 -52 24 -40 18 -34H40V-62z', '#274a6e', 0), 4.5);
    D(c, 'M-24 -34C-10 -41 12 -41 26 -34L34 -26C14 -33 -6 -33 -24 -28z', '#4a3440', 4); star(c, 2, -48, 7, '#ffd45e', 3);
    star(c, -8, 18, 7, '#ffd45e', 3); D(c, 'M-8 6V12', null, 6, '#ff5d48'); c.restore();
  };
  FOE.thunder = (c, p) => {
    const j = sin(p) * 2;
    for (const [x, y, k] of [[-20, 26 + j, 1], [16, 28 - j, 1.15]]) { c.save(); c.translate(x, y); c.scale(k, k); D(c, 'M-2 -10H8L3 -1H10L-6 16L-2 4H-9z', '#ffd45e', 4); c.restore(); }
    B(c, 'M-34 22C-52 22 -54 -2 -38 -6C-42 -26 -20 -36 -8 -26C0 -46 32 -42 32 -20C50 -20 54 4 42 12C42 22 34 24 28 22z', '#7f86ad', q => { D(q, 'M-60 10C-20 22 30 14 56 -14V34H-60z', '#5f658d', 0); D(q, 'M-32 -12C-30 -20 -24 -23 -19 -22M4 -33C10 -37 17 -35 20 -32', null, 5, '#b3b9da'); });
    eyes(c, 2, -3, 14, 10.5, { bw: 7 }); cheeks(c, 2, 9, 28, 5);
    D(c, 'M-9 15C-5 8 9 8 13 15C8 18 -4 18 -9 15z', '#3a2b45', 4);
  };
  const paintFrost = c => {
    [[-30, 34, 9, -0.3], [-20, 36, 13, -0.1], [22, 36, 12, 0.15], [32, 34, 8, 0.35]].forEach(f => {
      c.save(); c.translate(f[0], f[1] + 4); c.rotate(f[3]);
      D(c, `M-5 0L-5 ${-f[2]}L0 ${-f[2] - 6}L5 ${-f[2]}L5 0z`, '#d6f3ff', 3.200, '#4d92b8'); D(c, `M-1.500 -2V${-f[2] + 1}`, null, 2.200, '#ffffff'); c.restore();
    });
  };
  const paintStar = c => star(c, 0, 0, 34, '#ffd45e', 10, 0, 0.52);

  // cycles per second, and the motion that sells each one
  const GAIT = { roomba: 1.2, duck: 1.1, cucumber: 2.2, balloon: 0.5, umbrella: 1.3, vacuum: 0.9, vet: 1.2, boss: 0.7, bigduck: 0.6, pickle: 1.1, thunder: 0.5 };
  let glad = false; // o.glad: the Vroom King smiles
  TP.drawFoe = function (ctx, k, x, y, s, o) {
    o = o || {};
    if (!FOE[k]) k = 'roomba';
    const stun = o.stun > 0, t = stun ? 0.1 : o.t || 0;
    const cyc = t * GAIT[k], ph = cyc * TAU, hop = Math.abs(sin(ph / 2)), f = ((Math.floor(cyc * 12) % 12) + 12) % 12;
    let dy = 0, rot = 0, sx = 1, sy = 1, sh = 1, fly = 0;
    if (k === 'roomba') { rot = sin(ph * 2) * 0.025; dy = -Math.abs(sin(ph)) * 1.5; sx = 1 + sin(ph * 2) * 0.02; sy = 2 - sx; }
    else if (k === 'duck' || k === 'bigduck') { rot = sin(ph) * 0.11; dy = -Math.abs(sin(ph)) * 4; sy = 1 + (Math.abs(sin(ph)) - 0.5) * 0.08; sx = 2 - sy; }
    else if (k === 'cucumber' || k === 'pickle') { dy = -Math.abs(sin(ph)) * 6; rot = sin(ph * 2) * 0.04; sy = 1 + (Math.abs(sin(ph)) - 0.5) * 0.1; sx = 2 - sy; }
    else if (k === 'balloon' || k === 'thunder') { dy = -13 + sin(ph) * 4; rot = sin(ph * 0.7) * 0.09; sh = 0.62 - sin(ph) * 0.05; fly = 1; sy = 1 + sin(ph) * 0.02; }
    else if (k === 'umbrella') { dy = -hop * 11; sy = 0.93 + hop * 0.12; sx = 2 - sy; rot = 0.1 + sin(ph / 2) * 0.05; sh = 0.8 - hop * 0.18; }
    else if (k === 'vacuum') { rot = sin(ph) * 0.055; dy = -Math.max(0, sin(ph)) * 2.5; sy = 1 + sin(ph * 2) * 0.022; sx = 2 - sy; }
    else if (k === 'vet') { rot = sin(ph) * 0.06; dy = -Math.abs(sin(ph)) * 3; }
    else { rot = sin(ph) * 0.035; dy = -Math.abs(sin(ph)) * 3; sy = 1 + sin(ph * 2) * 0.025; sx = 2 - sy; }
    if (stun) rot += sin((o.t || 0) * 9) * 0.05;
    if (o.hit > 0) { sx *= 1.07; sy *= 0.94; }
    const u = s / 100, flip = cos(o.dir || 0) < -0.1 ? -1 : 1, base = 38;
    ctx.save();
    ctx.translate(x, y);
    if (!o.still) { ctx.fillStyle = 'rgba(74,43,41,.2)'; ctx.beginPath(); ctx.ellipse(0, (fly ? 44 : 39) * u, 40 * sh * u, 9 * sh * u, 0, 0, TAU); ctx.fill(); }
    ctx.save();
    ctx.translate(0, (base + dy) * u); ctx.rotate(rot * flip); ctx.scale(sx * flip, sy); ctx.translate(0, -base * u);
    const p = (f / 12) * TAU;
    stamp(ctx, sprite(ctx, k + (o.glad ? 'glad' : '') + f, s, c => { glad = !!o.glad; FOE[k](c, p); glad = false; }, o.hit > 0 ? 1 : o.slow > 0 ? 2 : 0), s);
    ctx.restore();
    if (o.slow > 0 && !fly) stamp(ctx, sprite(ctx, 'frost', s, paintFrost), s);
    if (stun) {
      const cv = sprite(ctx, 'star', s * 0.26, paintStar), top = (TP.FOES[k].boss ? -58 : -47) * u;
      for (let i = 0; i < 3; i++) {
        const a = (o.t || 0) * 4 + (i * TAU) / 3;
        ctx.save(); ctx.translate(cos(a) * 27 * u, top + sin(a) * 8 * u); ctx.rotate(sin(a) * 0.4); stamp(ctx, cv, s * (0.23 + sin(a) * 0.035)); ctx.restore();
      }
    }
    ctx.restore();
  };
  // one drawing per trait, shared by the board and the screens (24 unit box)
  TP.TRAIT_ART = {
    sneaky: { bg: '#8aa0a8', d: 'M4.500 12C8 6.500 16 6.500 19.500 12C16 17.500 8 17.500 4.500 12zM12 10.300a1.700 1.700 0 1 0 .01 0M6 18.500L18 5.500' },
    metal: { bg: '#c9d2d6', d: 'M8.300 5.500h7.400l3.700 6.500-3.700 6.500H8.300L4.600 12zM12 9.300a2.700 2.700 0 1 0 .01 0' },
    muffled: { bg: '#ff8b78', d: 'M6 14.500V11a6 6 0 0 1 12 0v3.500M4.800 13h2.700v5H4.800zM16.500 13h2.700v5h-2.700z' },
    frosty: { bg: '#9be3f5', d: 'M12 4.500v15M5.500 8.200l13 7.600M18.500 8.200l-13 7.600' },
    shiny: { bg: '#ffe08a', d: 'M12 4c.8 5 3 7.200 8 8c-5 .8-7.200 3-8 8c-.8-5-3-7.200-8-8c5-.8 7.200-3 8-8z' },
  };
  TP.drawTraits = function (ctx, tr, x, y, s) {
    for (let i = 0; i < tr.length; i++) {
      const A = TP.TRAIT_ART[tr[i]], cx = x + (i - (tr.length - 1) / 2) * s * 1.08;
      ctx.save(); ctx.translate(cx, y); stamp(ctx, sprite(ctx, 'trait-' + tr[i], s, c => {
        E(c, 0, 0, 44, 44, A.bg, 8); c.save(); c.scale(3.3, 3.3); c.translate(-12, -12);
        const q = new Path2D(A.d); c.fillStyle = '#ffffff'; c.fill(q); c.strokeStyle = OUT; c.lineWidth = 2.5; c.stroke(q); c.restore();
      }), s); ctx.restore();
    }
  };
  TP.foeIcon = function (k, px) {
    const cv = canvas(px * 2, px * 2), c = cv.getContext('2d');
    c.scale(2, 2);
    TP.drawFoe(c, k, px / 2, px * (k === 'bigduck' ? 0.64 : k === 'boss' || k === 'pickle' ? 0.58 : k === 'balloon' || k === 'thunder' ? 0.62 : 0.55), px * (k === 'bigduck' ? 0.72 : TP.FOES[k].boss ? 0.82 : k === 'roomba' ? 0.94 : 0.88), { t: 0.12, dir: 0, still: true });
    cv.style.width = cv.style.height = px + 'px';
    return cv;
  };

  /* ---------- shots, 100 unit box, travel to the right ---------- */
  const SHOT = {
    yarn(c) {
      D(c, 'M-24 20C-40 34 -52 16 -66 28', null, 14); D(c, 'M-24 20C-40 34 -52 16 -66 28', null, 6, '#ff7e6b');
      B(c, 'M-36 0a36 36 0 1 0 72 0a36 36 0 1 0 -72 0z', '#ff8a76', q => { D(q, 'M24 -40C36 0 16 30 -30 30V50H50V-40z', '#e8604c', 0); D(q, 'M-34 -14C-10 -30 16 -26 32 -10M-36 4C-12 -12 16 -8 34 10M-28 22C-10 8 10 10 22 26', null, 5, '#ffd0c4'); }, 9);
    },
    snow(c) {
      E(c, -50, -12, 8, 8, '#ffffff', 6, 0, '#5b9cc2'); E(c, -56, 14, 5, 5, '#ffffff', 5, 0, '#5b9cc2');
      B(c, 'M-34 0a34 34 0 1 0 68 0a34 34 0 1 0 -68 0z', '#ffffff', q => D(q, 'M20 -40C34 -6 14 26 -30 24V50H50V-40z', '#bfe3f5', 0), 0);
      E(c, 0, 0, 34, 34, null, 8, 0, '#4a7f9f');
    },
    bone(c) { B(c, 'M-26 -11C-24 -30 -46 -32 -46 -17C-60 -14 -60 14 -46 17C-46 32 -24 30 -26 11H26C24 30 46 32 46 17C60 14 60 -14 46 -17C46 -32 24 -30 26 -11z', '#fff6e2', q => D(q, 'M-60 6H60V40H-60z', '#ecd2ac', 0), 9); },
    water(c) { E(c, -48, 0, 7, 6, '#8adcf5', 5, 0, '#2f7fa8'); B(c, 'M36 0C36 18 22 24 8 24C-10 24 -24 10 -40 0C-24 -10 -10 -24 8 -24C22 -24 36 -18 36 0z', '#6fd0f2', q => D(q, 'M-40 4C-10 14 20 16 34 -4V40H-40z', '#3fabd8', 0), 0); D(c, 'M36 0C36 18 22 24 8 24C-10 24 -24 10 -40 0C-24 -10 -10 -24 8 -24C22 -24 36 -18 36 0z', null, 7, '#2f7fa8'); E(c, 14, -10, 7, 4, '#ffffff', 0, 0.3); },
    star(c) { star(c, 0, 0, 46, '#ffd45e', 9, 0, 0.54); E(c, -8, -10, 6, 4, '#fff6cf', 0, -0.6); },
    moon(c) { E(c, 0, 0, 48, 48, 'rgba(255,240,180,.35)', 0); B(c, 'M12 -38C-22 -44 -42 -18 -36 10C-30 36 2 46 26 28C2 26 -10 10 -8 -8C-6 -22 2 -32 12 -38z', '#fff0b0', q => D(q, 'M-40 8C-26 26 0 30 30 24V50H-40z', '#f7cf62', 0), 8); star(c, 22, -8, 14, '#ffffff', 5, 0.2, 0.45, 4); },
    shuriken(c) { star(c, 0, 0, 46, '#cfd8d6', 8, 0, 0.36, 4); star(c, 0, 0, 27, '#f5f8f4', 0, Math.PI / 4 * 0, 0.4, 4); E(c, 0, 0, 7, 7, '#ff5d48', 5); },
    stick(c) {
      D(c, 'M4 0L22 -24', null, 22); D(c, 'M4 0L22 -24', null, 10, '#b4794a');
      D(c, 'M-50 8C-20 -4 20 6 50 -4', null, 26); D(c, 'M-50 8C-20 -4 20 6 50 -4', null, 13, '#b4794a'); D(c, 'M-46 5C-20 -7 16 2 44 -6', null, 4, '#dca56f');
      E(c, 28, -30, 12, 7, '#77c050', 6, -0.7);
    },
    coin(c) { B(c, 'M-36 0a36 36 0 1 0 72 0a36 36 0 1 0 -72 0z', '#ffd45e', q => D(q, 'M26 -40C36 0 16 30 -30 30V50H50V-40z', '#f0ad35', 0), 9); c.save(); c.translate(0, 1); paw(c, 0, 0, 20, -Math.PI / 2, '#b9741c'); c.restore(); },
    ball(c) { E(c, 0, 0, 30, 30, '#ffe08a', 9); },
    roller(c) { B(c, 'M-42 0a42 42 0 1 0 84 0a42 42 0 1 0 -84 0z', '#f4604d', q => { D(q, 'M-50 -12Q0 -26 50 -12V12Q0 -2 -50 12z', '#fff6e6', 0); star(q, 0, -4, 14, '#ffd45e', 0); D(q, 'M30 -46C42 0 18 34 -34 36V56H56V-46z', 'rgba(122,58,60,.22)', 0); }, 8); },
    tennis(c) { D(c, 'M-34 -8H-66M-34 10H-58', null, 5, '#fff'); B(c, 'M-30 0a30 30 0 1 0 60 0a30 30 0 1 0 -60 0z', '#cfea5c', q => D(q, 'M-26 -24C-4 -12 -4 12 -26 24M26 -24C8 -10 8 10 26 24', null, 6, '#fff'), 9); },
    wave(c) { B(c, 'M-50 30C-44 -10 -14 -44 22 -38C46 -34 50 -10 34 -4C38 -18 20 -22 12 -8C4 10 20 26 48 30C20 42 -26 42 -50 30z', '#5cc9ec', q => D(q, 'M-50 34C-30 8 -8 -14 18 -16M-34 40C-20 22 -8 8 4 4', null, 7, '#d8f5fc'), 8); E(c, 44, -24, 6, 6, '#fff', 5); E(c, 54, 0, 4.500, 4.500, '#fff', 4); },
    rocket(c) {
      D(c, 'M-26 0L-60 -10L-50 0L-64 10z', '#ffb52e', 6, '#ff7a33'); B(c, 'M-28 -14H16V14H-28z', '#4fc3bb', q => D(q, 'M-18 -18L-6 18M2 -18L14 18', null, 8, '#fff'), 8); D(c, 'M14 -20L48 0L14 20z', '#ec4a36', 8);
    },
    meteor(c) {
      D(c, 'M-10 -30L-84 -10L-58 0L-86 14L-10 30z', '#ffb52e', 0); D(c, 'M-10 -20L-60 0L-10 20z', '#fff0b0', 0);
      B(c, 'M-30 4C-34 -20 -10 -36 12 -30C34 -26 40 -4 30 16C18 36 -24 34 -30 4z', '#b58a78', q => { E(q, -6, -8, 9, 7, '#8a6357', 0); E(q, 16, 8, 7, 6, '#8a6357', 0); E(q, -8, 18, 5, 4, '#8a6357', 0); }, 8);
    },
    cannon(c) { E(c, -44, 0, 9, 9, 'rgba(255,255,255,.7)', 0); E(c, -58, -6, 6, 6, 'rgba(255,255,255,.5)', 0); E(c, 0, 0, 32, 32, '#5a5560', 9); E(c, -9, -11, 8, 6, '#a49fae', 0, -0.6); },
    squeak(c) {
      D(c, 'M22 -22C34 -44 44 -40 40 -30C52 -36 56 -26 44 -22C54 -14 44 -8 24 -18z', '#77c050', 7);
      B(c, 'M30 -20C40 -4 -20 40 -40 36C-46 16 8 -36 30 -20z', '#ff9a3d', q => D(q, 'M4 -16L14 -4M-12 0L-2 12M-24 16L-18 22', null, 5, '#d96f1c'), 8);
    },
  };
  // size in cells, spin in radians per second (0 = point along the flight direction)
  const SHOTFX = { yarn: [0.3, 9], snow: [0.28, 0], bone: [0.38, 11], water: [0.26, 0], star: [0.34, 7], moon: [0.36, 0], shuriken: [0.34, 18], stick: [0.62, 14], coin: [0.34, 0], ball: [0.26, 0], roller: [0.5, -9], tennis: [0.26, 0], wave: [0.62, 0], rocket: [0.42, 0], meteor: [0.55, 0], cannon: [0.34, 0], squeak: [0.42, 0] };
  TP.drawShot = function (ctx, pr, x, y, s, a, t) {
    if (!SHOT[pr]) pr = 'ball';
    const f = SHOTFX[pr], q = s * f[0];
    ctx.save(); ctx.translate(x, y);
    if (pr === 'coin') ctx.scale(Math.max(0.2, Math.abs(cos((t || 0) * 5))), 1);
    else if (pr === 'moon') ctx.rotate(sin((t || 0) * 8) * 0.3);
    else ctx.rotate(f[1] ? (t || 0) * f[1] + (a || 0) : a || 0);
    stamp(ctx, sprite(ctx, 'shot' + pr, q, SHOT[pr]), q);
    ctx.restore();
  };

  /* ---------- treat bowl ---------- */
  function paintBowl(c, lost = 0) { // lost 0..4: how much of the pile is gone
    const ks = [[-24, -13], [-9, -16], [8, -15], [23, -13], [-16, -23], [0, -26], [16, -23], [-6, -33], [8, -32]];
    E(c, 0, -6, 41, 14, '#b93527', 5);
    const drop = lost * 5;
    ks.slice(0, [9, 7, 5, 4, 0][lost]).forEach((q, i) => { E(c, q[0], q[1] + (i > 3 ? drop : drop * 0.4), 9.5, 7.5, i % 3 ? '#d08a4c' : '#e6a765', 4, (i % 4) * 0.4 - 0.6); E(c, q[0] - 3, q[1] - 2.5 + (i > 3 ? drop : drop * 0.4), 2.5, 1.6, '#ffd9a0', 0, -0.5); });
    if (lost < 3) {
      c.save(); c.translate(0, lost * 7);
      D(c, 'M-12 -30L10 -43', null, 14);
      [[-14, -33], [-10, -27], [8, -46], [13, -40]].forEach(q => E(c, q[0], q[1], 5.5, 5.5, '#fff6e2', 3.6));
      D(c, 'M-12 -30L10 -43', null, 6.5, '#fff6e2'); c.restore();
    }
    [[-24, -9], [-8, -8], [9, -8], [24, -9]].slice(0, lost > 3 ? 2 : 4).forEach((q, i) => E(c, q[0], q[1], 9, 7, i % 2 ? '#d08a4c' : '#e6a765', 4, i * 0.5));
    B(c, 'M-41 -7C-30 6 30 6 41 -7L46 25C46 33 40 36 32 36H-32C-40 36 -46 33 -46 25z', '#ff8a76', q => {
      D(q, 'M24 -10C34 12 26 28 6 40H54V-10z', '#e8604c', 0); D(q, 'M-50 28H50V40H-50z', '#e8604c', 0);
      D(q, 'M-37 6L-39 18', null, 5, '#ffc9bd');
    });
    c.save(); c.translate(0, 19); c.scale(0.3, 0.3); SHOT.bone(c); c.restore();
  }
  TP.drawBowl = function (ctx, x, y, s, hurt01) { // hurt01: share of hearts lost
    const h = Math.max(0, Math.min(1, hurt01 || 0)), lost = h <= 0.05 ? 0 : Math.min(4, 1 + Math.floor(h * 3.6)), u = s / 100;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(74,43,41,.2)'; ctx.beginPath(); ctx.ellipse(0, 37 * u, 48 * u, 9 * u, 0, 0, TAU); ctx.fill();
    stamp(ctx, sprite(ctx, 'bowl' + lost, s, c => paintBowl(c, lost)), s);
    ctx.restore();
  };

  /* ---------- board props, 100 units per cell, v2 = 0..1 colour variant ---------- */
  const ground = (c, w = 38, y = 36) => { c.fillStyle = 'rgba(74,43,41,.2)'; c.beginPath(); c.ellipse(3, y, w, w * 0.26, 0, 0, TAU); c.fill(); };
  const flower = (c, x, y, r, f, m = '#ffd45e') => { for (let i = 0; i < 5; i++) E(c, x + cos(i * 1.257 - 1.57) * r * 0.7, y + sin(i * 1.257 - 1.57) * r * 0.7, r * 0.52, r * 0.52, f, 0); E(c, x, y, r * 0.42, r * 0.42, m, 0); };
  const pot = (c, x, y, k, f = '#e07b52') => { c.save(); c.translate(x, y); c.scale(k, k); B(c, 'M-19 -14H19L14 16C13 20 -13 20 -14 16z', f, q => D(q, 'M6 -16L2 22H24V-16z', mix(f, '#7a2a1e', 0.28), 0)); D(c, 'M-22 -20H22V-11H-22z', mix(f, '#ffffff', 0.15), 5); c.restore(); };
  const PROPS = {
    yard: [
      (c, v) => { // bush
        ground(c, 42);
        B(c, 'M-34 36C-50 34 -48 10 -36 8C-38 -14 -16 -24 -6 -16C2 -36 32 -28 30 -8C48 -6 50 32 34 36z', '#6cbd4f', q => { D(q, 'M-50 26C-20 36 26 26 32 -14L60 -20V44H-50z', '#4f9e3c', 0); D(q, 'M-30 8C-28 0 -24 -4 -18 -5M4 -14C8 -20 14 -21 18 -19', null, 5, '#a3dd7a'); });
        const f = v > 0.5 ? '#ffffff' : '#ff9db0';
        [[-22, 14], [4, 2], [24, 12], [0, 24]].forEach(p => flower(c, p[0], p[1], 7.5, f));
      },
      (c, v) => { // flower pot
        ground(c, 28, 37);
        D(c, 'M0 10V-20M-2 8C-8 -4 -14 -6 -18 -8M2 8C8 -2 14 -4 19 -6', null, 5, '#4f9e3c');
        const f = v > 0.5 ? '#ff7e6b' : '#ffc94d';
        const tulip = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); B(c, 'M-12 -10L-5 -4L0 -13L5 -4L12 -10C15 8 7 12 0 12S-15 8 -12 -10z', f, q => D(q, 'M4 -14C8 0 4 8 -2 14H18V-14z', mix(f, '#c43a2a', 0.35), 0), 5); c.restore(); };
        tulip(-21, -11, 0.85); tulip(22, -9, 0.85); tulip(0, -28, 1.05);
        D(c, 'M-4 10C-22 12 -26 0 -26 0C-12 -4 -4 2 -4 10zM4 10C20 12 26 2 26 2C12 -4 4 2 4 10z', '#6cbd4f', 4);
        pot(c, 0, 20, 1.02);
      },
      (c, v) => { // dog house
        ground(c, 42, 37);
        const roof = v > 0.5 ? '#ff7e6b' : '#4fb3ae';
        B(c, 'M-29 -8L0 -32L29 -8V36H-29z', '#ffe3b0', q => { D(q, 'M14 -30V40H34V-20z', '#eec182', 0); D(q, 'M-30 8H30M-30 22H30', null, 2.5, '#e2b272'); });
        D(c, 'M-15 36V16C-15 -3 15 -3 15 16V36z', '#6b3a33', 5);
        B(c, 'M0 -45L42 -11C45 -7 40 -1 36 -4L0 -30L-36 -4C-40 -1 -45 -7 -42 -11z', roof, q => D(q, 'M0 -34L46 2V-14L30 -22z', mix(roof, '#7a1f1a', 0.25), 0));
        c.save(); c.translate(0, -10); c.scale(0.2, 0.2); SHOT.bone(c); c.restore();
      },
      (c, v) => { // stump
        ground(c, 40, 34);
        B(c, 'M-26 -10C-26 12 -30 24 -40 32C-26 38 -20 32 -12 36C-4 40 6 34 14 37C24 38 30 34 40 33C28 22 27 10 27 -10z', '#b4794a', q => { D(q, 'M8 -12C12 14 12 30 8 42H46V-12z', '#92592f', 0); D(q, 'M-14 6V22M-2 10V28', null, 4, '#92592f'); });
        E(c, 0, -11, 27, 13, '#f0c98e', 5); E(c, 0, -11, 17, 7.5, null, 3, 0, '#c98f55'); E(c, -1, -11, 7, 3, null, 3, 0, '#c98f55');
        c.save(); c.translate(v > 0.5 ? 26 : -26, 24);
        D(c, 'M-5 12V0H5V12z', '#fff6e2', 4); D(c, 'M-15 1C-15 -18 15 -18 15 1z', '#ff5d48', 4.5); E(c, -5, -6, 3, 2.5, '#fff', 0); E(c, 5, -4, 2.5, 2, '#fff', 0); c.restore();
      },
    ],
    beach: [
      (c, v) => { // palm
        ground(c, 30, 36); c.save(); if (v > 0.5) c.scale(-1, 1);
        B(c, 'M-10 36C-10 12 -4 -4 4 -16L14 -12C8 2 6 16 8 36z', '#c98a55', q => { D(q, 'M4 -16C2 10 0 20 2 40H20V-16z', '#a66a3b', 0); D(q, 'M-12 26H12M-10 14H12M-7 2H14', null, 3.5, '#8a5430'); });
        ['M8 -16C-8 -32 -34 -26 -42 -4C-30 -14 -10 -14 8 -16z', 'M8 -16C20 -32 42 -26 46 -4C36 -12 22 -14 8 -16z', 'M8 -16C-10 -14 -28 2 -26 18C-16 4 0 -6 8 -16z', 'M8 -16C24 -12 36 2 34 16C26 4 14 -4 8 -16z', 'M8 -16C-6 -28 -12 -44 -4 -50C4 -46 26 -46 28 -40C20 -38 12 -28 8 -16z'].forEach((d, i) => D(c, d, i < 2 ? '#38b48b' : i < 4 ? '#2b9574' : '#5fcf9f', 4.5));
        E(c, 3, -9, 6, 6, '#8a5430', 4); E(c, 14, -8, 6, 6, '#8a5430', 4); c.restore();
      },
      (c, v) => { // sandcastle
        ground(c, 44, 36);
        const S = '#ffd98a', H = '#e6ae58';
        const tower = (x, y, w, h) => { B(c, `M${x} ${y}h${w / 5}v6h${w / 5}v-6h${w / 5}v6h${w / 5}v-6h${w / 5}v${h}h${-w}z`, S, q => D(q, `M${x + w * 0.62} ${y - 4}h${w}v${h + 9}h${-w}z`, H, 0), 4.5); };
        L(c, [[0, -28], [0, -47]], 4); D(c, v > 0.5 ? 'M1 -47L20 -41L1 -34z' : 'M-1 -47L-20 -41L-1 -34z', '#ff5d48', 4);
        tower(-15, -28, 30, 60); tower(-40, -8, 27, 43); tower(13, -8, 27, 43);
        D(c, 'M-9 36V24C-9 12 9 12 9 24V36z', '#8a5430', 4.5); E(c, 0, -8, 4, 5, '#8a5430', 0); E(c, -27, 12, 3, 4, '#8a5430', 0); E(c, 27, 12, 3, 4, '#8a5430', 0);
        D(c, 'M-46 37C-40 28 -30 30 -24 35C-20 38 -44 40 -46 37zM46 37C40 29 30 30 24 35C20 38 44 40 46 37z', S, 4);
      },
      (c, v) => { // beach ball
        ground(c, 34, 35); const f = v > 0.5 ? '#ff7e6b' : '#38bdb4';
        B(c, 'M-34 2a34 34 0 1 0 68 0a34 34 0 1 0 -68 0z', '#fffaf0', q => {
          D(q, 'M-6 -20C-30 -20 -40 4 -40 20L-52 -20L-20 -46z', f, 0); D(q, 'M-6 -20C-20 0 -16 24 -4 44H26C10 24 2 0 -6 -20z', '#ffd45e', 0); D(q, 'M-6 -20C16 -14 34 0 42 16V-20L10 -40z', f, 0);
          c.globalAlpha = 0.16; D(q, 'M26 -40C34 0 10 30 -30 26V50H50V-40z', OUT, 0); c.globalAlpha = 1;
        });
        E(c, -6, -20, 7, 5.5, '#fffaf0', 4, -0.3); E(c, -20, -4, 3, 7, '#ffffff', 0, 0.4);
      },
      (c, v) => { // shell and starfish
        ground(c, 40, 34); const f = v > 0.5 ? '#ff9db0' : '#ffb38a';
        B(c, 'M-12 34L-16 26C-40 16 -44 -8 -34 -14C-32 -28 -18 -34 -8 -28C2 -38 20 -32 24 -20C38 -16 36 14 12 26L8 34z', f, q => { D(q, 'M18 -36C24 -4 8 20 -10 38H44V-36z', mix(f, '#d2485a', 0.3), 0); D(q, 'M-4 26L-30 -8M-3 26L-14 -24M-1 26L6 -26M0 26L25 -10', null, 4, mix(f, '#a83a48', 0.45)); });
        c.save(); c.translate(28, 27); c.rotate(0.25); star(c, 0, 0, 16, '#ffc94d', 4.5, 0, 0.55); E(c, 0, 0, 2, 2, '#e08a2c', 0); c.restore();
      },
    ],
    snow: [
      (c, v) => { // pine
        ground(c, 34, 37);
        D(c, 'M-7 22H7V38H-7z', '#92592f', 5); const f = v > 0.5 ? '#3f9a86' : '#4aa56a', d = mix(f, '#1d4b4a', 0.3);
        ['M0 -14L36 26C24 32 -24 32 -36 26z', 'M0 -34L29 6C18 12 -18 12 -29 6z', 'M0 -50L22 -14C12 -8 -12 -8 -22 -14z'].forEach((p, i) => {
          B(c, p, f, q => D(q, 'M4 -56C14 -20 14 14 0 40H50V-56z', d, 0));
          const y = [-14, -34, -50][i], k = [1, 0.9, 0.85][i];
          D(c, `M0 ${y}L${15 * k} ${y + 17 * k}C${10 * k} ${y + 24 * k} ${6 * k} ${y + 14 * k} 0 ${y + 21 * k}C${-6 * k} ${y + 26 * k} ${-9 * k} ${y + 15 * k} ${-15 * k} ${y + 17 * k}z`, '#ffffff', 4);
        });
      },
      (c, v) => { // snowman
        ground(c, 34, 36); const f = v > 0.5 ? '#ff5d48' : '#38b48b';
        L(c, [[-22, 6], [-42, -8]], 5); L(c, [[22, 6], [42, -10]], 5);
        B(c, 'M-29 14a29 25 0 1 0 58 0a29 25 0 1 0 -58 0z', '#ffffff', q => D(q, 'M22 -16C30 12 6 32 -24 30V50H50V-16z', '#c6e2f1', 0));
        B(c, 'M-21 -20a21 20 0 1 0 42 0a21 20 0 1 0 -42 0z', '#ffffff', q => D(q, 'M16 -44C22 -18 6 -4 -14 -4V6H40V-44z', '#c6e2f1', 0));
        D(c, 'M-20 -8C-8 0 8 0 20 -8L22 1C8 9 -8 9 -22 1zM8 3L19 1L22 20L11 21z', f, 4.5);
        E(c, -7, -24, 2.8, 3.2, OUT, 0); E(c, 8, -24, 2.8, 3.2, OUT, 0); D(c, 'M0 -20L17 -15L0 -13z', '#ff8a3c', 3.5); E(c, -2, 17, 2.8, 2.8, OUT, 0); E(c, -2, 27, 2.8, 2.8, OUT, 0);
        D(c, 'M-15 -38H15V-35H-15zM-10 -39V-52H10V-39z', '#574743', 4.5);
      },
      c => { // igloo
        ground(c, 45, 35);
        B(c, 'M-42 34C-44 -6 -22 -30 0 -30S44 -6 42 34z', '#ffffff', q => { D(q, 'M18 -34C34 -6 26 24 12 40H50V-34z', '#c6e2f1', 0); D(q, 'M-44 14H44M-38 -6H38M-20 -22H20M-24 14V34M26 14V34M-10 -6V14M14 -6V14M0 -22V-6M-28 -6L-32 14', null, 3, '#9cc7de'); });
        B(c, 'M-20 36V18C-20 -2 20 -2 20 18V36z', '#e8f5fb', q => D(q, 'M10 0H30V40H10z', '#b9dbec', 0)); D(c, 'M-11 36V22C-11 9 11 9 11 22V36z', '#3c6a86', 4.5);
      },
      (c, v) => { // snowy rocks with ice
        ground(c, 44, 35); c.save(); if (v > 0.5) c.scale(-1, 1);
        D(c, 'M14 30L20 -30L28 -38L36 -28L40 30z', '#a9e2f5', 5); D(c, 'M28 -36L27 28', null, 3.5, '#ffffff'); D(c, 'M32 -20L36 28', null, 4, '#6fbfdf');
        B(c, 'M-42 34C-46 8 -34 -20 -14 -22C8 -26 20 0 24 34z', '#93a9b8', q => D(q, 'M-4 -28C10 -4 6 20 -2 40H40V-28z', '#738c9e', 0));
        D(c, 'M-36 -1C-32 -14 -24 -22 -14 -22C-2 -25 8 -14 13 -2C6 4 4 -6 -4 -2C-10 6 -14 -4 -20 2C-26 8 -30 -4 -36 -1z', '#ffffff', 4.5);
        c.restore();
      },
    ],
    roof: [
      (c, v) => { // chimney
        ground(c, 34, 37);
        c.globalAlpha = 0.85; E(c, 13, -44, 8, 7, '#ffeedd', 0); E(c, 4, -36, 6, 5, '#ffeedd', 0); c.globalAlpha = 1;
        B(c, 'M-25 -16H25V37H-25z', '#e8a07c', q => { D(q, 'M10 -20H30V40H10z', '#c4775a', 0); D(q, 'M-26 0H26M-26 14H26M-26 27H26M-8 -14V0M12 0V14M-12 0V14M0 14V27M-14 27V38M14 27V38', null, 3, '#a85a44'); });
        D(c, 'M-31 -27H31V-14H-31z', '#ffe3c0', 5); D(c, 'M-15 -36H15V-27H-15z', '#8a4a3c', 5);
      },
      (c, v) => { // plant pots
        ground(c, 44, 37); const f = v > 0.5 ? '#4fb3ae' : '#ffc94d';
        B(c, 'M-22 16C-36 8 -34 -26 -21 -30C-8 -26 -6 8 -20 16z', '#6cbd4f', q => D(q, 'M-18 -32C-12 -8 -14 6 -24 20H4V-32z', '#4f9e3c', 0)); D(c, 'M-26 -14V-8M-17 -20V-14M-22 0V6', null, 3, '#fffaf0'); flower(c, -21, -31, 9, '#ff9db0');
        E(c, 9, -1, 10, 6, '#6cbd4f', 4, 0.6); E(c, 33, -2, 10, 6, '#6cbd4f', 4, -0.6); D(c, 'M20 14V-8', null, 5, '#4f9e3c'); flower(c, 21, -14, 14, '#ffffff');
        pot(c, -21, 22, 0.78, '#fff1d8'); pot(c, 21, 20, 0.88, f);
      },
      (c, v) => { // clothes line
        ground(c, 44, 37);
        L(c, [[-41, 37], [-41, -28]], 8); L(c, [[41, 37], [41, -28]], 8); L(c, [[-41, 36], [-41, -27]], 3, '#e8b27c'); L(c, [[41, 36], [41, -27]], 3, '#e8b27c');
        D(c, 'M-41 -24C-20 -16 20 -16 41 -24', null, 3.5);
        const f = v > 0.5 ? '#4fb3ae' : '#ff8a76';
        B(c, 'M-29 -18L-18 -16L-8 -18L-1 -8L-8 -3V22H-28V-3L-35 -8z', f, q => D(q, 'M-14 -20V26H4V-20z', mix(f, '#7a2a2a', 0.22), 0), 4.5); heart(c, -18, 5, 0.65, '#fffaf0');
        B(c, 'M9 -17H21V12C32 13 33 25 24 25H14C9 25 8 20 9 14z', '#fffaf0', q => { D(q, 'M8 -10H24V-3H8z', '#ffc94d', 0); D(q, 'M24 12H36V28H24z', '#ffc94d', 0); }, 4.5);
      },
      (c, v) => { // satellite dish
        ground(c, 32, 37); c.save(); if (v > 0.5) c.scale(-1, 1);
        D(c, 'M-4 6L-16 37H18L6 6z', '#a89c94', 5); D(c, 'M6 6L18 37H8z', '#857a73', 0); D(c, 'M-4 6L-16 37H18L6 6z', null, 5);
        c.rotate(-0.5); B(c, 'M-38 -10a38 26 0 1 0 76 0a38 26 0 1 0 -76 0z', '#fffaf0', q => { E(q, 6, -3, 38, 26, '#dccfc2', 0); E(q, -4, -14, 30, 19, '#fffaf0', 0); });
        L(c, [[-18, 2], [0, -34], [18, 2]], 4); E(c, 0, -36, 6, 6, '#ff5d48', 4.5); c.restore();
      },
    ],
  };

  const TUFTS = {}; // small ground decorations of the later worlds, filled by scenery.js

  /* ---------- boards ---------- */
  // corner points to a smooth polyline sampled every .05 cells, in cell units
  const routes = new Map();
  function route(pts, key) {
    if (routes.has(key)) return routes.get(key);
    const p = pts.map(q => [q[0] + 0.5, q[1] + 0.5]), raw = [p[0]], R = 0.4;
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const s = [b[0] - ((b[0] - a[0]) / la) * R, b[1] - ((b[1] - a[1]) / la) * R], e = [b[0] + ((c[0] - b[0]) / lc) * R, b[1] + ((c[1] - b[1]) / lc) * R];
      for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; raw.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); }
    }
    raw.push(p[p.length - 1]);
    const out = []; let next = 0, d = 0;
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!l) continue;
      const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      while (next <= d + l) { const t = (next - d) / l; out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: an, d: next }); next += 0.05; }
      d += l;
    }
    const last = p[p.length - 1]; out.push({ x: last[0], y: last[1], a: out[out.length - 1].a, d });
    routes.set(key, out);
    return out;
  }
  function pathCells(level) {
    const set = new Set();
    TP.LEVELS[level].paths.forEach(p => { for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [X, Y] = p[i]; set.add(x + ',' + y); while (x !== X || y !== Y) { x += Math.sign(X - x); y += Math.sign(Y - y); set.add(x + ',' + y); } } });
    return set;
  }
  // cells that a road passes straight over another one. Routes that share a road do not count
  function crossings(level) {
    const seen = new Map(), out = [];
    for (const p of TP.LEVELS[level].paths) for (let i = 1; i < p.length; i++) {
      const [x, y] = p[i - 1], [X, Y] = p[i], dx = Math.sign(X - x), dy = Math.sign(Y - y), n = Math.abs(X - x) + Math.abs(Y - y);
      for (let k = 1; k < n; k++) { const q = x + dx * k + ',' + (y + dy * k), v = dx ? 1 : 2, was = seen.get(q) || 0; if (was && !(was & v)) out.push({ x: x + dx * k, y: y + dy * k, flat: !!dx }); seen.set(q, was | v); }
    }
    return out;
  }
  function trace(c, r) { c.beginPath(); r.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); }
  const inUnits = (c, x, y, k, fn) => { c.save(); c.translate(x, y); c.scale(k / 100, k / 100); fn(c); c.restore(); };

  function tile(c, id, x, y, W, rnd) { // quiet ground texture inside one cell
    const q = () => x + 0.14 + rnd() * 0.72, z = () => y + 0.16 + rnd() * 0.7, dark = mix(W.g2, W.tex ? W.deco : id === 'roof' ? '#5e2028' : id === 'snow' ? '#7fb2d2' : W.deco, 0.3), lite = mix(W.g1, '#ffffff', id === 'roof' ? 0.16 : 0.45);
    if (id === 'plain') { if (rnd() > 0.6) { c.fillStyle = rnd() > 0.5 ? dark : lite; c.beginPath(); c.arc(q(), z(), 0.03, 0, TAU); c.fill(); } return; }
    if (id === 'roof') { // clay shingles
      c.strokeStyle = dark; c.lineWidth = 0.035; c.beginPath();
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = x + i * 0.5, b = y + j * 0.5; c.moveTo(a + 0.04, b + 0.24); c.quadraticCurveTo(a + 0.05, b + 0.44, a + 0.25, b + 0.44); c.quadraticCurveTo(a + 0.45, b + 0.44, a + 0.46, b + 0.24); }
      c.stroke(); c.strokeStyle = lite; c.lineWidth = 0.03; c.beginPath();
      if (rnd() > 0.5) { const a = x + (rnd() > 0.5 ? 0.5 : 0), b = y + (rnd() > 0.5 ? 0.5 : 0); c.moveTo(a + 0.12, b + 0.12); c.lineTo(a + 0.24, b + 0.12); }
      c.stroke(); return;
    }
    for (let i = 0; i < 3; i++) {
      const a = q(), b = z();
      if (id === 'yard') { c.strokeStyle = i ? dark : lite; c.lineWidth = 0.03; c.beginPath(); c.moveTo(a - 0.05, b - 0.07); c.lineTo(a, b); c.lineTo(a + 0.05, b - 0.08); c.stroke(); }
      else if (id === 'beach') { if (i) { c.fillStyle = mix(W.g2, W.tex ? W.deco : '#a86d42', 0.3); c.beginPath(); c.arc(a, b, 0.017, 0, TAU); c.fill(); } else if (rnd() > 0.5) { c.strokeStyle = mix(W.g2, W.tex ? W.deco : '#d9a552', 0.4); c.lineWidth = 0.03; c.beginPath(); c.moveTo(a - 0.14, b); c.quadraticCurveTo(a - 0.07, b - 0.06, a, b); c.quadraticCurveTo(a + 0.07, b + 0.06, a + 0.14, b); c.stroke(); } }
      else { c.fillStyle = i ? '#ffffff' : dark; c.beginPath(); c.ellipse(a, b, i ? 0.03 : 0.07, i ? 0.03 : 0.02, 0, 0, TAU); c.fill(); }
    }
  }
  function tuft(c, id, x, y, rnd) { // small decoration that never blocks
    const v = rnd();
    inUnits(c, x, y, 1, q => {
      if (TUFTS[id]) return TUFTS[id](q, v);
      if (id === 'yard') {
        if (v < 0.5) { D(q, 'M-9 6C-10 0 -13 -5 -15 -7M-2 6C-2 -3 -1 -8 0 -12M5 6C6 0 9 -4 13 -6', null, 5, '#5fae4c'); } else { D(q, 'M0 10V0', null, 4, '#5fae4c'); flower(q, 0, -3, 9, v < 0.75 ? '#ffffff' : '#ff9db0'); }
      } else if (id === 'beach') {
        if (v < 0.4) { star(q, 0, 0, 12, '#ff9d8a', 3, v * 4, 0.55); } else if (v < 0.75) { E(q, 0, 2, 9, 6, '#ffffff', 3, 0.3); D(q, 'M-4 0L-6 5M1 -2V6M5 0L7 4', null, 2, '#e0b8a0'); } else D(q, 'M-8 6C-8 -2 -14 -6 -16 -6M0 6V-12M7 6C8 0 12 -4 15 -5', null, 4.5, '#38b48b');
      } else if (id === 'snow') {
        if (v < 0.5) { E(q, 0, 2, 14, 8, '#ffffff', 0); E(q, 3, 5, 11, 4, '#cfe5f1', 0); } else { q.strokeStyle = '#8fbdd8'; q.lineWidth = 3; q.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 1.047; q.moveTo(cos(a) * 10, sin(a) * 10); q.lineTo(-cos(a) * 10, -sin(a) * 10); } q.stroke(); }
      } else if (v < 0.6) { star(q, 0, 0, 11, '#ffd45e', 0, 0, 0.35, 4); } else { E(q, -4, 1, 8, 5, '#6cbd4f', 3, 0.5); E(q, 6, 0, 8, 5, '#5fae4c', 3, -0.5); }
    });
  }

  function paintGround(ctx, level, simple) {
    const L0 = TP.LEVELS[level], W = TP.WORLDS[L0.w], id = W.tex || W.id, look = W.road || { yard: 'gravel', beach: 'planks', snow: 'dash', roof: 'slabs' }[id], rnd = TP.rng(level * 977 + 13), w = TP.W, h = TP.H;
    const g2 = mix(W.g2, W.tex ? W.deco : W.id === 'roof' ? '#6b2430' : id === 'snow' ? '#8fbfdc' : id === 'beach' ? '#e0a04e' : W.deco, simple ? 0.16 : 0.1);
    ctx.fillStyle = W.g1; ctx.fillRect(0, 0, w, h); // open ground with big soft patches, no tiles
    const soil = TP.rng(level * 31 + 5); ctx.fillStyle = g2;
    for (let i = 0; i < 13; i++) {
      const x = soil() * w, y = (i + soil()) * h / 13, R = .9 + soil() * 1.3, n = 9, a0 = soil() * TAU, rr = Array.from({ length: n }, () => R * (.72 + soil() * .45));
      ctx.beginPath(); for (let k = 0; k <= n; k++) { const a = a0 + k / n * TAU, q = rr[k % n]; if (!k) ctx.moveTo(x + cos(a) * q * 1.25, y + sin(a) * q * .8); else { const pa = a0 + (k - .5) / n * TAU, pm = (rr[k - 1] + q) / 2 * 1.14; ctx.quadraticCurveTo(x + cos(pa) * pm * 1.25, y + sin(pa) * pm * .8, x + cos(a) * q * 1.25, y + sin(a) * q * .8); } }
      ctx.fill();
    }
    if (!simple) for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) tile(ctx, id, c, r, W, rnd);
    const rs = L0.paths.map((p, i) => route(p, level + '.' + i)), end = rs[0][rs[0].length - 1], ends = rs.map(r => r[r.length - 1]).filter((e, i, a) => a.findIndex(o => o.x === e.x && o.y === e.y) === i);
    const all = (width, color, dy = 0) => {
      ctx.save(); ctx.translate(0, dy); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width;
      rs.forEach(r => { trace(ctx, r); ctx.stroke(); }); ctx.restore();
    };
    const outline = mix(W.edge, OUT, 0.35), lite = mix(W.path, '#ffffff', 0.35), dim = mix(W.path, W.edge, 0.4);
    all(1.0, 'rgba(74,43,41,.16)', 0.07);
    if (simple) { all(1.0, outline); all(0.8, W.path); return { W, rs, end, ends }; }
    all(0.97, outline, 0.02); all(0.91, W.edge);
    if (W.id === 'snow') all(0.93, '#ffffff', -0.035);
    all(0.77, dim); all(0.75, W.path, 0.025);
    // details along the route; the second route skips anything the first already covered
    const used = [], free = (x, y, d) => !used.some(u => Math.hypot(u[0] - x, u[1] - y) < d);
    const planks = look === 'planks', slabs = look === 'slabs';
    rs.forEach(r => {
      const mine = [];
      if (planks || slabs) {
        const step = planks ? 0.25 : 0.5;
        for (let d = 0.1, n = 0; d < r[r.length - 1].d - 0.42; d += step, n++) {
          const p = r[Math.round(d / 0.05)]; if (!free(p.x, p.y, step * 0.8)) continue; mine.push([p.x, p.y]);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
          if (planks) {
            if (rnd() > 0.55) { ctx.fillStyle = mix(W.path, rnd() > 0.5 ? '#ffffff' : W.edge, 0.16); ctx.fillRect(-0.005, -0.375, step - 0.03, 0.75); }
            ctx.strokeStyle = mix(W.path, W.edge, 0.75); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, -0.37); ctx.lineTo(0, 0.37); ctx.stroke();
            ctx.fillStyle = W.edge; ctx.beginPath(); ctx.arc(0.11, -0.28, 0.022, 0, TAU); ctx.arc(0.11, 0.28, 0.022, 0, TAU); ctx.fill();
          } else {
            ctx.strokeStyle = mix(W.path, W.edge, 0.4); ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0, -0.37); ctx.lineTo(0, 0.37); const m = n % 2 ? 0.1 : -0.1; ctx.moveTo(0, m); ctx.lineTo(0.5, m); ctx.stroke();
          }
          ctx.restore();
        }
      } else {
        for (let d = 0.15; d < r[r.length - 1].d - 0.6; d += 0.16) {
          const p = r[Math.round(d / 0.05)], side = (rnd() - 0.5) * 0.62; if (!free(p.x, p.y, 0.3)) continue; mine.push([p.x, p.y]);
          const x = p.x - sin(p.a) * side, y = p.y + cos(p.a) * side;
          if (look === 'gravel') { const big = rnd() > 0.72; ctx.fillStyle = big ? dim : rnd() > 0.5 ? lite : dim; ctx.beginPath(); ctx.ellipse(x, y, big ? 0.06 : 0.028, big ? 0.042 : 0.022, rnd(), 0, TAU); ctx.fill(); if (big) { ctx.fillStyle = lite; ctx.beginPath(); ctx.ellipse(x - 0.012, y - 0.014, 0.035, 0.02, 0, 0, TAU); ctx.fill(); } }
          else if (rnd() > 0.55) { ctx.strokeStyle = lite; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x - 0.07, y + 0.03); ctx.lineTo(x + 0.07, y - 0.03); ctx.stroke(); }
        }
      }
      // paw prints (footprints in the snow) walking towards the bowl
      const fp = W.id === 'snow' ? mix(W.path, '#3f7196', 0.38) : mix(W.path, W.edge, look === 'gravel' ? 0.62 : 0.8);
      for (let d = 1.1, n = 0; d < r[r.length - 1].d - 0.8; n++, d += n % 4 === 0 ? 1.7 : 0.34) {
        const p = r[Math.round(d / 0.05)], side = n % 2 ? 0.13 : -0.13; if (!free(p.x, p.y, 0.3)) continue;
        paw(ctx, p.x - sin(p.a) * side, p.y + cos(p.a) * side, 0.088, p.a, fp);
      }
      used.push(...mine);
    });
    // a little wooden bridge where one road runs over another
    for (const q of crossings(level)) {
      ctx.save(); ctx.translate(q.x + 0.5, q.y + 0.5); if (!q.flat) ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(74,43,41,.25)'; ctx.fillRect(-0.62, -0.42, 1.24, 0.92);
      ctx.fillStyle = '#d9a066'; ctx.fillRect(-0.62, -0.4, 1.24, 0.8);
      ctx.strokeStyle = '#a8693c'; ctx.lineWidth = 0.035; ctx.beginPath(); for (let x = -0.45; x < 0.6; x += 0.18) { ctx.moveTo(x, -0.38); ctx.lineTo(x, 0.38); } ctx.stroke();
      for (const y of [-0.42, 0.42]) { ctx.strokeStyle = OUT; ctx.lineWidth = 0.15; ctx.beginPath(); ctx.moveTo(-0.6, y); ctx.lineTo(0.6, y); ctx.stroke(); ctx.strokeStyle = '#c98d56'; ctx.lineWidth = 0.075; ctx.stroke(); }
      ctx.restore();
    }
    return { W, rs, end, ends, rnd };
  }
  function drawProp(ctx, id, p, k = 1) {
    const list = PROPS[id], n = Math.min(0.9999, Math.max(0, p.v || 0)) * list.length, i = Math.floor(n);
    inUnits(ctx, p.c + 0.5, p.r + 0.5, k * 1.08, c => list[i](c, n - i));
  }
  function entrySign(ctx, pts, cells, taken) {
    const a = pts[0], b = pts[1], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]);
    // first cell on the board, then whichever side of it is open ground
    const cx = a[0] + dx, cy = a[1] + dy;
    let k = dx ? -1 : 1;
    const open = q => { const x = cx + (dy ? q : 0), y = cy + (dx ? q : 0); return x >= 0 && y >= 0 && x < TP.W && y < TP.H && !cells.has(x + ',' + y); };
    const clear = q => open(q) && !taken.has((cx + (dy ? q : 0)) + ',' + (cy + (dx ? q : 0)));
    if (!clear(k) && (clear(-k) || (!open(k) && open(-k)))) k = -k;
    const x = cx + 0.5 - dx * 0.2 + (dy ? k * 0.68 : 0), y = cy + 0.5 - dy * 0.14 + (dx ? k * 0.72 : 0);
    // painted chevrons on the path
    ctx.save(); ctx.translate(cx + 0.5 - dx * 0.2, cy + 0.5 - dy * 0.2); ctx.rotate(Math.atan2(dy, dx)); round(ctx); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 0.1; ctx.beginPath();
    for (const q of [-0.1, 0.12]) { ctx.moveTo(q - 0.06, -0.16); ctx.lineTo(q + 0.08, 0); ctx.lineTo(q - 0.06, 0.16); } ctx.strokeStyle = 'rgba(74,43,41,.55)'; ctx.lineWidth = 0.15; ctx.stroke(); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 0.08; ctx.stroke(); ctx.restore();
    inUnits(ctx, x, y, 0.62, c => {
      ground(c, 22, 38);
      D(c, 'M-5 0H5V38H-5z', '#b4794a', 5);
      B(c, box(-34, -32, 68, 42, 9), '#fff1d8', q => D(q, 'M-40 0H40V20H-40z', '#f3d9ae', 0), 6);
      c.save(); c.translate(0, -11); c.rotate(Math.atan2(dy, dx)); D(c, 'M-15 -6H1V-14L18 0L1 14V6H-15z', '#ff5d48', 5); c.restore();
    });
  }
  TP.paintBoard = function (ctx, level, s, o) {
    const props = ((o && o.props) || []).slice().sort((a, b) => a.r - b.r), w = TP.W, h = TP.H;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w * s, h * s); ctx.clip(); ctx.scale(s, s); round(ctx);
    const g = paintGround(ctx, level, false), cells = pathCells(level), taken = new Set(((o && o.spots) || props).map(p => p.c + ',' + p.r)); // cleared spots still count, so the grass around them never changes
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const v = g.rnd(), a = g.rnd(), b = g.rnd(), key = c + ',' + r;
      if (v < 0.2 && !cells.has(key) && !taken.has(key)) tuft(ctx, g.W.id, c + 0.22 + a * 0.56, r + (b > 0.5 ? 0.8 : 0.24), g.rnd);
    }
    TP.LEVELS[level].paths.filter((p, i, a) => a.findIndex(o => o[0] + '' === p[0] + '') === i).forEach(p => entrySign(ctx, p, cells, taken));
    props.forEach(p => drawProp(ctx, g.W.id, p));
    // warm light from the top left
    const lg = ctx.createLinearGradient(0, 0, w, h), roof = g.W.id === 'roof';
    lg.addColorStop(0, roof ? 'rgba(255,236,190,.2)' : 'rgba(255,255,255,.16)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, roof ? 'rgba(40,40,80,.2)' : 'rgba(74,43,41,.07)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  };

  const thumbs = new Map();
  TP.levelThumb = function (level, px) {
    const key = level + '|' + px;
    if (thumbs.has(key)) return thumbs.get(key);
    const h = Math.round((px * TP.H) / TP.W), cv = canvas(px * 2, h * 2), c = cv.getContext('2d'), s = (px * 2) / TP.W;
    c.save(); c.scale(s, s); round(c);
    const g = paintGround(c, level, true), cells = pathCells(level), rnd = TP.rng(level * 31 + 7), done = [];
    for (let i = 0; i < 400 && done.length < 5; i++) {
      const p = { c: Math.floor(rnd() * TP.W), r: 1 + Math.floor(rnd() * (TP.H - 1)), v: (done.length % 4) / 4 + 0.2 * rnd() };
      let ok = !cells.has(p.c + ',' + p.r) && done.every(q => Math.hypot(q.c - p.c, q.r - p.r) > 2.4) && g.ends.every(e => Math.hypot(p.c + 0.5 - e.x, p.r + 0.5 - e.y) > 1.8);
      if (ok) done.push(p);
    }
    done.sort((a, b) => a.r - b.r).forEach(p => drawProp(c, g.W.id, p, 1.3));
    c.restore();
    g.ends.forEach(e => TP.drawBowl(c, Math.max(1, Math.min(TP.W - 1, e.x)) * s, Math.max(1, Math.min(TP.H - 0.95, e.y)) * s, s * 1.9, 0));
    cv.style.width = px + 'px'; cv.style.height = h + 'px';
    thumbs.set(key, cv);
    return cv;
  };

  /* ---------- home scene ---------- */
  function paintCloud(c) {
    const d = 'M-58 20C-78 18 -76 -6 -56 -6C-54 -26 -28 -30 -18 -18C-8 -38 28 -36 32 -12C50 -18 66 -4 58 8C66 16 58 21 50 20z';
    B(c, d, '#fff8ee', q => D(q, 'M-80 10C-40 18 30 14 62 -4V30H-80z', '#ffe4cf', 0), 0);
  }
  function paintHouse(c) { // about 160 wide, 170 tall, floor at y = 0
    c.fillStyle = 'rgba(74,43,41,.16)'; c.beginPath(); c.ellipse(6, 0, 92, 11, 0, 0, TAU); c.fill();
    D(c, 'M34 -128H54V-88H34z', '#f0a988', 5); D(c, 'M29 -136H59V-124H29z', '#fff1d8', 5);
    B(c, 'M-62 -82L0 -134L62 -82V0H-62z', '#fff1d8', q => { D(q, 'M30 -130V6H70V-100z', '#f3d3a6', 0); D(q, 'M-66 -12H66V4H-66z', '#f0a988', 0); });
    B(c, 'M0 -158L84 -86C90 -78 82 -68 74 -73L0 -132L-74 -73C-82 -68 -90 -78 -84 -86z', '#ff7e6b', q => { D(q, 'M0 -140L90 -66V-92L46 -122z', '#dd5644', 0); D(q, 'M-66 -92L-6 -143', null, 5, '#ffb8a9'); });
    // heart window
    E(c, 0, -90, 21, 21, '#fffaf0', 5); heart(c, 0, -89, 1.35, '#ffc94d', 4.5); D(c, 'M-7 -95C-6 -98 -4 -99 -2 -98', null, 3, '#fff3c4');
    // round pet door with a flap
    B(c, 'M-20 0V-32C-20 -58 20 -58 20 -32V0z', '#4fb3ae', q => D(q, 'M8 -60H26V4H8z', '#3a938f', 0)); D(c, 'M-11 0V-18C-11 -32 11 -32 11 -18V0z', '#6b3a33', 4.5);
    [-42, 42].forEach(x => { D(c, box(x - 12, -50, 24, 24, 5), '#ffe08a', 4.5); D(c, `M${x} -50V-26M${x - 12} -38H${x + 12}`, null, 3.5); D(c, `M${x - 15} -22H${x + 15}V-14H${x - 15}z`, '#b4794a', 4); flower(c, x - 8, -25, 6, '#ff9db0'); flower(c, x + 1, -27, 6, '#ffffff', '#ffc94d'); flower(c, x + 9, -25, 6, '#ff7e6b'); });
  }
  function paintTree(c, f = '#8fc65f') { // floor at 0, 100 tall
    D(c, 'M-6 -30H6V0H-6z', '#b4794a', 5);
    B(c, 'M0 -104C28 -104 34 -78 32 -58C32 -34 18 -24 0 -24S-32 -34 -32 -58C-34 -78 -28 -104 0 -104z', f, q => { D(q, 'M14 -108C24 -70 14 -40 -20 -30L0 -16H44V-108z', mix(f, '#2f7a3a', 0.35), 0); D(q, 'M-20 -70C-20 -82 -16 -90 -9 -93', null, 5, mix(f, '#ffffff', 0.45)); });
  }
  const at = (c, x, y, k, fn, ...a) => { c.save(); c.translate(x, y); c.scale(k, k); fn(c, ...a); c.restore(); };

  function homeLayout(w, h) {
    const U = Math.min(w / 375, h / 700, 1.9), wide = w / h > 1.1;
    const ps = 92 * U * (wide ? 1.12 : 1), gap = ps * 0.72, bowl = 116 * U * (wide ? 1.2 : 1);
    const side = Math.max(2, Math.min(5, Math.floor((w / 2 - bowl * 0.45 - ps * 0.18) / gap)));
    return { U, wide, ps, gap, bowl, side, ridge: h * 0.45, crest: h * 0.525, front: h * 0.7, back: h * 0.612 };
  }
  // far ridge where the foes march; mid hill where the pets stand
  const ridgeY = (H, w, h, x) => H.ridge + sin((x / w) * 2.6 + 0.35) * h * -0.022 + (x / w) * h * 0.03;
  const crestY = (H, w, h, x) => { const q = (x / w - 0.5) * 2; return H.crest + q * q * h * 0.05; };
  let home = null;
  function buildHome(w, h, k) {
    const H = homeLayout(w, h), U = H.U, make = fn => { const cv = canvas(w * k, h * k), c = cv.getContext('2d'); c.scale(cv.width / w, cv.height / h); round(c); fn(c); return cv; };
    const hill = (c, fn, fill) => { c.beginPath(); c.moveTo(-9, h + 9); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w * 1.04 - w * 0.02, fn((i / 40) * w * 1.04 - w * 0.02)); c.lineTo(w + 9, h + 9); c.closePath(); c.fillStyle = fill; c.fill(); };
    const sky = make(c => {
      const g = c.createLinearGradient(0, 0, 0, h * 0.5); g.addColorStop(0, '#ff9d8a'); g.addColorStop(0.45, '#ffbf9a'); g.addColorStop(1, '#ffe9ae');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const sx = w * (H.wide ? 0.6 : 0.62), sy = h * 0.42, r = 74 * U * (H.wide ? 1.3 : 1);
      [[2.7, 0.16], [2, 0.22], [1.45, 0.34]].forEach(q => { c.fillStyle = `rgba(255,246,205,${q[1]})`; c.beginPath(); c.arc(sx, sy, r * q[0], 0, TAU); c.fill(); });
      c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill();
    });
    const back = make(c => {
      hill(c, x => h * 0.4 + sin((x / w) * 5.2 + 0.6) * h * 0.022, '#f7d793');
      hill(c, x => h * 0.425 + sin((x / w) * 4.1 + 2.7) * h * 0.024, '#d6dc8b');
      const far = x => h * 0.425 + sin((x / w) * 4.1 + 2.7) * h * 0.024;
      [0.42, 0.48, 0.72, 0.9, 0.96].forEach((q, i) => at(c, q * w, far(q * w) + 4 * U, U * (0.24 + (i % 2) * 0.08), paintTree, '#b7cd72'));
      const rg = x => ridgeY(H, w, h, x);
      hill(c, rg, '#b4d970');
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3 * U; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, rg((i / 40) * w) + 2 * U); c.stroke();
      // the road the foes use: comes in from the right, sinks behind the pets' hill
      const road = (lw, colr) => { c.strokeStyle = colr; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 30; i++) { const p = roadAt(H, w, h, i / 30); c.lineTo(p.x, p.y); } c.stroke(); };
      road(27 * U, '#cda562'); road(21 * U, '#f6dfa8');
      const hx = w * (H.wide ? 0.17 : 0.2), hk = U * (H.wide ? 1.18 : 0.8);
      at(c, hx - 88 * hk, rg(hx) + 14 * U, hk * 0.95, paintTree, '#8fc65f');
      at(c, hx + 96 * hk, rg(hx) + 13 * U, hk * 0.68, paintTree, '#a0d06a');
      at(c, hx, rg(hx) + 20 * U, hk, paintHouse);
    });
    const front = make(c => {
      const cr = x => crestY(H, w, h, x);
      hill(c, x => cr(x) - 3.5 * U, '#7fb653'); hill(c, cr, '#a2d767');
      c.strokeStyle = '#c4ea8c'; c.lineWidth = 5 * U; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, cr((i / 40) * w) + 6 * U); c.stroke();
      // garden path from the bowl to the viewer
      const cx = w / 2, y0 = H.front - 6 * U, a = H.bowl * 0.62, b = Math.min(w * 0.42, 330 * U);
      const lane = (g, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(cx - a - g, y0); c.bezierCurveTo(cx - a - g, h * 0.8, cx - b * 0.8 - g, h * 0.86, cx - b - g, h + 9); c.lineTo(cx + b + g, h + 9); c.bezierCurveTo(cx + b * 0.8 + g, h * 0.86, cx + a + g, h * 0.8, cx + a + g, y0); c.ellipse(cx, y0, a + g, (a + g) * 0.26, 0, 0, -Math.PI, true); c.closePath(); c.fill(); };
      lane(5 * U, '#d8b26f'); lane(0, '#f8e2ae');
      c.fillStyle = 'rgba(162,215,103,1)';
      const rnd = TP.rng(5);
      for (let i = 0; i < 26; i++) { const y = h * (0.73 + rnd() * 0.26), x = cx + (rnd() - 0.5) * a * 1.7; c.fillStyle = rnd() > 0.5 ? '#ecca86' : '#fff1cd'; c.beginPath(); c.ellipse(x, y, (2 + rnd() * 3) * U, (1.5 + rnd() * 1.6) * U, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 7; i++) paw(c, cx + (i % 2 ? 13 : -13) * U, h * 0.975 - i * 26 * U, (7.5 - i * 0.45) * U, -Math.PI / 2, '#e2bb74');
      // soft grass marks and meadow flowers, denser towards the bottom corners
      for (let i = 0; i < 46 * Math.max(1, w / h); i++) {
        const y = h * (0.56 + rnd() * 0.42), x = rnd() * w, lane2 = a + (b - a) * Math.max(0, (y / h - 0.72) / 0.28);
        if (Math.abs(x - cx) < lane2 + 14 * U) continue;
        c.strokeStyle = rnd() > 0.5 ? '#86c04f' : '#c0e889'; c.lineWidth = 2.6 * U; const q = 5 * U; c.beginPath(); c.moveTo(x - q, y - q); c.lineTo(x, y); c.lineTo(x + q, y - q * 1.2); c.stroke();
      }
      for (let i = 0; i < 30; i++) {
        const lf = i % 2, m = Math.floor(rnd() * 4), x = lf ? rnd() * w * 0.26 : w - rnd() * w * 0.26, y = h * (0.895 + rnd() * 0.1);
        at(c, x, y, U * (0.9 + rnd() * 0.5), q => { D(q, 'M0 12V0', null, 3, '#6aa843'); flower(q, 0, 0, 8.5, ['#ffffff', '#ff9d8a', '#ffd45e', '#ff9db0'][m], m === 2 ? '#ff7e6b' : '#ffc94d'); });
      }
      at(c, w * 0.02, h * 0.99, U * 0.95, PROPS.yard[0], 0.2); at(c, w * 0.985, h * 0.995, U * 1.05, PROPS.yard[0], 0.8);
    });
    home = { w, h, k, H, sky, back, front };
  }
  function roadAt(H, w, h, u) { // u 0 = right edge, 1 = hidden behind the crest
    const x = w * (1.08 - u * 0.66);
    return { x, y: ridgeY(H, w, h, x) + h * (0.014 + 0.016 * u + 0.52 * Math.max(0, u - 0.55) ** 1.3) };
  }
  const LINE = {
    front: [['captain', 'biscuit', 'duke', 'storm', 'goldie'], ['luna', 'mochi', 'pepper', 'salem', 'mango']],
    back: [['pixel', 'nori', 'queen'], ['bark', 'latte', 'shadow']],
  };
  const MARCH = ['boss', 'duck', 'roomba', 'cucumber', 'umbrella', 'duck', 'vacuum', 'vet'];
  function pet(ctx, k, x, feet, s, face, t) {
    ctx.fillStyle = 'rgba(74,43,41,.18)'; ctx.beginPath(); ctx.ellipse(x, feet, s * 0.34, s * 0.075, 0, 0, TAU); ctx.fill();
    if (TP.drawPet) TP.drawPet(ctx, k, x, feet - s * 0.42, s, { t, face, atk: 0, lv: 1 });
  }
  TP.paintHome = function (ctx, w, h, t) {
    if (!(w > 0 && h > 0)) return;
    const k = Math.min(2, density(ctx));
    if (!home || home.w !== w || home.h !== h || home.k !== k) buildHome(w, h, k);
    const H = home.H, U = H.U; t = calm() ? 1.2 : t || 0;
    ctx.save(); round(ctx);
    ctx.drawImage(home.sky, 0, 0, w, h);
    [[0.12, 0.07, 88, 3.2], [0.72, 0.045, 70, 2.2], [0.88, 0.2, 104, 4], [0.36, 0.25, 62, 2.6], [0.02, 0.29, 76, 3]].forEach(q => {
      const s = q[2] * U, span = w + s * 2, x = ((q[0] * w + t * q[3] * U + s) % span) - s;
      ctx.save(); ctx.globalAlpha = 0.82; ctx.translate(x, q[1] * h); stamp(ctx, sprite(ctx, 'cloud', s, paintCloud), s); ctx.restore();
    });
    ctx.drawImage(home.back, 0, 0, w, h);
    // foes on the march
    const n = H.wide ? 8 : 5, fs = 47 * U * (H.wide ? 1.15 : 0.92), list = [];
    for (let i = 0; i < n; i++) { const u = (((t * (H.wide ? 0.014 : 0.017) + 0.9 - i / n) % 1) + 1) % 1; list.push([u, MARCH[i]]); }
    list.forEach(q => { const p = roadAt(H, w, h, q[0]), s = fs * (q[1] === 'boss' ? 1.5 : 1); TP.drawFoe(ctx, q[1], p.x, p.y - s * 0.36, s, { t: t + q[0] * 3, dir: Math.PI }); });
    // balloon drifting over the hills
    { const s = 50 * U; TP.drawFoe(ctx, 'balloon', w * (H.wide ? 0.9 : 0.88), h * 0.36, s, { t, dir: Math.PI, still: true }); }
    ctx.drawImage(home.front, 0, 0, w, h);
    // pets: back row first, then the bowl, then the front row
    const cx = w / 2, first = H.bowl * 0.45 + H.ps * 0.36;
    for (let i = Math.min(3, H.side) - 1; i >= 0; i--) for (const d of [0, 1]) {
      const x = first - H.gap * 0.5 + i * H.gap; pet(ctx, LINE.back[d][i], cx + (d ? x : -x), H.back + i * i * U * 1.5, H.ps * 0.88, d ? 1 : -1, t + i * 0.7 + d * 0.35);
    }
    TP.drawBowl(ctx, cx, H.front - H.bowl * 0.36, H.bowl, 0);
    for (let i = H.side - 1; i >= 0; i--) for (const d of [0, 1]) {
      const x = first + i * H.gap; pet(ctx, LINE.front[d][i], cx + (d ? x : -x), H.front + (i ? -i * U * 2 : 0), H.ps * (i ? 0.96 : 1.06), d ? 1 : -1, t + i * 0.55 + d * 0.3 + 2);
    }
    ctx.restore();
  };

  /* ---------- trail map ---------- */
  // One page of TP.MAPS, first level at the bottom. Returns stops, a sampled road and the world borders.
  TP.mapLayout = function (w, page = 0) {
    const M = TP.MAPS[page], list = TP.LEVELS.slice(M.from, M.to + 1), end = list.length - 1, home = page === 0;
    const wide = w >= 700, step = wide ? 168 : 146, gap = wide ? 84 : 74, top = home ? (wide ? 330 : 290) : 215, foot = wide ? 250 : 230;
    const amp = Math.min(w * 0.29, 310), cx = w / 2, turn = page % 2 ? -1 : 1, sway = [-0.35, 0.8, -0.55, 0.6, -0.8, 0.45, -0.75, 0.75, -0.3, 0.8, -0.65, 0.1].map((q, i) => (home ? q : turn * (q + 0.16 * sin(page * 2.3 + i * 1.7))));
    const h = top + foot + step * end + gap * (M.worlds.length - 1), stops = [];
    let y = h - foot;
    list.forEach((lv, i) => { if (i) y -= step + (lv.w !== list[i - 1].w ? gap : 0); stops.push({ x: cx + sway[i] * amp, y }); });
    const P = [{ x: cx + amp * 0.5, y: h + 150 }, { x: cx + amp * 0.35, y: h + 20 }, ...stops, ...(page === TP.MAPS.length - 1 ? [] : home ? [] : [{ x: cx, y: 60 }, { x: cx, y: -60 }]), { x: stops[end].x + 30, y: home ? stops[end].y - 40 : -140 }], road = [], at = [];
    for (let i = 1; i < P.length - 2; i++) {
      at[i - 2] = road.length;
      for (let j = 0; j < 24; j++) {
        const t = j / 24, a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2];
        const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
        road.push({ x: f('x'), y: f('y') });
      }
    }
    if (P.length - 4 <= end) at[end] = road.length;
    road.push({ ...P[P.length - 2] });
    // borders[i] is the line between world i and world i + 1
    const borders = list.map((q, i) => i).filter(i => i < end && list[i].w !== list[i + 1].w).map(i => (stops[i].y + stops[i + 1].y) / 2 - 8);
    return { page, worlds: M.worlds, w, h, wide, stops, road, at, borders };
  };
  TP.paintMap = function (c, L, done) { // done = road index already travelled
    const { w, h, road, borders, stops } = L, rnd = TP.rng(77 + L.page), Y = [h + 20, ...borders, -20], N = L.worlds.length;
    const each = fn => L.worlds.forEach((q, b) => fn(TP.WORLDS[q], q, b)); // world, its number, its band on this page
    const wave = (i, x) => (i === 0 || i === N ? Y[i] : Y[i] + sin(x / 74 + i * 2) * 13 + sin(x / 31 + i) * 4);
    const region = i => { c.beginPath(); for (let x = -10; x <= w + 20; x += 10) c.lineTo(x, wave(i, x)); for (let x = w + 20; x >= -10; x -= 10) c.lineTo(x, wave(i + 1, x)); c.closePath(); };
    const band = (i, fn) => { c.save(); region(i); c.clip(); fn(Y[i + 1] - 24, Y[i] + 24); c.restore(); };
    const line = (width, color, dy = 0) => { c.beginPath(); road.forEach(q => c.lineTo(q.x, q.y + dy)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); };
    const roadGap = (x, y) => { let m = 1e9; for (let i = 0; i < road.length; i += 2) m = Math.min(m, Math.hypot(road[i].x - x, road[i].y - y)); return m; };
    const seaX = y => w * (L.wide ? 0.8 : 0.86) + sin(y / 46) * 12 + sin(y / 19) * 4;
    const night = '#2f6278', RW = L.wide ? 46 : 40;
    c.save(); round(c);

    each((W, i, b) => band(b, (y0, y1) => {
      c.fillStyle = i === 3 ? night : W.g1; c.fillRect(0, y0, w, y1 - y0);
      // broad soft hills
      const tone = i === 3 ? '#295669' : W.g2;
      for (let y = y0 + 60, k = 0; y < y1 + 90; y += 118, k++) { c.fillStyle = tone; c.beginPath(); c.ellipse(k % 2 ? w * 0.16 : w * 0.86, y + 40, w * 0.5, 62, k % 2 ? -0.06 : 0.06, 0, TAU); c.fill(); }
      if (i === 1) { // the sea on the right
        for (const [d, f] of [[-15, '#fff6dc'], [-5, '#a5e6e2'], [10, W.sky]]) { c.fillStyle = f; c.beginPath(); c.moveTo(w + 9, y0); for (let y = y0; y <= y1; y += 8) c.lineTo(seaX(y) + d, y); c.lineTo(w + 9, y1); c.closePath(); c.fill(); }
        for (let n = 0; n < (L.wide ? 26 : 9); n++) { const y = y0 + rnd() * (y1 - y0), x = seaX(y) + 28 + rnd() * (w - seaX(y)); D(c, `M${x} ${y}q6 -6 12 0t12 0`, null, 3, '#c4f1ee'); }
      }
      if (i === 3) { // night sky, moon and far skyline at the very top
        c.fillStyle = '#23495c'; c.fillRect(0, y0, w, 235);
        for (let n = 0; n < w / 16; n++) star(c, rnd() * w, 70 + rnd() * 130, 2 + rnd() * 3.5, '#ffe9a8', 0, rnd(), 0.4, 4);
        const mx = w * (L.wide ? 0.72 : 0.8), my = 136; E(c, mx, my, 45, 45, '#2f6278', 0); E(c, mx, my, 34, 34, '#ffe9a8', 0); E(c, mx - 10, my - 8, 6, 5, '#f3cf7c', 0); E(c, mx + 9, my + 9, 9, 7, '#f3cf7c', 0); E(c, mx + 12, my - 13, 4, 3.5, '#f3cf7c', 0);
        for (let x = -20, k = 0; x < w + 40; k++) { const bw = 40 + rnd() * 34, bh = 26 + rnd() * 44, by = 236 - bh; D(c, `M${x} 240V${by}L${x + bw / 2} ${by - 20}L${x + bw} ${by}V240z`, '#1f4052', 0); if (k % 2) D(c, `M${x + bw / 2 - 5} ${by + 9}h10v11h-10z`, '#ffd45e', 0); x += bw - 2; }
      }
    }));
    // border lips: a pale edge where one world meets the next
    borders.map((q, i) => i + 1).forEach(i => { c.beginPath(); for (let x = -10; x <= w + 10; x += 10) c.lineTo(x, wave(i, x)); c.strokeStyle = ['', '#fff6dc', '#ffffff', '#ffffff'][i]; c.lineWidth = i === 1 ? 9 : 14; c.stroke(); });

    // the road, in each world's own material
    each((W, i, b) => band(b, () => {
      line(RW + 12, i === 3 ? '#1d3f50' : mix(W.g2, W.edge, 0.4), 5); line(RW + 6, W.edge); line(RW - 2, W.path);
      if (i === 1) for (let n = 0; n < road.length - 1; n += 2) { const a = road[n], b = road[n + 1], t = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, q = RW / 2 - 2; L_(a.x - cos(t) * q, a.y - sin(t) * q, a.x + cos(t) * q, a.y + sin(t) * q, W.edge, 2); }
    }));
    function L_(x1, y1, x2, y2, s, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = s; c.lineWidth = lw; c.stroke(); }
    // paw prints: bright where the patrol has been, faint ahead
    let run = 0, side = 1;
    for (let n = 1; n < road.length; n++) {
      const a = road[n - 1], b = road[n]; run += Math.hypot(b.x - a.x, b.y - a.y);
      if (run < 25) continue; run = 0; side = -side;
      const t = Math.atan2(b.y - a.y, b.x - a.x); c.globalAlpha = n <= done ? 1 : 0.28;
      paw(c, b.x - sin(t) * side * 7, b.y + cos(t) * side * 7, 5.2, t + Math.PI / 2, n <= done ? '#ec4a36' : OUT); c.globalAlpha = 1;
    }

    // scenery, kept clear of the road, stops and world signs
    const put = [], signs = L.signs || [];
    const free = (x, y, r) => roadGap(x, y) > r + 26 && stops.every(q => Math.abs(q.x - x) > r + 62 || y < q.y - r - 48 || y > q.y + r + 76) && signs.every(q => Math.abs(q.x - x) > r + 100 || Math.abs(q.y - y) > r + 24) && put.every(q => Math.hypot(q.x - x, q.y - y) > (r + q.r) * 0.92);
    const badge = (x, y, r) => stops.some(q => { const g = q.x + (q.x > w / 2 ? -92 : 92); return Math.abs(g - x) < r + 42 && Math.abs(q.y - 5 - y) < r + 26; });
    const add = (x, y, r, fn) => put.push({ x, y, r, fn });
    const hx = w * (L.wide ? 0.2 : 0.2), hy = h - 62;
    if (L.page === 0) add(hx, hy - 40, 66, () => at(c, hx, hy, L.wide ? 0.95 : 0.72, paintHouse));
    each((W, i, b) => {
      const y0 = Math.max(Y[b + 1] + 34, i === 3 ? 292 : 0), y1 = Math.min(Y[b] - 40, h - 30), tries = Math.round((w * (y1 - y0)) / (L.wide ? 4200 : 900));
      for (let n = 0; n < tries; n++) {
        const r = 26 + rnd() * (L.wide ? 18 : 11), x = rnd() * w, y = y0 + rnd() * (y1 - y0), v = rnd(), pick = rnd();
        if (!free(x, y, r) || badge(x, y, r)) continue;
        if (i === 1 && x + r > seaX(y) - 16) { if (x - r < seaX(y) + 14 || pick > 0.25) continue; add(x, y, r + 18, () => at(c, x, y, r / 40, boat, v)); continue; }
        if (i === 0 && pick < 0.55) add(x, y, r, () => at(c, x, y + r, r / 46, paintTree, v > 0.5 ? '#8fc65f' : '#6cbd4f'));
        else if (i === 3 && pick < 0.6) add(x, y, r + 6, () => at(c, x, y + r, r / 74, townhouse, v));
        else if (i === 2 && pick < 0.55) add(x, y, r, () => inUnits(c, x, y, r * 2.3, q => PROPS.snow[0](q, v)));
        else add(x, y, r, () => drawAt(W.id, x, y, r * 2.1, v));
      }
    });
    function drawAt(id, x, y, k, v) { const list = PROPS[id], n = Math.min(0.9999, v) * list.length, i = Math.floor(n); inUnits(c, x, y, k, q => list[i](q, n - i)); }
    // small flowers, shells and sparkles
    for (let n = 0; n < (w * h) / 5200; n++) {
      const x = rnd() * w, y = (L.page ? 20 : 300) + rnd() * (h - (L.page ? 30 : 310)), i = L.page ? L.worlds[0] : y > Y[1] ? 0 : y > Y[2] ? 1 : y > Y[3] ? 2 : 3, v = rnd();
      if (roadGap(x, y) < 32 || (i === 1 && x > seaX(y) - 24)) continue;
      if (i > 3) { inUnits(c, x, y, 62, q => TUFTS[TP.WORLDS[i].id](q, v)); continue; }
      if (i === 0) flower(c, x, y, 5, v > 0.5 ? '#ffffff' : '#ffb3c0'); else if (i === 1) star(c, x, y, 5, v > 0.5 ? '#ff9d8a' : '#fff6dc', 0, v, 0.5); else if (i === 2) E(c, x, y, 7, 2.6, '#ffffff', 0); else star(c, x, y, 4.5, '#ffd45e', 0, v, 0.4, 4);
    }
    put.sort((a, b) => a.y + a.r - b.y - b.r).forEach(q => q.fn());
    c.restore();
  };
  function boat(c, v) {
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(0, 30, 46, 9, 0, 0, TAU); c.fill();
    L(c, [[0, 14], [0, -44]], 5);
    D(c, 'M5 -42C26 -30 34 -12 34 6H5z', v > 0.5 ? '#ff7e6b' : '#ffd45e', 5); D(c, 'M-5 -32C-18 -20 -24 -8 -25 6H-5z', '#fffaf0', 5);
    B(c, 'M-40 12H42C38 30 28 34 20 34H-20C-30 34 -38 26 -40 12z', '#fff1d8', q => D(q, 'M-44 24H46V40H-44z', '#e8a07c', 0));
  }
  function townhouse(c, v) { // floor at 0, about 150 tall
    const f = ['#c9654f', '#4fb3ae', '#e8a07c'][Math.floor(v * 2.99)];
    c.fillStyle = 'rgba(20,45,58,.45)'; c.beginPath(); c.ellipse(4, 2, 62, 10, 0, 0, TAU); c.fill();
    D(c, 'M22 -140H38V-104H22z', '#e8a07c', 5);
    B(c, 'M-44 -84L0 -122L44 -84V0H-44z', '#f7dcb8', q => D(q, 'M18 -124V6H54V-100z', '#dbb48c', 0));
    B(c, 'M0 -140L60 -88C64 -80 58 -72 51 -76L0 -116L-51 -76C-58 -72 -64 -80 -60 -88z', f, q => D(q, 'M0 -128L66 -70V-98L30 -122z', mix(f, '#4a1f2b', 0.3), 0));
    for (const [x, y] of [[-20, -66], [20, -66], [-20, -30]]) { D(c, box(x - 11, y - 11, 22, 24, 4), '#ffd45e', 4.5); D(c, `M${x} ${y - 11}V${y + 13}`, null, 3); }
    D(c, 'M9 0V-26C9 -40 32 -40 32 -26V0z', '#6b3a33', 4.5);
  }
  // the place around the board: sky, hills and a few things that grow there. Painted once per size
  TP.paintBackdrop = function (ctx, w, h, wi) {
    const W = TP.WORLDS[wi], dark = ['roof', 'ember', 'moon'].includes(W.id), wet = W.id === 'reef', rnd = TP.rng(wi * 77 + 5), u = Math.min(1.25, Math.max(0.8, Math.min(w, h) / 620));
    const top = h * 0.3, line = OUT, far = mix(W.sky, W.g2, 0.45), soft = dark ? mix(W.sky, '#ffffff', 0.14) : mix(W.sky, '#ffffff', 0.6);
    ctx.save(); round(ctx);
    ctx.fillStyle = W.sky; ctx.fillRect(0, 0, w, h);
    const sx = w * 0.86, sy = h * 0.1, sr = 46 * u; // sun, moon or light from above
    ctx.fillStyle = soft; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(sx, sy, sr * 2.1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = dark ? '#fff3c9' : '#fff1b0'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    for (let i = 0; i < (dark || wet ? 34 : 7); i++) {
      const x = rnd() * w, y = rnd() * (dark || wet ? h * 0.42 : h * 0.26), q = rnd();
      if (dark) star(ctx, x, y, (2.5 + q * 4) * u, '#fff3c9', 0, q, 0.42, 4);
      else if (wet) { ctx.strokeStyle = soft; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, (4 + q * 9) * u, 0, TAU); ctx.stroke(); }
      else { ctx.fillStyle = soft; const k = (16 + q * 16) * u; ctx.beginPath(); for (const [a, b, r] of [[-1.3, 0.15, 0.7], [-0.4, -0.3, 0.95], [0.65, -0.1, 0.8], [1.4, 0.2, 0.55]]) { ctx.moveTo(x + a * k + r * k, y + b * k); ctx.arc(x + a * k, y + b * k, r * k, 0, TAU); } ctx.fill(); }
    }
    const hill = (y, amp, n, fill, edge) => {
      const p = rnd() * TAU, q = rnd() * TAU; ctx.beginPath(); ctx.moveTo(-9, h + 9);
      for (let x = -9; x <= w + 9; x += 6) ctx.lineTo(x, y - amp * (0.35 + 0.35 * sin(x / w * TAU * n * 0.6 + p) + 0.12 * sin(x / w * TAU * n * 1.4 + q)));
      ctx.lineTo(w + 9, h + 9); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = mix(fill, line, 0.3); ctx.lineWidth = 3; ctx.stroke(); }
    };
    const n = Math.max(2, Math.round(w / 300));
    hill(top, 90 * u, n, far); hill(top + h * 0.14, 70 * u, n + 1, mix(W.g2, W.deco, 0.28), 1); hill(top + h * 0.32, 60 * u, n, W.g2, 1); hill(top + h * 0.5, 46 * u, n + 1, W.g1, 1);
    for (let i = 0, m = Math.round(w * h / 9000); i < m; i++) { const x = rnd() * w, y = top + h * 0.36 + rnd() * h * 0.36; ctx.save(); ctx.translate(x, y); ctx.scale(62 * u, 62 * u); tuft(ctx, W.id, 0, 0, rnd); ctx.restore(); }
    const list = PROPS[W.id]; // taller things frame both edges
    if (w > h * 0.62) [[0.02, 0.52], [0.985, 0.47], [0.035, 0.74], [0.97, 0.7], [0.01, 0.95], [0.99, 0.93]].forEach(([x, y], i) => inUnits(ctx, w * x, h * y, 92 * u, q => list[i % list.length](q, 0.3 + (i % 3) * 0.25)));
    ctx.restore();
  };

  TP.artKit = { D, E, L, B, box, star, heart, flower, ground, mix, PROPS, TUFTS };
})(typeof window !== 'undefined' ? window : globalThis);
