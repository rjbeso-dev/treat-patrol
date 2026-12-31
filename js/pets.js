// Treat Patrol: the 29 characters. Everything is vector, painted once into small cached layers
// (tail, body, ears, head, eyes, mouth, arm...) which are then posed each frame.
// Unit space: 100 x 100 box, origin at the center, feet at y 42. Pets face right.
(function () {
  const TP = (window.TP = window.TP || {});
  const K = '#4a2b29', LW = 3, TAU = Math.PI * 2;
  let c; // context the painters draw into

  /* ---------- drawing helpers ---------- */
  const paths = new Map();
  const P = d => {
    if (typeof d !== 'string') return d;
    let p = paths.get(d);
    if (!p) paths.set(d, (p = new Path2D(d)));
    return p;
  };
  // closed left/right symmetric shape: bezier segments of the right side from (0,top) to the bottom center
  const sym = (top, segs) => {
    let d = `M0 ${top}`, prev = [0, top];
    const back = [];
    for (const s of segs) {
      d += `C${s.join(' ')}`;
      back.unshift([-s[2], s[3], -s[0], s[1], -prev[0], prev[1]]);
      prev = [s[4], s[5]];
    }
    for (const s of back) d += `C${s.join(' ')}`;
    return d + 'Z';
  };
  const fill = (d, col) => { c.fillStyle = col; c.fill(P(d)); };
  const line = (d, col, w) => { c.strokeStyle = col || K; c.lineWidth = w || LW; c.stroke(P(d)); };
  const oval = (x, y, rx, ry, col, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); };
  const ovalD = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const starD = (x, y, r, inner = .5, n = 5, rot = 0) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const q = i % 2 ? r * inner : r, a = rot - Math.PI / 2 + (i * Math.PI) / n;
      d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(2) + ' ' + (y + Math.sin(a) * q).toFixed(2);
    }
    return d + 'Z';
  };
  const SHADE = 'rgba(122,58,60,.2)';
  // flat fill, markings clipped inside, one shade plane bottom right, outline
  function blob(d, col, o = {}) {
    const p = P(d);
    fill(p, col);
    c.save();
    c.clip(p);
    if (o.marks) o.marks();
    const q = new Path2D();
    q.rect(-200, -200, 400, 400);
    const k = o.off == null ? 3.5 : o.off;
    q.addPath(p, new DOMMatrix([1, 0, 0, 1, -k, -k * 1.05]));
    c.fillStyle = o.sh || SHADE;
    c.fill(q, 'evenodd');
    if (o.after) o.after();
    c.restore();
    line(p, o.line || K, o.lw);
  }
  const tube = (d, w, col, ln) => { line(d, ln || K, w + LW * 2); line(d, col, w); };
  const flip = fn => { c.save(); c.scale(-1, 1); fn(); c.restore(); };
  const both = fn => { fn(1); flip(() => fn(-1)); };

  /* ---------- shared anatomy ---------- */
  const HEAD = {
    cat: sym(-31, [[19, -32, 35, -21, 35, -3], [35, 13, 20, 20, 0, 20]]),
    dog: sym(-32, [[17, -32, 29, -24, 32, -8], [37, 8, 26, 20, 0, 20]]),
    bull: sym(-28, [[18, -29, 29, -23, 32, -10], [41, -2, 41, 17, 27, 20], [18, 23, 8, 21, 0, 21]]),
    fluffy: sym(-32, [[18, -34, 31, -27, 33, -14], [40, -13, 43, -5, 38, -1], [45, 3, 42, 12, 35, 12], [36, 20, 26, 24, 20, 20], [15, 25, 5, 25, 0, 22]]),
    husky: sym(-31, [[18, -32, 29, -24, 32, -9], [34, -2, 38, 2, 43, 4], [39, 7, 37, 9, 39, 14], [34, 14, 31, 15, 30, 19], [20, 21, 10, 21, 0, 21]]),
    shiba: sym(-30, [[16, -31, 28, -24, 31, -10], [41, -4, 42, 13, 30, 17], [21, 21, 10, 21, 0, 21]]),
    rag: sym(-31, [[19, -32, 33, -23, 34, -8], [37, -3, 40, 1, 43, 2], [39, 6, 38, 8, 40, 12], [35, 13, 32, 14, 31, 18], [22, 22, 10, 21, 0, 21]]),
  };
  const EAR = { // right side; the left one is mirrored
    cat: { d: 'M7-25C11-37 19-48 25-48C32-47 36-30 34-10Z', i: 'M16-29C19-36 23-41 25.500-40.500C29-39 30.500-29 30-20Z', px: 20, py: -22 },
    corgi: { d: 'M5-24C5-40 17-53 26-52C38-50 41-28 33-6Z', i: 'M14-27C15-38 21-46 26-45.500C33-43 34-28 30-17Z', px: 20, py: -22 },
    husky: { d: 'M6-25C9-37 16-48 21-48C28-47 32-31 31-12Z', i: 'M14-29C16-36 19-41 21.500-40.500C25-39 27-30 27-22Z', px: 18, py: -22 },
    shiba: { d: 'M7-25C10-35 18-45 24-45C31-44 34-28 31-10Z', i: 'M15-28C18-34 21-38 24-38C27-37 29-28 28-20Z', px: 19, py: -22 },
    flop: { d: 'M17-28C30-35 42-23 45-6C47 9 43 20 36 19C28 18 27 5 25-5C24-13 20-18 17-28Z', front: 1, px: 24, py: -22, sway: 1 },
    rose: { d: 'M13-27C18-35 28-36 34-31C41-28 44-19 41-12C39-9 35-10 33-13C29-19 22-21 13-27Z', front: 1, px: 22, py: -26 },
    big: { d: 'M5-22C5-40 20-58 30-57C42-54 44-28 35-4Z', i: 'M14-25C16-39 24-50 30-49.500C37-46 38-26 32-13Z', px: 20, py: -20 },
    fold: { d: 'M10-28C15-37 26-38 31-31C35-25 35-18 33-13C25-13 14-19 10-28Z', front: 1, px: 22, py: -24 },
    bat: { d: 'M5-23C6-40 13-55 22-55C32-54 36-30 32-9Z', i: 'M13-27C14-39 18-47 22.500-46.500C28-45 30-28 28-17Z', px: 18, py: -22 },
    pom: { d: 'M22-22C28-28 38-24 38-17C45-15 46-6 42-2C47 4 43 13 37 13C33 18 25 16 25 9C20 5 21-2 24-5C19-10 18-17 22-22Z', front: 1, px: 26, py: -18, sway: 1 },
    tuck: { d: 'M25-14C33-20 42-13 43-3C43 5 38 8 34 5C29 1 28-6 25-14Z', front: 1, px: 28, py: -12, sway: 1 },
  };
  const BODY = sym(8, [[12, 8, 14, 11, 17, 18], [20, 26, 21, 33, 19, 39], [17, 42, 8, 41.5, 0, 41.5]]);
  const WIDE = sym(8, [[14, 8, 18, 11, 21, 18], [25, 26, 25, 33, 23, 39], [20, 42, 8, 41.5, 0, 41.5]]);

  function drawBody(p) {
    const w = p.wide ? 1.2 : 1, b = p.suit || p.fur;
    blob(p.wide ? WIDE : BODY, b, { marks() { if (p.belly) oval(0, 33, 11 * w, 12, p.belly); if (p.bodyMarks) p.bodyMarks(); }, line: p.line });
    both(s => blob(ovalD(9.5 * w, 39, 8, 4.8), (s < 0 && p.paw2) || p.paw || b, { off: 1.4, line: p.line, lw: 2.6 }));
    if (p.neck) p.neck();
    // resting left arm
    c.save(); c.translate(-15 * w, 24); c.rotate(.35);
    blob('M-4.500-3C-5.500 5-6 12 0 12C6 12 5.500 5 4.500-3Z', b, { off: 1.4, line: p.line, lw: 2.6, marks() { if (p.paw || p.paw2) oval(0, 11, 8, 5.5, p.paw2 || p.paw); } });
    c.restore();
    if (p.front) p.front();
  }
  function drawArm(p, withProp) {
    if (withProp && p.prop && !p.propOver) p.prop();
    c.save(); c.translate(p.wide ? 18 : 15, 22); c.rotate(-.5);
    blob('M-4.800-3C-5.500 5-6 13 0 13C6 13 5.500 5 4.800-3Z', p.suit || p.fur, { off: 1.4, line: p.line, lw: 2.6, marks() { if (p.paw) oval(0, 12, 8, 6, p.paw); } });
    c.restore();
    if (withProp && p.prop && p.propOver) p.prop();
  }
  function drawEar(p, side) {
    const e = EAR[p.ear], col = (side < 0 && p.earCol2) || p.earCol || p.fur;
    const go = () => blob(e.d, col, { line: p.line, off: 2.5, marks: () => { if (e.i) fill(e.i, p.earIn || '#ffb3a7'); if (p.earMarks) p.earMarks(side); } });
    side < 0 ? flip(go) : go();
  }
  function drawHead(p) {
    blob(p.head, p.fur, { marks: p.marks, line: p.line });
    if (p.noBlush) return;
    const y = p.blushY || 10.5;
    c.globalAlpha = .62;
    oval(2 - 24, y, 5, 3.1, p.blush || '#ff8f86'); oval(2 + 23.5, y, 5, 3.1, p.blush || '#ff8f86');
    c.globalAlpha = 1;
  }
  function drawEyes(p, mode) {
    const ex = p.ex || 14.5, ey = p.ey == null ? 1 : p.ey, ln = p.eyeLine || K;
    for (const s of [-1, 1]) {
      c.save(); c.translate(2 + s * ex, ey);
      if (mode === 'shut') line('M-6 1Q0 7 6 1', ln, 3);
      else if (mode === 'happy') line('M-6 3.500Q0-6 6 3.500', ln, 3.2);
      else {
        const half = mode === 'half', R = p.eyeR || 1;
        if (half) c.rotate(s * .1);
        c.scale(R, R);
        const shape = P(ovalD(0, 0, 6.9, 7.8));
        c.save();
        if (half) { const h = new Path2D(); h.moveTo(-12, .5); h.quadraticCurveTo(0, -8.5, 12, .5); h.lineTo(12, 14); h.lineTo(-12, 14); c.clip(h); }
        fill(shape, p.iris || '#2c181a');
        c.save(); c.clip(shape);
        if (p.iris) {
          oval(0, -8, 9, 6, 'rgba(60,30,40,.25)');
          oval(.4, .4, 4 * (p.pupil || 1), 5.7, '#2c181a');
        } else oval(0, 7.5, 5.4, 5, p.glow || '#8a4f38');
        c.restore();
        line(shape, '#2c181a', 2);
        oval(-2.2, half ? -.4 : -3, half ? 2.1 : 2.5, half ? 2 : 2.7, '#fff');
        oval(2.4, 3, 1.3, 1.3, 'rgba(255,255,255,.9)');
        c.restore();
        if (half) line('M-8-1Q0-7 8-1', '#2c181a', 3.2);
        if (p.lash) { c.scale(s, 1); line(half ? 'M7.500-1.500L11-3.500' : 'M5.500-5.500L10-8.500M7.200-2L11.400-3.400', '#2c181a', 2.2); }
      }
      c.restore();
    }
  }
  function drawMouth(p, mode) { // 0 closed, 1 open, 2 howl
    c.save(); c.translate(2, p.my || 0);
    const dog = p.dog, w = dog ? 2.4 : 2.2, ln = p.mouthLine || K;
    if (mode === 2) {
      blob(ovalD(0, 14.6, 4, 4.6), '#8e2f35', { off: 0, lw: 2.4 });
    } else if (mode === 1) {
      const m = dog ? 'M-8 10.500Q0 13 8 10.500C8.500 19.500 4 21.500 0 21.500C-4 21.500-8.500 19.500-8 10.500Z' : 'M-5.500 10.800Q0 13 5.500 10.800C6 18 3 19.500 0 19.500C-3 19.500-6 18-5.500 10.800Z';
      fill(m, '#8e2f35');
      c.save(); c.clip(P(m)); oval(0, 20.5, 5, 4.6, '#ff8b8b'); c.restore();
      line(m, ln, w);
    } else if (dog) {
      if (p.tongue) { blob('M-1 13.500C-1 21-.500 22.500 3 22.500C6.500 22.500 7 20 6.500 13Z', '#ff8b8b', { off: 1, lw: 2.2 }); }
      line('M0 8V11.500M-7 11Q-4 15.500 0 11.800Q4 15.500 7 11', ln, w);
    } else line('M-5.500 11Q-2.500 14.800 0 11.300Q2.500 14.800 5.500 11', ln, w);
    if (dog) { oval(0, 6.4, 5, 3.7, '#38201f'); oval(-1.5, 5.2, 1.6, .9, 'rgba(255,255,255,.75)'); }
    else fill('M-3.200 7.200Q0 5.600 3.200 7.200Q3 10 0 10.900Q-3 10-3.200 7.200Z', p.nose || '#f2747a');
    c.restore();
  }

  /* ---------- props and small parts ---------- */
  const collar = (col, tag) => {
    blob('M-16 16Q0 27 16 16L17.500 21Q0 33-17.500 21Z', col, { off: 1.4, lw: 2.6 });
    if (tag) blob(ovalD(0, 28.5, 4, 4), tag, { off: 1.2, lw: 2.2 });
  };
  const bandana = (col, dots) => blob('M-17 16Q0 25 17 16L18 20Q10 26 1 36Q-9 27-18 20Z', col, { off: 2, lw: 2.6, marks() { if (dots) for (const [x, y] of [[-9, 22], [0, 24], [9, 22], [1, 31], [-5, 27], [6, 27]]) oval(x, y, 1.3, 1.3, dots); } });
  const catTail = (col, tip, ln) => {
    const d = 'M-12 36C-30 40-40 34-38 24C-37 17-44 14-43 9';
    tube(d, 7, col, ln);
    if (tip) line('M-39.500 18.500C-41 15-43.500 13-43 9', tip, 7);
  };
  const fluffTail = (col, tip) => blob('M-11 38C-24 43-42 41-46 27C-49 15-43 6-37 8C-30 10-33 21-25 25Z', col, { marks() { if (tip) oval(-42, 9, 11, 10, tip); } });
  const boltD = 'M-1-11H6.500L3-3.500H8L-4.500 11.500L-1.500 2H-7.500Z';
  const at = (x, y, r, k, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); fn(); c.restore(); };

  // the same pens draw the outfits and weapons in looks.js
  TP.petPens = { blob, oval, ovalD, line, fill, tube, starD, at, both, bolt: boltD, K, into(g, fn) { const was = c; c = g; fn(); c = was; } };

  /* ---------- the cast ---------- */
  const TABBY = '#e07b2c', TILAPIA = '#5e4a40';
  const CAST = {
    mochi: {
      head: HEAD.cat, ear: 'cat', fur: '#ffb24f', belly: '#fff0d8', glow: '#a35a2c', throws: 1,
      tail() { catTail('#ffb24f'); line('M-31 34.500L-27 40.500M-42 28L-35 27.500', TABBY, 3.4); line('M-43.500 12L-42.500 8', TABBY, 7); },
      marks() {
        oval(-6, 14, 9, 8, '#fff0d8'); oval(10, 14, 9, 8, '#fff0d8');
        line('M2-33V-19M-7-33L-5.500-22M11-33L9.500-22', TABBY, 4.2);
        line('M-38-3L-29-1.500M-38 5L-30 5M38-4L30-2M38 4L31 4.500', TABBY, 3.8);
      },
      bodyMarks() { line('M-22 28L-14 29M-22 34L-14 34M22 34L14 34', TABBY, 3); },
      neck() { collar('#3cb6a8', '#ffd45e'); },
      prop() {
        line('M28 38Q38 44 45 39', '#ec4a36', 2.4);
        blob(ovalD(29, 30, 10, 10), '#ff6a55', { off: 2.4, marks() { line('M20 26Q30 22 38 30M19 31Q30 27 37 36M24 38Q24 28 32 20M30 41Q30 32 38 25', '#ffb3a0', 1.8); } });
      },
    },
    biscuit: {
      dog: 1, head: HEAD.dog, ear: 'corgi', fur: '#f3a04e', belly: '#fffaf0', paw: '#fffaf0', earIn: '#ffc4b0',
      tail() { blob(ovalD(-23, 31, 9, 8), '#f3a04e', { off: 2, marks() { oval(-29, 30, 6, 7, '#fffaf0'); } }); },
      marks() {
        fill('M2-34C7-34 6-20 7-10C8 0 20 2 24 9C28 18 14 24 2 24C-12 24-24 18-20 9C-16 2-4 0-3-10C-2-20-3-34 2-34Z', '#fffaf0');
        oval(-13, -10.5, 3.6, 2, '#ffcf96'); oval(17, -10.5, 3.6, 2, '#ffcf96');
      },
      bodyMarks() { oval(0, 22, 14, 14, '#fffaf0'); },
      neck() { bandana('#4bb3d8', '#fff'); },
      prop() {
        at(29, 28, -.25, 1, () => {
          blob('M-7-4L10-11Q14 0 10 11L-7 4Z', '#ffe08a', { off: 2, lw: 2.6 });
          blob('M-11-3.500H-6V3.500H-11Q-12.500 0-11-3.500Z', '#ec4a36', { off: 1, lw: 2.4 });
          blob(ovalD(10.5, 0, 3.6, 11), '#ff9d8a', { off: 1, lw: 2.6 });
        });
      },
    },
    pixel: {
      head: HEAD.cat, ear: 'cat', fur: '#9fb4c9', belly: '#bccddd', iris: '#8ede62', nose: '#c9707c', throws: 1, blush: '#f58f94',
      tail() { catTail('#9fb4c9'); },
      marks() { oval(-5.5, 14, 8.5, 7, '#bccddd'); oval(9.5, 14, 8.5, 7, '#bccddd'); },
      neck() { blob('M-18 15Q0 26 18 15L19 22Q0 34-19 22Z', '#fff6ea', { off: 2, lw: 2.6, marks() { line('M-11 17L-13 29M-3 20L-4 32M5 20L5 32M13 17L14 29', '#ff9d8a', 3); } }); },
      hat() {
        blob('M-20-19C-21-38-10-45 0-45C10-45 21-38 20-19Z', '#f4604d', { marks() { line('M-20-29Q0-37 20-29', '#fff', 3.6); } });
        blob('M-23-22Q-24-14-19-14.500Q0-20 19-14.500Q24-14 23-22Q0-29-23-22Z', '#fff8ef', { off: 2 });
        blob(starD(0, -47, 7.8, .8, 9), '#fff8ef', { off: 2, lw: 2.6 });
      },
      prop() { blob(ovalD(28, 30, 9.5, 9.5), '#ffffff', { off: 2.6, sh: 'rgba(90,150,200,.38)', after() { oval(24, 26, 1.6, 1.6, '#cfe8f5'); } }); },
    },
    duke: {
      dog: 1, wide: 1, head: HEAD.bull, ear: 'rose', fur: '#fff3e2', earCol: '#c98a5a', belly: '#fffaf2', suit: '#e2b184', paw: '#fff3e2', throws: 1, ey: -1, ex: 16, my: -1.5, blushY: 7,
      tail() { blob(ovalD(-25, 33, 6, 5.5), '#e2b184', { off: 1.4 }); },
      marks() {
        fill('M-36-32H-4C-2-20-2-8-6 2C-14 12-28 10-44 6Z', '#d9a070'); fill('M36-32H11C9-22 10-10 16 0C24 8 34 6 44 4Z', '#d9a070');
        line('M-4-19Q2-15 8-19M-2-13.500Q2-11 6-13.500', '#b9835a', 2.4);
      },
      bodyMarks() { oval(0, 30, 15, 16, '#fff3e2'); },
      neck() {
        blob('M-20 17Q0 28 20 17L21.500 23Q0 35-21.500 23Z', '#ec4a36', { off: 1.4, lw: 2.6 });
        for (const [x, y] of [[-14, 25.2], [-5, 28.4], [5, 28.4], [14, 25.2]]) blob(ovalD(x, y, 2.3, 2.3), '#ffe08a', { off: .8, lw: 1.8 });
      },
      prop() {
        at(31, 29, -.75, 1, () => blob('M-8-3.500C-9-9-16-8-15-2.500C-18 1-14 7-9 3.500H9C14 7 18 1 15-2.500C16-8 9-9 8-3.500Z', '#fffaf0', { off: 2, lw: 2.8 }));
      },
      mouth() { // jowls with an underbite
        both(() => fill('M0 7C6 5 19 7 20 13C20 19 8 20 0 15Z', '#fffaf2'));
        line('M-20 11C-20 19-8 20 0 13.500C8 20 20 19 20 11', K, 2.5);
        for (const s of [-1, 1]) blob(`M${s * 10.5 - 2.4} 17.200L${s * 10.5 - 1} 11.800Q${s * 10.5} 10.400 ${s * 10.5 + 1} 11.800L${s * 10.5 + 2.4} 17.200Z`, '#fff', { off: 0, lw: 1.5 });
      },
    },
    salem: {
      head: HEAD.cat, ear: 'cat', fur: '#5b5060', line: '#2b1a20', belly: '#6d6173', iris: '#ffd53d', pupil: .82, nose: '#ff9a9a', earIn: '#f49a98', sh: 1, mouthLine: '#241419', eyeLine: '#ffe48a', blush: '#ff7f7f',
      tail() { catTail('#5b5060', null, '#2b1a20'); },
      marks() { oval(-14, -21, 11, 5, 'rgba(255,255,255,.13)', -.45); oval(-5.5, 14, 8.5, 7, '#74687a'); oval(9.500, 14, 8.5, 7, '#74687a'); },
      neck() { collar('#ec4a36', '#ffd45e'); },
      prop() {
        at(29, 29, -.3, 1, () => {
          blob('M-10-4H7V4H-10Q-12 0-10-4Z', '#ece4de', { off: 1.8, lw: 2.6 });
          blob('M6-4.500H11V4.500H6Z', '#8e8583', { off: 1, lw: 2.4 });
          oval(-3, -.4, 2.2, 1.7, '#ec4a36');
          oval(14.500, 0, 5.2, 5.2, 'rgba(255,60,50,.35)'); oval(14.500, 0, 2.9, 2.9, '#ff3b30'); oval(13.800, -.8, 1, 1, '#fff');
        });
      },
    },
    pepper: {
      dog: 1, head: HEAD.dog, ear: 'flop', fur: '#fffdf8', earCol: '#4d4146', earCol2: '#fffdf8', belly: '#fffdf8',
      earMarks(s) { if (s < 0) { oval(36, 6, 4.2, 5, '#4d4146'); oval(30, -14, 3.4, 3.4, '#4d4146'); oval(43, -8, 3, 4, '#4d4146'); } },
      tail() { const d = 'M-13 36C-26 38-35 30-42 18'; tube(d, 5, '#fffdf8'); line('M-29 33.500L-27 34.500M-38 24.500L-37 26', '#4d4146', 4.6); },
      marks() { for (const [x, y, r] of [[-26, -6, 3.6], [-24, 14, 3], [-11, 17.500, 2.2], [29, 12, 3.4], [3, -9, 2.6], [-5, -14, 2], [27, -10, 2.6], [15, 17.500, 2]]) oval(x, y, r, r * .9, '#4d4146'); },
      bodyMarks() { for (const [x, y, r] of [[-8, 31, 2.8], [5, 35, 2.4], [8, 27, 2.6], [-15, 36, 2.4]]) oval(x, y, r, r, '#4d4146'); },
      neck() { collar('#ffd45e'); },
      hat() {
        blob('M-23-17C-26-38-13-47 0-47C13-47 26-38 23-17Z', '#ec4a36', { marks() { line('M0-50V-15M-13-46Q-17-30-15-14M13-46Q17-30 15-14', '#c93626', 2.6); } });
        blob('M-33-13C-37-20-26-23-20-22Q0-28 20-22C26-23 38-20 34-13C28-9 20-16 0-17.500C-20-16-28-9-33-13Z', '#f4604d', { off: 2.2 });
        blob('M-8-39Q0-43 8-39Q9-28 0-22.500Q-9-28-8-39Z', '#ffd45e', { off: 1.8, lw: 2.6 });
        fill('M0-37C4-33 4.500-31 3-29Q0-26.500-3-29C-4.500-31-2-32 0-37Z', '#ec4a36');
      },
      prop() {
        tube('M12 43C24 47 32 44 27 35', 3.6, '#ffd45e');
        at(33, 30, -.3, 1.12, () => {
          blob('M-9-3.500L6-5.500V5.500L-9 3.500Z', '#ffd45e', { off: 1.5, lw: 2.6 });
          blob('M5-7.500H11V7.500H5Z', '#ec4a36', { off: 1.2, lw: 2.6 });
        });
      },
    },
    goldie: {
      dog: 1, head: HEAD.dog, ear: 'flop', fur: '#ffd27a', earCol: '#e9a548', belly: '#ffeec4', tongue: 1, glow: '#9a5a30',
      tail() { blob('M-11 37C-22 42-38 38-46 24C-48 18-44 17-41 18C-44 11-37 9-34 14C-31 8-25 13-26 18C-24 23-18 26-10 28Z', '#f5bb5c'); },
      marks() { oval(2, 14, 17, 10, '#ffeec4'); oval(-12, -10.500, 3.6, 2, '#ffeec4'); oval(16, -10.500, 3.6, 2, '#ffeec4'); },
      hat() { blob('M-9-29C-13-35-8-38-5-35C-6-42 1-44 3-37C7-42 13-37 9-31Q1-24-9-29Z', '#ffd27a', { off: 2, lw: 2.8 }); fill('M-7.500-28.500Q1-22 8-29.500L6-24H-5Z', '#ffd27a'); },
      neck() { bandana('#62b85a'); },
      prop() {
        blob(ovalD(30, 29, 11, 11), '#ffc93c', { off: 2.4, lw: 2.8, marks() { line(ovalD(30, 29, 7.4, 7.4), '#e79c22', 1.8); } });
        fill('M30 34C26 34 24.500 31 27 29.500C28 27.500 32 27.500 33 29.500C35.500 31 34 34 30 34Z', '#b96d17');
        oval(25.500, 26.500, 1.6, 1.8, '#b96d17'); oval(30, 24.600, 1.7, 1.9, '#b96d17'); oval(34.500, 26.500, 1.6, 1.8, '#b96d17');
      },
    },
    latte: {
      head: HEAD.cat, ear: 'cat', fur: '#fbecd6', earCol: '#80594c', earIn: '#c98f80', belly: '#fff6e8', paw: '#80594c', iris: '#6fd2ff', pupil: .85, nose: '#4f302c', mouthLine: '#4f302c', idle: 'half', blushY: 12,
      tail() { catTail('#80594c'); },
      marks() { fill('M2-12C10-12 13-9 20-9C29-8 29 7 21 9C18 17 12 19 2 19C-8 19-14 17-17 9C-25 7-25-8-16-9C-9-9-6-12 2-12Z', '#a47a68'); oval(2, 13, 11, 7.5, '#8d6355'); },
      hat() { // sleep mask pushed up on the forehead
        line('M-31-15Q0-25 32-15', '#ff9d8a', 4);
        blob('M1-33C10-36 21-33 21-26C21-18 9-16 1-21C-7-16-19-18-19-26C-19-33-8-36 1-33Z', '#ffb7a8', { off: 2, lw: 2.8 });
        line('M-14-26Q-9.500-21.500-5-26M7-26Q11.500-21.500 16-26', K, 2.3);
      },
      front() { // hugging a pillow
        blob('M-17 24C-22 20-13 19-10 22Q2 24 14 22C19 18 25 21 21 26Q19 32 21 38C24 44 16 43 13 41Q2 39-9 41C-14 44-21 42-17 37Q-15 31-17 24Z', '#8fd3ea', { off: 2.4, lw: 2.8 });
        fill(starD(2, 32, 5.5), '#fff8e2');
        blob(ovalD(-14, 30, 5.5, 5), '#80594c', { off: 1.2, lw: 2.6 });
      },
    },
    nori: {
      head: HEAD.cat, ear: 'cat', fur: '#fffaf2', earCol: '#f7a145', earCol2: '#5c4b4f', belly: '#fffaf2', paw: '#f7a145', paw2: '#5c4b4f', iris: '#ffbd3e',
      tail() { catTail('#f7a145', '#5c4b4f'); },
      marks() {
        fill('M8-40C4-28 5-14 13-8C22 0 32-3 44-6V-40Z', '#f7a145');
        fill('M-7-40C-3-28-7-18-15-12C-23-6-30 0-44-1V-40Z', '#5c4b4f');
        oval(30, 17, 9, 6, '#f7a145');
      },
      bodyMarks() { oval(14, 35, 9, 9, '#f7a145'); oval(-17, 30, 7, 9, '#5c4b4f'); },
      neck() { collar('#3cb6a8'); at(0, 29, 0, .62, () => blob(boltD, '#ffd45e', { off: 1, lw: 3.6 })); },
      hat() { blob('M-8-27L-11-38L-5-34L-4-46L2-37L8-46L8-34L14-38L11-26Q2-22-8-27Z', '#fffaf2', { off: 2, lw: 2.8 }); fill('M-6-28L10-28L8-22H-4Z', '#fffaf2'); },
      prop() { at(30, 27, .15, 1.25, () => blob(boltD, '#ffdb4d', { off: 1.8, lw: 2.5 })); },
    },
    duchess: {
      head: HEAD.fluffy, ear: 'cat', earLow: 1, fur: '#fdeedd', belly: '#fffaf2', iris: '#f58f3c', lash: 1, nose: '#f2747a', my: -4, ey: 2, ex: 15.5, blushY: 12, eyeR: 1.04,
      tail() { fluffTail('#fdeedd'); line('M-39 14Q-41 23-34 30', '#ecd2ba', 2.4); },
      marks() { oval(2, 13, 14, 8, '#fffaf4'); line('M-4-27Q-2-21-3-17M8-27Q6-21 7-17M2-28V-19', '#eccfb4', 2.4); },
      neck() { for (const [x, y] of [[-15.5, 23], [-10.5, 26.500], [-4, 28.600], [2.500, 29], [9, 27.300], [14.500, 24]]) blob(ovalD(x, y, 3.3, 3.3), '#fff', { off: 1.1, lw: 2 }); },
      hat() {
        at(-21, -31, -.35, 1, () => {
          blob('M0 0C-6-9-16-10-15-1C-15 8-6 8 0 0Z', '#ff7f8c', { off: 1.8, lw: 2.6 });
          blob('M0 0C6-9 16-10 15-1C15 8 6 8 0 0Z', '#ff7f8c', { off: 1.8, lw: 2.6 });
          blob(ovalD(0, 0, 3.8, 3.8), '#ffa9ae', { off: 1, lw: 2.4 });
        });
      },
      prop() {
        blob('M20 27Q30 21 40 27Q43 38 38 41H22Q17 38 20 27Z', '#ffb0bd', { off: 2.4, lw: 2.8, marks() { oval(30, 40, 14, 7, '#ff8296'); } });
        blob('M26.500 18.500H33.500V24.500H26.500Z', '#ffd45e', { off: 1.2, lw: 2.4 });
        blob(ovalD(39, 18.500, 4.6, 4), '#ff8296', { off: 1.2, lw: 2.4 });
      },
    },
    storm: {
      dog: 1, head: HEAD.husky, ear: 'husky', fur: '#74869a', earIn: '#ffd9cf', belly: '#ffffff', paw: '#ffffff', iris: '#62cdf8', howl: 1,
      tail() { fluffTail('#74869a', '#ffffff'); },
      marks() {
        fill('M2-15C5-15 8-13 12-13C24-13 27-4 30 2L50 2V30H-46V2L-26 2C-23-4-20-13-8-13C-4-13-1-15 2-15Z', '#ffffff');
        fill('M-1.500-16H5.500L3.800 3Q2 5 .200 3Z', '#74869a');
        oval(-11, -17.500, 3.8, 2.4, '#fff', -.25); oval(15, -17.500, 3.8, 2.4, '#fff', .25);
      },
      bodyMarks() { oval(0, 25, 13, 16, '#fff'); },
      neck() {
        blob('M8 24L18 40L10 43L3 27Z', '#f4604d', { off: 1.6, lw: 2.6 });
        blob('M-18 15Q0 26 18 15L20 23Q0 35-20 23Z', '#f4604d', { off: 2, lw: 2.6 });
        line('M-9 25.500V30M-11.200 26.600L-6.800 29M-6.800 26.600L-11.200 29', '#fff', 1.7);
      },
    },
    mango: {
      dog: 1, head: HEAD.shiba, ear: 'shiba', fur: '#f08f48', earIn: '#ffe5c9', belly: '#fff1dc', paw: '#fff1dc', throws: 1, stick: 1,
      tail() {
        blob('M-12 36C-22 40-40 38-44 26C-47 14-36 6-28 12C-20 18-25 29-32 27Z', '#f08f48', { marks() { oval(-28, 26, 9, 6, '#fff1dc'); } });
        line('M-33 27C-27 28-24 20-29 17C-33 15-37 19-35 22', K, 2.6);
      },
      marks() {
        fill('M2 3C8 0 14 8 22 6C30 3 36-2 50-2V40H-50V-2C-32-2-26 3-18 6C-10 8-4 0 2 3Z', '#fff1dc');
        oval(-11, -11.500, 4, 2.5, '#fff1dc', -.2); oval(15, -11.500, 4, 2.5, '#fff1dc', .2);
      },
      neck() { bandana('#2f9f8f', '#fff1dc'); },
      stickArt() {
        at(2, 14.5, -.06, 1, () => {
          tube('M20-1L25-7', 3, '#a8693c');
          tube('M-30 1.500Q0-1.500 32 0', 4.8, '#b87745');
          line('M-22 .500L-12-.300M8-.800L18-.600', '#8e5530', 1.6);
          oval(32, 0, 1.6, 2.2, '#f2cf9b');
          fill('M24-8C24-14 30-15 33-13C32-8 28-6 24-8Z', '#6cbf4b'); line('M24-8C24-14 30-15 33-13C32-8 28-6 24-8Z', K, 2);
        });
      },
    },

    captain: { // golden retriever and Labrador mix: deep gold coat, cream face and chest, feathered tail
      dog: 1, head: HEAD.dog, ear: 'flop', fur: '#f2b45c', earCol: '#cf8538', belly: '#fff0d0', tongue: 1, throws: 1, glow: '#7a4632',
      back() { blob('M-14 14C-26 20-40 32-45 41Q-37 39-32 43Q-24 39-16 43Q0 39 16 43Q24 39 31 43C32 32 24 20 14 14Z', '#ec4a36', { off: 3, marks() { line('M-20 22Q-30 32-32 44M20 22Q25 32 24 44', '#c93626', 2.6); } }); },
      tail() { blob('M-11 37C-22 42-38 38-46 24C-48 18-44 17-41 18C-44 11-37 9-34 14C-31 8-25 13-26 18C-24 23-18 26-10 28Z', '#dd9a45'); },
      marks() { oval(2, 15, 18, 11, '#fff0d0'); fill('M2-26C5-26 5-14 9-6H-5C-1-14-1-26 2-26Z', '#ffd79a'); line('M-34 15Q-30 18-31 22M38 15Q34 18 35 22', '#cf8538', 2.6); },
      bodyMarks() { oval(0, 24, 12, 13, '#fff0d0'); },
      mask() {
        const m = 'M2-6C9-12 23-13 31-7C30 3 26 10 17 10C9 10 6 4 2 4C-2 4-5 10-13 10C-22 10-26 3-27-7C-19-13-5-12 2-6Z';
        blob(m, '#2fa3b5', { off: 2, lw: 2.6 });
        oval(-12.5, 0, 8.8, 9, '#fffaf0'); oval(16.500, 0, 8.8, 9, '#fffaf0');
      },
      ey: 0,
      neck() { blob('M-18 14Q0 25 18 14L19 20Q0 31-19 20Z', '#ec4a36', { off: 1.6, lw: 2.6 }); blob(starD(0, 29, 7, .55), '#ffd45e', { off: 1.6, lw: 2.4 }); },
      prop() { blob(starD(30, 29, 12, .55, 5, .2), '#ffd45e', { off: 2.4, lw: 2.8 }); },
    },
    luna: { // tilapia tabby: gray brown with dark fish stripes, white muzzle and chest
      head: HEAD.cat, ear: 'cat', fur: '#bda68b', earIn: '#f0b5a4', belly: '#fff6e6', paw: '#fff6e6', iris: '#c3d95c', lash: 1, nose: '#ff8f97',
      back() { blob('M-13 13C-24 20-31 32-33 42Q-16 38 0 42Q16 38 29 42C28 32 23 20 13 13Z', '#2e8391', { off: 3 }); },
      tail() { catTail('#bda68b'); line('M-27 34.500L-24 41M-35.500 32L-31 37.500M-41.500 25L-35 24.500M-43 17L-38 14.500', TILAPIA, 3.6); line('M-43.400 12L-43 9', TILAPIA, 7); },
      marks() {
        oval(-5, 14.500, 9, 8, '#fff6e6'); oval(9, 14.500, 9, 8, '#fff6e6');
        line('M2-33V-15M-7-33L-5-17M11-33L9-17', TILAPIA, 4);
        line('M-38-6L-28-3.500M-39 1L-28.500 2M-38 9L-29.500 7M39-6L32-3.500M40 1L32.500 2M39 9L33 7', TILAPIA, 3.4);
      },
      bodyMarks() { line('M-22 24L-13 26M-23 30L-13 31M-22 36L-13 36M22 24L13 26M23 30L13 31M22 36L13 36', TILAPIA, 3); },
      neck() { blob('M-17 15Q0 25 17 15L19 21Q0 33-19 21Z', '#2e8391', { off: 1.6, lw: 2.6 }); blob('M2.500 24A5 5 0 1 0 5 32A6.200 6.200 0 0 1 2.500 24Z', '#ffd45e', { off: 1, lw: 2.2 }); },
      hat() {
        at(1, -26, .1, 1, () => {
          blob('M-15 0C-12-12-6-22 3-28C10-31 19-27 19-20C14-22 12-20 13-15Q15-7 16 0Z', '#2e8391', { marks() { fill(starD(-1, -11, 4.6), '#ffd45e'); oval(8, -19, 1.5, 1.5, '#ffe9a8'); oval(9, -5.500, 1.3, 1.3, '#ffe9a8'); oval(-8.500, -4, 1.2, 1.2, '#ffe9a8'); } });
          blob('M-27 4C-29-2-18-4-14-3Q0 1 15-3C20-4 30-2 28 4C22 9 12 8 0 8C-12 8-22 9-27 4Z', '#3a9aa8', { off: 2 });
          line('M-14-1.500Q0 3 15-1.500', '#ffd45e', 3);
          blob(ovalD(20, -18, 3.6, 3.6), '#ffd45e', { off: 1, lw: 2.2 });
        });
      },
      prop() {
        tube('M23 40L31 19', 3, '#b87745');
        blob('M36-1C24-2 19 12 28 18C35 22 43 18 44 11C39 14 33 12 32 7C32 3 34 0 36-1Z', '#ffdf70', { off: 2.2, lw: 2.8 });
        fill(starD(40, 4, 3.6), '#ffd45e'); line(starD(40, 4, 3.6), K, 1.6);
      },
    },
    bark: {
      dog: 1, wide: 1, head: HEAD.dog, ear: 'tuck', fur: '#a8a39f', earCol: '#827c7a', suit: '#cfd9de', paw: '#a8a39f', noBlush: 1, ey: 0, my: -1, blade: 1,
      tail() { blob(ovalD(-26, 30, 6.500, 6), '#a8a39f', { off: 1.6 }); },
      marks() { },
      mouth(mode) { // big schnauzer beard and mustache
        blob('M-20 9C-25 14-23 20-18 21C-17 26-10 28-7 26Q0 32 7 26C10 28 17 26 18 21C23 20 25 14 20 9C12 4 6 6 0 8C-6 6-12 4-20 9Z', '#f7f3ec', { off: 2.4, lw: 2.8 });
        line('M-12 19V22M-4 22V26M5 22V26M12 19V22', '#d6cdc4', 2);
        if (mode) { fill('M-6 13Q0 15 6 13C6 20 3 21.500 0 21.500C-3 21.500-6 20-6 13Z', '#8e2f35'); oval(0, 20, 3.6, 2, '#ff8b8b'); }
        else line('M-7 14Q-3.500 17 0 13.500Q3.500 17 7 14', K, 2.2);
      },
      brows() { for (const s of [-1, 1]) at(2 + s * 14.5, -9.5, s * .22, 1, () => blob('M-9 2C-9-3-3-5 0-4C5-5 9-2 9 2C6 4.500 4 2.500 1 4C-2 2.500-6 5-9 2Z', '#f7f3ec', { off: 1, lw: 2.3 })); },
      bodyMarks() { line('M0 20V44M-14 32Q0 38 14 32', '#a9b8bf', 2.4); },
      hat() {
        blob('M-3-43C-4-54 6-57 11-54C21-55 25-46 20-40C18-45 14-45 10-43Q4-40-3-43Z', '#ec4a36', { off: 2.4 });
        blob('M-32-8C-37-32-18-44 1-44C20-44 39-32 34-8C30-6 28-9 26-13Q1-22-24-13C-26-9-28-6-32-8Z', '#d5e0e5', { sh: 'rgba(70,100,120,.3)', marks() { oval(-13, -34, 9, 3.6, '#fff', -.5); } });
        blob('M-25-13Q1-23 27-13L28-18.500Q1-29-26-18.500Z', '#ffd45e', { off: 1.4, lw: 2.4 });
        blob('M-3.500-44H5.500L4.500-24H-2.500Z', '#ffd45e', { off: 1.4, lw: 2.4 });
        for (const x of [-27, 29]) blob(ovalD(x, -14, 3.2, 3.2), '#ffd45e', { off: 1, lw: 2.2 });
      },
      front() {
        blob('M-36 21Q-24 16-11 21C-10 33-15 41-23.500 44.500C-32 41-37 33-36 21Z', '#4bb3d8', { off: 2.4, lw: 2.8, marks() { fill('M-24 14H-8V46H-24Z', '#fff3e2'); } });
        at(-23.500, 30, 0, .62, () => blob('M0 6C-6 6-8 2-4-1C-3-4 3-4 4-1C8 2 6 6 0 6Z', '#ffd45e', { off: 0, lw: 2.6 }));
      },
      prop() {
        at(29, 33, .32, 1, () => {
          blob('M-4-3V-27L0-33L4-27V-3Z', '#eef5f8', { off: 1.6, lw: 2.6, sh: 'rgba(70,100,120,.35)' });
          blob('M-9-5H9V0H-9Z', '#ffd45e', { off: 1.2, lw: 2.4 });
          blob('M-2.500 0H2.500V7H-2.500Z', '#b0603c', { off: .8, lw: 2.2 });
        });
      },
    },
    shadow: {
      head: HEAD.cat, ear: 'cat', fur: '#4a5a63', line: '#2b2228', suit: '#4a5a63', belly: null, iris: '#a4ec8c', noBlush: 1, throws: 1, ey: 0, earIn: '#f2b28c', noMouth: 1, lid: 1,
      back() { // headband tails
        blob('M-28-14C-38-19-43-12-50-15C-49-8-44-4-38-6C-42-2-46 0-48 3C-40 6-32 0-28-8Z', '#ec4a36', { off: 2, lw: 2.8 });
      },
      tail() { catTail('#4a5a63', '#f2c79a', '#2b2228'); },
      marks() {
        fill('M-27-7C-15-11 19-11 31-7C34 3 28 11 18 11C8 11-4 11-14 11C-24 11-30 3-27-7Z', '#f7cfa2');
        line('M-27-7C-15-11 19-11 31-7C34 3 28 11 18 11C8 11-4 11-14 11C-24 11-30 3-27-7Z', '#2b2228', 2.2);
        line('M2-9V-4M-3-9V-6M7-9V-6', '#d9935a', 2.4);
        oval(-14, -25, 11, 4, 'rgba(255,255,255,.12)', -.4);
      },
      hat() {
        blob('M-34.500-15Q0-26 34.500-15L35-7Q0-18-35-7Z', '#ec4a36', { off: 1.6, lw: 2.8 });
        blob('M-10-21.500Q2-24 14-21.500L13.500-12Q2-14.500-9.500-12Z', '#dfe8ec', { off: 1.5, lw: 2.4, sh: 'rgba(70,100,120,.35)' });
        at(2, -17.5, 0, .5, () => fill('M0 6C-6 6-8 2-4-1C-3-4 3-4 4-1C8 2 6 6 0 6Z', '#4a5a63'));
      },
      neck() {
        blob('M-15 24C-24 28-30 26-36 32C-33 36-28 36-25 34C-26 38-29 40-31 42C-22 43-14 36-9 28Z', '#ec4a36', { off: 2, lw: 2.8 });
        blob('M-20 12Q0 24 20 12L22 22Q0 37-22 22Z', '#ec4a36', { off: 2.4, lw: 2.8, marks() { line('M-14 24Q0 31 15 23', '#c93626', 2.2); } });
      },
      prop() {
        at(30, 28, .3, 1, () => { blob(starD(0, 0, 13.5, .36, 4), '#e4edf1', { off: 2, lw: 2.8, sh: 'rgba(70,100,120,.4)' }); oval(0, 0, 2.4, 2.4, K); });
      },
    },
    queen: {
      head: HEAD.rag, ear: 'cat', fur: '#fff6ea', earCol: '#a87c66', earIn: '#ffc4b4', belly: '#fff6ea', paw: '#fff', iris: '#4fb0f2', lash: 1, nose: '#f2858a',
      back() { blob('M-14 13C-28 20-37 32-40 43Q-20 39 0 43Q20 39 36 43C34 32 26 20 14 13Z', '#ec4a36', { off: 3, marks() { line('M-42 42.500Q-20 38 0 42Q20 38 38 42.500', '#ffd45e', 5); } }); },
      tail() { fluffTail('#a87c66'); },
      marks() { fill('M2-22C5-14 11-10 21-10C32-9 33 5 26 10C20 13 12 8 7 3Q2-6-3 3C-8 8-16 13-22 10C-29 5-28-9-17-10C-7-10-1-14 2-22Z', '#d5ab93'); fill('M-10-34L-7-24M14-34', '#d5ab93'); },
      neck() {
        blob('M-20 14Q-23 22-18 24Q-15 29-10 28Q-5 33 0 30.500Q5 33 10 28Q15 29 18 24Q23 22 20 14Q0 25-20 14Z', '#fffdf8', { off: 2, lw: 2.8 });
        for (const [x, y] of [[-14.500, 21.500], [-7.500, 25.500], [8, 25.500], [15, 21.500]]) oval(x, y, 1.3, 2, K);
        blob('M0 24L4.500 28L0 33.500L-4.500 28Z', '#4bb3d8', { off: 1.4, lw: 2.3 });
      },
      hat() {
        blob('M-18-26L-22-45L-10.500-37L1-52L12.500-37L24-45L20-26Q1-20-18-26Z', '#ffd45e', { off: 2.6, marks() { line('M-20-28Q1-22 22-28', '#f0b030', 3); } });
        for (const [x, y] of [[-22, -45.500], [1, -51], [24, -45.500]]) blob(ovalD(x, y, 3.2, 3.2), '#fff', { off: 1, lw: 2.2 });
        blob(ovalD(1, -32, 3.8, 4.2), '#ec4a36', { off: 1.2, lw: 2.2 });
        oval(-10, -30.5, 2, 2, '#3cb6a8'); oval(12, -30.5, 2, 2, '#3cb6a8');
      },
      prop() {
        tube('M23 41L30 20', 3.2, '#ffd45e');
        blob('M31.500 22C22 17 20 8 26 6C29 5 32 7 33 10C35 7 39 6 41 9C45 14 39 21 31.500 22Z', '#ff6a7a', { off: 2, lw: 2.8 });
        oval(27, 10.5, 1.7, 2.2, 'rgba(255,255,255,.85)', .5);
      },
    },
    maple: {
      dog: 1, head: HEAD.dog, ear: 'flop', fur: '#a65a34', earCol: '#7c3f26', belly: '#e9a869', paw: '#e9a869', glow: '#8a4a30', throws: 1,
      tail() { tube('M-13 36C-25 38-36 32-43 20', 5, '#a65a34'); },
      marks() { oval(2, 14, 17, 11, '#e9a869'); oval(-12, -10.500, 4, 2.400, '#e9a869'); oval(16, -10.500, 4, 2.400, '#e9a869'); },
      hat() { at(5, -31, .25, 1, () => { blob('M0 2C-9 3-13-2-19-3C-15-7-17-11-19-15C-13-14-10-16-8-22C-4-19-1-20 3-25C5-19 8-18 13-18C11-13 12-10 16-6C10-5 7 1 0 2Z', '#f0903a', { off: 2, lw: 2.8 }); line('M1 1L-1-14M0-5L-8-10M0-6L7-11M1 1L3 6', '#b4501f', 2.200); }); },
      neck() { bandana('#e8b53a', '#fff6e2'); },
      prop() { blob(ovalD(31, 30, 11, 11), '#f4604d', { off: 2.600, marks() { fill('M18 26Q31 20 44 26V33Q31 27 18 33Z', '#fff6e6'); fill(starD(31, 28, 4.500), '#ffd45e'); } }); },
    },
    cleo: {
      head: HEAD.cat, ear: 'big', fur: '#f4cdb8', earIn: '#f0a08f', belly: '#fbe0d0', iris: '#58c9a4', lash: 1, nose: '#e0787a', blushY: 11,
      tail() { tube('M-12 36C-30 40-42 34-40 24C-39 18-46 14-41 8', 4.600, '#f4cdb8'); },
      marks() { line('M-8-25Q2-21 12-25M-5-19.500Q2-16.500 9-19.500M2-15V-11', '#d9a18c', 2.400); line('M-31 9Q-27 11-26 15M34 9Q31 11 30 15', '#d9a18c', 2); },
      hat() {
        blob('M-33-13Q0-29 34-13L34-7Q0-22-33-7Z', '#ffd45e', { off: 1.500, lw: 2.600, marks() { for (const x of [-26, -15, 17, 28]) line(`M${x}-30V0`, '#2ba39b', 3.200); } });
        blob('M-5-20C-6-30 0-34 2-34C6-34 9-29 7-20Q1-16-5-20Z', '#ffd45e', { off: 1.300, lw: 2.500 }); blob(ovalD(1.500, -25, 2.800, 3.200), '#ec4a36', { off: .800, lw: 1.800 });
      },
      neck() { blob('M-18 14Q0 25 18 14L23 23Q0 41-23 23Z', '#ffd45e', { off: 2, lw: 2.700, marks() { line('M-20 19Q0 32 20 19', '#2ba39b', 3.600); line('M-21 25Q0 39 21 25', '#ec4a36', 2.400); } }); },
      prop() { tube('M26 42L30 31', 3.600, '#d99a35'); blob(ovalD(33, 21, 12, 12), '#ffd45e', { off: 2 }); blob(ovalD(33, 21, 7.600, 7.600), '#fff8d8', { off: 1.600, lw: 2 }); line('M30 23L36 16', '#fff', 2.400); },
    },
    clover: {
      dog: 1, head: HEAD.dog, ear: 'tuck', fur: '#4d444b', line: '#2b1a20', earCol: '#3d353b', belly: '#fffaf2', paw: '#fffaf2', eyeLine: '#ffe48a', glow: '#a06a40', tongue: 1, throws: 1,
      tail() { blob('M-11 38C-24 43-42 41-46 27C-49 15-43 6-37 8C-30 10-33 21-25 25Z', '#4d444b', { line: '#2b1a20', marks() { oval(-42, 9, 11, 10, '#fffaf2'); } }); },
      marks() { fill('M2-34C8-34 6-20 7-11C9 0 21 2 24 9C28 20 14 24 2 24C-12 24-24 20-20 9C-16 2-5 0-3-11C-2-20-4-34 2-34Z', '#fffaf2'); },
      bodyMarks() { oval(0, 22, 13, 15, '#fffaf2'); },
      neck() { bandana('#f4604d', '#ffd9cf'); },
      hat() {
        blob('M-19-22C-20-40-9-46 1-46C12-46 22-40 21-22Z', '#f7cf6b', { marks() { line('M-24-36Q1-42 26-36M-24-29Q1-35 26-29', '#dfa63c', 2); line('M-22-25Q1-31 24-25', '#2ba39b', 6); } });
        blob('M-40-14C-36-23-22-24-19-23Q1-29 21-23C26-24 39-23 42-14C30-14 20-19 1-19C-18-19-28-14-40-14Z', '#f7cf6b', { off: 2 });
        at(-15, -26, -.2, .8, () => { for (const [x, y] of [[-3, -3], [3, -3], [0, 3]]) blob(ovalD(x, y, 3.600, 3.600), '#7ccb58', { off: .8, lw: 2 }); });
      },
      prop() { at(31, 30, .6, 1, () => { blob('M-3-9C-9-15-8-19-4-17C-4-23 4-23 4-17C8-19 9-15 3-9Z', '#77c050', { off: 1.500, lw: 2.400 }); blob('M-7-8C-4-11 4-11 7-8C8 0 4 12 0 13C-4 12-8 0-7-8Z', '#ff9a3d', { off: 2, lw: 2.700 }); line('M-5-2H-1M1 3H4', '#d96f1c', 1.800); }); },
    },
    toffee: {
      head: HEAD.cat, ear: 'fold', fur: '#e9b98c', earCol: '#d59f6e', belly: '#fff0dc', iris: '#f2a33c', nose: '#d9707a',
      tail() { catTail('#e9b98c', '#fff0dc'); },
      marks() { oval(-5.500, 14, 9, 7.500, '#fff0dc'); oval(9.500, 14, 9, 7.500, '#fff0dc'); line('M2-33V-21M-6-33L-4.500-24M10-33L8.500-24', '#c98b56', 3.600); },
      hat() { at(21, -30, .35, .95, () => { // a wrapped candy
        blob('M-8 0L-19-8L-17 0L-19 8Z', '#ff9db0', { off: 1.200, lw: 2.500 }); blob('M8 0L19-8L17 0L19 8Z', '#ff9db0', { off: 1.200, lw: 2.500 });
        blob(ovalD(0, 0, 9.500, 8.500), '#ff6a7a', { off: 1.800, lw: 2.700, marks() { line('M-6-12Q0 0-6 12M2-12Q8 0 2 12', '#fff', 3); } }); }); },
      neck() { collar('#7fd0c4', '#fff'); },
      prop() {
        blob('M18 27Q31 23 44 27Q43 41 37 43H25Q19 41 18 27Z', '#c9d6da', { off: 2.400, sh: 'rgba(70,100,120,.35)' });
        blob('M17 25C22 20 40 20 45 25C46 29 41 30 40 35C39 38 35 38 35 34C34 30 29 33 28 30C24 32 17 30 17 25Z', '#c9702a', { off: 1.500, lw: 2.700 }); line('M23 25Q29 23 35 24', '#f5b46c', 2.200);
      },
    },
    tinker: {
      dog: 1, wide: 1, head: HEAD.bull, ear: 'bat', fur: '#d9b08f', earCol: '#d9b08f', earIn: '#f6b7a6', belly: '#f0d4bb', suit: '#4f9fb8', paw: '#d9b08f', ex: 16, my: -1.500, blushY: 8, ey: 0,
      tail() { blob(ovalD(-25, 33, 5.500, 5), '#d9b08f', { off: 1.400 }); },
      marks() { fill('M2-1C9-3 19 3 20 11C21 20 11 24 2 24C-9 24-18 20-17 11C-16 3-6-3 2-1Z', '#5e4a4a'); line('M-4-20Q2-16 8-20', '#b98d6b', 2.400); },
      mouthLine: '#2b1a20',
      bodyMarks() { fill('M-13 12H13V26H-13Z', '#f0d4bb'); line('M-15 27H15', K, 2.400); line('M-15 12V27M15 12V27', '#3b839a', 5); },
      neck() { for (const x of [-14, 14]) blob(ovalD(x, 27, 2.800, 2.800), '#ffd45e', { off: .800, lw: 2 }); },
      hat() {
        line('M-34-13Q0-25 36-13', '#8a5a3c', 6);
        for (const x of [-12, 15]) { blob(ovalD(x, -23, 10, 9), '#ffd45e', { off: 1.600, lw: 2.700 }); blob(ovalD(x, -23, 6.400, 5.800), '#aee6f2', { off: 1.200, lw: 2 }); line(`M${x - 3}-22L${x + 1}-26`, '#fff', 2.200); }
      },
      prop() { at(31, 27, -.2, 1, () => {
        blob('M-13-6H6V8H-13Q-16 1-13-6Z', '#f4604d', { off: 2, lw: 2.700 }); blob('M5-9H15V11H5Z', '#c9d6da', { off: 1.500, lw: 2.600 });
        blob('M-9-13H1L-1-5H-7Z', '#ffd45e', { off: 1, lw: 2.400 }); blob(ovalD(-4, -15, 5.500, 5.500), '#c9e85a', { off: 1.200, lw: 2.300 }); }); },
    },
    pearl: {
      head: HEAD.rag, ear: 'cat', fur: '#fffdf8', earCol: '#e88f4e', belly: '#fff', iris: '#4fb0f2', nose: '#f2858a', lash: 1,
      tail() { fluffTail('#e88f4e'); },
      marks() { fill('M4-34C6-22 12-17 20-16C28-15 34-14 44-12V-40H4Z', '#e88f4e'); fill('M0-34C-2-22-8-17-16-16C-24-15-30-14-44-12V-40H0Z', '#e88f4e'); },
      hat() {
        line('M-33-14Q1-26 35-14', '#2e8391', 5);
        blob('M-19-31H21C26-31 27-17 21-15C14-13 6-13 1-18C-4-13-12-13-19-15C-25-17-24-31-19-31Z', '#ff9d8a', { off: 1.800, lw: 2.700 });
        blob('M-16-27.500H18C21-27.500 21-20 18-19C12-17.500 6-18 1-22.500C-4-18-10-17.500-16-19C-19-20-19-27.500-16-27.500Z', '#aee6f2', { off: 1.400, lw: 2 }); line('M-13-22L-9-26M9-21L14-26', '#fff', 2.200);
        tube('M29-14C36-20 36-34 33-46', 4, '#ffd45e');
      },
      front() { // swim ring
        blob('M-26 27C-26 20-13 24 0 24C13 24 26 20 26 27C27 37 14 41 0 41C-14 41-27 37-26 27Z', '#fff', { off: 2.200, lw: 2.800, marks() { for (const x of [-22, -5, 13]) fill(`M${x} 18H${x + 9}L${x + 7} 44H${x - 2}Z`, '#f4604d'); } });
      },
      prop() { blob('M31 40C20 37 17 26 22 20C25 24 27 18 31 17C35 18 37 24 40 20C45 26 42 37 31 40Z', '#ffc2cf', { off: 2.200, lw: 2.700 }); line('M31 38V22M31 38L25 25M31 38L37 25', '#ef8597', 2); },
    },
    cinder: {
      dog: 1, wide: 1, head: HEAD.dog, ear: 'tuck', fur: '#54434a', line: '#2b1a20', earCol: '#453640', belly: '#d98a4a', paw: '#d98a4a', eyeLine: '#ffe48a', glow: '#a35a2c', throws: 1,
      tail() { blob(ovalD(-26, 31, 6, 5.500), '#54434a', { off: 1.400, line: '#2b1a20' }); },
      marks() { fill('M2 4C9 1 23 3 26 11C27 21 14 24 2 24C-12 24-23 21-22 11C-19 3-5 1 2 4Z', '#d98a4a'); oval(-12, -11, 4.200, 2.800, '#d98a4a'); oval(16, -11, 4.200, 2.800, '#d98a4a'); },
      bodyMarks() { oval(-9, 20, 7, 5, '#d98a4a', .400); oval(9, 20, 7, 5, '#d98a4a', -.400); },
      neck() { bandana('#ff8a2a', '#ffe08a'); },
      hat() { blob('M-9-28C-15-37-9-41-7-37C-9-46 0-47 1-52C7-48 5-43 9-44C16-41 14-32 11-28Q1-23-9-28Z', '#ff7a33', { off: 2, lw: 2.800 }); fill('M-4-28C-7-34-2-36 1-41C5-36 9-34 6-28Q1-26-4-28Z', '#ffd45e'); },
      prop() { at(33, 26, .35, 1, () => { line('M0 8V20', K, 5); line('M0 8V20', '#e2b184', 2); blob('M-6-8H6V10H-6Z', '#4fc3bb', { off: 1.600, lw: 2.600, marks() { line('M-9 6L9-6M-9 14L9 2', '#fff', 3); } }); blob('M-9-7L0-20L9-7Q0-10-9-7Z', '#ec4a36', { off: 1.500, lw: 2.600 }); }); },
    },
    nova: {
      head: HEAD.cat, ear: 'cat', fur: '#b9a7cf', earIn: '#ffc4d0', belly: null, suit: '#fbf7f2', paw: '#ff9d8a', iris: '#ffd53d', nose: '#e0708a', throws: 1,
      back() { blob('M-24 14H-10V38H-24Q-28 26-24 14Z', '#c9d6da', { off: 1.600, lw: 2.700, sh: 'rgba(70,100,120,.35)' }); },
      tail() { catTail('#fbf7f2', '#ff9d8a'); },
      marks() { oval(-5.500, 14, 8.500, 7, '#d3c6e2'); oval(9.500, 14, 8.500, 7, '#d3c6e2'); fill(starD(2, -21, 6, .5), '#fff3c4'); },
      bodyMarks() { line('M-20 36Q0 41 20 36', '#ff9d8a', 3); },
      neck() { blob('M-19 15Q0 27 19 15L20 21Q0 34-20 21Z', '#c9d6da', { off: 1.600, lw: 2.600 }); blob(ovalD(0, 31, 4.200, 4.200), '#4fc3bb', { off: 1, lw: 2.200 }); },
      hat() { oval(0, -13, 41, 37, 'rgba(190,235,250,.18)'); line(ovalD(0, -13, 41, 37), K, 6.500); line(ovalD(0, -13, 41, 37), '#e8f6fb', 2.600); line('M-31-27Q-25-38-14-43M-34-19L-34.500-16', '#fff', 4); },
      prop() { blob('M22 32C20 24 26 18 33 19C41 19 45 27 42 34C39 41 24 42 22 32Z', '#b58a78', { off: 2.200, lw: 2.700 }); oval(29, 27, 3, 2.400, '#8a6357'); oval(37, 33, 2.600, 2.200, '#8a6357'); oval(30, 36, 1.800, 1.500, '#8a6357'); },
    },

    sue: {
      head: HEAD.fluffy, ear: 'cat', fur: '#c07a45', belly: '#f6dcb8', suit: '#35608c', paw: '#c07a45', iris: '#7fd36a', my: -4, ey: 2, ex: 15.500, blushY: 12, throws: 1,
      tail() { fluffTail('#c07a45', '#f6dcb8'); },
      marks() { oval(2, 14, 15, 9, '#f6dcb8'); line('M-40 2L-31 2M-39 8L-31 7M44 2L35 2M43 8L35 7', '#8c4f28', 3.200); },
      mask() { line('M-36-16L30 14', '#2b1a20', 3); blob('M-22-8Q-13-12-4-6Q-3 8-12 11Q-23 9-22-8Z', '#3a2b33', { off: 1.600, lw: 2.400, line: '#2b1a20' }); fill(starD(-13, 0, 4.200, .500), '#fff3dc'); },
      bodyMarks() { fill('M-5 8H5L7 44H-7Z', '#fff6ea'); line('M-6 16V42M6 16V42', '#ffd45e', 2.400); },
      neck() { blob('M-18 15Q0 26 18 15L19 21Q0 33-19 21Z', '#ec4a36', { off: 1.600, lw: 2.600 }); },
      hat() {
        blob('M-36-14C-42-30-28-34-20-32C-16-46-6-52 1-52C9-52 18-46 22-32C31-34 44-30 38-14Q1-32-36-14Z', '#4a3440', { off: 2.400, line: '#2b1a20' });
        line('M-35-17Q1-35 37-17', '#ffd45e', 3);
        oval(1, -39, 6, 5.400, '#fff6ea'); line('M-3-33H5', '#fff6ea', 4); oval(-1.500, -39, 1.500, 1.800, '#4a3440'); oval(3.500, -39, 1.500, 1.800, '#4a3440');
      },
      prop() { line('M36 20C39 16 43 17 42 12', K, 4.600); line('M36 20C39 16 43 17 42 12', '#e2b184', 2); fill(starD(42, 11, 4.500, .450), '#ffb52e'); blob(ovalD(31, 30, 11, 11), '#5a5560', { off: 2.400, lw: 2.800 }); oval(27, 26, 3, 2.200, 'rgba(255,255,255,.6)', -.600); },
    },
    miso: {
      dog: 1, wide: 1, head: HEAD.fluffy, ear: 'shiba', fur: '#fffdf8', earIn: '#ffd9cf', belly: '#fff', suit: '#fff6ea', paw: '#fffdf8', tongue: 1, my: -2, ey: 0, glow: '#7a4632',
      tail() { blob('M-12 36C-22 40-40 38-44 26C-47 14-36 6-28 12C-20 18-25 29-32 27Z', '#fffdf8'); line('M-33 27C-27 28-24 20-29 17', '#e2d3c4', 2.600); },
      marks() { line('M-34 8Q-31 11-32 15M37 8Q34 11 35 15M-3-29Q0-24-1-20M7-29Q5-24 6-20', '#e6d6c6', 2.200); },
      bodyMarks() { fill('M-13 20H13V46H-13Z', '#f4604d'); line('M-13 20V44M13 20V44', K, 2); },
      neck() { blob('M-18 14Q0 25 18 14L19 21Q0 33-19 21Z', '#f4604d', { off: 1.600, lw: 2.600 }); blob('M3 26L13 36L6 40L-1 29Z', '#f4604d', { off: 1.200, lw: 2.400 }); },
      hat() {
        blob('M-19-26C-34-28-32-46-19-45C-17-56-3-58 1-52C6-58 20-56 21-45C34-46 36-28 21-26Z', '#fff', { off: 2.600, marks() { line('M-8-40V-30M1-42V-30M10-40V-30', '#dccfc4', 2.200); } });
        blob('M-20-30Q1-36 22-30L21-19Q1-26-19-19Z', '#fff', { off: 1.600, lw: 2.700 });
      },
      prop() {
        blob('M16 27H46C46 38 40 43 31 43C22 43 16 38 16 27Z', '#4bb3d8', { off: 2.200, lw: 2.800, marks() { line('M16 34Q31 38 46 34', '#fff', 2.400); } });
        blob('M15 27C18 20 44 20 47 27Q31 31 15 27Z', '#ffcf6b', { off: 1.200, lw: 2.600 }); line('M20 26Q24 22 28 26Q32 22 36 26Q40 23 43 26', '#e79c22', 1.800);
        blob(ovalD(37, 21, 5, 4.200), '#fff', { off: .800, lw: 2.200 }); oval(37, 21, 2, 1.800, '#ffab2e');
      },
    },
    puff: {
      dog: 1, head: HEAD.dog, ear: 'pom', fur: '#f7c3a6', earCol: '#ee9f80', belly: '#fff', suit: '#fbf9f6', paw: '#f7c3a6', ey: 0,
      tail() { tube('M-13 36Q-26 36-34 27', 4.600, '#f7c3a6'); blob('M-34 30C-42 33-47 25-43 20C-45 13-36 9-32 14C-25 13-23 22-28 25C-28 30-31 32-34 30Z', '#ee9f80', { off: 2 }); },
      marks() { oval(2, 14, 15, 9.500, '#fbdccb'); },
      mask() { for (const x of [-12.500, 16.500]) { oval(x, 1, 11, 11, 'rgba(210,240,250,.55)'); line(ovalD(x, 1, 11, 11), K, 3.400); line(ovalD(x, 1, 11, 11), '#8a5ac0', 1.200); } line('M-1.500 0Q2-3 5.500 0', K, 3); },
      bodyMarks() { line('M0 24V44', '#cdbfb4', 2.400); fill('M-13 30H-5V37H-13Z', '#e6ddd4'); line('M-10 27V32', '#ec4a36', 2.600); },
      neck() { blob('M-14 17Q0 26 14 17L4 27L0 24L-4 27Z', '#fff', { off: 1, lw: 2.400 }); blob('M0 24L-10 19V31Z', '#2ba39b', { off: 1, lw: 2.300 }); blob('M0 24L10 19V31Z', '#2ba39b', { off: 1, lw: 2.300 }); },
      hat() { blob('M-20-21C-31-24-30-37-21-38C-20-49-7-53 0-47C7-54 22-49 22-38C32-37 33-24 22-21C17-15 8-17 1-20C-6-16-15-15-20-21Z', '#ee9f80', { off: 2.800 }); line('M-14-36Q-9-41-5-36M5-40Q10-44 14-38M-6-28Q-1-32 3-28M12-29Q16-32 19-28', '#cf7a5c', 2.200); },
      prop() { at(32, 25, -.1, 1, () => { blob('M-3-14H5V-5L13 11Q14 16 9 16H-7Q-12 16-11 11L-3-5Z', '#e9f7fb', { off: 1.600, lw: 2.700, marks() { fill('M-14 4Q1 0 16 4V20H-14Z', '#5cc9ec'); oval(-3, 9, 2, 2, '#fff'); oval(4, 7, 1.500, 1.500, '#fff'); } }); blob('M-5-17H7V-12.500H-5Z', '#c9d6da', { off: .800, lw: 2.300 }); }); },
    },
    ryu: {
      head: HEAD.cat, ear: 'cat', fur: '#fff3df', earCol: '#4db184', earIn: '#ffe08a', belly: '#ffe6a0', suit: '#4db184', paw: '#fff3df', iris: '#ff9a3d', nose: '#f2747a',
      back() { both(() => blob('M10 18C22 2 38-4 47 0C44 6 46 10 44 16C39 14 36 18 34 23C28 20 24 25 20 30Z', '#ff8a5c', { off: 2.200, lw: 2.700 })); },
      tail() { tube('M-12 35C-28 40-42 34-41 22', 8, '#4db184'); blob('M-41 25L-50 14L-42 15L-40 6L-35 15L-29 16Z', '#ff8a5c', { off: 1.500, lw: 2.600 }); },
      marks() { oval(-5.500, 14, 8.500, 7, '#fff'); oval(9.500, 14, 8.500, 7, '#fff'); fill('M-44-40H48V-6C38-7 34-19 1-19C-32-19-34-7-44-6Z', '#4db184'); line('M-38-5C-32-8-32-19 1-19C34-19 34-8 40-5', K, 2.600); },
      bodyMarks() { line('M-9 26H9M-10 32H10M-9 38H9', '#e8b84e', 2.200); },
      hat() {
        both(() => blob('M9-28C9-39 14-46 21-50C22-43 23-34 18-26Z', '#ffe08a', { off: 1.500, lw: 2.600, marks() { line('M8-35L24-33M10-41L25-39', '#e8b84e', 2); } }));
        blob('M-7-28L-3-37L1-30L5-39L8-28Q1-24-7-28Z', '#ff8a5c', { off: 1.300, lw: 2.500 });
      },
      prop() { blob('M31 42C20 41 18 31 24 25C24 30 28 29 27 22C27 17 31 13 34 11C33 18 41 21 42 30C43 38 38 42 31 42Z', '#ff7a33', { off: 2, lw: 2.700 }); fill('M31 40C25 39 26 33 30 29C31 32 36 31 36 35C36 39 34 40 31 40Z', '#ffd45e'); },
    },
  };

  /* ---------- layers ---------- */
  const paint = {
    tail: p => p.tail(), back: p => p.back(), body: drawBody,
    earL: p => drawEar(p, -1), earR: p => drawEar(p, 1),
    head: p => { drawHead(p); if (p.mask) p.mask(); },
    open: p => drawEyes(p, 'open'), half: p => drawEyes(p, 'half'), shut: p => drawEyes(p, 'shut'), happy: p => drawEyes(p, 'happy'),
    m0: p => muzzle(p, 0), m1: p => muzzle(p, 1), m2: p => muzzle(p, 2),
    hat: p => p.hat(), brows: p => p.brows(), stick: p => p.stickArt(),
    arm: p => drawArm(p, true), arm0: p => drawArm(p, false),
    glow: p => { const q = c.createRadialGradient(0, 0, 6, 0, 0, 60); q.addColorStop(0, p.glowCol); q.addColorStop(.55, p.glowCol); q.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = .95; c.fillStyle = q; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 60, i * TAU / 10, i * TAU / 10 + .38); c.closePath(); c.fill(); } c.globalAlpha = 1; },
  };
  function muzzle(p, mode) {
    if (p.mouth) { c.save(); c.translate(2, p.my || 0); p.mouth(mode); c.restore(); }
    if (p.mouth) { // custom mouth: only the nose is shared
      c.save(); c.translate(2, p.my || 0); oval(0, 6.4, 5.4, 3.9, '#38201f'); oval(-1.6, 5.1, 1.7, .9, 'rgba(255,255,255,.75)'); c.restore();
      if (mode && !p.blade) { c.save(); c.translate(2, 0); fill('M-6 14Q0 11 6 14C6 20 3 21 0 21C-3 21-6 20-6 14Z', '#8e2f35'); oval(0, 19, 3.6, 2, '#ff8b8b'); c.restore(); }
      return;
    }
    drawMouth(p, mode);
  }
  // crop boxes [x, y, w, h] in units so layers stay small
  const FULL = [-60, -62, 120, 118];
  const BOX = {
    tail: [-56, -2, 56, 50], back: [-56, -26, 106, 74], body: [-42, 4, 72, 46], earL: [-54, -58, 56, 82], earR: [-2, -58, 56, 82], head: [-48, -40, 96, 68],
    open: [-26, -14, 58, 30], half: [-26, -14, 58, 30], shut: [-26, -14, 58, 30], happy: [-26, -14, 58, 30], m0: [-26, -2, 56, 36], m1: [-26, -2, 56, 36], m2: [-26, -2, 56, 36],
    hat: [-46, -62, 92, 90], brows: [-26, -20, 58, 20], stick: [-36, -6, 78, 30], arm: [4, -8, 48, 58], arm0: [4, 8, 34, 34],
  };
  const BOX2 = { arm: [-8, -36, 82, 98], hat: [-56, -66, 112, 84], back: [-58, -20, 116, 72], glow: [-60, -60, 120, 120] }; // outfits need more room
  const buckets = new Map(); // bake size -> {map, used}
  let tick = 0;
  const setup = g => { g.lineJoin = g.lineCap = 'round'; };
  function bucket(dev) {
    const n = Math.max(0, Math.ceil(Math.log((dev * 1.15) / 48) / Math.log(1.15)));
    let b = buckets.get(n);
    if (!b) {
      if (buckets.size > 9) { let old, u = Infinity; for (const [k, v] of buckets) if (v.used < u) { u = v.used; old = k; } buckets.delete(old); }
      buckets.set(n, (b = { px: 48 * Math.pow(1.15, n), map: new Map(), used: 0 }));
    }
    b.used = ++tick;
    return b;
  }
  function layer(ctx, k, p, name, b) {
    if (!b) { c = ctx; paint[name](p); return; }
    const L = p.look, own = L && (name === 'glow' || name === 'arm' || (name === 'hat' && L.t > 1) || (name === 'back' && L.t > 2)), key = (own ? L.v : k) + name, box = own ? BOX2[name] : BOX[name] || FULL;
    let im = b.map.get(key);
    if (!im) {
      const u = b.px / 100;
      im = document.createElement('canvas');
      im.width = Math.ceil(box[2] * u); im.height = Math.ceil(box[3] * u);
      const g = im.getContext('2d');
      setup(g); g.scale(im.width / box[2], im.height / box[3]); g.translate(-box[0], -box[1]);
      c = g; paint[name](p);
      b.map.set(key, im);
    }
    ctx.drawImage(im, box[0], box[1], box[2], box[3]);
  }

  function cushion(ctx, lv) {
    c = ctx;
    const gold = lv > 2, d = 'M-30 33Q0 29 30 33C39 33 43 37 43 42C43 48 38 51 29 51Q0 54-29 51C-38 51-43 48-43 42C-43 37-39 33-30 33Z';
    blob(d, gold ? '#ec4a36' : '#ffd873', { off: 2.4, lw: 2.8, marks() {
      oval(-4, 36, 27, 3.2, gold ? '#ff7a66' : '#fff0b8');
      if (gold) line('M-42 43.500Q0 49.500 42 43.500', '#ffd45e', 3.4); } });
    if (gold) for (const s of [-1, 1]) blob(ovalD(s * 43, 42, 3.9, 3.9), '#ffd45e', { off: 1.2, lw: 2.3 });
  }
  paint.cush2 = () => cushion(c, 2); paint.cush3 = () => cushion(c, 3);
  BOX.cush2 = BOX.cush3 = [-50, 26, 100, 30];

  /* ---------- posing ---------- */
  const spin = (ctx, x, y, a) => { ctx.translate(x, y); ctx.rotate(a); ctx.translate(-x, -y); };
  const dressed = new Map(), calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function dress(k, v) { // the plain pet with the weapon, headgear and back piece of its path
    let p = dressed.get(v);
    if (!p) { const L = TP.look(v); p = L ? Object.assign({}, CAST[k], L.cast, { look: L, glowCol: L.col }) : CAST[k]; dressed.set(v, p); }
    return p;
  }
  function pose(ctx, k, p, b, o, ph) {
    const still = !!o.still, t = still ? 0 : (o.t || 0) + ph, sleepy = !!o.sleepy;
    const a = Math.max(0, Math.min(1, o.atk || 0)), hop = Math.sin(Math.PI * a), kind = TP.def(k).kind;
    const look = p.look, move = look ? (calm.matches && look.move === 'spin' ? 'cast' : look.move) : '', barky = kind === 'pulse' && !p.blade && !look, howl = p.howl && a > .12;
    const slow = sleepy || p.idle === 'half';
    const br = still ? 0 : Math.sin(t * (slow ? 1.5 : 2.6)); // breathing
    const L = n => layer(ctx, k, p, n, b);
    const lv = o.lv || 1;
    if (!o.silhouette) { ctx.fillStyle = 'rgba(74,43,41,.16)'; ctx.beginPath(); ctx.ellipse(0, lv > 1 ? 47 : 42.5, lv > 1 ? 43 : 27, 5.5, 0, 0, TAU); ctx.fill(); }
    if (look && look.t > 3 && !o.silhouette) { ctx.save(); if (!still && !calm.matches) ctx.rotate(t * .35); L('glow'); ctx.restore(); }
    const legend = look && look.t > 4 && !o.silhouette;
    if (legend) { ctx.translate(0, 5); ctx.scale(1.1, 1.1); TP.drawLegend(ctx, look, still || calm.matches ? .7 : t, false); }
    if (lv > 1) { L(lv > 2 ? 'cush3' : 'cush2'); ctx.translate(0, -3); }
    if (legend) ctx.save();

    // whole body hop and squash, anchored at the feet
    const kick = move === 'recoil' || move === 'jitter';
    ctx.translate(barky ? 0 : a * (kick ? -5 : 2.5), 42 - hop * (barky ? 6 : move === 'leap' ? 15 : move === 'slam' ? 10 : move === 'spin' ? 8 : 3));
    if (move === 'spin' && a > 0) { const q = Math.cos(TAU * a); ctx.scale(Math.abs(q) < .12 ? .12 : q, 1); }
    const sq = barky ? .1 * Math.sin(TAU * a) : .04 * hop;
    ctx.scale(1 - sq * .6, 1 + sq);
    if (!barky) ctx.rotate(a * (kick ? -.07 : move === 'slam' ? .16 : .05));
    ctx.translate(0, -42);

    // tail and cape
    const dogWag = p.dog && !sleepy, wag = still ? 0 : dogWag ? Math.sin(t * (a > .05 ? 15 : 7.5)) * .17 : Math.sin(t * 1.7) * .11;
    ctx.save(); spin(ctx, -12, 35, wag + a * .15); L('tail'); ctx.restore();
    if (p.back) { ctx.save(); ctx.transform(1, 0, (still ? 0 : Math.sin(t * 2.1) * .035) - a * .12, 1, 0, 0); L('back'); ctx.restore(); }

    ctx.save(); ctx.translate(0, 42); ctx.scale(1 - br * .008, 1 + br * .018); ctx.translate(0, -42); L('body'); ctx.restore();

    // head group
    ctx.save();
    ctx.translate(barky ? 0 : a * 1.5, br * -.7 + (sleepy ? 2.5 : 0));
    let tilt = sleepy ? .09 : still ? 0 : Math.sin(t * .7) * .025;
    if (howl) tilt -= .3 * Math.min(1, a * 1.8); else if (barky) tilt -= .1 * a;
    spin(ctx, 0, 14, tilt);
    const e = EAR[p.ear], cyc = (t * .31 + 100) % 1, tw = still ? 0 : cyc < .07 ? Math.sin((cyc / .07) * TAU) * .13 : 0;
    const ear = (n, s) => {
      ctx.save();
      const r = e.sway ? s * (Math.sin(t * 2.6) * (still ? 0 : .035) - hop * .3) : s < 0 ? tw : -tw * .5 + (kind === 'aura' ? 0 : hop * .06);
      spin(ctx, s * e.px, e.py, r); L(n); ctx.restore();
    };
    if (!e.front) { ear('earL', -1); ear('earR', 1); }
    L('head');
    if (e.front && p.hat) { ear('earL', -1); ear('earR', 1); }
    const blink = !still && ((t * .27 + 50) % 1 < .035 || (t * .27 + 50.6) % 3 < .035);
    let eyes = sleepy || blink ? 'shut' : p.idle || 'open';
    if (howl) eyes = 'shut'; else if (a > .15 && (barky || kind === 'aura' || kind === 'coin')) eyes = 'happy';
    L(eyes);
    if (p.brows) L('brows');
    if (!p.noMouth) L(howl ? 'm2' : a > .15 && !sleepy && kind !== 'aura' ? 'm1' : 'm0');
    if (e.front && !p.hat) { ear('earL', -1); ear('earR', 1); }
    if (p.hat) L('hat');
    if (p.stick && a < .5) L('stick');
    ctx.restore();

    // front arm swings the prop forward
    if (kind !== 'aura' || look) {
      ctx.save();
      const q = Math.sin(a * Math.PI / 2);
      ctx.translate(q * 6, -q * 3 - br * .3);
      spin(ctx, 14, 21, look ? swing(move, a, q) : p.blade ? q * .75 : kind === 'pulse' ? -q * .7 : kind === 'beam' || kind === 'ray' || kind === 'cloud' || k === 'pepper' ? -q * .35 : -q * 1.25);
      if (kind !== 'coin' || a < .02) { if (kick) ctx.translate(-q * 5, 0); else if (move === 'cast') ctx.translate(q * 3, -q * 9); L(p.throws && !look && a > .5 ? 'arm0' : 'arm'); if (kick && a > .55) flash(ctx, look); } else { ctx.translate(0, -hop * 5); L('arm'); }
      ctx.restore();
    }

    if (legend) { ctx.restore(); TP.drawLegend(ctx, look, still || calm.matches ? .7 : t, true); }
    // small live extras
    if (!o.silhouette) {
      if (sleepy) zeds(ctx, t);
      if (look && look.float && !still) floats(ctx, t, look);
      if (a > .05 && kind === 'chain') sparks(ctx, a);
      if (a > .1 && (barky || p.howl)) shout(ctx, a, p.howl);
    }
  }
  // how the weapon arm moves while a runs from 1 (the hit) back to 0
  function swing(move, a, q) {
    if (move === 'slam') return a > .75 ? .9 - (1 - a) * 1.2 : .6 * a - Math.sin(Math.PI * a) * .5;
    if (move === 'cast') return .12 * Math.sin(a * Math.PI * 2) + q * .12;
    if (move === 'recoil') return -q * .3;
    if (move === 'jitter') return Math.sin(a * 24) * .1;
    if (move === 'pull') return Math.sin(a * Math.PI * 3) * a * .16;
    if (move === 'point') return -q * .45 + Math.sin(a * TAU) * .2;
    return -q * .7; // leap and spin
  }
  function flash(ctx, L) {
    ctx.save(); ctx.translate(58, 24); ctx.scale(.8 + L.t * .12, .8 + L.t * .12);
    ctx.fillStyle = L.col; ctx.strokeStyle = K; ctx.lineWidth = 2.6; const d = P(starD(0, 0, 11, .45, 6)); ctx.stroke(d); ctx.fill(d); ctx.fillStyle = '#fff'; ctx.fill(P(starD(0, 0, 5.5, .5, 6))); ctx.restore();
  }
  function floats(ctx, t, L) {
    const n = L.t > 2 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const q = (t * .3 + i / n + 10) % 1, s = i & 1 ? -1 : 1;
      ctx.save(); ctx.globalAlpha *= Math.sin(q * Math.PI); ctx.translate(s * (34 + Math.sin(q * 5) * 5), -6 - q * 38); ctx.scale(.7, .7);
      TP.petPens.into(ctx, TP.lookFloat[L.float]); ctx.restore();
    }
  }
  function zeds(ctx, t) {
    ctx.lineJoin = ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const q = (t * .4 + i * .5 + 10) % 1, r = 2.5 + q * 3;
      ctx.save();
      ctx.globalAlpha *= Math.sin(q * Math.PI);
      ctx.translate(27 + q * 13, -26 - q * 20);
      ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, -r); ctx.lineTo(-r, r); ctx.lineTo(r, r);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = K; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.restore();
    }
  }
  function sparks(ctx, a) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, a * 2);
    for (let i = 0; i < 4; i++) {
      const g = -2.6 + i * .7, r = 43 + (1 - a) * 8;
      ctx.save(); ctx.translate(Math.cos(g) * r, Math.sin(g) * r); ctx.rotate(g + 1.8); ctx.scale(.62, .62);
      ctx.fillStyle = '#ffdb4d'; ctx.strokeStyle = K; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(P(boltD)); ctx.fill(P(boltD)); ctx.restore();
    }
    ctx.restore();
  }
  function shout(ctx, a, up) {
    ctx.save(); ctx.globalAlpha *= Math.min(1, a * 1.6); ctx.lineCap = 'round';
    ctx.translate(up ? 14 : 36, up ? -34 : 2); ctx.rotate(up ? -1.1 : -.1);
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.arc(-4, 0, 9 + i * 7 + (1 - a) * 4, -.6, .6);
      ctx.strokeStyle = K; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- public ---------- */
  const shadows = new Map();
  function silhouette(k, dev) {
    const n = Math.max(48, Math.ceil(dev / 16) * 16), key = k + n;
    let im = shadows.get(key);
    if (!im) {
      if (shadows.size > 80) shadows.clear();
      im = document.createElement('canvas');
      im.width = im.height = Math.ceil(n * 1.24);
      const g = im.getContext('2d');
      setup(g); g.translate(im.width / 2, im.height / 2); g.scale(n / 100, n / 100);
      g.save(); pose(g, k, CAST[k], null, { still: 1, silhouette: 1 }, 0); g.restore();
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#c9a79b'; g.fillRect(-70, -70, 140, 140);
      shadows.set(key, im);
    }
    return im;
  }
  TP.drawPet = function (ctx, k, x, y, s, o) {
    o = o || {};
    const p = o.v ? dress(k, o.v) : CAST[k];
    if (!p || !(s > 0)) return;
    const m = ctx.getTransform(), dev = s * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
    if (!(dev > 0)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((s / 100) * (o.face < 0 ? -1 : 1), s / 100);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.lineJoin = ctx.lineCap = 'round';
    if (o.silhouette) ctx.drawImage(silhouette(k, dev), -62, -62, 124, 124);
    else pose(ctx, k, p, dev > 620 ? null : bucket(dev), o, x * .037 + y * .051);
    ctx.restore();
  };
  const icons = new Map();
  TP.petIcon = function (k, px, o) {
    const sil = !!(o && o.silhouette), v = (o && o.v) || '', key = k + '|' + px + '|' + sil + v;
    let im = icons.get(key);
    if (!im) {
      im = document.createElement('canvas');
      im.width = im.height = Math.round(px * 2);
      im.style.width = im.style.height = px + 'px';
      const g = im.getContext('2d');
      g.scale(2, 2);
      const big = v.endsWith('|5'); // a legend needs room for its crown and rays
      TP.drawPet(g, k, px / 2, px * (big ? .59 : .535), px * (big ? .7 : .92), { still: true, silhouette: sil, v });
      icons.set(key, im);
    }
    return im;
  };
})();
