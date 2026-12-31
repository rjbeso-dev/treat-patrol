// Treat Patrol: scenery of worlds 5 to 12. Load after world.js, which lends its drawing helpers through TP.artKit.
// Every prop sits in a box of about 100 by 100 with the floor near y = 37. v (0 to 1) picks the colour or the side.
(function (root) {
  const TP = root.TP, { D, E, L, B, box, star, heart, flower, ground, mix, PROPS, TUFTS } = TP.artKit, OUTC = '#4a2b29';
  const shade = (f, t = 0.25) => mix(f, '#4a2b49', t);

  PROPS.autumn = [
    (c, v) => { // maple
      ground(c, 34, 37); const f = v > 0.5 ? '#f08a3c' : '#e2603f';
      D(c, 'M-6 8H7V38H-6z', '#92592f', 5);
      B(c, 'M0 -50C20 -52 30 -36 28 -24C44 -18 42 12 22 14C10 22 -12 22 -22 14C-42 12 -44 -18 -28 -24C-30 -38 -20 -50 0 -50z', f, q => { D(q, 'M18 -54C28 -20 18 8 -26 14L0 30H50V-54z', shade(f, 0.2), 0); D(q, 'M-26 -10C-26 -18 -22 -23 -16 -25', null, 5, mix(f, '#ffffff', 0.5)); });
      D(c, 'M30 34l6 -5l5 6l-6 4z', f, 3.5); D(c, 'M-34 36l-3 -7l8 0l1 6z', '#ffc94d', 3.5);
    },
    (c, v) => { // pumpkin
      ground(c, 40, 35); D(c, 'M-3 -12C-4 -22 2 -28 9 -28L11 -21C6 -20 5 -16 6 -11z', '#6b8f3a', 4.5);
      B(c, 'M0 -12C10 -20 24 -18 32 -8C44 8 38 32 22 34C14 38 -14 38 -22 34C-38 32 -44 8 -32 -8C-24 -18 -10 -20 0 -12z', '#ff9d45', q => { D(q, 'M20 -20C34 6 24 30 6 42H50V-20z', '#e27a2a', 0); D(q, 'M-14 -14C-24 0 -24 20 -14 34M14 -14C24 0 24 20 14 34M0 -10V36', null, 3.5, '#d96f24'); });
      if (v > 0.5) { D(c, 'M-17 6L-9 -3L-4 6zM17 6L9 -3L4 6z', OUTC, 0); D(c, 'M-16 14C-8 20 8 20 16 14C14 27 -14 27 -16 14z', OUTC, 0); }
    },
    (c, v) => { // mushrooms
      ground(c, 40, 35); const f = v > 0.5 ? '#e2603f' : '#c98a55';
      const cap = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); B(c, 'M-9 30C-6 16 -7 8 -8 0H8C7 8 6 16 9 30z', '#fff6e2', q => D(q, 'M3 -2H14V32H5z', '#e8d3b4', 0)); B(c, 'M-30 2C-30 -36 30 -36 30 2C14 8 -14 8 -30 2z', f, q => { D(q, 'M10 -34C24 -14 16 2 4 10H36V-34z', shade(f, 0.2), 0); E(q, -13, -13, 5, 4, '#fff6e2', 0); E(q, 4, -19, 4.5, 3.5, '#fff6e2', 0); E(q, 15, -6, 4.5, 3.5, '#fff6e2', 0); }); c.restore(); };
      cap(22, 14, 0.7); cap(-8, 4, 1);
    },
    c => { // leaf pile
      ground(c, 44, 35);
      B(c, 'M-44 35C-44 18 -30 14 -24 4C-14 -12 12 -14 22 2C30 14 44 18 44 35z', '#f0a23e', q => { D(q, 'M16 -14C24 10 12 28 -8 40H50V-14z', '#d9822f', 0); [[-26, 24, '#e2603f'], [-8, 8, '#ffd45e'], [8, 24, '#e2603f'], [26, 20, '#ffd45e'], [-10, 30, '#c9762f']].forEach(p => D(q, `M${p[0] - 9} ${p[1]}C${p[0] - 3} ${p[1] - 9} ${p[0] + 5} ${p[1] - 8} ${p[0] + 9} ${p[1]}C${p[0] + 4} ${p[1] + 7} ${p[0] - 4} ${p[1] + 6} ${p[0] - 9} ${p[1]}z`, p[2], 3)); });
      D(c, 'M-8 -10l-4 -9l9 2l4 -8l4 9l8 1l-7 8z', '#e2603f', 4);
    },
  ];
  PROPS.desert = [
    (c, v) => { // cactus
      ground(c, 30, 37); c.save(); if (v > 0.5) c.scale(-1, 1); const f = '#6fb86a';
      B(c, 'M-10 37V10H-20C-34 10 -36 0 -36 -14C-36 -24 -22 -24 -22 -14V-4H-10V-36C-10 -52 12 -52 12 -36V8H22V-6C22 -16 36 -16 36 -6C36 12 34 22 20 22H12V37z', f, q => { D(q, 'M4 -52V40H50V20H12V-52z', '#4f9a58', 0); D(q, 'M-3 -34V-26M-3 -14V-6M-3 6V14M-29 -12V-6M29 -2V4', null, 3.5, '#d9f0b8'); });
      flower(c, 1, -46, 9, '#ff9db0'); c.restore();
    },
    (c, v) => { // stacked red rocks
      ground(c, 44, 35); const f = v > 0.5 ? '#e08a5a' : '#d9784f';
      B(c, 'M-44 35C-46 18 -34 10 -20 12H22C38 10 46 20 42 35z', f, q => { D(q, 'M14 6C22 20 14 30 4 40H50V6z', shade(f, 0.22), 0); D(q, 'M-46 26C-20 20 20 28 46 22', null, 4, mix(f, '#ffe0b0', 0.5)); });
      B(c, 'M-26 12C-30 -4 -20 -12 -8 -10C10 -14 26 -8 24 12z', mix(f, '#ffe0b0', 0.25), q => D(q, 'M6 -16C14 -2 10 8 2 16H30V-16z', f, 0));
      B(c, 'M-13 -10C-16 -24 -4 -32 6 -28C16 -26 16 -16 13 -10z', f, q => D(q, 'M5 -32V-6H20V-32z', shade(f, 0.22), 0));
    },
    (c, v) => { // little tent
      ground(c, 44, 36); const f = v > 0.5 ? '#4fb3ae' : '#ff8a76';
      L(c, [[-6, -40], [4, -26]], 5); L(c, [[7, -40], [-3, -26]], 5);
      B(c, 'M0 -34L40 36H-40z', '#fff1d8', q => { D(q, 'M-17 -4H17L23 10H-23z', f, 0); D(q, 'M-33 24H33L40 36H-40z', f, 0); D(q, 'M10 -34L18 40H50z', 'rgba(74,43,41,.14)', 0); });
      D(c, 'M0 2L14 36H-14z', '#6b3a33', 5);
    },
    (c, v) => { // clay jars
      ground(c, 42, 36); const f = v > 0.5 ? '#c9713f' : '#4fb3ae';
      const jar = (x, y, k, a) => { c.save(); c.translate(x, y); c.scale(k, k); B(c, 'M-10 -30H10V-22C28 -14 28 22 12 32H-12C-28 22 -28 -14 -10 -22z', a, q => { D(q, 'M6 -32C24 -6 18 20 2 36H34V-32z', shade(a, 0.2), 0); D(q, 'M-30 -4L-20 4L-10 -4L0 4L10 -4L20 4L30 -4', null, 4, '#fff1d8'); }); D(c, 'M-14 -36H14V-28H-14z', mix(a, '#ffffff', 0.25), 5); c.restore(); };
      jar(20, 14, 0.7, f); jar(-13, 3, 1, '#e8a07c');
    },
  ];
  PROPS.farm = [
    c => { // round hay bale
      ground(c, 44, 35);
      B(c, 'M-10 -26H22C40 -26 44 -10 44 5S40 35 22 35H-10z', '#e6b548', q => D(q, 'M-10 14H50V40H-10zM4 -26V36M22 -26V36', '#cf9a34', 3, '#b98428'));
      B(c, 'M-40 5a30 30 0 1 0 60 0a30 30 0 1 0 -60 0z', '#ffd76a', q => D(q, 'M-10 5C-6 -2 2 4 -2 11C-8 18 -22 12 -20 0C-18 -14 6 -14 9 4C12 24 -26 30 -31 4C-34 -20 8 -28 16 0', null, 3.5, '#cf9a34'));
    },
    (c, v) => { // sunflowers
      ground(c, 34, 37);
      const sun = (x, y, k) => { L(c, [[x, y], [x, 37]], 7); L(c, [[x, y], [x, 37]], 3, '#6cbd4f'); for (let i = 0; i < 10; i++) { const a = i * 0.628; E(c, x + Math.cos(a) * 15 * k, y + Math.sin(a) * 15 * k, 8 * k, 5 * k, '#ffc94d', 3.5, a); } E(c, x, y, 11 * k, 11 * k, '#8a5430', 4); };
      sun(16, -4, 0.85); sun(-13, -24, 1.05);
      D(c, 'M-13 22C-30 24 -34 10 -34 8C-22 6 -14 12 -13 22zM16 26C32 26 34 14 34 12C24 10 17 16 16 26z', '#6cbd4f', 4);
      if (v > 0.5) { E(c, -17, -25, 1.8, 2.2, '#fff6e2', 0); E(c, -9, -25, 1.8, 2.2, '#fff6e2', 0); }
    },
    (c, v) => { // barn
      ground(c, 44, 37); const f = v > 0.5 ? '#e2574a' : '#d9694f';
      B(c, 'M-36 36V-8L-24 -30L0 -42L24 -30L36 -8V36z', f, q => { D(q, 'M14 -44V40H44V-44z', shade(f, 0.2), 0); D(q, 'M-22 -10V36M-28 -10V36M28 -10V36', null, 2.5, shade(f, 0.3)); });
      D(c, 'M-42 -4L-28 -34L0 -49L28 -34L42 -4L34 -2L22 -26L0 -38L-22 -26L-34 -2z', '#fff1d8', 4.5);
      D(c, 'M-15 36V6H15V36z', '#fff1d8', 5); D(c, 'M-15 6L15 36M15 6L-15 36M0 6V36', null, 3.5); E(c, 0, -14, 7, 7, '#6b3a33', 4.5);
    },
    (c, v) => { // fence with a milk can
      ground(c, 46, 36); const w = '#fffaf0';
      D(c, 'M-46 -4H30V5H-46zM-46 16H30V25H-46z', w, 4.5); [-38, -14, 10].forEach(x => D(c, `M${x - 6} 36V-12L${x} -20L${x + 6} -12V36z`, w, 4.5));
      B(c, 'M18 36V4C18 -4 23 -6 23 -14H41C41 -6 46 -4 46 4V36z', '#c9d6dc', q => { D(q, 'M35 -16V40H50V-16z', '#9fb2bb', 0); D(q, 'M16 14H48V22H16z', v > 0.5 ? '#ff7e6b' : '#4fb3ae', 0); }); D(c, 'M20 -21H44V-13H20z', '#e3ecef', 4.5);
    },
  ];
  PROPS.candy = [
    (c, v) => { // lollipop
      ground(c, 24, 37); const f = v > 0.5 ? '#ff7e94' : '#6fcfc4';
      D(c, 'M-4 0H4V38H-4z', '#fffaf0', 4.5);
      B(c, 'M-30 -18a30 30 0 1 0 60 0a30 30 0 1 0 -60 0z', f, q => D(q, 'M0 -18C4 -24 11 -18 8 -11C3 -2 -13 -5 -13 -18C-13 -36 14 -37 18 -18C21 6 -22 10 -24 -18', null, 7, '#fffaf0'));
      E(c, -17, -33, 6, 3.5, '#ffffff', 0, -0.7); D(c, 'M0 10L-17 3V19zM0 10L17 3V19z', '#ffe08a', 4.5);
    },
    (c, v) => { // cupcake
      ground(c, 34, 36); const f = v > 0.5 ? '#ffb3c8' : '#c9b0f0';
      B(c, 'M-27 4H27L20 36H-20z', '#e8a45c', q => D(q, 'M-18 0L-13 40M-6 0L-4 40M6 0L4 40M18 0L13 40', null, 4, '#b9743a'));
      B(c, 'M-32 6C-42 -4 -32 -16 -24 -14C-26 -28 -12 -32 -6 -28C-2 -42 14 -38 12 -27C24 -30 28 -18 24 -14C36 -14 40 0 32 6C20 12 -20 12 -32 6z', f, q => { D(q, 'M14 -40C26 -14 14 2 -6 14H46V-40z', shade(f, 0.15), 0); D(q, 'M-20 -4l6 -3M-4 -16l5 4M10 -4l6 -3M-6 2l5 2', null, 4, '#fffaf0'); });
      E(c, 3, -38, 7.5, 7.5, '#ec4a36', 4.5); E(c, 0.500, -40, 2, 1.6, '#fff', 0);
    },
    c => { // gumdrops
      ground(c, 44, 35);
      const gum = (x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); B(c, 'M-22 20C-22 -8 -14 -24 0 -24S22 -8 22 20C12 26 -12 26 -22 20z', f, q => { D(q, 'M8 -26C16 0 10 14 -4 28H30V-26z', shade(f, 0.18), 0); D(q, 'M-12 -4V-3M-4 8V9M4 -8V-7M-10 14V15M9 8V9', null, 4, '#ffffff'); }); D(c, 'M-10 -8C-9 -13 -6 -16 -3 -17', null, 4, '#ffffff'); c.restore(); };
      gum(2, -8, 0.95, '#ffd45e'); gum(-22, 14, 0.95, '#ff8fa6'); gum(23, 15, 0.9, '#7fd6a0');
    },
    (c, v) => { // ice cream cone and candy cane
      ground(c, 40, 37); const f = v > 0.5 ? '#ffc2d2' : '#bfe9d4';
      c.save(); c.translate(24, 0); D(c, 'M-4 37V-16C-4 -40 -34 -38 -32 -16', null, 17); D(c, 'M-4 37V-16C-4 -40 -34 -38 -32 -16', null, 9, '#fffaf0'); c.setLineDash([7, 11]); c.lineCap = 'butt'; D(c, 'M-4 37V-16C-4 -40 -34 -38 -32 -16', null, 9, '#ec4a36'); c.restore();
      B(c, 'M-36 4H-4L-20 38z', '#e8b06a', q => D(q, 'M-36 14L-12 38M-28 2L-4 26M-4 14L-28 38M-12 2L-36 26', null, 3, '#b9743a')); B(c, 'M-40 6C-42 -24 2 -24 0 6C-8 11 -14 4 -20 9C-26 4 -34 11 -40 6z', f, q => D(q, 'M-12 -22V14H10V-22z', shade(f, 0.15), 0));
    },
  ];
  PROPS.toys = [
    c => { // letter blocks
      ground(c, 42, 36);
      const block = (x, y, f, draw) => { B(c, box(x - 17, y - 17, 34, 34, 6), f, q => D(q, `M${x + 8} ${y - 20}h14v40h-14z`, shade(f, 0.2), 0)); D(c, box(x - 11, y - 11, 21, 21, 3), '#fffaf0', 3); draw(x - 0.500, y); };
      block(-20, 19, '#ff8a76', (x, y) => heart(c, x, y, 0.75, '#ec4a36')); block(19, 19, '#ffd45e', (x, y) => star(c, x, y, 8.5, '#f0a23e', 0)); block(0, -17, '#6fc7bf', (x, y) => D(c, `M${x - 5} ${y + 6}L${x} ${y - 7}L${x + 5} ${y + 6}M${x - 3} ${y + 2}H${x + 3}`, null, 3.5));
    },
    (c, v) => { // teddy
      ground(c, 34, 37); const f = v > 0.5 ? '#c98a55' : '#e3b27c', p = '#fff1d8';
      E(c, -17, 30, 10, 8, f, 5); E(c, 17, 30, 10, 8, f, 5); E(c, -23, 10, 7, 11, f, 5, 0.5); E(c, 23, 10, 7, 11, f, 5, -0.5);
      E(c, 0, 16, 21, 20, f, 5); E(c, 0, 18, 12, 12, p, 0); E(c, -17, -36, 8, 8, f, 5); E(c, 17, -36, 8, 8, f, 5); E(c, 0, -21, 24, 20, f, 5);
      E(c, 0, -14, 10, 8, p, 0); E(c, 0, -18, 3.6, 2.8, OUTC, 0); E(c, -10, -23, 2.6, 3, OUTC, 0); E(c, 10, -23, 2.6, 3, OUTC, 0); D(c, 'M-5 -12C-3 -9 3 -9 5 -12', null, 2.8); D(c, 'M0 2L-13 -4V9zM0 2L13 -4V9z', '#ff7e6b', 4);
    },
    c => { // stacking rings
      ground(c, 38, 36); D(c, 'M-4 -46H4V30H-4z', '#fffaf0', 4.5); E(c, 0, -44, 8, 7, '#ec4a36', 4.5);
      [[27, 36, '#ff8a76'], [13, 30, '#ffc94d'], [-1, 24, '#7fcf8e'], [-15, 18, '#6fb6e0'], [-28, 13, '#c9a0e8']].forEach(p => { D(c, box(-p[1], p[0] - 8, p[1] * 2, 15, 7.4), p[2], 5); D(c, `M${-p[1] + 9} ${p[0] - 3}h${p[1] * 0.5}`, null, 3, '#ffffff'); });
    },
    (c, v) => { // toy train
      ground(c, 46, 36); c.save(); if (v > 0.5) c.scale(-1, 1);
      D(c, 'M-26 -12V-32H-14V-12z', '#ffc94d', 5); D(c, 'M-31 -38H-9V-31H-31z', '#ffc94d', 4.5);
      B(c, 'M-42 -12H6V20H-42z', '#4fb3ae', q => D(q, 'M-44 8H8V24H-44z', '#3a938f', 0)); B(c, 'M4 -34H38V20H4z', '#ff8a76', q => D(q, 'M28 -34H42V24H28z', '#dd5f50', 0)); D(c, 'M12 -24H30V-7H12z', '#fff1d8', 4.5); D(c, 'M0 -42H42V-33H0z', '#ffd45e', 5);
      [[-30, 25, 10], [-6, 25, 10], [24, 23, 13]].forEach(p => { E(c, p[0], p[1], p[2], p[2], '#ffe08a', 5); E(c, p[0], p[1], 2.5, 2.5, OUTC, 0); }); c.restore();
    },
  ];
  PROPS.reef = [
    (c, v) => { // branch coral
      ground(c, 36, 36); const f = v > 0.5 ? '#ff8a76' : '#ff9ec0', d = 'M0 36V4M0 16C-18 14 -24 2 -24 -14M0 6C16 4 24 -6 24 -24M-23 0C-34 -2 -36 -10 -36 -18M0 4C-4 -10 -4 -22 -2 -38M20 -8C32 -8 36 -14 37 -22';
      D(c, d, null, 19); D(c, d, null, 10, f); [[-24, -13], [24, -22], [-2, -36], [2, 14]].forEach(p => E(c, p[0], p[1], 2, 2, '#fffaf0', 0));
    },
    (c, v) => { // seaweed
      ground(c, 34, 36); const f = v > 0.5 ? '#4fb87a' : '#8fcf5a';
      [['M-18 36C-32 18 -6 6 -20 -14C-24 -22 -20 -30 -14 -34C-2 -14 -2 4 -8 36z', f], ['M4 36C-8 14 16 0 4 -24C0 -36 6 -44 12 -48C26 -24 24 6 16 36z', shade(f, 0.12)], ['M20 36C14 22 30 14 26 -4C38 4 40 24 32 36z', f]].forEach(p => D(c, p[0], p[1], 5));
      D(c, 'M10 -30C16 -10 8 8 10 28M-15 -20C-8 0 -18 14 -14 30', null, 3, mix(f, '#ffffff', 0.45)); E(c, -30, -14, 4, 4, '#ffffff', 3); E(c, -34, -30, 3, 3, '#ffffff', 3);
    },
    (c, v) => { // clam with a pearl
      ground(c, 42, 35); const f = v > 0.5 ? '#c9a0e8' : '#ffb3c8';
      B(c, 'M-34 8C-44 -20 -20 -40 0 -38S44 -20 34 8z', f, q => { D(q, 'M14 -44C30 -18 22 0 10 14H50V-44z', shade(f, 0.18), 0); D(q, 'M0 10V-34M-14 10L-22 -28M14 10L22 -28', null, 3.5, shade(f, 0.3)); });
      D(c, 'M-31 9C-16 -4 16 -4 31 9z', '#8a4a5c', 4.5); E(c, 0, 4, 11, 11, '#fffaf0', 4.5); E(c, -4, 0, 3, 2.5, '#fff', 0);
      B(c, 'M-36 10C-20 18 20 18 36 10C38 28 18 36 0 36S-38 28 -36 10z', f, q => D(q, 'M10 8C22 22 10 32 0 40H44V8z', shade(f, 0.18), 0));
    },
    c => { // treasure chest
      ground(c, 42, 36);
      B(c, 'M-36 -2C-38 -32 38 -32 36 -2z', '#b4794a', q => { D(q, 'M16 -30V2H44V-30z', '#92592f', 0); D(q, 'M-24 -30H-14V2H-24zM14 -30H24V2H14z', '#ffc94d', 3); });
      D(c, 'M-34 6C-28 -8 -18 -2 -14 -6C-6 -12 4 -10 8 -5C16 -10 28 -6 34 6z', '#ffd45e', 4.5); [[-16, 0], [2, -4], [18, 0]].forEach(p => E(c, p[0], p[1], 6, 5, '#ffe08a', 3));
      B(c, 'M-36 5H36V36H-36z', '#c98a55', q => { D(q, 'M18 4V40H44V4z', '#a66a3b', 0); D(q, 'M-24 4H-14V38H-24zM14 4H24V38H14z', '#ffc94d', 3); }); D(c, 'M-7 1H7V15H-7z', '#ffe08a', 4.5); E(c, 0, 8, 2.2, 2.6, OUTC, 0);
    },
  ];
  PROPS.ember = [
    (c, v) => { // crystals
      ground(c, 40, 36); const f = v > 0.5 ? '#8fe0ea' : '#d9a8f5';
      const gem = (x, w, y, a) => { c.save(); c.translate(x, 34); c.rotate(a); B(c, `M${-w} 0V${-y}L0 ${-y - w * 1.3}L${w} ${-y}V0z`, f, q => { D(q, `M${w * 0.2} 4V${-y}L0 ${-y - w * 2}H${w * 2}V4z`, shade(f, 0.22), 0); D(q, `M${-w * 0.5} -8V${-y + 2}`, null, 3.5, '#ffffff'); }); c.restore(); };
      gem(-18, 10, 28, -0.4); gem(19, 9, 24, 0.42); gem(0, 13, 48, 0); D(c, 'M-34 37C-30 28 -18 28 -12 33C-4 28 8 28 14 33C22 28 32 30 36 37z', '#7a5a68', 4.5);
    },
    c => { // baby volcano
      ground(c, 46, 36); E(c, -6, -42, 9, 7, '#e8dce0', 4); E(c, 8, -48, 6, 5, '#e8dce0', 4);
      B(c, 'M-44 36C-30 24 -22 -2 -17 -26H17C22 -2 30 24 44 36z', '#8a6272', q => { D(q, 'M8 -28C12 4 22 24 28 40H50V-28z', '#6b4656', 0); D(q, 'M-18 -28H18C18 -14 12 -10 11 2C10 12 3 10 3 0C3 -8 -3 -8 -4 2C-5 18 -13 16 -13 4C-13 -8 -18 -14 -18 -28z', '#ff8a4c', 4); });
      E(c, 0, -26, 17, 6, '#ffd45e', 4.5); E(c, -11, 21, 2.5, 3, OUTC, 0); E(c, 9, 21, 2.5, 3, OUTC, 0); D(c, 'M-5 25C-3 28 1 28 3 25', null, 3);
    },
    (c, v) => { // glowing mushrooms
      ground(c, 38, 36); const f = v > 0.5 ? '#6fe0c0' : '#ffc06a'; c.globalAlpha = 0.28; E(c, 0, -6, 46, 38, f, 0); c.globalAlpha = 1;
      const m = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); D(c, 'M-6 32C-3 18 -4 8 -5 0H5C4 8 3 18 6 32z', '#fff6e2', 5); B(c, 'M-26 4C-24 -34 24 -34 26 4C12 -2 -12 -2 -26 4z', f, q => { D(q, 'M8 -34C20 -14 14 0 8 8H36V-34z', shade(f, 0.2), 0); E(q, -9, -12, 4, 4, '#ffffff', 0); E(q, 4, -18, 3, 3, '#ffffff', 0); }); c.restore(); };
      m(21, 14, 0.68); m(-24, 16, 0.6); m(-1, 4, 1);
    },
    (c, v) => { // mine cart
      ground(c, 44, 37); const g = v > 0.5 ? '#ffd45e' : '#8fe0ea';
      [[-20, -12, 11], [0, -18, 13], [20, -12, 11]].forEach(p => D(c, `M${p[0] - p[2]} ${p[1]}L${p[0]} ${p[1] - p[2]}L${p[0] + p[2]} ${p[1]}L${p[0]} ${p[1] + p[2] + 6}z`, g, 4.5));
      B(c, 'M-40 -8H40L31 25H-31z', '#a07a5a', q => { D(q, 'M18 -10L10 30H46V-10z', '#7f5c42', 0); D(q, 'M-40 3H40M-36 14H36', null, 3, '#6b4a38'); }); D(c, 'M-43 -13H43V-4H-43z', '#c9d2d6', 4.5); E(c, -18, 28, 9, 9, '#c9d2d6', 5); E(c, 18, 28, 9, 9, '#c9d2d6', 5);
    },
  ];
  PROPS.moon = [
    (c, v) => { // rocket
      ground(c, 32, 37); const f = v > 0.5 ? '#ff7e6b' : '#4fb3ae';
      D(c, 'M-15 6C-32 12 -32 28 -30 36L-13 26zM15 6C32 12 32 28 30 36L13 26z', f, 5); D(c, 'M-9 26H9L6 36H-6z', '#a89c94', 4.5);
      B(c, 'M0 -50C20 -34 22 0 14 28H-14C-22 0 -20 -34 0 -50z', '#fffaf0', q => { D(q, 'M4 -54C16 -20 12 10 2 32H30V-54z', '#d9d2ea', 0); D(q, 'M-24 -28H24V-56H-24z', f, 4.5); }); E(c, 0, -9, 9, 9, '#8edff0', 5); D(c, 'M-5 -12C-4 -14 -2 -15 0 -15', null, 3, '#ffffff');
    },
    c => { // crater stones
      ground(c, 44, 34);
      B(c, 'M-44 34C-46 14 -30 -8 -8 -10C16 -12 42 8 44 34z', '#e3e0f5', q => { D(q, 'M10 -14C24 10 10 26 -4 42H50V-14z', '#b8b2dc', 0); E(q, -16, 12, 9, 6, '#b8b2dc', 3.5); E(q, 8, 2, 6, 4, '#a49dcf', 3.5); E(q, 14, 24, 10, 6, '#a49dcf', 3.5); });
      L(c, [[16, -8], [16, -44]], 5); D(c, 'M17 -44H42L36 -35L42 -26H17z', '#ffd45e', 4.5); c.save(); c.translate(27, -35); c.scale(0.12, 0.12); c.restore(); heart(c, 27, -35, 0.42, '#ec4a36');
    },
    (c, v) => { // friendly saucer
      ground(c, 36, 37); const f = v > 0.5 ? '#c9a0e8' : '#7fd6c4'; c.globalAlpha = 0.45; D(c, 'M-13 6H13L26 36H-26z', '#ffe9a8', 0); c.globalAlpha = 1;
      B(c, 'M-20 -14C-20 -44 20 -44 20 -14z', '#c4f1ee', q => { E(q, 0, -14, 10, 13, '#ffb06a', 4); D(q, 'M-9 -20L-9 -30L-2 -25M9 -20L9 -30L2 -25', '#ffb06a', 3.5); E(q, -4, -18, 1.8, 2.2, OUTC, 0); E(q, 4, -18, 1.8, 2.2, OUTC, 0); });
      B(c, 'M-44 -4C-40 -18 40 -18 44 -4C36 12 -36 12 -44 -4z', f, q => D(q, 'M-46 0C-20 8 20 8 46 0V16H-46z', shade(f, 0.22), 0)); [-26, 0, 26].forEach(x => E(c, x, -3 + (x ? -1 : 1), 4, 3.5, '#ffe08a', 3.5));
    },
    (c, v) => { // star lamp and moon cheese
      ground(c, 42, 36); L(c, [[20, 36], [20, -20]], 8); L(c, [[20, 35], [20, -20]], 3.5, '#d9d2ea'); c.globalAlpha = 0.3; E(c, 20, -28, 25, 25, '#ffe9a8', 0); c.globalAlpha = 1; star(c, 20, -28, 17, '#ffd45e', 5, v, 0.55);
      B(c, 'M-42 14L4 0L8 34H-40z', '#ffd98a', q => { D(q, 'M-44 14L6 12V40H-44z', '#f5bd52', 0); }); D(c, 'M-42 14L6 12', null, 4.5); E(c, -26, 24, 5, 4.5, '#e09a34', 3.5); E(c, -7, 27, 4, 3.5, '#e09a34', 3.5); E(c, -8, 7.500, 4, 2, '#e09a34', 3);
    },
  ];

  // small ground decorations that never block a spot, about 25 across
  const rock = (q, f) => { D(q, 'M-12 7C-13 -3 -4 -8 2 -7C10 -6 13 1 12 7z', f, 3); D(q, 'M-5 -1C-3 -3 0 -4 2 -3', null, 2.5, mix(f, '#ffffff', 0.6)); };
  const leaf = (q, v, f) => { q.save(); q.rotate(v * 9); D(q, 'M-12 0C-5 -9 5 -8 12 0C5 7 -5 7 -12 0z', f, 3); D(q, 'M-8 0H8', null, 2, shade(f, 0.3)); q.restore(); };
  TUFTS.autumn = (q, v) => (v < 0.7 ? leaf(q, v, ['#e2603f', '#f08a3c', '#ffd45e'][Math.floor(v * 4.2)]) : D(q, 'M-9 6C-10 0 -13 -5 -15 -7M-2 6C-2 -3 -1 -8 0 -12M5 6C6 0 9 -4 13 -6', null, 4.5, '#b9853a'));
  TUFTS.desert = (q, v) => (v < 0.45 ? rock(q, '#d9945f') : v < 0.75 ? D(q, 'M-14 3C-8 -3 -3 -3 2 1S11 4 15 0', null, 4, '#dda052') : D(q, 'M-9 6C-10 0 -13 -5 -15 -7M-2 6C-2 -3 -1 -8 0 -12M5 6C6 0 9 -4 13 -6', null, 4.5, '#8aa85a'));
  TUFTS.farm = (q, v) => { if (v < 0.5) D(q, 'M-9 6C-10 0 -13 -5 -15 -7M-2 6C-2 -3 -1 -8 0 -12M5 6C6 0 9 -4 13 -6', null, 5, '#7fae3f'); else if (v < 0.75) flower(q, 0, 0, 9, '#ffffff'); else { D(q, 'M0 -2L-6 -12M0 -2L0 -14M0 -2L6 -12', null, 4, '#6fa03c'); D(q, 'M-6 -3H6L0 11z', '#ff9d45', 3); } };
  TUFTS.candy = (q, v) => { const f = ['#ff8fa6', '#7fd6c4', '#ffd45e', '#c9a0e8'][Math.floor(v * 3.99)]; if (v < 0.5) [[-9, 2, 0.5], [2, -6, -0.6], [8, 5, 0.9]].forEach((p, i) => { q.save(); q.translate(p[0], p[1]); q.rotate(p[2]); D(q, 'M-4 0H4', null, 4.5, ['#ff8fa6', '#6fcfc4', '#f0b83a'][i]); q.restore(); }); else { D(q, 'M-7 0L-15 -6V6zM7 0L15 -6V6z', f, 3); E(q, 0, 0, 8, 7, f, 3); } };
  TUFTS.toys = (q, v) => { const f = ['#ff8a76', '#ffd45e', '#7fcf8e'][Math.floor(v * 2.99)]; if (v < 0.4) { E(q, 0, 0, 8, 8, f, 3); E(q, -3, -3, 2, 2, '#fff', 0); } else if (v < 0.7) { q.save(); q.rotate(v * 7); D(q, 'M-14 -4H7L14 0L7 4H-14z', f, 3); q.restore(); } else D(q, box(-7, -7, 14, 14, 3), f, 3); };
  TUFTS.reef = (q, v) => { if (v < 0.35) star(q, 0, 0, 11, '#ff9d8a', 3, v * 4, 0.55); else if (v < 0.7) { E(q, -4, 3, 6, 6, '#d6f5f5', 2.5); E(q, 7, -5, 4, 4, '#d6f5f5', 2.5); } else D(q, 'M-7 7C-13 0 -3 -4 -8 -12M3 7C-2 0 8 -4 4 -12', null, 4.5, '#4fae8a'); };
  TUFTS.ember = (q, v) => { if (v < 0.4) rock(q, '#7a5a68'); else if (v < 0.75) { D(q, 'M-14 2L-5 -3L1 3L8 -2L14 1', null, 6, '#7a4a52'); D(q, 'M-14 2L-5 -3L1 3L8 -2L14 1', null, 3, '#ff9d5c'); } else D(q, 'M-5 7V-3L0 -10L5 -3V7z', '#d9a8f5', 3); };
  TUFTS.moon = (q, v) => { if (v < 0.5) { E(q, 0, 0, 13, 8, '#a19bcf', 0); E(q, 1, 2, 11, 5.5, '#b5b0dc', 0); } else if (v < 0.8) star(q, 0, 0, 9, '#ffe08a', 0, 0, 0.35, 4); else rock(q, '#d5d1ee'); };
})(window);
