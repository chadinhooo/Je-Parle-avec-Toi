/* Copie dans src/pictos.json les vrais pictogrammes de l'appli utilisés dans le film (sources-ensemble/pictos.js). */
const fs = require('fs'), path = require('path'), P = require('../../sources-ensemble/pictos.js');
const ids = ['eau', 'peur', 'drole', 'doudou', 'dehors', 'calin', 'musique', 'jouer', 'lapin', 'gouter', 'ballon', 'pr_je', 'parler', 'moiaussi', 'pr_tu', 'encore', 'st_want', 'mal', 'content', 'jetaime', 'histoire', 'dodo', 'aide', 'maison', 'ecole', 'velo', 'chat', 'bravo'];
const o = {}; for (const i of ids) { const m = P(i).match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/); if (!m) throw new Error(i); o[i] = m[2]; o._attrs = Object.fromEntries([...m[1].matchAll(/([a-z-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]])); }
fs.writeFileSync(path.join(__dirname, '../src/pictos.json'), JSON.stringify(o)); console.log(ids.length, o._attrs);
