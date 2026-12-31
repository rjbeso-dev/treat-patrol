// Treat Patrol: tiny, quiet WebAudio synth. TP.sfx(name), TP.setMuted(bool).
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
  TP.setMuted = function (m) {
    muted = !!m;
    if (out) out.gain.setTargetAtTime(muted ? 0 : LEVEL, ac.currentTime, .02);
  };
})();
