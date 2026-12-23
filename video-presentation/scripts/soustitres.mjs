/* Sous-titres .srt, tirés de timeline.json : npm run soustitres */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), T = JSON.parse(fs.readFileSync(path.join(R, 'src/timeline.json'), 'utf8'));
const h = (s) => { const m = Math.round(s * 1000); return `${String(Math.floor(m / 3600000)).padStart(2, '0')}:${String(Math.floor(m / 60000) % 60).padStart(2, '0')}:${String(Math.floor(m / 1000) % 60).padStart(2, '0')},${String(m % 1000).padStart(3, '0')}`; };
/* deux lignes au plus, coupées au plus près du milieu */
const coupe = (s) => { if (s.length <= 42) return s; const m = s.split(' '); let best = [1e9, s]; for (let i = 1; i < m.length; i++) { const a = m.slice(0, i).join(' '), b = m.slice(i).join(' '), e = Math.abs(a.length - b.length); if (e < best[0]) best = [e, a + '\n' + b]; } return best[1]; };
const V = [...T.voix].sort((a, b) => a.debut - b.debut).map((v) => ({ d: v.debut, f: v.debut + (v.a - v.de) * v.etire, t: v.qui === 'appli' ? `[L'appli] ${v.texte}` : v.texte }));
/* une phrase double (v20) est coupée en deux sous-titres */
const L = V.flatMap((v) => { const p = v.t.split(/(?<=\.) (?=[A-ZÀÉ])/); if (p.length < 2 || v.t.length < 60) return [v]; const n = p.reduce((a, x) => a + x.length, 0); let d = v.d; return p.map((t) => { const f = d + ((v.f - v.d) * t.length) / n; const o = { d, f, t }; d = f; return o; }); });
L.forEach((x, i) => { const s = L[i + 1]?.d ?? T.duree; x.f = Math.min(Math.max(x.f, x.d + 0.9), s - 0.04); });
fs.mkdirSync(path.join(R, 'out'), { recursive: true }); const o = path.join(R, 'out/je-parle-avec-toi.srt');
fs.writeFileSync(o, L.map((x, i) => `${i + 1}\n${h(x.d)} --> ${h(x.f)}\n${coupe(x.t)}\n`).join('\n')); console.log(o, L.length, 'sous-titres');
