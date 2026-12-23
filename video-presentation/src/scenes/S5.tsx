/* Séquence 5 (79,2 – 90 s) : toutes les paroles du film se rassemblent dans la bulle blanche, vide ; la bulle jaune, la voix, vient devant et sourit : c'est le logo. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Bulle, Grain, Logo, Picto, useT, useVertical } from '../elements/Base';
import { Mots, large, usePolice } from '../elements/Texte';
import { C, POLICE, camera, mix, ressort, v, vie } from '../theme';

const PAROLES: [string, number, number, number][] = [['eau', -0.82, -0.62, 104], ['jouer', 0.78, -0.7, 112], ['encore', 0.9, 0.12, 96], ['mal', -0.92, 0.2, 92], ['content', 0.46, 0.82, 108], ['lapin', -0.5, 0.8, 102], ['calin', -0.3, -0.86, 88], ['musique', 0.27, -0.97, 80]];
const TITRE = [['Je', 85.5], ['Parle', 85.875], ['avec', 86.25], ['Toi', 86.625]] as const;

export const S5: React.FC = () => {
  const t = useT(), V = useVertical(), ok = usePolice(); if (!ok) return null;
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080, ouvre = v(t, 79.2, 80.05, 0, 1, camera), D = Math.hypot(W, H) * 0.62, R = D * ouvre, R2 = D * v(t, 79.235, 80.085, 0, 1, camera), centre = `50% ${V ? 56 : 60}%`;
  const nom = v(t, 84.95, 85.6, 0, 1, camera), naît = ressort(t, 80.93, 1.35, 0.55), jaune = ressort(t, 83.72, 1.5, 0.58), place = v(t, 83.6, 84.25, 0, 1, camera), by = mix(V ? -350 : -190, V ? -410 : -212, nom), sourire = v(t, 84.05, 84.8, 0, 1, camera), saut = Math.sin(Math.min(1, Math.max(0, (t - 84.85) / 0.55)) * Math.PI) * -16;
  const T = V ? 176 : 164, esp = T * 0.25, lignes = V ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]], but: number[][] = [];
  lignes.forEach((l, j) => { const w = l.map((i) => large(TITRE[i][0], T)); let x = -(w.reduce((a, b) => a + b, 0) + esp * (l.length - 1)) / 2; l.forEach((i, n) => { but[i] = [x, V ? -40 + j * T * 1.04 : 52]; x += w[n] + esp; }); });
  const taille = V ? 86 : 82, gt = { position: 'absolute' as const, left: 0, right: 0 };
  return <AbsoluteFill style={{ clipPath: ouvre < 1 ? `circle(${R}px at ${centre})` : undefined }}>
    {/* un anneau jaune ouvre l'image : la voix */}
    {t < 80.3 && <AbsoluteFill style={{ background: C.jaune }} />}
    <AbsoluteFill style={{ clipPath: t < 80.25 ? `circle(${R2}px at ${centre})` : undefined }}>
    <AbsoluteFill style={{ background: `radial-gradient(75% 80% at 50% 36%, #2B303A 0%, ${C.encre} 58%, #101216 100%)` }} />
    <AbsoluteFill style={{ transform: `scale(${1 + 0.035 * v(t, 81, 90, 0, 1, (x) => x)})` }}>
    <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {PAROLES.map(([id, x, y, q], i) => { const a = ressort(t, 79.42 + i * 0.05, 1.7, 0.66), k = v(t, 80.12 + (i % 4) * 0.05, 80.98, 0, 1, (z) => z * z * (2.2 * z - 1.2)), e = a * (1 - 0.72 * Math.max(0, k)); if (t > 81.02) return null;
        const X = mix(x * W * (V ? 0.365 : 0.42) + vie(t, i, 0.8) * 14, 0, k), Y = mix(y * H * 0.4 + vie(t, i + 9, 0.8) * 14, by, k), z = (V ? 0.94 : 1) * e; return <g key={id} transform={`translate(${X},${Y}) scale(${z})`}><Bulle x={0} y={0} h={q * 1.62} ombre={0} /><Picto id={id} t={q * 1.16} /></g>; })}
      {t > 80.9 && <g transform={`translate(0,${by + saut + vie(t, 2, 0.5) * 4})`}><Logo id="fin" s={mix(V ? 10.4 : 8.6, V ? 10 : 7.7, place)} k={naît} jaune={jaune} sourire={sourire} seule={1 - place} ombre={0.35} /></g>}
    </svg>
    {/* signature */}
    {!V ? <div style={{ ...gt, top: H / 2, transform: `translateY(${mix(92, 236, nom)}px) scale(${mix(1, 0.56, nom)})`, transformOrigin: '50% 0' }}>
      <Mots t={t} de={81.3} taille={taille} centre pas={0.13} lignes={[{ m: 'Chaque enfant a quelque chose à dire.', c: '#fff' }]} /><Mots t={t} de={83.7} taille={taille} centre pas={0.16} style={{ marginTop: 14 }} lignes={[{ m: "Aidons-le à s'exprimer.", c: C.jaune }]} /></div>
      : <><div style={{ ...gt, top: H / 2 - 20 }}><Mots t={t} de={81.3} a={85.1} taille={taille} centre pas={0.13} lignes={[{ m: 'Chaque enfant', c: '#fff' }, { m: 'a quelque chose', c: '#fff' }, { m: 'à dire.', c: '#fff' }]} /><Mots t={t} de={83.7} a={85.1} taille={taille} centre pas={0.16} style={{ marginTop: 26 }} lignes={[{ m: 'Aidons-le', c: C.jaune }, { m: "à s'exprimer.", c: C.jaune }]} /></div>
        <div style={{ ...gt, top: H / 2 + 410, textAlign: 'center' }}><Mots t={t} de={87.1} taille={54} centre pas={0.05} inter={1.22} lignes={[{ m: 'Chaque enfant a quelque', c: '#fff' }, { m: 'chose à dire.', c: '#fff' }, { m: "Aidons-le à s'exprimer.", c: C.jaune }]} /></div></>}
    {/* le nom, un mot par note */}
    {TITRE.map(([m, t0], i) => { const k = ressort(t, t0 - 0.04, 1.5, 0.7), o = v(t, t0 - 0.04, t0 + 0.14, 0, 1, (x) => x); return o > 0 && <div key={m} style={{ position: 'absolute', left: W / 2 + but[i][0], top: H / 2 + but[i][1], fontFamily: POLICE, fontWeight: 700, fontSize: T, lineHeight: 1, letterSpacing: '-0.022em', color: '#fff', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - k) * (V ? 60 : 20)}px) scale(${mix(0.92, 1, k)})`, transformOrigin: '50% 100%' }}>{m}</div>; })}
    </AbsoluteFill><Grain o={0.04} /></AbsoluteFill></AbsoluteFill>;
};
