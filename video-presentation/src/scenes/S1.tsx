/* Séquence 1 (0 – 14,25 s) : un matin. Lina a plein de choses à dire ; la bulle reste vide ; on y plonge. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Bulle, Grain, Monde, Picto, Plan, useT, useVertical } from '../elements/Base';
import { Bras, Buste, Pinpin, habit } from '../perso/Corps';
import { PEAUX, Tete } from '../perso/Tete';
import { camera, cle, doux, lent, mix, ressort, v, vie } from '../theme';
import { SousTitres } from '../elements/Legende';
import { Bol, Carafe, Cuisine, Rayons, Table, Verre } from './Decor';

const clin = (t: number, l: number[]) => Math.max(0, ...l.map((x) => 1 - Math.min(1, Math.abs(t - x) / 0.09)));
/* une pensée : pictogramme de l'appli dans une pastille blanche */
const Pensee: React.FC<{ id: string; x: number; y: number; r: number; k: number; flou?: number; o?: number }> = ({ id, x, y, r, k, flou = 0, o = 1 }) => k <= 0.001 ? null :
  <g transform={`translate(${x},${y}) scale(${k})`} opacity={o} style={flou ? { filter: `blur(${flou}px)` } : undefined}><circle r={r} cy={r * 0.09} fill="#24413F" opacity=".16" style={{ filter: 'blur(9px)' }} /><circle r={r} fill="#fff" /><Picto id={id} t={r * 1.18} /></g>;

