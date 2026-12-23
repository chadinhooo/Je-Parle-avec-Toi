/* Séquence 3 (27 – 61,5 s) : la démonstration. Tous les écrans sont de vraies captures de l'appli (public/captures). */
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BULLE, Grain, useT, useVertical } from '../elements/Base';
import { Appareil, Doigt, Ecran, Nom, RATIO, centre, hauteur, zone } from '../elements/Appareil';
import { Mots, usePolice } from '../elements/Texte';
import { FondClair } from './S2';
import { C, POLICE, camera, cle, doux, mix, ressort, v, vie } from '../theme';

const TEINTES: [number, string, number][] = [[27, '#FFE7A0', 0.5], [36, '#FBD3D0', 0.42], [38.75, '#CFE0FF', 0.55], [42, '#FFDFC2', 0.6], [49.4, '#D3F0D6', 0.6], [57, '#CDEBE6', 0.75]];
const Fond: React.FC = () => { const t = useT(); return <><FondClair o={0} />{TEINTES.map(([a, c, o], i) => { const k = (i ? v(t, a - 0.25, a + 0.35, 0, 1, (x) => x) : 1) * (i < TEINTES.length - 1 ? 1 - v(t, TEINTES[i + 1][0] - 0.25, TEINTES[i + 1][0] + 0.35, 0, 1, (x) => x) : 1); return k > 0 && <AbsoluteFill key={c} style={{ background: `radial-gradient(60% 60% at 72% 34%, ${c}, transparent 70%)`, opacity: o * k }} />; })}</>; };
const useF = () => { const V = useVertical(); return { V, W: V ? 1080 : 1920, H: V ? 1920 : 1080, n: (V ? 'telephone' : 'tablette') as Nom }; };
/* point de l'écran (fraction) → pixel dans le dessin de l'appareil */
const pixel = (n: Nom, w: number, [fx, fy]: [number, number]): [number, number] => { const tab = n === 'tablette', b = w * (tab ? 0.026 : 0.034), e = w - 2 * b; return [b + fx * e, b + (tab ? 0 : w * 0.105) + fy * e * RATIO[n]]; };
/* Prise de vue : le point « f » de l'écran se trouve en (px, py) de l'image, grossi z fois */
const Vue: React.FC<{ n: Nom; w: number; f: [number, number]; px: number; py: number; z: number; o?: number; children: React.ReactNode }> = ({ n, w, f, px, py, z, o = 1, children }) => {
  const [x, y] = pixel(n, w, f); return <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: hauteur(n, w), transformOrigin: '0 0', transform: `translate(${px - x * z}px, ${py - y * z}px) scale(${z})`, opacity: o }}>{children}</div>; };
/* le doigt se pose sur le bord de la case, sans cacher le mot */
const cote = (n: Nom, etat: string, z: string): [number, number] => { const [x, y, w, h] = zone(n, etat, z); return n === 'tablette' ? [x + w * 0.86, y + h * 0.66] : [x + w * 0.8, y + h * 0.42]; };
/* ondes de la voix, depuis le bouton jaune */
const Ondes: React.FC<{ t: number; de: number; a: number; c: [number, number]; r: number }> = ({ t, de, a, c, r }) => t < de || t > a + 1 ? null : <div style={{ position: 'absolute', left: `${c[0] * 100}%`, top: `${c[1] * 100}%` }}>
  {Array.from({ length: Math.ceil((a - de) / 0.34) }, (_, i) => { const k = (t - de - i * 0.34) / 0.95; if (k <= 0 || k >= 1) return null; const R = r * (1 + 2.1 * doux(k)); return <div key={i} style={{ position: 'absolute', left: -R, top: -R, width: 2 * R, height: 2 * R, borderRadius: '50%', border: `${r * 0.1 * (1 - k * 0.5)}px solid ${C.jaune}`, opacity: 0.9 * (1 - k) }} />; })}</div>;

