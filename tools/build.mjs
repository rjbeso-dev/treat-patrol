// Builds the website version into dist/: node tools/build.mjs. Vercel runs this on every push.
// The source index.html stays the one used for the Claude artifact.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), to = path.join(here, 'dist'), URL_ = 'https://treat-patrol.rjbeso.com';
fs.rmSync(to, { recursive: true, force: true });
for (const d of ['js', 'css']) fs.cpSync(path.join(here, d), path.join(to, d), { recursive: true, filter: f => !f.endsWith('.DS_Store') });
for (const f of fs.readdirSync(path.join(here, 'site'))) if (!f.startsWith('.')) fs.copyFileSync(path.join(here, 'site', f), path.join(to, f));
const text = 'Cats and dogs guard the treats in a cute tower defense game. A hundred levels, twenty pets and nine heroes. Free to play on your phone or computer.';
const head = `<meta name="description" content="${text}">
<link rel="canonical" href="${URL_}/">
<link rel="icon" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="Treat Patrol">
<meta property="og:type" content="website">
<meta property="og:title" content="Treat Patrol">
<meta property="og:description" content="${text}">
<meta property="og:url" content="${URL_}/">
<meta property="og:image" content="${URL_}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
</head>`;
const html = fs.readFileSync(path.join(here, 'index.html'), 'utf8').replace(/<meta name="claude:search"[^>]*>\n/, '').replace('</head>', head);
fs.writeFileSync(path.join(to, 'index.html'), html);
console.log('Built dist/');
