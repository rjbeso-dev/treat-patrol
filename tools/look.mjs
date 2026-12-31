// Opens the real game in headless Chrome, checks the screens at phone and desktop sizes and saves pictures: node tools/look.mjs <folder for pictures> [part of a check's name]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2] || path.join(os.tmpdir(), 'treat-look'), only = process.argv[3] || '';
fs.mkdirSync(out, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const web = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }); r.end(fs.readFileSync(f)); }).listen(0);
await new Promise(ok => web.once('listening', ok)); const url = `http://localhost:${web.address().port}/`;
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'look-')), chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=0', `--user-data-dir=${home}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise(ok => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); });
const ws = new WebSocket(wsUrl); await new Promise(ok => { ws.onopen = ok; });
let id = 0; const wait = {}, on = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait[m.id]; delete wait[m.id]; m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } else if (on[m.sessionId]) on[m.sessionId](m); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait[++id] = [ok, no]; ws.send(JSON.stringify({ id, method, params, sessionId })); });
export const sleep = ms => new Promise(ok => setTimeout(ok, ms));
export const SAVES = {
  fresh: {},
  mid: { v: 1, stars: Object.fromEntries(Array.from({ length: 24 }, (_, l) => [[`${l}-0`, 3], [`${l}-1`, 2]]).flat()), earned: 1500, hero: 'luna', hints: true },
  full: { v: 1, stars: Object.fromEntries(Array.from({ length: 100 }, (_, l) => [[`${l}-0`, 3], [`${l}-1`, 3], [`${l}-2`, 3]]).flat()), earned: 20000, hints: true },
};
let bad = 0, good = 0;
async function check(name, w, h, save, run) {
  const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, width: w, height: h }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true }), errs = [];
  on[s] = m => { if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300) || m.params.exceptionDetails.text); };
  await send('Runtime.enable', {}, s); await send('Page.enable', {}, s); await send('Emulation.setFocusEmulationEnabled', { enabled: true }, s);
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: w < 1000 ? 2 : 1, mobile: w < 1000 }, s);
  const js = async code => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'js'); return r.result.value; };
  const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(path.join(out, `${n || name}-${w}.png`), Buffer.from(r.data, 'base64')); };
  const ok = (v, what) => { if (v) good++; else { bad++; console.log(`FAIL ${name} ${w}x${h}: ${what}`); } };
  // everything that can be tapped is reachable, big enough and inside the window
  const fits = async () => { const r = await js(`const o=[],W=innerWidth,H=innerHeight;if(document.documentElement.scrollWidth>W)o.push('page too wide');for(const b of document.querySelectorAll('button')){const r=b.getBoundingClientRect();if(!r.width||b.closest('[hidden]'))continue;const t=(b.getAttribute('aria-label')||b.textContent).slice(0,30);if(r.left<-1||r.right>W+1)o.push('off side: '+t);if((r.height<40||r.width<34)&&!b.matches('.link,.perk'))o.push('small: '+t+' '+Math.round(r.width)+'x'+Math.round(r.height));for(const c of b.querySelectorAll('b'))if(c.scrollWidth>c.clientWidth+1&&getComputedStyle(c).display!=='inline'&&getComputedStyle(c).display!=='none')o.push('cut text: '+t)}return o`); ok(!r.length, r.slice(0, 5).join(' | ')); };
  const tap = (sel, text) => js(`const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(b=>!${JSON.stringify(text || '')}||b.textContent.includes(${JSON.stringify(text || '')}));if(!b)throw new Error('no '+${JSON.stringify(sel + ' ' + (text || ''))});b.click()`);
  try {
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `if(!sessionStorage.seeded){sessionStorage.seeded=1;try{localStorage.setItem('__KEY__',${JSON.stringify(JSON.stringify(save))})}catch(e){}}`.replace('__KEY__', KEY) }, s);
    await send('Page.navigate', { url }, s);
    for (let i = 0; i < 60; i++) { await sleep(100); if (await js(`return !!(window.TP&&TP.app&&document.querySelector('.screen')&&document.fonts.status==='loaded')`).catch(() => false)) break; }
    await run({ KEY, js, shot, ok, fits, tap, w, h, reload: async () => { await send('Page.reload', {}, s); await sleep(900); } });
  } catch (e) { ok(false, e.message.slice(0, 300)); }
  ok(!errs.length, errs[0]); await send('Target.disposeBrowserContext', { browserContextId });
}
const KEY = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8').match(/KEY = '([^']+)'/)[1];
const SIZES = [[375, 667], [390, 844], [430, 932], [768, 1024], [844, 390], [667, 375], [1280, 720], [1440, 900]], jobs = [];
const add = (name, sizes, save, run) => { if (name.includes(only)) for (const [w, h] of sizes) jobs.push(() => check(name, w, h, save, run)); };
const { CHECKS, MORE } = await import("./look-checks.mjs"); CHECKS(add, SIZES, SAVES, sleep); MORE(add, SIZES, SAVES, sleep);
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
console.log(`${good} passed, ${bad} failed. Pictures in ${out}`); ws.close(); chrome.kill(); web.close(); await sleep(300); try { fs.rmSync(home, { recursive: true, force: true }); } catch { /* chrome still closing */ } process.exit(bad ? 1 : 0);
