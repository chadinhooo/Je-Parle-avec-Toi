/* Têtes des personnages, dessinées en vectoriel. Repère : centre du visage (0,0), visage d'environ 200 × 220.
   « tete » [-1..1, -1..1] tourne la tête par parallaxe : les traits glissent plus que le crâne, le nez plus que les yeux. */
import React from 'react';
import { C } from '../theme';

export type Expr = {
  tete?: [number, number]; regard?: [number, number]; penche?: number;
  cligne?: number; bouche?: number; sourire?: number; sourcils?: number; rose?: number;
};
type Peau = { base: string; ombre: string; nez: string; joue: string };
export const PEAUX: Record<string, Peau> = {
  lina: { base: '#EFB991', ombre: '#D9966B', nez: '#D48C62', joue: '#E9836B' },
  maman: { base: '#E9AF86', ombre: '#CF8B62', nez: '#C98259', joue: '#DF7E66' },
  papa: { base: '#E3A67C', ombre: '#C58358', nez: '#BD7A50', joue: '#D4775C' },
  noe: { base: '#9A6242', ombre: '#7C4A2F', nez: '#74432A', joue: '#B4583F' }
};
export const CHEV = { lina: '#46291F', linaL: '#6B4131', maman: '#3A221B', mamanL: '#5A372B', papa: '#33241E', papaL: '#4E392F', noe: '#231A18', noeL: '#3B2C28' };

const VISAGE = {
  enfant: 'M-97,-14 C-99,-84 -58,-116 0,-116 C58,-116 99,-84 97,-14 C96,8 98,22 92,42 C82,80 44,100 0,100 C-44,100 -82,80 -92,42 C-98,22 -96,8 -97,-14Z',
  adulte: 'M-86,-22 C-88,-92 -52,-122 0,-122 C52,-122 88,-92 86,-22 C85,6 86,26 79,52 C68,92 34,118 0,118 C-34,118 -68,92 -79,52 C-86,26 -85,6 -86,-22Z'
};

const Oeil: React.FC<{ x: number; y: number; s: number; cligne: number; rx: number; ry: number; joie: number }> = ({ x, y, s, cligne, rx, ry, joie }) => {
  const o = Math.max(0.06, (1 - cligne) * (1 - joie * 0.12));
  if (joie > 0.72 && cligne < 0.9) /* franc sourire : l'œil devient un arc */
    return <path d={`M${x - rx * 1.45},${y + ry * 0.42} Q${x},${y - ry * 1.15} ${x + rx * 1.45},${y + ry * 0.42}`} stroke="#241B1A" strokeWidth="5.4" strokeLinecap="round" fill="none" />;
  return <g transform={`translate(${x},${y})`}>
    {cligne < 0.86 ? <><ellipse rx={rx} ry={ry * o} fill="#241B1A" /><circle cx={rx * 0.32} cy={-ry * 0.36 * o} r={rx * 0.3 * Math.min(1, o * 1.2)} fill="#fff" opacity=".92" /></>
      : <path d={`M${-rx * 1.25},0 Q0,${ry * 0.55} ${rx * 1.25},0`} stroke="#241B1A" strokeWidth="4.4" strokeLinecap="round" fill="none" />}
    <path d={`M${s * -rx * 0.9},${-ry * 0.8 * o} q${s * -4},-3 ${s * -7.5},-2.5`} stroke="#241B1A" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85" />
  </g>;
};

