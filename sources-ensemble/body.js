/* ---------- Corps à toucher (devant, derrière, visage) ----------
   BODYMAP(side, zone, lr) → <svg>. Chaque zone porte data-zone, et data-lr (g/d) pour les membres.
   Vu de face, ce qui est à gauche de l'écran est le côté droit de l'enfant. */

const BODYMAP = (() => {
  const SK = '#F5C9A4', HB = '#6B4A35', K = '#1F2329';
  /* Nom lu par le lecteur d'écran : « bras droit », « right arm » */
  const zlabel = (id, lr) => {
    const b = typeof BODY !== 'undefined' && BODY[id], fr = LANG() === 'fr';
    if (!b) return id;
    const w = fr ? b.fr.w : b.en.w;
    if (!lr) return w;
    return fr ? w + ' ' + (lr === 'd' ? (b.fr.g === 'f' ? 'droite' : 'droit') : 'gauche') : (lr === 'd' ? 'right ' : 'left ') + w;
  };
  const z = (id, sel, shape, lr, slr) => `<g class="zone${sel === id && (!lr || !slr || lr === slr) ? ' on' : ''}" data-act="zone" data-zone="${id}"${lr ? ` data-lr="${lr}"` : ''} role="button" tabindex="0" aria-label="${zlabel(id, lr)}">${shape}</g>`;
  const wrap = (vb, inner) => `<svg viewBox="${vb}" class="bodymap" fill="${SK}" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;
  /* left = côté de l'écran à gauche : l'enfant de face → droit (d) ; de dos → gauche (g) */
  function limbs(sel, slr, front) {
    const L = front ? 'd' : 'g', R = front ? 'g' : 'd';
    return z('bras', sel, '<rect x="40" y="98" width="22" height="104" rx="11" transform="rotate(12 51 98)"/>', L, slr) +
      z('bras', sel, '<rect x="138" y="98" width="22" height="104" rx="11" transform="rotate(-12 149 98)"/>', R, slr) +
      z('main', sel, '<circle cx="29" cy="207" r="13"/>', L, slr) + z('main', sel, '<circle cx="171" cy="207" r="13"/>', R, slr) +
      z('jambe', sel, '<rect x="68" y="196" width="30" height="122" rx="13"/>', L, slr) + z('jambe', sel, '<rect x="102" y="196" width="30" height="122" rx="13"/>', R, slr) +
      (front ? z('genou', sel, '<circle cx="83" cy="262" r="12"/>', L, slr) + z('genou', sel, '<circle cx="117" cy="262" r="12"/>', R, slr) : '') +
      z('pied', sel, '<ellipse cx="78" cy="326" rx="20" ry="10"/>', L, slr) + z('pied', sel, '<ellipse cx="122" cy="326" rx="20" ry="10"/>', R, slr);
  }
  function front(sel, slr) {
    return wrap('0 0 200 344',
      limbs(sel, slr, true) +
      z('ventre', sel, '<path d="M64 148 H136 V196 Q136 208 124 208 H76 Q64 208 64 196Z"/><circle cx="100" cy="182" r="2.4" fill="' + K + '" stroke="none"/>') +
      z('poitrine', sel, '<path d="M64 114 Q64 96 82 96 H118 Q136 96 136 114 V150 H64Z"/>') +
      z('cou', sel, '<rect x="88" y="78" width="24" height="22" rx="4"/>') +
      z('tete', sel, `<circle cx="100" cy="50" r="34"/><path d="M66 48 C64 10 136 10 134 48 C126 30 96 26 70 44Z" fill="${HB}"/><circle cx="88" cy="54" r="3.4" fill="${K}" stroke="none"/><circle cx="112" cy="54" r="3.4" fill="${K}" stroke="none"/><path d="M90 68 Q100 76 110 68" fill="none"/>`));
  }
  function back(sel, slr) {
    return wrap('0 0 200 344',
      limbs(sel, slr, false) +
      z('dos', sel, '<path d="M64 114 Q64 96 82 96 H118 Q136 96 136 114 V200 H64Z"/><path d="M100 110 V190" fill="none" stroke-width="2" opacity=".5"/>') +
      z('fesses', sel, '<path d="M64 196 H136 V214 Q136 234 116 234 Q104 234 100 226 Q96 234 84 234 Q64 234 64 214Z"/>') +
      z('cou', sel, '<rect x="88" y="78" width="24" height="22" rx="4"/>') +
      z('tete', sel, `<circle cx="100" cy="50" r="34"/><path d="M66 52 C60 4 140 4 134 52 C134 70 120 80 100 80 C80 80 66 70 66 52Z" fill="${HB}"/>`));
  }
  function faceMap(sel, slr) {
    return wrap('0 0 220 250',
      z('gorge', sel, '<rect x="84" y="170" width="52" height="64" rx="10"/>') +
      z('oreille', sel, '<ellipse cx="36" cy="112" rx="15" ry="24"/>', 'd', slr) + z('oreille', sel, '<ellipse cx="184" cy="112" rx="15" ry="24"/>', 'g', slr) +
      z('tete', sel, `<circle cx="110" cy="106" r="76"/><path d="M34 100 C30 18 190 18 186 100 C172 60 120 44 40 92Z" fill="${HB}"/>`) +
      z('yeux', sel, `<ellipse cx="80" cy="104" rx="17" ry="12" fill="#FFFFFF"/><ellipse cx="140" cy="104" rx="17" ry="12" fill="#FFFFFF"/><circle cx="80" cy="104" r="6" fill="${K}" stroke="none"/><circle cx="140" cy="104" r="6" fill="${K}" stroke="none"/>`) +
      z('nez', sel, '<path d="M110 108 L96 138 Q110 144 124 138Z"/>') +
      z('dents', sel, '<path d="M78 152 Q110 190 142 152Z" fill="#8A2A2F"/><path d="M84 154 H136 L132 162 H88Z" fill="#FFFFFF" stroke-width="2"/>'));
  }
  return (side, sel, lr) => (side === 'back' ? back(sel, lr) : side === 'face' ? faceMap(sel, lr) : front(sel, lr));
})();

if (typeof module !== 'undefined') module.exports = BODYMAP;
