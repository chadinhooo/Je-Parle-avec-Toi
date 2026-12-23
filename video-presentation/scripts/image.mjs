/* Images de contrôle, sans fabriquer toute la vidéo :
     node scripts/image.mjs <composition>:<t1,t2,…>:<sortie.png>[:colonnes[:échelle]] …
   Chaque groupe donne une planche avec les instants demandés (en secondes). */
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), CHROME = process.env.CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.join(R, 'src/index.ts'), publicDir: path.join(R, 'public') });
const b = await openBrowser('chrome', { browserExecutable: CHROME, logLevel: 'error' }), opt = { serveUrl, puppeteerInstance: b, browserExecutable: CHROME, logLevel: 'error' };
const groupes = process.argv.slice(2).map((g) => { const [id, temps, sortie, col = 3, ech = 0.5] = g.split(':'); return { id, l: temps.split(',').map(Number), sortie, col: +col, ech: +ech, tmp: fs.mkdtempSync(path.join(os.tmpdir(), 'img-')) }; }), file = [];
for (const g of groupes) { g.c = await selectComposition({ ...opt, id: g.id }); g.l.forEach((t, k) => file.push([g, t, k])); }
let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < file.length) { const [g, t, k] = file[i++]; await renderStill({ ...opt, composition: g.c, frame: Math.min(g.c.durationInFrames - 1, Math.round(t * g.c.fps)), output: path.join(g.tmp, String(k).padStart(3, '0') + '.jpg'), imageFormat: 'jpeg', jpegQuality: 95, scale: g.ech, overwrite: true }); } }));
await b.close({ silent: true }); fs.rmSync(serveUrl, { recursive: true, force: true });
for (const g of groupes) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(g.tmp, '%03d.jpg'), '-vf', `tile=${Math.min(g.col, g.l.length)}x${Math.ceil(g.l.length / g.col)}:padding=6`, '-frames:v', '1', g.sortie]); fs.rmSync(g.tmp, { recursive: true }); console.log(g.sortie); }
