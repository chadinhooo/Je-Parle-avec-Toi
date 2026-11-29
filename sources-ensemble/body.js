/* ---------- Corps à toucher (devant, derrière, visage) ----------
   BODYMAP(side, selected) → <svg> dont chaque zone porte data-zone. */

const BODYMAP = (() => {
  const SK = '#F5C9A4', HB = '#6B4A35', K = '#1F2329';
  const z = (id, sel, shape) => `<g class="zone${sel === id ? ' on' : ''}" data-act="zone" data-zone="${id}" role="button" tabindex="0" aria-label="${id}">${shape}</g>`;
  const armL = '<rect x="40" y="98" width="22" height="104" rx="11" transform="rotate(12 51 98)"/>';
  const armR = '<rect x="138" y="98" width="22" height="104" rx="11" transform="rotate(-12 149 98)"/>';
  const legs = (sel, knees) =>
    z('jambe', sel, '<rect x="68" y="196" width="30" height="122" rx="13"/><rect x="102" y="196" width="30" height="122" rx="13"/>') +
    (knees ? z('genou', sel, '<circle cx="83" cy="262" r="12"/><circle cx="117" cy="262" r="12"/>') : '') +
    z('pied', sel, '<ellipse cx="78" cy="326" rx="20" ry="10"/><ellipse cx="122" cy="326" rx="20" ry="10"/>');
  const arms = (sel) => z('bras', sel, armL + armR) + z('main', sel, '<circle cx="29" cy="207" r="13"/><circle cx="171" cy="207" r="13"/>');
  const wrap = (vb, inner) => `<svg viewBox="${vb}" class="bodymap" fill="${SK}" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`;

  function front(sel) {
    return wrap('0 0 200 344',
      arms(sel) + legs(sel, true) +
      z('ventre', sel, '<path d="M64 148 H136 V196 Q136 208 124 208 H76 Q64 208 64 196Z"/><circle cx="100" cy="182" r="2.4" fill="' + K + '" stroke="none"/>') +
      z('poitrine', sel, '<path d="M64 114 Q64 96 82 96 H118 Q136 96 136 114 V150 H64Z"/>') +
      z('cou', sel, '<rect x="88" y="78" width="24" height="22" rx="4"/>') +
      z('tete', sel, `<circle cx="100" cy="50" r="34"/><path d="M66 48 C64 10 136 10 134 48 C126 30 96 26 70 44Z" fill="${HB}"/><circle cx="88" cy="54" r="3.4" fill="${K}" stroke="none"/><circle cx="112" cy="54" r="3.4" fill="${K}" stroke="none"/><path d="M90 68 Q100 76 110 68" fill="none"/>`));
  }
  function back(sel) {
    return wrap('0 0 200 344',
      arms(sel) + legs(sel, false) +
      z('dos', sel, '<path d="M64 114 Q64 96 82 96 H118 Q136 96 136 114 V200 H64Z"/><path d="M100 110 V190" fill="none" stroke-width="2" opacity=".5"/>') +
      z('fesses', sel, '<path d="M64 196 H136 V214 Q136 234 116 234 Q104 234 100 226 Q96 234 84 234 Q64 234 64 214Z"/>') +
      z('cou', sel, '<rect x="88" y="78" width="24" height="22" rx="4"/>') +
      z('tete', sel, `<circle cx="100" cy="50" r="34"/><path d="M66 52 C60 4 140 4 134 52 C134 70 120 80 100 80 C80 80 66 70 66 52Z" fill="${HB}"/>`));
  }
  function faceMap(sel) {
    return wrap('0 0 220 250',
      z('gorge', sel, '<rect x="84" y="170" width="52" height="64" rx="10"/>') +
      z('oreille', sel, '<ellipse cx="36" cy="112" rx="15" ry="24"/><ellipse cx="184" cy="112" rx="15" ry="24"/>') +
      z('tete', sel, `<circle cx="110" cy="106" r="76"/><path d="M34 100 C30 18 190 18 186 100 C172 60 120 44 40 92Z" fill="${HB}"/>`) +
      z('yeux', sel, `<ellipse cx="80" cy="104" rx="17" ry="12" fill="#FFFFFF"/><ellipse cx="140" cy="104" rx="17" ry="12" fill="#FFFFFF"/><circle cx="80" cy="104" r="6" fill="${K}" stroke="none"/><circle cx="140" cy="104" r="6" fill="${K}" stroke="none"/>`) +
      z('nez', sel, '<path d="M110 108 L96 138 Q110 144 124 138Z"/>') +
      z('dents', sel, '<path d="M78 152 Q110 190 142 152Z" fill="#8A2A2F"/><path d="M84 154 H136 L132 162 H88Z" fill="#FFFFFF" stroke-width="2"/>'));
  }
  return (side, sel) => (side === 'back' ? back(sel) : side === 'face' ? faceMap(sel) : front(sel));
})();

if (typeof module !== 'undefined') module.exports = BODYMAP;