/* a. La phrase se construit */
export const S3a: React.FC = () => {
  const t = useT(), { V, W, H, n } = useF(), w = V ? 700 : 1240, h = hauteur(n, w), haut = (H - h) / 2 + (V ? 40 : 0);
  const ouv: [number, number] = [0.5, 0.5], [, cy] = pixel(n, w, ouv), y0 = haut + cy;
  const K = V ? { z: [[27.1, 1], [28.4, 1.06], [30.1, 1.08], [31.1, 1.5], [32.6, 1.5], [33.5, 1.42], [34.7, 1.44], [35.7, 1.2]], x: [[27.1, 0.5], [28.4, 0.47], [30.1, 0.46], [31.1, 0.43], [32.6, 0.43], [33.3, 0.5]], y: [[27.1, 0.5], [30.1, 0.46], [31.1, 0.115], [34.7, 0.115], [35.7, 0.5]], py: [[27.1, y0], [30.1, y0 - 30], [31.1, 620], [34.7, 620], [35.7, y0]] }
    : { z: [[27.1, 1], [28.6, 1.16], [30.1, 1.24], [31.15, 2.05], [32.5, 2.05], [33.3, 1.46], [34.6, 1.49], [35.7, 0.94]], x: [[27.1, 0.5], [28.6, 0.4], [30.1, 0.37], [31.15, 0.26], [32.5, 0.27], [33.3, 0.5]], y: [[27.1, 0.5], [28.6, 0.47], [30.1, 0.43], [31.15, 0.2], [32.5, 0.2], [33.3, 0.24], [34.6, 0.25], [35.7, 0.5]], py: [[27.1, y0], [31.15, 500], [32.5, 500], [33.3, 430], [34.6, 430], [35.7, H / 2]] };
  const k = (l: number[][]) => cle(t, l as [number, number][]), part = v(t, 35.5, 36.05, 0, 1, (x) => x * x * x);
  const f: [number, number] = [k(K.x), k(K.y)], py = V ? cle(t, [[27.1, haut], [28.4, 290]]) + pixel(n, w, f)[1] * k(K.z) : k(K.py);
  const d = zone(n, 'phrase', 'dire'), cd = centre(n, 'phrase', 'dire');
  const mot = V ? [0.2812, 0.3761, 0.1462] : [0.1803, 0.2507, 0.2018], trait = v(t, 31.1, 31.55, 0, 1, camera) * (1 - v(t, 32.7, 33)), note = ressort(t, 31.3, 1.8, 0.65) * (1 - v(t, 32.55, 32.8)), e = V ? 27 : 27;
  return <AbsoluteFill><Fond />
    <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-part * W * 0.62}px)`, opacity: 1 - v(part, 0.6, 1, 0, 1, (x) => x) }}><Vue n={n} w={w} f={f} px={W / 2} py={py} z={k(K.z)}>
      <Appareil n={n} w={w} ry={part * 16} ombre={1} dessus={<>
        <div style={{ position: 'absolute', left: `${mot[0] * 100 - 0.3}%`, top: `${mot[2] * 100 + 0.25}%`, width: `${(mot[1] - mot[0]) * 100 + 0.6}%`, height: w * 0.0042, borderRadius: 9, background: C.jaune, transform: `scaleX(${trait})`, transformOrigin: '0 0' }} />
        {note > 0.01 && <div style={{ position: 'absolute', left: `${((mot[0] + mot[1]) / 2) * 100}%`, top: `${V ? 12.2 : 15.6}%`, transform: `scale(${note})`, transformOrigin: '0 0', fontFamily: POLICE, fontWeight: 700, fontSize: w * (V ? 0.0255 : 0.0172), whiteSpace: 'nowrap', color: C.encre }}>
          <div style={{ position: 'absolute', left: -w * 0.009, top: -w * 0.018, width: w * 0.018, height: w * 0.018, background: C.jaune, transform: 'rotate(45deg)', borderRadius: 3 }} />
          <div style={{ position: 'absolute', left: -w * (V ? 0.062 : 0.045), bottom: w * 0.005, background: C.jaune, borderRadius: w * 0.014, padding: `${w * 0.008}px ${w * 0.016}px ${w * 0.009}px`, lineHeight: 1.15 }}>ajouté tout seul</div></div>}
        <Ondes t={t} de={33.2} a={34.3} c={cd} r={(d[2] * w) / 2} />
        <Doigt t={t} r={e} apparait={27.3} part={30.02} suite={[[27.75, ...centre(n, 'accueil', 'debuts')], [28.9, ...cote(n, 'debuts', 'jeveux')], [30.0, ...cote(n, 'nourriture', 'eau')]]} /><Doigt t={t} r={e} apparait={32.55} part={33.15} suite={[[33.0, ...cd]]} /></>}>
        <Ecran n={n} t={t} suite={[[0, 'accueil'], [27.66, 'accueil-appui'], [27.85, 'debuts'], [28.81, 'debuts-appui'], [29.0, 'nourriture'], [29.91, 'nourriture-appui'], [30.1, 'phrase'], [32.91, 'phrase-appui'], [33.12, 'dire-0'], [33.38, 'dire-1'], [33.66, 'dire-2'], [33.92, 'dire-3'], [34.5, 'dite']]} fondu={0.08} /></Appareil></Vue></div>
    {V && <Titre t={t} de={27.35} a={30.5} l={['Une image, puis une autre.']} y={158} />}{V && <Titre t={t} de={30.95} a={35.35} l={['La phrase se construit toute seule.']} y={164} taille={62} />}
    <Grain o={0.035} /></AbsoluteFill>;
};
/* titre centré, en haut, pour le format vertical */
const Titre: React.FC<{ t: number; de: number; a: number; l: string[]; y?: number; taille?: number }> = ({ t, de, a, l, y = 132, taille = 72 }) =>
  <div style={{ position: 'absolute', left: 40, right: 40, top: y }}><Mots t={t} de={de} a={a} centre taille={taille} lignes={l.map((m, i) => ({ m, c: i % 2 ? C.encre2 : C.encre }))} pas={0.09} /></div>;

/* b. Le corps, les émotions : deux vrais onglets de l'appli */
const Etape: React.FC<{ de: number; a: number; l: string[]; suite: [number, string][]; appui: number; pt: [number, number]; ondes: [number, number]; zoom: number }> = ({ de, a, l, suite, appui, pt, ondes, zoom }) => {
  const t = useT(), { V, W, H, n } = useF(); if (t < de - 0.1 || t > a + 0.75) return null;
  const w = V ? 610 : 970, e = v(t, de - 0.05, de + 0.85), s = v(t, a, a + 0.62, 0, 1, (x) => x * x * x), z = cle(t, [[de + 0.5, 1], [appui + 0.5, zoom], [a, zoom + 0.02]]), f: [number, number] = [mix(0.5, pt[0], 0.45), mix(0.5, pt[1], 0.45)];
  const [x0, y0] = pixel(n, w, f), px = (V ? (W - w) / 2 : 850) + x0, py = (V ? 478 : (H - hauteur(n, w)) / 2) + y0, o = vie(t, de, 0.5);
  return <><div style={{ position: 'absolute', inset: 0, transform: `translateY(${((1 - e) - s) * H * 0.98}px)` }}><Vue n={n} w={w} f={f} px={px} py={py} z={z}>
    <Appareil n={n} w={w} rx={3 + (1 - e) * 26} ry={(V ? -6 : -13) + o * 1.2 + (t - de) * 0.9} rz={V ? 0.6 : 1.2} dessus={<Doigt t={t} r={V ? 32 : 27} part={appui + 0.12} suite={[[appui, ...pt]]} />}><Ecran n={n} t={t} suite={suite} fondu={0.08} /></Appareil></Vue></div>
    {/* la phrase dite sort de l'appli */}
    {V ? <Titre t={t} de={de + 0.15} a={a - 0.05} l={l} y={138} taille={84} /> : <div style={{ position: 'absolute', left: 124, top: 410, width: 760 }}><Mots t={t} de={de + 0.15} a={a - 0.05} taille={86} pas={0.09} lignes={l.map((m, i) => ({ m, c: i ? C.encre2 : C.encre }))} /></div>}
    {!V && t > ondes[0] - 0.1 && <Voix t={t} de={ondes[0]} a={ondes[1]} x={124 + 40} y={672} o={1 - v(t, a - 0.05, a + 0.3)} />}
    {V && t > ondes[0] - 0.1 && <Voix t={t} de={ondes[0]} a={ondes[1]} x={W / 2} y={368} e={0.8} centre o={1 - v(t, a - 0.05, a + 0.3)} />}</>;
};
/* petite onde sonore jaune : l'appli parle */
const Voix: React.FC<{ t: number; de: number; a: number; x: number; y: number; centre?: boolean; o?: number; e?: number }> = ({ t, de, a, x, y, centre: c, o = 1, e = 1 }) => { const k = v(t, de - 0.1, de + 0.2) * o, N = 13, L = N * 17 * e; return <svg style={{ position: 'absolute', left: c ? x - L / 2 : x - 40, top: y - 34 * e, opacity: k, overflow: 'visible' }} width={L} height={68 * e} viewBox={`0 0 ${N * 17} 68`}>
  {Array.from({ length: N }, (_, i) => { const parle = v(t, de, de + 0.12) * (1 - v(t, a, a + 0.35)), q = Math.abs(Math.sin(t * 13 + i * 1.9) * 0.6 + Math.sin(t * 7.3 + i * 0.8) * 0.4) * Math.sin(((i + 0.8) / (N + 0.6)) * Math.PI), hh = 9 + 52 * q * parle; return <rect key={i} x={i * 17 + 3} y={34 - hh / 2} width="9" height={hh} rx="4.5" fill={C.jaune} stroke="#D9A400" strokeWidth="1.2" />; })}</svg>; };

export const S3b: React.FC = () => { const { n } = useF(); return <AbsoluteFill><Fond />
  <Etape de={36} a={38.6} l={['Montrer', 'où ça fait mal.']} appui={37.5} pt={centre(n, 'corps', 'ventre')} ondes={[37.8, 38.75]} zoom={1.09} suite={[[0, 'corps'], [37.41, 'corps-appui'], [37.6, 'corps-dit']]} />
  <Etape de={38.85} a={41.6} l={['Partager', "ce qu'on ressent."]} appui={40.5} pt={centre(n, 'emotions', 'contente')} ondes={[40.8, 41.7]} zoom={1.07} suite={[[0, 'emotions'], [40.41, 'emotions-appui'], [40.6, 'emotions-dit']]} />
  <Grain o={0.035} /></AbsoluteFill>; };

/* c. Ses propres mots, avec ses propres photos */
export const S3c: React.FC = () => {
  const t = useT(), { V, W, H, n } = useF(), ok = usePolice(); if (!ok) return null;
  const w = V ? 620 : 1040, e = v(t, 41.95, 42.8), s = v(t, 49.05, 49.6, 0, 1, (x) => x * x * x), form = V ? 1.08 : 1.26;
  const z = cle(t, [[42.2, 1], [43.0, form], [45.7, form], [46.5, V ? 1.04 : 1.08], [47.2, V ? 1.04 : 1.08], [48, V ? 1.1 : 1.13]]);
  const f: [number, number] = V ? [0.5, cle(t, [[42.2, 0.5], [43, 0.55], [45.7, 0.6], [46.5, 0.4]])] : [cle(t, [[45.7, 0.5], [46.5, 0.46]]), cle(t, [[42.2, 0.5], [43, 0.4], [43.7, 0.4], [44.3, 0.56], [45.7, 0.56], [46.5, 0.5]])];
  const px = V ? W / 2 : cle(t, [[42.2, 80 + w / 2], [43, 535], [45.7, 535], [46.5, 585]]), py = V ? 440 + pixel(n, w, f)[1] : H / 2 + cle(t, [[42.2, 0], [43, -40], [43.7, -40], [44.3, 20], [45.7, 20], [46.5, 0]]), o = vie(t, 3, 0.5);
  /* la photo : posée à côté, puis elle entre dans la fiche */
  const [ax, ay] = pixel(n, w, [zone(n, 'fiche-photo', 'photo')[0] + (V ? 0.13 : 0.09), centre(n, 'fiche-photo', 'photo')[1]]), [fx, fy] = pixel(n, w, f), bx = px + (ax - fx) * z, by = py + (ay - fy) * z;
  const arr = ressort(t, 42.75, 1.2, 0.8), pose = v(t, 44.05, 44.62, 0, 1, camera), P = V ? 330 : 372, x = mix(V ? 800 : 1530, bx, pose), y = mix(V ? 1510 : 770, by, pose) - Math.sin(pose * Math.PI) * 90, q = mix(arr, 0.1, pose);
  const petit = v(t, 44.55, 44.68, 0, 1, (k) => k), suite: [number, string][] = [[0, 'fiche-0'], [42.5, 'fiche-1'], [42.68, 'fiche-2'], [42.84, 'fiche-3'], [43.02, 'fiche-4'], [43.18, 'fiche-5'], [43.36, 'fiche-6'], [43.85, 'fiche-photo'], [44.62, 'fiche-choisie'], [45.51, 'fiche-choisie-appui'], [45.72, 'pinpin'], [46.51, 'pinpin-appui'], [46.7, 'pinpin-phrase'], [47.46, 'pinpin-phrase-appui'], [47.66, 'pinpin-dire-0'], [47.95, 'pinpin-dire-1'], [48.25, 'pinpin-dire-2'], [48.85, 'pinpin-dite']];
  const cd = centre(n, 'pinpin-phrase', 'dire'), taille = V ? 74 : 80;
  return <AbsoluteFill><Fond />
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - e) * H * 0.98 - s * H}px)` }}><Vue n={n} w={w} f={f} px={px} py={py} z={z}>
      <Appareil n={n} w={w} rx={3 + (1 - e) * 26} ry={(V ? 4 : 9) + o * 1.1 - (t - 42) * 0.5} rz={V ? -0.4 : -0.8} dessus={<><Ondes t={t} de={47.75} a={48.75} c={cd} r={(zone(n, 'pinpin-phrase', 'dire')[2] * w) / 2} /><Doigt t={t} r={V ? 30 : 25} apparait={45.05} part={47.7} suite={[[45.6, ...centre(n, 'fiche-choisie', 'garder')], [46.6, ...(V ? [0.58, 0.575] as [number, number] : cote(n, 'pinpin', 'pinpin'))], [47.55, ...cd]]} /></>}><Ecran n={n} t={t} suite={suite} fondu={0.08} /></Appareil></Vue></div>
    {!V && <div style={{ position: 'absolute', left: 1270, top: 236, width: 620 }}><Mots t={t} de={42.2} a={49.0} taille={taille} lignes={[{ m: 'Ajouter' }, { m: 'ses propres' }, { m: 'mots,' }]} pas={0.1} />
      <Mots t={t} de={43.75} a={49.0} taille={taille} lignes={[{ m: 'avec ses', c: C.encre2 }, { m: 'propres photos.', c: C.encre2 }]} pas={0.1} style={{ marginTop: 8, transform: undefined }} /></div>}
    {V && <><Titre t={t} de={42.2} a={49.0} l={['Ajouter ses propres mots,']} y={136} taille={taille} /><div style={{ position: 'absolute', left: 30, right: 30, top: 222 }}><Mots t={t} de={43.75} a={49.0} centre taille={taille} lignes={[{ m: 'avec ses propres photos.', c: C.encre2 }]} pas={0.1} /></div></>}
    {t > 42.7 && t < 44.75 && <div style={{ position: 'absolute', left: x - P / 2, top: y - (P * 1.14) / 2, width: P, height: P * 1.14, transform: `scale(${q}) rotate(${mix(7 + (1 - arr) * 20 + o, 0, pose)}deg)`, opacity: 1 - petit, background: '#fff', borderRadius: 14, padding: P * 0.045, boxShadow: '0 40px 80px rgba(60,40,20,.26), 0 6px 14px rgba(60,40,20,.14)' }}><div style={{ width: '100%', height: '88%', borderRadius: 7, overflow: 'hidden', background: '#EFE6D8' }}><Img src={staticFile('photos/pinpin.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply' }} /></div></div>}
    <Grain o={0.035} /></AbsoluteFill>;
};

