/* Tablette et téléphone en relief, qui affichent les vraies captures de l'appli. */
import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import captures from '../captures.json';
import { doux, v } from '../theme';

export type Nom = 'tablette' | 'telephone';
export const RATIO = { tablette: 768 / 1024, telephone: 780 / 390 };
type Zone = [number, number, number, number];
export const zone = (n: Nom, etat: string, z: string) => (captures as any)[n][etat].zones[z] as Zone;
export const centre = (n: Nom, etat: string, z: string): [number, number] => { const [x, y, w, h] = zone(n, etat, z); return [x + w / 2, y + h / 2]; };

/* Suite d'écrans : [instant, état]. Les vrais changements d'écran sont immédiats ; on garde un fondu de 0,1 s */
export const Ecran: React.FC<{ n: Nom; suite: [number, string][]; t: number; fondu?: number }> = ({ n, suite, t, fondu = 0.1 }) => {
  let i = 0; while (i + 1 < suite.length && t >= suite[i + 1][0]) i++;
  const k = i === 0 ? 1 : v(t, suite[i][0], suite[i][0] + fondu, 0, 1, (x) => x), l = k < 1 ? [suite[i - 1], suite[i]] : [suite[i]];
  return <>{l.map(([, e], j) => <Img key={e} src={staticFile(`captures/${n}/${e}.png`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: j === l.length - 1 && l.length > 1 ? k : 1 }} />)}</>;
};

export const Appareil: React.FC<{ n: Nom; w: number; rx?: number; ry?: number; rz?: number; children: React.ReactNode; dessus?: React.ReactNode; ombre?: number; reflet?: number; persp?: number }> =
  ({ n, w, rx = 0, ry = 0, rz = 0, children, dessus, ombre = 1, reflet = 0, persp = 3600 }) => {
    const tab = n === 'tablette', b = w * (tab ? 0.026 : 0.034), ray = w * (tab ? 0.05 : 0.15), statut = tab ? 0 : w * 0.105, bas = tab ? 0 : w * 0.05, eh = (w - 2 * b) * RATIO[n], h = eh + 2 * b + statut + bas, plat = Math.abs(rx) + Math.abs(ry) < 0.4, ep = w * (tab ? 0.016 : 0.045);
    const N = 14;
    return <div style={{ position: 'relative', width: w, height: h, perspective: persp }}>
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>
        <div style={{ position: 'absolute', left: '4%', right: '4%', top: '7%', bottom: '-3%', borderRadius: ray, background: '#1b2a3a', opacity: 0.3 * ombre, filter: `blur(${w * 0.045}px)`, transform: `translateZ(${-w * 0.06}px) translate(${-ry * w * 0.0022}px, ${w * 0.03}px)` }} />
        {!plat && Array.from({ length: N }, (_, i) => <div key={i} style={{ position: 'absolute', inset: 0, borderRadius: ray, transform: `translateZ(${(-ep * (i + 1)) / N}px)`, background: i < 1 || i > N - 3 ? '#DDE0E6' : '#A7ABB5' }} />)}
        <div style={{ position: 'absolute', inset: 0, borderRadius: ray, background: '#0B0C0F', boxShadow: `inset 0 0 0 ${w * 0.0028}px #C3C6CD, inset 0 0 0 ${w * 0.0044}px #3A3B40`, padding: b }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: ray - b * 0.8, overflow: 'hidden', background: '#ECEDF1' }}>
            {!tab && <div style={{ height: statut, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${w * 0.018}px ${w * 0.075}px 0`, fontFamily: 'Atkinson', fontWeight: 700, fontSize: w * 0.042, color: '#16181D' }}><span>8:10</span><i style={{ position: 'absolute', left: '50%', top: w * 0.034, width: w * 0.036, height: w * 0.036, marginLeft: -w * 0.018, borderRadius: '50%', background: '#050506' }} />
              <svg viewBox="0 0 58 14" height={w * 0.034} fill="#16181D"><rect x="0" y="9" width="3" height="5" rx="1" /><rect x="4.6" y="6" width="3" height="8" rx="1" /><rect x="9.2" y="3" width="3" height="11" rx="1" /><rect x="13.8" y="0" width="3" height="14" rx="1" /><rect x="26.7" y="1.2" width="26" height="11.6" rx="3.6" fill="none" stroke="#16181D" strokeWidth="1.4" opacity=".55" /><rect x="28.9" y="3.4" width="19" height="7.2" rx="1.8" /></svg></div>}
            <div style={{ position: 'relative', height: eh, overflow: 'hidden' }}>{children}</div>
            {!tab && <div style={{ height: bas + 2, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><b style={{ width: '32%', height: w * 0.011, borderRadius: 9, background: '#16181D' }} /></div>}
            {reflet !== 0 && <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(112deg, transparent ${reflet * 100 - 22}%, rgba(255,255,255,.34) ${reflet * 100 - 6}%, rgba(255,255,255,.12) ${reflet * 100 + 3}%, transparent ${reflet * 100 + 12}%)` }} />}
          </div>
          {dessus && <div style={{ position: 'absolute', left: b, top: b + statut, width: w - 2 * b, height: eh }}>{dessus}</div>}
        </div>
      </div>
    </div>;
  };
