/* Refait toutes les images du logo à partir du dessin de l'appli (LOGO, sources-ensemble/ui.js) : node app-mobile/logo.mjs
   Icône iPhone, écrans de démarrage Android et iPhone, icônes de la page d'accueil du dépôt. Il faut Playwright (Chromium). */
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
let P; try { P = createRequire(import.meta.url)('playwright'); } catch { P = createRequire(execFileSync('npm', ['root', '-g']).toString().trim() + '/')('playwright'); }
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), NOIR = '#16181D', CLAIR = '#F4F5F7';
/* même place que dans ensemble/icon-512.png ; bulle blanche au lieu de noire, comme sur l'icône */
const src = fs.readFileSync(path.join(R, 'sources-ensemble/ui.js'), 'utf8').match(/const LOGO = '<svg[^>]*>(.*?)<\/svg>'/)[1].replace(`fill="${NOIR}"`, 'fill="#FFFFFF"');
export const icone = (t, coins = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 512 512"><rect width="512" height="512" rx="${coins}" fill="${NOIR}"/><g transform="translate(66,70) scale(5.9375)">${src}</g></svg>`;
const b = await P.chromium.launch();
const image = async (f, l, h, html, fond) => { const p = await b.newPage({ viewport: { width: l, height: h }, deviceScaleFactor: 1 }); await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${fond}">${html}`); await p.screenshot({ path: f, omitBackground: fond === 'transparent' }); await p.close(); console.log(path.relative(R, f), l, h); };
const demarrage = (f, l, h, t) => image(f, l, h, icone(t, 114), CLAIR);
const X = path.join(R, 'app-mobile/ios/App/App/Assets.xcassets'), A = path.join(R, 'app-mobile/android/app/src/main/res');
await image(path.join(X, 'AppIcon.appiconset/AppIcon-512@2x.png'), 1024, 1024, icone(1024), NOIR);
for (const n of ['', '-1', '-2']) await demarrage(path.join(X, `Splash.imageset/splash-2732x2732${n}.png`), 2732, 2732, 440);
for (const d of fs.readdirSync(A).filter((x) => fs.existsSync(path.join(A, x, 'splash.png')))) { const f = path.join(A, d, 'splash.png'), o = fs.readFileSync(f), l = o.readUInt32BE(16), h = o.readUInt32BE(20); await demarrage(f, l, h, Math.round(Math.min(l, h) * 0.28)); }
for (const n of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) fs.copyFileSync(path.join(R, 'ensemble', n), path.join(R, n));
await b.close();
