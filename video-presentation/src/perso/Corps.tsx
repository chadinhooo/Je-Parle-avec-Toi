/* Corps, bras articulés, doudou. Repère du corps : base du cou (0,0), y vers le bas. */
import React from 'react';
import { C } from '../theme';
import { PEAUX } from './Tete';

type P2 = [number, number];
/* Bras à deux segments : on donne l'épaule et la main, le coude est calculé */
export const Bras: React.FC<{ epaule: P2; main: P2; l?: [number, number]; sens?: 1 | -1; ep?: number; manche: string; ombre: string; peau: string; doigt?: number; angle?: number; retrousse?: number }> =
  ({ epaule: [x0, y0], main: [x1, y1], l = [120, 118], sens = 1, ep = 50, manche, ombre, peau, doigt = 0, angle, retrousse = 0.8 }) => {
    let dx = x1 - x0, dy = y1 - y0; const d = Math.min(Math.hypot(dx, dy), l[0] + l[1] - 1), a = Math.atan2(dy, dx);
    const c = Math.acos(Math.max(-1, Math.min(1, (l[0] ** 2 + d ** 2 - l[1] ** 2) / (2 * l[0] * d))));
    const ex = x0 + Math.cos(a + sens * c) * l[0], ey = y0 + Math.sin(a + sens * c) * l[0], hx = x0 + Math.cos(a) * d, hy = y0 + Math.sin(a) * d;
    const px = ex + (hx - ex) * retrousse, py = ey + (hy - ey) * retrousse, g = angle ?? (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI;
    return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${ex},${ey} L${hx},${hy}`} stroke={peau} strokeWidth={ep * 0.62} />
      <g transform={`translate(${hx},${hy}) rotate(${g})`} fill={peau} stroke="none">
        <ellipse cx={ep * 0.24} rx={ep * 0.52} ry={ep * 0.42} /><path d={`M${ep * 0.02},${-sens * ep * 0.2} q${ep * 0.32},${-sens * ep * 0.4} ${ep * 0.52},${-sens * ep * 0.24}`} stroke={peau} strokeWidth={ep * 0.25} strokeLinecap="round" fill="none" />
        {doigt > 0 && <path d={`M${ep * 0.45},${ep * 0.02} L${ep * (0.62 + 0.5 * doigt)},${ep * 0.02}`} stroke={peau} strokeWidth={ep * 0.24} strokeLinecap="round" />}
      </g>
      <path d={`M${x0},${y0} Q${ex},${ey} ${px},${py}`} stroke={ombre} strokeWidth={ep} />
      <path d={`M${x0},${y0} Q${ex},${ey} ${px},${py}`} stroke={manche} strokeWidth={ep * 0.86} transform={`translate(${-ep * 0.05},${-ep * 0.07})`} />
      <path d={`M${px - Math.sin((g * Math.PI) / 180) * -ep * 0.36},${py - Math.cos((g * Math.PI) / 180) * ep * 0.36} L${px + Math.sin((g * Math.PI) / 180) * -ep * 0.36},${py + Math.cos((g * Math.PI) / 180) * ep * 0.36}`} stroke={ombre} strokeWidth={ep * 0.12} opacity=".55" />
    </g>;
  };

/* bras d'adulte, avec un vrai coude : l'épaule se fond dans le buste (pas de contour à cet endroit) */
export const BrasPlie: React.FC<{ epaule: P2; coude: P2; main: P2; ep?: number; manche: string; ombre: string; peau: string; angle?: number; pouce?: 1 | -1 }> = ({ epaule: S, coude: E, main: H, ep = 66, manche, ombre, peau, angle, pouce = 1 }) => {
  const m = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], p = (q: P2) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  const a1 = m(E, S, 0.42), a2 = m(E, H, 0.3), P = m(E, H, 0.72), debut = m(S, E, 0.3), g = angle ?? (Math.atan2(H[1] - E[1], H[0] - E[0]) * 180) / Math.PI, n = Math.atan2(H[1] - E[1], H[0] - E[0]) + Math.PI / 2, r = ep * 0.4;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={`M${p(P)} L${p(H)}`} stroke={peau} strokeWidth={ep * 0.56} />
    <g transform={`translate(${p(H)}) rotate(${g})`} fill={peau} stroke="none"><ellipse cx={ep * 0.18} rx={ep * 0.46} ry={ep * 0.37} /><path d={`M0,${-pouce * ep * 0.2} q${ep * 0.24},${-pouce * ep * 0.34} ${ep * 0.44},${-pouce * ep * 0.24}`} stroke={peau} strokeWidth={ep * 0.21} strokeLinecap="round" fill="none" /></g>
    <path d={`M${p(debut)} L${p(a1)} Q${p(E)} ${p(a2)} L${p(P)}`} stroke={ombre} strokeWidth={ep} />
    <path d={`M${p(S)} L${p(a1)} Q${p(E)} ${p(a2)} L${p(P)}`} stroke={manche} strokeWidth={ep * 0.88} transform={`translate(${-ep * 0.03},${-ep * 0.06})`} />
    <path d={`M${P[0] + Math.cos(n) * r},${P[1] + Math.sin(n) * r} L${P[0] - Math.cos(n) * r},${P[1] - Math.sin(n) * r}`} stroke={ombre} strokeWidth={ep * 0.1} opacity=".55" />
  </g>;
};
const HABITS = {
  lina: { t: C.jaune, o: '#E0AE24', col: '#FFDD6B' }, maman: { t: '#17877B', o: '#0D665D', col: '#2A9C8F' },
  papa: { t: '#4A6FA8', o: '#365585', col: '#5F84BD' }, noe: { t: '#EE8A3C', o: '#D06F22', col: '#F7A25E' }
};
export const habit = (q: keyof typeof HABITS) => HABITS[q];

export const Buste: React.FC<{ qui: keyof typeof HABITS; id?: string; bas?: number }> = ({ qui, id = 'c' + qui, bas = 330 }) => {
  const h = HABITS[qui], p = PEAUX[qui], enfant = qui === 'lina' || qui === 'noe', l = enfant ? 98 : qui === 'papa' ? 158 : 128, cou = enfant ? 29 : qui === 'papa' ? 42 : 31, e = enfant ? 26 : 34;
  return <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0.5"><stop offset="0" stopColor={h.col} /><stop offset=".42" stopColor={h.t} /><stop offset="1.1" stopColor={h.o} /></linearGradient></defs>
    <path d={`M${-cou},-70 H${cou} V22 Q0,${enfant ? 46 : 58} ${-cou},22Z`} fill={p.base} /><path d={`M${-cou},-70 H${cou} V-22 Q6,14 ${-cou},-30Z`} fill={p.ombre} opacity=".55" />
    <path d={`M${-cou - 8},4 C${-l * 0.62},14 ${-l * 0.94},${e} ${-l},${e + 48} C${-l - 6},${e + 120} ${-l * 0.96},${bas - 60} ${-l * 0.98},${bas} H${l * 0.98} C${l * 0.96},${bas - 60} ${l + 6},${e + 120} ${l},${e + 48} C${l * 0.94},${e} ${l * 0.62},14 ${cou + 8},4 Q0,${enfant ? 52 : 66} ${-cou - 8},4Z`} fill={`url(#${id})`} />
    <path d={`M${-cou - 8},4 Q0,${enfant ? 52 : 66} ${cou + 8},4`} stroke={h.o} strokeWidth={enfant ? 9 : 11} fill="none" strokeLinecap="round" /><path d={`M${-cou - 7},2 Q0,${enfant ? 48 : 62} ${cou + 7},2`} stroke={h.col} strokeWidth={enfant ? 6 : 7} fill="none" strokeLinecap="round" />
  </g>;
};

/* Pinpin, le doudou au crochet de la photo (public/photos/pinpin.jpg), redessiné. Repère : bas du corps (0,0), environ 210 de haut */
export const Pinpin: React.FC<{ oreille?: number; penche?: number }> = ({ oreille = 0, penche = 0 }) => {
  const b = '#CFC3B1', o = '#B5A78F';
  return <g transform={`rotate(${penche})`}>
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 20},-150) rotate(${s * 9 + oreille * s * 6})`}><path d="M-13,8 C-22,-44 -14,-88 0,-90 C14,-88 22,-44 13,8Z" fill={s > 0 ? o : b} /><path d="M-5,0 C-9,-38 -6,-68 0,-70 C6,-68 9,-38 5,0Z" fill="#EBD5C6" opacity=".8" /></g>)}
    {[-1, 1].map((s) => <g key={s}><path d={`M${s * 18},-12 Q${s * 50},-6 ${s * 62},4`} stroke={s > 0 ? o : b} strokeWidth="25" strokeLinecap="round" /><circle cx={s * 66} cy="4" r="15" fill="#F7F3EC" /></g>)}
    <path d="M-40,0 C-46,-50 -36,-92 0,-96 C36,-92 46,-50 40,0 C30,14 -30,14 -40,0Z" fill="#F0902E" /><path d="M8,-94 C38,-88 46,-48 40,0 C34,10 20,12 8,12 C24,-20 24,-60 8,-94Z" fill="#D4761B" opacity=".55" />
    <g stroke="#FBB468" strokeWidth="2.4" strokeDasharray="4 5" opacity=".75" fill="none"><path d="M-37,-18 Q0,-8 37,-18" /><path d="M-38,-36 Q0,-26 38,-36" /><path d="M-35,-54 Q0,-44 35,-54" /><path d="M-29,-72 Q0,-62 29,-72" /></g>
    {[-1, 1].map((s) => <g key={s}><path d={`M${s * 30},-72 Q${s * 56},-56 ${s * 58},-34`} stroke={s > 0 ? '#D9801F' : '#F0902E'} strokeWidth="21" strokeLinecap="round" fill="none" /><circle cx={s * 58} cy="-28" r="12.5" fill="#F7F3EC" /></g>)}
    <path d="M-46,-124 C-46,-158 -24,-172 0,-172 C24,-172 46,-158 46,-124 C46,-96 26,-84 0,-84 C-26,-84 -46,-96 -46,-124Z" fill={b} /><path d="M14,-170 C36,-164 46,-150 46,-124 C46,-100 30,-87 10,-85 C34,-104 34,-146 14,-170Z" fill={o} opacity=".6" />
    <circle cx="-17" cy="-128" r="4.6" fill="#241B1A" /><circle cx="17" cy="-128" r="4.6" fill="#241B1A" /><path d="M-7,-116 Q0,-120 7,-116 L0,-109Z M0,-109 V-101" fill="#EFA3B4" stroke="#EFA3B4" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M-24,-88 Q0,-78 24,-88" stroke="#FFF" strokeWidth="9" strokeLinecap="round" fill="none" /><path d="M10,-84 L26,-66 M10,-84 L6,-60" stroke="#FFF" strokeWidth="6" strokeLinecap="round" />
  </g>;
};
