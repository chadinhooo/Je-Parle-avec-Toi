/* Briques communes : pictogrammes de l'appli, bulle du logo, caméra à plans, grain */
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import pictos from '../pictos.json';
import { C } from '../theme';

const PX = pictos as unknown as Record<string, string>;
/* Pictogramme de l'appli, dans un <svg>. (x, y) = centre */
export const Picto: React.FC<{ id: string; x?: number; y?: number; t?: number; o?: number }> = ({ id, x = 0, y = 0, t = 64, o = 1 }) =>
  <svg x={x - t / 2} y={y - t / 2} width={t} height={t} viewBox="0 0 64 64" opacity={o} fill="none" stroke="#1F2329" strokeWidth={(pictos as any)._attrs['stroke-width'] || 2.4} strokeLinecap="round" strokeLinejoin="round" overflow="visible" dangerouslySetInnerHTML={{ __html: PX[id] }} />;

/* La bulle blanche du logo (sources-ensemble/ui.js, LOGO), à la taille voulue : coins ronds et pointe en bas à gauche.
   Repère : centre de la bulle. Dans le logo elle fait 42 × 28, coins de 10. */
export const forme = (w: number, h: number) => { const u = h / 28, c = 10 * u, X = w / 2, Y = h / 2;
  return `M${-X + c},${-Y} H${X - c} A${c},${c} 0 0 1 ${X},${-Y + c} V${Y - c} A${c},${c} 0 0 1 ${X - c},${Y} H${-X + 18 * u} L${-X + 9 * u},${Y + 7 * u} V${Y - 0.4 * u} A${c},${c} 0 0 1 ${-X},${Y - c} V${-Y + c} A${c},${c} 0 0 1 ${-X + c},${-Y}Z`; };
export const Bulle: React.FC<{ x: number; y: number; h: number; w?: number; k?: number; ombre?: number; children?: React.ReactNode; o?: number }> = ({ x, y, h, w = h * 1.5, k = 1, ombre = 0.2, children, o = 1 }) => {
  if (k <= 0.001) return null; const d = forme(w, h);
  return <g transform={`translate(${x},${y}) scale(${k})`} opacity={o}>
    {ombre > 0 && <path d={d} transform={`translate(0,${h * 0.055})`} fill="#1B2A33" opacity={ombre} style={{ filter: `blur(${h * 0.06}px)` }} />}
    <path d={d} fill="#fff" />{children}</g>;
};
/* Le logo : la bulle blanche, la bulle jaune qui vient devant (jaune 0..1) et son sourire (sourire 0..1).
   Repère : centre du logo complet ; s = taille d'une unité du dessin d'origine (64 × 64). seule = 1 centre la bulle blanche. */
const JAUNE = 'M30 24h20a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10v8l-9-8H30a10 10 0 0 1-10-10v-8a10 10 0 0 1 10-10z', BLANCHE = 'M14 8h22a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10H22l-9 7v-7.6A10 10 0 0 1 4 26v-8A10 10 0 0 1 14 8z';
export const Logo: React.FC<{ id: string; s: number; k?: number; jaune?: number; sourire?: number; seule?: number; ombre?: number }> = ({ id, s, k = 1, jaune = 1, sourire = 1, seule = 0, ombre = 0 }) => {
  if (k <= 0.001) return null; const p = `translate(40,38) scale(${Math.max(0.0001, jaune)}) translate(-40,-38)`, B = <rect x="-40" y="-40" width="144" height="144" fill="#fff" />;
  return <g transform={`scale(${s * k}) translate(${-(31.2 + (25 - 31.2) * seule)},${-(33.3 + (22 - 33.3) * seule)})`}>
    <defs><mask id={`${id}-a`} maskUnits="userSpaceOnUse" x="-40" y="-40" width="144" height="144">{B}{jaune > 0.001 && <path d={JAUNE} transform={p} fill="#000" stroke="#000" strokeWidth="3" strokeLinejoin="round" />}</mask>
      <mask id={`${id}-b`} maskUnits="userSpaceOnUse" x="-40" y="-40" width="144" height="144">{B}<path d={JAUNE} fill="none" stroke="#000" strokeWidth="3" strokeLinejoin="round" /></mask></defs>
    {ombre > 0 && <path d={BLANCHE} transform="translate(0,1.6)" fill="#000" opacity={ombre} style={{ filter: 'blur(1.6px)' }} />}
    <g mask={`url(#${id}-a)`}><path d={BLANCHE} fill="#fff" /></g>
    {jaune > 0.001 && <g transform={p}><g mask={`url(#${id}-b)`}><path d={JAUNE} fill={C.jaune} /></g>{sourire > 0 && <path d="M31 38q9 7 18 0" fill="none" stroke={C.encre} strokeWidth="3.4" strokeLinecap="round" pathLength={1} strokeDasharray={`${sourire} 2`} />}</g>}</g>;
};

export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const useVertical = () => { const { width, height } = useVideoConfig(); return height > width; };

/* Caméra : le centre (x, y) du monde est au centre de l'image, z = grossissement. Chaque plan a sa profondeur d (1 = sujet) */
export type Cam = { x: number; y: number; z: number };
const CamCtx = React.createContext<Cam>({ x: 0, y: 0, z: 1 });
export const Monde: React.FC<{ cam: Cam; children: React.ReactNode; fond?: string; style?: React.CSSProperties }> = ({ cam, children, fond, style }) => {
  const { width, height } = useVideoConfig();
  return <CamCtx.Provider value={cam}><svg viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} width={width} height={height} style={{ position: 'absolute', inset: 0, background: fond, ...style }}>{children}</svg></CamCtx.Provider>;
};
export const Plan: React.FC<{ d?: number; flou?: number; children: React.ReactNode; o?: number }> = ({ d = 1, flou = 0, children, o = 1 }) => {
  const c = React.useContext(CamCtx), z = 1 + (c.z - 1) * (0.35 + 0.65 * d);
  return <g transform={`scale(${z}) translate(${-c.x * d},${-c.y * d})`} opacity={o} style={flou > 0.2 ? { filter: `blur(${flou * z}px)` } : undefined}>{children}</g>;
};
/* Grain de film très léger : évite les bandes dans les dégradés */
export const Grain: React.FC<{ o?: number }> = ({ o = 0.05 }) => {
  const f = useCurrentFrame(), x = (f * 97) % 256, y = (f * 53) % 256, plein = { position: 'absolute' as const, inset: 0, pointerEvents: 'none' as const };
  /* deuxième couche : une trame de couleur presque invisible, qui évite les bandes dans les dégradés une fois la vidéo compressée */
  return <><div style={{ ...plein, backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${x}px ${y}px`, opacity: o, mixBlendMode: 'overlay' }} />
    <div style={{ ...plein, backgroundImage: `url(${staticFile('trame.png')})`, backgroundPosition: `${(f * 146) % 512}px ${(f * 298) % 512}px`, opacity: 0.014 }} /></>;
};
export { Img, staticFile };
