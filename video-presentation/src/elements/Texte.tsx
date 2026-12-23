/* Titres animés : chaque mot monte et se pose. Deux tons (encre, gris), comme les images de la fiche de l'appli. */
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';
import { C, POLICE, ressort, v } from '../theme';

export const Mots: React.FC<{ t: number; de: number; a?: number; lignes: { m: string; c?: string }[]; taille: number; pas?: number; centre?: boolean; style?: React.CSSProperties; inter?: number }> =
  ({ t, de, a = 1e9, lignes, taille, pas = 0.07, centre = false, style, inter = 1.08 }) => {
    if (t < de - 0.05 || t > a + 0.5) return null; let i = 0; const sort = v(t, a, a + 0.4, 0, 1, (x) => x * x);
    return <div style={{ fontFamily: POLICE, fontWeight: 700, fontSize: taille, lineHeight: inter, letterSpacing: '-0.022em', textAlign: centre ? 'center' : 'left', opacity: 1 - sort, transform: `translateY(${-sort * taille * 0.35}px)`, ...style }}>
      {lignes.map((l, j) => <div key={j} style={{ color: l.c || C.encre }}>{l.m.split(' ').map((m, n) => { const k = de + i++ * pas, p = ressort(t, k, 1.25, 0.9), o = v(t, k, k + 0.28, 0, 1, (x) => x); return <React.Fragment key={n}>{n ? ' ' : ''}<span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - p) * taille * 0.55}px)`, whiteSpace: 'pre' }}>{m}</span></React.Fragment>; })}</div>)}
    </div>;
  };
/* largeur d'un texte en Atkinson gras, une fois la police chargée */
export const usePolice = () => { const [ok, set] = useState(false), [h] = useState(() => delayRender('mesure')); useEffect(() => { document.fonts.load('700 40px Atkinson').then(() => document.fonts.ready).then(() => { set(true); continueRender(h); }); }, [h]); return ok; };
let cv: CanvasRenderingContext2D | null = null;
export const large = (s: string, taille: number) => { cv = cv || document.createElement('canvas').getContext('2d'); cv!.font = `700 ${taille}px Atkinson`; return cv!.measureText(s).width - s.length * taille * 0.022; };
