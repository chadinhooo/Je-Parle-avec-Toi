/* Décors illustrés : cuisine du matin, classe, chambre du soir. Repère du monde : le visage de Lina est en (0,0). */
import React from 'react';
import { Plan } from '../elements/Base';
import { vie } from '../theme';

const Dessin: React.FC<{ x: number; y: number; a: number; children: React.ReactNode; w?: number; h?: number }> = ({ x, y, a, children, w = 120, h = 92 }) =>
  <g transform={`translate(${x},${y}) rotate(${a})`}><rect x={-w / 2 + 4} y={-h / 2 + 7} width={w} height={h} rx="3" fill="#24413F" opacity=".16" /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill="#FFFDF8" /><g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4.5">{children}</g><rect x="-15" y={-h / 2 - 8} width="30" height="13" fill="#F7CE46" opacity=".85" transform="rotate(-4)" /></g>;

export const Cuisine: React.FC<{ t: number; soleil?: number; flou?: number }> = ({ t, soleil = 1, flou = 5 }) => {
  const s = soleil, br = vie(t, 1, 0.5) * 5;
  return <>
    <defs>
      <linearGradient id="mur" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stopColor="#F3EFDF" /><stop offset=".4" stopColor="#DCE8E2" /><stop offset="1" stopColor="#B7CECA" /></linearGradient>
      <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE1EE" /><stop offset=".7" stopColor="#FFF0CF" /><stop offset="1" stopColor="#FFE3AE" /></linearGradient>
      <radialGradient id="halo"><stop offset="0" stopColor="#FFF6DC" stopOpacity="1" /><stop offset=".35" stopColor="#FFE9B4" stopOpacity=".7" /><stop offset="1" stopColor="#FFE9B4" stopOpacity="0" /></radialGradient>
      <linearGradient id="rayon" x1="0" y1="0" x2="1" y2=".55"><stop offset="0" stopColor="#FFF0C4" stopOpacity=".78" /><stop offset="1" stopColor="#FFF0C4" stopOpacity="0" /></linearGradient>
      <linearGradient id="plan-t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E9BE8C" /><stop offset=".45" stopColor="#D9A772" /><stop offset="1" stopColor="#B98552" /></linearGradient>
    </defs>
    <Plan d={0.55} flou={flou * 0.75}>
      <rect x="-2600" y="-2200" width="5200" height="4400" fill="url(#mur)" />
      {/* fenêtre */}
      <g transform="translate(-660,-270)">
        <rect x="-275" y="-385" width="550" height="720" rx="10" fill="#FFFFFF" /><rect x="-250" y="-360" width="500" height="670" fill="url(#ciel)" />
        <clipPath id="vitre"><rect x="-250" y="-360" width="500" height="670" /></clipPath>
        <g clipPath="url(#vitre)"><circle cx="40" cy="60" r="270" fill="url(#halo)" opacity={0.3 + 0.7 * s} /><path d="M-260,190 Q-120,110 20,170 T270,130 V330 H-260Z" fill="#9CCB9E" /><path d="M-260,240 Q-80,190 80,230 T270,210 V330 H-260Z" fill="#7FB98A" />
          <g transform={`rotate(${br * 0.25} -170 300)`}><path d="M-182,320 L-172,60 L-158,60 L-150,320Z" fill="#8A6446" />{[[-215, 40, 72], [-140, 0, 86], [-80, 50, 66], [-170, -50, 70], [-110, 90, 60], [-220, 100, 56]].map(([x, y, r], i) => <circle key={i} cx={x + br * (i % 2 ? 0.6 : 1)} cy={y} r={r} fill={i % 2 ? '#6FAE7D' : '#82BE8C'} />)}</g></g>
        <rect x="-9" y="-360" width="18" height="670" fill="#FFF" /><rect x="-250" y="-55" width="500" height="16" fill="#FFF" /><rect x="-300" y="322" width="600" height="30" rx="6" fill="#FFF" /><rect x="-300" y="350" width="600" height="8" fill="#A9C2BD" opacity=".6" />
        <g transform="translate(170,322)"><path d="M-30,-58 H30 L22,0 H-22Z" fill="#E0814A" />{[-34, -14, 8, 30].map((a, i) => <path key={i} d={`M0,-58 Q${a * 1.4},-104 ${a * 2},${-132 + Math.abs(a)}`} stroke="#4E9A63" strokeWidth="13" strokeLinecap="round" fill="none" />)}</g>
      </g>
      {/* soleil posé sur le mur */}
      <g opacity={0.75 * s} fill="#FFF4CE"><path d="M150,-560 L420,-520 L420,-250 L150,-300Z" /><path d="M440,-517 L690,-480 L690,-205 L440,-246Z" /><path d="M150,-282 L420,-232 L420,10 L150,-50Z" /><path d="M440,-228 L690,-187 L690,60 L440,14Z" /></g>
      {/* dessins d'enfant */}
      <Dessin x={262} y={-395} a={-4}><circle cx="-30" cy="-16" r="13" stroke="#F0A92B" /><path d="M-30,-38 v-3 M-52,-16 h-3 M-8,-16 h3 M-46,-32 l-3,-3 M-14,-32 l3,-3" stroke="#F0A92B" /><path d="M14,28 V2 L32,-14 L50,2 V28Z" stroke="#D3493F" /><path d="M-54,30 H54" stroke="#4CA05A" /></Dessin>
      <Dessin x={430} y={-352} a={5} w={104} h={126}><circle cx="-16" cy="-18" r="12" stroke="#7E4FC4" /><path d="M-16,-6 V20 M-32,4 H0 M-16,20 L-28,42 M-16,20 L-4,42" stroke="#7E4FC4" /><circle cx="24" cy="2" r="8" stroke="#2F6BD6" /><path d="M24,10 V26 M0,4 L14,16 M24,26 L16,42 M24,26 L32,42" stroke="#2F6BD6" /></Dessin>
      {/* étagère */}
      <g transform="translate(900,-330)"><rect x="-250" y="0" width="560" height="20" rx="5" fill="#C99A66" /><rect x="-250" y="20" width="560" height="9" fill="#6E8E89" opacity=".4" />
        <path d="M-205,0 C-228,-44 -222,-62 -205,-66 H-125 C-108,-62 -102,-44 -125,0Z" fill="#17877B" /><rect x="-70" y="-92" width="62" height="92" rx="9" fill="#F4F7F6" /><rect x="-76" y="-104" width="74" height="17" rx="6" fill="#C99A66" /><rect x="16" y="-66" width="54" height="66" rx="8" fill="#F2C66D" /><rect x="10" y="-77" width="66" height="15" rx="6" fill="#C99A66" /><path d="M120,0 L112,-54 H176 L168,0Z" fill="#FFF" />{[-38, -12, 16, 40].map((a, i) => <path key={i} d={`M144,-54 Q${144 + a},-100 ${144 + a * 1.9},${-116 + Math.abs(a) * 0.7}`} stroke="#5DA772" strokeWidth="12" strokeLinecap="round" fill="none" />)}</g>
      {/* suspension */}
      <g transform={`translate(60,-760) rotate(${vie(t, 5, 0.4) * 0.5})`}><path d="M0,-1500 V0" stroke="#3E5753" strokeWidth="6" /><path d="M-120,70 C-116,-6 -60,-38 0,-38 C60,-38 116,-6 120,70Z" fill="#17877B" /><path d="M-120,70 H120" stroke="#0D665D" strokeWidth="9" strokeLinecap="round" /><circle cy="78" r="26" fill="#FFF3CB" /></g>
    </Plan>
    <Plan d={0.72} flou={flou * 0.55}>
      <rect x="-2600" y="120" width="5200" height="30" rx="4" fill="#F4F1EA" /><rect x="-2600" y="150" width="5200" height="1800" fill="#8FB3AC" />
      {Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${-2100 + i * 300},176)`}><rect width="278" height="520" rx="8" fill="#9DBFB8" /><rect x="110" y="26" width="58" height="9" rx="4" fill="#5F837C" /></g>)}
      <g transform="translate(-300,120)"><path d="M-52,0 C-64,-34 -56,-78 -36,-86 H36 C56,-78 64,-34 52,0Z" fill="#E45B4A" /><path d="M50,-60 q30,-6 34,-34" stroke="#E45B4A" strokeWidth="13" fill="none" strokeLinecap="round" /><path d="M-36,-90 q36,-54 72,0" stroke="#37424B" strokeWidth="9" fill="none" /><rect x="-14" y="-98" width="28" height="13" rx="6" fill="#37424B" /></g>
      <g transform="translate(980,120)"><rect x="-90" y="-104" width="180" height="104" rx="14" fill="#F7F4EE" /><rect x="-62" y="-104" width="50" height="13" rx="5" fill="#5F6B72" /><rect x="14" y="-104" width="50" height="13" rx="5" fill="#5F6B72" /><circle cx="62" cy="-34" r="10" fill="#B9C2C4" /></g>
    </Plan>
  </>;
};
/* Lumière du matin, par-dessus tout */
export const Rayons: React.FC<{ t: number; k: number }> = ({ t, k }) => <Plan d={1.1}>
  <g style={{ mixBlendMode: 'soft-light' }} opacity={k}><path d="M-1500,-900 L-560,-640 L1100,560 L1100,1200 L-300,1200 L-1500,300Z" fill="url(#rayon)" style={{ filter: 'blur(30px)' }} /></g>
  <g fill="#FFF6D8">{Array.from({ length: 34 }, (_, i) => { const p = (i * 0.618) % 1, q = (i * 0.377) % 1; const x = -760 + p * 1300 + vie(t, i, 0.22) * 44, y = -480 + q * 760 + ((t * (5 + (i % 5) * 2) + i * 40) % 120) * -1 + 60 + vie(t, i + 9, 0.3) * 22; return <circle key={i} cx={x} cy={y} r={1.4 + (i % 4) * 0.8} opacity={k * (0.25 + 0.5 * Math.abs(vie(t, i + 3, 0.6)))} />; })}</g>
</Plan>;

export const Table: React.FC<{ y?: number }> = ({ y = 262 }) => <g>
  <rect x="-2600" y={y} width="5200" height="2200" rx="26" fill="url(#plan-t)" /><rect x="-2600" y={y} width="5200" height="9" rx="4" fill="#F6D9AF" opacity=".85" />
  <g stroke="#A97645" strokeWidth="3" fill="none" opacity=".28" strokeLinecap="round"><path d={`M-1200,${y + 120} C-700,${y + 104} -300,${y + 138} 200,${y + 118} S900,${y + 128} 1300,${y + 112}`} /><path d={`M-900,${y + 300} C-500,${y + 318} -100,${y + 286} 420,${y + 306} S1000,${y + 292} 1400,${y + 312}`} /><path d={`M-1300,${y + 520} C-600,${y + 500} 0,${y + 540} 700,${y + 512}`} /><path d={`M-700,${y + 760} C-200,${y + 740} 300,${y + 780} 900,${y + 752}`} /></g>
</g>;
/* Verre : niveau d'eau 0..1. Repère : centre du pied */
export const Verre: React.FC<{ eau?: number; t?: number }> = ({ eau = 0, t = 0 }) => { const h = 118, n = -8 - (h - 26) * eau, b = Math.sin(t * 9) * 2.2 * (eau > 0 && eau < 1 ? 1 : 0), L = (y: number) => 31 + (-y / h) * 9; return <g>
  <ellipse cx="22" cy="5" rx="66" ry="9" fill="#6B4322" opacity=".22" /><path d={`M-40,${-h} L-31,0 Q0,7 31,0 L40,${-h}Z`} fill="#EAF6FA" opacity=".42" />
  {eau > 0.01 && <><path d={`M${-L(n) + 4},${n + b} L-27,-5 Q0,2 27,-5 L${L(n) - 4},${n - b}Z`} fill="#8CCBEA" opacity=".85" /><ellipse cy={n} rx={L(n) - 4} ry="5" fill="#BFE5F6" /></>}
  <path d={`M-40,${-h} L-31,0 Q0,7 31,0 L40,${-h}`} stroke="#FFFFFF" strokeWidth="4" fill="none" opacity=".9" strokeLinejoin="round" /><ellipse cy={-h} rx="40" ry="6" fill="none" stroke="#fff" strokeWidth="4" opacity=".9" /><path d={`M-27,${-h + 18} L-22,-20`} stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".65" /></g>; };
export const Bol: React.FC = () => <g><ellipse cx="20" cy="6" rx="104" ry="13" fill="#6B4322" opacity=".22" /><path d="M-86,-52 C-80,-6 -44,4 0,4 C44,4 80,-6 86,-52Z" fill="#FFFFFF" /><path d="M20,3 C56,0 80,-10 86,-52 H56 C54,-24 44,-8 20,3Z" fill="#CFE0DE" /><ellipse cy="-52" rx="86" ry="15" fill="#F3F7F6" /><ellipse cy="-50" rx="74" ry="11" fill="#FFF3DC" />{[[-44, -52], [-20, -47], [6, -54], [30, -48], [52, -52], [-4, -46]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7.5" fill={['#E5484D', '#F28C28', '#F7CE46', '#4CAF50', '#3D7FE0', '#9A6AD6'][i]} />)}</g>;
/* Carafe d'eau */
export const Carafe: React.FC<{ n?: number; ombre?: number }> = ({ n = 0.7, ombre = 1 }) => <g><ellipse cx="24" cy="6" rx="84" ry="10" fill="#6B4322" opacity={0.2 * ombre} /><path d="M-52,0 C-62,-60 -34,-110 -30,-168 H30 C34,-110 62,-60 52,0 Q0,9 -52,0Z" fill="#E4F3F8" opacity=".5" /><path d={`M${-45 + n * 6},${-110 * n} L-49,-4 Q0,4 49,-4 L${45 - n * 6},${-110 * n}Z`} fill="#8CCBEA" opacity=".8" /><path d="M-52,0 C-62,-60 -34,-110 -30,-168 H30 C34,-110 62,-60 52,0 Q0,9 -52,0Z" stroke="#fff" strokeWidth="4.5" fill="none" opacity=".95" /><path d="M32,-148 C84,-150 92,-60 52,-44" stroke="#fff" strokeWidth="9" fill="none" opacity=".9" strokeLinecap="round" /></g>;
