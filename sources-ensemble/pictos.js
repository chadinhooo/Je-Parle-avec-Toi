/* ---------- Pictogrammes dessinés pour l'appli (aucune licence tierce) ----------
   Grille 64×64, trait d'encre arrondi, aplats de couleur. PICTO(id) → <svg>. */

const PICTO = (() => {
  const K = '#1F2329', W = '#FFFFFF', SK = '#F5C9A4', HB = '#6B4A35', HD = '#2E2725', HY = '#E7B64A', HG = '#C9CED6',
    R = '#E5484D', O = '#F28C28', Y = '#F7CE46', G = '#4CAF50', GD = '#2F8A4E', B = '#3D7FE0', LB = '#A9D3F5', P = '#9A6AD6',
    PK = '#F59AB8', BR = '#A8683A', BB = '#E3B072', CR = '#FFF4DA', GY = '#C8CDD5', DK = '#545B66', SB = '#DCEFFC';
  const n = ' stroke="none"';
  const c = (x, y, r, f = W, k = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${k}/>`;
  const e = (x, y, rx, ry, f = W, k = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${k}/>`;
  const r = (x, y, w, h, rr, f = W, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${f}"${k}/>`;
  const p = (d, f = 'none', k = '') => `<path d="${d}" fill="${f}"${k}/>`;
  const g = (t, inner, k = '') => `<g transform="${t}"${k}>${inner}</g>`;
  const dot = (x, y, rr = 1.9) => c(x, y, rr, K, n);
  const thick = (inner, w = 4) => `<g stroke-width="${w}">${inner}</g>`;

  /* ---------- Éléments réutilisables ---------- */
  function face(cx, cy, Rr, mood, fill) {
    const ex = Rr * 0.36, ey = cy - Rr * 0.1, er = Math.max(1.5, Rr * 0.09), m = cy + Rr * 0.36;
    const eyes = dot(cx - ex, ey, er) + dot(cx + ex, ey, er);
    const arc = (y1, y2, w = 0.36) => p(`M${cx - Rr * w} ${y1} Q${cx} ${y2} ${cx + Rr * w} ${y1}`);
    const brow = (o, i) => p(`M${cx - ex - Rr * 0.2} ${ey - Rr * 0.3 + o} L${cx - ex + Rr * 0.16} ${ey - Rr * 0.3 + i} M${cx + ex + Rr * 0.2} ${ey - Rr * 0.3 + o} L${cx + ex - Rr * 0.16} ${ey - Rr * 0.3 + i}`);
    const lid = (dy) => p(`M${cx - ex - Rr * 0.15} ${ey} q${Rr * 0.15} ${dy} ${Rr * 0.3} 0 M${cx + ex - Rr * 0.15} ${ey} q${Rr * 0.15} ${dy} ${Rr * 0.3} 0`);
    const wav = p(`M${cx - Rr * 0.34} ${m} q${Rr * 0.17} -${Rr * 0.14} ${Rr * 0.34} 0 q${Rr * 0.17} ${Rr * 0.14} ${Rr * 0.34} 0`);
    const big = (rr) => c(cx - ex, ey, rr) + c(cx + ex, ey, rr) + dot(cx - ex, ey, rr * 0.45) + dot(cx + ex, ey, rr * 0.45);
    const base = (f) => c(cx, cy, Rr, f || fill || SK);
    switch (mood) {
      case 'happy': return base() + eyes + arc(m - Rr * 0.1, m + Rr * 0.3) + c(cx - Rr * 0.6, cy + Rr * 0.18, Rr * 0.11, PK, n) + c(cx + Rr * 0.6, cy + Rr * 0.18, Rr * 0.11, PK, n);
      case 'sad': return base() + eyes + arc(m + Rr * 0.14, m - Rr * 0.16) + brow(Rr * 0.08, -Rr * 0.1) + p(`M${cx + ex + Rr * 0.05} ${ey + Rr * 0.18} q-${Rr * 0.06} ${Rr * 0.14} 0 ${Rr * 0.2} q${Rr * 0.06} -${Rr * 0.06} 0 -${Rr * 0.2}Z`, LB);
      case 'angry': return base('#F6A79C') + eyes + brow(-Rr * 0.1, Rr * 0.1) + arc(m + Rr * 0.08, m - Rr * 0.1, 0.3);
      case 'scared': return base() + big(Rr * 0.16) + brow(-Rr * 0.12, -Rr * 0.04) + e(cx, m + Rr * 0.04, Rr * 0.14, Rr * 0.18, '#8A2A2F');
      case 'tired': return base() + p(`M${cx - ex - Rr * 0.16} ${ey} h${Rr * 0.32} M${cx + ex - Rr * 0.16} ${ey} h${Rr * 0.32}`) + lid(Rr * 0.12) + e(cx, m + Rr * 0.02, Rr * 0.1, Rr * 0.08, '#8A2A2F');
      case 'calm': return base() + lid(Rr * 0.14) + arc(m - Rr * 0.06, m + Rr * 0.16, 0.26);
      case 'surprised': return base() + big(Rr * 0.13) + brow(-Rr * 0.16, -Rr * 0.16) + c(cx, m + Rr * 0.04, Rr * 0.14, '#8A2A2F');
      case 'sick': return base('#CFE8B4') + lid(Rr * 0.1) + wav + c(cx + Rr * 0.62, cy - Rr * 0.5, Rr * 0.08, LB, n);
      case 'worried': return base() + eyes + brow(Rr * 0.1, -Rr * 0.1) + wav;
      case 'pain': return base() + p(`M${cx - ex - Rr * 0.16} ${ey - Rr * 0.12} l${Rr * 0.24} ${Rr * 0.12} l-${Rr * 0.24} ${Rr * 0.12} M${cx + ex + Rr * 0.16} ${ey - Rr * 0.12} l-${Rr * 0.24} ${Rr * 0.12} l${Rr * 0.24} ${Rr * 0.12}`) + r(cx - Rr * 0.32, m - Rr * 0.1, Rr * 0.64, Rr * 0.24, Rr * 0.1, W) + p(`M${cx - Rr * 0.32} ${m + Rr * 0.02} h${Rr * 0.64}`);
      case 'yum': return base() + lid(-Rr * 0.14) + arc(m - Rr * 0.12, m + Rr * 0.26) + e(cx + Rr * 0.12, m + Rr * 0.12, Rr * 0.1, Rr * 0.08, '#F07C8E');
      case 'open': return base() + eyes + e(cx, m + Rr * 0.02, Rr * 0.2, Rr * 0.16, '#8A2A2F');
      case 'proud': return base() + lid(-Rr * 0.14) + arc(m - Rr * 0.12, m + Rr * 0.28) + c(cx - Rr * 0.6, cy + Rr * 0.18, Rr * 0.11, PK, n) + c(cx + Rr * 0.6, cy + Rr * 0.18, Rr * 0.11, PK, n);
      case 'frustrated': return base('#F8BFA9') + eyes + brow(-Rr * 0.06, Rr * 0.1) + r(cx - Rr * 0.34, m - Rr * 0.12, Rr * 0.68, Rr * 0.26, Rr * 0.08, W) + p(`M${cx - Rr * 0.34} ${m + Rr * 0.01} l${Rr * 0.11} -${Rr * 0.1} l${Rr * 0.11} ${Rr * 0.1} l${Rr * 0.11} -${Rr * 0.1} l${Rr * 0.12} ${Rr * 0.1} l${Rr * 0.11} -${Rr * 0.1} l${Rr * 0.12} ${Rr * 0.1}`, 'none', ' stroke-width="1.6"');
      case 'excited': return base() + big(Rr * 0.13) + p(`M${cx - Rr * 0.4} ${m - Rr * 0.12} Q${cx} ${m + Rr * 0.5} ${cx + Rr * 0.4} ${m - Rr * 0.12}Z`, '#8A2A2F') + e(cx, m + Rr * 0.16, Rr * 0.14, Rr * 0.07, '#F07C8E', n);
      case 'bored': return base() + eyes + p(`M${cx - ex - Rr * 0.18} ${ey - Rr * 0.08} h${Rr * 0.36} M${cx + ex - Rr * 0.18} ${ey - Rr * 0.08} h${Rr * 0.36}`) + p(`M${cx - Rr * 0.2} ${m + Rr * 0.04} h${Rr * 0.4}`);
      case 'disappointed': return base() + dot(cx - ex, ey + Rr * 0.1, er) + dot(cx + ex, ey + Rr * 0.1, er) + brow(Rr * 0.02, -Rr * 0.04) + arc(m + Rr * 0.1, m - Rr * 0.06, 0.24);
      case 'embarrassed': return base() + lid(Rr * 0.12) + wav + e(cx - Rr * 0.58, cy + Rr * 0.16, Rr * 0.2, Rr * 0.11, '#F3889F', n) + e(cx + Rr * 0.58, cy + Rr * 0.16, Rr * 0.2, Rr * 0.11, '#F3889F', n);
      case 'shy': return base() + dot(cx - ex - Rr * 0.08, ey + Rr * 0.1, er) + dot(cx + ex - Rr * 0.08, ey + Rr * 0.1, er) + arc(m, m + Rr * 0.1, 0.18) + c(cx - Rr * 0.6, cy + Rr * 0.18, Rr * 0.13, '#F3889F', n) + c(cx + Rr * 0.6, cy + Rr * 0.18, Rr * 0.13, '#F3889F', n);
      case 'disgusted': return base('#DDEBC2') + p(`M${cx - ex - Rr * 0.16} ${ey} l${Rr * 0.28} -${Rr * 0.06} M${cx + ex + Rr * 0.16} ${ey} l-${Rr * 0.28} -${Rr * 0.06}`) + arc(m + Rr * 0.06, m - Rr * 0.08, 0.3) + e(cx, m + Rr * 0.16, Rr * 0.12, Rr * 0.14, '#F07C8E');
      case 'stressed': return base() + eyes + brow(Rr * 0.1, -Rr * 0.1) + wav + drop(cx + Rr * 0.72, cy - Rr * 0.42, Rr * 0.016, LB);
      case 'confused': return base() + eyes + p(`M${cx - ex - Rr * 0.18} ${ey - Rr * 0.28} L${cx - ex + Rr * 0.16} ${ey - Rr * 0.3} M${cx + ex - Rr * 0.16} ${ey - Rr * 0.46} q${Rr * 0.17} -${Rr * 0.1} ${Rr * 0.34} 0`) + p(`M${cx - Rr * 0.26} ${m + Rr * 0.08} L${cx + Rr * 0.26} ${m - Rr * 0.04}`);
      case 'jealous': return base('#D8EBC4') + p(`M${cx - ex - Rr * 0.16} ${ey} h${Rr * 0.32} M${cx + ex - Rr * 0.16} ${ey} h${Rr * 0.32}`) + dot(cx - ex + Rr * 0.08, ey + Rr * 0.05, er * 0.8) + dot(cx + ex + Rr * 0.08, ey + Rr * 0.05, er * 0.8) + p(`M${cx - Rr * 0.1} ${m + Rr * 0.04} q${Rr * 0.18} -${Rr * 0.08} ${Rr * 0.34} 0`);
      case 'annoyed': return base() + p(`M${cx - ex - Rr * 0.2} ${ey - Rr * 0.22} h${Rr * 0.36} M${cx + ex - Rr * 0.16} ${ey - Rr * 0.22} h${Rr * 0.36}`) + dot(cx - ex, ey + Rr * 0.04, er) + dot(cx + ex, ey + Rr * 0.04, er) + p(`M${cx - Rr * 0.02} ${m + Rr * 0.02} h${Rr * 0.32}`);
      case 'vomit': return base('#CFE8B4') + lid(Rr * 0.12) + e(cx, m + Rr * 0.06, Rr * 0.16, Rr * 0.14, '#8A2A2F') + p(`M${cx - Rr * 0.1} ${m + Rr * 0.18} q-${Rr * 0.05} ${Rr * 0.4} ${Rr * 0.1} ${Rr * 0.5} q${Rr * 0.15} -${Rr * 0.1} ${Rr * 0.1} -${Rr * 0.5}Z`, '#9BC46A');
      case 'dizzy': return base() + [cx - ex, cx + ex].map((x) => p(`M${x} ${ey} m-${Rr * 0.04} 0 a${Rr * 0.04} ${Rr * 0.04} 0 1 1 ${Rr * 0.08} 0 a${Rr * 0.1} ${Rr * 0.1} 0 1 1 -${Rr * 0.18} 0 a${Rr * 0.15} ${Rr * 0.15} 0 1 1 ${Rr * 0.28} 0`, 'none', ' stroke-width="1.8"')).join('') + wav;
      case 'p1': return base() + eyes + arc(m, m + Rr * 0.04, 0.26);
      case 'p2': return base() + eyes + brow(Rr * 0.06, -Rr * 0.06) + arc(m + Rr * 0.08, m - Rr * 0.08, 0.3);
      default: return base() + eyes + p(`M${cx - Rr * 0.24} ${m} h${Rr * 0.48}`);
    }
  }
  function hair(style, hc, cx, cy, Rr) {
    const cap = p(`M${cx - Rr} ${cy + 1} C${cx - Rr - 1} ${cy - Rr * 1.25} ${cx + Rr + 1} ${cy - Rr * 1.25} ${cx + Rr} ${cy + 1} C${cx + Rr * 0.6} ${cy - Rr * 0.55} ${cx - Rr * 0.4} ${cy - Rr * 0.75} ${cx - Rr} ${cy + 1}Z`, hc);
    switch (style) {
      case 'long': return { back: p(`M${cx - Rr - 1} ${cy} C${cx - Rr - 3} ${cy + Rr * 1.2} ${cx - Rr - 2} ${cy + Rr * 1.6} ${cx - Rr + 2} ${cy + Rr * 1.7} L${cx + Rr - 2} ${cy + Rr * 1.7} C${cx + Rr + 2} ${cy + Rr * 1.6} ${cx + Rr + 3} ${cy + Rr * 1.2} ${cx + Rr + 1} ${cy}Z`, hc), front: cap };
      case 'bun': return { back: c(cx, cy - Rr * 1.05, Rr * 0.42, hc), front: cap };
      case 'pig': return { back: c(cx - Rr - 1.5, cy - 1, Rr * 0.42, hc) + c(cx + Rr + 1.5, cy - 1, Rr * 0.42, hc), front: cap };
      case 'curly': return { back: '', front: [-0.8, -0.4, 0, 0.4, 0.8].map((k, i) => c(cx + Rr * k, cy - Rr * (i % 4 === 0 ? 0.55 : 0.85), Rr * 0.34, hc)).join('') };
      case 'bald': return { back: '', front: p(`M${cx - Rr} ${cy + 2} q-1 -${Rr * 0.5} ${Rr * 0.25} -${Rr * 0.7} M${cx + Rr} ${cy + 2} q1 -${Rr * 0.5} -${Rr * 0.25} -${Rr * 0.7}`, 'none', ` stroke="${hc}" stroke-width="3.4"`) };
      case 'curl': return { back: '', front: p(`M${cx - 1} ${cy - Rr + 0.5} q-1 -5 3 -6 q3 0 2 3`) };
      case 'pony': return { back: p(`M${cx + Rr * 0.6} ${cy - Rr * 0.7} q${Rr * 1.1} 0 ${Rr * 0.9} ${Rr * 1.4} q-${Rr * 0.2} -${Rr * 0.6} -${Rr * 0.8} -${Rr * 0.8}Z`, hc), front: cap };
      default: return { back: '', front: cap };
    }
  }
  /* Portrait en buste. o : x, y, s, hair, hc, shirt, mood, skin, glasses, extra */
  function bust(o = {}) {
    const hcx = 32, hcy = 22, Rr = 11.5, hs = hair(o.hair, o.hc || HB, hcx, hcy, Rr);
    let s = hs.back + p('M13 62 v-10 q0 -13 19 -13 q19 0 19 13 v10Z', o.shirt || B) + (o.collar || '') + face(hcx, hcy, Rr, o.mood || 'happy', o.skin) + hs.front;
    if (o.glasses) s += c(hcx - 4.2, hcy - 1.2, 3.4) + c(hcx + 4.2, hcy - 1.2, 3.4) + p(`M${hcx - 0.8} ${hcy - 1.2} h1.6`);
    s += o.extra || '';
    const sc = o.s || 1;
    return sc === 1 && !o.x && !o.y ? s : g(`translate(${(o.x || 32) - 32 * sc} ${o.y || 0}) scale(${sc})`, s, ` stroke-width="${(2.4 / sc).toFixed(2)}"`);
  }
  function hand(t, f = SK) {
    return g(t, r(21, 13, 5.6, 22, 2.8, f) + r(27.4, 9, 5.6, 26, 2.8, f) + r(33.8, 10, 5.6, 25, 2.8, f) + r(40.2, 15, 5.6, 20, 2.8, f) +
      g('rotate(-38 17 38)', r(14, 30, 5.6, 16, 2.8, f)) + p('M20 30 h26 v12 q0 12 -13 12 q-13 0 -13 -12Z', f));
  }
  const heart = (x, y, s, f = R) => p(`M${x} ${y + 17 * s} C${x - 26 * s} ${y + 1 * s} ${x - 16 * s} ${y - 19 * s} ${x} ${y - 7 * s} C${x + 16 * s} ${y - 19 * s} ${x + 26 * s} ${y + 1 * s} ${x} ${y + 17 * s}Z`, f);
  const star = (cx, cy, Rr, f = Y) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? Rr * 0.45 : Rr; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
    return p(d + 'Z', f);
  };
  const qmark = (x, y, s = 1, f = P) => g(`translate(${x} ${y}) scale(${s})`, p('M-7 -8 q0 -9 8 -9 q9 0 9 8 q0 6 -6 8 q-3 1 -3 5 v2', 'none', ` stroke="${f}" stroke-width="5.5"`) + c(1, 14, 3.2, f, n));
  const sun = (cx, cy, rr, rays = 1) => {
    let s = '';
    if (rays) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += p(`M${(cx + Math.cos(a) * (rr + 3)).toFixed(1)} ${(cy + Math.sin(a) * (rr + 3)).toFixed(1)} L${(cx + Math.cos(a) * (rr + 8)).toFixed(1)} ${(cy + Math.sin(a) * (rr + 8)).toFixed(1)}`, 'none', ` stroke="${O}" stroke-width="3"`); }
    return s + c(cx, cy, rr, Y);
  };
  const cloud = (x, y, s = 1, f = W) => g(`translate(${x} ${y}) scale(${s})`, p('M-14 6 q-7 0 -7 -6 q0 -7 8 -6 q2 -9 12 -8 q8 1 9 8 q8 -1 8 6 q0 6 -7 6Z', f));
  const drop = (x, y, s = 1, f = LB) => p(`M${x} ${y - 9 * s} C${x + 7 * s} ${y} ${x + 6 * s} ${y + 6 * s} ${x} ${y + 6 * s} C${x - 6 * s} ${y + 6 * s} ${x - 7 * s} ${y} ${x} ${y - 9 * s}Z`, f);
  const clock = (cx, cy, rr, f = W) => c(cx, cy, rr, f) + p(`M${cx} ${cy - rr * 0.6} V${cy} L${cx + rr * 0.45} ${cy + rr * 0.3}`);
  const bowl = (f = W) => p('M8 33 H56 Q56 55 32 55 Q8 55 8 33Z', f) + p('M24 55 h16');
  const plate = (cx = 32, cy = 36) => e(cx, cy, 25, 15, W) + e(cx, cy, 16, 9, '#F3F5F8');
  const zz = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, p('M0 0 h7 l-7 8 h7', 'none', ` stroke="${B}" stroke-width="2.6"`));
  const bed = (f = B) => r(6, 40, 52, 12, 3, f) + p('M6 52 v6 M58 52 v6') + r(6, 26, 7, 26, 3, BR) + r(14, 33, 15, 8, 4, W);
  const tshirt = (f = B) => p('M22 12 L10 20 L15 30 L20 27 V54 H44 V27 L49 30 L54 20 L42 12 Q32 20 22 12Z', f);
  const tub = () => p('M6 34 H58 V40 Q58 54 44 54 H20 Q6 54 6 40Z', W) + p('M14 54 l-3 5 M50 54 l3 5') + p('M10 34 V16 q0 -6 6 -6 q5 0 6 5');
  const car = (f, x = 0, y = 0, s = 1) => g(`translate(${x} ${y}) scale(${s})`, p('M6 42 V34 Q6 30 10 29 L18 27 L25 18 H43 L52 28 Q58 29 58 34 V42Z', f) + p('M26 21 H34 V28 H20Z M37 21 H42 L48 28 H37Z', SB) + c(18, 43, 6, DK) + c(46, 43, 6, DK) + c(18, 43, 2, GY, n) + c(46, 43, 2, GY, n));
  const house = (f = R) => p('M10 30 L32 11 L54 30', 'none') + r(14, 28, 36, 28, 1, W) + p('M8 31 L32 10 L56 31', 'none', ` stroke-width="3.4"`) + p('M8 31 L32 10 L56 31 Z', f) + r(27, 40, 10, 16, 1.5, B) + r(17, 34, 7, 7, 1, SB) + r(40, 34, 7, 7, 1, SB);
  const tree = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, r(-3, 0, 6, 18, 1, BR) + c(0, -6, 13, G) + c(-7, -1, 7, G, n) + c(6, -12, 6, '#5CBF60', n));
  const arrowR = (x, y, len, col = K) => p(`M${x} ${y} h${len} m-7 -7 l7 7 l-7 7`, 'none', ` stroke="${col}" stroke-width="4"`);
  const note = (x, y, s = 1, f = P) => g(`translate(${x} ${y}) scale(${s})`, e(0, 0, 5, 3.8, f) + p('M4.6 0 V-20 L13 -16', 'none', ` stroke-width="3"`));
  const sock = (f) => p('M24 8 H38 V36 L44 42 Q48 48 42 52 Q38 55 33 50 L24 41Z', f);
  const crayon = (x, f) => g(`translate(${x} 0)`, p('M-4 54 V20 L0 10 L4 20 V54Z', f) + p('M-4 20 h8'));
  const bust_me = (o = {}) => bust(Object.assign({ hair: 'short', hc: HB, shirt: '#56B6A6' }, o));
  const ringHelp = () => p('M32 9a23 23 0 1 0 .01 0Z M32 20a12 12 0 1 0 .01 0Z', W, ' fill-rule="evenodd"') +
    `<circle cx="32" cy="32" r="17.5" fill="none" stroke="${R}" stroke-width="10" stroke-dasharray="13.7 13.8" transform="rotate(-22 32 32)"/>` + c(32, 32, 23, 'none') + c(32, 32, 12, 'none');

  /* ---------- Les pictogrammes ---------- */
  const I = {
    /* mots essentiels */
    oui: () => c(32, 32, 25, G) + thick(p('M20 33 L28 41 L45 23', 'none', ` stroke="${W}"`), 6),
    non: () => c(32, 32, 25, R) + thick(p('M22 22 L42 42 M42 22 L22 42', 'none', ` stroke="${W}"`), 6),
    stop: () => p('M22 6 H42 L58 22 V42 L42 58 H22 L6 42 V22Z', R) + hand('translate(15.5 13) scale(.52)', W),
    aide: ringHelp,
    toilettes: () => r(14, 6, 16, 24, 3, W) + p('M10 32 H52 Q52 40 44 44 L42 58 H22 L20 44 Q10 40 10 32Z', W) + e(31, 32, 21, 4, SB),
    mal: () => face(32, 34, 24, 'pain') + g('rotate(-28 40 14)', r(28, 9, 26, 10, 4, '#F2D3A6') + r(37, 9, 8, 10, 0, '#E8BE86')),
    encore: () => thick(p('M48 22 A19 19 0 1 0 51 36', 'none', ` stroke="${G}"`), 6) + p('M54 12 V25 H41', 'none', ` stroke="${G}" stroke-width="6"`) + thick(p('M32 24 V40 M24 32 H40'), 4.5),
    fini: () => hand('rotate(-35 32 34) translate(4 2) scale(.78)') + hand('rotate(35 32 34) translate(10 2) scale(.78)'),

    /* débuts de phrase */
    st_want: () => bust_me({ x: 24, s: 0.8, y: 12 }) + hand('translate(30 2) scale(.55)') + c(55, 12, 6, Y),
    st_notwant: () => bust_me({ x: 24, s: 0.8, y: 12, mood: 'p2' }) + c(48, 18, 13, R) + thick(p('M42 12 L54 24 M54 12 L42 24', 'none', ` stroke="${W}"`), 4),
    st_am: () => bust_me({ mood: 'happy' }) + star(32, 52, 6, Y),
    st_need: () => bust_me({ x: 24, s: 0.8, y: 12 }) + r(44, 6, 10, 30, 5, R) + c(49, 44, 5, R),
    st_like: () => heart(32, 30, 1.25, R),
    st_dislike: () => heart(32, 30, 1.25, GY) + thick(p('M14 14 L50 50', 'none', ` stroke="${R}"`), 6),
    st_where: () => c(27, 27, 15, SB) + thick(p('M38 38 L54 54'), 7) + qmark(27, 28, 0.75),
    st_can: () => bust_me({ x: 24, s: 0.8, y: 12 }) + qmark(48, 22, 0.9),
    st_itis: () => r(40, 14, 20, 20, 4, O) + r(6, 30, 22, 22, 9, SK) + r(20, 31, 22, 8, 4, SK) + p('M12 30 q2 -6 8 -4', 'none') + p('M10 40 h12 M10 46 h12', 'none', ' stroke-width="1.8"'),

    /* manger, boire */
    eau: () => p('M19 30 L45 30 L42 55 H22Z', LB, n) + p('M17 10 H47 L42 56 H22Z') + p('M20 30 H44', 'none', ` stroke="${B}"`),
    lait: () => p('M20 24 L26 12 H38 L44 24Z', W) + r(26, 6, 12, 6, 1, W) + r(20, 24, 24, 34, 2, W) + r(20, 33, 24, 14, 0, LB) + drop(32, 41, 0.55, W),
    jus: () => p('M20 26 L44 26 L41 55 H23Z', O, n) + p('M17 12 H47 L42 56 H22Z') + p('M34 34 L44 4 H52', 'none', ` stroke="${R}" stroke-width="3"`) + c(16, 14, 7, Y) + p('M16 7 V21 M9 14 H23', 'none', ' stroke-width="1.5"'),
    gouter: () => r(30, 14, 20, 36, 3, O) + r(30, 24, 20, 14, 0, Y) + p('M44 14 V4 H50', 'none', ' stroke-width="3"') + c(22, 42, 15, BB) + dot(17, 38, 2.4) + dot(25, 36, 2.2) + dot(22, 46, 2.4) + dot(29, 44, 2),
    pain: () => g('rotate(-32 32 32)', e(32, 32, 28, 9, BB) + p('M18 27 l5 9 M28 26 l5 10 M38 26 l5 10', 'none', ' stroke-width="2.4"')),
    pates: () => p('M14 33 q3 -14 7 -2 q3 -14 7 -2 q3 -14 7 -2 q3 -14 7 -2 q3 -14 7 -2', 'none', ` stroke="${HY}" stroke-width="5"`) + bowl(W) + r(18, 40, 28, 3, 1.5, R, n),
    riz: () => p('M12 33 Q14 16 32 16 Q50 16 52 33Z', W) + [20, 27, 34, 41, 24, 31, 38, 30].map((x, i) => e(x, i < 4 ? 28 : 22, 1.8, 1, K, n)).join('') + bowl(B) + p('M40 6 L54 30 M46 4 L58 26', 'none', ` stroke="${BR}" stroke-width="3"`),
    pomme: () => p('M32 20 C24 13 11 18 12 32 C13 46 23 57 32 52 C41 57 51 46 52 32 C53 18 40 13 32 20Z', R) + p('M32 20 q0 -7 4 -11') + p('M35 13 q8 -7 14 -1 q-7 6 -14 1Z', G) + p('M20 28 q2 -5 6 -6', 'none', ` stroke="${W}" stroke-width="3"`),
    banane: () => p('M12 16 Q14 46 46 52 Q55 52 55 47 Q30 44 22 14Z', Y) + p('M12 16 L11 11 M22 14 L23 10', 'none', ' stroke-width="3"') + p('M18 22 Q22 40 44 47', 'none', ` stroke="${HY}"`),
    fraise: () => p('M32 56 C16 48 10 30 16 22 C22 16 42 16 48 22 C54 30 48 48 32 56Z', R) + p('M20 20 L26 12 L32 18 L38 12 L44 20 Q32 26 20 20Z', G) + [[24, 30], [32, 28], [40, 30], [28, 38], [36, 38], [32, 46]].map(([x, y]) => e(x, y, 1.2, 1.8, Y, n)).join(''),
    yaourt: () => p('M16 22 H48 L44 56 H20Z', W) + r(17, 32, 30, 12, 0, PK, n) + p('M16 22 H48 L44 56 H20Z') + e(32, 22, 17, 4, '#E9EDF2') + p('M40 18 L52 4', 'none', ` stroke="${GY}" stroke-width="4"`),
    gateau: () => p('M8 34 L46 24 L56 34 L56 52 L8 56Z', CR) + p('M8 42 L56 40 M8 49 L56 46', 'none', ` stroke="${PK}" stroke-width="4"`) + p('M8 34 L46 24 L56 34 Z', PK) + p('M8 34 L56 34', 'none') + p('M8 34 L8 56 L56 52 L56 34') + c(46, 20, 5, R),
    chocolat: () => g('rotate(-14 32 32)', r(14, 8, 34, 48, 3, BR) + p('M14 24 H48 M14 40 H48 M31 8 V56', 'none', ` stroke="#7A4524"`) + p('M12 34 H50 V58 H12Z', R) + p('M12 34 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l2 1', 'none')),
    soupe: () => p('M22 8 q-4 5 0 10 q4 5 0 10 M32 6 q-4 5 0 10 q4 5 0 10 M42 8 q-4 5 0 10 q4 5 0 10', 'none', ` stroke="${GY}" stroke-width="2.6"`) + e(32, 33, 24, 4, O) + bowl(W),
    fromage: () => p('M6 40 L44 16 L58 30 V50 H6Z', Y) + p('M6 40 H58') + c(20, 46, 3.4, HY) + c(38, 45, 4, HY) + c(50, 34, 3, HY) + c(34, 32, 2.5, HY),
    poulet: () => g('rotate(-40 32 32)', e(26, 32, 17, 13, '#D9894A') + r(40, 28, 16, 8, 3, CR) + c(58, 27, 4.5, CR) + c(58, 37, 4.5, CR) + p('M16 26 q4 -4 9 -4', 'none', ` stroke="${W}" stroke-width="3"`)),
    frites: () => [16, 22, 28, 34, 40, 46].map((x, i) => r(x, 8 + (i % 3) * 4, 5, 30, 1.5, Y)).join('') + p('M12 26 H52 L46 58 H18Z', R) + p('M24 26 q8 10 16 0', 'none', ` stroke="${W}"`),
    pizza: () => p('M8 14 Q32 2 56 14 L32 58Z', Y) + p('M8 14 Q32 2 56 14 Q58 20 54 20 Q32 10 10 20 Q6 20 8 14Z', BB) + c(26, 26, 4.5, R) + c(38, 28, 4, R) + c(32, 40, 3.5, R) + c(42, 20, 1.5, G, n),
    cereales: () => e(32, 33, 24, 5, W) + [[18, 30, Y], [26, 27, R], [34, 29, G], [42, 27, O], [30, 31, P]].map(([x, y, f]) => c(x, y, 3.6, f) + c(x, y, 1, W, n)).join('') + bowl(LB),
    biscuit: () => c(32, 32, 24, BB) + [[22, 24], [36, 20], [42, 34], [28, 38], [20, 40], [36, 46]].map(([x, y]) => c(x, y, 3, BR, n)).join(''),
    bonbon: () => p('M18 32 L6 20 V44Z', PK) + p('M46 32 L58 20 V44Z', PK) + c(32, 32, 15, '#EE6A9A') + p('M22 26 q10 4 6 14 M34 20 q6 8 0 22', 'none', ` stroke="${W}" stroke-width="3"`),
    carotte: () => p('M38 24 L10 56 Q6 56 8 52 L30 18 Q36 14 40 18 Q42 21 38 24Z', O) + p('M14 46 l4 3 M20 38 l4 3 M26 30 l3 3', 'none') + p('M38 18 q2 -12 10 -12 M40 20 q10 -6 16 0 M41 22 q8 2 10 10', 'none', ` stroke="${G}" stroke-width="4"`),
    oeuf: () => p('M12 34 Q8 20 22 18 Q30 8 42 16 Q56 18 54 34 Q56 50 38 50 Q26 56 18 48 Q8 44 12 34Z', W) + c(33, 33, 10, Y) + p('M29 29 q2 -3 5 -3', 'none', ` stroke="${W}" stroke-width="2.6"`),

    /* faire */
    manger: () => plate(32, 38) + p('M10 6 V22 M6 6 V16 q0 6 4 6 q4 0 4 -6 V6 M10 22 V54', 'none', ` stroke="${DK}" stroke-width="3"`) + p('M54 6 q-6 6 -6 18 H54 M54 6 V54', 'none', ` stroke="${DK}" stroke-width="3"`) + c(30, 36, 6, O) + c(38, 38, 4, G),
    boire: () => face(24, 28, 17, 'calm') + g('rotate(-22 46 40)', p('M37 26 H55 L52 56 H40Z', W) + p('M38.4 38 H53.6 L52 56 H40Z', LB, n) + p('M37 26 H55 L52 56 H40Z')) + p('M30 34 L46 30', 'none', ` stroke="${R}" stroke-width="2.6"`),
    jouer: () => r(8, 36, 20, 20, 3, R) + r(30, 36, 20, 20, 3, B) + r(18, 15, 20, 20, 3, Y) + c(52, 20, 9, G) + p('M43 20 h18', 'none', ' stroke-width="1.6"'),
    dormir: () => bed(B) + c(22, 31, 7, SK) + p('M16 29 q6 -7 13 -1', 'none', ` stroke="${HB}" stroke-width="3"`) + p('M19 32 q1.5 1.5 3 0', 'none', ' stroke-width="1.8"') + p('M28 40 Q40 32 58 40', B) + zz(40, 10, 1) + zz(50, 4, 0.7),
    tele: () => r(6, 16, 52, 36, 4, DK) + r(11, 21, 42, 26, 2, SB) + p('M28 28 L38 34 L28 40Z', R) + p('M24 4 L32 16 L40 4') + p('M20 52 l-4 6 M44 52 l4 6'),
    dessiner: () => g('rotate(-6 30 34)', r(8, 12, 40, 46, 2, W)) + sun(22, 26, 5, 0) + p('M14 50 q8 -12 16 -2 q6 -6 12 0', 'none', ` stroke="${G}" stroke-width="3"`) + g('rotate(40 44 30)', p('M40 6 h8 v34 l-4 8 l-4 -8Z', Y) + p('M40 40 h8')),
    livre: () => p('M32 16 Q20 8 6 12 V52 Q20 48 32 56 Q44 48 58 52 V12 Q44 8 32 16Z', W) + p('M32 16 V56') + p('M12 22 q8 -2 14 2 M12 30 q8 -2 14 2 M12 38 q8 -2 14 2 M38 24 q6 -4 14 -2 M38 32 q6 -4 14 -2 M38 40 q6 -4 14 -2', 'none', ` stroke="${GY}" stroke-width="2"`) + p('M6 52 Q20 48 32 56 Q44 48 58 52 V57 Q44 53 32 60 Q20 53 6 57Z', B),
    sortir: () => r(8, 6, 28, 52, 2, '#F1E3C8') + p('M8 6 L24 12 V56 L8 58Z', BR) + c(20, 34, 1.8, Y, n) + arrowR(32, 32, 24, G),
    bain: () => c(28, 26, 7, SK) + p('M22 24 q6 -7 12 0', 'none', ` stroke="${HB}" stroke-width="3"`) + tub() + c(40, 30, 4, W) + c(48, 28, 3, W) + c(18, 32, 3, W) + c(44, 22, 2.4, W),
    musique: () => note(18, 46, 1.25) + note(40, 40, 1.25) + p('M23.6 21 L46 15', 'none', ' stroke-width="3"'),
    danser: () => c(32, 11, 7, SK) + thick(p('M32 18 L32 38 M32 24 L18 12 M32 24 L46 14 M32 38 L22 56 M32 38 L44 50 L52 46', 'none', ` stroke="${P}"`), 5) + p('M12 40 q-4 4 0 8 M52 22 q4 4 0 8', 'none', ` stroke="${GY}"`),
    reposer: () => r(6, 30, 52, 18, 5, P) + r(12, 18, 40, 18, 5, '#B48BE4') + r(4, 26, 10, 24, 4, P) + r(50, 26, 10, 24, 4, P) + p('M10 50 v6 M54 50 v6') + zz(42, 6, 0.8),
    calin: () => bust({ x: 38, s: 0.95, y: 3, hair: 'long', hc: HB, shirt: PK }) + bust({ x: 22, s: 0.7, y: 18, hair: 'short', hc: HY, shirt: '#56B6A6' }) + p('M14 50 q10 6 22 -2', 'none', ` stroke="${SK}" stroke-width="6"`) + heart(52, 10, 0.32, R),
    chanter: () => face(26, 34, 20, 'open') + note(48, 22, 0.9) + note(54, 44, 0.7),
    velo: () => c(15, 42, 11) + c(49, 42, 11) + c(15, 42, 1.5, K, n) + c(49, 42, 1.5, K, n) + p('M15 42 L26 24 H44 L49 42 M26 24 L32 42 L44 24 M32 42 H15 M22 18 H30 M44 24 L42 16 H50', 'none', ` stroke="${R}" stroke-width="3.2"`),
    nager: () => p('M4 40 q7 -6 14 0 t14 0 t14 0 t14 0 V60 H4Z', LB) + c(34, 30, 8, SK) + r(29, 26, 11, 4, 2, B) + p('M10 34 Q16 14 30 18', 'none', ` stroke="${SK}" stroke-width="6"`) + p('M4 40 q7 -6 14 0 t14 0 t14 0 t14 0', 'none', ` stroke="${B}"`),
    mains: () => p('M10 14 H34 Q40 14 40 20 V24 H32 V22 H10Z', GY) + r(14, 8, 6, 6, 1, GY) + drop(36, 32, 0.4) + drop(36, 42, 0.4) + hand('rotate(-90 32 32) translate(-18 18) scale(.7)') + c(50, 18, 4, W) + c(56, 26, 3, W),
    rentrer: () => house(R) + arrowR(2, 50, 22, G),

    /* objets */
    tablette: () => r(12, 6, 40, 52, 5, DK) + r(16, 11, 32, 40, 2, SB) + [[19, 14, R], [29, 14, G], [39, 14, Y], [19, 24, B], [29, 24, O], [39, 24, P]].map(([x, y, f]) => r(x, y, 7, 7, 2, f, n)).join('') + c(32, 54, 1.6, GY, n),
    ballon: () => c(32, 32, 24, W) + p('M32 8 Q18 32 32 56 Q46 32 32 8Z', R) + p('M8 32 Q32 22 56 32', 'none') + p('M8 32 Q32 22 56 32 Q32 42 8 32Z', Y) + c(32, 32, 24, 'none'),
    doudou: () => c(18, 14, 7, BR) + c(46, 14, 7, BR) + c(18, 14, 3, BB, n) + c(46, 14, 3, BB, n) + e(32, 50, 17, 12, BR) + c(32, 26, 15, BR) + e(32, 31, 7, 5, BB) + dot(32, 29, 2.2) + dot(26, 22) + dot(38, 22) + e(32, 51, 8, 6, BB) + p('M30 33 q2 2 4 0', 'none', ' stroke-width="1.8"'),
    casque: () => p('M12 38 V30 Q12 10 32 10 Q52 10 52 30 V38', 'none', ` stroke="${DK}" stroke-width="5"`) + r(6, 32, 14, 22, 6, P) + r(44, 32, 14, 22, 6, P),
    puzzle: () => p('M12 18 H26 Q24 10 31 10 Q38 10 36 18 H50 V30 Q58 28 58 35 Q58 42 50 40 V54 H36 Q38 46 31 46 Q24 46 26 54 H12 V40 Q4 42 4 35 Q4 28 12 30Z', G),
    crayons: () => g('rotate(-18 32 56)', crayon(22, R)) + crayon(32, B) + g('rotate(18 32 56)', crayon(42, Y)),
    cubes: () => r(8, 36, 22, 20, 3, R) + r(32, 36, 22, 20, 3, G) + r(20, 14, 22, 20, 3, B) + p('M14 46 h8 M37 46 h12 M26 24 h10', 'none', ` stroke="${W}" stroke-width="3"`),
    bulles: () => c(40, 22, 12, SB) + c(20, 18, 7, SB) + c(48, 46, 6, SB) + p('M36 16 q3 -3 7 -2', 'none', ` stroke="${W}" stroke-width="2.4"`) + p('M8 58 L24 40', 'none', ` stroke="${P}" stroke-width="4"`) + c(28, 36, 6, 'none', ` stroke="${P}" stroke-width="3.4"`),
    petitevoiture: () => car(R, 0, 6, 1) + r(28, 10, 6, 6, 1, Y),
    velo_t: () => I.velo(),
    telephone: () => r(18, 4, 28, 56, 5, DK) + r(21, 10, 22, 40, 2, SB) + c(32, 55, 2, GY, n) + r(27, 6.5, 10, 2, 1, GY, n),
    manteau: () => p('M22 8 L8 18 L10 54 H22 V58 H42 V54 H54 L56 18 L42 8 Q32 16 22 8Z', O) + p('M32 14 V58') + c(28, 26, 1.8, K, n) + c(28, 36, 1.8, K, n) + c(28, 46, 1.8, K, n) + p('M22 8 L32 20 L42 8', 'none'),
    chaussures: () => p('M6 42 V30 Q6 24 12 24 H24 Q30 34 44 36 Q58 38 58 46 V48 H6Z', B) + r(4, 48, 56, 7, 3, W) + p('M20 28 l6 -2 M24 32 l6 -2', 'none', ` stroke="${W}" stroke-width="2.6"`),
    pyjama: () => tshirt('#8FB8F0') + c(26, 32, 4, Y, n) + c(28, 30.5, 3.4, '#8FB8F0', n) + star(40, 42, 4, Y) + star(30, 46, 3, Y),
    tshirt: () => tshirt(R) + p('M24 13 Q32 22 40 13', 'none'),
    pantalon: () => p('M16 6 H48 L52 58 H36 L32 26 L28 58 H12Z', B) + p('M16 14 H48', 'none'),
    chaussettes: () => g('translate(-8 0)', sock(G)) + g('translate(8 4)', sock(Y)) + p('M24 12 H38 M24 16 H38', 'none', ` stroke="${W}" stroke-width="2"`),
    bonnet: () => p('M10 44 Q10 14 32 14 Q54 14 54 44Z', R) + r(8, 40, 48, 12, 4, '#C73A3E') + c(32, 10, 6, W),
    mouchoir: () => r(8, 30, 48, 26, 3, LB) + e(32, 30, 10, 3, DK) + p('M22 30 Q24 10 32 12 Q40 8 44 30', W) + p('M8 42 H56', 'none', ` stroke="${W}" stroke-width="2.4"`),
    lunettes: () => c(18, 34, 11, SB) + c(46, 34, 11, SB) + p('M29 32 q3 -3 6 0 M7 32 L2 24 M57 32 L62 24', 'none', ' stroke-width="3"'),

    /* gens */
    maman: () => bust({ hair: 'long', hc: HB, shirt: PK }),
    papa: () => bust({ hair: 'short', hc: HD, shirt: B }),
    frere: () => bust({ hair: 'short', hc: HY, shirt: G, s: 0.84, y: 10 }),
    soeur: () => bust({ hair: 'pig', hc: HB, shirt: P, s: 0.84, y: 10 }),
    mamie: () => bust({ hair: 'bun', hc: HG, shirt: '#C59BE0', glasses: 1 }),
    papi: () => bust({ hair: 'bald', hc: HG, shirt: '#5AA9A0', glasses: 1 }),
    bebe: () => bust({ hair: 'curl', hc: HB, shirt: Y, s: 0.7, y: 18, extra: c(32, 31, 3.4, B) }),
    maitresse: () => r(36, 34, 24, 18, 2, GD) + bust({ hair: 'bun', hc: HD, shirt: O, glasses: 1, x: 26, s: 0.9, y: 6 }),
    copain: () => bust({ hair: 'curly', hc: HD, shirt: O, s: 0.84, y: 10 }),
    copine: () => bust({ hair: 'pony', hc: HY, shirt: R, s: 0.84, y: 10 }),
    docteur: () => bust({ hair: 'short', hc: HB, shirt: W, extra: p('M24 40 q-2 12 8 12 q10 0 8 -12', 'none', ` stroke="${DK}" stroke-width="2.4"`) + c(40, 52, 3, GY) + r(40, 44, 8, 8, 1, R, n) + p('M44 45.5 v5 M41.5 48 h5', 'none', ` stroke="${W}" stroke-width="1.8"`) }),
    chien: () => e(14, 30, 7, 15, BR) + e(50, 30, 7, 15, BR) + c(32, 34, 19, BB) + e(32, 44, 9, 7, CR) + e(32, 40, 4, 3, K) + dot(24, 30, 2.4) + dot(40, 30, 2.4) + p('M32 43 v4 q-3 3 -6 1 M32 47 q3 3 6 1', 'none', ' stroke-width="1.8"'),
    chat: () => p('M14 26 L12 6 L28 16Z M50 26 L52 6 L36 16Z', '#F0A65A') + c(32, 34, 20, '#F0A65A') + p('M18 10 L16 18 M46 10 L48 18', 'none', ' stroke-width="1.6"') + e(25, 30, 2.4, 3.4, K, n) + e(39, 30, 2.4, 3.4, K, n) + p('M30 38 h4 l-2 2.5Z', PK) + p('M32 40.5 q-3 4 -6 2 M32 40.5 q3 4 6 2 M10 36 h10 M10 42 l10 -3 M54 36 h-10 M54 42 l-10 -3', 'none', ' stroke-width="1.6"'),

    /* lieux */
    maison: () => house(R),
    ecole: () => r(8, 22, 48, 34, 1, Y) + p('M4 24 L32 8 L60 24Z', R) + clock(32, 18, 5) + r(26, 38, 12, 18, 1, BR) + r(13, 30, 8, 8, 1, SB) + r(43, 30, 8, 8, 1, SB) + r(13, 42, 8, 8, 1, SB) + r(43, 42, 8, 8, 1, SB) + p('M32 8 V0 M32 0 h8 v4 h-8', 'none', ' stroke-width="2"'),
    parc: () => tree(18, 36, 1.1) + p('M34 42 H60 M36 42 V52 M58 42 V52 M34 36 H60', 'none', ` stroke="${BR}" stroke-width="3.4"`) + p('M2 56 H62', 'none', ` stroke="${G}" stroke-width="3"`),
    dehors: () => sun(18, 18, 8) + cloud(42, 22, 1, W) + p('M2 50 Q16 42 32 48 Q48 54 62 46 V62 H2Z', G),
    chambre: () => bed(P) + c(52, 16, 0) + r(46, 10, 12, 8, 2, Y) + p('M52 18 V26 M46 26 H58', 'none') + p('M16 40 Q32 34 58 40', '#B48BE4'),
    cuisine: () => r(10, 26, 44, 32, 3, W) + r(16, 38, 32, 14, 2, DK) + c(22, 31, 2.4, K, n) + c(32, 31, 2.4, K, n) + c(42, 31, 2.4, K, n) + p('M18 22 H46 V12 Q46 8 42 8 H22 Q18 8 18 12Z', GY) + p('M12 14 H18 M46 14 H52', 'none', ' stroke-width="3"'),
    sdb: () => p('M10 58 V12 Q10 6 16 6 H30 V12', 'none', ` stroke="${GY}" stroke-width="4"`) + p('M22 12 H38 L34 20 H26Z', GY) + [[24, 28], [30, 34], [36, 28], [26, 42], [34, 44], [30, 52]].map(([x, y]) => drop(x, y, 0.38)).join(''),
    voiture: () => car(B, 0, 6, 1),
    magasin: () => p('M4 10 H12 L18 42 H50 L56 18 H14', 'none', ' stroke-width="3.2"') + p('M16 20 H54 L50 38 H19Z', O) + c(22, 50, 4.5, DK) + c(46, 50, 4.5, DK),
    piscine: () => p('M2 36 q7 -5 15 0 t15 0 t15 0 t15 0 V60 H2Z', LB) + p('M38 6 V44 M52 6 V44 M38 16 H52 M38 26 H52', 'none', ` stroke="${GY}" stroke-width="3.4"`) + p('M2 36 q7 -5 15 0 t15 0 t15 0 t15 0', 'none', ` stroke="${B}"`),
    plage: () => sun(50, 12, 6) + p('M2 52 Q32 42 62 52 V62 H2Z', '#F3D38A') + p('M8 26 Q24 6 40 26Z', R) + p('M16 26 Q24 10 32 26', 'none') + p('M24 26 L28 52', 'none', ' stroke-width="3"'),
    jardin: () => p('M2 58 H62', 'none', ` stroke="${G}" stroke-width="3"`) + [10, 22, 34, 46, 58].map((x) => p(`M${x - 4} 58 V30 L${x} 24 L${x + 4} 30 V58Z`, '#F1E3C8')).join('') + p('M2 38 H62 M2 50 H62', 'none') + [[20, 14, PK], [42, 16, Y]].map(([x, y, f]) => p(`M${x} ${y + 6} V36`, 'none', ` stroke="${G}" stroke-width="3"`) + c(x, y, 6, f) + c(x, y, 2.4, Y, n)).join(''),

    /* comment */
    content: () => face(32, 32, 26, 'happy'),
    triste: () => face(32, 32, 26, 'sad'),
    colere: () => face(32, 32, 26, 'angry'),
    peur: () => face(32, 32, 26, 'scared'),
    fatigue: () => face(32, 34, 24, 'tired') + zz(44, 4, 0.9),
    malade: () => face(32, 32, 26, 'sick'),
    calme: () => face(32, 32, 26, 'calm'),
    surpris: () => face(32, 32, 26, 'surprised'),
    inquiet: () => face(32, 32, 26, 'worried'),
    faim: () => face(26, 32, 20, 'open') + e(52, 40, 9, 5, W) + p('M52 6 V22 M48 6 V14 q0 4 4 4 q4 0 4 -4 V6 M52 22 V32', 'none', ` stroke="${DK}" stroke-width="2.6"`),
    soif: () => face(26, 32, 20, 'neutral') + drop(50, 30, 1.2) + drop(54, 50, 0.6),
    chaud: () => face(30, 34, 22, 'tired', '#F6B08F') + drop(52, 22, 0.6) + drop(10, 24, 0.5) + sun(50, 10, 5, 0),
    froid: () => r(8, 46, 44, 10, 5, B) + face(30, 30, 20, 'worried', '#D9E8F8') + g('translate(52 14)', p('M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5', 'none', ` stroke="${B}" stroke-width="3"`)),
    bon: () => face(32, 32, 26, 'yum'),
    grand: () => r(8, 6, 22, 52, 4, B) + r(36, 38, 18, 20, 4, W) + p('M19 18 V12 m-4 4 l4 -4 l4 4', 'none', ` stroke="${W}" stroke-width="3"`),
    petit: () => r(8, 6, 22, 52, 4, W) + r(36, 38, 18, 20, 4, B),

    /* dire */
    bonjour: () => hand('rotate(-14 32 34) translate(4 2) scale(.85)') + p('M8 18 q-4 6 0 12 M14 14 q-4 8 0 16 M56 18 q4 6 0 12', 'none', ` stroke="${O}" stroke-width="3"`),
    aurevoir: () => hand('rotate(12 30 34) translate(-4 4) scale(.8)') + arrowR(40, 56, 20, B),
    merci: () => hand('rotate(-90 32 32) translate(-14 4) scale(.85)') + heart(34, 20, 0.6, R),
    svp: () => g('rotate(-8 32 40)', r(20, 10, 12, 46, 6, SK)) + g('rotate(8 32 40)', r(32, 10, 12, 46, 6, SK)) + p('M8 24 l4 2 M8 34 h5 M56 24 l-4 2 M56 34 h-5', 'none', ` stroke="${O}" stroke-width="2.6"`),
    pardon: () => face(32, 34, 24, 'worried') + heart(52, 10, 0.32, PK),
    jetaime: () => heart(28, 30, 1.05, R) + heart(50, 16, 0.42, PK),
    bravo: () => star(32, 32, 26, Y) + p('M6 12 l4 4 M58 12 l-4 4 M6 50 l5 -2 M58 50 l-5 -2', 'none', ` stroke="${O}" stroke-width="3"`),
    regarde: () => p('M4 32 Q32 6 60 32 Q32 58 4 32Z', W) + c(32, 32, 11, B) + dot(32, 32, 5) + c(28, 28, 2.4, W, n),
    attends: () => p('M16 6 H48 M16 58 H48', 'none', ' stroke-width="4"') + p('M19 6 Q19 24 32 32 Q19 40 19 58 H45 Q45 40 32 32 Q45 24 45 6Z', SB) + p('M24 52 Q32 42 40 52Z', Y) + p('M26 14 H38 Q36 22 32 24 Q28 22 26 14Z', Y),
    amoi: () => bust_me({}) + p('M56 8 Q58 34 40 46', 'none', ` stroke="${O}" stroke-width="4"`) + p('M38 38 L39 47 L47 44', 'none', ` stroke="${O}" stroke-width="4"`),
    atoi: () => bust_me({ x: 20, s: 0.75, y: 16 }) + arrowR(34, 32, 24, O),
    jsp: () => bust_me({ mood: 'worried' }) + qmark(52, 16, 0.7),
    quoi: () => r(8, 30, 26, 26, 4, O) + qmark(46, 26, 1.1),
    qui: () => bust({ x: 22, s: 0.7, y: 18, hair: 'short', hc: GY, shirt: GY, mood: 'neutral', skin: '#E3E6EA' }) + qmark(48, 26, 1.1),
    quand: () => clock(22, 38, 16) + qmark(48, 26, 1.1),
    pourquoi: () => qmark(32, 30, 1.7),

    /* besoins et ressentis */
    pause: () => c(32, 32, 26, B) + r(21, 18, 8, 28, 2, W) + r(35, 18, 8, 28, 2, W),
    bruit: () => p('M6 24 H16 L30 12 V52 L16 40 H6Z', DK) + p('M38 22 q6 10 0 20 M44 14 q12 18 0 36 M51 8 q16 24 0 48', 'none', ` stroke="${R}" stroke-width="3.4"`),
    lumiere: () => sun(32, 28, 12) + p('M24 44 h16 v6 q0 4 -4 4 h-8 q-4 0 -4 -4Z', GY),
    seul: () => c(32, 34, 28, '#EEF2F7', ' stroke-dasharray="4 5"') + bust_me({ s: 0.74, y: 12, mood: 'calm' }) + p('M44 36 v-7', 'none', ` stroke="${SK}" stroke-width="4"`),
    bouger: () => c(36, 10, 7, SK) + thick(p('M34 18 L28 36 M32 24 L44 30 M32 24 L20 22 M28 36 L40 44 L38 58 M28 36 L18 46 L8 44', 'none', ` stroke="${O}"`), 5) + p('M4 22 H14 M2 30 H12', 'none', ` stroke="${GY}"`),
    respirer: () => c(32, 32, 24, SB) + c(32, 32, 14, LB) + p('M10 52 q10 -8 20 0 t20 0', 'none', ` stroke="${B}" stroke-width="3"`) + p('M14 14 q10 -6 20 0 t20 0', 'none', ` stroke="${B}" stroke-width="3"`),

    /* journée */
    reveil: () => c(16, 12, 6, Y) + c(48, 12, 6, Y) + c(32, 34, 21, R) + clock(32, 34, 15, W) + p('M20 54 l-4 6 M44 54 l4 6', 'none', ' stroke-width="3"'),
    petitdej: () => sun(52, 12, 5, 0) + p('M4 36 H34 Q34 52 19 52 Q4 52 4 36Z', W) + e(19, 36, 15, 3, CR) + r(38, 30, 18, 22, 3, B) + p('M56 36 q6 0 6 6 q0 6 -6 6', 'none'),
    repas: () => plate(32, 36) + c(26, 34, 6, O) + c(36, 32, 5, G) + e(36, 40, 5, 3, BB) + p('M6 20 V54 M58 20 V54', 'none', ` stroke="${DK}" stroke-width="3"`),
    diner: () => plate(32, 38) + c(28, 36, 6, O) + c(38, 38, 4, G) + p('M48 4 a10 10 0 1 0 10 13 a8 8 0 0 1 -10 -13Z', Y),
    dents: () => g('rotate(-35 32 32)', r(10, 26, 40, 8, 4, B) + r(42, 18, 12, 10, 2, W) + p('M44 18 v-5 M48 18 v-5 M52 18 v-5', 'none', ` stroke="${GY}" stroke-width="2.4"`)) + p('M10 50 q4 -6 8 0 q4 -6 8 0', 'none', ` stroke="${LB}" stroke-width="4"`),
    seance: () => p('M6 10 H38 Q42 10 42 14 V30 Q42 34 38 34 H18 L10 42 V34 H10 Q6 34 6 30 V14 Q6 10 10 10Z', Y) + p('M26 26 H54 Q58 26 58 30 V46 Q58 50 54 50 H52 V58 L44 50 H30 Q26 50 26 46Z', LB),
    histoire: () => I.livre(),
    dodo: () => bed(B) + p('M44 6 a11 11 0 1 0 12 15 a9 9 0 0 1 -12 -15Z', Y) + c(22, 31, 7, SK) + p('M16 29 q6 -7 13 -1', 'none', ` stroke="${HB}" stroke-width="3"`) + p('M28 40 Q40 32 58 40', B),
    habiller: () => tshirt(G),
    mamie_l: () => house(PK),
    etoile: () => star(32, 32, 26, Y),
    bulle: () => p('M8 12 H56 Q60 12 60 16 V40 Q60 44 56 44 H26 L14 56 V44 H8 Q4 44 4 40 V16 Q4 12 8 12Z', W) + p('M14 24 H50 M14 32 H40', 'none', ` stroke="${GY}" stroke-width="3"`),
    vide: () => ''
  };
  Object.assign(I, {
    /* actions en plus */
    aller: () => c(30, 10, 7, SK) + thick(p('M30 17 L28 36 M29 24 L40 30 M29 24 L18 30 M28 36 L38 46 L36 58 M28 36 L20 48 L12 50', 'none', ` stroke="${B}"`), 5) + arrowR(42, 12, 16, G),
    aider: () => bust({ x: 22, s: 0.9, y: 6, hair: 'short', hc: HD, shirt: B }) + bust_me({ x: 46, s: 0.62, y: 24 }) + p('M30 46 Q38 38 44 40', 'none', ` stroke="${SK}" stroke-width="6"`) + heart(50, 8, 0.3, R),
    ouvrir: () => p('M10 32 H54 V56 H10Z', BB) + p('M10 32 L4 18 L40 12 L46 26', BB) + thick(p('M32 48 V36 m-6 6 l6 -6 l6 6', 'none', ` stroke="${G}"`), 4),
    fermer: () => r(10, 22, 44, 34, 2, BB) + p('M10 34 H54', 'none') + r(26, 28, 12, 10, 2, GY) + p('M29 28 v-4 q3 -4 6 0 v4', 'none', ' stroke-width="2.2"'),
    arreter: () => c(32, 32, 26, R) + hand('translate(10 8) scale(.68)', W),
    jeuvideo: () => p('M14 22 H50 Q60 22 60 36 Q60 50 50 50 Q44 50 40 42 H24 Q20 50 14 50 Q4 50 4 36 Q4 22 14 22Z', DK) + p('M15 30 v10 M10 35 h10', 'none', ` stroke="${W}" stroke-width="3"`) + c(46, 31, 3, R, n) + c(52, 38, 3, G, n),
    promener: () => tree(50, 34, 0.7) + c(24, 12, 6, SK) + thick(p('M24 18 L22 36 M23 24 L32 30 M23 24 L14 30 M22 36 L30 46 L28 58 M22 36 L16 48 L10 50', 'none', ` stroke="${G}"`), 4.5) + p('M2 60 H62', 'none', ` stroke="${G}" stroke-width="3"`),
    asseoir: () => r(16, 8, 8, 34, 3, BR) + r(16, 32, 34, 8, 3, BR) + p('M20 40 V58 M46 40 V58', 'none', ` stroke="${BR}" stroke-width="4"`) + thick(p('M44 34 L32 26', 'none'), 1),
    /* discuter */
    daccord: () => hand('rotate(-10 32 34) translate(6 6) scale(.8)') + c(52, 14, 8, G) + p('M48 14 l3 3 l6 -6', 'none', ` stroke="${W}" stroke-width="2.6"`),
    peutetre: () => c(20, 32, 13, '#D8EBC4') + c(44, 32, 13, '#F9D1D1') + qmark(32, 30, 0.7),
    moiaussi: () => bust_me({ x: 20, s: 0.6, y: 22 }) + bust({ x: 44, s: 0.6, y: 22, hair: 'long', shirt: PK }) + p('M32 10 v12 M26 16 h12', 'none', ` stroke="${G}" stroke-width="4"`),
    quelquechose: () => bust_me({ x: 22, s: 0.7, y: 18 }) + p('M36 6 H58 Q62 6 62 10 V24 Q62 28 58 28 H44 L38 34 V28 Q34 28 34 24 V10 Q34 6 38 6Z', Y) + p('M48 10 v9 M48 23 v.5', 'none', ` stroke-width="3.4"`),
    pasfini: () => hand('translate(-4 6) scale(.72)') + p('M44 30 h.1 M52 30 h.1 M60 30 h.1', 'none', ` stroke="${B}" stroke-width="6"`),
    comprendspas: () => face(26, 34, 20, 'confused') + qmark(52, 22, 0.9),
    repete: () => thick(p('M46 18 A18 18 0 1 0 50 34', 'none', ` stroke="${B}"`), 5) + p('M52 8 V20 H40', 'none', ` stroke="${B}" stroke-width="5"`) + p('M26 26 q6 -6 12 0 q4 6 -2 12 q-4 4 -4 8', 'none', ` stroke="${SK}" stroke-width="5"`),
    pasdire: () => p('M8 10 H56 Q60 10 60 14 V40 Q60 44 56 44 H26 L14 56 V44 H8 Q4 44 4 40 V14 Q4 10 8 10Z', W) + thick(p('M20 18 L44 38 M44 18 L20 38', 'none', ` stroke="${R}"`), 4.5),
    letemps: () => I.attends(),
    arrete: () => I.arreter(),
    super: () => r(26, 6, 11, 26, 5.5, SK) + r(14, 26, 34, 30, 9, SK) + p('M14 36 H40 M14 46 H40', 'none', ' stroke-width="2"') + star(52, 14, 8, Y),
    drole: () => face(32, 34, 24, 'excited') + p('M8 10 l4 4 M56 10 l-4 4', 'none', ` stroke="${O}" stroke-width="3"`),
    ohnon: () => face(32, 34, 24, 'surprised') + p('M8 34 q-4 -12 4 -20 M56 34 q4 -12 -4 -20', 'none', ` stroke="${SK}" stroke-width="5"`),
    beurk: () => face(32, 32, 26, 'disgusted'),
    ou: () => c(26, 26, 15, SB) + thick(p('M37 37 L54 54'), 7) + qmark(26, 27, 0.7),
    comment: () => p('M14 14 l14 14 M14 28 l14 -14', 'none', ` stroke="${GY}" stroke-width="4"`) + p('M36 40 h18 M36 50 h12', 'none', ` stroke="${GY}" stroke-width="4"`) + qmark(46, 22, 0.85),
    /* émotions en plus */
    fier: () => face(30, 34, 24, 'proud') + star(52, 12, 9, Y),
    frustre: () => face(32, 32, 26, 'frustrated'),
    excite: () => face(32, 34, 24, 'excited') + star(54, 10, 6, Y) + star(10, 12, 5, Y),
    ennuie: () => face(32, 32, 26, 'bored'),
    decu: () => face(32, 32, 26, 'disappointed'),
    gene: () => face(32, 32, 26, 'embarrassed'),
    timide: () => face(32, 32, 26, 'shy'),
    degoute: () => face(32, 32, 26, 'disgusted'),
    stresse: () => face(32, 32, 26, 'stressed'),
    perdu: () => face(28, 34, 22, 'confused') + qmark(52, 16, 0.7),
    jaloux: () => face(32, 32, 26, 'jealous'),
    enerve: () => face(32, 32, 26, 'annoyed'),
    seule: () => c(32, 34, 26, '#EEF2F7', ' stroke-dasharray="3 6"') + bust_me({ s: 0.5, y: 22, mood: 'sad' }),
    /* besoins en plus */
    trop: () => p('M14 20 H50 L46 58 H18Z', W) + p('M16 30 H48 L46 58 H18Z', LB, n) + p('M14 20 H50 L46 58 H18Z') + p('M20 20 q4 -12 10 -4 q4 -10 10 -2 q4 -8 8 2', LB) + drop(10, 34, 0.5) + drop(56, 40, 0.5),
    touche: () => hand('translate(2 4) scale(.8)') + c(48, 44, 13, R) + thick(p('M42 38 L54 50 M54 38 L42 50', 'none', ` stroke="${W}"`), 3.4),
    coin: () => p('M6 56 L32 10 L58 56Z', '#C9B6EA') + p('M24 56 L32 34 L40 56Z', '#7E5BB8') + p('M2 56 H62', 'none', ' stroke-width="3"'),
    eteindre: () => p('M20 10 H44 L50 30 H14Z', Y) + p('M32 30 V48 M24 56 H40', 'none', ` stroke="${DK}" stroke-width="4"`) + thick(p('M8 8 L56 56', 'none', ` stroke="${R}"`), 4),
    medicament: () => g('rotate(-35 32 32)', r(12, 22, 40, 20, 10, W) + p('M32 22 H42 Q52 22 52 32 Q52 42 42 42 H32Z', R)) + c(50, 50, 6, B) + p('M46 50 h8', 'none', ` stroke="${W}" stroke-width="2"`),
    /* symptômes */
    vomir: () => face(32, 32, 26, 'vomit'),
    tourne: () => face(32, 32, 26, 'dizzy') + p('M4 14 q6 -8 14 -2 M46 6 q8 -2 12 6', 'none', ` stroke="${P}" stroke-width="2.6"`),
    respire: () => p('M30 12 V30 M30 30 q-8 -4 -14 6 q-6 12 0 20 q8 4 14 -6Z M34 12 V30 M34 30 q8 -4 14 6 q6 12 0 20 q-8 4 -14 -6Z', PK) + p('M30 10 h4', 'none', ' stroke-width="3"'),
    fievre: () => r(26, 6, 12, 40, 6, W) + c(32, 50, 9, R) + r(29.5, 18, 5, 30, 2.5, R, n) + p('M38 14 h4 M38 22 h4 M38 30 h4', 'none', ' stroke-width="2"') + drop(52, 20, 0.6),
    tombe: () => c(44, 40, 7, SK) + thick(p('M38 44 L18 40 M30 42 L34 30 M30 42 L28 54 M18 40 L10 30 M18 40 L8 48', 'none', ` stroke="${O}"`), 5) + p('M2 60 H62', 'none', ' stroke-width="3"') + p('M50 22 l4 -6 M56 26 l6 -2', 'none', ` stroke="${GY}" stroke-width="3"`),
    cogne: () => face(32, 38, 22, 'pain') + star(32, 10, 9, Y) + p('M14 10 l4 4 M50 10 l-4 4', 'none', ` stroke="${O}" stroke-width="3"`),
    saigne: () => drop(24, 30, 1.5, R) + drop(46, 42, 0.9, R) + drop(44, 16, 0.6, R),
    toux: () => face(26, 34, 20, 'open') + cloud(50, 26, 0.55, '#E3E8EF') + cloud(54, 44, 0.4, '#E3E8EF'),
    nezcoule: () => face(32, 30, 24, 'sick') + drop(32, 54, 0.6),
    ventreva: () => I.toilettes() + p('M44 16 q6 -6 12 0 M46 24 q6 -6 12 0', 'none', ` stroke="${O}" stroke-width="2.6"`),
    maldormi: () => face(30, 36, 22, 'tired') + p('M48 4 a10 10 0 1 0 10 13 a8 8 0 0 1 -10 -13Z', Y),
    /* questions (écran Questions) */
    /* verbes en plus */
    ecouter: () => p('M24 8 C40 8 46 20 44 32 C42 42 34 42 32 50 C30 58 20 58 18 50', SK) + p('M26 22 q6 -4 10 2 q2 6 -4 10', 'none') + p('M50 20 q6 8 0 16 M56 14 q10 14 0 28', 'none', ` stroke="${B}" stroke-width="3"`),
    parler: () => face(22, 36, 16, 'open') + p('M40 10 H58 Q62 10 62 14 V28 Q62 32 58 32 H48 L42 38 V32 H40 Q36 32 36 28 V14 Q36 10 40 10Z', Y) + p('M42 18 h14 M42 24 h9', 'none', ' stroke-width="2.4"'),
    donner: () => hand('rotate(-90 32 32) translate(-16 6) scale(.78)') + r(40, 10, 18, 18, 3, R) + p('M49 10 v18 M40 19 h18', 'none', ` stroke="${Y}" stroke-width="3"`) + arrowR(30, 50, 22, G),
    prendre: () => bust({ x: 24, s: 0.86, y: 8, hair: 'long', hc: HB, shirt: PK }) + bust_me({ x: 46, s: 0.55, y: 8 }) + p('M30 46 Q42 52 52 40', 'none', ` stroke="${SK}" stroke-width="6"`),
    ranger: () => r(18, 8, 12, 18, 2, R) + c(42, 18, 8, B) + p('M8 30 H56 L52 58 H12Z', BB) + p('M8 30 L14 24 H50 L56 30', BB) + p('M24 42 h16', 'none', ' stroke-width="3"'),
    cuisiner: () => p('M10 30 H54 V48 Q54 56 46 56 H18 Q10 56 10 48Z', GY) + p('M4 34 h6 M54 34 h6', 'none', ' stroke-width="4"') + e(32, 30, 22, 4, DK) + p('M24 20 q-3 -5 0 -10 M32 18 q-3 -5 0 -10 M40 20 q-3 -5 0 -10', 'none', ` stroke="${GY}" stroke-width="2.6"`),
    bisou: () => face(26, 34, 22, 'calm') + heart(50, 14, 0.38, R) + heart(56, 34, 0.24, PK),
    peindre: () => p('M32 8 C14 8 6 22 8 34 C10 46 22 50 26 44 C30 38 22 34 28 30 C34 26 44 32 50 28 C58 22 52 8 32 8Z', '#F1E3C8') + c(20, 22, 4, R, n) + c(32, 16, 4, B, n) + c(44, 18, 4, Y, n) + c(18, 34, 4, G, n) + g('rotate(35 46 44)', r(42, 30, 8, 28, 3, BR) + p('M42 30 q4 -10 8 0Z', DK)),
    cachecache: () => tree(24, 34, 1.15) + c(48, 30, 7, SK) + p('M41 28 h14', 'none', ` stroke="${HB}" stroke-width="3"`) + dot(46, 31, 1.6) + p('M44 38 v18 M52 38 v18', 'none', ` stroke="${B}" stroke-width="5"`),
    sauter: () => c(32, 10, 7, SK) + thick(p('M32 18 V36 M32 24 L20 14 M32 24 L44 14 M32 36 L24 46 L28 52 M32 36 L40 46 L36 52', 'none', ` stroke="${O}"`), 5) + p('M14 60 H50', 'none', ' stroke-width="3"') + p('M22 56 q10 -4 20 0', 'none', ` stroke="${GY}" stroke-width="2.4"`),
    st_youcan: () => bust({ x: 24, s: 0.8, y: 12, hair: 'short', hc: HD, shirt: B }) + qmark(50, 22, 0.9),
    st_go: () => bust_me({ x: 20, s: 0.7, y: 18 }) + arrowR(34, 28, 22, G) + p('M44 52 V40 L52 34 L60 40 V52Z', R),
    st_did: () => bust_me({ x: 22, s: 0.7, y: 18 }) + clock(48, 22, 12) + p('M30 10 a18 18 0 0 1 8 -4', 'none', ` stroke="${B}" stroke-width="3"`) + p('M33 4 l5 2 l-3 5', 'none', ` stroke="${B}" stroke-width="3"`),
    lire_v: () => c(32, 17, 12, SK) + p('M20 15 Q21 4 32 4 Q43 4 44 15 Q38 9 32 10 Q26 9 20 15Z', HB) + p('M26 19 q2 2 4 0 M34 19 q2 2 4 0', 'none') + g('translate(14 30) scale(.56)', I.livre()),
    mesmots: () => r(8, 10, 34, 44, 4, W) + p('M14 22 h20 M14 30 h20 M14 38 h12', 'none', ` stroke="${GY}" stroke-width="3"`) + g('rotate(40 46 34)', p('M42 10 h8 v34 l-4 8 l-4 -8Z', Y) + p('M42 44 h8')) + star(20, 48, 0, Y),
    st_see: () => bust_me({ x: 22, s: 0.7, y: 18 }) + p('M30 22 Q46 4 62 22 Q46 40 30 22Z', W) + c(46, 22, 6, B) + dot(46, 22, 2.6),
    q_yesno: () => c(20, 32, 15, G) + p('M13 32 l5 5 l10 -10', 'none', ` stroke="${W}" stroke-width="3.6"`) + c(44, 32, 15, R) + p('M38 26 l12 12 M50 26 l-12 12', 'none', ` stroke="${W}" stroke-width="3.6"`),
    q_choice: () => r(4, 16, 24, 30, 5, O) + r(36, 16, 24, 30, 5, B) + qmark(32, 54, 0.4),
    q_said: () => p('M8 10 H56 Q60 10 60 14 V40 Q60 44 56 44 H26 L14 56 V44 H8 Q4 44 4 40 V14 Q4 10 8 10Z', Y) + I.mic_s()
  });
  /* ---------- Étapes 2 à 5 : animaux, couleurs, pronoms, temps, mots pour relier ---------- */
  const blob = (f) => p('M32 7 C45 7 55 16 54 28 C53 39 60 47 51 55 C42 62 32 54 23 57 C12 60 5 48 9 37 C13 27 7 15 19 10 C23 8 27 7 32 7Z', f) + e(23, 22, 6, 3.4, 'rgba(255,255,255,.55)', n);
  const cal = () => r(8, 12, 48, 44, 6, W) + p('M8 26 H56', 'none') + r(8, 12, 48, 14, 6, R) + p('M19 6 v11 M45 6 v11', 'none', ' stroke-width="3.4"');
  const ptr = (x1, y1, x2, y2, col = O) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7, l = (d) => (x2 - h * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - h * Math.sin(a + d)).toFixed(1);
    return p(`M${x1} ${y1} L${x2} ${y2} M${l(0.6)} L${x2} ${y2} L${l(-0.6)}`, 'none', ` stroke="${col}" stroke-width="4.5"`);
  };
  const boy = (o = {}) => bust(Object.assign({ hair: 'short', hc: HD, shirt: B }, o));
  const girl = (o = {}) => bust(Object.assign({ hair: 'long', hc: HB, shirt: PK }, o));
  Object.assign(I, {
    oiseau: () => e(28, 38, 18, 13, LB) + p('M16 36 q12 -12 24 1 q-12 6 -24 -1Z', B) + c(43, 25, 10, LB) + p('M52 23 l9 3 l-9 4Z', O) + dot(45, 23, 2.2) + p('M24 50 v8 M32 50 v8 M20 58 h8 M28 58 h8', 'none'),
    poisson: () => p('M6 32 Q22 12 42 32 Q22 52 6 32Z', O) + p('M42 32 L58 18 V46Z', O) + c(16, 29, 3, W) + dot(16, 29, 1.8) + p('M26 23 q5 9 0 18 M32 26 q3 6 0 12', 'none', ' stroke-width="1.8"') + c(52, 12, 3, SB) + c(46, 6, 2, SB),
    lapin: () => e(23, 16, 5.5, 14, W) + e(41, 16, 5.5, 14, W) + e(23, 17, 2.4, 9, PK, n) + e(41, 17, 2.4, 9, PK, n) + c(32, 41, 17, W) + dot(25, 38, 2.3) + dot(39, 38, 2.3) + p('M29.5 44 h5 l-2.5 2.6Z', PK) + p('M32 46.6 v3 M22 47 h-9 M42 47 h9 M22 50 l-8 3 M42 50 l8 3', 'none', ' stroke-width="1.6"'),
    vache: () => p('M17 15 q-8 -8 -8 2 M47 15 q8 -8 8 2', 'none', ' stroke-width="3.4"') + e(11, 25, 7, 4.5, W) + e(53, 25, 7, 4.5, W) + p('M17 13 H47 Q52 30 47 42 H17 Q12 30 17 13Z', W) + p('M20 14 q8 4 5 12 q-7 0 -8 -7Z', K, n) + p('M44 30 q-6 2 -4 8 q5 0 6 -4Z', K, n) + e(32, 47, 15, 10, PK) + dot(27, 47, 2.2) + dot(37, 47, 2.2) + dot(25, 28, 2.5) + dot(39, 28, 2.5),
    cochon: () => p('M15 20 L13 7 L25 15Z M49 20 L51 7 L39 15Z', PK) + c(32, 35, 21, PK) + e(32, 42, 9, 6.5, '#F07C9E') + e(29, 42, 1.8, 2.4, K, n) + e(35, 42, 1.8, 2.4, K, n) + dot(24, 31, 2.4) + dot(40, 31, 2.4),
    canard: () => e(28, 42, 21, 13, Y) + p('M14 40 q10 -8 20 2', 'none') + c(43, 23, 11, Y) + p('M52 22 l10 3 l-10 4Z', O) + dot(46, 21, 2.3) + p('M4 46 q8 10 20 8', 'none', ` stroke="${LB}" stroke-width="3"`),
    cheval: () => p('M20 60 L22 32 Q20 12 38 8 L43 3 L45 10 Q58 18 58 35 Q58 44 49 44 Q42 44 40 37 L38 60Z', BR) + p('M22 32 Q20 14 35 8 Q29 19 29 32Z', HD) + dot(45, 21, 2.5) + dot(53, 37, 1.6),
    mouton: () => c(20, 30, 9, W) + c(29, 24, 9, W) + c(38, 29, 9, W) + c(27, 37, 10, W) + c(15, 39, 8, W) + c(38, 39, 8, W) + p('M20 47 v10 M34 47 v10', 'none', ' stroke-width="3.4"') + e(48, 31, 8, 10, DK) + e(41, 24, 4, 2.5, DK) + c(46, 29, 1.7, W, n) + c(51, 29, 1.7, W, n),
    lion: () => c(32, 32, 27, O) + c(32, 34, 17, Y) + e(20, 20, 5, 5, Y) + e(44, 20, 5, 5, Y) + dot(26, 31, 2.3) + dot(38, 31, 2.3) + p('M28.5 37 h7 l-3.5 3.5Z', BR) + p('M32 40.5 q-3 4 -6.5 2 M32 40.5 q3 4 6.5 2', 'none', ' stroke-width="1.8"'),
    couleurs: () => p('M32 7 C15 7 5 20 7 34 C9 49 24 58 33 53 C39 49 33 42 39 40 C47 37 58 40 58 27 C58 15 46 7 32 7Z', CR) + c(19, 24, 5.5, R, n) + c(31, 16, 5.5, Y, n) + c(44, 20, 5.5, B, n) + c(17, 38, 5.5, G, n) + c(29, 44, 4, P, n),
    col_rouge: () => blob(R), col_bleu: () => blob(B), col_jaune: () => blob(Y), col_vert: () => blob(G), col_orange: () => blob(O),
    col_rose: () => blob(PK), col_violet: () => blob(P), col_noir: () => blob('#2A2D33'), col_blanc: () => blob(W), col_marron: () => blob(BR),
    beau: () => face(29, 37, 21, 'proud') + star(52, 12, 8, Y) + star(12, 12, 5, Y) + star(56, 32, 4, Y),
    propre: () => tshirt(W) + c(49, 12, 6, SB) + c(56, 23, 4, SB) + c(44, 24, 3, SB) + star(13, 12, 6, Y),
    sale: () => tshirt(W) + p('M23 30 q5 -5 9 0 q4 5 -1 9 q-7 2 -8 -3Z', BR, n) + c(38, 43, 4, BR, n) + c(27, 47, 3, BR, n) + c(41, 30, 2.4, BR, n),
    casse: () => p('M13 18 H49 L45 55 H17Z', LB) + p('M31 18 L35 28 L28 36 L35 45 L31 55', 'none', ' stroke-width="3.2"') + p('M49 26 q11 0 9 10 q-2 8 -11 6', 'none') + p('M8 8 l5 5 M56 6 l-4 5', 'none', ` stroke="${O}" stroke-width="3"`),
    gentil: () => face(26, 37, 21, 'happy') + heart(50, 17, 0.5, R),
    pr_je: () => c(32, 34, 29, '#FFE9A8', n) + bust_me({ mood: 'happy' }) + ptr(56, 12, 44, 30, O),
    pr_tu: () => boy({ x: 26, s: 0.8, y: 14 }) + ptr(40, 44, 58, 58, O) + c(58, 10, 5, Y),
    pr_il: () => boy({ x: 26, s: 0.85, y: 10 }) + ptr(60, 14, 46, 28, O),
    pr_elle: () => girl({ x: 26, s: 0.85, y: 10 }) + ptr(60, 14, 46, 28, O),
    pr_nous: () => p('M6 60 Q32 28 58 60', 'none', ' stroke="#F7CE46" stroke-width="5"') + bust_me({ x: 20, s: 0.66, y: 22 }) + girl({ x: 44, s: 0.66, y: 22 }),
    pr_vous: () => boy({ x: 18, s: 0.62, y: 26 }) + girl({ x: 42, s: 0.62, y: 26 }) + ptr(32, 6, 32, 22, O),
    pr_ils: () => boy({ x: 20, s: 0.62, y: 26 }) + boy({ x: 44, s: 0.62, y: 26, shirt: G, hc: HY }) + ptr(60, 6, 48, 20, O),
    pr_elles: () => girl({ x: 20, s: 0.62, y: 26 }) + girl({ x: 44, s: 0.62, y: 26, shirt: P, hair: 'pig' }) + ptr(60, 6, 48, 20, O),
    lien: () => g('rotate(-35 32 32)', r(6, 23, 30, 18, 9, 'none', ' stroke-width="5.5"') + r(28, 23, 30, 18, 9, 'none', ` stroke="${B}" stroke-width="5.5"`)),
    t_hier: () => cal() + g('rotate(180 32 41)', arrowR(19, 41, 26, B)),
    t_demain: () => cal() + arrowR(19, 41, 26, GD),
    t_auj: () => cal() + star(32, 41, 10, Y),
    t_maint: () => clock(32, 35, 23) + c(32, 35, 2.4, K, n) + star(53, 10, 6, Y),
    c_et: () => r(8, 8, 48, 48, 14, '#EEF1F5') + thick(p('M32 18 V46 M18 32 H46', 'none', ` stroke="${DK}"`), 7),
    c_parceque: () => p('M32 6 a15 15 0 0 1 9 27 v7 h-18 v-7 a15 15 0 0 1 9 -27Z', Y) + r(24, 42, 16, 6, 2, GY) + r(26, 50, 12, 6, 3, GY) + p('M32 34 v-9 M28 21 l4 4 l4 -4', 'none', ' stroke-width="2"'),
    c_apres: () => r(4, 20, 20, 24, 5, LB) + p('M10 32 h8', 'none') + arrowR(26, 32, 13, K) + r(42, 20, 18, 24, 5, '#B9E4BF') + c(51, 32, 3, GD, n),
    c_mais: () => p('M8 48 H32 Q46 48 46 34 V18', 'none', ` stroke="${P}" stroke-width="5.5"`) + p('M37 25 L46 14 L55 25', 'none', ` stroke="${P}" stroke-width="5.5"`) + p('M32 48 H56', 'none', ` stroke="${GY}" stroke-width="5.5" stroke-dasharray="4 5"`),
    c_alors: () => p('M8 25 H38 M8 39 H38', 'none', ' stroke-width="5"') + p('M34 14 L52 32 L34 50', 'none', ' stroke-width="5"'),
    c_quand: () => clock(25, 34, 19) + arrowR(44, 34, 14, B),
    chevre: () => p('M20 18 Q14 4 22 6 M44 18 Q50 4 42 6', 'none', ` stroke="${BR}" stroke-width="4"`) + e(14, 26, 7, 4, W) + e(50, 26, 7, 4, W) + p('M20 16 H44 Q48 30 42 44 Q38 52 32 52 Q26 52 22 44 Q16 30 20 16Z', W) + e(32, 44, 8, 6, PK) + dot(25, 28, 2.4) + dot(39, 28, 2.4) + p('M28 52 Q32 62 36 52Z', GY),
    poule: () => p('M24 14 q2 -8 6 -2 q3 -7 6 0 q4 -6 5 3Z', R) + e(32, 40, 20, 17, W) + c(36, 22, 9, W) + p('M44 21 l8 2 l-8 3Z', O) + dot(38, 20, 2) + p('M38 28 q2 5 -1 7', 'none', ` stroke="${R}" stroke-width="3"`) + p('M26 56 v6 M36 56 v6', 'none', ` stroke="${O}" stroke-width="3"`),
    ane: () => e(20, 12, 5, 12, GY) + e(42, 12, 5, 12, GY) + p('M18 22 H46 Q50 40 42 54 Q32 60 22 54 Q14 40 18 22Z', GY) + e(32, 50, 10, 7, CR) + dot(25, 32, 2.4) + dot(39, 32, 2.4) + dot(29, 50, 1.6) + dot(35, 50, 1.6),
    souris: () => c(18, 22, 9, GY) + c(46, 22, 9, GY) + c(18, 22, 5, PK, n) + c(46, 22, 5, PK, n) + e(32, 38, 16, 14, GY) + dot(26, 36, 2.2) + dot(38, 36, 2.2) + c(32, 44, 3, PK) + p('M18 44 h-10 M18 48 l-9 3 M46 44 h10 M46 48 l9 3', 'none', ' stroke-width="1.6"'),
    tortue: () => p('M10 44 Q12 20 32 20 Q52 20 54 44Z', G) + p('M20 44 L26 30 H38 L44 44 M26 30 L32 22 L38 30', 'none', ' stroke-width="2"') + c(58, 40, 6, '#B6D98C') + dot(60, 39, 1.4) + e(16, 48, 5, 3, '#B6D98C') + e(46, 48, 5, 3, '#B6D98C') + p('M8 44 H54', 'none'),
    ours: () => c(16, 18, 8, BR) + c(48, 18, 8, BR) + c(32, 36, 22, BR) + e(32, 44, 10, 8, BB) + e(32, 40, 4, 3, K) + dot(24, 32, 2.4) + dot(40, 32, 2.4),
    singe: () => c(12, 32, 8, BR) + c(52, 32, 8, BR) + c(32, 30, 20, BR) + p('M20 30 Q20 18 32 22 Q44 18 44 30 Q46 46 32 50 Q18 46 20 30Z', BB) + dot(26, 30, 2.2) + dot(38, 30, 2.2) + p('M26 40 q6 5 12 0', 'none'),
    elephant: () => e(12, 28, 10, 15, GY) + e(52, 28, 10, 15, GY) + c(32, 28, 17, '#B7BEC8') + p('M28 38 Q28 58 20 58 M36 38 Q36 60 22 60', 'none', ' stroke-width="2.4"') + p('M28 38 Q26 58 20 58 Q22 62 26 60 Q36 58 36 38Z', '#B7BEC8') + dot(25, 26, 2.2) + dot(39, 26, 2.2),
    girafe: () => p('M26 60 V26 H36 V60Z', Y) + e(36, 16, 13, 9, Y) + p('M30 8 v-4 M38 8 v-4', 'none', ` stroke="${BR}" stroke-width="3"`) + c(30, 31, 2.4, BR, n) + c(33, 40, 2.6, BR, n) + c(29, 48, 2.4, BR, n) + c(33, 55, 2.2, BR, n) + dot(38, 14, 2) + e(46, 19, 3, 2, BR, n),
    serpent: () => p('M8 50 Q16 38 26 48 Q36 58 44 44 Q50 32 40 26 Q32 22 40 14', 'none', ` stroke="${G}" stroke-width="9"`) + c(42, 13, 6, G) + dot(43, 11, 1.6) + p('M47 15 l5 2 m-5 -2 l4 -3', 'none', ` stroke="${R}" stroke-width="1.6"`),
    grenouille: () => c(20, 18, 8, G) + c(44, 18, 8, G) + c(20, 18, 4, W) + c(44, 18, 4, W) + dot(20, 18, 2) + dot(44, 18, 2) + e(32, 38, 24, 18, G) + p('M18 40 q14 10 28 0', 'none') + c(16, 44, 2, '#2F8A4E', n) + c(48, 44, 2, '#2F8A4E', n),
    abeille: () => e(22, 22, 9, 12, SB) + e(42, 22, 9, 12, SB) + e(32, 38, 18, 13, Y) + p('M26 26 v24 M34 25 v26', 'none', ' stroke-width="4"') + c(50, 36, 6, K) + c(52, 34, 1.6, W, n) + p('M14 38 l-6 0', 'none', ' stroke-width="3"'),
    papillon: () => p('M32 32 Q14 6 6 20 Q4 34 32 32Z', P) + p('M32 32 Q50 6 58 20 Q60 34 32 32Z', P) + p('M32 32 Q14 56 12 46 Q12 36 32 32Z', PK) + p('M32 32 Q50 56 52 46 Q52 36 32 32Z', PK) + e(32, 32, 3, 12, K) + p('M30 20 q-3 -6 -6 -8 M34 20 q3 -6 6 -8', 'none', ' stroke-width="1.8"'),
    escargot: () => p('M6 50 H58', 'none', ` stroke="${GY}" stroke-width="3"`) + c(36, 34, 14, BB) + p('M36 34 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -4', 'none', ' stroke-width="2"') + p('M8 48 Q8 36 18 38 L22 48Z', '#B6D98C') + p('M12 37 l-3 -9 M17 37 l1 -9', 'none', ' stroke-width="2"'),
    tomate: () => c(32, 36, 20, R) + p('M32 16 l-8 -4 l6 6 l-4 -10 l6 8 l2 -10 l2 10 l6 -8 l-4 10 l6 -6 l-8 4Z', G) + e(24, 30, 4, 3, 'rgba(255,255,255,.5)', n),
    poire: () => p('M32 12 Q40 12 40 26 Q52 36 46 50 Q40 60 32 60 Q24 60 18 50 Q12 36 24 26 Q24 12 32 12Z', '#B6D98C') + p('M32 12 V4', 'none', ` stroke="${BR}" stroke-width="3"`) + e(40, 8, 6, 3, G),
    raisin: () => [[24, 20], [36, 20], [18, 31], [30, 31], [42, 31], [24, 42], [36, 42], [30, 53]].map(([x, y]) => c(x, y, 7, P)).join('') + p('M30 14 V4 M30 8 q8 -4 12 0', 'none', ` stroke="${G}" stroke-width="2.6"`),
    cerise: () => c(20, 46, 10, R) + c(44, 46, 10, R) + p('M20 36 Q24 16 40 8 M44 36 Q42 20 40 8', 'none', ` stroke="${G}" stroke-width="2.6"`) + e(46, 10, 7, 3, G),
    orangef: () => c(32, 36, 22, O) + e(38, 12, 8, 4, G) + p('M32 14 v-4', 'none', ` stroke="${BR}" stroke-width="2.4"`) + dot(26, 30, 1) + dot(36, 40, 1) + dot(40, 30, 1),
    salade: () => p('M10 40 Q8 18 22 14 Q30 4 42 12 Q56 14 54 32 Q58 46 46 52 H20 Q8 50 10 40Z', '#8FD07A') + p('M32 52 V22 M32 34 l-10 -8 M32 40 l10 -8', 'none', ` stroke="${GD}" stroke-width="2"`),
    glace: () => p('M22 30 L32 60 L42 30Z', BB) + p('M24 36 l14 6 M27 44 l10 -6', 'none', ' stroke-width="1.6"') + c(32, 22, 11, PK) + c(24, 28, 6, PK) + c(40, 28, 6, PK) + c(30, 12, 3, R),
    jambon: () => p('M8 36 Q8 16 32 16 Q56 16 56 36 Q56 50 32 50 Q8 50 8 36Z', '#F6A3B4') + e(32, 34, 14, 9, '#F9C6D1', n) + p('M8 36 Q8 50 32 50 Q56 50 56 36', 'none', ` stroke="${W}" stroke-width="4"`),
    viande: () => p('M10 34 Q8 18 26 16 Q46 12 54 26 Q60 42 42 48 Q22 54 12 44Z', '#B4473C') + p('M18 32 q10 -10 26 -6', 'none', ` stroke="${W}" stroke-width="3"`),
    saucisse: () => g('rotate(-20 32 32)', r(8, 24, 48, 16, 8, '#B4473C')) + p('M16 30 l4 6 M26 26 l4 6 M36 22 l4 6', 'none', ' stroke-width="1.6"'),
    sandwich: () => p('M6 30 L32 12 L58 30Z', BB) + r(6, 30, 52, 6, 2, G) + r(6, 36, 52, 6, 2, '#F6A3B4') + r(6, 42, 52, 6, 2, Y) + p('M6 48 H58 L56 54 H8Z', BB),
    crepe: () => e(32, 40, 26, 14, '#F3D08A') + e(32, 37, 20, 9, '#F6DFA6', n) + c(24, 36, 3, '#E3B072', n) + c(38, 40, 2.4, '#E3B072', n) + p('M26 26 q6 -10 14 0', 'none', ` stroke="${GY}" stroke-width="2"`),
    compote: () => bowl(W) + e(32, 33, 24, 5, '#F3D08A') + p('M44 26 l10 -16', 'none', ` stroke="${GY}" stroke-width="4"`),
    lit: () => bed(),
    table: () => r(6, 22, 52, 8, 2, BR) + p('M12 30 V56 M52 30 V56', 'none', ` stroke="${BR}" stroke-width="5"`),
    chaise: () => p('M18 6 V54 M18 30 H46 V54 M18 6 h4', 'none', ` stroke="${BR}" stroke-width="5"`) + r(16, 26, 32, 6, 2, BB),
    porte: () => r(16, 4, 32, 56, 3, BR) + c(42, 34, 2.6, Y) + r(22, 10, 20, 16, 2, '#C98A55', n) + r(22, 32, 20, 22, 2, '#C98A55', n),
    fenetre: () => r(8, 10, 48, 44, 4, SB) + p('M32 10 V54 M8 32 H56', 'none', ' stroke-width="3"') + cloud(22, 22, 0.5),
    cle: () => c(18, 32, 12, Y) + c(18, 32, 5, W) + r(28, 29, 30, 6, 2, Y) + r(46, 35, 4, 7, 1, Y) + r(54, 35, 4, 9, 1, Y),
    sac: () => r(10, 20, 44, 38, 8, B) + p('M22 20 Q22 6 32 6 Q42 6 42 20', 'none', ' stroke-width="3"') + r(18, 34, 28, 14, 4, LB) + p('M18 40 h28', 'none'),
    ciseaux: () => c(18, 46, 8, R) + c(18, 46, 4, W) + c(34, 54, 8, R) + c(34, 54, 4, W) + p('M22 40 L50 10 M28 48 L56 18', 'none', ` stroke="${DK}" stroke-width="4"`),
    colle: () => r(22, 22, 20, 36, 4, P) + r(24, 12, 16, 12, 3, W) + r(26, 6, 12, 8, 3, Y),
    ordinateur: () => r(12, 12, 40, 28, 3, DK) + r(16, 16, 32, 20, 1, SB) + p('M6 48 H58 L54 42 H10Z', GY),
    savon: () => r(12, 30, 40, 22, 9, PK) + c(20, 20, 5, SB) + c(32, 14, 6, SB) + c(44, 22, 4, SB),
    serviette: () => r(14, 8, 36, 46, 4, LB) + p('M14 44 H50 M14 48 H50', 'none', ` stroke="${W}" stroke-width="2"`) + p('M10 8 H54', 'none', ' stroke-width="4"'),
    couche: () => p('M8 18 H56 Q56 44 32 54 Q8 44 8 18Z', W) + r(8, 16, 10, 8, 3, LB) + r(46, 16, 10, 8, 3, LB),
    biberon: () => r(22, 22, 20, 36, 6, W) + p('M22 34 H42 V52 Q42 58 36 58 H28 Q22 58 22 52Z', SB) + r(20, 16, 24, 8, 3, LB) + p('M27 16 Q28 6 32 4 Q36 6 37 16Z', BB),
    tetine: () => e(32, 38, 22, 12, LB) + c(32, 38, 6, W) + p('M28 26 Q28 10 32 10 Q36 10 36 26Z', BB) + p('M32 50 v6 m-6 0 a6 6 0 0 0 12 0', 'none', ' stroke-width="2.4"'),
    robe: () => p('M24 6 L20 14 L24 22 L10 58 H54 L40 22 L44 14 L40 6 Q32 14 24 6Z', PK) + p('M22 22 H42', 'none'),
    jupe: () => p('M20 14 H44 L56 54 H8Z', P) + r(20, 12, 24, 6, 2, P),
    bottes: () => p('M10 8 H24 V44 H36 Q40 44 40 50 V56 H10Z', Y) + p('M34 8 H48 V44 H56 Q60 44 60 50 V56 H34Z', Y),
    gants: () => hand('translate(0 4) scale(.62)', R) + hand('translate(24 10) scale(.62)', R),
    echarpe: () => p('M10 18 Q32 30 54 18 L54 28 Q32 40 10 28Z', R) + p('M40 32 L44 58 H34 L32 34Z', R) + p('M36 56 v4 M40 56 v4', 'none', ' stroke-width="2"'),
    chapeau: () => e(32, 44, 28, 8, BR) + p('M16 44 Q14 16 32 16 Q50 16 48 44Z', BR) + r(16, 34, 32, 6, 1, R),
    parapluie: () => p('M4 32 Q32 2 60 32Z', B) + p('M4 32 Q11 26 18 32 Q25 26 32 32 Q39 26 46 32 Q53 26 60 32', 'none') + p('M32 32 V54 q0 6 -6 6 q-5 0 -5 -5', 'none', ' stroke-width="3"'),
    fleur: () => [0, 72, 144, 216, 288].map((a) => c(32 + 10 * Math.cos(a * Math.PI / 180), 24 + 10 * Math.sin(a * Math.PI / 180), 8, PK)).join('') + c(32, 24, 6, Y) + p('M32 34 V60 M32 50 q-10 -2 -12 -10 q10 0 12 10', 'none', ` stroke="${G}" stroke-width="3"`),
    arbre: () => tree(32, 38, 1.55),
    lune: () => p('M40 8 A24 24 0 1 0 56 44 A18 18 0 1 1 40 8Z', Y) + star(16, 14, 4, Y),
    nuage: () => cloud(32, 34, 1.6, W),
    neige: () => p('M32 6 V58 M9 19 L55 45 M9 45 L55 19 M26 10 l6 6 l6 -6 M26 54 l6 -6 l6 6', 'none', ` stroke="${B}" stroke-width="3.4"`),
    train: () => r(8, 16, 34, 32, 4, R) + r(42, 26, 14, 22, 3, R) + r(12, 20, 12, 10, 2, SB) + r(28, 20, 10, 10, 2, SB) + r(46, 18, 6, 8, 1, DK) + c(16, 52, 5, DK) + c(32, 52, 5, DK) + c(48, 52, 5, DK) + p('M4 58 H60', 'none'),
    avion: () => p('M6 34 L50 30 Q60 30 60 34 Q60 38 50 38 L6 34Z', W) + p('M26 32 L18 14 H26 L38 31 M26 36 L18 54 H26 L38 37 M8 34 L4 24 H10 L14 33', W),
    bus: () => r(6, 14, 52, 36, 6, Y) + r(10, 18, 10, 12, 2, SB) + r(23, 18, 10, 12, 2, SB) + r(36, 18, 10, 12, 2, SB) + r(48, 18, 6, 22, 2, SB) + c(18, 52, 5, DK) + c(46, 52, 5, DK),
    bateau: () => p('M6 40 H58 L50 54 H14Z', R) + p('M30 6 V40 M30 8 L50 34 H30', 'none') + p('M30 8 L50 34 H30Z', W) + p('M4 58 q7 -4 14 0 q7 4 14 0 q7 -4 14 0 q7 4 14 0', 'none', ` stroke="${B}" stroke-width="2.4"`),
    trottinette: () => p('M44 8 L48 50 M38 8 H50 M12 50 H48', 'none', ` stroke="${B}" stroke-width="4"`) + c(14, 52, 6, DK) + c(48, 52, 6, DK),
    toboggan: () => p('M10 58 V14 H22 V58 M10 26 H22 M10 38 H22 M22 14 Q32 14 40 36 Q46 52 58 56', 'none', ' stroke-width="3"') + p('M22 14 Q32 14 40 36 Q46 52 58 56 L58 50 Q48 46 42 32 Q34 14 22 20Z', O),
    balancoire: () => p('M8 58 L18 6 H46 L56 58', 'none', ` stroke="${BR}" stroke-width="4"`) + p('M26 6 V40 M38 6 V40', 'none', ' stroke-width="2"') + r(22, 40, 20, 6, 2, R),
    cadeau: () => r(10, 26, 44, 32, 3, R) + r(8, 18, 48, 10, 3, R) + r(28, 18, 8, 40, 0, Y) + p('M32 18 Q20 4 16 12 Q16 18 32 18 Q48 18 48 12 Q44 4 32 18', 'none', ` stroke="${Y}" stroke-width="3"`),
    anniversaire: () => r(10, 32, 44, 24, 4, PK) + p('M10 42 q6 4 11 0 q6 4 11 0 q6 4 11 0 q6 4 11 0', 'none', ` stroke="${W}" stroke-width="3"`) + [20, 32, 44].map((x) => r(x - 2, 18, 4, 14, 1, LB) + p(`M${x} 18 q-3 -5 0 -9 q3 4 0 9Z`, O)).join(''),
    garcon: () => boy({ hair: 'short', hc: HB, shirt: G }),
    fille: () => girl({ hair: 'pig', hc: HD, shirt: P }),
    adv_joie: () => face(28, 36, 21, 'happy') + note(50, 22, 0.8, P) + star(54, 46, 6, Y) + star(10, 12, 5, Y),
    adv_vite: () => p('M4 22 h16 M2 32 h18 M6 42 h14', 'none', ` stroke="${GY}" stroke-width="4"`) + c(40, 12, 6, SK) + thick(p('M40 19 V36 M40 24 L30 30 M40 24 L52 20 M40 36 L32 48 L26 50 M40 36 L50 46 L56 44', 'none', ` stroke="${O}"`), 5),
    adv_doux: () => p('M14 54 Q20 26 50 8 Q46 36 22 48 Z', W) + p('M14 54 Q30 30 48 12', 'none') + p('M24 40 l-6 -6 M30 32 l-6 -7 M36 25 l-5 -7', 'none', ' stroke-width="1.8"'),
    adv_lent: () => p('M6 50 H58', 'none', ` stroke="${GY}" stroke-width="3"`) + c(36, 36, 13, BB) + p('M36 36 m-6 0 a6 6 0 1 1 6 6', 'none', ' stroke-width="2"') + p('M10 48 Q12 40 22 42 L26 48Z', '#B6D98C') + p('M14 41 l-3 -8 M19 41 l1 -8', 'none', ' stroke-width="2"'),
    meteo_soleil: () => sun(32, 32, 13),
    meteo_pluie: () => cloud(32, 26, 1.4, GY) + drop(20, 50, 0.6) + drop(32, 54, 0.6) + drop(44, 50, 0.6),
    apprendre: () => p('M6 16 Q20 10 32 18 Q44 10 58 16 V52 Q44 46 32 54 Q20 46 6 52Z', W) + p('M32 18 V54', 'none') + p('M12 24 q8 -3 15 1 M12 32 q8 -3 15 1 M37 25 q8 -4 15 -1', 'none', ` stroke="${GY}" stroke-width="2.4"`) + star(48, 38, 8, Y)
  });
  /* Ajouts 4.10 : sorties, restauration rapide, véhicules, métiers, jouets */
  I.burger = () => p('M10 30 Q10 12 32 12 Q54 12 54 30Z', BB) + [22, 30, 38, 44].map((x, i) => e(x, 19 + (i % 2) * 3, 1.4, 0.9, CR, n)).join('') + p('M8 34 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0', 'none', ` stroke="${G}" stroke-width="4"`) + r(9, 36, 46, 8, 4, BR) + p('M10 46 H54', 'none', ` stroke="${Y}" stroke-width="4"`) + p('M10 48 H54 Q54 56 46 56 H18 Q10 56 10 48Z', BB),
  I.restaurant = () => c(32, 36, 20, W) + c(32, 36, 13, 'none', ` stroke="${GY}"`) + p('M6 10 V24 M10 10 V24 M14 10 V24 M6 24 Q10 30 14 24 M10 28 V58', 'none', ' stroke-width="2.6"') + p('M54 10 Q46 22 54 34 V58', W) + p('M54 10 V58'),
  I.cinema = () => p('M14 24 L50 24 L45 58 H19Z', W) + p('M20 24 L23 58 M32 24 V58 M44 24 L41 58', 'none', ` stroke="${R}" stroke-width="4"`) + p('M14 24 L50 24 L45 58 H19Z') + [[18, 20], [26, 15], [34, 18], [42, 15], [48, 21], [22, 12], [38, 10], [30, 9]].map(([x, y]) => c(x, y, 5, CR)).join(''),
  I.hopital = () => r(10, 18, 44, 40, 3, W) + r(24, 6, 16, 14, 2, W) + p('M32 9 v8 M28 13 h8', 'none', ` stroke="${R}" stroke-width="3"`) + [16, 28, 40].map((x) => r(x, 26, 8, 8, 1.5, SB)).join('') + r(16, 40, 8, 8, 1.5, SB) + r(40, 40, 8, 8, 1.5, SB) + r(27, 42, 10, 16, 1.5, B),
  I.foot = () => c(32, 32, 24, W) + p('M32 22 L41 28.5 L37.5 39 H26.5 L23 28.5Z', K) + p('M32 22 V8 M41 28.5 L54 24 M37.5 39 L45 52 M26.5 39 L19 52 M23 28.5 L10 24', 'none') + c(32, 32, 24, 'none'),
  I.soda = () => p('M18 14 H46 L42 58 H22Z', R) + r(16, 8, 32, 8, 3, W) + p('M36 8 L40 2 H46', 'none', ' stroke-width="3"') + p('M20 30 H44 L43 40 H21Z', W) + c(26, 48, 1.6, W, n) + c(36, 52, 1.4, W, n) + c(32, 46, 1.2, W, n),
  I.chips = () => p('M14 10 Q32 14 50 10 L46 58 Q32 54 18 58Z', Y) + p('M14 10 Q32 14 50 10 M18 58 Q32 54 46 58', 'none') + e(32, 34, 10, 8, BB) + e(32, 34, 10, 8, 'none') + p('M26 32 q6 -4 12 0', 'none', ' stroke-width="1.6"'),
  I.camion = () => r(4, 16, 34, 30, 3, O) + p('M38 26 H50 L58 36 V46 H38Z', B) + p('M42 29 H49 L54 36 H42Z', SB) + c(14, 50, 6, DK) + c(14, 50, 2, GY) + c(48, 50, 6, DK) + c(48, 50, 2, GY),
  I.moto = () => c(14, 46, 9, DK) + c(14, 46, 3, GY) + c(50, 46, 9, DK) + c(50, 46, 3, GY) + p('M14 46 L26 34 H40 L50 46', 'none', ' stroke-width="3"') + p('M24 34 Q28 24 40 26 L42 34Z', R) + p('M40 26 L44 16 H50', 'none', ' stroke-width="3"'),
  I.dinosaure = () => p('M8 50 Q14 30 28 30 Q34 30 38 22 Q40 8 50 8 Q58 8 58 16 Q58 22 50 22 Q46 22 46 28 Q46 44 40 50 L40 58 H34 V52 H24 V58 H18 V52 Q12 54 8 50Z', G) + dot(52, 13) + p('M26 30 l2 -5 l3 5 M33 28 l3 -5 l2 5', GD) + p('M38 36 l5 3', 'none'),
  I.robot = () => r(14, 16, 36, 26, 5, GY) + p('M32 16 V8', 'none') + c(32, 7, 3, R) + c(24, 28, 4.5, SB) + c(40, 28, 4.5, SB) + dot(24, 28) + dot(40, 28) + p('M25 36 H39', 'none') + r(20, 44, 24, 14, 3, B) + r(26, 48, 12, 6, 1.5, Y) + p('M14 30 H8 M50 30 H56', 'none', ' stroke-width="3"'),
  I.police = () => bust({ hair: 'short', hc: HD, shirt: B, collar: p('M26 40 L32 48 L38 40', 'none') + star(42, 50, 4, Y), extra: p('M18 15 Q32 4 46 15 L44 18 H20Z', '#1E3A6E') + r(18, 15, 28, 4, 2, '#1E3A6E') + c(32, 11, 2.2, Y, n) }),
  I.pompier = () => bust({ hair: 'short', hc: HB, shirt: '#3B3F47', collar: p('M15 52 H49', 'none', ` stroke="${Y}" stroke-width="3"`), extra: p('M17 18 Q18 4 32 4 Q46 4 47 18 Q54 18 54 21 H10 Q10 18 17 18Z', R) + p('M32 5 V18', 'none', ` stroke="${Y}" stroke-width="2"`) }),
  I.mic_s = () => r(28, 16, 8, 16, 4, DK) + p('M22 26 q0 10 10 10 q10 0 10 -10 M32 36 v4', 'none', ' stroke-width="2.4"');
  I.petitsmots = () => r(5, 12, 54, 40, 10, W) + `<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="${K}" stroke="none" font-family="inherit">le à</text>`;
  /* Mots du quotidien (4.27) */
  I.croissant = () => {
    const seg = (x, y, rx, ry, a) => g(`rotate(${a} ${x} ${y})`, e(x, y, rx, ry, BB));
    return g('translate(0 3)', seg(9, 45, 5, 8, -55) + seg(55, 45, 5, 8, 55) + seg(17, 36, 8, 11, -40) + seg(47, 36, 8, 11, 40) + seg(32, 31, 11, 15, 0) +
      p('M27 22 Q32 19 37 22', 'none', ` stroke="${CR}" stroke-width="2.4"`));
  };
  const cup = (fill) => p('M12 24 H44 V42 Q44 54 32 54 H24 Q12 54 12 42Z', W) + p('M44 28 q11 0 11 8 q0 9 -11 9', 'none', ' stroke-width="3.4"') + e(28, 24, 16, 3.6, fill) + p('M6 58 H50', 'none', ' stroke-width="3"');
  I.cafe = () => cup(BR) + p('M22 4 q-4 5 0 9 q4 5 0 9 M33 4 q-4 5 0 9 q4 5 0 9', 'none', ` stroke="${GY}" stroke-width="2.6"`);
  I.the = () => cup('#E2A33E') + p('M34 24 L44 8', 'none', ' stroke-width="1.6"') + r(41, 3, 11, 10, 1.5, G) + p('M22 6 q-4 5 0 9 q4 5 0 9', 'none', ` stroke="${GY}" stroke-width="2.6"`);
  I.verre = () => p('M17 8 H47 L42 56 H22Z', W) + p('M23 15 L26 48', 'none', ` stroke="${LB}" stroke-width="3.4"`) + p('M17 8 H47', 'none', ' stroke-width="3"');
  I.assiette = () => c(32, 32, 26, W) + c(32, 32, 16, '#EEF1F5') + p('M19 20 Q24 14 32 13', 'none', ` stroke="${LB}" stroke-width="2.6"`);
  I.fourchette = () => p('M21 6 V22 Q21 32 32 32 Q43 32 43 22 V6', GY) + p('M26.5 6 V20 M32 6 V20 M37.5 6 V20', 'none', ' stroke-width="2.4"') + r(28.5, 31, 7, 28, 3.5, GY);
  I.cuillere = () => e(32, 18, 11, 14, GY) + e(29, 15, 3.5, 6, 'rgba(255,255,255,.7)', n) + r(28.5, 31, 7, 28, 3.5, GY);
  I.couverture = () => [44, 31, 18].map((y, k) => r(8 + k * 2, y, 48 - k * 4, 13, 5, ['#9A6AD6', '#C59BE0', '#9A6AD6'][k]) +
    p(`M${22 + k} ${y} V${y + 13} M${42 - k} ${y} V${y + 13}`, 'none', ` stroke="${W}" stroke-width="2.4"`) + r(8 + k * 2, y, 48 - k * 4, 13, 5, 'none') +
    p(`M${4 + k * 2} ${y + 3} h4 M${4 + k * 2} ${y + 6.5} h4 M${4 + k * 2} ${y + 10} h4`, 'none', ' stroke-width="1.8"')).join('');
  I.pull = () => p('M23 9 L9 17 L5 50 H15 L18 30 L20 28 V56 H44 V28 L46 30 L49 50 H59 L55 17 L41 9 Q32 18 23 9Z', G) +
    p('M5 45 H15 M49 45 H59 M20 50 H44', 'none', ` stroke="${GD}" stroke-width="2.4"`) + p('M24 10 Q32 20 40 10', 'none');
  I.short = () => p('M14 12 H50 L55 46 H36 L32 30 L28 46 H9Z', '#56B6A6') + p('M14 19 H50', 'none') + p('M32 19 V30', 'none', ' stroke-width="2"');
  I.pansement = () => g('rotate(-35 32 32)', r(5, 21, 54, 22, 11, '#F2C79B') + r(22, 21, 20, 22, 2, '#FBE6CF') + dot(27, 27, 1.3) + dot(37, 27, 1.3) + dot(32, 32, 1.3) + dot(27, 37, 1.3) + dot(37, 37, 1.3));
  I.boulangerie = () => r(8, 24, 48, 32, 1, W) + p('M5 24 L9 12 H55 L59 24Z', R) + p('M17 12 L15 24 M27 12 V24 M37 12 V24 M47 12 L49 24', 'none', ` stroke="${W}" stroke-width="4"`) + p('M5 24 L9 12 H55 L59 24Z', 'none') +
    r(13, 31, 23, 17, 1, SB) + g('rotate(-20 24 40)', e(24, 40, 10, 4, BB) + p('M18 39 l3 -3 M23 41 l3 -3 M28 42 l3 -3', 'none', ' stroke-width="1.6"')) + r(40, 34, 11, 22, 1, BR) + dot(48, 46, 1.4);
  I.pharmacie = () => r(8, 30, 48, 26, 1, W) + r(26, 40, 12, 16, 1, SB) + r(12, 36, 10, 10, 1, SB) + r(42, 36, 10, 10, 1, SB) + p('M4 30 H60', 'none', ' stroke-width="3"') +
    p('M27 3 h10 v8 h8 v10 h-8 v8 h-10 v-8 h-8 v-10 h8Z', G);
  I.classe = () => r(6, 6, 52, 32, 3, GD) + r(6, 6, 52, 32, 3, 'none', ` stroke="${BR}" stroke-width="3"`) +
    `<text x="32" y="29" text-anchor="middle" font-size="17" font-weight="700" fill="${W}" stroke="none" font-family="inherit">A B C</text>` +
    r(12, 46, 40, 6, 1.5, BB) + p('M17 52 V60 M47 52 V60', 'none', ' stroke-width="3"') + p('M44 38 h8', 'none', ` stroke="${W}" stroke-width="2.4"`);
  I.oncle = () => bust({ hair: 'short', hc: '#9A4A2A', shirt: GD, extra: p('M20.5 23 Q21 36 32 36 Q43 36 43.5 23 Q41 31 32 31 Q23 31 20.5 23Z', '#9A4A2A') });
  I.tante = () => bust({ hair: 'long', hc: HY, shirt: G });
  I.cousin = () => bust({ hair: 'short', hc: '#9A4A2A', shirt: B, s: 0.84, y: 10 });
  I.cousine = () => bust({ hair: 'long', hc: HD, shirt: PK, s: 0.84, y: 10 });
  I.infirmiere = () => bust({ hair: 'bun', hc: HB, shirt: LB, collar: p('M26 40 L32 46 L38 40', 'none'), extra: p('M21 13 L23 6 H41 L43 13 Q32 10 21 13Z', W) + p('M32 7.5 v4 M30 9.5 h4', 'none', ` stroke="${R}" stroke-width="1.8"`) });
  /* Actions du quotidien (4.27) */
  I.marcher = () => c(32, 10, 7, SK) + thick(p('M31 18 L29 36 M30 24 L21 32 M30 24 L40 31 M29 36 L21 56 M29 36 L37 46 L39 56', 'none', ` stroke="${G}"`), 5) + p('M10 60 H54', 'none', ' stroke-width="3"');
  I.ecrire = () => r(7, 8, 38, 48, 3, W) + `<text x="25" y="27" text-anchor="middle" font-size="13" font-weight="700" fill="${B}" stroke="none" font-family="inherit">abc</text>` +
    p('M13 36 H39 M13 44 H31', 'none', ` stroke="${GY}" stroke-width="2.4"`) + g('translate(-3 6) rotate(35 46 34)', r(42, 8, 9, 34, 2, Y) + p('M42 42 L46.5 52 L51 42Z', BB) + r(42, 4, 9, 6, 2, PK));
  I.pleurer = () => face(32, 30, 25, 'sad') + drop(19, 46, 0.75) + drop(45, 48, 0.75) + drop(13, 58, 0.5);
  I.rire = () => c(32, 32, 26, SK) + p('M17 26 q5 -6 10 0 M37 26 q5 -6 10 0', 'none', ' stroke-width="3"') + p('M18 36 H46 Q46 52 32 52 Q18 52 18 36Z', '#B0333A') + p('M22 46 Q32 40 42 46 Q38 52 32 52 Q26 52 22 46Z', '#F59AB8', n) + p('M18 36 H46 Q46 52 32 52 Q18 52 18 36Z') + p('M2 12 l5 4 M62 12 l-5 4 M4 24 h5 M60 24 h-5', 'none', ` stroke="${O}" stroke-width="2.6"`);
  I.nettoyer = () => r(10, 32, 34, 22, 6, Y) + r(10, 46, 34, 8, 0, G, n) + r(10, 32, 34, 22, 6, 'none') + c(19, 40, 2, BB, n) + c(30, 38, 1.6, BB, n) + c(36, 43, 2, BB, n) +
    c(46, 22, 7, W) + c(36, 14, 5, W) + c(54, 10, 4, W) + c(24, 22, 4, W) + e(44, 20, 2, 1.5, LB, n);
  I.couper = () => e(22, 44, 18, 10, BB) + p('M12 40 l3 -4 M20 38 l3 -4', 'none', ' stroke-width="1.8"') + g('rotate(-40 44 28)', r(30, 24, 24, 8, 2, GY) + r(54, 24, 12, 8, 3, BR)) + p('M40 36 V54', 'none', ` stroke="${W}" stroke-width="2.4"`);
  I.courses = () => p('M12 26 H52 L48 58 H16Z', O) + p('M22 26 Q22 12 32 12 Q42 12 42 26', 'none', ' stroke-width="3"') + g('rotate(18 26 18)', e(26, 18, 4, 14, BB)) + c(42, 22, 7, R) + p('M42 15 q2 -4 5 -4', 'none', ` stroke="${GD}" stroke-width="2.4"`) + p('M12 26 H52 L48 58 H16Z', 'none');
  I.conduire = () => c(32, 32, 25, DK) + c(32, 32, 18, W) + c(32, 34, 7, GY) + thick(p('M14 30 Q32 24 50 30 M32 41 V50', 'none', ` stroke="${DK}"`), 6) + c(32, 34, 7, GY);
  I.douche = () => p('M10 60 V14 Q10 6 18 6 H34 V12', 'none', ' stroke-width="3.4"') + p('M24 12 H44 L40 20 H28Z', GY) +
    p('M28 26 l-3 8 M34 26 v9 M40 26 l3 8 M26 40 l-3 8 M34 40 v9 M42 40 l3 8', 'none', ` stroke="${B}" stroke-width="2.6"`);
  /* Nourriture (4.27) */
  I.confiture = () => r(14, 22, 36, 36, 6, '#C9303A') + r(14, 22, 36, 36, 6, 'none') + r(12, 12, 40, 11, 3, W) + p('M12 17 h40', 'none', ` stroke="${R}" stroke-width="2"`) + r(20, 32, 24, 16, 3, W) + c(32, 40, 4, R, n);
  I.beurre = () => e(32, 46, 26, 9, W) + p('M14 30 L22 22 H50 L50 36 L42 44 H14Z', '#F7D66B') + p('M42 30 V44 M14 30 H42 L50 22', 'none') + p('M28 28 q4 3 8 0', 'none', ` stroke="${W}" stroke-width="2"`);
  I.haricots = () => [[-28, 18], [-14, 30], [-36, 42]].map(([a, y]) => g(`rotate(${a} 32 ${y})`, p(`M6 ${y} Q32 ${y - 7} 58 ${y} Q32 ${y + 5} 6 ${y}Z`, G))).join('');
  I.petitspois = () => g('rotate(-20 32 32)', p('M4 34 Q32 6 60 34 Q32 46 4 34Z', GD) + c(17, 30, 6, '#7BCB5C') + c(29, 28, 6.5, '#7BCB5C') + c(41, 28, 6.5, '#7BCB5C') + c(52, 31, 5, '#7BCB5C')) + c(14, 54, 5, '#7BCB5C') + c(26, 56, 5, '#7BCB5C');
  I.pommedeterre = () => p('M10 38 Q8 20 26 18 Q40 12 50 22 Q60 32 52 44 Q44 56 28 52 Q12 52 10 38Z', '#C99A5B') + dot(24, 30, 1.6) + dot(40, 26, 1.6) + dot(44, 40, 1.6) + dot(28, 44, 1.6);
  /* Mots du quotidien, 2e lot (4.28) */
  I.loup = () => p('M11 6 L24 18 L10 28Z', '#8E96A3') + p('M53 6 L40 18 L54 28Z', '#8E96A3') + p('M14 12 L20 18 L13 23Z', PK, n) + p('M50 12 L44 18 L51 23Z', PK, n) +
    p('M10 28 Q10 14 32 14 Q54 14 54 28 Q54 42 32 58 Q10 42 10 28Z', '#8E96A3') + p('M23 38 Q32 32 41 38 Q40 50 32 58 Q24 50 23 38Z', W) + e(32, 46, 4, 3, K) + dot(24, 29, 2.4) + dot(40, 29, 2.4);
  I.dauphin = () => p('M28 18 L24 7 L37 15Z', B) + p('M12 47 L3 43 L6 53 L15 55Z', B) +
    p('M9 48 Q12 22 36 16 Q48 13 55 19 Q60 22 54 24 L47 24 Q41 33 26 37 Q16 40 13 50Z', B) + p('M47 24 Q41 31 28 35', 'none', ` stroke="${W}" stroke-width="2.4"`) + dot(47, 19, 1.9) +
    p('M4 60 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0 q4 -3 8 -1', 'none', ` stroke="${B}" stroke-width="3"`);
  I.requin = () => {
    const sh = '#7F8B99';
    return p('M27 23 L33 7 L41 24Z', sh) + p('M9 34 L1 21 Q5 34 1 47Z', sh) + p('M34 42 L29 53 L43 43Z', sh) +
      p('M5 34 Q20 21 40 22 Q54 24 61 34 Q54 43 40 44 Q20 46 5 34Z', sh) + p('M31 41 Q46 42 58 36 Q52 43 40 44 Q33 45 31 41Z', W, n) +
      dot(50, 30, 2.1) + p('M41 29 v7 M44.5 29 v7', 'none', ' stroke-width="1.8"') + p('M48 38.5 l2 2 l2 -2 l2 2 l2 -2', 'none', ' stroke-width="1.6"');
  };
  I.trousse = () => g('rotate(-14 17 20)', r(13, 10, 7, 22, 2, Y) + p('M13 10 L16.5 3 L20 10Z', BB)) + r(25, 12, 7, 20, 2, R) + p('M25 12 L28.5 5 L32 12Z', BB) +
    g('rotate(12 40 20)', r(36, 10, 7, 22, 2, G) + p('M36 10 L39.5 3 L43 10Z', BB)) +
    r(5, 26, 54, 28, 11, B) + p('M12 31 H52', 'none', ` stroke="${W}" stroke-width="2.4" stroke-dasharray="3 3"`) + r(46, 28, 5, 11, 2, GY);
  I.cahier = () => r(14, 5, 40, 54, 3, '#E86F3C') + r(23, 15, 24, 13, 2, W) + p('M27 20 H43 M27 24 H38', 'none', ` stroke="${GY}" stroke-width="2"`) +
    [11, 19, 27, 35, 43, 51].map((y) => p(`M9 ${y} h9`, 'none', ` stroke="${DK}" stroke-width="3"`)).join('');
  I.gourde = () => r(24, 5, 16, 12, 3, DK) + p('M28 5 Q32 -1 36 5', 'none', ' stroke-width="2.4"') + r(18, 15, 28, 44, 10, '#56B6A6') + r(18, 30, 28, 13, 0, W) + r(18, 15, 28, 44, 10, 'none') + drop(32, 39, 0.55, B);
  I.valise = () => p('M24 20 V12 Q24 8 28 8 H36 Q40 8 40 12 V20', 'none', ' stroke-width="3.6"') + r(7, 20, 50, 36, 6, O) + p('M19 20 V56 M45 20 V56', 'none', ` stroke="${BR}" stroke-width="3.4"`) + r(7, 20, 50, 36, 6, 'none') + c(16, 59, 3, DK) + c(48, 59, 3, DK);
  I.tasse = () => p('M45 25 q13 0 13 11 q0 11 -13 11', 'none', ' stroke-width="4.4"') + r(10, 16, 36, 42, 7, R) + heart(28, 36, 0.42, W) + p('M8 16 H48', 'none', ' stroke-width="3"');
  I.couteau = () => g('rotate(30 32 32)', p('M27 3 Q41 9 38 35 H27Z', GY) + p('M29 7 V31', 'none', ` stroke="${W}" stroke-width="2"`) + r(25, 34, 14, 26, 5, BR) + dot(32, 41, 1.5) + dot(32, 52, 1.5));
  I.montre = () => r(24, 2, 16, 60, 5, BR) + c(32, 32, 17, GY) + clock(32, 32, 12) + r(48, 29, 4, 6, 1.5, GY);
  I.casquette = () => p('M42 40 H62 Q62 47 52 47 H42Z', '#2A5CB0') + p('M6 41 Q6 15 29 15 Q50 15 50 41Z', B) + p('M29 16 Q22 28 21 41 M29 16 Q37 28 39 41', 'none', ' stroke-width="1.8"') + c(29, 15, 3, '#2A5CB0') + p('M6 41 H50', 'none', ' stroke-width="3"');
  I.pantoufles = () => [[19, 35], [45, 29]].map(([x, y]) => e(x, y, 11.5, 23, '#C9658C') +
    p(`M${x - 11.5} ${y - 3} Q${x - 11.5} ${y - 23} ${x} ${y - 23} Q${x + 11.5} ${y - 23} ${x + 11.5} ${y - 3} Q${x} ${y + 3} ${x - 11.5} ${y - 3}Z`, PK) + c(x, y - 9, 4.5, W)).join('');
  I.baskets = () => p('M6 46 V27 Q6 21 12 21 H22 Q29 33 45 35 Q58 37 58 46Z', R) + r(4, 45, 56, 10, 4, W) + p('M4 50 H60', 'none', ` stroke="${GY}" stroke-width="2"`) +
    p('M15 25 h8 M18 30 h8', 'none', ` stroke="${W}" stroke-width="2.6"`) + p('M26 42 L36 34 M33 43 L43 36', 'none', ` stroke="${W}" stroke-width="3"`);
  I.oreiller = () => p('M8 16 Q32 9 56 16 Q61 32 56 48 Q32 55 8 48 Q3 32 8 16Z', SB) + p('M15 23 Q19 32 15 41 M49 23 Q45 32 49 41', 'none', ` stroke="${LB}" stroke-width="2.4"`) + p('M8 16 l-3 -4 M56 16 l3 -4 M8 48 l-3 4 M56 48 l3 4', 'none', ' stroke-width="2.4"');
  I.lampe = () => p('M32 30 V52', 'none', ' stroke-width="4"') + e(32, 55, 15, 4.5, DK) + p('M19 6 H45 L54 30 H10Z', Y) + p('M41 30 V36', 'none', ' stroke-width="2"') + c(41, 38, 2.2, BB);
  I.poubelle = () => p('M14 19 H50 L46 59 H18Z', G) + p('M24 27 L26 51 M32 27 V51 M40 27 L38 51', 'none', ` stroke="${GD}" stroke-width="2.6"`) + r(9, 12, 46, 8, 3, GD) + p('M26 12 V7 H38 V12', 'none', ' stroke-width="3"');
  I.poupee = () => p('M21 17 Q21 5 32 5 Q43 5 43 17', HY) + c(19, 21, 4.5, HY) + c(45, 21, 4.5, HY) + face(32, 17, 9.5, 'happy') + p('M22 10 Q32 4 42 10 Q32 8 22 10Z', HY) +
    p('M25 31 L18 41 M39 31 L46 41', 'none', ' stroke-width="3.4"') + p('M27 52 V60 M37 52 V60', 'none', ' stroke-width="3.4"') + p('M25 28 H39 L47 52 H17Z', PK) + p('M28 28 L32 33 L36 28', 'none', ` stroke="${R}" stroke-width="2.4"`);
  I.pousser = () => r(38, 26, 22, 30, 2, O) + p('M38 34 h22', 'none', ` stroke="${BR}" stroke-width="2"`) + c(25, 13, 6.5, SK) +
    thick(p('M23 20 L14 38 M21 25 L38 30 M20 28 L38 38 M14 38 L6 57 M14 38 L23 48 L25 57', 'none', ` stroke="${G}"`), 5) + p('M2 60 H62', 'none', ' stroke-width="3"') + arrowR(40, 13, 16, O);
  I.tirer = () => r(3, 30, 20, 26, 2, O) + p('M23 41 L40 31', 'none', ` stroke="${BR}" stroke-width="2.6"`) + c(47, 13, 6.5, SK) +
    thick(p('M47 20 L52 38 M47 24 L40 31 M48 27 L40 32 M52 38 L44 57 M52 38 L60 55', 'none', ` stroke="${G}"`), 5) + p('M2 60 H62', 'none', ' stroke-width="3"') + arrowR(16, 13, 16, O);
  I.acheter = () => p('M20 24 Q20 12 28 12 Q36 12 36 24', 'none', ' stroke-width="3"') + p('M10 24 H46 L43 58 H13Z', P) +
    g('rotate(22 50 34)', p('M42 24 H58 V44 H42 L36 34Z', Y) + c(42, 34, 2.2, W)) + p('M28 30 v4', 'none', ` stroke="${W}" stroke-width="2"`);
  I.payer = () => r(4, 10, 42, 28, 4, B) + r(4, 16, 42, 6, 0, '#1E3A6E', n) + r(4, 10, 42, 28, 4, 'none') + r(10, 27, 9, 7, 1.5, Y) +
    [56, 49, 42].map((y) => e(46, y, 13, 4.8, Y)).join('') + e(46, 42, 7, 2.2, 'none', ' stroke="#C9962A" stroke-width="1.8"');
  I.zoo = () => p('M12 22 V60 M52 22 V60', 'none', ` stroke="${BR}" stroke-width="4"`) + r(5, 3, 54, 19, 3, GD) +
    `<text x="32" y="18.5" text-anchor="middle" font-size="15" font-weight="800" fill="${W}" stroke="none" font-family="inherit">ZOO</text>` + g('translate(14 27) scale(.56)', I.lion(), ' stroke-width="4.2"');
  I.musee = () => p('M5 21 L32 5 L59 21Z', CR) + r(7, 21, 50, 5, 1, CR) + [12, 23, 35, 46].map((x) => r(x, 28, 6, 22, 1, W)).join('') + r(5, 50, 54, 6, 1, CR) + r(2, 56, 60, 4, 1, GY) + c(32, 14, 2.6, Y);
  I.bibliotheque = () => r(5, 5, 54, 54, 3, BR) + r(9, 9, 46, 21, 1, CR) + r(9, 34, 46, 21, 1, CR) +
    [[11, 12, R], [17, 14, B], [23, 10, G], [29, 13, Y], [36, 12, P], [42, 15, O], [48, 11, B]].map(([x, y, f]) => r(x, y, 5, 30 - y, 1, f)).join('') +
    [[11, 38, G], [17, 36, O], [23, 39, R], [29, 37, B], [35, 38, Y], [41, 36, PK]].map(([x, y, f]) => r(x, y, 5, 55 - y, 1, f)).join('') + g('rotate(-30 50 50)', r(47, 41, 5, 15, 1, P));
  I.gare = () => p('M8 15 V60 M56 15 V60', 'none', ' stroke-width="3"') + p('M2 16 L32 4 L62 16Z', GD) + r(19, 20, 26, 30, 6, R) + r(23, 24, 18, 11, 2, SB) + c(25, 43, 2.6, Y) + c(39, 43, 2.6, Y) +
    p('M14 61 L21 50 M50 61 L43 50 M17 57 H47 M19.5 53.5 H44.5', 'none', ` stroke="${DK}" stroke-width="2.4"`);
  I.supermarche = () => r(5, 5, 54, 50, 3, '#E9EDF2') + p('M5 21 H59 M5 37 H59', 'none', ' stroke-width="2.6"') +
    r(9, 9, 9, 12, 1, O) + r(20, 11, 9, 10, 1, R) + r(31, 8, 9, 13, 1, Y) + r(42, 10, 13, 11, 1, B) +
    [11, 20, 29, 38, 47].map((x, i) => r(x, 24, 6, 13, 2.5, [G, LB, G, PK, LB][i])).join('') +
    c(13, 47, 5, R) + c(24, 47, 5, Y) + c(35, 47, 5, G) + c(46, 47, 5, O) + p('M2 59 H62', 'none', ' stroke-width="3"');
  I.dentiste = () => bust({ hair: 'short', hc: HD, shirt: '#56B6A6', collar: p('M26 40 L32 46 L38 40', 'none'),
    extra: p('M40 45 Q40 39 45 39 Q48 39 49 41 Q50 39 53 39 Q58 39 58 45 Q58 51 55.5 54 L54.5 60 Q53.5 62 52.5 60 L51 55 Q49 53 47 55 L45.5 60 Q44.5 62 43.5 60 L42.5 54 Q40 51 40 45Z', W) });
  I.coiffeur = () => bust({ hair: 'short', hc: '#9A4A2A', shirt: P, extra: p('M46 50 L58 28 M54 50 L42 28', 'none', ` stroke="${DK}" stroke-width="3.4"`) + c(45, 54, 4.6, R) + c(55, 54, 4.6, R) + c(45, 54, 1.8, W, n) + c(55, 54, 1.8, W, n) + dot(50, 41, 1.5) });
  I.soleil = I.meteo_soleil;
  I.calin_n = I.calin;
  I.aide_n = I.aide;
  I.casque_n = I.casque;

  const cache = {};
  function PICTO(id) {
    if (cache[id]) return cache[id];
    const f = I[id] || I.etoile;
    return (cache[id] = `<svg viewBox="0 0 64 64" class="pk" aria-hidden="true" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${f()}</svg>`);
  }
  PICTO.has = (id) => !!I[id];
  /* Tuile « mot écrit » (petits mots : le, ça, à, être…) */
  PICTO.txt = (s) => {
    s = String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const fs = Math.min(34, Math.floor(52 / (0.64 * Math.max(1, s.replace(/&\w+;/g, 'x').length))));
    return `<svg viewBox="0 0 64 64" class="pk txt" aria-hidden="true"><rect x="5" y="9" width="54" height="46" rx="10" fill="${W}" stroke="${K}" stroke-width="2.4"/><text x="32" y="${32 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${K}" font-family="inherit">${s}</text></svg>`;
  };
  PICTO.ids = () => Object.keys(I);
  PICTO.face = (mood, fill) => `<svg viewBox="0 0 64 64" class="pk" aria-hidden="true" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${face(32, 32, 26, mood, fill)}</svg>`;
  return PICTO;
})();

if (typeof module !== 'undefined') module.exports = PICTO;
