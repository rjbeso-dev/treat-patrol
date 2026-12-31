// Treat Patrol: a small WebAudio synth, everything is played live, there are no sound files. TP.sfx(name), TP.shotSound(thing thrown), TP.setMuted(bool), TP.setVolume(0 to 100), TP.music(tune, key), TP.setMusic(0 to 100).
(function () {
  const TP = (window.TP = window.TP || {});
  let level = .32; // overall loudness, set by the volume slider (50 in the middle)
  let ac = null, out = null, master = null, hiss = null, muted = false, voices = 0;
  const last = {}; // name -> time last played
  let busy = 0, run = 0, ran = 0; // busy = last combat sound, run = how many foes popped in a row

  // smallest gap in seconds between two plays of the same sound
  const GAP = { toss: .1, whoosh: .12, splash: .13, zap: .1, puff: .18, boom: .16, bark: .2, pop: .035, coin: .1, leak: .3, place: .06, meow: .1, woof: .1, upgrade: .1, sell: .1, tap: .04, no: .15, wave: .6, boss: 1, ability: .5, win: 2, lose: 2, unlock: .6 };
  const COMBAT = { toss: 1, whoosh: 1, splash: 1, zap: 1, puff: 1, boom: 1, bark: 1, pop: 1, coin: 1 };
  // what each attack sounds like, by the thing it throws
  const SHOT = {
    whoosh: 'slash shuriken stick arrow boomerang wave',
    splash: 'snow water frost ice bubble tide soup caramel',
    zap: 'laser beam spark bolt sun royal moon star wish zap',
    puff: 'perfume smoke flower mist',
    boom: 'cannon rocket flame firework meteor comet fire roar',
    bark: 'bark howl horn squeak',
  };
  const kindOf = {}; for (const k in SHOT) for (const p of SHOT[k].split(' ')) kindOf[p] = k;
  TP.shotSound = pr => kindOf[pr] || 'toss';

  function wake() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        // everything meets in a compressor, so a busy wave gets fuller and not harsher
        const mix = ac.createDynamicsCompressor(); mix.threshold.value = -18; mix.ratio.value = 5; mix.attack.value = .004; mix.release.value = .16;
        out = ac.createGain(); out.connect(mix);
        master = ac.createGain(); master.gain.value = muted ? 0 : level; mix.connect(master); master.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (!clock) clock = setInterval(playOn, 120);
      if (ac.state !== 'running' && !document.hidden) { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { ac = null; }
  }
  // iOS only accepts some of these as a gesture, so listen to all of them
  ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    try { const p = document.hidden ? ac.suspend() : ac.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not important */ }
  });

  // one note: the pitch glides from f0 to f1, with a quick start and a smooth fall
  function note(type, f0, f1, at, len, vol) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len * .8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.006, len * .2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); count(o, g);
    o.start(t); o.stop(t + len + .02);
  }
  const count = (o, ...rest) => { voices++; o.onended = () => { voices--; o.disconnect(); rest.forEach(n => n.disconnect()); }; };
  // a burst of filtered noise that sweeps from f0 to f1: snow, air, dust and drums
  function air(bus, kind, f0, f1, t, len, vol, q) {
    const o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.buffer = hiss; f.type = kind; f.Q.value = q || .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f); f.connect(g); g.connect(bus);
    if (bus === out) count(o, f, g); else o.onended = () => { o.disconnect(); f.disconnect(); g.disconnect(); };
    o.start(t, Math.random() * .6); o.stop(t + len + .02);
  }
  const puffOf = (kind, f0, f1, at, len, vol, q) => air(out, kind, f0, f1, ac.currentTime + at, len, vol, q);
  // a little animal voice: a buzzy tone through a mouth that opens and closes. pts = [seconds, pitch, mouth]
  function voice(pts, len, vol) {
    const t = ac.currentTime, o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), k = .92 + Math.random() * .16;
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.2;
    pts.forEach(([at, p, m], i) => { const go = i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'; o.frequency[go](p * k, t + at); f.frequency[go](m, t + at); });
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.04, len * .2)); g.gain.setValueAtTime(vol, t + len * .55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f); f.connect(g); g.connect(out); count(o, f, g);
    o.start(t); o.stop(t + len + .02);
  }
  const vary = f => f * (.94 + Math.random() * .12); // no two hits sound exactly alike
  const tada = (list, step, type, vol, end) => list.forEach((f, i) => { const z = i === list.length - 1; note(type, f, f, i * step, z ? end : step * 1.7, vol); note('sine', f * 2, f * 2, i * step, z ? end * .7 : step, vol * .4); });
  const STEPS = [0, 2, 4, 7, 9, 12, 14, 16]; // pops in a row climb this happy scale

  const S = {
    tap: () => { note('triangle', 700, 1050, 0, .05, .3); puffOf('highpass', 3500, 5000, 0, .02, .08); },
    no: () => { note('square', 220, 170, 0, .09, .09); note('square', 180, 140, .09, .11, .09); },
    toss: () => { const f = vary(520); note('triangle', f, f * .42, 0, .07, .2); puffOf('bandpass', 1800, 900, 0, .035, .16); },
    whoosh: () => puffOf('bandpass', vary(900), 3200, 0, .11, .42, 1.6),
    splash: () => { puffOf('bandpass', vary(2600), 700, 0, .12, .2, .9); note('sine', vary(900), 1500, .01, .07, .1); },
    zap: () => { const f = vary(1500); note('square', f, f * .35, 0, .08, .06); note('sine', f * 1.5, f * .6, 0, .07, .1); },
    puff: () => puffOf('lowpass', vary(900), 300, 0, .2, .22),
    boom: () => { note('sine', vary(170), 42, 0, .26, .55); puffOf('lowpass', 2400, 220, 0, .24, .34); },
    bark: () => voice([[0, 330, 700], [.03, 520, 1500], [.11, 240, 600]], .12, .5),
    pop: () => { const now = ac.currentTime; run = now - ran < .55 ? run + 1 : 0; ran = now; const f = 520 * Math.pow(2, STEPS[Math.min(run, 7)] / 12); note('sine', f, f * 1.9, 0, .075, .32); note('triangle', f * 2, f * 2.6, .012, .05, .1); puffOf('highpass', 2500, 5000, 0, .025, .14); },
    coin: () => { note('square', 1319, 1319, 0, .05, .045); note('square', 1760, 1760, .05, .14, .045); note('sine', 1760, 1760, .05, .16, .1); },
    place: () => { note('sine', 260, 90, 0, .13, .6); puffOf('lowpass', 1600, 300, 0, .09, .25); },
    meow: () => voice([[0, 520, 700], [.09, 880, 2100], [.2, 780, 1500], [.32, 520, 700]], .33, .42),
    woof: () => { voice([[0, 260, 600], [.04, 430, 1400], [.13, 190, 500]], .14, .6); setTimeout(() => { try { voice([[0, 290, 650], [.04, 480, 1500], [.13, 200, 500]], .14, .55); } catch (e) { /* page closed */ } }, 170); },
    upgrade: () => { tada([523, 659, 784, 1047], .055, 'triangle', .24, .26); puffOf('highpass', 3000, 9000, .16, .25, .07); },
    sell: () => { note('triangle', 880, 660, 0, .07, .2); [1319, 1568, 2093].forEach((f, i) => note('square', f, f, .06 + i * .05, .08, .04)); },
    leak: () => { note('sawtooth', 330, 110, 0, .26, .16); note('sine', 200, 70, 0, .3, .5); },
    wave: () => tada([523, 523, 784], .11, 'square', .14, .3),
    boss: () => { [0, .22, .44].forEach((t, i) => { note('sawtooth', [147, 147, 98][i], [147, 147, 92][i], t, i === 2 ? .6 : .18, .16); note('sine', 80, 45, t, .2, .5); }); },
    ability: () => { puffOf('bandpass', 500, 5000, 0, .35, .3, 1.2); note('sawtooth', 220, 880, 0, .3, .1); note('sine', 150, 45, .28, .35, .6); tada([880, 1319], .07, 'triangle', .16, .3); },
    win: () => { tada([523, 523, 523, 698, 784, 698, 784, 1047], .11, 'square', .13, .8); [262, 349, 392, 523].forEach((f, i) => note('triangle', f, f, i * .22, .4, .22)); puffOf('highpass', 4000, 9000, .77, .7, .1); },
    lose: () => [392, 370, 349, 262].forEach((f, i) => { note('triangle', f, i === 3 ? f * .8 : f, i * .2, i === 3 ? .8 : .22, .3); note('square', f / 2, f / 2 * (i === 3 ? .8 : 1), i * .2, i === 3 ? .7 : .2, .05); }),
    unlock: () => { tada([659, 784, 988, 1319, 1568], .07, 'triangle', .24, .5); puffOf('highpass', 3500, 10000, .28, .5, .09); },
  };

  TP.sfx = function (name) {
    if (muted || !ac || ac.state !== 'running' || !S[name]) return;
    const now = ac.currentTime;
    if (last[name] !== undefined && now - last[name] < (GAP[name] || .1)) return;
    if (COMBAT[name]) {
      if (now - busy < .028 || voices > 14) return;
      busy = now;
    } else if (voices > 26) return;
    last[name] = now;
    try { S[name](); } catch (e) { /* sound is never worth a crash */ }
  };
  /* Background music, played live from these notes. One letter is an eighth note, a dot is a rest, a space starts a bar.
     A to B and S (G sharp) are the low octave, c to b the high one. Chords name the root in semitones above C, m = minor. */
  const PITCH = { E: 64, G: 67, S: 68, A: 69, B: 71, c: 72, d: 74, e: 76, f: 77, g: 79, a: 81, b: 83, h: 84 };
  const TUNES = {
    // the home screen: a bouncy walk in the park
    home: { bpm: 122, soft: .85, chords: '0 9m 5 7 0 9m 5 7 5 7 4m 9m 5 7 0 0',
      tune: 'e.eg..e. c.ce..c. A.cf.ec. d.Bd..g. e.eg..h. b.ag.ec. f.fe.dc. d...G.B. a.af..a. b.bg..b. g.ge..g. a...e.c. f.ga..f. g.ab..g. h.gee.g. c...G...' },
    // a level: quick feet and a tune that keeps climbing
    play: { bpm: 140, soft: 1, chords: '0 0 5 7 0 9m 5 7 9m 4m 5 0 9m 5 7 7',
      tune: 'c.eg.ge. a.ge.c.. f.fa.af. g.fd.B.. c.eg.ge. a.ba.e.. f.ga.fd. g...g.b. h.ba.ae. g.ab.g.. a.gf.fc. e.dc.... a.ae.ea. a.af.fa. b.bg.gb. d.ef.g..' },
    // the boss: the same game, but someone big is coming
    boss: { bpm: 154, soft: 1, hard: 1, chords: '9m 9m 5 4 9m 9m 2m 4 5 7 9m 9m 2m 9m 4 4',
      tune: 'A.Ac.Ae. a.ge.c.. f.fe.dc. B.SB.e.. A.Ac.Ae. a.ba.e.. f.ed.f.. e.dB.S.. c.cf.fa. d.dg.gb. h.ba.e.. a...e.c. d.fa.fd. e.ce.c.. B.dB.S.. e.S.B.d.' },
  };
  const MUSIC = .62; // against the effects, which stay in front
  let clock = 0, loud = 1, // loud = the music slider, 1 in the middle
     want = null, wantKey = 0, live = null; // live = the tune that is playing now
  function pluck(bus, type, midi, t, len, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(bus); o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + len + .02);
  }
  function kick(bus, t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .11);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .16);
    o.connect(g); g.connect(bus); o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + .18);
  }
  function hush(sec) { // fades the playing tune out
    if (!live) return;
    const bus = live.bus; live = null;
    bus.gain.setTargetAtTime(0, ac.currentTime, sec / 3); setTimeout(() => bus.disconnect(), sec * 1000 + 500);
  }
  function playOn() {
    if (!ac || ac.state !== 'running') return;
    try {
      const on = loud > 0 && !muted && want, id = on ? want + wantKey : '';
      if ((live ? live.id : '') !== id) {
        hush(.5);
        if (!on) return;
        const T = TUNES[want], bus = ac.createGain();
        bus.gain.setValueAtTime(0, ac.currentTime); bus.gain.linearRampToValueAtTime(MUSIC * T.soft * loud, ac.currentTime + .5); bus.connect(out);
        live = { id, bus, key: wantKey, beat: 30 / T.bpm, soft: T.soft, i: 0, at: ac.currentTime + .35, bars: T.tune.split(' '), chords: T.chords.split(' ').map(q => [parseInt(q, 10), q.endsWith('m') ? 3 : 4]) };
      }
      if (!live) return;
      if (live.at < ac.currentTime) live.at = ac.currentTime + .05; // the page slept for a moment
      while (live.at < ac.currentTime + .4) {
        const bar = (live.i >> 3) % live.bars.length, s = live.i & 7, [root, third] = live.chords[bar], t = live.at, b = live.beat, low = 48 + live.key + (root > 6 ? root - 12 : root), hi = 60 + live.key + (root > 6 ? root - 12 : root);
        const B = live.bus, turn = (live.i >> 3) % 8 === 7; // every eighth bar ends in a drum fill
        const deep = low < 45 ? low + 12 : low, walk = live.hard ? [0, 0, 12, 0, 0, 0, 12, 7] : [0, null, 12, 0, 7, null, 12, null];
        if (walk[s] !== null) { pluck(B, 'triangle', deep - 12 + walk[s], t, b * .95, .3); pluck(B, 'square', deep - 12 + walk[s], t, b * .5, .035); }
        if (s & 1) for (const n of [0, third, 7]) pluck(B, 'triangle', hi + n, t, b * .55, .06); // chords bounce between the beats
        if (s === 0 || s === 4 || (live.hard && s === 3)) kick(B, t);
        if (s === 2 || s === 6 || (turn && s > 4)) { air(B, 'bandpass', 1900, 1500, t, .11, .2, .7); }
        air(B, 'highpass', 8000, 9000, t, s & 1 ? .05 : .025, s & 1 ? .06 : .035);
        const c = live.bars[bar][s];
        if (c !== '.') { // the tune: a wooden mallet with a bell on top
          let long = 1; while (s + long < 8 && live.bars[bar][s + long] === '.') long++;
          const len = Math.min(long, 3) * b * .9 + .08, m = PITCH[c] + live.key;
          pluck(B, 'triangle', m, t, len, .2); pluck(B, 'square', m, t, len * .6, .028); pluck(B, 'sine', m + 12, t, len * .6, .07); pluck(B, 'sine', m + 24, t, .06, .05);
        }
        live.i++; live.at += b;
      }
    } catch (e) { /* music is never worth a crash */ }
  }
  TP.music = (tune, key) => { want = TUNES[tune] ? tune : null; wantKey = key || 0; };
  TP.setMusic = v => {
    loud = v / 50;
    if (live && loud) { const p = live.bus.gain; p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(MUSIC * live.soft * loud, ac.currentTime, .05); }
  };
  TP.setVolume = v => { level = .8 * Math.pow(v / 100, 1.32); TP.setMuted(muted); };
  TP.TUNES = TUNES;
  TP.setMuted = function (m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : level, ac.currentTime, .02);
  };
})();
