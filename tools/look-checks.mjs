// The checks for look.mjs
export function CHECKS(add, SIZES, SAVES, sleep) {
  const st = 'TP.app.state';
  add('home', [[360, 640], ...SIZES], SAVES.mid, async t => { await sleep(500); await t.fits(); t.ok(await t.js(`return new Set([...document.querySelectorAll('.menu .butter')].map(b=>Math.round(b.getBoundingClientRect().top))).size`) === 1, 'the menu stays on one row'); await t.shot(); });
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
    await t.tap('.sk button', 'Pet paths'); await sleep(200); t.ok(await t.js(`const a=document.querySelector('.about h2').getBoundingClientRect(),w=[...document.querySelectorAll('.way')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);return w.every(r=>a.right<=r.left+1||a.left>=r.right||a.bottom<=r.top+1||a.top>=r.bottom)`), 'name clear of the paths'); await t.fits(); await t.shot('paths');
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
  add('prep', SIZES, SAVES.mid, async t => { await t.js(`TP.app.go('map')`); await t.js(`document.querySelector('.stop.now').click()`); await sleep(300); t.ok(await t.js(`return !!document.querySelector('.prep .plot')`), 'the popup tells what is going on'); await t.fits(); await t.shot(); });
}
const TPD = { coins: 190, lives: 20 };
export function MORE(add, SIZES, SAVES, sleep) {
  const st = 'TP.app.state', start = (l, t) => `${st}.tree=Object.fromEntries(Object.keys(TP.SKILLS).map(k=>[k,[5,5]]));${st}.team=${JSON.stringify(t)};${st}.hero='captain';TP.app.startLevel(${l},0);TP.app.game.coins=99999;`;
  add('free', [[375, 667], [390, 844], [844, 390], [1440, 900]], SAVES.full, async t => {
    await t.js(start(0, ['mochi', 'pixel', 'salem', 'duke', 'nori'])); await sleep(400);
    // drop pets by pointer, off the old grid
    const drop = (x, y, k, type) => t.js(`const B=TP.app.board,g=TP.app.game,cv=document.querySelector('canvas[role=application]'),n=g.pets.length;B.select('${k}');const p=B.point(${x},${y}),o={bubbles:true,pointerId:7,pointerType:'${type || 'mouse'}',button:0,clientX:p.x,clientY:p.y};cv.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',o));await new Promise(r=>setTimeout(r,60));const q=g.pets[g.pets.length-1];return [g.pets.length-n,q&&q.c,q&&q.r]`);
    const free = await t.js(`const g=TP.app.game,o=[];for(let r=0;r<10;r+=.37)for(let c=0;c<8;c+=.37)if(TP.freeCell(g,c,r)&&o.every(q=>Math.hypot(q[0]-c,q[1]-r)>1.2))o.push([+c.toFixed(2),+r.toFixed(2)]);return o.slice(0,40)`);
    t.ok(free.length > 10, 'plenty of free spots: ' + free.length);
    let n = 0, near = 0; for (const [i, q] of free.slice(0, 9).entries()) { const r = await drop(q[0], q[1], ['mochi', 'pixel', 'salem', 'duke', 'nori'][i % 5], i % 2 ? 'touch' : 'mouse'); n += r[0]; if (Math.hypot(r[1] - q[0], r[2] - q[1]) < .03) near++; }
    t.ok(n === 9 && near === 9, `nine pets stand right where they were dropped: ${n} ${near}`);
    t.ok(await t.js(`return TP.app.game.pets.some(p=>p.c%1!==0&&p.r%1!==0)`), 'not on tiles');
    const road = await t.js(`const P=TP.app.game.paths[0],i=Math.floor(P.pts.length/2);return [(P.pts[i][0]+P.pts[i-1][0])/2-.5,(P.pts[i][1]+P.pts[i-1][1])/2-.5]`); const bad = await drop(road[0], road[1], 'mochi'); t.ok(bad[0] === 0, 'nobody stands on the road');
    await t.js(`TP.app.board.select('salem')`); await sleep(150); await t.shot('free-placing'); await t.js(`TP.app.board.select(null)`);
    await t.js(`const g=TP.app.game;g.pets.forEach((p,i)=>{for(let j=0;j<5;j++)TP.upgrade(g,p,i%2)})`); t.ok(await t.js(`return TP.app.game.pets.every(p=>Math.max(...p.up)===5)`), 'five upgrades work');
    t.ok(await t.js(`const g=TP.app.game;g.pets.forEach((p,i)=>{for(let j=0;j<5;j++)TP.upgrade(g,p,1-i%2)});return g.pets.every(p=>Math.min(...p.up)===2&&Math.max(...p.up)===5)`), 'the second path stops at 2');
    t.ok(await t.js(`return [[[2,2],0,1],[[2,2],1,1],[[3,2],1,0],[[3,1],1,1],[[2,3],0,0],[[4,4],0,1],[[4,4],1,0],[[5,0],0,0]].every(([u,p,w])=>TP.tierOpen(u,p)===!!w)`), 'path rules');
    await sleep(500); await t.shot('free-legends');
    const p1 = await t.js(`const g=TP.app.game,p=g.pets[1],B=TP.app.board,q=B.point(p.c,p.r),cv=document.querySelector('canvas[role=application]'),o={bubbles:true,pointerId:8,pointerType:'mouse',button:0,clientX:q.x+6,clientY:q.y+5};cv.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',o));await new Promise(r=>setTimeout(r,200));return B.selected===p&&document.querySelectorAll('.up .lane:first-child .pips i, .up .pips').length`); t.ok(p1 > 0, 'a tap picks the pet'); await t.fits(); await t.shot('free-panel');
    const was = await t.js(`dispatchEvent(new Event('pagehide'));return JSON.stringify(TP.app.game.pets.map(p=>[p.k,p.c,p.r,p.up]))`); await t.reload(); await t.tap('.menu button', 'Continue'); await sleep(300); t.ok(await t.js(`return JSON.stringify(TP.app.game.pets.map(p=>[p.k,p.c,p.r,p.up]))`) === was, 'spots and upgrades are saved');
  });
  add('clear', [[375, 667], [390, 844], [844, 390], [1440, 900]], SAVES.full, async t => {
    await t.js(start(0, ['mochi', 'pixel', 'salem', 'duke', 'nori'])); await sleep(400);
    const tap = (c, r, k) => t.js(`const B=TP.app.board,cv=document.querySelector('canvas[role=application]');${k ? `B.select('${k}');` : ''}const p=B.point(${c},${r}),o={bubbles:true,pointerId:9,pointerType:'touch',button:0,clientX:p.x,clientY:p.y};cv.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',o));await new Promise(r=>setTimeout(r,80));return TP.app.game.pets.length`);
    // a tight crowd: the second pet is dropped right on the first and lands beside it
    const f = await t.js(`const g=TP.app.game;for(let r=3;r<9;r+=.2)for(let c=2;c<6;c+=.2){let ok=true;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)ok=ok&&TP.freeCell(g,c+i*.3,r+j*.3);if(ok)return [c,r]}return null`);
    t.ok(!!f, 'open ground'); await tap(f[0], f[1], 'mochi'); await tap(f[0] + .55, f[1], 'pixel'); await tap(f[0], f[1], 'salem'); await tap(f[0] + .2, f[1] + .3, 'duke');
    const d = await t.js(`const P=TP.app.game.pets;return [P.length,Math.max(...P.map(p=>Math.min(...P.filter(q=>q!==p).map(q=>Math.hypot(p.c-q.c,p.r-q.r)))))]`); t.ok(d[0] === 4 && d[1] < .6, 'four pets stand close together: ' + d); await t.shot('clear-crowd');
    // the shown pet glides: small pointer steps give small steps of the spot
    const hop = await t.js(`const g=TP.app.game;let m=0,was=null;for(let i=0;i<=200;i++){const q=TP.nearSpot(g,${f[0]}-.9,${f[1]}-1+i*.01);if(q&&was)m=Math.max(m,Math.hypot(q.c-was.c,q.r-was.r));was=q}return m`); t.ok(hop < .12, 'no hopping: ' + hop);
    const N = await t.js(`return TP.app.game.props.length`);
    for (const i of [0, 'last']) {
      const o = await t.js(`const P=TP.app.game.props.slice().sort((a,b)=>a.r-b.r),o=${i === 0 ? 'P[0]' : 'P[P.length-1]'};return [o.c,o.r]`); await tap(o[0], o[1]);
      const b = await t.js(`const e=document.querySelector('.clearit');if(!e)return null;const r=e.getBoundingClientRect(),p=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,e.contains(p),e.textContent]`); t.ok(b && b[0] && b[1], 'price bubble is on screen and on top: ' + b); await t.shot('clear-bubble-' + i);
      const c = await t.js(`const g=TP.app.game,a=g.coins,n=TP.clearCost(g);document.querySelector('.clearit').click();await new Promise(r=>setTimeout(r,120));return a-g.coins===n&&!document.querySelector('.clearit')&&TP.freeCell(g,${o[0]},${o[1]})`); t.ok(c, 'cleared, paid, spot is free');
    }
    t.ok(await t.js(`return TP.app.game.props.length`) === N - 2 && await t.js(`return TP.clearCost(TP.app.game)`) === 160, 'two gone, the next costs more');
    const o = await t.js(`const o=TP.app.game.props[0];TP.app.game.coins=10;return [o.c,o.r]`); await tap(o[0], o[1]); await sleep(60); t.ok(await t.js(`document.querySelector('.clearit').click();return TP.app.game.props.length`) === N - 2, 'no coins, no clearing');
    await tap(f[0] - 1.2, f[1] + 1.2); t.ok(await t.js(`return !document.querySelector('.clearit')`), 'a tap elsewhere closes it');
    await t.js(`dispatchEvent(new Event('pagehide'))`); await t.reload(); await t.tap('.menu button', 'Continue'); await sleep(300); t.ok(await t.js(`return TP.app.game.props.length`) === N - 2 && await t.js(`return TP.app.game.pets.length`) === 4, 'cleared spots are saved'); await t.fits(); await t.shot('clear-after');
  });
  add('oldrun', [[390, 844]], { ...SAVES.full, run: { level: 0, diff: 1, team: ['mochi', 'pixel'], hero: 'captain', data: { v: 2, coins: 50, lives: 20, wave: 2, t: 10, ab: 0, pets: null } } }, async t => {
    // a run saved when pets still sat on whole tiles
    const n = await t.js(`const g=TP.newGame({level:0,diff:1,team:['mochi','pixel'],hero:'captain'});const c=[];for(let r=0;r<11;r++)for(let q=0;q<9;q++)if(TP.freeCell(g,q,r))c.push({k:'mochi',c:q,r,up:[4,0],spent:500});const p=c.slice(0,30);localStorage.setItem('__KEY__',JSON.stringify({...JSON.parse(localStorage.getItem('__KEY__')),run:{level:0,diff:1,team:['mochi','pixel'],hero:'captain',data:{v:2,coins:50,lives:20,wave:2,t:10,ab:0,pets:p}}}));return p.length`.replaceAll('__KEY__', t.KEY));
    await t.reload(); await t.tap('.menu button', 'Continue'); await sleep(300); t.ok(await t.js(`return TP.app.game.pets.length`) === n, 'an old run keeps all its pets: ' + n);
  });
  add('saves', [[375, 667], [390, 844], [667, 375], [1280, 720]], { ...SAVES.full, sound: true, music: false }, async t => {
    t.ok(await t.js(`return !document.querySelector('[aria-label="Sound"]')`), 'no speaker button');
    await t.tap('.corner button', ''); await sleep(250);
    t.ok(await t.js(`return [...document.querySelectorAll('.dial input')].map(i=>i.value).join()`) === '50,0', 'music that was off starts at 0'); await t.fits(); await t.shot('saves-settings');
    const drag = (i, v) => t.js(`const e=document.querySelectorAll('.dial input')[${i}];e.value=${v};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return JSON.parse(localStorage.getItem('${t.KEY}'))`);
    let s = await drag(0, 0); t.ok(s.sound === false && s.vol === 50, 'volume 0 is off'); s = await drag(0, 83); t.ok(s.sound && s.vol === 83, 'volume is kept'); s = await drag(1, 100); t.ok(s.mus === 100, 'music is kept');
    await t.tap('.row.keep button', 'Save or load'); await sleep(250); await t.tap('.saveat button', 'Save'); await sleep(100); await t.fits(); await t.shot('saves-list');
    const was = await t.js(`return JSON.stringify([TP.app.state.stars,TP.app.state.xp])`);
    await t.js(`TP.app.state.stars={};TP.app.state.xp.mochi=0`); await t.tap('.saveat button', 'Load'); await sleep(80); await t.shot('saves-ask'); await t.tap('.saveat.ask button', 'Load'); await sleep(300);
    t.ok(await t.js(`return JSON.stringify([TP.app.state.stars,TP.app.state.xp])`) === was && await t.js(`return !document.querySelector('dialog')&&TP.app.state.vol===83`), 'a save brings everything back, the volume stays');
    await t.js(start(0, ['mochi', 'pixel'])); await sleep(300); await t.js(`const g=TP.app.game;for(let r=0;r<10&&g.pets.length<2;r+=.5)for(let c=0;c<8&&g.pets.length<2;c+=.5)TP.place(g,'mochi',c,r)`);
    await t.js(`document.querySelector('[aria-label="Pause"]').click()`); await sleep(250); await t.fits(); t.ok(await t.js(`const d=document.querySelector('dialog');return d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1`), 'the pause menu fits without scrolling'); await t.shot('saves-pause'); await t.tap('dialog button', 'Save game'); await sleep(200);
    await t.js(`document.querySelectorAll('.saveat')[1].querySelector('button').click()`); await sleep(100); t.ok(await t.js(`return document.querySelectorAll('.saveat')[1].textContent.includes('Level 1, wave 1')`), 'a level can be saved');
    await t.js(`document.querySelectorAll('.saveat')[1].querySelector('.go').click()`); await t.tap('.saveat.ask button', 'Load'); await sleep(300); await t.tap('.menu button', 'Continue level 1'); await sleep(300); t.ok(await t.js(`return TP.app.game.pets.length`) === 2, 'the level comes back with its pets');
    t.ok(await t.js(`return ['contextmenu','selectstart','dragstart'].every(n=>[document.body,document.querySelector('canvas'),document.querySelector('h1')].every(e=>!e.dispatchEvent(new Event(n,{bubbles:true,cancelable:true}))))&&getComputedStyle(document.querySelector('h1')).userSelect==='none'`), 'long press does nothing');
  });
  add('story', SIZES, SAVES.fresh, async t => {
    const seen = () => t.js(`const e=document.querySelector('.acting .speech');if(!e)return 'none';const r=e.getBoundingClientRect(),b=document.querySelector('.board').getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.top>=Math.min(0,b.top)-1&&r.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+1?'':JSON.stringify([r.left,r.top,r.right,r.bottom].map(Math.round))`);
    const wait = async (code, n = 50) => { for (let i = 0; i < n; i++) { if (await t.js('return !!(' + code + ')')) return true; await sleep(120); } return false; };
    await t.tap('.menu button', 'Play'); await sleep(300); t.ok(await t.js(`return !!document.querySelector('.prep .plot')&&!document.querySelector('.tale')`), 'Play opens the level popup'); await t.fits(); await t.tap('.prep button', 'Start'); await sleep(500);
    t.ok(await seen() === '', 'the story starts on the board'); await t.fits(); for (let i = 0; i < 3; i++) await t.js(`TP.app.scene.next()`); await sleep(900); t.ok(await seen() === '', 'a foe talks'); await t.shot('act-foe'); await t.js(`TP.app.scene.next()`); await sleep(1100); t.ok(await seen() === '', 'Boop talks'); await t.shot('act-boop');
    t.ok(await t.js(`return TP.app.game.t===0&&document.querySelector('.shelf').inert`), 'the level waits'); await t.js(`for(let i=0;i<9&&TP.app.scene;i++)TP.app.scene.next()`); await sleep(1200); t.ok(await t.js(`return !document.querySelector('.acting')&&!document.querySelector('.shelf').inert&&!TP.app.board.cast.length&&TP.app.state.tales.join()==='1b'`), 'then everyone walks off and you play');
    await t.js(`TP.app.state.stars={'0-0':1,'1-0':1};TP.app.startLevel(2,0);const g=TP.app.game;g.coins=9999;for(let r=0;r<10&&!g.pets.length;r+=.5)for(let c=0;c<8&&!g.pets.length;c+=.5)TP.place(g,'captain',c,r);g.over=1`); t.ok(await wait(`document.querySelector('.acting')`), 'a scene after winning'); t.ok(await t.js(`return !TP.app.board.cast.some(a=>a.k==='captain')`), 'the Boop on the board speaks for himself');
    await t.js(`TP.app.scene.next()`); await sleep(500); t.ok(await seen() === '', 'the piece'); await t.shot('act-piece'); await t.js(`TP.app.scene.next()`); await sleep(600); await t.shot('act-got'); await t.js(`TP.app.scene.next()`); await sleep(1300); await t.shot('act-wam'); t.ok(await seen() === '', 'Wam talks');
    await t.tap('.acting button', 'Skip'); await sleep(250); t.ok(await t.js(`return document.querySelector('dialog').textContent.includes('Wam')&&TP.app.state.tales.includes('3a')`), 'then the win popup');
    await t.reload(); await t.tap('.menu button', 'Story'); await sleep(300); await t.fits(); t.ok(await t.js(`return document.querySelectorAll('.chap').length===12`), 'the story book'); await t.js(`document.querySelector('.chap').click()`); await sleep(200); t.ok(await t.js(`return !!document.querySelector('.tale')`), 'a chapter can be read again'); await t.tap('.tale .skip');
  });
  for (const part of [0, 1, 2, 3]) add('scenes' + part, [[375, 667], [667, 375], [1280, 720]], SAVES.full, async t => { // every scene on its own board
    const odd = []; for (const id of (await t.js(`return Object.keys(TP.TALES)`)).filter((x, i) => i % 4 === part)) odd.push(...await t.js(`TP.app.state.tales=Object.keys(TP.TALES).filter(x=>x!=='${id}');const q=TP.TALES['${id}'],o=[],wait=ms=>new Promise(r=>setTimeout(r,ms));TP.app.startLevel(q.level,0);if(q.after){TP.app.game.over=1;for(let i=0;i<40&&!TP.app.scene;i++)await wait(100)}let n=0;if(!TP.app.scene)o.push('${id} never starts');while(TP.app.scene&&n++<30){for(const a of TP.app.board.cast)a.d=a.to;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);const e=document.querySelector('.acting .speech'),r=e.getBoundingClientRect(),b=document.querySelector('.board').getBoundingClientRect();if(r.left<b.left-1||r.right>b.right+1||r.top<-1||r.bottom>innerHeight+1)o.push('${id} '+n+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));TP.app.scene.next()}if(n>29)o.push('${id} stuck');return o`));
    t.ok(!odd.length, 'every scene fits and ends: ' + odd.slice(0, 6).join(' | '));
  });
  add('ending', [[390, 844], [844, 390], [1440, 900]], SAVES.full, async t => {
    await t.tap('.menu button', 'Story'); await sleep(300); await t.fits(); await t.shot('story-book'); await t.js(`TP.app.tale('100a')`); await sleep(500); await t.shot('story-photo');
    await t.js(`for(let i=0;i<4;i++)document.querySelector('.tale .say .go').click()`); await sleep(600); await t.shot('story-end'); await t.tap('.tale .skip'); await t.js(`TP.app.tale('45a')`); await sleep(400); await t.js(`for(let i=0;i<3;i++)document.querySelector('.tale .say .go').click()`); await sleep(500); await t.shot('story-walter');
  });
  add('taunt', [[375, 667], [844, 390], [1440, 900]], SAVES.full, async t => {
    await t.js(start(29, ['mochi', 'pixel'])); await t.js(`const g=TP.app.game;for(const k of ['captain','mochi'])for(let r=2,n=g.pets.length;r<10&&g.pets.length===n;r+=.5)for(let c=0;c<8&&g.pets.length===n;c+=.5)TP.place(g,k,c,r);for(let w=0;w<g.waves;w++)if(TP.waveInfo(29,w).some(f=>TP.FOES[f.k].boss))g.wave=w;g.next=0;g.lives=g.maxLives=900`);
    let ok = false; for (let i = 0; i < 200 && !ok; i++) { await sleep(150); ok = await t.js(`const g=TP.app.game;if(g.active&&!g.foes.some(f=>TP.FOES[f.k].boss))for(let i=0;i<60;i++)TP.step(g,1/60);const e=document.querySelector('.speech.mini');return !!e&&e.textContent.includes('puddle')`); }
    t.ok(ok, 'the boss talks'); await sleep(250); t.ok(await t.js(`const e=document.querySelector('.speech.mini');if(!e)return true;const r=e.getBoundingClientRect(),b=document.querySelector('.board').getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&getComputedStyle(e).pointerEvents==='none'`), 'inside the board, and never in the way'); await t.shot('taunt');
  });
  add('sound', [[1280, 720]], SAVES.full, async t => {
    // listens to what reaches the speakers: loud enough, never clipping, nothing throws
    const r = await t.js(`const src=await (await fetch('js/audio.js')).text().catch(()=>'')||'';const C=AudioNode.prototype.connect;let an=null;AudioNode.prototype.connect=function(n,...a){if(n===this.context.destination){an=this.context.createAnalyser();an.fftSize=32768;C.call(this,an);window.__ac=this.context}return C.call(this,n,...a)};
      const old=TP.sfx;if(src)(0,eval)(src);else return 'no source';dispatchEvent(new Event('pointerdown'));await new Promise(r=>setTimeout(r,300));const B=new Float32Array(32768),hear=async ms=>{let p=0,e=0,n=0;for(let i=0;i<ms/600;i++){await new Promise(r=>setTimeout(r,600));an.getFloatTimeDomainData(B);for(const v of B){p=Math.max(p,Math.abs(v));e+=v*v;n++}}return [+p.toFixed(3),+Math.sqrt(e/n).toFixed(4)]};
      const out={state:__ac.state};TP.setVolume(50);TP.setMuted(false);TP.setMusic(50);for(const m of ['home','play','boss']){TP.music(m,0);out[m]=await hear(3000)}
      TP.setVolume(100);TP.setMusic(100);const names='toss whoosh splash zap puff boom bark pop coin'.split(' ');const id=setInterval(()=>{for(const n of names)TP.sfx(n)},30);out.crowdAtFull=await hear(3000);clearInterval(id);
      TP.music(null);await new Promise(r=>setTimeout(r,1800));out.quiet=await hear(700);TP.setVolume(50);for(const n of 'tap no toss whoosh splash zap puff boom bark pop coin place meow woof upgrade sell leak wave boss ability win lose unlock'.split(' ')){await new Promise(r=>setTimeout(r,120));TP.sfx(n);out[n]=await hear(600);await new Promise(r=>setTimeout(r,n==='win'||n==='lose'||n==='boss'?1000:350))}
      TP.setVolume(50);TP.setMuted(true);TP.sfx('boom');await new Promise(r=>setTimeout(r,800));out.muted=await hear(700);AudioNode.prototype.connect=C;return JSON.stringify(out)`);
    console.log(r); let o = {}; try { o = JSON.parse(r); } catch (e) { /* reported below */ }
    t.ok(o.state === 'running', 'sound runs'); t.ok(['home', 'play', 'boss'].every(k => o[k] && o[k][0] > .05), 'music plays'); t.ok(o.crowdAtFull && o.crowdAtFull[0] < 1, 'no clipping in a crowd at full volume'); t.ok(o.muted && o.muted[0] < .001 && o.quiet[0] < .02, 'silence when off');
  });
  add('share', [[1200, 630]], SAVES.full, async t => { await sleep(900); await t.fits(); await t.shot(); }); // the picture for shared links, site/share.jpg
  add('coats', [[1180, 860]], SAVES.full, async t => {
    await t.js(`document.body.innerHTML='';document.body.style.cssText='background:#8fd06a;overflow:auto;height:auto';const w=document.createElement('div');w.style.cssText='display:grid;grid-template-columns:repeat(5,225px);gap:6px;padding:8px;font:800 13px sans-serif;text-align:center';document.body.append(w);const add=(k,px,o,n)=>{const d=document.createElement('div'),c=document.createElement('canvas');c.width=c.height=230;c.style.width='220px';TP.drawPet(c.getContext('2d'),k,115,126,px,o);d.append(c,n);w.append(d)};for(const k of ['captain','luna'])for(const l of [0,1,4,7,10])add(k,170,{t:1,atk:0,lv:1,v:l?TP.heroForm(k,l):''},k+' '+l);for(const k of ['goldie','mochi','pixel','captain','luna'])add(k,55,{t:1,lv:1},k)`); await sleep(200); await t.shot(); t.ok(true, '');
  });
  add('legends', [[1440, 1500]], SAVES.full, async t => {
    await t.js(`document.body.innerHTML='';document.body.style.cssText='background:#fdf3e3;overflow:auto;height:auto';const w=document.createElement('div');w.style.cssText='display:grid;grid-template-columns:repeat(8,170px);gap:8px;padding:12px;font:800 13px sans-serif;text-align:center';document.body.append(w);for(const k in TP.SKILLS)for(const p of [0,1]){const d=document.createElement('div');const c=document.createElement('canvas');c.width=c.height=170;const x=c.getContext('2d');TP.drawPet(x,k,85,96,112,{t:1.1,still:false,atk:0,lv:4,v:k+'|'+p+'|5'});d.append(c,TP.SKILLS[k][p].t[4].n);w.append(d)}`); await sleep(200); await t.shot(); t.ok(true, '');
  });
}