/* sourire −0,4..1 ; bouche = ouverture 0..1 */
const Bouche: React.FC<{ y: number; l: number; sourire: number; bouche: number; couleur: string }> = ({ y, l, sourire, bouche, couleur }) => {
  const w = l * (0.66 + 0.5 * Math.max(0, sourire)) * (1 - bouche * 0.12), c = sourire * l * 0.52, coin = -Math.max(0, sourire) * l * 0.13;
  if (bouche < 0.04) return <path d={`M${-w},${y + coin} Q0,${y + c} ${w},${y + coin}`} stroke={couleur} strokeWidth="5" strokeLinecap="round" fill="none" />;
  const h = l * (0.2 + 1.1 * bouche), id = `b${Math.round(y * 7)}${Math.round(w * 10)}${Math.round(h * 10)}`;
  const d = `M${-w},${y + coin} Q0,${y + c * 0.38} ${w},${y + coin} Q${w * 0.86},${y + h * 0.98 + c * 0.2} 0,${y + h + c * 0.28} Q${-w * 0.86},${y + h * 0.98 + c * 0.2} ${-w},${y + coin}Z`;
  return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill="#6E2430" stroke="#6E2430" strokeWidth="4" strokeLinejoin="round" /><g clipPath={`url(#${id})`}><ellipse cx="0" cy={y + h + c * 0.34} rx={w * 0.66} ry={h * 0.46} fill="#E27A78" />{sourire > 0.3 ? <path d={`M${-w},${y + coin - 4} Q0,${y + c * 0.38 - 4} ${w},${y + coin - 4} L${w * 0.9},${y + coin + 5} Q0,${y + c * 0.38 + 9} ${-w * 0.9},${y + coin + 5}Z`} fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" /> : null}</g></g>;
};

export const Tete: React.FC<{ qui: 'lina' | 'maman' | 'papa' | 'noe'; e?: Expr; id?: string }> = ({ qui, e = {}, id = qui }) => {
  const { tete = [0, 0], regard = [0, 0], penche = 0, cligne = 0, bouche = 0, sourire = 0.35, sourcils = 0, rose = 0.5 } = e;
  const p = PEAUX[qui], enfant = qui === 'lina' || qui === 'noe', [hx, hy] = tete, fx = hx * 24, fy = hy * 14;
  const ex = enfant ? 41 : 34, ey = enfant ? 14 : 2, rx = enfant ? 9.4 : 7.4, ry = enfant ? 12 : 9.4, by = enfant ? 56 : 54, joie = Math.max(0, (sourire - 0.62) / 0.38);
  const cote = (s: number) => s * ex * (1 - Math.max(0, s * hx) * 0.16) + fx; /* l'œil du côté tourné se rapproche */
  const ch = CHEV[qui], chl = CHEV[`${qui}L` as keyof typeof CHEV];
  const trait = { stroke: chl, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, opacity: 0.75 };
  return <g transform={`rotate(${penche})`}>
    <defs>
      <linearGradient id={`${id}-p`} x1="0" y1="0" x2="1" y2="0.45"><stop offset="0" stopColor={p.base} /><stop offset=".45" stopColor={p.base} /><stop offset="1.25" stopColor={p.ombre} /></linearGradient>
      <linearGradient id={`${id}-c`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={chl} /><stop offset=".55" stopColor={ch} /></linearGradient>
      <radialGradient id={`${id}-j`}><stop offset="0" stopColor={p.joue} stopOpacity=".55" /><stop offset="1" stopColor={p.joue} stopOpacity="0" /></radialGradient>
      <clipPath id={`${id}-v`}><path d={VISAGE[enfant ? 'enfant' : 'adulte']} /></clipPath>
    </defs>
    {/* cheveux derrière */}
    {qui === 'lina' && <g transform={`translate(${-hx * 7},${-hy * 4})`}>
      <g fill={`url(#${id}-c)`}><circle cx="-80" cy="-118" r="42" /><circle cx="80" cy="-118" r="42" /><path d="M-116,8 C-126,-92 -70,-138 0,-138 C70,-138 126,-92 116,8 C118,52 112,84 88,96 C70,104 62,90 60,80 L-60,80 C-62,90 -70,104 -88,96 C-112,84 -118,52 -116,8Z" /></g>
      <path d="M-104,-134 q14,-18 34,-14 M58,-140 q20,-10 36,6 M-98,-112 q10,12 26,12 M66,-104 q18,4 32,-10" {...trait} /></g>}
    {qui === 'maman' && <g transform={`translate(${-hx * 8},${-hy * 4})`} fill={`url(#${id}-c)`}><circle cx="62" cy="-138" r="42" /><path d="M-103,14 C-116,-96 -64,-146 0,-146 C64,-146 116,-96 103,14 C105,64 100,104 78,112 C62,116 56,100 54,88 L-54,88 C-56,100 -62,116 -78,112 C-100,104 -105,64 -103,14Z" /><path d="M36,-150 q20,-22 48,-10 M44,-124 q18,12 40,4" {...trait} /></g>}
    {qui === 'papa' && <path transform={`translate(${-hx * 6},${-hy * 3})`} d="M-94,4 C-108,-100 -62,-146 4,-146 C68,-146 108,-98 94,4Z" fill={`url(#${id}-c)`} />}
    {qui === 'noe' && <g transform={`translate(${-hx * 6},${-hy * 3})`} fill={ch}>{[[-92, -40, 26], [-98, -72, 28], [-78, -104, 32], [-46, -128, 34], [-6, -138, 36], [36, -132, 34], [72, -108, 32], [96, -76, 28], [94, -42, 26], [0, -92, 88]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>}
    {/* oreilles */}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * (enfant ? 97 : 87) - hx * 9},${enfant ? 14 : 4})`}><ellipse rx="15" ry="21" fill={s > 0 ? p.ombre : p.base} /><path d={`M${s * 4},-9 q${-s * 9},8 ${-s * 1},17`} stroke={p.nez} strokeWidth="3.4" fill="none" strokeLinecap="round" />{qui === 'maman' && <circle cx={s * 1} cy="25" r="5.5" fill={C.jaune} />}</g>)}
    {/* visage */}
    <path d={VISAGE[enfant ? 'enfant' : 'adulte']} fill={`url(#${id}-p)`} />
    <g clipPath={`url(#${id}-v)`}>
      <path d={`M-120,-130 H120 V${enfant ? -52 : -58} Q0,${enfant ? -8 : -30} -120,${enfant ? -52 : -58}Z`} transform={`translate(${fx * 0.5},${fy * 0.6})`} fill={p.ombre} opacity=".42" />
      {[-1, 1].map((s) => <ellipse key={s} cx={cote(s) + s * 19} cy={ey + 28 + fy} rx="27" ry="19" fill={`url(#${id}-j)`} opacity={0.35 + rose * 0.65} />)}
      {qui === 'papa' && <path transform={`translate(${fx * 0.7},${fy * 0.7})`} d="M-104,-6 C-82,24 -66,30 -44,32 C-20,30 -14,40 0,40 C14,40 20,30 44,32 C66,30 82,24 104,-6 L108,130 H-108Z" fill={ch} opacity=".94" />}
    </g>
    {/* traits */}
    <g transform={`translate(0,${fy})`}>
      <path d={`M${fx * 1.42 - 7},${enfant ? 33 : 27} q7,${enfant ? 7 : 9} 14,0`} stroke={p.nez} strokeWidth="5.5" fill="none" strokeLinecap="round" />
      {qui === 'papa' && <path d={`M${fx - 25},46 Q${fx},${38} ${fx + 25},46 L${fx + 22},${64 + bouche * 26 + sourire * 8} Q${fx},${76 + bouche * 30 + sourire * 10} ${fx - 22},${64 + bouche * 26 + sourire * 8}Z`} fill={p.base} opacity="0" />}
      <g transform={`translate(${fx * 1.08},0)`}><Bouche y={by} l={enfant ? 27 : 26} sourire={sourire} bouche={bouche} couleur={qui === 'papa' ? '#E8B49A' : qui === 'noe' ? '#4B241A' : '#9A4337'} /></g>
      {[-1, 1].map((s) => <Oeil key={s} s={-s} x={cote(s) + regard[0] * 5} y={ey + regard[1] * 4} rx={rx} ry={ry} cligne={cligne} joie={joie} />)}
      {[-1, 1].map((s) => { const x = cote(s) + s * 1.5, y = ey - (enfant ? 35 : 28) - sourcils * 8; return <path key={s} d={`M${x + s * 15},${y + 5 - sourcils} Q${x + s * 5},${y - 6 - sourcils * 3} ${x - s * 14},${y - 1.5 - sourcils * 1.5}`} stroke={ch} strokeWidth={enfant ? 5.6 : 6.2} fill="none" strokeLinecap="round" opacity=".92" />; })}
      {qui === 'papa' && <g stroke="#1F2329" strokeWidth="4.6" fill="rgba(255,255,255,.14)">{[-1, 1].map((s) => <rect key={s} x={cote(s) - 24} y={ey - 19} width="48" height="40" rx="17" />)}<path d={`M${cote(-1) + 24},${ey - 3} Q${fx},${ey - 9} ${cote(1) - 24},${ey - 3}`} fill="none" /></g>}
    </g>
    {/* cheveux devant */}
    {qui === 'lina' && <g transform={`translate(${fx * 0.42},${fy * 0.35})`}><path d="M-109,8 C-114,-88 -70,-133 0,-133 C70,-133 114,-88 109,8 C104,-20 97,-38 84,-54 C66,-38 40,-32 14,-40 C-12,-30 -48,-32 -78,-56 C-94,-40 -103,-20 -109,8Z" fill={`url(#${id}-c)`} /><g fill="#0D7A70"><ellipse cx="-66" cy="-107" rx="17" ry="9.5" transform="rotate(-38 -66 -107)" /><ellipse cx="66" cy="-107" rx="17" ry="9.5" transform="rotate(38 66 -107)" /></g><path d="M-62,-98 C-40,-116 -14,-120 8,-118 M-84,-74 C-78,-86 -70,-94 -60,-100 M34,-112 C52,-106 66,-96 76,-84" {...trait} /></g>}
    {qui === 'maman' && <g transform={`translate(${fx * 0.4},${fy * 0.35})`}><path d="M-98,20 C-110,-90 -62,-141 4,-141 C68,-141 110,-92 98,20 C96,-20 88,-46 70,-66 C40,-58 -6,-66 -36,-94 C-54,-64 -88,-40 -98,20Z" fill={`url(#${id}-c)`} /><path d="M-30,-112 C-4,-88 34,-78 66,-84 M-74,-70 C-66,-92 -52,-108 -34,-118 M10,-126 C40,-122 62,-108 76,-88" {...trait} /></g>}
    {qui === 'papa' && <g transform={`translate(${fx * 0.4},${fy * 0.35})`}><path d="M-92,-20 C-104,-104 -62,-147 6,-147 C70,-147 104,-104 92,-20 C88,-48 80,-64 66,-76 C36,-66 -14,-70 -44,-92 C-58,-74 -84,-58 -92,-20Z" fill={`url(#${id}-c)`} /><path d="M-36,-110 C-8,-90 30,-86 62,-94 M-72,-84 C-66,-104 -52,-118 -34,-126" {...trait} /></g>}
    {qui === 'noe' && <g transform={`translate(${fx * 0.4},${fy * 0.3})`} fill={ch}><path d="M-86,-70 C-80,-128 80,-128 86,-70 C60,-96 -60,-96 -86,-70Z" />{[[-80, -66, 20], [-58, -80, 22], [-30, -88, 22], [0, -90, 22], [30, -88, 22], [58, -80, 22], [80, -66, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}<g fill="none" stroke={chl} strokeWidth="4.5" strokeLinecap="round" opacity=".7">{[[-64, -104], [-30, -120], [8, -124], [44, -114], [74, -92]].map(([x, y], i) => <path key={i} d={`M${x - 8},${y} a9,9 0 0 1 16,2`} />)}</g></g>}
  </g>;
};