/* taille du téléphone ou de la tablette une fois dessinés */
export const hauteur = (n: Nom, w: number) => { const tab = n === 'tablette', b = w * (tab ? 0.026 : 0.034); return (w - 2 * b) * RATIO[n] + 2 * b + (tab ? 0 : w * 0.155); };

/* Doigt : anneau clair qui se pose. suite : [instant d'appui, x, y] en fraction d'écran ; se déplace de l'un à l'autre */
export const Doigt: React.FC<{ t: number; suite: [number, number, number][]; r?: number; apparait?: number; part?: number }> = ({ t, suite, r = 34, apparait, part }) => {
  const a = apparait ?? suite[0][0] - 0.55, z = part ?? suite[suite.length - 1][0] + 0.5; if (t < a || t > z + 0.3) return null;
  let i = 0; while (i + 1 < suite.length && t > suite[i][0] + 0.18) i++;
  const [ti, xi, yi] = suite[i], [tp, xp, yp] = i ? suite[i - 1] : [a - 0.18, xi + 0.05, yi + 0.12], k = v(t, Math.max(tp + 0.18, ti - 0.85), ti - 0.06, 0, 1, (x) => 1 - Math.pow(1 - x, 3)), x = xp + (xi - xp) * k, y = yp + (yi - yp) * k - Math.sin(k * Math.PI) * 0.018;
  const appui = Math.max(...suite.map(([s]) => (t < s ? v(t, s - 0.12, s, 0, 1) : 1 - v(t, s + 0.06, s + 0.3)))), onde = suite.map(([s]) => (t > s && t < s + 0.6 ? (t - s) / 0.6 : -1)), o = v(t, a, a + 0.2) * (1 - v(t, z, z + 0.3));
  return <div style={{ position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, opacity: o }}>
    {onde.map((k2, j) => k2 < 0 ? null : <div key={j} style={{ position: 'absolute', left: -r * (1 + 1.3 * doux(k2)), top: -r * (1 + 1.3 * doux(k2)), width: 2 * r * (1 + 1.3 * doux(k2)), height: 2 * r * (1 + 1.3 * doux(k2)), borderRadius: '50%', border: `${r * 0.1}px solid rgba(22,24,29,.55)`, opacity: 1 - k2 }} />)}
    <div style={{ position: 'absolute', left: -r, top: -r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `rgba(22,24,29,${0.22 + 0.2 * appui})`, border: `${r * 0.09}px solid rgba(255,255,255,.95)`, boxShadow: `0 ${r * 0.2}px ${r * 0.6}px rgba(10,20,40,${0.34 - 0.16 * appui})`, transform: `scale(${1.08 - 0.26 * appui})` }} />
  </div>;
};
export { interpolate };