/* d. De 4 à 25 images, cinq étapes (noms repris de l'appli) */
const NOMS = ['Découvrir et reconnaître', 'Comprendre et associer', 'Phrases simples', 'Enrichir ses phrases', 'Raconter en autonomie'], TEMPS = [53.55, 53.9, 54.25, 54.6, 54.95];
export const S3d: React.FC = () => {
  const t = useT(), { V, W, H } = useF(), ok = usePolice(); if (!ok) return null;
  const w = V ? 960 : 1000, h = hauteur('tablette', w), e = v(t, 49.45, 50.4), g = t >= 51.15 ? 1 : 0, r = v(t, 52.95, 53.95, 0, 1, camera), o = vie(t, 6, 0.5), sort = v(t, 56.55, 57.1, 0, 1, (x) => x * x);
  /* places finales des cinq tablettes : un escalier (16:9), une montée (9:16) */
  const pw = V ? 356 : 340, ph = hauteur('tablette', pw), P = V ? [0, 1, 2, 3, 4].map((i) => [90 + (i % 2) * 26, 1500 - i * 292]) : [0, 1, 2, 3, 4].map((i) => [70 + i * 362, 640 - i * 78]);
  const A = V ? [(W - w) / 2, 770] : [820, (H - h) / 2], S = V ? 330 : 380, N = (k: number, m: string, x: number) => <div style={{ position: 'absolute', left: V ? 0 : 124, right: V ? 0 : undefined, top: V ? 250 : 270, textAlign: V ? 'center' : 'left', fontFamily: POLICE, fontWeight: 700, opacity: k, transform: `translateY(${x}px)`, color: C.encre, letterSpacing: '-0.04em' }}><div style={{ fontSize: S, lineHeight: 0.86 }}>{m}</div><div style={{ fontSize: S * 0.29, letterSpacing: '-0.022em', color: C.encre2, marginTop: V ? 6 : 14 }}>images</div></div>;
  const Tab = (i: number) => { const der = i === 4, pre = i === 0, k = der ? r : 1, a = der ? 1 : pre ? 1 - g : 0; const pop = ressort(t, TEMPS[i] - 0.35, 1.5, 0.7);
    if (r < 0.001 && !(der ? g > 0 : pre && a > 0)) return null;
    if (!der) { if (r <= 0) return <div key={i} style={{ position: 'absolute', left: A[0], top: A[1], opacity: 1, transform: `translateY(${(1 - e) * H * 0.9}px)` }}><Appareil n="tablette" w={w} rx={3 + (1 - e) * 24} ry={(V ? -4 : -12) + o * 1.2 + (t - 49.5) * 1.2} rz={V ? 0 : 1}><Ecran n="tablette" t={t} suite={[[0, 'etape-1-mots']]} /></Appareil></div>;
      return <div key={i} style={{ position: 'absolute', left: P[i][0], top: P[i][1], opacity: Math.min(1, pop * 1.6), transform: `translateY(${(1 - pop) * 120}px) scale(${mix(0.86, 1, pop)})` }}><Appareil n="tablette" w={pw} ombre={0.8}><Ecran n="tablette" t={t} suite={[[0, `etape-${i + 1}-mots`]]} /></Appareil></div>; }
    const zz = mix(w / pw, 1, k); return <div key={i} style={{ position: 'absolute', left: mix(A[0], P[4][0], k), top: mix(A[1], P[4][1], k), width: pw, height: ph, transformOrigin: '0 0', transform: `scale(${zz})`, opacity: r > 0 ? 1 : g }}><div style={{ width: w, transformOrigin: '0 0', transform: `scale(${pw / w})` }}><Appareil n="tablette" w={w} ombre={g} rx={3 * (1 - k)} ry={((V ? -4 : -12) + o * 1.2 + (t - 49.5) * 1.2) * (1 - k)} rz={(V ? 0 : 1) * (1 - k)}><Ecran n="tablette" t={t} suite={[[0, 'etape-1-mots'], [51.15, 'etape-2-mots'], [51.43, 'etape-3-mots'], [51.72, 'etape-5-mots']]} fondu={0.07} /></Appareil></div></div>; };
  return <AbsoluteFill><Fond /><div style={{ position: 'absolute', inset: 0, opacity: 1 - sort, transform: `translateY(${-sort * 60}px)` }}>
    {t < 53.8 && N(v(t, 49.6, 50) * (1 - v(t, 52.95, 53.25)), t < 51.15 ? '4' : t < 51.43 ? '9' : t < 51.72 ? '16' : '25', (1 - v(t, 49.6, 50.3)) * 90 - r * 60)}
    {[0, 1, 2, 3, 4].map(Tab)}
    {/* noms des étapes */}
    {[0, 1, 2, 3, 4].map((i) => { const k = ressort(t, TEMPS[i], 1.4, 0.8), b = v(t, TEMPS[i], TEMPS[i] + 0.25, 0, 1, (x) => x); if (b <= 0) return null; const [x, y] = P[i];
      return V ? <div key={i} style={{ position: 'absolute', left: x + pw + 44, top: y + ph / 2 - 78, width: 540, opacity: b, transform: `translateX(${(1 - k) * 60}px)`, fontFamily: POLICE, fontWeight: 700 }}><div style={{ display: 'inline-grid', placeItems: 'center', width: 62, height: 62, borderRadius: 31, background: C.jaune, fontSize: 38, color: C.encre }}>{i + 1}</div><div style={{ fontSize: 50, lineHeight: 1.08, letterSpacing: '-0.02em', color: C.encre, marginTop: 10 }}>{NOMS[i]}</div></div>
        : <div key={i} style={{ position: 'absolute', left: x, top: y + ph + 34, width: pw, opacity: b, transform: `translateY(${(1 - k) * 40}px)`, fontFamily: POLICE, fontWeight: 700, display: 'flex', gap: 14 }}><div style={{ flex: 'none', display: 'grid', placeItems: 'center', width: 50, height: 50, borderRadius: 25, background: C.jaune, fontSize: 31, color: C.encre }}>{i + 1}</div><div style={{ fontSize: 35, lineHeight: 1.12, letterSpacing: '-0.02em', color: C.encre, paddingTop: 5 }}>{NOMS[i]}</div></div>; })}
    {V ? <Titre t={t} de={53.4} a={1e9} l={['Étape par étape.']} y={138} taille={84} /> : <div style={{ position: 'absolute', left: 70, top: 118 }}><Mots t={t} de={53.5} taille={92} lignes={[{ m: "L'appli avance" }, { m: "avec l'enfant.", c: C.encre2 }]} /></div>}</div>
    <Grain o={0.035} /></AbsoluteFill>;
};

