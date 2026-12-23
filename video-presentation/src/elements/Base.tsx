/* Briques communes : pictogrammes de l'appli, bulle du logo, caméra à plans, grain */
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import pictos from '../pictos.json';
import { C } from '../theme';

const PX = pictos as unknown as Record<string, string>;
/* Pictogramme de l'appli, dans un <svg>. (x, y) = centre */
export const Picto: React.FC<{ id: string; x?: number; y?: number; t?: number; o?: number }> = ({ id, x = 0, y = 0, t = 64, o = 1 }) =>
  <svg x={x - t / 2} y={y - t / 2} width={t} height={t} viewBox="0 0 64 64" opacity={o} fill="none" stroke="#1F2329" strokeWidth={(pictos as any)._attrs['stroke-width'] || 2.4} strokeLinecap="round" strokeLinejoin="round" overflow="visible" dangerouslySetInnerHTML={{ __html: PX[id] }} />;

/* La bulle de l'icône : cercle de rayon 153 et sa pointe. Repère : centre du cercle. visage 0..1 = le sourire du logo se dessine */
export const BULLE = 'M-28.4,150.3 A153,153 0 1 1 11.6,152.6 L-9,216Z';
export const Visage: React.FC<{ k: number; couleur?: string; cligne?: number }> = ({ k, couleur = C.logo, cligne = 0 }) => {
  const y = Math.min(1, k * 2.2), s = Math.max(0, Math.min(1, (k - 0.3) / 0.7)), L = 158;
  return <g>{[-56, 56].map((x) => <ellipse key={x} cx={x} cy={-71} rx={18 * y} ry={18 * y * (1 - 0.92 * cligne)} fill={couleur} />)}
    {s > 0 && <path d="M-60.5,-23 C-36,14.5 36,14.5 60.5,-23" fill="none" stroke={couleur} strokeWidth="15.5" strokeDasharray={`${L * s} ${L * 2}`} />}</g>;
};
export const Bulle: React.FC<{ x: number; y: number; r?: number; k?: number; visage?: number; cligne?: number; miroir?: boolean; ombre?: number; angle?: number; children?: React.ReactNode; o?: number }> =
  ({ x, y, r = 153, k = 1, visage = 0, cligne = 0, miroir = false, ombre = 0.2, angle = 0, children, o = 1 }) => {
    const e = (r / 153) * k; if (k <= 0.001) return null;
    return <g transform={`translate(${x},${y}) scale(${e}) rotate(${angle})`} opacity={o}>
      {ombre > 0 && <path d={BULLE} transform={`${miroir ? 'scale(-1,1) ' : ''}translate(0,16)`} fill="#1B2A33" opacity={ombre} style={{ filter: 'blur(18px)' }} />}
      <path d={BULLE} transform={miroir ? 'scale(-1,1)' : undefined} fill="#fff" />{visage > 0 && <Visage k={visage} cligne={cligne} />}{children}</g>;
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