export const S1: React.FC = () => {
  const t = useT(), V = useVertical(), L = habit('lina'), M = habit('maman');
  /* caméra : large, puis on s'approche ; enfin on plonge dans la bulle */
  const bx = V ? 118 : 292, by = V ? -330 : -236, br = V ? 148 : 138;
  const plonge = v(t, 13.0, 14.35, 0, 1, (x) => x * x * x * (x * (x * 6 - 15) + 10));
  const cam = V ? { x: mix(cle(t, [[0, -60], [6, -20], [8.6, 0], [10.4, 116]], lent), bx, plonge), y: mix(cle(t, [[0, 60], [6, -40], [10, -34]], lent), by, plonge), z: cle(t, [[0, 1.04], [6, 1.28], [8.8, 1.28], [10.5, 1.14], [13, 1.17]], lent) * Math.pow(17, plonge) }
    : { x: mix(cle(t, [[0, -150], [6.2, 10], [9, 20], [10.8, 150], [13, 160]], lent), bx, plonge), y: mix(cle(t, [[0, -40], [6.2, -92], [9, -92], [10.8, -58]], lent), by, plonge), z: cle(t, [[0, 0.94], [6.2, 1.22], [9, 1.22], [10.8, 1.16], [13, 1.21]], lent) * Math.pow(15, plonge) };
  const lum = v(t, 0, 4.5, 0.25, 1, lent), souffle = Math.sin(t * 1.9) * 2.2;
  /* Lina regarde ses pensées, sourit à la blague, puis lève les yeux vers sa mère */
  const rit = v(t, 7.1, 7.6) * (1 - v(t, 9.0, 9.7)), peur = v(t, 5.6, 6.0) * (1 - v(t, 6.8, 7.2)), envie = v(t, 4.2, 4.7) * (1 - v(t, 5.4, 5.8)), veut = v(t, 10.2, 11) , ouvre = v(t, 10.5, 10.9) * (1 - v(t, 11.7, 12.3));
  const tx = cle(t, [[0, -0.55], [1.6, -0.5], [3.2, 0.05], [4.1, 0.05], [4.6, V ? 0.35 : 0.5], [5.5, 0.4], [6, -0.45], [6.9, -0.4], [7.4, 0.05], [9, 0.05], [9.8, 0.62], [13, 0.58]]), ty = cle(t, [[0, -0.25], [3, -0.1], [4.6, -0.35], [6, -0.3], [7.4, -0.5], [9, -0.1], [9.9, -0.32], [13, -0.3]]);
  const expr = { tete: [tx, ty] as [number, number], regard: [tx * 1.1, ty * 1.6 - veut * 0.2] as [number, number], penche: cle(t, [[0, -3], [3.2, 2], [6, 3], [7.4, -4], [9.2, 0], [10, 3]]) + vie(t, 2, 0.5) * 0.8,
    cligne: clin(t, [1.2, 3.4, 5.5, 9.4, 11.95]), sourire: 0.5 + envie * 0.3 - peur * 0.42 + rit * 0.66 - veut * 0.3, bouche: rit * 0.42 + ouvre * 0.16, sourcils: 0.25 + envie * 0.5 + peur * 0.7 + rit * 0.6 + veut * 0.55, rose: 0.45 + rit * 0.55 };
  /* la maman : au plan de travail, puis elle vient s'accouder et attend */
  const vient = v(t, 8.6, 10.3, 0, 1, camera), mx = mix(V ? 690 : 620, V ? 366 : 520, vient), my = mix(-70, V ? -34 : -44, vient), ms = mix(0.98, 1.34, vient);
  const me = { tete: [mix(0.55, -0.72, v(t, 7.6, 8.7, 0, 1, camera)), mix(0.35, 0.12, vient)] as [number, number], regard: [mix(0.4, -1.1, vient), 0.3] as [number, number], penche: mix(3, -7, vient) + vie(t, 4, 0.4) * 0.7, cligne: clin(t, [2.2, 6.4, 9.9, 12.4]), sourire: mix(0.35, 0.62, v(t, 8.2, 9.4)), sourcils: v(t, 10, 10.8) * 0.75 };
  /* pensées : autour de sa tête, celles que la voix nomme viennent devant ; elles se rangent quand la bulle arrive */
  const range = v(t, 9.3, 10.5, 0, 1, camera), P = V
    ? [['eau', 226, -330, 82, 4.25], ['peur', -246, -300, 78, 5.65], ['drole', 6, -470, 88, 6.98], ['lapin', -272, -90, 48, 2.0], ['musique', 290, -120, 46, 2.35], ['dehors', -170, -520, 50, 2.7], ['calin', 210, -560, 46, 3.05]]
    : [['eau', 322, -262, 82, 4.25], ['peur', -330, -246, 80, 5.65], ['drole', 14, -384, 88, 6.98], ['lapin', -520, -50, 50, 2.0], ['musique', 500, -40, 48, 2.35], ['dehors', -214, -432, 48, 2.7], ['calin', 508, -404, 46, 3.05]];
  const vide = ressort(t, 10.25, 1.5, 0.6), pouls = 1 + Math.sin((t - 10.3) * 3.4) * 0.012;
  return <AbsoluteFill style={{ background: '#DCE8E2' }}>
    <Monde cam={cam}>
      <Cuisine t={t} soleil={lum} flou={mix(4.5, 7, v(t, 0, 6))} />
      {/* maman */}
      <Plan d={0.93} flou={mix(3.6, 0, vient)}><g transform={`translate(${mx},${my}) scale(${ms}) translate(0,${souffle * 0.6})`}>
        <g transform="translate(0,152)"><Bras epaule={[104, 74]} main={[mix(52, 30, vient), mix(262, 230, vient)]} l={[128, 128]} sens={1} ep={58} manche={M.t} ombre={M.o} peau={PEAUX.maman.base} />
          <Buste qui="maman" bas={420} /><Bras epaule={[-104, 74]} main={[mix(-52, -112, vient), mix(262, 230, vient)]} l={[128, 128]} sens={-1} ep={58} manche={M.t} ombre={M.o} peau={PEAUX.maman.base} angle={mix(80, 176, vient)} /></g>
        <Tete qui="maman" e={me} /></g></Plan>
      <Plan d={1}>
        {/* dossier de chaise */}
        <g transform="translate(0,150)"><rect x="-150" y="-50" width="300" height="420" rx="34" fill="#B98552" /><rect x="-122" y="-22" width="244" height="360" rx="22" fill="#A5733F" /></g>
        <g transform={`translate(0,${souffle})`}><g transform="translate(0,140) scale(1.18)"><Buste qui="lina" /></g>
          <g transform="scale(1.3)"><Tete qui="lina" e={expr} /></g></g>
        <Table />
        {/* objets */}
        <g transform={V ? 'translate(-268,338) scale(1.12)' : 'translate(-322,322) scale(1.1)'}><Pinpin oreille={vie(t, 7, 0.4) * 0.3} penche={-5} /></g>
        <g transform="translate(-34,352) scale(1.02)"><Bol /></g><g transform={V ? 'translate(196,356) scale(1.06)' : 'translate(214,350) scale(1.06)'}><Verre /></g>
        <g transform={V ? 'translate(330,344) scale(1.05)' : 'translate(352,334) scale(1.08)'}><Carafe /></g>
        {/* bras de Lina, posés sur la table */}
        <g transform={`translate(0,${souffle * 0.5})`}><Bras epaule={[-96, 216]} main={[-146, 372]} l={[92, 90]} sens={1} ep={52} manche={L.t} ombre={L.o} peau={PEAUX.lina.base} angle={18} /><Bras epaule={[98, 216]} main={[140, 372]} l={[92, 90]} sens={-1} ep={52} manche={L.t} ombre={L.o} peau={PEAUX.lina.base} angle={162} /></g>
        {V && <g transform="translate(-90,640) rotate(-7)"><rect x="-190" y="-120" width="380" height="250" rx="5" fill="#FFFDF8" /><g fill="none" strokeWidth="8" strokeLinecap="round"><circle cx="-96" cy="-44" r="26" stroke="#F0A92B" /><path d="M10,70 V6 L56,-32 L102,6 V70Z" stroke="#D3493F" /><path d="M-160,72 H160" stroke="#4CA05A" /></g><g transform="translate(250,30) rotate(24)"><rect x="-12" y="-90" width="24" height="160" rx="8" fill="#3D7FE0" /><path d="M-12,-90 L0,-122 L12,-90Z" fill="#F5C9A4" /></g></g>}
      </Plan>
      {/* pensées */}
      <Plan d={1.12}>{P.map(([id, x, y, r, t0], i) => { const k = ressort(t, t0 as number, 1.7, 0.6) * (1 - 0.62 * range), grand = i < 3, a = v(t, t0 as number, (t0 as number) + 0.4) * (id === 'musique' ? 1 - v(t, 8.0, 8.6, 0, 1, (z) => z) : 1), X = mix((x as number) + vie(t, i + 20, 0.5) * 12, (V ? 0 : 0) + (x as number) * 0.62, range), Y = mix((y as number) + vie(t, i + 40, 0.55) * 12, (y as number) * 0.7 - 20, range);
        return <Pensee key={id as string} id={id as string} x={X} y={Y} r={r as number} k={k} flou={grand ? range * 2 : 1.6 + range} o={a * (1 - range * (grand ? 1 : 1))} />; })}</Plan>
      {/* la bulle vide */}
      <Plan d={1}><g transform={`rotate(${mix(-10, 0, Math.min(1, vide)) + vie(t, 11, 0.5) * 1.2} ${bx - 80} ${by + 180})`}><Bulle x={bx} y={by} r={br} k={vide * pouls} miroir={false} angle={V ? 20 : 32} ombre={0.22} /></g></Plan>
      <Rayons t={t} k={0.35 + 0.65 * lum} />
    </Monde>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(20,45,45,.28) 100%)', opacity: 1 - plonge }} />
    {V && <SousTitres t={t} liste={[[1.5, 3.75, ['Lina a plein de choses', 'à dire.']], [4.3, 5.4, ['Une envie.']], [5.7, 6.7, ['Une peur.']], [7.0, 9.1, ['Une blague, parfois.']], [9.8, 12.95, ['Mais pour certains enfants,', 'les mots ne viennent', 'pas toujours.']]]} y={1590} />}
    <Grain />
    <AbsoluteFill style={{ background: '#fff', opacity: v(t, 13.75, 14.25, 0, 1, lent) }} />
    <AbsoluteFill style={{ background: '#F3EFDF', opacity: 1 - v(t, 0, 1.3, 0, 1, doux) }} />
  </AbsoluteFill>;
};
