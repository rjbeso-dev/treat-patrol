// Treat Patrol: what a pet wears, holds and throws on each upgrade path. Load after pets.js.
// Tier 1 changes the weapon, 2 adds headgear, 3 adds a cape or pack and a stronger shot, 4 glows, 5 is the legend: bigger, crowned, with its own shots circling it.
// Everything is drawn in pet units (100 = one cell) with the pens from pets.js.
(function () {
  const TP = window.TP, { blob, oval, ovalD, line, fill, tube, starD, at, both, bolt, K } = TP.petPens;
  const GOLD = '#ffd45e', STEEL = '#cfdbe1', DARK = '#4a4452', WHITE = '#fffaf2', RED = '#ec4a36', TEAL = '#3cb6a8';
  const b = (d, col, lw, off, marks) => blob(d, col, { lw: lw || 2.6, off: off == null ? 1.6 : off, marks });
  const disc = (x, y, r, col, lw, marks) => b(ovalD(x, y, r, r), col, lw, r > 6 ? 2 : 1, marks);
  const rect = (x, y, w, h, col, lw, marks) => b(`M${x + 2} ${y}H${x + w - 2}Q${x + w} ${y} ${x + w} ${y + 2}V${y + h - 2}Q${x + w} ${y + h} ${x + w - 2} ${y + h}H${x + 2}Q${x} ${y + h} ${x} ${y + h - 2}V${y + 2}Q${x} ${y} ${x + 2} ${y}Z`, col, lw, 1.4, marks);
  const star = (x, y, r, col, lw, inner, n) => b(starD(x, y, r, inner || .52, n || 5), col, lw || 2.4, 1);
  const gem = (x, y, r, col) => b(`M${x} ${y - r}L${x + r * .8} ${y}L${x} ${y + r}L${x - r * .8} ${y}Z`, col, 2.2, 1);
  const shine = (x, y, r) => oval(x, y, r, r * .7, 'rgba(255,255,255,.75)', -.6);
  const flame = (x, y, k, col, core) => at(x, y, 0, k, () => { b('M0 10C-10 10-11 0-6-5C-6-1-3-1-3-5C-3-11 1-14 4-16C3-10 10-7 10 2C10 8 6 10 0 10Z', col || '#ff7a33', 2.6, 1.4); fill('M0 8C-5 8-5 2-1-2C0 1 4 0 4 4C4 7 2 8 0 8Z', core || GOLD); });
  const gear = (x, y, r, col) => { b(starD(x, y, r, .74, 8), col, 2.4, 1.2); disc(x, y, r * .34, WHITE, 2); };
  const note = (x, y, k, col) => at(x, y, .1, k, () => { line('M-3 6V-8L7-10V3', K, 5.4); line('M-3 6V-8L7-10V3', col, 2.4); disc(-5.500, 6.500, 3.6, col, 2); disc(4.500, 3.500, 3.6, col, 2); });
  const paw = (x, y, r, col) => { oval(x, y + r * .3, r * .62, r * .5, col); for (const [q, w] of [[-.72, -.2], [-.27, -.62], [.27, -.62], [.72, -.2]]) oval(x + q * r, y + w * r, r * .24, r * .29, col); };
  const heart = (x, y, r, col) => b(`M${x} ${y + r}C${x - r * 1.7} ${y - r * .1} ${x - r * .9} ${y - r * 1.3} ${x} ${y - r * .4}C${x + r * .9} ${y - r * 1.3} ${x + r * 1.7} ${y - r * .1} ${x} ${y + r}Z`, col, 2.4, 1.2);
  const flake = (x, y, r, col, w) => { for (let i = 0; i < 3; i++) at(x, y, i * Math.PI / 3, 1, () => { const d = `M0 ${-r}V${r}M${-r * .3} ${-r * .8}L0 ${-r * .5}L${r * .3} ${-r * .8}M${-r * .3} ${r * .8}L0 ${r * .5}L${r * .3} ${r * .8}`; line(d, col, w || 2.4); }); };
  const bone = (len, r, col, sh) => blob(`M${-len} ${-r}C${-len - 1} ${-r * 2.7} ${-len - 8} ${-r * 2.4} ${-len - 6} ${-r * .7}C${-len - 10} ${r * .3} ${-len - 6} ${r * 2.3} ${-len} ${r}H${len}C${len + 6} ${r * 2.3} ${len + 10} ${r * .3} ${len + 6} ${-r * .7}C${len + 8} ${-r * 2.4} ${len + 1} ${-r * 2.7} ${len} ${-r}Z`, col, { off: 2, lw: 2.8, sh });
  const yarn = (r, col, lite) => { disc(0, 0, r, col, 2.8, () => { for (const q of [-.5, 0, .5]) { line(`M${-r} ${q * r}Q0 ${(q - .5) * r} ${r} ${(q + .1) * r}`, lite, 1.8); } line(`M${-r * .5} ${r}Q${-r * .3} 0 ${r * .4} ${-r}`, lite, 1.8); }); };

  /* ---------- headgear, drawn over the head (eyes at -12 and 16, 0; crown of the head at -30) ---------- */
  const H = {
    beanie(col, trim, pom) { b('M-24-17C-26-39-12-47 1-47C14-47 28-39 26-17Q1-27-24-17Z', col, 2.9, 2.4, () => line('M-14-46Q-17-32-15-18M1-47V-22M16-46Q19-32 17-18', trim, 2.4)); b('M-27-16Q-28-23-22-23Q1-32 24-23Q30-23 29-16Q1-26-27-16Z', trim, 2.7); disc(1, -48, 6.5, pom || trim, 2.6); },
    cap(col, brim, badge, back) { at(1, 0, 0, back ? 1 : 1, () => { b('M-26-16C-27-38-12-46 0-46C12-46 27-38 26-16Q0-26-26-16Z', col, 2.9, 2.6, () => line('M0-48V-22M-13-45Q-16-32-14-20M13-45Q16-32 14-20', 'rgba(74,43,41,.18)', 2)); b(back ? 'M-22-19C-34-24-45-19-46-12C-38-10-30-11-24-14Z' : 'M-24-17Q0-27 24-17Q40-18 42-10Q28-11 20-13Q0-20-24-17Z', brim, 2.7); }); if (badge) disc(1, -33, 5.5, badge, 2.3); },
    helmet(col, trim, crest) { b('M-32-9C-37-33-18-46 1-46C20-46 39-33 34-9Q26-20 1-20Q-24-20-32-9Z', col, 2.9, 2.8, () => shine(-14, -35, 7)); b('M-4-46H6L5-20H-3Z', trim, 2.4); for (const x of [-26, 28]) disc(x, -16, 3, trim, 2); if (crest) b('M-3-44C-8-58 8-62 16-56C24-56 27-46 22-41C17-46 10-46 6-43Z', crest, 2.7); },
    horns(col, tip) { both(s => b('M24-26C36-26 43-36 40-50C31-50 27-40 18-38Z', col, 2.7, 2, () => fill('M33-54H46V-41H34Z', tip))); },
    goggles(col, lens, up) { const y = up ? -24 : 0; line(`M-34 ${y + 5}Q0 ${y - 7} 36 ${y + 5}`, col, 5.5); for (const x of [-13, 17]) { disc(x, y, 11, col, 2.7); disc(x, y, 7.6, lens, 2); line(`M${x - 4} ${y + 1}L${x + 1} ${y - 4}`, '#fff', 2.3); } line(`M-2 ${y - 1}H6`, K, 3); },
    shades(col, shape) { for (const x of [-13, 17]) shape === 'star' ? b(starD(x, 1, 14, .6), col, 2.7, 2, () => line(`M${x - 6} 2L${x + 2}-6`, 'rgba(255,255,255,.7)', 2.6)) : b(shape === 'heart' ? `M${x} 11C${x - 18}-1 ${x - 10}-14 ${x}-5C${x + 10}-14 ${x + 18}-1 ${x} 11Z` : `M${x - 12}-6H${x + 12}V2Q${x + 11} 10 ${x} 10Q${x - 11} 10 ${x - 12} 2Z`, col, 2.7, 2, () => line(`M${x - 6} 3L${x + 1}-4`, 'rgba(255,255,255,.7)', 2.6)); line('M-1-2Q2-5 5-2M-25-3L-34-7M29-3L36-7', K, 3); },
    crown(col, jewel, tall) { const q = tall ? 8 : 0; b(`M-20-24L-25-${42 + q}L-12-35L1-${50 + q}L14-35L27-${42 + q}L22-24Q1-18-20-24Z`, col, 2.9, 2.2, () => line('M-22-26Q1-20 24-26', 'rgba(74,43,41,.18)', 3)); for (const [x, y] of [[-25, -42 - q], [1, -50 - q], [27, -42 - q]]) disc(x, y, 3.4, jewel, 2.1); gem(1, -31, 5, jewel); },
    ice(t) { b('M-22-22L-27-38L-15-32L-11-50L-1-35L6-58L13-34L24-47L23-31L31-34L25-21Q1-15-22-22Z', '#a9e6fa', 2.8, 2.4, () => line('M-11-48L-9-24M6-56L5-24M24-45L18-22', '#fff', 2.2)); if (t > 3) for (const x of [-11, 6, 20]) gem(x, -26, 4, '#4fa8e8'); },
    phones(col, pad) { line('M-34-6C-36-54 38-54 36-6', K, 9); line('M-34-6C-36-54 38-54 36-6', col, 4.4); for (const x of [-35, 37]) { b(ovalD(x, -2, 7.5, 11), pad, 2.7, 2); } },
    band(col, tail) { b('M-34-14Q1-27 36-14L35-6Q1-19-33-6Z', col, 2.7, 1.4); if (tail) b('M-31-14C-42-18-50-12-52-4C-46-7-44-3-41 2C-38-6-34-6-30-8Z', col, 2.6, 1.4); },
    party(col, dots, tip) { at(3, -24, .12, 1, () => { b('M-17 0L1-36L19 0Q1 7-17 0Z', col, 2.8, 2.6, () => { line('M-18-4L12-14M-10-18L12-26', dots, 4); }); star(1, -36, 8, tip || GOLD, 2.4); }); },
    top(col, band) { b('M-18-22L-21-52Q1-58 23-52L20-22Z', col, 2.9, 2.6, () => line('M-24-30Q1-24 26-30', band, 6)); b('M-33-20Q-30-27-18-26Q1-20 20-26Q32-27 35-20Q22-12 1-12Q-20-12-33-20Z', col, 2.8); },
    brim(col, band, feather) { b('M-20-24C-22-42-10-49 0-44C12-50 24-42 22-24Z', col, 2.9, 2.4, () => line('M-23-27Q1-34 25-27', band, 5.5)); b('M-42-15C-36-24-24-25-20-24Q1-31 22-24C28-25 40-23 44-15C30-15 20-20 1-20C-18-20-28-15-42-15Z', col, 2.8, 2); if (feather) b('M17-30C18-46 30-56 40-58C40-44 32-32 21-27Z', feather, 2.5, 1.4, () => line('M18-28L36-54', 'rgba(74,43,41,.3)', 1.8)); },
    halo(col) { line(ovalD(1, -47, 21, 6), K, 8.5); line(ovalD(1, -47, 21, 6), col, 4); },
    ants(col, tip) { both(() => { line('M10-29Q14-44 23-48', K, 5.6); line('M10-29Q14-44 23-48', col, 2.4); }); star(-23, -50, 7, tip); star(23, -50, 7, tip); },
    flowers(cols) { [[-27, -19], [-17, -27], [-5, -31], [8, -31], [20, -27], [30, -19]].forEach(([x, y], i) => { for (let q = 0; q < 5; q++) oval(x + Math.cos(q * 1.257) * 4.4, y + Math.sin(q * 1.257) * 4.4, 4.6, 4.6, K); for (let q = 0; q < 5; q++) oval(x + Math.cos(q * 1.257) * 4, y + Math.sin(q * 1.257) * 4, 3, 3, cols[i % cols.length]); oval(x, y, 2.6, 2.6, GOLD); }); },
    bubble() { oval(0, -13, 41, 37, 'rgba(190,235,250,.18)'); line(ovalD(0, -13, 41, 37), K, 6.5); line(ovalD(0, -13, 41, 37), '#e8f6fb', 2.6); line('M-31-27Q-25-38-14-43M-34-19L-34.500-16', '#fff', 4); },
  };
  /* ---------- behind the body ---------- */
  const B = {
    cape(col, trim, t) { blob('M-14 12C-30 18-42 31-48 43Q-36 39-27 44Q-14 39 0 44Q14 39 26 44Q34 40 40 43C36 30 28 19 14 12Z', col, { off: 3, lw: 2.9, marks() { line('M-49 42Q-36 37-27 42Q-14 37 0 42Q14 37 26 42Q34 38 41 41', trim, t > 3 ? 7 : 4); } }); },
    fur(col, spot) { blob('M-14 10C-32 12-44 26-47 36L-40 36L-41 44L-32 40L-27 46L-19 41L-12 46L-4 42L6 46L14 41L22 46L27 39L36 42L35 32C34 22 26 12 14 10Z', col, { off: 3, lw: 2.9, marks() { for (const [x, y] of [[-34, 30], [-24, 22], [-26, 37], [27, 31]]) oval(x, y, 3.4, 2.6, spot); } }); },
    pack(col, trim) { rect(-35, 6, 24, 33, col, 2.8, () => { line('M-37 17H-9M-37 29H-9', trim, 4); }); disc(-23, 4, 5, trim, 2.4); },
    tanks(col, trim) { for (const x of [-37, -26]) { b(`M${x} 14Q${x} 5 ${x + 6} 5Q${x + 12} 5 ${x + 12} 14V38H${x}Z`, col, 2.7, 1.6, () => line(`M${x} 27H${x + 13}`, trim, 5)); rect(x + 3, 0, 6, 6, STEEL, 2.2); } },
    wings(col, tip) { both(() => blob('M9 20C18 4 32-8 52-10C52-2 48 2 44 4C48 7 45 13 39 14C42 19 36 24 30 23C28 29 18 30 11 28Z', col, { off: 2.4, lw: 2.8, marks() { line('M53-12L40 16', tip, 7); } })); },
    quiver(col, f) { for (const [x, y] of [[-35, -4], [-28, -9], [-21, -6]]) { line(`M${x} ${y}L-22 22`, K, 5); line(`M${x} ${y}L-22 22`, '#e2b184', 2); b(`M${x - 5} ${y - 7}L${x} ${y - 3}L${x + 5} ${y - 8}L${x + 3} ${y + 4}H${x - 3}Z`, f, 2.2, .8); } b('M-37 9L-20 6L-9 34L-20 40Z', col, 2.7, 2); },
    spark(col, lite) { both(() => { b('M12 10L30-6L28 6L46 2L34 18L48 24L31 28L36 42L12 36Z', col, 2.8, 2); fill('M14 18L28 6L26 16L36 15L27 24L34 29L14 30Z', lite); }); },
  };

  /* ---------- things held and thrown, centered on 0,0 and pointing right ---------- */
  // a chunky toy blaster: every shooting path gets its own colors, barrel and top
  const gun = (col, trim, tip, t, top, dbl) => {
    if (top) top();
    b('M-9 5L-12 14H-4L-1 5Z', DARK, 2.5, 1); rect(-15, -7, 19, 13, col, 2.7, () => line('M-16 2H6', 'rgba(255,255,255,.35)', 2.4));
    const y = dbl ? [-7.5, 1] : [-5.5]; for (const q of y) rect(3, q, t > 2 ? 17 : 12, dbl ? 7.5 : 10, trim, 2.5);
    for (const q of y) rect((t > 2 ? 17 : 13), q - 1.8, 5, dbl ? 11 : 13.6, tip, 2.4);
  };
  const staff = (col, top, y) => { tube(`M-5 18L4 ${y || -10}`, 3.6, col); at(6, (y || -10) - 5, 0, 1, top); };
  const I = {
    needles(t) { for (const s of [-1, 1]) { line(`M${-13 * s} 13L${13 * s}-14`, K, 5.4); line(`M${-13 * s} 13L${13 * s}-14`, t > 3 ? GOLD : '#e2b184', 2.4); disc(13 * s, -14, 3, t > 3 ? RED : TEAL, 2); } yarn(11, t > 3 ? '#8d6be0' : t > 2 ? '#ec4a7a' : '#ff6a55', t > 3 ? '#cdb9ff' : '#ffc0b0'); if (t > 3) for (let i = 0; i < 6; i++) at(0, 0, i * 1.047, 1, () => gem(0, -12.500, 3.4, STEEL)); },
    bow(t) { line('M-6-20L-6 20', K, 4); line('M-6-20L-6 20', WHITE, 1.6); tube('M-6-20C12-16 14-6 9 0C14 6 12 16-6 20', 4, t > 3 ? GOLD : t > 2 ? '#4fae6b' : '#b4794a'); at(3, 0, 0, .8, () => I.arrow(t)); },
    arrow(t) { line('M-16 0H12', K, 6); line('M-16 0H12', t > 3 ? GOLD : WHITE, 3); for (const x of [-9, -3, 3]) { line(`M${x}-6L${x + 3} 0L${x} 6`, K, 5); line(`M${x}-6L${x + 3} 0L${x} 6`, t > 3 ? GOLD : WHITE, 2.4); } b('M9-7L21 0L9 7Q12 0 9-7Z', t > 3 ? '#ff6a55' : t > 2 ? '#9fe07a' : STEEL, 2.5, 1); b('M-14 0L-21-6L-19 0L-21 6Z', TEAL, 2.3, .8); },
    horn(t) { const c1 = t > 3 ? '#8d6be0' : RED; b('M-10-5L9-14V14L-10 5Z', t > 2 ? GOLD : '#ff9d8a', 2.8, 2); b('M-15-5H-9V5H-15Q-17 0-15-5Z', DARK, 2.4, 1); b(ovalD(10, 0, 4.500, 15), c1, 2.7, 1.2); if (t > 3) at(-1, 0, .3, .7, () => b(bolt, '#fff07a', 3, .8)); if (t > 1) b('M-8 6H-2V13H-7Z', c1, 2.3, .8); },
    lens(t) { tube('M-4 5L-12 16', 4.4, t > 2 ? '#8a5430' : DARK); disc(4, -4, 11.500, t > 3 ? GOLD : '#c98d56', 2.8); disc(4, -4, 7.800, '#c5eefb', 2, () => paw(4, -3, 6, 'rgba(74,43,41,.35)')); line('M0-6L4-10', '#fff', 2.2); },
    whistle(t) { tube('M-12 20L-2-12C2-22 14-20 13-11C12-6 7-6 6-9', 3.800, t > 3 ? GOLD : '#b4794a'); disc(-6, 2, 4.500, RED, 2.200); },
    iceStaff(t) { staff('#8fb4d8', () => { if (t > 2) flakeGem(0, -4, 1.250); else gem(0, -3, 10, '#a9e6fa'); shine(-2, -6, 2); }); },
    crystal(t) { at(0, 0, 0, t > 3 ? 1.250 : 1, () => { b('M18 0L6-9L-10-7L-16 0L-10 7L6 9Z', t > 3 ? '#6fc4f5' : '#a9e6fa', 2.700, 2, () => line('M18 0H-16M6-9L-2 0L6 9', '#fff', 1.800)); }); },
    flakeBall() { disc(0, 0, 15, '#6fc4f5', 2.800); flake(0, 0, 11, '#fff', 2.600); },
    snowGun(t) { gun(t > 3 ? '#4f86e8' : '#5cb8ec', WHITE, t > 3 ? GOLD : '#ff9d8a', t, () => { disc(-6, -11, 7.500, '#fff', 2.500); if (t > 2) disc(3, -11, 5.500, '#fff', 2.300); }, t > 3); },
    icicle(t) { b('M20 0L-10-7Q-15 0-10 7Z', '#c5f0ff', 2.600, 1.800); disc(-10, 0, t > 3 ? 8 : 6, '#fff', 2.400); },
    hammer(t) { tube('M-10 18L4-8', 4, '#8a5430'); at(5, -10, .45, 1, () => { bone(t > 2 ? 11 : 9, t > 2 ? 6 : 4.800, t > 3 ? '#e8d2a0' : t > 2 ? '#9fb0ba' : '#fffaf0'); if (t > 3) { oval(-5, -1, 2.200, 2.800, K); oval(5, -1, 2.200, 2.800, K); } }); },
    ironBone(t) { bone(10, 5, t > 2 ? '#9fb0ba' : '#fffaf0', t > 2 ? 'rgba(50,70,90,.4)' : null); if (t > 2) { disc(-9, 0, 1.800, DARK, 1); disc(9, 0, 1.800, DARK, 1); } },
    skull() { b('M-13-3C-14-14-5-17 3-16C14-16 18-8 17-1C17 6 8 6 6 11H-5C-6 5-12 5-13-3Z', '#fff3d6', 2.800, 2.200); oval(-3, -4, 3.600, 4.400, K); oval(9, -4, 3.600, 4.400, K); line('M-1 11V7M3 11V7', K, 2); b('M-10-12L-16-20L-5-16Z', '#e8d2a0', 2.300, .8); b('M10-14L17-21L16-10Z', '#e8d2a0', 2.300, .8); },
    boneGun(t) { gun('#5f8f6a', '#b4794a', t > 3 ? GOLD : STEEL, t, () => at(-4, -11, -.1, .72, () => bone(8, 4, '#fffaf0')), t > 2); },
    wingBone(t) { b('M-3-3C-8-14-1-19 8-18C6-14 8-12 5-3Z', '#d3f1fb', 2.400, 1.200); bone(8, 4, t > 3 ? GOLD : '#fffaf0'); },
    sniper(t) { const c = t > 3 ? '#5a3f9a' : '#4a4452'; rect(-17, -5, 18, 11, c, 2.700); b('M-17-4L-25 0V9L-16 6Z', '#b4794a', 2.500, 1.200); rect(1, -3.500, t > 2 ? 22 : 16, 7, STEEL, 2.500); disc(t > 2 ? 24 : 18, 0, t > 3 ? 7 : 5, t > 3 ? '#ffb52e' : '#ff3b30', 2.400); rect(-12, -14, 14, 7, c, 2.500); disc(3, -10.500, 3.800, '#a4ec8c', 2); b('M-8 6L-10 14H-4L-2 6Z', c, 2.400, .8); },
    glow(t) { tube('M-9 12L0 0', 4.600, DARK); for (const [a, c] of [[-.7, '#ff6fa8'], [0, GOLD], [.7, '#4fd3e8']]) at(0, 0, a + .5, 1, () => rect(-3, -20, 6, 19, c, 2.300)); if (t > 2) star(1, -2, 6, WHITE); },
    disco(t) { line('M2-22V-13', K, 5); line('M2-22V-13', STEEL, 2); disc(2, 0, 13, t > 3 ? '#e6c8ff' : STEEL, 2.800, () => { line('M-12-7H16M-12 0H16M-12 7H16M-5-14Q-9 0-5 14M2-14V14M9-14Q13 0 9 14', 'rgba(90,60,120,.45)', 1.400); for (const [x, y, c] of [[-4, -4, '#ff6fa8'], [6, 3, '#4fd3e8'], [-1, 6, GOLD], [8, -7, '#9fe07a']]) oval(x, y, 2.800, 2.600, c); }); shine(-4, -7, 3); },
    waterGun(t) { gun(RED, t > 3 ? GOLD : STEEL, t > 1 ? '#ff9a3d' : GOLD, t, () => { disc(-7, -12, 6.500, '#7fd3ee', 2.500); }, false); if (t > 2) line('M-14-2H2', GOLD, 3); },
    blast(t) { at(0, 0, 0, t > 3 ? 1.300 : t > 2 ? 1.100 : .8, () => { b('M16 0C16 9 9 11 3 11C-6 11-12 4-22 0C-12-4-6-11 3-11C9-11 16-9 16 0Z', t > 1 ? '#ffb27a' : '#6fd0f2', 2.700, 2); fill('M12 0C12 5 7 6 3 6C-3 6-8 2-14 0C-8-2-3-6 3-6C7-6 12-5 12 0Z', '#fff3dc'); }); },
    hoses(t) { for (const y of t > 2 ? [-7, 6] : [0]) at(0, y, 0, 1, () => { b('M-13-3.500L7-5V5L-13 3.500Z', WHITE, 2.500, 1.400); rect(6, -6, 6, 12, TEAL, 2.500); }); if (t > 3) { disc(-9, 0, 8, RED, 2.600); star(-9, 0, 5, GOLD, 1.800); } },
    foam(t) { for (const [x, y, r] of [[-9, 3, 6], [-3, -5, 6.500], [6, 1, 8.500]]) disc(x, y, t > 2 ? r : r * .8, t > 3 ? '#c5f5ec' : '#dff6ff', 2.300); shine(4, -2, 2.500); },
    spade(t) { if (t > 2) { rect(-15, -2, 28, 16, '#b4794a', 2.800, () => line('M-15 5H14', GOLD, 4)); b('M-15-2C-15-14 13-14 13-2Z', t > 3 ? RED : '#c98d56', 2.700, 2, () => line('M-6-14V0M4-14V0', GOLD, 3)); rect(-4, -3, 7, 8, GOLD, 2.200); if (t > 3) for (const [x, y] of [[-9, -12], [0, -16], [9, -12]]) disc(x, y, 5, GOLD, 2.300); } else { tube('M-8-15L2 4', 4, '#b4794a'); b('M-4 6L8 0L14 12Q9 20 3 18Z', STEEL, 2.600, 1.600); } },
    present(t) { if (t > 2) { line('M-3 18Q2 6 0-1', K, 2.400); heart(0, -9, t > 3 ? 13 : 11, t > 3 ? '#ff5d8a' : '#ff8fa8'); shine(-5, -13, 3); } else { rect(-10, -6, 21, 18, '#ff9db0', 2.700, () => line('M0-8V14', '#fff', 5)); rect(-12, -10, 25, 7, '#ff7f98', 2.500); b('M0-10C-7-20-13-14-8-10ZM0-10C7-20 13-14 8-10Z', '#fff', 2.300, .8); } },
    music(t) { rect(-12, -5, 24, 17, t > 2 ? '#8d6be0' : '#b79be8', 2.700, () => line('M-13 3H13', GOLD, 3)); at(0, -11, 0, .9, () => moonD(t > 3 ? GOLD : '#fff0b0')); disc(14, 4, 3.200, GOLD, 2); },
    mug(t) { if (t > 2) { tube('M0 18V5', 4.400, GOLD); tube('M-7-15V-2C-7 7 7 7 7-2V-15', 4.400, t > 3 ? '#4fd3e8' : STEEL); } else { line('M9-3C18-5 18 9 9 7', K, 7); line('M9-3C18-5 18 9 9 7', '#ff9d8a', 2.600); rect(-10, -8, 20, 20, '#ff9d8a', 2.700, () => paw(0, 3, 6, '#fff')); oval(0, -8, 8, 2.600, '#7a4632'); line('M-3-14Q-6-17-3-20M4-14Q1-17 4-20', '#fff', 2.200); } },
    coil(t) { rect(-8, 6, 16, 9, DARK, 2.600); for (const y of [2, -3, -8]) rect(-6, y, 12, 5, '#d98a4a', 2.200); disc(0, -13, t > 2 ? 9 : 7, t > 3 ? '#c9a5ff' : STEEL, 2.700); at(0, -13, .2, t > 2 ? .6 : .45, () => b(bolt, '#fff07a', 3.600, .8)); },
    plug(t) { if (t > 2) { tube('M-10 16L0-3', 4.200, DARK); at(2, -8, .4, 1, () => rect(-14, -7, 28, 15, t > 3 ? GOLD : '#4fd3e8', 2.800, () => line('M-8-8V9M8-8V9', DARK, 4))); at(2, -8, .4, .6, () => b(bolt, '#fff', 3, .8)); } else { line('M-18 9Q-14-2-6 0', K, 6); line('M-18 9Q-14-2-6 0', TEAL, 2.800); rect(-7, -7, 13, 14, '#4fd3e8', 2.700); line('M6-3.500H13M6 3.500H13', K, 5.400); line('M6-3.500H13M6 3.500H13', STEEL, 2.200); } },
    flask(t) { b('M-4-15H4V-7C14-4 14 13 6 14H-6C-14 13-14-4-4-7Z', '#e3f7d2', 2.700, 1.600, () => fill('M-16 0Q0 4 16 0V18H-16Z', t > 3 ? '#8d5bc4' : '#7cc653')); rect(-5.500, -19, 11, 5, t > 3 ? GOLD : '#c98d56', 2.300); oval(-3, 6, 2, 2, '#fff'); oval(4, 9, 1.500, 1.500, '#fff'); if (t > 2) { oval(-3, 2.500, 2, 2.400, K); oval(4, 2.500, 2, 2.400, K); } },
    popper(t) { at(0, 0, -.5, 1, () => { b('M-15 0L8-10V10Z', t > 2 ? '#8d6be0' : '#ff7fb0', 2.700, 2, () => line('M-8-10V10M0-12V12', GOLD, 3)); b(ovalD(8, 0, 4, 10.500), WHITE, 2.500, 1); for (const [x, y, c] of [[16, -8, GOLD], [19, 0, '#4fd3e8'], [16, 8, '#ff6fa8']]) t > 2 ? star(x, y, 5, c, 2) : disc(x, y, 3, c, 1.800); }); },
    viking(t) { b('M-14 8C-6 14 8 8 9-6C10-13 15-16 19-15C20-4 14 16 0 18C-8 19-14 15-14 8Z', t > 2 ? '#c5f0ff' : '#f0dcb8', 2.800, 2.200, () => { line('M-6 6L-3 20M7-2L16 4', t > 3 ? GOLD : '#4f86e8', 4); }); b(ovalD(18, -14, 6, 4.500), t > 3 ? GOLD : WHITE, 2.400, 1); },
    flag(t) { tube('M-6 18V-20', 3.400, t > 3 ? GOLD : '#b4794a'); b(t > 2 ? 'M-5-20L20-18L14-9L20 0L-5-1Z' : 'M-5-20L18-11L-5-3Z', t > 3 ? RED : '#4f86e8', 2.700, 1.800, () => paw(3, -10, 6, '#fff')); },
    log(t) { if (t > 3) { rect(-20, -8, 38, 16, '#b4794a', 2.800, () => line('M-16-3H2M-8 3H12', '#8a5430', 2)); b(ovalD(18, 0, 5, 8), '#f0c98e', 2.600, .8); line(ovalD(18, 0, 2, 3.500), '#b4794a', 1.600); } else if (t > 2) { rect(-20, -4.500, 40, 9, STEEL, 2.700, () => line('M-20-1H20', '#fff', 1.800)); rect(-22, -6.500, 7, 13, DARK, 2.400); rect(15, -6.500, 7, 13, DARK, 2.400); } else { tube('M-17 3Q0-3 17 1', 6.500, '#8a5430'); b('M8-3C9-12 16-14 20-12C18-6 14-3 8-3Z', '#6cbf4b', 2.200, .8); } },
    rang(t) { b('M-13-15C-2-17 13-13 16-9C18-5 17 7 15 15C13 19 7 18 7 14C7 8 7 2 5-2C1-5-6-7-13-7C-18-8-18-14-13-15Z', t > 3 ? '#ffb52e' : t > 2 ? '#4fc3bb' : '#ff9d5a', 2.800, 1.800, () => line('M-8-18L-8-4M4 8L20 9', '#fff', 3.400)); disc(10, -9, 2.400, '#fff', 1.600); },
    bowl(t) { disc(0, 0, 13, t > 3 ? '#5a3f9a' : t > 2 ? '#3a4a6a' : '#e0503e', 2.900, () => { if (t > 2) line('M-14 6Q0-4 14 6', t > 3 ? '#b79be8' : '#7f96c0', 3); }); for (const [x, y] of [[2, -6], [7, -3], [3, -1]]) oval(x, y, 1.700, 1.700, '#fff'); shine(-5, -6, 3); },
    fireBowl() { flame(-8, -2, 1.300); flame(8, -4, 1.200); I.bowl(4); },
    bounce(t) { disc(0, 0, t > 2 ? 12 : 10.500, '#fff', 2.800, () => { const c = t > 3 ? ['#ff6fa8', GOLD, '#4fd3e8'] : t > 2 ? ['#9fe07a', GOLD, '#4fc3bb'] : ['#4fc3bb', '#4fc3bb', '#4fc3bb']; fill('M0 0L-16-10L-6-18Z', c[0]); fill('M0 0L16-10L18 6Z', c[1]); fill('M0 0L4 18L-14 12Z', c[2]); }); shine(-4, -5, 2.600); },
    sun(t) { staff('#d99a35', () => { b(starD(0, -3, 14, .64, t > 2 ? 12 : 8), '#ff9a3d', 2.600, 1.200); disc(0, -3, 7.500, t > 3 ? '#fff3a8' : GOLD, 2.400); if (t > 3) { oval(-2.500, -4, 1.200, 1.700, K); oval(2.500, -4, 1.200, 1.700, K); line('M-2-.500Q0 1.500 2-.500', K, 1.400); } }); },
    eye(t) { staff('#7a5ad0', () => { b('M-15-3Q0-17 15-3Q0 11-15-3Z', t > 3 ? GOLD : WHITE, 2.700, 1.600); disc(0, -3, 6, t > 2 ? '#8d6be0' : TEAL, 2.200); oval(0, -3, 2.200, 4, K); oval(-2, -5, 1.300, 1.300, '#fff'); }); },
    mallet(t) { if (t > 3) { b('M-12-7H0L14-14V14L0 7H-12Z', RED, 2.800, 2); rect(-17, -5, 7, 14, STEEL, 2.500); b(ovalD(14, 0, 4, 14.500), GOLD, 2.600, 1); } else { tube('M-10 17L1-4', 4, GOLD); at(3, -8, .45, 1, () => { rect(-14, -8, 28, 17, '#ff6a55', 2.800, () => line('M0-9V10', '#ff9d8a', 6)); for (const x of [-14, 14]) b(ovalD(x, .5, 3, 9), GOLD, 2.400, .8); }); } },
    toyBomb(t) { const c = t > 3 ? RED : t > 2 ? '#8d6be0' : '#ffd94f'; if (t > 3) return at(0, 0, 0, .9, () => I.mallet(4)); b('M-14 4C-15-4-6-6-3-5C-6-16 12-18 12-7C12-2 16 0 14 6C12 14-12 14-14 4Z', c, 2.800, 2); oval(5, -9, 1.800, 2.200, K); b('M11-8L18-5L11-3Z', '#ff9a3d', 2.200, .6); },
    crook(t) { tube('M-6 19L0-10C2-21 15-20 14-10C13-4 7-4 7-8', 4, t > 3 ? GOLD : '#b4794a'); if (t > 2) { b('M0 0L-9 5L-8-5Z', RED, 2.200, .8); b('M0 0L8 6L9-4Z', RED, 2.200, .8); } },
    sheep(t) { if (t > 2) { line('M-6 14L6 11L-6 8L6 5', K, 4.600); line('M-6 14L6 11L-6 8L6 5', STEEL, 2); } at(0, t > 2 ? -5 : 1, 0, 1, () => { b('M-13 2C-18-4-11-11-6-9C-3-15 6-14 8-9C15-10 17-1 12 3C12 9 4 10 1 7C-3 11-12 9-13 2Z', t > 3 ? '#ffe9a8' : '#fff', 2.700, 1.800); b(ovalD(10, -2, 5.500, 6.500), DARK, 2.300, .8); oval(11, -3, 1.500, 1.800, '#fff'); }); },
    pot(t) { if (t > 2) { tube('M-10 18L1-4', 4, '#8a5430'); at(3, -8, .45, 1, () => rect(-13, -8, 27, 17, t > 3 ? '#ff7a33' : '#b5522a', 2.800, () => line('M-14-3Q-6 6 0-3Q6 6 15-3', t > 3 ? GOLD : '#ffb46a', 4))); } else { flame(0, 11, .800); b('M-13-6H13C13 6 8 9 0 9C-8 9-13 6-13-6Z', DARK, 2.700); b(ovalD(0, -6, 13, 4), '#ff9a3d', 2.500, .6); } },
    lolly(t) { tube('M-6 19L1 0', 3.400, '#fff'); disc(3, -7, t > 2 ? 14 : 11, t > 3 ? '#c79bff' : '#ff8fb4', 2.800, () => { line('M3-7C6-10 9-5 5-2C-2 1-5-8 1-13C10-18 18-6 11 3', '#fff', 3.400); }); if (t > 3) star(3, -7, 5, GOLD, 2); },
    ballGun(t) { gun(t > 3 ? '#8a3a2e' : '#7a8894', STEEL, t > 3 ? '#ff7a33' : DARK, t, () => { b('M-11-15H3L0-6H-8Z', GOLD, 2.400, 1); disc(-4, -16, 5, t > 1 ? '#8c98a4' : '#c9e85a', 2.200); }, t > 2); },
    steelBall(t) { if (t > 3) flame(-7, 0, 1.100); disc(0, 0, t > 3 ? 10 : 7.500, t > 1 ? '#8c98a4' : '#c9e85a', 2.600); shine(-3, -3, 2.400); },
    fastGun(t) { gear(-10, 5, 7.500, GOLD); rect(-14, -8, 17, 13, '#4f9fb8', 2.700); for (const y of t > 2 ? [-8.500, -3, 2.500] : [-6, .5]) rect(3, y, t > 2 ? 18 : 11, 4.800, STEEL, 2.200); rect(t > 2 ? 14 : 8, -10, 4.500, 18, t > 3 ? GOLD : '#4fc3bb', 2.300); disc(-5, -13, 5, '#9fe07a', 2.200); if (t > 3) gear(-5, -13, 7, RED); },
    zip(t) { line('M-20-3H-8M-17 3H-8', '#fff', 2.400); disc(0, 0, 6.500, t > 3 ? '#ff6fa8' : t > 2 ? '#4fd3e8' : '#9fe07a', 2.500); shine(-2, -2, 1.800); },
    trident(t) { const c = t > 3 ? GOLD : t > 2 ? '#ff9a7a' : '#4fc3bb'; tube('M-10 19L2-4', 3.600, c); at(3, -6, .47, 1, () => { b('M-11-12L-8-15L-5-12V-4H-2.500V-15L0-19L2.500-15V-4H5V-12L8-15L11-12V-2C11 3 5 4 0 4C-5 4-11 3-11-2Z', c, 2.500, 1.200); }); },
    surf(t) { at(0, 0, 0, t > 3 ? 1.300 : t > 2 ? 1.150 : 1, () => { b('M-22 13C-20-4-6-19 10-16C20-14 22-4 14-2C16-8 8-9 5-3C2 4 9 11 21 13C8 18-12 18-22 13Z', t > 3 ? '#2f6fd0' : t > 2 ? '#ff9a7a' : '#5cc9ec', 2.800, 2.400, () => line('M-20 15C-12 3-4-6 7-8M-13 16C-8 8-4 3 1 0', '#fff', 2.600)); for (const [x, y] of [[20, -10], [24, 0]]) disc(x, y, 2.400, '#fff', 1.800); }); },
    harpoon(t) { gun('#ff9a3d', STEEL, t > 3 ? GOLD : TEAL, t, () => at(0, -13, 0, .65, () => I.fish(t)), t > 2); },
    fish(t) { b('M-9 0L-20-9L-17 0L-20 9Z', t > 3 ? GOLD : '#ff9a3d', 2.400, 1); b('M-12 0C-6-13 12-12 19 0C12 12-6 13-12 0Z', t > 3 ? '#8d6be0' : t > 2 ? '#4fd3e8' : '#ffb25a', 2.700, 2, () => line('M-3-12V12M3-12V12', '#fff', 2.800)); oval(11, -3, 2, 2.400, K); line('M14 3Q12 5 10 4', K, 1.600); },
    bomb(t) { line('M4-11C6-18 13-17 13-22', K, 5); line('M4-11C6-18 13-17 13-22', '#e2b184', 2.200); star(13, -23, 6, '#ffb52e', 2); disc(0, 1, 13, t > 2 ? '#3d3844' : '#4fc3bb', 2.900, () => { if (t > 3) line('M-14 5Q0 11 14 5', GOLD, 4); }); if (t > 3) { oval(-4, -1, 2.200, 2.800, '#fff'); oval(5, -1, 2.200, 2.800, '#fff'); } shine(-6, -5, 3); },
    racks(t) { const c = ['#ff6fa8', '#4fd3e8', GOLD]; rect(-14, -9, 20, 18, '#5a3f9a', 2.800, () => { if (t > 2) star(-4, 0, 6, GOLD, 1.800); }); (t > 2 ? [-6.500, 0, 6.500] : [-4, 4]).forEach((y, i) => { rect(4, y - 3, 9, 6, STEEL, 2.100); b(`M12 ${y - 4}L21 ${y}L12 ${y + 4}Z`, c[i], 2.200, .8); }); },
    firework(t) { line('M-22 0H-10M-19-5H-11M-19 5H-11', '#ffb52e', 3); rect(-11, -5.500, 18, 11, t > 3 ? '#8d6be0' : '#ff6fa8', 2.600, () => line('M-6-7L-1 7M2-7L7 7', '#fff', 3)); b('M6-8L19 0L6 8Z', GOLD, 2.500, 1.200); },
    scope(t) { tube('M-6 6L-12 19M-4 6L4 19', 3, '#b4794a'); at(0, 0, -.35, 1, () => { rect(-16, -5, 13, 10, t > 3 ? GOLD : '#7a5ad0', 2.600); rect(-4, -7, 17, 14, t > 2 ? '#5a6a8a' : '#b79be8', 2.700); rect(12, -9, 5, 18, GOLD, 2.400); }); },
    comet(t) { const k = t > 3 ? 1.350 : 1; at(0, 0, 0, k, () => { b('M-4-14L-34-7L-24-1L-36 6L-4 14Z', t > 2 ? '#6fc4f5' : '#ffb52e', 2.600, 0); fill('M-2-8L-20-1L-2 8Z', '#fff'); disc(2, 0, 13, t > 2 ? '#7a8894' : '#b58a78', 2.800); for (const [x, y, r] of [[-2, -4, 3.400], [7, 3, 3], [-1, 6, 2]]) oval(x, y, r, r * .85, 'rgba(50,40,60,.35)'); if (t > 3) { oval(4, -2, 2.200, 3, '#fff07a'); oval(11, -2, 2.200, 3, '#fff07a'); } }); },
    starWand(t) { staff(t > 3 ? GOLD : '#fff', () => { star(0, -4, t > 2 ? 14 : 11, t > 3 ? '#ff8fd0' : GOLD, 2.700, .56); if (t > 2) star(0, -4, 6, '#fff', 1.600); }); },
    shooting(t) { const c = t > 3 ? ['#ff6fa8', '#ffb52e', '#4fd3e8'] : ['#ffe9a8', '#ffd45e', '#ffe9a8']; c.forEach((q, i) => line(`M-4 ${(i - 1) * 5}L${-32 + Math.abs(i - 1) * 6} ${(i - 1) * 7}`, q, 5)); star(3, 0, 14, t > 3 ? '#fff3a8' : GOLD, 2.700, .56); },
  };
  Object.assign(I, { // heroes
    heroStar(t) { if (t > 2) for (const s of [-1, 1]) at(0, 0, 0, 1, () => { b(`M${6 * s}-4C${14 * s}-16 ${24 * s}-14 ${26 * s}-8C${24 * s}-2 ${20 * s} 3 ${8 * s} 5Z`, '#fff', 2.400, 1.200); }); star(0, 0, t > 2 ? 15 : 13, t > 3 ? '#ffe45e' : GOLD, 2.800, .56); star(0, 0, 7, t > 3 ? RED : '#fff6cf', 1.800, .56); },
    moonStaff(t) { staff(t > 3 ? GOLD : '#8d6be0', () => { if (t > 3) { disc(0, -4, 13, '#fff3b8', 2.700); oval(-4, -7, 2.600, 2.200, '#f0d680'); oval(4, -1, 3, 2.600, '#f0d680'); star(9, -14, 6, GOLD, 2); } else { at(0, -4, 0, t > 2 ? 1.350 : 1.100, () => moonD('#ffe08a')); if (t > 1) star(5, -5, 5, '#fff', 1.800); } }); },
    moonShot(t) { if (t > 2) { disc(0, 0, 12, t > 3 ? '#fff3b8' : '#ffe08a', 2.600); oval(-4, -3, 2.600, 2.200, '#e8c860'); oval(4, 4, 2, 1.800, '#e8c860'); } else at(0, 0, 0, 1.200, () => moonD('#ffe08a')); },
    fullMoon() { disc(0, 0, 24, '#fff3b8', 3); for (const [x, y, r] of [[-9, -7, 5], [8, 5, 6], [6, -11, 3], [-6, 11, 3.500]]) oval(x, y, r, r * .85, '#ecd074'); },
    sword(t) { const c = t > 3 ? '#ffe9a0' : '#eef5f8'; at(2, -3, .5, 1, () => { if (t > 3) flame(0, -18, 1.300); b('M-5 4V-22L0-31L5-22V4Z', c, 2.700, 1.600, () => line('M0-28V4', 'rgba(74,43,41,.2)', 2)); rect(-11, 3, 22, 6, t > 2 ? RED : GOLD, 2.500); rect(-3, 9, 6, 9, '#8a5430', 2.300); disc(0, 20, 3.600, t > 2 ? GOLD : RED, 2.100); }); },
    katana(t) { at(2, -3, .6, 1, () => { b('M-3 6C-5-8-3-20 4-30C6-18 5-4 3 6Z', t > 3 ? '#b48cff' : '#e4edf1', 2.600, 1.400, () => line('M0-24Q-1-8 0 6', '#fff', 1.600)); b(ovalD(0, 7, 7, 3), GOLD, 2.300, .8); rect(-3, 9, 6, 11, t > 2 ? RED : DARK, 2.300, () => line('M-4 12L4 15M-4 16L4 19', '#fff', 1.500)); }); },
    shuri(t) { star(0, 0, t > 2 ? 15 : 13, t > 3 ? '#b48cff' : '#dfe8ec', 2.700, .36, t > 2 ? 6 : 4); disc(0, 0, 3.400, RED, 2); },
    smoke() { for (const [x, y, r] of [[-10, 5, 9], [10, 6, 9], [0, -6, 11], [0, 9, 9]]) disc(x, y, r, '#9a8fb0', 2.700); fill(ovalD(0, 3, 12, 9), '#9a8fb0'); shine(-3, -10, 3.500); star(9, -14, 6, '#ffb52e', 2); },
    scepter(t) { staff(GOLD, () => { heart(0, -5, t > 2 ? 14 : 11, t > 3 ? '#ff4f78' : '#ff7f98'); shine(-5, -10, 2.600); if (t > 2) at(0, -19, 0, .420, () => I.crownArt()); }); },
    crownArt() { b('M-18 12L-22-12L-10-3L0-18L10-3L22-12L18 12Z', GOLD, 2.900, 2.200); for (const [x, y] of [[-22, -12], [0, -18], [22, -12]]) disc(x, y, 3.400, '#fff', 2); gem(0, 4, 5.500, RED); },
    cannonGun(t) { b('M-9 6L-13 16H-4L0 6Z', '#8a5430', 2.500, 1); rect(-17, -9, 34, 17, t > 3 ? '#3a2f4a' : '#5a5560', 2.800, () => line('M-18-5H18', 'rgba(255,255,255,.3)', 2.600)); rect(14, -12, 7, 23, t > 1 ? GOLD : '#8a8494', 2.600); if (t > 2) { rect(-9, -10, 5, 19, GOLD, 2.200); star(4, -.500, 5, '#fff', 1.700); } line('M-14-9C-16-14-12-16-12-19', K, 4.600); line('M-14-9C-16-14-12-16-12-19', '#e2b184', 2); star(-12, -20, 4.500, '#ffb52e', 1.800); },
    shell(t) { if (t > 3) flame(-8, 0, 1.250); disc(0, 0, t > 2 ? 12 : 10, '#5a5560', 2.800); shine(-4, -4, 3); if (t > 2) { oval(-3, 0, 2, 2.600, '#fff'); oval(5, 0, 2, 2.600, '#fff'); } },
    whirl() { disc(0, 0, 22, '#5cc9ec', 3); line('M16-4C12-18-10-18-14-2C-17 12 2 18 9 8C14 0 4-8-2-2', '#fff', 4); },
    pan(t) { tube('M-16 14L-4 2', 4.600, DARK); if (t > 2) { b('M-10-10H20C20 6 14 12 5 12C-4 12-10 6-10-10Z', t > 3 ? GOLD : '#c9d6da', 2.800, 2); b(ovalD(5, -10, 15, 5), '#ffb46a', 2.600, .8); disc(1, -11, 3, '#fff', 1.800); disc(10, -10, 2.600, '#9fe07a', 1.800); } else { b(ovalD(7, -5, 14, 9), '#c9d6da', 2.800, 1.800); b(ovalD(7, -6, 9, 5.500), '#fff', 2.200, .8); oval(8, -6.500, 3.200, 2.500, '#ffb52e'); } if (t > 1) line('M0-20Q-4-24 0-29M9-20Q5-24 9-29', '#fff', 2.600); },
    stew() { b('M-20-4H20C20 14 12 20 0 20C-12 20-20 14-20-4Z', '#4bb3d8', 3, 2.400, () => line('M-22 6Q0 13 22 6', '#fff', 3)); b(ovalD(0, -4, 20, 7), '#ffb46a', 2.800, .8); disc(-6, -5, 4, '#fff', 2); disc(7, -4, 3.500, '#9fe07a', 2); line('M-8-15Q-12-20-8-25M6-15Q2-20 6-25', '#fff', 3); },
    rayGun(t) { b('M-9 5L-12 15H-4L-1 5Z', '#8d6be0', 2.500, 1); b('M-16-4C-16-13 4-13 8-5V5C4 9-16 9-16 1Z', t > 3 ? GOLD : '#c9b8f0', 2.800, 2); for (const x of t > 2 ? [9, 14, 19] : [9, 14]) b(ovalD(x, -1, 2.600, t > 2 ? 9 : 7.500), t > 3 ? '#ff8fd0' : '#7fd8f5', 2.200, .600); disc(t > 2 ? 24 : 19, -1, 4, '#fff', 2.200); disc(-5, -13, t > 1 ? 6 : 4.500, '#7fd8f5', 2.300); },
    iceFlask() { b('M-6-22H6V-10C20-5 20 18 8 20H-8C-20 18-20-5-6-10Z', '#dff6ff', 3, 2, () => fill('M-22 2Q0 8 22 2V24H-22Z', '#6fc4f5')); rect(-8, -26, 16, 6, '#c98d56', 2.500); flake(0, 8, 8, '#fff', 2.200); },
    orb(t) { if (t > 2) flame(0, -8, t > 3 ? 1.500 : 1.200, t > 3 ? '#8d6be0' : '#ff7a33', t > 3 ? '#ff9ed8' : GOLD); disc(0, 2, 10, t > 3 ? '#c79bff' : t > 1 ? '#ffb52e' : '#ff9a5a', 2.800); shine(-3, -1, 3); b('M-13 8Q0 20 13 8L9 16H-9Z', GOLD, 2.400, 1); },
    fireball() { flame(-6, -10, 1.700); flame(8, -6, 1.400); disc(0, 6, 16, '#ff9a3d', 3); disc(0, 7, 8, '#fff07a', 0.100); shine(-6, 0, 3); },
  });
  function flakeGem(x, y, k) { at(x, y, 0, k, () => { b(starD(0, 0, 13, .5, 6), '#8fdcfa', 2.500, 1.200); flake(0, 0, 7, '#fff', 1.800); }); }
  function moonD(col) { b('M3-10C-9-11-13 3-4 9C3 13 10 9 11 4C5 6-1 2-1-3C-1-6 1-9 3-10Z', col, 2.500, 1.200); }

  /* ---------- the forty paths ----------
     w weapon item, h(t) headgear from tier 2, b(t) back piece from tier 3, m move, r weapon tilt
     s item that flies (default w), sp spin per second, c color, c2 second color, f particles, a puddle colors */
  const G = (t, a, z) => (t > 3 ? z : a);
  const X = {
    mochi: [
      { w: 'needles', m: 'slam', h: t => H.beanie(G(t, '#ff6a55', '#8d6be0'), G(t, '#ffd9cf', GOLD)), b: t => B.cape(G(t, '#ff8a76', '#8d6be0'), '#ffe9dc', t), sp: 9, c: '#ff6a55', c4: '#a98bf0', f: 'fluff' },
      { w: 'bow', m: 'pull', r: 0, h: t => H.brim('#4fae6b', '#2f7f4a', G(t, RED, GOLD)), b: t => B.quiver(G(t, '#8a5430', RED), G(t, '#9fe07a', GOLD)), s: 'arrow', c: '#9fe07a', c4: '#ffd34f', f: 'star' }],
    biscuit: [
      { w: 'horn', m: 'recoil', r: -.2, h: t => H.phones(G(t, RED, GOLD), G(t, DARK, '#8d6be0')), b: t => B.pack(G(t, DARK, '#8d6be0'), GOLD), c: '#ff9d5a', c4: '#b79be8', f: 'note' },
      { w: t => (t > 2 ? 'whistle' : 'lens'), m: 'point', h: t => { H.cap('#b98a5a', '#96683c', null); line('M-24-24Q1-33 26-24M-20-34Q1-42 22-34', '#8a5a34', 2); if (t > 3) star(1, -34, 8, GOLD); }, b: t => B.cape('#c9a06a', G(t, '#96683c', GOLD), t), c: '#8fd08a', c4: '#ffd34f', f: 'paw' }],
    pixel: [
      { w: 'iceStaff', m: 'cast', h: t => H.ice(t), b: t => B.cape(G(t, '#8fd3f0', '#4f86e8'), '#fff', t), s: t => (t > 3 ? 'flakeBall' : 'crystal'), sp4: 6, c: '#8fdcfa', c4: '#6fb4ff', f: 'ice' },
      { w: 'snowGun', m: 'recoil', h: t => { H.beanie('#5cb8ec', '#fff'); H.goggles(G(t, '#ff9d5a', GOLD), '#ffb27a', 1); }, b: t => B.tanks('#dff4fc', G(t, '#5cb8ec', GOLD)), s: 'icicle', c: '#e4f8ff', c4: '#a9e6fa', f: 'fluff' }],
    duke: [
      { w: 'hammer', m: 'slam', h: t => { H.helmet(G(t, '#a9b6bd', '#6a5a7a'), GOLD); H.horns(WHITE, G(t, '#c9a06a', RED)); }, b: t => B.fur('#a0704a', '#7a4f30'), s: t => (t > 3 ? 'skull' : 'ironBone'), sp: 11, c: '#cfd8dc', c4: '#fff0c4', f: 'spark' },
      { w: 'boneGun', m: 'recoil', h: t => { H.cap('#8a5a34', '#6a4326'); H.goggles(G(t, '#d9a070', GOLD), '#c5eefb', 1); }, b: t => B.pack('#5f8f6a', G(t, '#fffaf0', GOLD)), s: 'wingBone', c: '#bfe6a8', c4: '#ffd34f', f: 'fluff' }],
    salem: [
      { w: 'sniper', m: 'recoil', h: t => { line('M-33-8Q1-20 35-8', DARK, 5); disc(17, 0, 13, G(t, '#5f8f6a', GOLD), 2.800); disc(17, 0, 9, '#a4ec8c', 2.200); line('M17-7V7M10 0H24', '#2f6f3a', 1.800); }, b: t => B.cape(G(t, '#3d3a52', '#5a3f9a'), G(t, '#6d6a8a', '#ffb52e'), t), c: '#ff4a5a', c4: '#ffb52e', f: 'spark', bw: 1.300 },
      { w: t => (t > 2 ? 'disco' : 'glow'), m: 'spin', h: t => H.shades(G(t, '#ff6fa8', '#8d6be0'), 'star'), b: t => B.cape(G(t, '#4fd3e8', '#ff6fa8'), GOLD, t), c: '#ff6fa8', c4: '#c79bff', rain: 1, f: 'star' }],
    pepper: [
      { w: 'waterGun', m: 'recoil', h: t => { H.helmet(G(t, RED, '#ffb52e'), G(t, GOLD, RED), t > 3 ? RED : null); }, b: t => B.tanks(RED, GOLD), s: 'blast', c: '#ffb27a', c4: '#ff8a4a', f: 'bubble' },
      { w: 'hoses', m: 'recoil', h: t => { H.helmet(WHITE, G(t, TEAL, GOLD)); disc(1, -33, 7, '#fff3a8', 2.500); }, b: t => B.tanks(G(t, WHITE, RED), G(t, TEAL, GOLD)), s: 'foam', c: '#a9e6dc', c4: '#7fe0d0', f: 'bubble' }],
    goldie: [
      { w: 'spade', m: 'leap', h: t => H.brim('#c9a06a', G(t, '#8a5430', RED), t > 3 ? GOLD : null), b: t => B.pack('#8a6a44', G(t, '#c9a06a', GOLD)), c: '#ffd34f', c4: '#ffd34f', f: 'coin', fl: 'coin' },
      { w: 'present', m: 'leap', h: t => (t > 3 ? H.crown('#ff8fb4', '#fff') : H.flowers(['#ff9db0', '#fff', '#c79bff'])), b: t => (t > 3 ? B.wings('#fff', '#ffb9cc') : B.cape('#ff9db0', '#fff', t)), c: '#ff8fa8', c4: '#ff8fa8', f: 'heart', fl: 'heart' }],
    latte: [
      { w: 'music', m: 'cast', h: t => { b('M-26-14C-24-36-4-46 18-42C32-40 44-30 47-14C38-24 32-24 26-14Q1-25-26-14Z', G(t, '#8d6be0', '#5a3f9a'), 2.900, 2.400, () => { for (const [x, y] of [[-8, -28], [8, -34], [18, -26], [32, -32]]) fill(starD(x, y, 3.500), GOLD); }); b('M-29-13Q-30-21-24-21Q1-31 26-21Q32-21 31-13Q1-23-29-13Z', WHITE, 2.600); disc(47, -11, 6, G(t, WHITE, GOLD), 2.500); }, b: t => B.cape(G(t, '#b79be8', '#5a3f9a'), GOLD, t), c: '#b79be8', c4: '#b79be8', fl: 'moon', f: 'star' },
      { w: 'mug', m: 'cast', h: t => { H.band(G(t, '#ff9d5a', RED), 0); H.goggles(G(t, '#ff9d5a', GOLD), '#aee6f2', 1); }, b: t => B.wings(G(t, '#fff3dc', '#aef0ea'), GOLD), c: '#4fd3e8', c4: '#4fd3e8', fl: 'note', f: 'note' }],
    nori: [
      { w: 'coil', m: 'cast', h: t => { b('M-26-16L-40-26L-26-27L-34-46L-16-35L-14-56L-1-38L10-59L14-37L32-50L27-30L43-29L29-16Q1-28-26-16Z', G(t, '#8fb8ff', '#b48cff'), 2.900, 2.400); fill('M-20-20L-26-24L-16-26L-20-36L-9-28L-8-42L2-30L9-44L13-28L24-36L20-24L30-24L26-18Q1-28-20-20Z', '#fff'); }, b: t => B.spark(G(t, '#8fb8ff', '#b48cff'), '#fff'), c: '#8fc4ff', c4: '#c9a5ff', f: 'spark', cw: 1.500 },
      { w: 'plug', m: 'slam', h: t => { H.helmet(GOLD, G(t, '#4fd3e8', RED)); disc(1, -50, 7, '#fff9c9', 2.500); line('M-2-49L1-53L4-49', '#ffb52e', 1.800); }, b: t => B.pack(DARK, G(t, '#4fd3e8', GOLD)), c: '#5fe8e0', c4: '#fff07a', f: 'spark' }],
    duchess: [
      { w: 'flask', m: 'cast', h: t => H.crown(G(t, '#9fe07a', '#8d5bc4'), G(t, '#fff', '#b8f08a'), t > 3), b: t => B.cape(G(t, '#5f9a4a', '#6a3f9a'), G(t, '#c5f0a0', '#b8f08a'), t), c: '#9fe07a', c4: '#b07fe0', a: ['#7cc653', '#a5e07c', '#d8f7b8'], a4: ['#7a4ab8', '#8fd05a', '#d8b8ff'], f: 'bubble' },
      { w: 'popper', m: 'leap', h: t => H.party(G(t, '#ff7fb0', '#8d6be0'), GOLD), b: t => B.cape(G(t, '#ffb0d0', '#8d6be0'), G(t, '#fff', '#ff9ed0'), t), c: '#ff9ed0', c4: '#c79bff', a: ['#ff8fc4', '#ffc0e0', '#ffe6f4'], a4: ['#b48cff', '#ff9ed0', '#ffe9a8'], f: 'conf' }],
    storm: [
      { w: 'viking', m: 'cast', h: t => { H.helmet('#8fb8d8', '#fff'); H.horns('#e4f6ff', G(t, '#6fb4e8', GOLD)); }, b: t => B.fur('#eef6fa', G(t, '#a9cfe4', '#6fb4ff')), c: '#8fdcfa', c4: '#6fb4ff', f: 'ice' },
      { w: 'flag', m: 'leap', h: t => { H.cap(G(t, '#4f86e8', RED), WHITE); H.goggles(G(t, '#c98d56', GOLD), '#ffcf8a', 1); }, b: t => B.cape(G(t, '#4f86e8', RED), '#fff', t), c: '#8fb4ff', c4: '#ff9d8a', f: 'paw' }],
    mango: [
      { w: 'log', m: 'slam', r: -.5, h: t => H.beanie(G(t, '#d9483a', '#8a3a2e'), G(t, WHITE, GOLD)), b: t => blobPlaid(t), sp: 13, c: '#d9a468', c4: '#d9a468', f: 'star' },
      { w: 'rang', m: 'spin', h: t => (t > 3 ? H.band(RED, 1) : H.cap(G(t, '#4fc3bb', RED), '#ff9d5a', WHITE, 1)), b: t => B.quiver('#4fc3bb', G(t, '#ff9d5a', GOLD)), sp: 20, c: '#ffb27a', c4: '#ffb52e', f: 'star' }],
    maple: [
      { w: 'bowl', m: 'slam', h: t => H.cap(G(t, '#3a4a6a', '#5a3f9a'), GOLD, WHITE), b: t => B.cape(G(t, '#e0503e', '#5a3f9a'), GOLD, t), s: t => (t > 3 ? 'fireBowl' : 'bowl'), sp: -9, c: '#8fa0c8', c4: '#ff8a4a', f: 'spark' },
      { w: 'bounce', m: 'leap', h: t => { H.helmet(G(t, '#4fc3bb', '#ff6fa8'), WHITE); H.goggles(DARK, '#ffe08a', 1); }, b: t => B.wings(G(t, '#d3f1ec', '#ffe0ee'), G(t, '#4fc3bb', '#ff6fa8')), sp: -11, c: '#7fe0d0', c4: '#ff8fc4', f: 'bubble' }],
    cleo: [
      { w: 'sun', m: 'cast', h: t => { b(starD(1, -34, 22, .68, 12), '#ff9a3d', 2.700, 1.400); disc(1, -34, 12, GOLD, 2.500); H.band(GOLD, 0); }, b: t => B.wings(G(t, GOLD, '#ffb52e'), G(t, '#ff9a3d', RED)), c: '#ffb52e', c4: '#ff7a33', f: 'fire' },
      { w: 'eye', m: 'cast', h: t => { b('M-36 6C-42-30-22-46 1-46C24-46 44-30 38 6L30 4C32-10 26-22 1-22C-24-22-30-10-28 4Z', G(t, TEAL, '#8d6be0'), 2.900, 2.200, () => line('M-40-6L-26-8M-38-18L-24-18M42-6L28-8M40-18L26-18M-26-34L-14-24M28-34L16-24', GOLD, 4)); b('M-9-32Q1-42 11-32Q1-22-9-32Z', WHITE, 2.300, .8); disc(1, -32, 3.500, G(t, '#8d6be0', RED), 1.800); }, b: t => B.cape(G(t, TEAL, '#8d6be0'), GOLD, t), c: '#5fd0c4', c4: '#b48cff', f: 'spark' }],
    clover: [
      { w: 'mallet', m: 'slam', h: t => { b('M-24-17C-32-36-46-36-48-24C-46-46-26-50-14-38C-12-56 14-56 16-38C28-50 48-46 50-24C48-36 34-36 26-17Q1-28-24-17Z', G(t, '#8d6be0', RED), 2.900, 2.400, () => fill('M1-60H20V-34H60V-10H1Z', GOLD)); for (const [x, y] of [[-48, -22], [1, -52], [50, -22]]) disc(x, y, 4.500, GOLD, 2.300); }, b: t => B.pack(G(t, '#ff9d5a', RED), GOLD), s: 'toyBomb', c: '#ffd94f', c4: '#ff8a76', f: 'note' },
      { w: 'crook', m: 'point', h: t => { b('M-26-14C-36-18-34-32-24-32C-26-44-12-50-4-45C4-53 20-50 20-41C32-42 38-28 30-22C32-16 28-12 24-15Q1-26-26-14Z', G(t, '#fff', '#ffe9a8'), 2.900, 2.600); if (t > 3) H.halo(GOLD); }, b: t => B.fur('#fff', '#ece2d6'), s: 'sheep', c: '#ffffff', c4: '#ffe9a8', f: 'fluff' }],
    toffee: [
      { w: 'pot', m: 'slam', h: t => { b('M-26-15L-12-44Q1-49 14-44L28-15Q1-27-26-15Z', '#7a4a3a', 2.900, 2.400, () => { line('M-10-46V-28M2-46V-22M12-46V-32', '#ff7a33', 5.500); }); if (t > 3) flame(1, -52, 1); else b(ovalD(1, -45, 13, 4), '#ff9a3d', 2.300, .6); }, b: t => B.cape(G(t, '#b5522a', '#ff7a33'), GOLD, t), c: '#ff9a3d', c4: '#ff7a33', a: ['#d9481f', '#ff8a3a', '#ffd45e'], a4: ['#c22f14', '#ff6a2a', '#fff07a'], f: 'fire' },
      { w: 'lolly', m: 'cast', h: t => { H.cap(G(t, '#ff8fb4', '#c79bff'), WHITE); line('M-14-42L-6-24M0-46L6-26M14-43L18-28', '#fff', 4); disc(1, -48, 5, G(t, RED, GOLD), 2.300); }, b: t => B.cape(G(t, '#ff8fb4', '#c79bff'), '#fff', t), c: '#ff9ec4', c4: '#c79bff', a: ['#ff7fb0', '#ffa9cc', '#ffe0ee'], a4: ['#b07fe8', '#ff9ec4', '#fff0c8'], f: 'conf' }],
    tinker: [
      { w: 'ballGun', m: 'recoil', h: t => { H.helmet(G(t, '#7a8894', '#8a3a2e'), GOLD); H.goggles(DARK, G(t, '#aee6f2', '#ffb52e'), 1); }, b: t => B.tanks('#7a8894', G(t, GOLD, '#ff7a33')), s: 'steelBall', c: '#c0ccd6', c4: '#ff8a4a', f: 'spark' },
      { w: 'fastGun', m: 'jitter', h: t => { H.goggles(GOLD, G(t, '#9fe07a', '#ff8fc4'), 0); if (t > 3) gear(1, -34, 12, RED); }, b: t => { gear(-34, 12, 15, G(t, STEEL, GOLD)); gear(33, 16, 13, '#4fc3bb'); }, s: 'zip', c: '#9fe07a', c4: '#ff8fc4', f: 'star' }],
    pearl: [
      { w: 'trident', m: 'cast', h: t => { b('M-22-20C-30-34-22-46-13-42C-10-56 12-56 15-42C24-46 32-34 24-20Q1-13-22-20Z', G(t, '#ffb0a0', GOLD), 2.900, 2.200, () => line('M1-18V-52M-4-18L-16-42M6-18L18-42', 'rgba(74,43,41,.25)', 2.400)); disc(1, -23, 5, '#fff', 2.300); }, b: t => B.cape(G(t, '#ff9a7a', '#2f6fd0'), G(t, '#ffd9cf', '#a9e6fa'), t), s: 'surf', c: '#7fd3ee', c4: '#6f9ff0', f: 'bubble' },
      { w: 'harpoon', m: 'recoil', h: t => { line(ovalD(1, -5, 36, 31), K, 9); line(ovalD(1, -5, 36, 31), G(t, '#d98a4a', GOLD), 4.600); for (const [x, y] of [[-26, -27], [28, -27], [1, -36]]) disc(x, y, 4, G(t, GOLD, WHITE), 2.200); }, b: t => B.tanks('#ff9a3d', G(t, WHITE, GOLD)), s: 'fish', c: '#ffc27a', c4: '#8fe0ee', f: 'bubble' }],
    cinder: [
      { w: 'bomb', m: 'slam', h: t => H.top(G(t, DARK, '#3d2f5a'), G(t, RED, GOLD)), b: t => B.cape(G(t, DARK, '#3d2f5a'), G(t, RED, '#ff9a3d'), t), sp: 6, c: '#ff9a3d', c4: '#ff7a33', f: 'fire' },
      { w: 'racks', m: 'recoil', h: t => { H.shades(G(t, '#4fd3e8', GOLD), 'star'); if (t > 3) H.ants('#fff', '#ff6fa8'); }, b: t => { for (const [x, c, y] of [[-40, '#ff6fa8', 0], [-28, '#4fd3e8', -8]]) { rect(x, y + 8, 10, 26, c, 2.500, () => line(`M${x - 2} ${y + 18}H${x + 12}`, '#fff', 3)); b(`M${x - 2} ${y + 9}L${x + 5} ${y - 5}L${x + 12} ${y + 9}Z`, GOLD, 2.500, 1); } }, s: 'firework', c: '#ff8fd0', c4: '#c79bff', rain: 1, f: 'star' }],
    nova: [
      { w: 'scope', m: 'point', h: t => { H.bubble(); b('M-30-6C-26-22 28-22 32-6C28 10-26 10-30-6Z', G(t, 'rgba(111,196,245,.55)', 'rgba(255,212,94,.55)'), 2.600, 0); line('M-20-9Q-10-15 0-15', '#fff', 3); }, b: t => B.tanks('#7a8894', G(t, '#6fc4f5', GOLD)), s: 'comet', c: '#8fd0ff', c4: '#6fb4ff', f: 'fire' },
      { w: 'starWand', m: 'spin', h: t => { H.bubble(); H.halo(G(t, GOLD, '#ff8fd0')); if (t > 2) for (const [x, y] of [[-20, -45], [1, -52], [22, -45]]) star(x, y, 6, G(t, '#fff', GOLD), 2); }, b: t => B.wings(G(t, '#fff3c4', '#ffd0ec'), G(t, GOLD, '#8d6be0')), s: 'shooting', c: '#ffe08a', c4: '#ff9ed8', f: 'star' }],
  };
  // heroes have one line of forms: weapon at level 3, headgear at 5, cape or pack at 7, final form at 10
  Object.assign(X, {
    captain: [{ w: 'heroStar', m: 'leap', h: t => { H.helmet(G(t, '#2f86c8', RED), GOLD, t > 3 ? GOLD : null); star(1, -31, 8, '#fff', 2.200); }, b: t => (t > 3 ? B.wings('#fff', GOLD) : B.cape('#2f86c8', GOLD, t)), sp: 7, c: '#ffd34f', c4: '#ffd34f', f: 'star' }],
    luna: [{ w: 'moonStaff', m: 'cast', h: t => { b('M-18-24C-14-42-8-54 6-62C16-66 26-60 25-52C19-55 17-50 19-44L22-24Z', G(t, '#6a5ad0', '#3d2f7a'), 2.900, 2.400, () => { for (const [x, y] of [[0, -34], [10, -48], [13, -32]]) fill(starD(x, y, 4), GOLD); }); b('M-38-16C-38-25-22-26-18-24Q1-31 22-24C28-26 42-24 41-16C28-10 18-18 1-18C-16-18-26-10-38-16Z', G(t, '#8d7be8', GOLD), 2.800); disc(25, -52, 4.500, GOLD, 2.200); }, b: t => (t > 3 ? B.wings('#cfe4ff', '#8d7be8') : B.cape('#6a5ad0', GOLD, t)), s: 'moonShot', sp: 2, c: '#c9bcff', c4: '#fff0a8', f: 'star' }],
    bark: [{ w: 'sword', m: 'slam', h: t => { H.helmet(G(t, '#e4edf1', '#ffe08a'), RED, RED); if (t > 3) H.horns('#fff', RED); }, b: t => B.cape(G(t, RED, '#8a2f4a'), GOLD, t), c: '#dfeaf0', c4: '#ffb27a', f: 'spark' }],
    shadow: [{ w: 'katana', m: 'spin', h: t => { b('M-35-10C-38-36-18-47 1-47C20-47 40-36 37-10L30-8Q26-19 1-19Q-24-19-28-8Z', G(t, '#3a4650', '#3d2f5a'), 2.900, 2.600); b('M1-30C-10-34-20-44-20-56C-12-46-6-42 1-42C8-42 14-46 22-56C22-44 12-34 1-30Z', G(t, GOLD, '#b48cff'), 2.600, 1.200); disc(1, -34, 4.500, RED, 2); }, b: t => (t > 3 ? B.wings('#4a3a6a', '#b48cff') : B.cape('#3a4650', RED, t)), s: 'shuri', sp: 20, c: '#ff8f80', c4: '#c79bff', f: 'spark' }],
    queen: [{ w: 'scepter', m: 'cast', h: t => { H.crown(GOLD, G(t, RED, '#ff8fd0'), 1); b('M-24-20Q1-14 26-20L25-13Q1-7-23-13Z', '#fff', 2.600, 1.200); }, b: t => (t > 3 ? B.wings('#fff3c4', GOLD) : (B.fur('#fffdf8', K), B.cape(RED, '#fffdf8', 4))), c: '#ffd34f', c4: '#ffb9dc', f: 'heart', bw: 1.200 }],
    sue: [{ w: 'cannonGun', m: 'recoil', h: t => { b('M-40-14C-48-34-30-38-22-36C-18-54-6-58 1-58C10-58 20-52 24-36C34-38 50-34 42-14Q1-34-40-14Z', G(t, '#4a3440', '#8a2f3a'), 2.900, 2.600); line('M-39-17Q1-37 41-17', GOLD, 3.600); oval(1, -44, 7, 6, '#fff6ea'); line('M-4-37H6', '#fff6ea', 4.600); oval(-2, -44, 1.700, 2, K); oval(4, -44, 1.700, 2, K); b('M22-40C28-54 40-58 48-54C44-44 36-36 26-33Z', G(t, RED, GOLD), 2.400, 1.200); }, b: t => B.cape(G(t, '#35608c', '#8a2f3a'), GOLD, t), s: 'shell', c: '#c9bfd6', c4: '#ff9a4a', f: 'fire' }],
    miso: [{ w: 'pan', m: 'cast', h: t => { b('M-21-26C-40-28-38-50-22-49C-20-62-4-65 1-58C8-65 23-62 24-49C40-50 40-28 23-26Z', '#fff', 2.900, 2.800, () => line('M-9-42V-30M1-46V-30M11-42V-30', '#dccfc4', 2.400)); b('M-22-31Q1-37 24-31L23-18Q1-25-21-18Z', G(t, RED, GOLD), 2.700); star(1, -28, 5, '#fff', 1.800); }, b: t => B.cape('#fff6ea', G(t, RED, GOLD), t), c: '#ffc27a', c4: '#ffd34f', a: ['#f0a848', '#ffcf8a', '#fff0d0'], a4: ['#ff8a3a', '#ffd45e', '#fff6d0'], f: 'bubble' }],
    puff: [{ w: 'rayGun', m: 'recoil', h: t => { H.ants(G(t, '#c9d6da', GOLD), G(t, '#7fd8f5', '#ff8fd0')); H.band(G(t, '#8d6be0', GOLD), 0); disc(1, -19, 5.500, '#7fd8f5', 2.200); }, b: t => B.tanks('#c9b8f0', G(t, '#7fd8f5', GOLD)), c: '#9fe2fa', c4: '#c9a5ff', f: 'ice' }],
    ryu: [{ w: 'orb', m: 'slam', h: t => { both(() => b('M9-27C10-42 18-54 32-60C32-48 30-36 20-24Z', G(t, GOLD, '#ff9ed8'), 2.700, 1.600, () => line('M8-36L28-34M12-46L32-43', 'rgba(74,43,41,.25)', 2.400))); b('M-8-28L-5-42L1-32L7-46L10-28Q1-22-8-28Z', G(t, '#ff7a33', '#8d6be0'), 2.500, 1.200); if (t > 3) flame(1, -48, .9, '#8d6be0', '#ff9ed8'); }, b: t => { at(0, 2, 0, t > 3 ? 1.120 : 1.050, () => B.wings(G(t, '#ff8a5c', '#a98bf0'), G(t, RED, '#5a3f9a'))); }, c: '#ff9a4a', c4: '#c79bff', f: 'fire' }],
  });
  const FORM = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 4];
  TP.heroForm = (k, level) => (FORM[level] ? k + '|0|' + FORM[level] : '');
  TP.artPic = (name, px) => { // one drawing on its own, for buttons
    const im = document.createElement('canvas'); im.width = im.height = px * 2; im.style.width = im.style.height = px + 'px';
    const g = im.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.translate(px, px); g.scale(px / 31, px / 31); TP.petPens.into(g, () => I[name](4)); im.setAttribute('aria-hidden', 'true'); return im;
  };
  TP.POWERART = { captain: 'heroStar', luna: 'fullMoon', bark: 'sword', shadow: 'smoke', queen: 'crownArt', sue: 'whirl', miso: 'stew', puff: 'iceFlask', ryu: 'fireball' };
  TP.drawArt = (ctx, name, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s / 50, s / 50); ctx.lineJoin = ctx.lineCap = 'round'; TP.petPens.into(ctx, () => I[name](4)); ctx.restore(); };
  function blobPlaid(t) { blob('M-14 12C-30 18-42 31-48 43Q-36 39-27 44Q-14 39 0 44Q14 39 26 44Q34 40 40 43C36 30 28 19 14 12Z', G(t, '#d9483a', '#8a3a2e'), { off: 3, lw: 2.900, marks() { line('M-50 34H44M-50 24H44M-36 10V46M-22 10V46M26 10V46', G(t, '#7a2a24', GOLD), 3.400); } }); }

  /* ---------- lookups. A look is written "pet|path|tier"; an empty one means the plain pet ---------- */
  TP.lookOf = (k, up) => { if (TP.isHero(k)) return TP.heroForm(k, up[0] + 1); if (!X[k] || !up || !(up[0] || up[1])) return ''; const p = up[1] > up[0] ? 1 : 0; return k + '|' + p + '|' + up[p]; };
  const LEGEND = {
    mochi: ['#ff5d8a', '#ffe27a'],
    biscuit: ['#ffb52e', '#7fe08a'],
    pixel: ['#bfeeff', '#7fd0ff'],
    duke: ['#ffe9b0', '#9fe07a'],
    salem: ['#ff8a3d', '#ff9ee8'],
    pepper: ['#4fc4f5', '#ff6a55'],
    goldie: ['#ffd34f', '#ff9db8'],
    latte: ['#b79bff', '#5fe8e0'],
    nori: ['#fff07a', '#8fb4ff'],
    duchess: ['#c58bff', '#ff9ed0'],
    storm: ['#d8f4ff', '#ffb27a'],
    mango: ['#9fd86a', '#ffcf4a'],
    maple: ['#ff7a33', '#7fe0d0'],
    cleo: ['#ffc93d', '#b48cff'],
    clover: ['#ff7f98', '#c9f0a0'],
    toffee: ['#ff6a3a', '#ffa9dc'],
    tinker: ['#ff9a4a', '#8ff0c0'],
    pearl: ['#5fa8ff', '#6fe8e0'],
    cinder: ['#ff8f3a', '#ff8fd8'],
    nova: ['#8fb0ff', '#d0a5ff'],
  };
  const SIZE = [0, .92, 1.050, 1.200, 1.360, 1.480], memo = new Map(), pick = (q, t) => (typeof q === 'function' ? q(t) : q);
  TP.look = v => {
    if (!v) return null;
    let o = memo.get(v);
    if (o !== undefined) return o;
    const [k, p, n] = v.split('|'), L = X[k] && X[k][p], t = +n;
    if (!L || !(t > 0)) { memo.set(v, null); return null; }
    const w = pick(L.w, t), s = pick(L.s || L.w, t), col = t > 4 && LEGEND[k] ? LEGEND[k][p] : t > 3 ? L.c4 : L.c;
    o = { v, t, col, move: L.m, float: t > 1 ? L.fl : null, fx: L.f, rain: L.rain, item: s, spin: (t > 3 && L.sp4) || L.sp || 0, puddle: t > 3 ? L.a4 : L.a, beam: (L.bw || 1) * (.8 + t * .2), chain: (L.cw || 1) * (.8 + t * .2), size: [0, 1.050, 1.150, 1.300, 1.500, 1.800][t],
      cast: { prop: () => at(L.m === 'recoil' || L.m === 'pull' || L.m === 'jitter' ? 32 : 30, t > 2 && L.m !== 'recoil' ? 21 : 26, L.r || 0, SIZE[t], () => I[w](t)), stick: 0 } };
    if (t > 1) o.cast.hat = () => L.h(t);
    if (t > 2) o.cast.back = () => L.b(t);
    memo.set(v, o);
    return o;
  };
  // the legend around a pet with all five upgrades: rays, its own shots circling it, and a crown. front = the half that passes before the pet
  TP.drawLegend = (ctx, L, t, front) => {
    if (!front) {
      ctx.save(); ctx.translate(0, -2); ctx.rotate(-t * .25); ctx.globalAlpha *= .55; ctx.fillStyle = L.col; ctx.beginPath();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - .13) * 66, Math.sin(a - .13) * 66); ctx.lineTo(Math.cos(a + .13) * 66, Math.sin(a + .13) * 66); } ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * Math.PI * 2 / 3, z = Math.sin(a); if (z > 0 !== front) continue;
      TP.drawLookShot(ctx, L, Math.cos(a) * 56, 6 + z * 17, 34 + z * 5, -.5, t);
    }
    if (front) { ctx.save(); ctx.translate(1, -66 + Math.sin(t * 2.4) * 2); ctx.scale(.62, .62); ctx.lineJoin = ctx.lineCap = 'round'; TP.petPens.into(ctx, () => I.crownArt()); ctx.restore(); }
  };
  // flying things reuse the same drawings, baked once per size
  const baked = new Map();
  TP.drawLookShot = function (ctx, L, x, y, s, a, t) {
    const m = ctx.getTransform(), px = Math.ceil(s * Math.hypot(m.a, m.b) / 8) * 8, key = L.item + L.t + '.' + px;
    let im = baked.get(key);
    if (!im) {
      if (baked.size > 90) baked.clear();
      im = document.createElement('canvas'); im.width = im.height = Math.ceil(px * 1.1);
      const g = im.getContext('2d'); g.lineJoin = g.lineCap = 'round'; g.translate(im.width / 2, im.height / 2); g.scale(px / 100, px / 100);
      TP.petPens.into(g, () => I[L.item](L.t)); baked.set(key, im);
    }
    const w = s * 1.1 * L.size;
    ctx.save(); ctx.translate(x, y); ctx.rotate(L.spin ? (t || 0) * L.spin : a || 0);
    if (!L.spin && Math.cos(a || 0) < 0) ctx.scale(1, -1);
    ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore();
  };
  TP.lookFloat = { coin: () => { disc(0, 0, 8, GOLD, 2.600); paw(0, 0, 5, '#b96d17'); }, heart: () => heart(0, 0, 8, '#ff6f91'), moon: () => moonD('#fff0b0'), note: () => note(0, 0, 1, '#4fd3e8') };
  TP.LOOKS = X;
})();
