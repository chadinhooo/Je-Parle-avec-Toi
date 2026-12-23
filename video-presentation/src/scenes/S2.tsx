/* Séquence 2 (14,25 – 27 s) : dans la bulle, quatre images deviennent le nom de l'appli ; puis la vraie appli apparaît. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Picto, useT, useVertical, Grain } from '../elements/Base';
import { Appareil, Ecran, hauteur } from '../elements/Appareil';
import { large, Mots, usePolice } from '../elements/Texte';
import { SousTitres } from '../elements/Legende';
import { C, POLICE, camera, mix, ressort, v } from '../theme';

const CASES = [['Je', 'pr_je', 'y', 15.0], ['Parle', 'parler', 'g', 15.75], ['avec', 'moiaussi', 'b', 16.5], ['Toi', 'pr_tu', 'y', 17.25]] as const;

export const FondClair: React.FC<{ teinte?: string; o?: number }> = ({ teinte = '#FFE9A8', o = 0.5 }) => <AbsoluteFill style={{ background: 'linear-gradient(180deg,#FCFCFD 0%,#F2F3F6 55%,#E6E9EE 100%)' }}><AbsoluteFill style={{ background: `radial-gradient(60% 60% at 72% 34%, ${teinte}, transparent 70%)`, opacity: o }} /></AbsoluteFill>;

export const S2: React.FC = () => {
  const t = useT(), V = useVertical(), ok = usePolice(); if (!ok) return null;
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080, c = V ? 410 : 330, e = V ? 40 : 36;
  const places = V ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (c + e) / 2, b * (c + e) / 2 - 40]) : [0, 1, 2, 3].map((i) => [(i - 1.5) * (c + e), 0]);
  /* mots du titre : une ligne en 16:9, deux en vertical */
  const T = V ? 168 : 176, esp = T * 0.25, lignes = V ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]], but: number[][] = [];
  lignes.forEach((l, j) => { const larg = l.map((i) => large(CASES[i][0], T)), tot = larg.reduce((a, b) => a + b, 0) + esp * (l.length - 1); let x = -tot / 2; l.forEach((i, n) => { but[i] = [x + larg[n] / 2, V ? (j - 0.5) * T * 1.06 - 40 : 0]; x += larg[n] + esp; }); });
  const k = v(t, 17.95, 18.75, 0, 1, camera), sort = v(t, 20.25, 21.15, 0, 1, camera), n = V ? 'telephone' : 'tablette' as const;
  /* le titre se range, l'appareil se lève */
  const w = V ? 640 : 1000, leve = v(t, 20.3, 22.3, 0, 1), pose = v(t, 25.7, 27, 0, 1, camera), o = Math.sin((t - 22) * 0.8);
  const petit = V ? 0.5 : 0.47, tx = V ? 0 : -W * 0.5 + 120 + (large('Je Parle avec Toi', T) * petit) / 2, ty = V ? -H / 2 + 260 : -190;
  const fin = v(t, 25.5, 26.1);
  return <AbsoluteFill><FondClair teinte="#FFE7A0" o={0.5 * v(t, 14.5, 17)} />
    <AbsoluteFill style={{ background: '#fff', opacity: 1 - v(t, 14.25, 15.2) }} />
    {/* appareil */}
    {t > 20.2 && <div style={{ position: 'absolute', left: mix(V ? W / 2 - w / 2 : W * 0.5 - 92, W / 2 - (V ? 700 : 1240) / 2, pose), top: mix(V ? 560 : (H - hauteur(n, w)) / 2 + 6, (H - hauteur(n, V ? 700 : 1240)) / 2 + (V ? 40 : 0), pose), transform: `translateY(${(1 - leve) * H * 0.95 + o * 7 * (1 - pose)}px)` }}>
      <Appareil n={n} w={mix(w, V ? 700 : 1240, pose)} rx={mix(mix(44, 9, leve), 0, pose)} ry={mix(mix(V ? -34 : -40, V ? -14 : -21, leve) + o * 1.6, 0, pose)} rz={mix(mix(V ? 10 : 12, V ? 2 : 3.2, leve), 0, pose)} reflet={v(t, 21.4, 24.6, -0.2, 1.5, (x) => x)}><Ecran n={n} t={t} suite={[[0, 'accueil']]} /></Appareil></div>}
    {/* cases, puis mots */}
    <AbsoluteFill style={{ transform: `translate(${tx * sort}px, ${ty * sort}px) scale(${mix(1 + 0.025 * v(t, 18.6, 21.2, 0, 1, (x) => x), petit, sort)})`, opacity: 1 - fin }}>
      {/* quatre places vides, qui attendent leur mot */}
      {t < 17.6 && places.map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: W / 2 + x - c / 2, top: H / 2 + y - c / 2, width: c, height: c, borderRadius: c * 0.17, background: '#fff', boxShadow: 'inset 0 0 0 4px rgba(35,45,70,.09)', opacity: v(t, 14.2 + i * 0.08, 14.6 + i * 0.08) * (1 - v(t, CASES[i][3] + 0.05, CASES[i][3] + 0.3)), transform: `scale(${mix(0.94, 1, v(t, 14.2 + i * 0.08, 14.75 + i * 0.08))})` }} />)}
      {CASES.map(([m, p, col, t0], i) => { const a = ressort(t, t0 - 0.1, 1.5, 0.62), b = v(t, t0 - 0.1, t0 + 0.12, 0, 1, (x) => x), x = mix(places[i][0], but[i][0], k), y = mix(places[i][1], but[i][1], k), f = mix(V ? 74 : 62, T, k), ly = mix(c * 0.31, 0, k);
        return <div key={m} style={{ position: 'absolute', left: W / 2 + x, top: H / 2 + y, opacity: b }}>
          <div style={{ position: 'absolute', left: -c / 2, top: -c / 2, width: c, height: c, borderRadius: c * 0.17, background: C[col][0], boxShadow: '0 26px 50px rgba(35,45,70,.13), 0 3px 8px rgba(35,45,70,.07)', opacity: 1 - v(k, 0.05, 0.6, 0, 1, (z) => z), transform: `translateY(${(1 - a) * 190}px) rotate(${(1 - a) * (i % 2 ? 9 : -9)}deg) scale(${mix(0.7, 1, a) * mix(1, 0.72, k)})`, display: 'grid', placeItems: 'center' }}>
            <svg width={c * 0.62} height={c * 0.62} viewBox="-32 -32 64 64" style={{ marginBottom: c * 0.2, overflow: 'visible' }}><Picto id={p} t={64} /></svg></div>
          <div style={{ position: 'absolute', transform: `translate(-50%,-50%) translate(0, ${ly + (1 - a) * 190}px) scale(${mix(0.7, 1, a)})`, fontFamily: POLICE, fontWeight: 700, fontSize: f, letterSpacing: '-0.022em', color: C.encre, whiteSpace: 'nowrap', lineHeight: 1 }}>{m}</div></div>; })}
    </AbsoluteFill>
    {/* ce que fait l'appli */}
    {!V && <div style={{ position: 'absolute', left: 124, top: 430, width: 760 }}>
      <Mots t={t} de={21.5} a={25.5} taille={64} lignes={[{ m: 'Des images' }, { m: 'deviennent des phrases,' }]} pas={0.13} /><Mots t={t} de={24.35} a={25.5} taille={64} lignes={[{ m: 'dites à voix haute.', c: C.gris }]} pas={0.12} /></div>}
    {V && <div style={{ position: 'absolute', left: 30, right: 30, top: 392 }}><Mots t={t} de={21.5} a={25.5} taille={58} centre lignes={[{ m: 'Des images deviennent des phrases,' }]} pas={0.13} /><Mots t={t} de={24.35} a={25.5} taille={58} centre lignes={[{ m: 'dites à voix haute.', c: C.gris }]} pas={0.12} /></div>}
    {V && <SousTitres t={t} liste={[[14.9, 18.0, ['Alors, on a imaginé', 'une autre façon de les dire.']]]} />}
    <Grain o={0.035} />
  </AbsoluteFill>;
};
