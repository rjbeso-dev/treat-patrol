// The checks for look.mjs
export function CHECKS(add, SIZES, SAVES, sleep) {
  const st = 'TP.app.state';
  add('home', SIZES, SAVES.mid, async t => { await sleep(500); await t.fits(); await t.shot(); });
  add('map', SIZES, SAVES.mid, async t => { await t.js(`TP.app.go('map')`); await sleep(500); await t.fits(); await t.shot(); await t.tap('.dockbtn button', 'Heroes'); t.ok(await t.js(`return !!document.querySelector('.herosc')`), 'map opens Heroes'); await t.tap('.bar button'); t.ok(await t.js(`return !!document.querySelector('.map')`), 'back to the map'); });
  add('pets', SIZES, SAVES.mid, async t => { await t.js(`TP.app.go('pets')`); await sleep(300); await t.fits(); await t.shot(); t.ok(await t.js(`return document.querySelectorAll('.dock .badge').length`) === 4, 'four groups'); });
  add('tricks', SIZES, SAVES.mid, async t => {
    await t.tap('.menu button', 'Skills'); await sleep(300); await t.fits();
    const free = () => t.js(`return +document.querySelector('.pts b').textContent`), n0 = await free();
    t.ok(n0 > 20, 'old save has points: ' + n0);
    for (let i = 0; i < 7; i++) { await t.js(`const b=document.querySelector('.trick.ok');b.click();document.querySelector('.trickinfo .btn').click()`); }
    t.ok(await t.js(`return ${st}.tricks.length`) === 7, 'learned seven'); t.ok(await free() < n0, 'points were spent');
    t.ok(await t.js(`const g=document.querySelector('.trick.later');if(g){g.click();return !document.querySelector('.trickinfo .btn')}return true`), 'a locked trick has no Learn button');
    await t.fits(); t.ok(await t.js(`const r=document.querySelector('.trickinfo').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&(r.bottom<=d.top+1)`), 'story panel in view'); await t.shot();
    await t.js(`document.querySelectorAll('.dock .badge')[5].click()`); await t.fits();
    t.ok(await t.js(`const L=[...document.querySelectorAll('.spendline')].map(e=>e.getBoundingClientRect());return [...document.querySelectorAll('.trick')].filter(e=>{const g=document.createRange();g.selectNodeContents(e.querySelector('b'));const r=g.getBoundingClientRect();return L.some(q=>q.left<r.right&&q.right>r.left&&q.top<r.bottom-3&&q.bottom>r.top)}).map(e=>e.textContent).join()`) === '', 'lock notes clear of names'); await t.shot('tricks-home');
    await t.reload(); t.ok(await t.js(`return ${st}.tricks.length`) === 7, 'kept after a reload');
    await t.tap('.menu button', 'Skills'); await t.tap('.pts'); await t.shot('points'); await t.tap('dialog button', 'Take all'); t.ok(await free() === n0 && await t.js(`return ${st}.tricks.length`) === 0, 'all points come back');
    await t.tap('.sk button', 'Pet paths'); await sleep(200); await t.fits(); await t.shot('paths');
  });
  add('alltricks', [[390, 844], [1440, 900]], SAVES.full, async t => {
    await t.tap('.menu button', 'Skills');
    for (let p = 0; p < 6; p++) { await t.js(`document.querySelectorAll('.dock .badge')[${p}].click()`); for (let i = 0; i < 18; i++) await t.js(`const b=document.querySelector('.trick.ok');if(b){b.click();document.querySelector('.trickinfo .btn').click()}`); await t.fits(); await t.shot('all' + p); }
    t.ok(await t.js(`return ${st}.tricks.length`) === 108, 'every trick can be learned');
  });
  add('heroes', SIZES, { ...SAVES.mid, hired: [] }, async t => {
    await t.tap('.menu button', 'Heroes'); await sleep(300); await t.fits(); await t.shot();
    t.ok(await t.js(`const a=document.querySelector('.heroid .face').getBoundingClientRect(),b=document.querySelector('.heroid h2').getBoundingClientRect();return a.right<=b.left+1||a.bottom<=b.top+1`), 'portrait clear of the name');
    t.ok(await t.js(`const e=document.querySelector('.heroid'),R=e.getBoundingClientRect().right;return [...e.querySelectorAll('p,h2,.facts > *')].every(x=>x.getBoundingClientRect().right<=R-3)`), 'hero facts inside their box');
    for (const k of ['ryu', 'queen', 'captain', 'shadow']) { await t.tap(`.mate[data-k=${k}]`); await t.fits(); if (k === 'queen' || k === 'ryu') await t.shot('heroes-' + k); }
    await t.tap('.heroact .btn', 'Choose'); t.ok(await t.js(`return ${st}.hero`) === 'shadow', 'shadow leads');
    await t.js(`document.querySelectorAll('.hs')[4].click()`); await t.shot('heroes-look');
    await t.tap('.mate[data-k=queen]'); await t.tap('.heroact .btn', 'Buy'); t.ok(await t.js(`return ${st}.hired.includes('queen')`), 'bought the queen'); await sleep(200); await t.shot('heroes-buy');
  });
  add('level', [[375, 667], [844, 390], [1440, 900]], SAVES.full, async t => {
    await t.js(`${st}.tricks=['home00','home01','home10','home11','home20','hero00','hero01','hero10','hero11','hero20'].filter(id=>TP.TRICKS[id]);${st}.team=['mochi','pixel','salem','pepper','biscuit'];${st}.hero='captain';TP.app.startLevel(30,1)`); await sleep(400);
    const c = await t.js(`const g=TP.app.game;return [g.coins,g.lives,g.hxp,g.tricks.length,TP.petCost(g,'mochi'),TP.def('mochi').cost]`); t.ok(c[0] === TPD.coins + 25 && c[1] === TPD.lives + 2 && c[2] > 0 && c[3] === 10 && c[4] <= c[5], 'tricks work in the level: ' + c);
    await t.js(`const g=TP.app.game;g.coins=9999;let n=0;for(let r=0;r<20;r++)for(let q=0;q<30;q++)if(n<3&&TP.canPlace(g,g.team[n%5],q,r)&&(q*7+r*3)%4===0){TP.place(g,g.team[n%5],q,r);n++}g.wave=12;g.next=0;g.lives=999`);
    const ms = await t.js(`const g=TP.app.game;let most=0,slow=0,n=0,last=performance.now(),t0=last;while(performance.now()-t0<9000){await new Promise(requestAnimationFrame);const x=performance.now();slow=Math.max(slow,x-last);last=x;n++;most=Math.max(most,g.foes.length)}return [most,Math.round(n/9),Math.round(slow),document.hidden,g.wave,g.active,g.pets.length,[...document.querySelectorAll('dialog')].map(d=>d.textContent.slice(0,40)).join()]`);
    t.ok(ms[0] > 5 && ms[1] > 40, 'crowd, frames a second, slowest frame: ' + ms); await t.fits(); await t.shot();
    await t.js(`dispatchEvent(new Event('pagehide'))`); const w = await t.js(`return [${st}.run&&${st}.run.tricks.length]`); t.ok(w[0] === 10, 'tricks saved with the run: ' + w);
    await t.reload(); await t.tap('.menu button', 'Continue'); await sleep(400); const b = await t.js(`return [TP.app.game&&TP.app.game.tricks.length,document.querySelector('.screen').className,JSON.stringify(${st}.run).slice(0,300)]`); t.ok(b[0] === 10, 'tricks are back after Continue: ' + b);
  });
  add('firsttime', [[375, 667]], SAVES.fresh, async t => { t.ok(await t.js(`return ${st}.tricks.length`) === 0, 'starts empty'); await t.fits(); await t.tap('.menu button', 'Skills'); await t.fits(); await t.shot(); await t.js(`TP.app.go('heroes')`); await t.fits(); });
  add('prep', SIZES, SAVES.mid, async t => { await t.js(`TP.app.go('map')`); await t.js(`document.querySelector('.stop.now').click()`); await sleep(300); await t.fits(); await t.shot(); });
}
const TPD = { coins: 190, lives: 20 };
