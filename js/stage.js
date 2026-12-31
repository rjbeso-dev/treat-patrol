// Treat Patrol: pictures for the story. The torn photo, the Golden Treat and the stage the scenes play on. Load after world.js and pets.js.
(function () {
  const TP = (window.TP = window.TP || {}), { D, E, L, box, star, mix } = TP.artKit, OUT = '#4a2b29', TAU = Math.PI * 2;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const pen = c => { c.lineJoin = c.lineCap = 'round'; };

  /* ---------- the photo ---------- */
  // 4 by 3 pieces of 100 units. PIECE[chapter] = [column, row]
  const PIECE = [[0, 2], [0, 1], [1, 1], [3, 1], [0, 0], [3, 2], [1, 0], [3, 0], [2, 2], [1, 2], [2, 0], [2, 1]];
  function party(c) { // a birthday, long ago
    c.fillStyle = '#ffdca8'; c.fillRect(0, 0, 400, 300);
    c.fillStyle = '#ffd091'; for (let x = 0; x < 400; x += 50) c.fillRect(x, 0, 25, 214);
    c.fillStyle = '#c98a5b'; c.fillRect(0, 214, 400, 86); c.fillStyle = '#b87a4d'; for (const y of [240, 268]) c.fillRect(0, y, 400, 3);
    L(c, [[0, 214], [400, 214]], 5, '#8c5a35');
    // paper flags
    c.beginPath(); c.moveTo(-5, 14); c.quadraticCurveTo(110, 62, 215, 12); c.quadraticCurveTo(310, 50, 405, 10); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
    [[14, 24], [48, 34], [82, 39], [118, 38], [154, 31], [240, 22], [276, 28], [380, 18]].forEach(([x, y], i) => D(c, `M${x - 11} ${y}h22l-11 24z`, ['#ec4a36', '#7cc6ea', '#ffd45e', '#8fcf6a'][i % 4], 3));
    // the cake on its shelf
    D(c, box(104, 88, 92, 9, 3), '#8c5a35', 3.5); D(c, box(120, 62, 60, 26, 6), '#fff3e0', 3.5); D(c, 'M120 70c8 9 12 9 20 0c8 9 12 9 20 0c8 9 12 9 20 0v-4c0 -4 -2 -6 -6 -6h-48c-4 0 -6 2 -6 6z', '#ff9fb5', 3);
    for (const x of [135, 150, 165]) { L(c, [[x, 60], [x, 49]], 4, '#7cc6ea'); E(c, x, 43, 3, 5, '#ffd45e', 2); }
    // the window with the moon in it
    D(c, box(314, 34, 72, 60, 6), '#3a4b7a', 5, '#8c5a35'); E(c, 356, 58, 13, 13, '#fff3c9', 0); star(c, 332, 52, 4, '#fff3c9', 0); star(c, 340, 78, 3, '#fff3c9', 0);
    // the cord, all the way around the bowl
    c.beginPath(); c.moveTo(238, 262); c.bezierCurveTo(200, 292, 118, 296, 116, 264); c.bezierCurveTo(116, 236, 176, 236, 180, 256); c.bezierCurveTo(184, 280, 120, 288, 90, 270); c.strokeStyle = OUT; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#6b7fa8'; c.lineWidth = 4; c.stroke();
    TP.drawFoe(c, 'boss', 252, 168, 168, { t: .12, dir: 0, still: true, glad: true });
    D(c, box(122, 196, 56, 40, 8), '#8c5a35', 4); TP.drawBowl(c, 150, 166, 74, 0);
    for (const [x, f] of [[52, '#7cc6ea'], [348, '#ffd45e']]) { E(c, x, 256, 50, 19, mix(f, OUT, .25), 4); E(c, x, 247, 50, 17, f, 4); }
    TP.drawPet(c, 'captain', 54, 189, 136, { still: true, t: 1, face: 1 }); TP.drawPet(c, 'luna', 346, 189, 132, { still: true, t: 1, face: -1 });
  }
  let whole = null;
  function photo() { if (!whole) { whole = canvas(1200, 900); const c = whole.getContext('2d'); c.scale(3, 3); pen(c); party(c); } return whole; }
  // the edge between two pieces is the same tear seen from both sides
  function tear(c, x0, y0, x1, y1, seed, rim) {
    const rnd = TP.rng(seed * 31 + 7), n = 6, dx = (x1 - x0) / n, dy = (y1 - y0) / n;
    const pts = [];
    for (let i = 1; i < n; i++) { const o = rim ? 0 : (rnd() - .5) * 11; pts.push([x0 + dx * i + (dy ? o : 0), y0 + dy * i + (dx ? o : 0)]); }
    return pts;
  }
  function piecePath(c, q, r) {
    const X = q * 100, Y = r * 100, top = tear(c, X, Y, X + 100, Y, 10 + q + r * 4, r === 0), right = tear(c, X + 100, Y, X + 100, Y + 100, 60 + q + 1 + r * 5, q === 3);
    const low = tear(c, X, Y + 100, X + 100, Y + 100, 10 + q + (r + 1) * 4, r === 2), left = tear(c, X, Y, X, Y + 100, 60 + q + r * 5, q === 0);
    c.beginPath(); c.moveTo(X, Y); for (const p of [...top, [X + 100, Y], ...right, [X + 100, Y + 100], ...low.reverse(), [X, Y + 100], ...left.reverse()]) c.lineTo(p[0], p[1]); c.closePath();
  }
  // have = chapters whose piece was found
  TP.photoPic = function (w, have) {
    const q = Math.min(2.5, window.devicePixelRatio || 1) * w / 440, cv = canvas(440 * q, 340 * q), c = cv.getContext('2d'); cv.style.width = w + 'px'; cv.style.height = w * 340 / 440 + 'px';
    c.scale(q, q); pen(c); D(c, box(3, 3, 434, 334, 14), '#fffaf0', 5); c.translate(20, 20);
    c.fillStyle = '#efe0d2'; c.fillRect(0, 0, 400, 300);
    c.setLineDash([7, 8]); c.strokeStyle = '#cdb3a5'; c.lineWidth = 2.5; PIECE.forEach(([x, y], i) => { if (!have.includes(i)) { piecePath(c, x, y); c.stroke(); } }); c.setLineDash([]);
    PIECE.forEach(([x, y], i) => { if (!have.includes(i)) return; c.save(); piecePath(c, x, y); c.clip(); c.drawImage(photo(), 0, 0, 400, 300); c.restore(); if (have.length < 12) { piecePath(c, x, y); c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.stroke(); } });
    return cv;
  };
  TP.scrapPic = function (i, w) { // one piece on its own, a little crooked
    const q = Math.min(2.5, window.devicePixelRatio || 1) * w / 140, cv = canvas(140 * q, 140 * q), c = cv.getContext('2d'), [x, y] = PIECE[i]; cv.style.width = cv.style.height = w + 'px';
    c.scale(q, q); pen(c); c.translate(70, 70); c.rotate(i % 2 ? .07 : -.07); c.translate(-x * 100 - 50, -y * 100 - 50);
    piecePath(c, x, y); c.strokeStyle = OUT; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#fffaf0'; c.lineWidth = 9; c.stroke(); c.save(); c.clip(); c.drawImage(photo(), 0, 0, 400, 300); c.restore();
    return cv;
  };
  TP.goldPic = function (w) { // a biscuit bone with a shine
    const q = Math.min(2.5, window.devicePixelRatio || 1) * w / 140, cv = canvas(140 * q, 140 * q), c = cv.getContext('2d'); cv.style.width = cv.style.height = w + 'px'; c.scale(q, q); pen(c); c.translate(70, 70);
    c.fillStyle = 'rgba(255,240,180,.9)'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.beginPath(); c.moveTo(-7, -34); c.lineTo(0, i % 2 ? -58 : -68); c.lineTo(7, -34); c.fill(); c.restore(); }
    c.rotate(-.35); D(c, 'M-26 -11C-30 -27 -52 -24 -49 -8C-60 -2 -56 18 -42 15C-37 27 -23 23 -25 11H25C23 23 37 27 42 15C56 18 60 -2 49 -8C52 -24 30 -27 26 -11z', '#ffc93c', 5.5);
    c.beginPath(); c.moveTo(-40, -10); c.quadraticCurveTo(-34, -15, -30, -6); c.moveTo(-18, -4); c.lineTo(16, -4); c.strokeStyle = '#fff3c0'; c.lineWidth = 5; c.stroke();
    return cv;
  };

  /* ---------- the stage ---------- */
  // cast = [{ k, at, foe, big }] in order of entrance; at = the time it walked on. Friends stand left, everyone else right
  let back = null;
  TP.paintStage = function (c, w, h, feet, world, cast, who, t, still) {
    const q = c.canvas.width / w, key = [w, h, q, world, feet].join();
    if (!back || back.key !== key) { back = canvas(w * q, h * q); back.key = key; const b = back.getContext('2d'); b.scale(q, q); TP.paintBackdrop(b, w, h, world);
      const W = TP.WORLDS[world]; b.fillStyle = W.path; b.beginPath(); b.ellipse(w / 2, feet + 4, w * .72, Math.min(74, h * .13), 0, 0, TAU); b.fill(); b.strokeStyle = W.edge; b.lineWidth = 4; b.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(q, 0, 0, q, 0, 0);
    const mid = Math.min(w, 760), x0 = (w - mid) / 2, sides = [cast.filter(p => !p.right), cast.filter(p => p.right)], both = sides[1].length > 0;
    const most = Math.max(sides[0].length, sides[1].length, 1), room = both ? mid / 2 : mid, size = Math.min(feet * (h < 480 ? .5 : .62), 190, room / (most * .62 + .6));
    const draw = [];
    sides.forEach((list, side) => list.forEach((p, i) => {
      const step = Math.min(size * .74, (room - size * .9) / Math.max(1, list.length - 1)), span = step * (list.length - 1);
      const base = both ? (side ? x0 + mid * .75 : x0 + mid * .25) : w / 2, x = base + (side ? 1 : -1) * (i * step - span / 2);
      draw.push({ p, x, side, z: p.k === who ? 1 : 0 });
    }));
    for (const { p, x, side } of draw.sort((a, b) => a.z - b.z)) {
      const on = p.k === who, a = still ? 1 : Math.min(1, (t - p.at) / .4), e = 1 - (1 - a) ** 3, boss = p.foe && TP.FOES[p.k].boss, s = size * (boss ? 1.02 : p.foe ? .82 : 1) * (on ? 1.08 : .94);
      const X = x + (side ? 1 : -1) * (1 - e) * w * .5, hop = on && !still ? Math.abs(Math.sin((t - p.said) * 9)) * Math.max(0, 1 - (t - p.said) / .7) * s * .07 : 0;
      c.fillStyle = 'rgba(74,43,41,.2)'; c.beginPath(); c.ellipse(X, feet, s * .36, s * .07, 0, 0, TAU); c.fill();
      if (p.foe) TP.drawFoe(c, p.k, X, feet - s * .38 - hop, s, { t: still ? .12 : t * .6, dir: Math.PI, still, glad: p.glad }); else TP.drawPet(c, p.k, X, feet - s * .42 - hop, s, { t: still ? 1 : t, still, face: side ? -1 : 1, atk: 0, lv: 1 });
    }
  };
})();
