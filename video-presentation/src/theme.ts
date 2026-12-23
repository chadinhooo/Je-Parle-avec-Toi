/* Couleurs, police et outils d'animation. Les couleurs viennent de l'appli (style.css) et de son icône. */
import { Easing, interpolate, staticFile, continueRender, delayRender } from 'remotion';

export const FPS = 30;
export const C = {
  encre: '#16181D', encre2: '#4E5561', gris: '#8A92A0', fond: '#F2F3F5', blanc: '#FFFFFF', ligne: '#D3D7DE',
  jaune: '#F7CE46', logo: '#0D7A70', logoFonce: '#08564F', logoNuit: '#063F3B',
  /* cases de l'appli : teinte + bord */
  y: ['#FFF5CC', '#D9A400'], g: ['#E3F4E1', '#2E9447'], b: ['#E1EDFF', '#2F6BD6'], o: ['#FFEBD8', '#DB7416'],
  p: ['#FDE5EE', '#D13E76'], v: ['#EEE5FA', '#7E4FC4'], r: ['#FDE2E2', '#D33636'], w: ['#FFFFFF', '#D3D7DE']
} as const;
export const POLICE = 'Atkinson';

if (typeof document !== 'undefined') {
  const h = delayRender('police Atkinson');
  Promise.all([[400, 'polices/Atkinson-400.woff2'], [700, 'polices/Atkinson-700.woff2']].map(async ([w, f]) => {
    const x = new FontFace(POLICE, `url(${staticFile(f as string)})`, { weight: String(w) }); await x.load(); document.fonts.add(x);
  })).then(() => continueRender(h));
}

/* Courbes : départ vif et arrivée très douce ; va-et-vient pour la caméra */
export const doux = Easing.bezier(0.22, 1, 0.36, 1);
export const camera = Easing.bezier(0.65, 0, 0.35, 1);
export const lent = Easing.bezier(0.45, 0, 0.55, 1);
/* v(t, début, fin, de, à, courbe) : valeur animée, t en secondes, bornée aux extrémités */
export const v = (t: number, a: number, b: number, de = 0, vers = 1, e: (x: number) => number = doux) =>
  interpolate(t, [a, b], [de, vers], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
/* suite de repères : cle(t, [[0, 1], [2, 1.4], [5, 2]]) */
export const cle = (t: number, k: [number, number][], e: (x: number) => number = camera) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return v(t, k[i - 1][0], k[i][0], k[i - 1][1], k[i][1], e);
  return k[k.length - 1][1];
};
/* ressort amorti, sans dépendre du nombre d'images : 0 → 1 avec un léger dépassement */
export const ressort = (t: number, t0: number, freq = 2.2, amorti = 0.62) => {
  const x = t - t0; if (x <= 0) return 0;
  const w = 2 * Math.PI * freq, d = w * Math.sqrt(1 - amorti * amorti);
  return 1 - Math.exp(-amorti * w * x) * (Math.cos(d * x) + (amorti * w / d) * Math.sin(d * x));
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/* petit mouvement vivant, lisse et répétable */
export const vie = (t: number, graine: number, vitesse = 1) =>
  (Math.sin(t * vitesse * 1.3 + graine * 12.9) + 0.6 * Math.sin(t * vitesse * 2.1 + graine * 78.2) + 0.35 * Math.sin(t * vitesse * 3.7 + graine * 37.7)) / 1.95;