/* e. Trois promesses vraies */
const PROM = [['Sans publicité', 57.3, 'M-46,-30 H46 Q54,-30 54,-22 V22 Q54,30 46,30 H-46 Q-54,30 -54,22 V-22 Q-54,-30 -46,-30Z'], ['Sans compte', 58.8, 'M0,-42 A21,21 0 1 0 0.1,-42Z M-42,42 C-42,8 42,8 42,42Z'], ['Sans Internet', 59.95, 'M-50,-10 Q0,-54 50,-10 M-32,12 Q0,-16 32,12 M-14,33 Q0,21 14,33']] as const;
export const S3e: React.FC = () => {
  const t = useT(), { V, W, H } = useF(), s = v(t, 60.95, 61.5, 0, 1, (x) => x * x);
  return <AbsoluteFill><Fond /><div style={{ position: 'absolute', inset: 0, opacity: 1 - s, transform: `scale(${1 + s * 0.06})` }}>
    {PROM.map(([m, t0, d], i) => { const a = ressort(t, t0 - 0.12, 1.6, 0.6), b = v(t, t0 - 0.12, t0 + 0.12, 0, 1, (x) => x), barre = v(t, t0 + 0.28, t0 + 0.58, 0, 1, camera), x = V ? W / 2 : W / 2 + (i - 1) * 580, y = V ? 440 + i * 500 : H / 2 - 80, fl = vie(t, i + 2, 0.7) * 5, R = V ? 150 : 170;
      return <div key={m} style={{ position: 'absolute', left: x, top: y + fl, opacity: b }}>
        <svg width={10} height={10} style={{ overflow: 'visible', position: 'absolute', left: 0, top: 0 }}><g transform={`scale(${a * (R / 153)}) `}><path d={BULLE} transform="translate(0,18) rotate(30)" fill="#0B3B37" opacity=".16" style={{ filter: 'blur(16px)' }} /><path d={BULLE} transform="rotate(30)" fill="#fff" />
          <g transform="scale(1.62)" fill="none" stroke={C.logo} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} />{i === 2 && <circle cy="42" r="2.5" fill={C.logo} />}{barre > 0 && <><path d={`M-52,-52 L${-52 + 104 * barre},${-52 + 104 * barre}`} stroke="#fff" strokeWidth="21" /><path d={`M-52,-52 L${-52 + 104 * barre},${-52 + 104 * barre}`} stroke={C.jaune} strokeWidth="9.5" /></>}{i === 0 && <rect x="-43" y="-20" width="86" height="40" rx="4" fill="#fff" stroke="none" />}{i === 0 && <text y="13.5" textAnchor="middle" fontFamily={POLICE} fontWeight="700" fontSize="39" letterSpacing="1" fill={C.logo} stroke="none">PUB</text>}</g></g></svg>
        <div style={{ position: 'absolute', left: -300, width: 600, top: V ? 196 : 226, textAlign: 'center', fontFamily: POLICE, fontWeight: 700, fontSize: V ? 80 : 74, letterSpacing: '-0.022em', color: C.encre, transform: `translateY(${(1 - a) * 40}px)` }}>{m}</div></div>; })}</div>
    <Grain o={0.035} /></AbsoluteFill>;
};
