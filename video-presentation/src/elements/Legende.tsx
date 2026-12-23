/* Étiquettes et sous-titres incrustés : texte encre sur pastille blanche, toujours lisible, dans la zone sûre des réseaux. */
import React from 'react';
import { C, POLICE, ressort, v } from '../theme';

export const Legende: React.FC<{ t: number; de: number; a: number; l: string[]; x: number; y: number; taille: number; centre?: boolean }> = ({ t, de, a, l, x, y, taille, centre = true }) => {
  if (t < de || t > a + 0.25) return null; const k = ressort(t, de, 1.9, 0.82), o = v(t, de, de + 0.16, 0, 1, (z) => z) * (1 - v(t, a, a + 0.22, 0, 1, (z) => z));
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${centre ? '-50%' : '0'}, -50%) translateY(${(1 - k) * 34}px) scale(${0.94 + 0.06 * k})`, opacity: o, background: 'rgba(255,255,255,.96)', borderRadius: taille * 0.62, padding: `${taille * 0.34}px ${taille * 0.68}px ${taille * 0.4}px`, fontFamily: POLICE, fontWeight: 700, fontSize: taille, lineHeight: 1.16, letterSpacing: '-0.015em', color: C.encre, textAlign: centre ? 'center' : 'left', whiteSpace: 'nowrap', boxShadow: '0 18px 44px rgba(20,40,45,.18)' }}>{l.map((m) => <div key={m}>{m}</div>)}</div>;
};
/* format vertical : la narration écrite quand l'image ne la dit pas déjà */
export const SousTitres: React.FC<{ t: number; liste: [number, number, string[]][]; y?: number; taille?: number }> = ({ t, liste, y = 1560, taille = 56 }) => <>{liste.map(([de, a, l]) => <Legende key={de} t={t} de={de} a={a} l={l} x={540} y={y} taille={taille} />)}</>;
