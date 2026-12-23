/* Séquence 4 (61,5 – 79,5 s) : à la maison, à l'école, avant de dormir. L'appli aide, les gens se répondent. */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Grain, Monde, Plan, useT, useVertical } from '../elements/Base';
import { Legende } from '../elements/Legende';
import { Mots } from '../elements/Texte';
import { Bras, BrasPlie, Buste, Pinpin, habit } from '../perso/Corps';
import { Expr, PEAUX, Tete } from '../perso/Tete';
import { C, camera, cle, doux, lent, mix, v, vie } from '../theme';
import { Bol, Carafe, Cuisine, Rayons, Table, Verre } from './Decor';
import { Chambre, Classe, Couette, Cube, Dos, Halo, Lit, Livre, Parole, TableRonde } from './Decor2';

const clin = (t: number, l: number[]) => Math.max(0, ...l.map((x) => 1 - Math.min(1, Math.abs(t - x) / 0.09)));
type P2 = [number, number];
/* un enfant assis, tablette devant lui. Repère : son visage */
const Enfant: React.FC<{ qui: 'lina' | 'noe'; e: Expr; t: number; avant?: React.ReactNode; arriere?: React.ReactNode }> = ({ qui, e, t, avant, arriere }) => { const s = Math.sin(t * 1.9 + (qui === 'noe' ? 2 : 0)) * 2; return <g transform={`translate(0,${s})`}>{arriere}<g transform="translate(0,140) scale(1.18)"><Buste qui={qui} /></g>{avant}<g transform="scale(1.3)"><Tete qui={qui} e={e} /></g></g>; };
const bras = (qui: 'lina' | 'noe' | 'maman' | 'papa') => ({ manche: habit(qui).t, ombre: habit(qui).o, peau: PEAUX[qui].base });
/* geste d'appui : la main avance puis revient */
const geste = (t: number, a: number) => (t < a ? v(t, a - 0.35, a, 0, 1, camera) : 1 - v(t, a + 0.12, a + 0.6));
const lueur = (t: number, a: number) => (t < a ? 0 : Math.exp(-(t - a) * 1.6) * v(t, a, a + 0.08, 0, 1, (x) => x));
/* bout des doigts qui tiennent un bord vertical (sens 1 : la main vient de droite) */
const Doigts: React.FC<{ x: number; y: number; sens: 1 | -1; peau: string; ombre: string; s?: number }> = ({ x, y, sens, peau, ombre, s = 1 }) => <g transform={`translate(${x},${y}) scale(${sens * s},${s})`}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${[-2, 0, 0, -3][i]},${i * 15})`}><rect x={-22 + (i === 3 ? 5 : i === 0 ? 2 : 0)} y="-7" width="44" height="15.5" rx="7.7" fill={ombre} /><rect x={-22 + (i === 3 ? 5 : i === 0 ? 2 : 0)} y="-7.5" width="44" height="13.5" rx="6.7" fill={peau} /></g>)}</g>;
const bords = <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(20,45,45,.24) 100%)' }} />;

/* a. À la maison */
export const S4a: React.FC = () => {
  const t = useT(), V = useVertical(), L = bras('lina'), M = bras('maman'), p = geste(t, 63.0);
  const lx = V ? -190 : 0, mx = V ? 338 : 648, cam = { x: cle(t, [[61.5, V ? 0 : 250], [66, V ? 12 : 300]], lent), y: cle(t, [[61.5, V ? -20 : -34], [66, V ? -30 : -50]], lent), z: cle(t, [[61.5, V ? 1.02 : 1.06], [66, V ? 1.1 : 1.15]], lent) };
  const heureuse = v(t, 64.3, 65.0), voit = v(t, 63.7, 64.2, 0, 1, camera), verse = v(t, 64.35, 64.75, 0, 1, camera) * (1 - v(t, 65.55, 65.95, 0, 1, camera)), eau = v(t, 64.62, 65.55, 0, 0.8, (x) => x);
  const e: Expr = { tete: [mix(0.02, 0.5, voit), mix(0.62, -0.05, voit)], regard: [mix(0, 0.6, voit), mix(1.5, 0.1, voit)], penche: vie(t, 2, 0.6) + voit * 3, cligne: clin(t, [62.3, 63.62, 65.7]), sourire: 0.58 + heureuse * 0.36, bouche: heureuse * 0.24, sourcils: 0.3 + 0.5 * v(t, 63.2, 63.6), rose: 0.5 + heureuse * 0.4 };
  const m: Expr = { tete: [mix(-0.55, -0.42, verse), mix(0.2, 0.5, verse)], regard: [mix(-1, -0.7, verse), mix(0.3, 1.2, verse)], penche: -5 + vie(t, 4, 0.5), cligne: clin(t, [61.95, 64.2]), sourire: 0.56 + 0.32 * v(t, 63.4, 63.9) - 0.2 * verse, bouche: 0.13 * v(t, 63.5, 63.8) * (1 - v(t, 64.2, 64.6)), sourcils: 0.2 + 0.6 * v(t, 63.3, 63.6) };
  /* la carafe : elle va la prendre sur la table, la lève, puis la penche au-dessus du verre */
  const vx = V ? 32 : 262, vy = 372, va = v(t, 63.55, 63.95, 0, 1, camera), prend = v(t, 63.95, 64.36, 0, 1, camera), cx = mix(mix(vx + 124, vx + 112, prend), vx + 165, verse), cy = mix(368, vy - 128, prend), ca = -62 * verse, ra = (ca * Math.PI) / 180;
  const anse: P2 = [cx + (Math.cos(ra) * 74 + Math.sin(ra) * 88), cy + (Math.sin(ra) * 74 - Math.cos(ra) * 88)], md: P2 = [mix(mx - 52, anse[0], va), mix(386, anse[1], va) - Math.sin(va * Math.PI) * 24], cd: P2 = [mix(mx - 178, V ? mx - 196 : mx - 206, prend), mix(346, 322, prend)];
  return <AbsoluteFill style={{ background: '#DCE8E2' }}><Monde cam={cam}><Cuisine t={t} flou={6} />
    <Plan d={0.97}><g transform={`translate(${mx},-40) scale(1.32) translate(0,${Math.sin(t * 1.7) * 1.4})`}><g transform="translate(0,152)"><Buste qui="maman" bas={420} /></g><Tete qui="maman" e={m} id="ma2" /></g></Plan>
    <Plan d={1}><g transform={`translate(${lx},150)`}><rect x="-150" y="-50" width="300" height="420" rx="34" fill="#B98552" /><rect x="-122" y="-22" width="244" height="360" rx="22" fill="#A5733F" /></g>
      <g transform={`translate(${lx},0)`}><Enfant qui="lina" e={e} t={t} /></g><Table />
      <g transform={`translate(${lx},0)`}><Bras epaule={[-98, 214]} main={[mix(-86, -44, p), mix(300, 268, p)]} l={[92, 90]} sens={1} ep={52} {...L} angle={-40} /><Bras epaule={[98, 214]} main={[166, 276]} l={[74, 66]} sens={-1} ep={52} {...L} angle={200} /><g transform={`translate(4,${362 + p * 2})`}><Dos w={312} angle={-1.5 + p * 0.6} lueur={lueur(t, 63.0)} /></g><Doigts x={150} y={254 + p * 2} sens={1} peau={PEAUX.lina.base} ombre={PEAUX.lina.ombre} s={0.9} /></g>
      <g transform={`translate(${V ? -398 : -330},${V ? 474 : 334}) scale(${V ? 0.96 : 1.02})`}><Pinpin oreille={vie(t, 7, 0.5) * 0.4} penche={-5} /></g>
      {!V && <g transform="translate(1000,352) scale(.9)"><Bol /></g>}
      {/* l'eau coule */}
      <g transform={`translate(${vx},${vy}) scale(1.1)`}><Verre eau={eau} t={t} /></g>
      {t > 64.55 && t < 65.75 && <path d={`M${vx + 12},${vy - 172} Q${vx + 1},${vy - 160} ${vx},${mix(vy - 150, vy - 16 - eau * 100, v(t, 64.55, 64.7, 0, 1, (x) => x))}`} stroke="#9AD3EE" strokeWidth={11 * (1 - v(t, 65.5, 65.72))} strokeLinecap="round" fill="none" opacity=".92" />}
      <g transform={`translate(${cx},${cy}) rotate(${ca}) scale(.94)`}><Carafe n={0.7 - eau * 0.22} ombre={1 - v(prend, 0, 0.25)} /></g>
      <BrasPlie epaule={[mx + 128, 236]} coude={[mx + 178, 348]} main={[mx + 40, 392]} {...M} angle={186} pouce={-1} />
      <BrasPlie epaule={[mx - 128, 236]} coude={cd} main={md} {...M} angle={mix(-6, mix(-128, -118 + ca * 0.4, prend), va)} />
      {/* la bulle n'est plus vide */}
      <Parole t={t} t0={63.12} x={V ? 30 : 292} y={V ? -424 : -232} r={V ? 190 : 172} id="eau" l={['Je veux', "de l'eau."]} angle={V ? 32 : 44} />
    </Plan><Rayons t={t} k={0.9} /></Monde>{bords}<AbsoluteFill style={{ background: '#F2F4F5', opacity: 1 - v(t, 61.5, 61.95, 0, 1, (x) => x) }} />
    <Legende t={t} de={61.85} a={65.8} l={['À la maison.']} x={V ? 540 : 110} y={V ? 1560 : 116} taille={V ? 62 : 58} centre={V} /><Grain /></AbsoluteFill>;
};

/* b. À l'école */
export const S4b: React.FC = () => {
  const t = useT(), V = useVertical(), L = bras('lina'), N = bras('noe'), p = geste(t, 67.5), lx = V ? -206 : -236, nx = V ? 232 : 290;
  const cam = { x: cle(t, [[66, V ? 6 : -40], [70.5, V ? 10 : 24]], lent), y: cle(t, [[66, V ? -30 : -52], [70.5, V ? -34 : -62]], lent), z: cle(t, [[66, V ? 1.02 : 1.02], [70.5, V ? 1.09 : 1.12]], lent) };
  const voit = v(t, 67.95, 68.4, 0, 1, camera), joie = v(t, 68.5, 69.0), pose = v(t, 68.75, 69.3, 0, 1, camera);
  const e: Expr = { tete: [mix(0.05, 0.6, voit), mix(0.62, -0.02, voit)], regard: [mix(0, 0.9, voit), mix(1.5, 0.1, voit)], penche: vie(t, 2, 0.6) + voit * 4, cligne: clin(t, [66.7, 68.0, 69.9]), sourire: 0.58 + 0.4 * joie, bouche: 0.36 * joie, sourcils: 0.3 + 0.5 * voit, rose: 0.5 + joie * 0.5 };
  const n: Expr = { tete: [mix(0.02, -0.62, v(t, 67.75, 68.15, 0, 1, camera)), mix(0.6, 0, v(t, 67.75, 68.15, 0, 1, camera)) + 0.34 * pose * (1 - v(t, 69.4, 69.9))], regard: [mix(0, -1, v(t, 67.7, 68.0)), mix(1.4, 0.1, v(t, 67.7, 68.0))], penche: -vie(t, 5, 0.6) - 4 * voit, cligne: clin(t, [67.2, 68.9]), sourire: 0.56 + 0.42 * v(t, 68.3, 68.8), bouche: 0.4 * v(t, 68.35, 68.7) * (1 - 0.4 * v(t, 69.6, 70)), sourcils: 0.2 + 0.7 * v(t, 67.9, 68.2), rose: 0.5 };
  const tour = V ? 0 : 26, tx = mix(nx - (V ? 142 : 156), tour, pose), ty = mix(372, 236, pose) - Math.sin(pose * Math.PI) * 44;
  return <AbsoluteFill style={{ background: '#F8E9CC' }}><Monde cam={cam}><Classe t={t} flou={6} />
    <Plan d={1}>{[lx, nx].map((x) => <g key={x} transform={`translate(${x},150)`}><rect x="-138" y="-30" width="276" height="420" rx="40" fill="#7FB9D8" /><rect x="-106" y="0" width="212" height="360" rx="26" fill="#6AA6C7" /></g>)}
      <g transform={`translate(${nx},6)`}><Enfant qui="noe" e={n} t={t} /></g><g transform={`translate(${lx},0)`}><Enfant qui="lina" e={e} t={t} /></g><TableRonde />
      <g transform={`translate(${lx},0)`}><Bras epaule={[-98, 214]} main={[mix(-86, -44, p), mix(300, 268, p)]} l={[92, 90]} sens={1} ep={52} {...L} angle={-40} /><Bras epaule={[98, 214]} main={[150, 280]} l={[70, 64]} sens={-1} ep={52} {...L} angle={200} /><g transform={`translate(-6,${364 + p * 2})`}><Dos w={292} angle={1.2 - p * 0.6} lueur={lueur(t, 67.5)} /></g><Doigts x={133} y={258 + p * 2} sens={1} peau={PEAUX.lina.base} ombre={PEAUX.lina.ombre} s={0.9} /></g>
      {/* cubes */}
      <ellipse cx={tour + 8} cy="372" rx={V ? 52 : 92} ry="11" fill="#7A6A4A" opacity=".18" />{V ? <Cube x={tour} y={368} c={0} a={1} /> : <><Cube x={tour - 36} y={368} c={0} /><Cube x={tour + 34} y={368} c={1} /></>}<Cube x={tour} y={302} c={3} a={-2} /><Cube x={nx + 168} y={392} c={5} a={7} />
      <BrasPlie epaule={[nx + 94, 226]} coude={[nx + 136, 318]} main={[nx + 118, 376]} ep={52} {...N} angle={62} />
      <Cube x={tx} y={ty} c={2} a={mix(-8, 3, pose)} /><BrasPlie epaule={[nx - 92, 226]} coude={[nx - mix(92, 136, pose), mix(322, 296, pose)]} main={[tx + 42, ty - 28]} ep={52} {...N} angle={mix(186, 196, pose)} />
      <Parole t={t} t0={67.62} x={V ? 10 : 22} y={V ? -424 : -318} r={V ? 190 : 162} id="jouer" l={['Je veux', 'jouer.']} angle={V ? 26 : 30} />
    </Plan></Monde>{bords}
    <Legende t={t} de={66.3} a={70.3} l={["À l'école."]} x={V ? 540 : 110} y={V ? 1560 : 116} taille={V ? 62 : 58} centre={V} /><Grain /></AbsoluteFill>;
};

/* c. Avant de dormir */
export const S4c: React.FC = () => {
  const t = useT(), V = useVertical(), L = bras('lina'), F = bras('papa'), p = geste(t, 73.15), lx = V ? -150 : 0, px = V ? 258 : 420;
  const recul = v(t, 74.3, 76.4, 0, 1, camera), cam = V ? { x: mix(40, 36, recul), y: mix(-40, -130, recul), z: mix(cle(t, [[70.5, 1.08], [74.3, 1.17]], lent), cle(t, [[76, 1.0], [79.5, 1.04]], lent), recul) } : { x: mix(200, -238, recul), y: mix(-10, -56, recul), z: mix(cle(t, [[70.5, 1.12], [74.3, 1.24]], lent), cle(t, [[76, 1.0], [79.5, 1.045]], lent), recul) };
  const ferme = v(t, 71.55, 71.95, 0, 1, camera) * (1 - v(t, 74.25, 74.7, 0, 1, camera)), rit = v(t, 73.55, 73.95), lit = v(t, 74.6, 75.2, 0, 1, camera), rl = v(t, 73.6, 74.0) * (1 - 0.35 * v(t, 75.2, 76)), souffle = Math.sin(t * 1.5) * 2.4;
  const rep = v(t, 71.8, 72.4, 0, 1, camera) * (1 - lit), tap = v(t, 72.5, 73.0, 0, 1, camera) * (1 - v(t, 73.4, 73.9, 0, 1, camera));
  const e: Expr = { tete: [mix(mix(0.55, 0.42, rep), 0.02, tap) + 0.0, mix(0.42, 0.66, tap) - rl * 0.2 * (1 - lit)], regard: [mix(0.8, 0, tap), mix(1.1, 1.5, tap) - rl * (1 - lit)], penche: 5 + vie(t, 2, 0.4) + lit * 3, cligne: clin(t, [71.3, 72.45, 73.3, 76.6, 78.7]), sourire: 0.58 + 0.36 * rl, bouche: 0.22 * rl * (1 - lit) + 0.05 * lit, sourcils: 0.25 + 0.4 * rl, rose: 0.6 };
  const parle = (1 - rep) * (t < 71.6 || t > 75.4 ? 0.1 + 0.1 * Math.abs(Math.sin(t * 7.1)) * (0.5 + 0.5 * Math.sin(t * 2.3)) : 0);
  const f: Expr = { tete: [mix(-0.3, -0.62, Math.max(rep, rit * (1 - lit))), mix(0.55, 0.12, Math.max(rep, rit * (1 - lit)))], regard: [mix(-0.4, -1, Math.max(rep, rit * (1 - lit))), mix(1.3, 0.3, Math.max(rep, rit * (1 - lit)))], penche: -4 + vie(t, 4, 0.4) - 3 * rit * (1 - lit), cligne: clin(t, [71.0, 72.7, 75.9, 77.8]), sourire: 0.6 + 0.36 * rit * (1 - 0.6 * lit), bouche: parle + 0.3 * rit * (1 - v(t, 74.5, 74.9)), sourcils: 0.15 + 0.6 * v(t, 73.35, 73.6) * (1 - lit) };
  const bx = V ? 96 : 226, by = 392, mg = bx - mix(142, -4, ferme);
  return <AbsoluteFill style={{ background: '#243B61' }}><Monde cam={cam}><Chambre t={t} flou={5} fenetre={V ? 1 - 0.82 * recul : 1} /><Halo t={t} />
    <Plan d={1}><g transform={`translate(${lx},0)`}><Lit /></g>
      <g transform={`translate(${px},-52) scale(1.36) translate(0,${souffle * 0.4})`}><g transform="translate(0,152)"><Buste qui="papa" bas={460} /></g><Tete qui="papa" e={f} /></g>
      <g transform={`translate(${lx},14) rotate(-3)`}><Enfant qui="lina" e={e} t={t * 0.7} /></g>
      <g transform={`translate(${lx - 226},330) rotate(-9)`}><Pinpin oreille={-0.6} penche={6} /></g>
      <Couette souffle={souffle} />
      {/* tablette sur la couette */}
      <g transform={`translate(${lx},0)`}><Bras epaule={[-100, 230]} main={[mix(-128, -62, Math.max(tap * 0.4, p)), mix(372, 322, Math.max(tap * 0.5, p))]} l={[92, 90]} sens={1} ep={52} {...L} angle={-30} /><g transform={`translate(-66,${412 + souffle * 0.5})`}><Dos w={238} angle={-4 + p * 0.8} lueur={lueur(t, 73.15)} /></g></g>
      {/* le livre */}
      <Bras epaule={[px - 176, 246]} main={[mg, by - 66]} l={[112, 112]} sens={-1} ep={80} {...F} angle={mix(180, 150, ferme)} />
      <g transform={`translate(${bx},${by + souffle * 0.4}) rotate(${-3 + vie(t, 6, 0.5)}) scale(1.06)`}><Livre o={1 - ferme} /></g>
      <Doigts x={mg} y={by - 88} sens={-1} peau={PEAUX.papa.base} ombre={PEAUX.papa.ombre} s={1.25} />
      <Bras epaule={[px + 176, 246]} main={[bx + 158, by - 56]} l={[134, 138]} sens={-1} ep={80} {...F} angle={190} />
      <Parole t={t} t0={73.27} a={76.1} x={V ? 40 : 212} y={V ? -442 : -262} r={V ? 172 : 148} id="encore" l={['Encore !']} angle={V ? 34 : 46} />
    </Plan></Monde>
    {/* lumière du soir */}
    <AbsoluteFill style={{ background: V ? 'radial-gradient(130% 80% at 96% 46%, #FFF3DC 0%, #FFE0B0 28%, #A9ACCB 72%, #7C8BB8 100%)' : 'radial-gradient(95% 130% at 82% 40%, #FFF3DC 0%, #FFE0B0 26%, #A3AACB 66%, #7383B4 100%)', mixBlendMode: 'multiply' }} />
    <AbsoluteFill style={{ background: V ? 'linear-gradient(180deg, rgba(12,26,56,.55) 0%, transparent 42%)' : 'linear-gradient(90deg, rgba(12,26,56,.62) 0%, transparent 52%)', opacity: recul }} />
    <Legende t={t} de={70.85} a={74.0} l={['Avant de dormir.']} x={V ? 540 : 110} y={V ? 1560 : 116} taille={V ? 62 : 58} centre={V} />
    <div style={{ position: 'absolute', left: V ? 50 : 116, right: V ? 50 : undefined, top: V ? 170 : 296, width: V ? undefined : 760 }}><Mots t={t} de={75.0} a={79.3} centre={V} taille={V ? 80 : 78} pas={0.09} lignes={V ? [{ m: 'Elle ne remplace', c: '#fff' }, { m: 'pas la parole.', c: '#fff' }] : [{ m: 'Elle ne remplace', c: '#fff' }, { m: 'pas la parole.', c: '#fff' }]} />
      <Mots t={t} de={77.35} a={79.3} centre={V} taille={V ? 80 : 78} pas={0.09} style={{ marginTop: 26 }} lignes={[{ m: 'Elle offre une façon', c: C.jaune }, { m: 'de plus de se', c: C.jaune }, { m: 'comprendre.', c: C.jaune }]} /></div><Grain /></AbsoluteFill>;
};
export { doux };
