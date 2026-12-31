// Treat Patrol: tiny, quiet WebAudio synth. TP.sfx(name), TP.setMuted(bool), TP.music(tune, key), TP.setMusic(bool).
(function () {
  const TP = (window.TP = window.TP || {});
  const LEVEL = 0.2; // overall loudness, kept low on purpose
  let ac = null, out = null, muted = false, voices = 0;
  const last = {}; // name -> time last played
  let busy = 0;    // last time any combat sound played

  // smallest gap in seconds between two plays of the same sound
  const GAP = { shoot: .22, bark: .4, pop: .09, coin: .16, leak: .3, place: .06, upgrade: .1, sell: .1, tap: .05, wave: .6, ability: .5, win: 2, lose: 2, unlock: .6 };
  const COMBAT = { shoot: 1, bark: 1, pop: 1, coin: 1 };

  function wake() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = .3;
        out = ac.createGain();
        out.gain.value = muted ? 0 : LEVEL;
        out.connect(lp); lp.connect(ac.destination);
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

  // one soft note: frequency glides f0 to f1, quick attack, smooth fall
  function note(type, f0, f1, at, len, vol) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len * .8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.012, len * .25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out);
    voices++;
    o.onended = () => { voices--; o.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + len + .02);
  }

  const S = {
    tap: () => note('sine', 520, 620, 0, .05, .22),
    shoot: () => note('sine', 480, 330, 0, .045, .035),
    bark: () => { note('triangle', 300, 170, 0, .085, .16); note('sine', 190, 120, 0, .09, .14); },
    pop: () => note('sine', 360 + Math.random() * 60, 720, 0, .07, .2),
    coin: () => { note('sine', 988, 988, 0, .06, .07); note('sine', 1319, 1319, .05, .11, .07); },
    place: () => { note('sine', 300, 170, 0, .12, .42); note('triangle', 560, 640, .04, .07, .1); },
    upgrade: () => { note('sine', 523, 523, 0, .12, .24); note('sine', 659, 659, .07, .12, .24); note('sine', 880, 880, .14, .22, .24); },
    sell: () => { note('sine', 587, 560, 0, .09, .22); note('sine', 392, 370, .07, .14, .22); },
    leak: () => { note('sine', 210, 95, 0, .24, .5); note('triangle', 150, 80, 0, .18, .16); },
    wave: () => { note('triangle', 392, 392, 0, .15, .18); note('triangle', 523, 523, .13, .26, .18); },
    ability: () => { note('sine', 220, 660, 0, .32, .34); note('triangle', 440, 880, .1, .34, .12); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => note('sine', f, f, i * .12, i === 3 ? .55 : .2, .28)),
    lose: () => [392, 330, 262].forEach((f, i) => note('sine', f, f * .97, i * .18, i === 2 ? .5 : .24, .26)),
    unlock: () => [659, 784, 988, 1319].forEach((f, i) => note('sine', f, f, i * .08, i === 3 ? .45 : .14, .22)),
  };

  TP.sfx = function (name) {
    if (muted || !ac || ac.state !== 'running' || !S[name]) return;
    const now = ac.currentTime;
    if (last[name] !== undefined && now - last[name] < (GAP[name] || .1)) return;
    if (COMBAT[name]) {
      if (now - busy < .045 || voices > 6) return;
      busy = now;
    } else if (voices > 14) return;
    last[name] = now;
    try { S[name](); } catch (e) { /* sound is never worth a crash */ }
  };
  /* Background music, played live from these notes. One letter is an eighth note, a dot is a rest, a space starts a bar.
     A to B and S (G sharp) are the low octave, c to b the high one. Chords name the root in semitones above C, m = minor. */
  const PITCH = { E: 64, G: 67, S: 68, A: 69, B: 71, c: 72, d: 74, e: 76, f: 77, g: 79, a: 81, b: 83, h: 84 };
  const TUNES = {
    home: { bpm: 80, soft: .8, chords: '0 7 9m 5 0 7 5 0 9m 4m 5 0 2m 7 0 7',
      tune: 'e...g... d....... c...e... A....... e...g... d...B... c...A... c....... c...e... B....... A...c... G....... A...d... B...d... c....... ........' },
    play: { bpm: 104, soft: 1, chords: '0 7 9m 5 0 7 5 0 9m 4m 5 0 2m 7 0 7 0 7 9m 5 5 7 0 0',
      tune: 'e.g.e.c. d..Bd... c.e.c.A. c.d.A... e.g.e.c. d..gd... c.A.cdc. c....... a.a.g.e. g..eg... f.a.g.f. e....... d.f.a.f. g..fd... e.d.c.d. B.d.G... g...e... d...B... c...e... A....... c.d.f.a. g..fd.B. c....... ........' },
    boss: { bpm: 116, soft: 1, chords: '9m 9m 5 4 9m 2m 4 9m 5 7 9m 9m 2m 2m 4 4',
      tune: 'A.c.e.c. a..e.... f.e.d.c. B..SB... A.c.e.a. a.f.d.f. e..dB.S. A....... c.f.a.f. b..gd... e.a.e.c. A....... d.f.a.f. d....... e.d.B.S. E.......' },
  };
  const MUSIC = .55; // against the effects, which stay in front
  let clock = 0, musicOn = true, want = null, wantKey = 0, live = null; // live = the tune that is playing now
  function pluck(bus, type, midi, t, len, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(bus); o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + len + .02);
  }
  function hush(sec) { // fades the playing tune out
    if (!live) return;
    const bus = live.bus; live = null;
    bus.gain.setTargetAtTime(0, ac.currentTime, sec / 3); setTimeout(() => bus.disconnect(), sec * 1000 + 500);
  }
  function playOn() {
    if (!ac || ac.state !== 'running') return;
    try {
      const on = musicOn && !muted && want, id = on ? want + wantKey : '';
      if ((live ? live.id : '') !== id) {
        hush(.8);
        if (!on) return;
        const T = TUNES[want], bus = ac.createGain();
        bus.gain.setValueAtTime(0, ac.currentTime); bus.gain.linearRampToValueAtTime(MUSIC * T.soft, ac.currentTime + 1.6); bus.connect(out);
        live = { id, bus, key: wantKey, beat: 30 / T.bpm, soft: T.soft, i: 0, at: ac.currentTime + .35, bars: T.tune.split(' '), chords: T.chords.split(' ').map(q => [parseInt(q, 10), q.endsWith('m') ? 3 : 4]) };
      }
      if (!live) return;
      if (live.at < ac.currentTime) live.at = ac.currentTime + .05; // the page slept for a moment
      while (live.at < ac.currentTime + .4) {
        const bar = (live.i >> 3) % live.bars.length, s = live.i & 7, [root, third] = live.chords[bar], t = live.at, b = live.beat, low = 48 + live.key + (root > 6 ? root - 12 : root), hi = 60 + live.key + (root > 6 ? root - 12 : root);
        if (s === 0 || s === 4) pluck(live.bus, 'triangle', low + (s ? 7 : 0) - (s && root > 4 && root < 7 ? 12 : 0), t, b * 3.2, .17);
        if (s === 2 || s === 6 || (s === 3 && live.soft === 1)) for (const n of [0, third, 7]) pluck(live.bus, 'triangle', hi + n, t + n * .0015, b * 1.5, .042);
        const c = live.bars[bar][s];
        if (c !== '.') { let long = 1; while (s + long < 8 && live.bars[bar][s + long] === '.') long++; const len = Math.min(long, 4) * b + .25, m = PITCH[c] + live.key; pluck(live.bus, 'sine', m, t, len, .15); pluck(live.bus, 'sine', m + 12, t, len * .45, .03); }
        live.i++; live.at += b;
      }
    } catch (e) { /* music is never worth a crash */ }
  }
  TP.music = (tune, key) => { want = TUNES[tune] ? tune : null; wantKey = key || 0; };
  TP.setMusic = on => { musicOn = !!on; };
  TP.TUNES = TUNES;
  TP.setMuted = function (m) {
    muted = !!m;
    if (out) out.gain.setTargetAtTime(muted ? 0 : LEVEL, ac.currentTime, .02);
  };
})();
