/* ---------- Ensemble : application ---------- */
'use strict';
const APP_VERSION = '1.0.0';
const STORE = 'ensemble-state-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Icônes d'interface (trait, grille 24) ---------- */
const UIC = {
  talk: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  body: '<circle cx="12" cy="4.5" r="2.5"/><path d="M5 9l7 2 7-2M12 11v5M8.5 21l3.5-5 3.5 5"/>',
  feel: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5q3.5 3 7 0"/><path d="M9 9.5v.5M15 9.5v.5" stroke-width="2.6"/>',
  day: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3"/>',
  together: '<circle cx="8" cy="7" r="3"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M2.5 20v-1.5A5.5 5.5 0 0 1 13.5 18.5V20M14 14.5a4.5 4.5 0 0 1 7.5 3.5v2"/>',
  write: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  speak: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  back: '<path d="M21 6H9l-6 6 6 6h12z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>',
  clear: '<path d="M6 6l12 12M18 6L6 18"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  cam: '<path d="M3.5 8h4l1.5-2.5h6L16.5 8h4v11h-17z"/><circle cx="12" cy="13" r="3.5"/>',
  rec: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  stopsq: '<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  trash: '<path d="M4 7h16M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>',
  up: '<path d="M6 14l6-6 6 6"/>',
  down: '<path d="M6 10l6 6 6-6"/>',
  print: '<path d="M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7z"/>',
  save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
  load: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
  flip: '<path d="M4 9a8 8 0 0 1 14-3.5L20 8M20 3.5V8h-4.5M20 15a8 8 0 0 1-14 3.5L4 16M4 20.5V16h4.5"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  starf: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5a8 8 0 0 1 16 0"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  chart: '<path d="M4 20h16M7 16.5V11M12 16.5V6M17 16.5v-4"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-3 3.5-3 13.5 0 17M12 3.5c3 3.5 3 13.5 0 17"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.5v.5" stroke-width="2.6"/>',
  shield: '<path d="M12 3.5l7 3v5.5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V6.5z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M4 4l16 16"/>',
  home: '<path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  wave: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6c0 4-2.5 8-6.5 8S5 17 4 14.5L3 12a1.5 1.5 0 0 1 2.6-1.4L7 12.5"/>'
};
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 8h22a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10H22l-9 7v-7.6A10 10 0 0 1 4 26v-8A10 10 0 0 1 14 8z" fill="#16181D"/><path d="M30 24h20a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10v8l-9-8H30a10 10 0 0 1-10-10v-8a10 10 0 0 1 10-10z" fill="#F7CE46" stroke="#16181D" stroke-width="3" stroke-linejoin="round"/><path d="M31 38q9 7 18 0" fill="none" stroke="#16181D" stroke-width="3.4" stroke-linecap="round"/></svg>';
const UI = (n, cls = '') => `<svg class="ui ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${UIC[n] || ''}</svg>`;

/* ---------- État ---------- */
let S = null;
const U = {
  tab: 'talk', cat: 'start', page: {}, toks: [], done: false, flash: '', last: '',
  side: 'front', pain: { z: null, l: 2, k: null }, painLog: 0,
  feelSeg: 'feel', emo: null, emoLvl: 2, feelLog: 0,
  tog: { set: 'yesno', ids: [], ctx: 'want', heard: '', flip: true, picking: false, pick: [], pcat: 'food' },
  layer: null, psec: 'kids', pcat: 'food', editProfile: null, editWord: null, rec: null, onb: { step: 0 }
};
const LEVEL = { 1: { grid: 4, auto: true }, 2: { grid: 9, auto: false }, 3: { grid: 16, auto: false } };
const TABS = ['talk', 'body', 'feel', 'day', 'together', 'write'];
const TAB_IC = { talk: 'talk', body: 'body', feel: 'feel', day: 'day', together: 'together', write: 'write' };
const COLORS = ['#3D7FE0', '#E5484D', '#2F8A4E', '#9A6AD6', '#E07B1A', '#D9437A'];

function newProfile(o) {
  const lvl = (o && o.lvl) || 2;
  return Object.assign({
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: '', g: 'f', who: 'child', lang: 'fr', lvl,
    grid: LEVEL[lvl].grid, auto: LEVEL[lvl].auto, speakWords: true, tabs: ['talk', 'body', 'feel', 'day', 'together'],
    voice: '', rate: 1, pitch: 1, hidden: {}, custom: [], media: {}, favs: [], color: COLORS[0],
    day: DEFAULT_DAY.map(([a, t]) => ({ a, t })), dayDone: { d: '', i: [] }
  }, o || {});
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.profiles && s.profiles.length) return s; } catch (e) { /* mémoire illisible : on repart de zéro */ }
  return null;
}
let saveT;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast(t('err_save')); } }, 120); }
const P = () => S.profiles.find((p) => p.id === S.cur) || S.profiles[0];
const LANG = () => (S ? P().lang : U.onb.lang || 'fr');
const UIL = () => (LANG() === 'fr' ? 'fr' : 'en');
function t(k, v) {
  let s = (I18N[UIL()] && I18N[UIL()][k]) || I18N.fr[k] || k;
  if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); });
  return s;
}
function lastLog(k) {
  const pid = P().id;
  for (let i = S.log.length - 1; i >= 0; i--) if (S.log[i].p === pid && S.log[i].k === k) return S.log[i];
  return null;
}
function logIt(k, o) {
  S.log.push(Object.assign({ t: Date.now(), p: P().id, k }, o));
  if (S.log.length > 4000) S.log.splice(0, S.log.length - 4000);
  save();
}

/* ---------- Mots ---------- */
const WMAP = {};
WORDS.forEach((w) => { WMAP[w.id] = w; });
const AIDE = { id: 'aide', k: 'thing', ic: 'aide', fr: CORE[3].fr.noun, en: CORE[3].en.noun };
function word(id) { return WMAP[id] || (id === 'aide' ? AIDE : P().custom.find((c) => c.id === id)); }
function data(w) { return GRAMMAR.data(w, LANG()) || {}; }
function label(w) {
  if (w.custom) return (w[LANG() === 'fr' ? 'fr' : 'en'] || {}).w || w.fr && w.fr.w || '';
  if (w.k === 'feel' && LANG() === 'fr') return GRAMMAR.agree(w, P().g);
  return GRAMMAR.labelOf(w, LANG());
}
const KCOL = { person: 'yellow', verb: 'green', feel: 'blue', social: 'pink', q: 'purple' };
const colOf = (w) => KCOL[w.k] || 'orange';
function catIds(cat) {
  const p = P();
  if (cat === 'start') return STARTERS.map((s) => 'st:' + s.id);
  if (cat === 'mine') return p.custom.map((c) => c.id);
  return WORDS.filter((w) => w.cat === cat).map((w) => w.id).concat(p.custom.filter((c) => c.cat === cat).map((c) => c.id));
}
function media(id) { return (P().media || {})[id] || {}; }
const URLS = {};
function pic(w, ic) {
  const m = media(w ? w.id : '');
  if (m.photo && URLS[m.photo]) return `<img src="${URLS[m.photo]}" alt="">`;
  return PICTO(ic || (w && w.ic) || 'etoile');
}

/* ---------- Médias (photos, voix) : IndexedDB ---------- */
const IDB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ensemble-media', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const x = db.transaction('m', mode), q = fn(x.objectStore('m'));
    x.oncomplete = () => res(q && q.result); x.onerror = () => rej(x.error);
  }));
  return { get: (k) => tx('readonly', (s) => s.get(k)), put: (k, v) => tx('readwrite', (s) => s.put(v, k)), del: (k) => tx('readwrite', (s) => s.delete(k)) };
})();
async function loadMedia() {
  const keys = [];
  S.profiles.forEach((p) => Object.values(p.media || {}).forEach((m) => { if (m.photo) keys.push(m.photo); if (m.voice) keys.push(m.voice); }));
  for (const k of keys) {
    if (URLS[k]) continue;
    try { const b = await IDB.get(k); if (b) URLS[k] = URL.createObjectURL(b); } catch (e) { /* média absent */ }
  }
}

/* ---------- Voix ---------- */
let voicesReady = [];
function loadVoices() { if ('speechSynthesis' in window) voicesReady = speechSynthesis.getVoices(); }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function voicesFor(lang) {
  const want = lang.toLowerCase(), base = want.slice(0, 2);
  const all = voicesReady.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  return all.sort((a, b) => (b.lang.replace('_', '-').toLowerCase() === want) - (a.lang.replace('_', '-').toLowerCase() === want));
}
let curAudio = null;
function say(text, o = {}) {
  if (!text) return;
  if (curAudio) { curAudio.pause(); curAudio = null; }
  const p = S ? P() : { lang: LANG(), rate: 1, pitch: 1, voice: '' };
  if (o.audio && URLS[o.audio]) { curAudio = new Audio(URLS[o.audio]); curAudio.play().catch(() => {}); if (o.onEnd) curAudio.onended = o.onEnd; return; }
  const clean = text.replace(/…/g, '').replace(/\s+\?/g, '?');
  const cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
  if (cap) { cap.speak({ text: clean, lang: p.lang, rate: p.rate, pitch: p.pitch }).then(() => o.onEnd && o.onEnd()).catch(() => {}); return; }
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = p.lang; u.rate = p.rate || 1; u.pitch = p.pitch || 1;
  const v = voicesFor(p.lang).find((x) => x.name === p.voice) || voicesFor(p.lang)[0];
  if (v) u.voice = v;
  if (o.onWord) u.onboundary = (e) => o.onWord(e.charIndex);
  u.onend = () => o.onEnd && o.onEnd();
  speechSynthesis.speak(u);
}
function sayOut(text, kind, extra) {
  U.last = text;
  say(text, extra);
  logIt(kind || 'say', { x: text });
  const s = $('#togSaid'); if (s) s.textContent = text;
}

/* ---------- Petits outils ---------- */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
}
function buzz(ms) { if (navigator.vibrate) try { navigator.vibrate(ms || 12); } catch (e) { /* pas de vibreur */ } }
const today = () => new Date().toISOString().slice(0, 10);
function applyTheme() {
  const th = S ? S.theme || 'auto' : 'auto';
  if (th === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = th;
  document.documentElement.lang = UIL();
}

/* ---------- Coque : en-tête et onglets ---------- */
function renderShell() {
  const p = P();
  $('#who').innerHTML = `<span class="ava" style="background:${p.color}">${esc((p.name || '?').charAt(0).toUpperCase())}</span><span class="who-name">${esc(p.name)}</span><span class="hold-ring" aria-hidden="true"></span>`;
  $('#who').setAttribute('aria-label', t('hold_hint'));
  const tabs = p.tabs.filter((x) => TABS.includes(x));
  if (!tabs.includes(U.tab)) U.tab = tabs[0] || 'talk';
  $('#tabs').innerHTML = tabs.map((x) => `<button class="tab${U.tab === x ? ' on' : ''}" data-act="tab" data-tab="${x}" aria-current="${U.tab === x ? 'page' : 'false'}"><span class="tab-ic">${UI(TAB_IC[x])}</span><span class="tab-l">${t('tab_' + x)}</span></button>`).join('');
  $('#tabs').hidden = tabs.length < 2;
  $('#topTitle').textContent = U.tab === 'talk' ? '' : t('tab_' + U.tab);
  $('#topExtra').innerHTML = U.tab === 'day' ? `<button class="chip" data-act="timer">${UI('timer')}<span>${t('timer')}</span></button>` : '';
}
function render() {
  if (!S) return;
  applyTheme();
  renderShell();
  const m = $('#main');
  m.className = 'main scr-' + U.tab;
  m.innerHTML = ({ talk: viewTalk, body: viewBody, feel: viewFeel, day: viewDay, together: viewTogether, write: viewWrite }[U.tab] || viewTalk)();
  if (U.tab === 'write') initWrite();
}

/* ---------- Parler ---------- */
function curStarter() {
  let st = null;
  U.toks.forEach((x) => { if (x.t === 'st') st = x.id; });
  return st;
}
function sentence() { return GRAMMAR.compose(U.toks, LANG(), { g: P().g, auto: P().auto }); }
function compat(st, w) {
  if (!st || !w) return true;
  const k = w.k, noun = ['food', 'drink', 'thing'].includes(k), adj = k === 'feel' && w.fr && (w.fr.before || w.fr.after);
  const last = U.toks[U.toks.length - 1];
  if (adj && last && last.t === 'w' && ['food', 'drink', 'thing'].includes(last.w.k)) return true;
  if (k === 'social' || k === 'q') return false;
  switch (st) {
    case 'am': return k === 'feel' || k === 'place' || k === 'person';
    case 'itis': return k === 'feel' || noun || k === 'person';
    case 'where': return noun || k === 'place' || k === 'person';
    default: return k !== 'feel';
  }
}
function sentHTML(text) {
  let i = 0;
  return text.split(/(\s+)/).map((part) => { const s = i; i += part.length; return /\s/.test(part) || !part ? part : `<span data-i="${s}" data-e="${i}">${esc(part)}</span>`; }).join('');
}
function karaoke(ci) {
  $$('#sent span').forEach((el) => el.classList.toggle('on', +el.dataset.i <= ci && ci < +el.dataset.e));
}
function viewBar() {
  const txt = U.flash || sentence();
  const toks = U.flash ? '' : U.toks.map((x) => {
    if (x.t === 'st') { const s = STARTERS.find((y) => y.id === x.id); return `<span class="tok c-${s.col}">${PICTO('st_' + s.id)}</span>`; }
    if (x.t === 'more') return `<span class="tok c-green">${PICTO('encore')}</span>`;
    return `<span class="tok c-${colOf(x.w)}">${pic(x.w)}</span>`;
  }).join('');
  return `<div class="bar${U.done ? ' done' : ''}">
    <button class="say" data-act="speak" aria-label="${t('speak')}">
      <span class="toks">${toks}</span>
      <span class="sent" id="sent">${txt ? sentHTML(txt) : `<em>${t('bar_empty')}</em>`}</span>
    </button>
    <div class="bar-tools">
      <button class="tool" data-act="back" aria-label="${t('erase_last')}">${UI('back')}</button>
      <button class="tool" data-act="clear" aria-label="${t('erase_all')}">${UI('clear')}</button>
    </div>
    <button class="speak" data-act="speak">${UI('speak')}<span>${t('speak')}</span></button>
  </div>`;
}
const longW = (s, n = 8) => String(s).split(/\s+/).some((x) => x.length > n);
function cell(id) {
  const p = P();
  if (id.startsWith('st:')) {
    const s = STARTERS.find((x) => 'st:' + x.id === id);
    if (s.lvl > p.lvl) return '<div class="cell empty"></div>';
    return `<button class="cell c-${s.col}${longW(s[UIL()]) ? ' long' : ''}" data-act="starter" data-id="${s.id}"><span class="pic">${PICTO('st_' + s.id)}</span><span class="lbl">${esc(s[UIL()])}</span></button>`;
  }
  const w = word(id);
  if (!w || p.hidden[id]) return '<div class="cell empty"></div>';
  const dim = !U.done && !compat(curStarter(), w);
  const L = label(w);
  return `<button class="cell c-${colOf(w)}${dim ? ' dim' : ''}${longW(L) ? ' long' : ''}" data-act="word" data-id="${esc(id)}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span></button>`;
}
function viewTalk() {
  const p = P(), n = p.grid, side = Math.round(Math.sqrt(n));
  const cats = CATS.filter((c) => (c.id !== 'mine' || p.custom.length) && (c.id !== 'start' || true));
  if (!cats.find((c) => c.id === U.cat)) U.cat = 'start';
  let body;
  if (U.cat === 'saved') body = viewSaved();
  else {
    const ids = catIds(U.cat), pages = Math.max(1, Math.ceil(ids.length / n));
    let pg = Math.min(U.page[U.cat] || 0, pages - 1);
    U.page[U.cat] = pg;
    const slice = ids.slice(pg * n, pg * n + n);
    while (slice.length < n) slice.push('__');
    body = `<div class="grid g${side}" style="--n:${side}">${slice.map((id) => (id === '__' ? '<div class="cell empty"></div>' : cell(id))).join('')}</div>` +
      (pages > 1 ? `<div class="pager"><button class="pg" data-act="page" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="dots">${Array.from({ length: pages }, (_, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</span><button class="pg" data-act="page" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></div>` : '');
  }
  const core = CORE.map((c) => `<button class="cell core c-${c.col}${longW(c[UIL()].w, 7) ? ' long' : ''}" data-act="core" data-id="${c.id}"><span class="pic">${PICTO(c.id)}</span><span class="lbl">${esc(c[UIL()].w)}</span></button>`).join('');
  return viewBar() +
    `<div class="cats" role="tablist">${cats.map((c) => `<button class="cat${U.cat === c.id ? ' on' : ''}" role="tab" aria-selected="${U.cat === c.id}" data-act="cat" data-id="${c.id}"><span class="cat-ic">${PICTO(c.ic)}</span><span>${esc(c[UIL()])}</span></button>`).join('')}</div>
    <div class="board"><div class="board-main">${body}</div><aside class="core-rail" aria-label="${t('core_words')}">${core}</aside></div>`;
}
function recentSaid() {
  const pid = P().id, seen = new Set(), out = [];
  for (let i = S.log.length - 1; i >= 0 && out.length < 8; i--) {
    const l = S.log[i];
    if (l.p !== pid || !l.x || seen.has(l.x)) continue;
    seen.add(l.x); out.push(l.x);
  }
  return out;
}
function viewSaved() {
  const p = P(), fav = p.favs, rec = recentSaid().filter((x) => !fav.includes(x));
  const row = (x, on) => `<div class="ph"><button class="ph-say" data-act="sayph" data-x="${esc(x)}">${esc(x)}</button><button class="ph-star" data-act="fav" data-x="${esc(x)}" aria-label="${t(on ? 'unfav' : 'fav')}">${UI(on ? 'starf' : 'star')}</button></div>`;
  return `<div class="phrases">${fav.length ? `<h3>${t('favs')}</h3>${fav.map((x) => row(x, 1)).join('')}` : ''}<h3>${t('recent')}</h3>${rec.length ? rec.map((x) => row(x, 0)).join('') : `<p class="muted">${t('recent_none')}</p>`}</div>`;
}
function wordSpeech(w) {
  const d = data(w);
  if (w.k === 'social' || w.k === 'q') return d.p;
  return label(w);
}
function tapWord(id) {
  const w = word(id), p = P();
  if (!w) return;
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = '';
  U.toks.push({ t: 'w', w });
  buzz();
  const st = curStarter(), only = U.toks.length === 1;
  const fullAuto = p.auto && w.k !== 'person' && ((only && !st && ['food', 'drink', 'thing', 'place', 'verb', 'feel', 'social', 'q'].includes(w.k)) || (st && U.toks[U.toks.length - 2].t === 'st'));
  if (fullAuto) speakNow();
  else if (p.speakWords) say(wordSpeech(w), { audio: media(id).voice });
  refreshTalk();
}
function tapStarter(id) {
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = '';
  U.toks.push({ t: 'st', id });
  buzz();
  const s = STARTERS.find((x) => x.id === id);
  if (P().speakWords) say(s[UIL()]);
  if (s.next) { U.cat = s.next; U.page[s.next] = 0; }
  refreshTalk(true);
}
function tapCore(id) {
  const c = CORE.find((x) => x.id === id), L = c[UIL()];
  buzz(20);
  const building = U.toks.length && !U.done;
  if (building && (id === 'aide' || id === 'toilettes' || id === 'encore')) {
    U.toks.push(id === 'encore' ? { t: 'more' } : { t: 'w', w: word(id) });
    if (P().speakWords) say(L.w);
    return refreshTalk();
  }
  const txt = LANG() === 'en-GB' && L.gb ? L.gb : L.say;
  sayOut(txt, 'core', { audio: media('core:' + id).voice });
  if (id === 'mal') { U.tab = 'body'; U.pain = { z: null, l: 2, k: null }; return render(); }
  U.flash = txt;
  refreshTalk();
  clearTimeout(U.flashT);
  U.flashT = setTimeout(() => { U.flash = ''; if (U.tab === 'talk') refreshTalk(); }, 3200);
}
function speakNow() {
  const txt = U.flash || sentence();
  if (!txt) return;
  const single = U.toks.length === 1 && U.toks[0].t === 'w' ? media(U.toks[0].w.id).voice : null;
  U.done = true;
  sayOut(txt, 'say', { audio: single && GRAMMAR.compose(U.toks, LANG(), { g: P().g }) === txt ? single : null, onWord: karaoke, onEnd: () => karaoke(-1) });
  const bar = $('.bar'); if (bar) bar.classList.add('done', 'pulse');
}
function refreshTalk(full) {
  if (U.tab !== 'talk') return;
  if (full) return render();
  const m = $('#main'), keep = $('.cats', m) ? $('.cats', m).scrollLeft : 0;
  m.innerHTML = viewTalk();
  const c = $('.cats', m); if (c) c.scrollLeft = keep;
}

/* ---------- Corps ---------- */
function painText() { return GRAMMAR.pain(U.pain.z, U.pain.l, U.pain.k, LANG()); }
function viewBody() {
  const sides = [['front', t('front')], ['back', t('back_side')], ['face', t('face')]];
  const lv = [[1, 'p1', t('pain1')], [2, 'p2', t('pain2')], [3, 'pain', t('pain3')]];
  return `<button class="said" data-act="sayPain">${UI('speak')}<span>${esc(U.pain.z ? painText() : t('where_hurt'))}</span></button>
  <div class="body-area">
    <div class="seg" role="tablist">${sides.map(([k, l]) => `<button class="${U.side === k ? 'on' : ''}" data-act="side" data-side="${k}">${l}</button>`).join('')}</div>
    <div class="body-svg">${BODYMAP(U.side, U.pain.z)}</div>
  </div>
  <div class="pain-ctl${U.pain.z ? '' : ' off'}">
    <div class="lvl">${lv.map(([n, f, l]) => `<button class="lv${U.pain.l === n ? ' on' : ''}" data-act="plvl" data-l="${n}"><span class="lv-face">${PICTO.face(f)}</span><span class="lv-bars">${'<i></i>'.repeat(n)}</span><span>${l}</span></button>`).join('')}</div>
    <div class="kinds">${PAIN_KIND.map((k) => `<button class="chip${U.pain.k === k.id ? ' on' : ''}" data-act="pkind" data-k="${k.id}">${esc(k[UIL()])}</button>`).join('')}</div>
  </div>`;
}
function painChanged() {
  const txt = painText();
  sayOut(txt, 'pain-say');
  const now = Date.now(), last = lastLog('pain');
  if (last && last.z === U.pain.z && now - last.t < 90000) Object.assign(last, { l: U.pain.l, pk: U.pain.k, x: txt });
  else logIt('pain', { z: U.pain.z, l: U.pain.l, pk: U.pain.k, x: txt });
  U.painLog = now; save();
  render();
}

/* ---------- Émotions ---------- */
function viewFeel() {
  const segs = [['feel', t('i_feel')], ['need', t('i_need')], ['calm', t('breathe')]];
  let inner = '';
  if (U.feelSeg === 'feel') {
    const w = U.emo && word(U.emo);
    inner = `<button class="said" data-act="sayFeel">${UI('speak')}<span>${esc(w ? GRAMMAR.feeling(w, U.emoLvl, LANG(), P().g) : t('how_feel'))}</span></button>
      <div class="emos">${EMOTIONS.map((id) => { const x = word(id); return `<button class="emo c-blue${U.emo === id ? ' on' : ''}" data-act="emo" data-id="${id}"><span class="pic">${PICTO(id)}</span><span class="lbl">${esc(label(x))}</span></button>`; }).join('')}</div>
      <div class="intens${w ? '' : ' off'}">${[[1, t('a_little')], [2, t('normal')], [3, t('very')]].map(([n, l]) => `<button class="chip${U.emoLvl === n ? ' on' : ''}" data-act="elvl" data-l="${n}"><span class="sizes">${'<i></i>'.repeat(n)}</span>${l}</button>`).join('')}</div>`;
  } else if (U.feelSeg === 'need') {
    inner = `<div class="needs">${NEEDS.map((n) => `<button class="cell c-${n.id === 'aide' ? 'red' : n.id === 'calin' ? 'pink' : 'green'}" data-act="need" data-id="${n.id}"><span class="pic">${PICTO(n.id === 'calin' ? 'calin' : n.id === 'aide' ? 'aide' : n.id)}</span><span class="lbl">${esc(n.w[UIL()])}</span></button>`).join('')}</div>`;
  } else {
    inner = `<div class="calm-start"><button class="breathe-btn" data-act="breathe"><span class="pic">${PICTO('respirer')}</span><span>${t('breathe_start')}</span></button><p class="muted">${t('breathe_hint')}</p></div>`;
  }
  return `<div class="seg wide" role="tablist">${segs.map(([k, l]) => `<button class="${U.feelSeg === k ? 'on' : ''}" data-act="fseg" data-seg="${k}">${l}</button>`).join('')}</div>${inner}`;
}
function feelChanged() {
  const txt = GRAMMAR.feeling(word(U.emo), U.emoLvl, LANG(), P().g);
  sayOut(txt, 'feel-say');
  const now = Date.now(), last = lastLog('feel');
  if (last && last.e === U.emo && now - last.t < 60000) Object.assign(last, { l: U.emoLvl, x: txt });
  else logIt('feel', { e: U.emo, l: U.emoLvl, x: txt });
  U.feelLog = now; save();
  render();
}

/* ---------- Respirer ---------- */
function openBreathe() {
  openLayer('breathe', `<div class="breathe" data-act="closeLayer"><div class="b-circle"></div><p class="b-word" id="bWord">${t('in')}</p><p class="b-count" id="bCount"></p><button class="btn ghost" data-act="closeLayer">${t('stop_breathe')}</button></div>`);
  let phase = 0, n = 0;
  const steps = [['in', 4], ['hold', 2], ['out', 6]];
  const tick = () => {
    if (U.layer !== 'breathe') return;
    const [k, d] = steps[phase], el = $('.breathe');
    if (!el) return;
    if (n === 0) { el.dataset.phase = k; $('#bWord').textContent = t(k); }
    $('#bCount').textContent = String(d - n);
    n++;
    if (n >= d) { n = 0; phase = (phase + 1) % steps.length; }
    U.breT = setTimeout(tick, 1000);
  };
  tick();
}

/* ---------- Journée ---------- */
function dayState() {
  const p = P();
  if (p.dayDone.d !== today()) p.dayDone = { d: today(), i: [] };
  const cur = p.day.findIndex((_, i) => !p.dayDone.i.includes(i));
  return { p, cur };
}
const actLabel = (a) => { const x = ACTIVITIES[a] || {}; return (LANG() === 'en-GB' && x.gb) || x[UIL()] || a; };
const actIc = (a) => (ACTIVITIES[a] && ACTIVITIES[a].ic) || (PICTO.has(a) ? a : 'etoile');
function actPic(a) { const m = media('act:' + a); return m.photo && URLS[m.photo] ? `<img src="${URLS[m.photo]}" alt="">` : PICTO(actIc(a)); }
function viewDay() {
  const { p, cur } = dayState();
  if (!p.day.length) return `<p class="empty-note">${t('day_empty')}</p>`;
  if (cur < 0) return `<div class="day-done"><span class="pic big">${PICTO('bravo')}</span><p>${t('day_all_done')}</p><button class="btn" data-act="dayReset">${t('day_restart')}</button></div>`;
  const now = p.day[cur], nxt = p.day[cur + 1];
  return `<div class="day">
    <div class="day-now">
      <button class="now-card" data-act="sayDay"><span class="tag">${t('now')}</span><span class="pic">${actPic(now.a)}</span><span class="lbl">${esc(actLabel(now.a))}</span><span class="time">${esc(now.t || '')}</span></button>
      ${nxt ? `<button class="next-card" data-act="sayDay"><span class="tag">${t('then')}</span><span class="pic">${actPic(nxt.a)}</span><span class="lbl">${esc(actLabel(nxt.a))}</span></button>` : ''}
    </div>
    <button class="btn primary big" data-act="dayDone">${UI('check')}<span>${t('finished')}</span></button>
    <ol class="strip">${p.day.map((it, i) => `<li class="${p.dayDone.i.includes(i) ? 'past' : ''}${i === cur ? ' cur' : ''}"><span class="pic">${actPic(it.a)}</span><span class="time">${esc(it.t || '')}</span>${p.dayDone.i.includes(i) ? `<span class="tick">${UI('check')}</span>` : ''}</li>`).join('')}</ol>
  </div>`;
}
function sayDay() {
  const { p, cur } = dayState();
  if (cur < 0) return;
  const nxt = p.day[cur + 1];
  sayOut(t('now') + ' : ' + actLabel(p.day[cur].a) + '.' + (nxt ? ' ' + t('then') + ' : ' + actLabel(nxt.a) + '.' : ''), 'day');
}

/* ---------- Minuteur ---------- */
function openTimer() {
  openLayer('timer', `<div class="sheet timer"><h2>${t('timer')}</h2><div class="t-pick">${[1, 2, 5, 10, 15].map((m) => `<button class="t-min" data-act="tstart" data-m="${m}"><b>${m}</b><span>${t('min')}</span></button>`).join('')}</div><button class="btn ghost" data-act="closeLayer">${t('close')}</button></div>`);
}
function startTimer(min) {
  const total = min * 60000, end = Date.now() + total, C = 2 * Math.PI * 45;
  $('#layer').innerHTML = `<div class="layer-in timer-run"><svg viewBox="0 0 200 200" class="t-disk"><circle cx="100" cy="100" r="90" class="t-bg"/><circle cx="100" cy="100" r="45" class="t-fg" id="tArc" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 100 100)"/></svg><p class="t-left" id="tLeft"></p><button class="btn ghost" data-act="closeLayer">${t('stop')}</button></div>`;
  const tick = () => {
    if (U.layer !== 'timer') return;
    const left = Math.max(0, end - Date.now());
    const arc = $('#tArc'); if (!arc) return;
    arc.setAttribute('stroke-dashoffset', String(C * (1 - left / total)));
    const s = Math.ceil(left / 1000);
    $('#tLeft').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (left <= 0) { chime(); buzz([200, 100, 200]); sayOut(t('timer_end'), 'timer'); $('#tLeft').textContent = t('timer_end'); return; }
    U.timerT = setTimeout(tick, 250);
  };
  tick();
}
function chime() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.0001, A.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.3, A.currentTime + i * 0.25 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + i * 0.25 + 0.6); o.start(A.currentTime + i * 0.25); o.stop(A.currentTime + i * 0.25 + 0.7); });
  } catch (e) { /* pas de son */ }
}

/* ---------- Ensemble (face à face, interprète) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = (s) => ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
function frequentWants() {
  const pid = P().id, n = {};
  S.log.forEach((l) => { if (l.p === pid && l.k === 'say' && l.x) WORDS.forEach((w) => { if (['food', 'drink', 'thing', 'verb', 'place'].includes(w.k) && norm(l.x).includes(norm(label(w)))) n[w.id] = (n[w.id] || 0) + 1; }); });
  const top = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 6);
  ['eau', 'gouter', 'jouer', 'tablette', 'calin', 'dehors'].forEach((d) => { if (top.length < 6 && !top.includes(d)) top.push(d); });
  return top;
}
function parseQuestion(text) {
  const q = norm(text), fr = LANG() === 'fr';
  let ctx = 'want';
  if (fr) {
    if (/ (mal|douleur|bobo|blesse) /.test(q)) ctx = 'pain';
    else if (/ (sens|ca va|humeur|emotion|triste|content) /.test(q)) ctx = 'feel';
    else if (/ (aimes|preferes|adores) /.test(q)) ctx = 'like';
    else if (/ besoin /.test(q)) ctx = 'need';
  } else {
    if (/ (hurt|hurts|pain|sore|ouch) /.test(q)) ctx = 'pain';
    else if (/ (feel|feeling|how are you|mood) /.test(q)) ctx = 'feel';
    else if (/ would you like /.test(q)) ctx = 'want';
    else if (/ (like|love) /.test(q)) ctx = 'like';
    else if (/ need /.test(q)) ctx = 'need';
  }
  const ids = [];
  WORDS.concat(P().custom).forEach((w) => {
    if (['social', 'q'].includes(w.k)) return;
    const d = GRAMMAR.data(w, LANG()) || {};
    const forms = [label(w), d.w, d.m, d.av, d.inf].filter(Boolean).map((x) => norm(x).trim()).filter((x) => x.length > 1);
    if (forms.some((f) => q.includes(' ' + f + ' ') || q.includes(' ' + f + 's ')) && !ids.includes(w.id)) ids.push(w.id);
  });
  if (ctx === 'pain' && !ids.length) return { set: 'pain' };
  if (ctx === 'feel' && !ids.length) return { set: 'feel' };
  if (ids.length) return { set: 'words', ids: ids.slice(0, 6), ctx: ids.every((i) => word(i).k === 'feel') ? 'am' : ctx === 'pain' || ctx === 'feel' ? 'want' : ctx };
  return { set: 'yesno' };
}
function togChoices() {
  const T = U.tog;
  if (T.set === 'yesno') return ['core:oui', 'core:non', 'jsp'];
  if (T.set === 'feel') return ['content', 'triste', 'colere', 'peur', 'fatigue', 'calme'];
  if (T.set === 'want') return frequentWants();
  if (T.set === 'words') return T.ids;
  return [];
}
function togCell(id) {
  if (id.startsWith('core:')) { const c = CORE.find((x) => 'core:' + x.id === id); return `<button class="cell c-${c.col}" data-act="tchoice" data-id="${id}"><span class="pic">${PICTO(c.id)}</span><span class="lbl">${esc(c[UIL()].w)}</span></button>`; }
  const w = word(id); if (!w) return '';
  return `<button class="cell c-${colOf(w)}" data-act="tchoice" data-id="${id}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(label(w))}</span></button>`;
}
function viewTogether() {
  const T = U.tog, ch = togChoices();
  const qs = [['want', t('q_want')], ['yesno', t('q_yesno')], ['pain', t('q_pain')], ['feel', t('q_feel')]];
  let child;
  if (T.set === 'pain') child = `<div class="tog-body">${BODYMAP('front', null)}</div>`;
  else child = `<div class="tog-grid n${Math.min(ch.length, 6)}">${ch.map(togCell).join('')}</div>`;
  const picker = T.picking ? `<div class="picker"><div class="pk-cats">${CATS.filter((c) => !['start', 'saved'].includes(c.id) && (c.id !== 'mine' || P().custom.length)).map((c) => `<button class="chip${T.pcat === c.id ? ' on' : ''}" data-act="tpcat" data-id="${c.id}">${esc(c[UIL()])}</button>`).join('')}</div>
      <div class="pk-words">${catIds(T.pcat).filter((i) => !P().hidden[i]).map((i) => { const w = word(i); return w ? `<button class="pk-w${T.pick.includes(i) ? ' on' : ''}" data-act="tpick" data-id="${i}"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span></button>` : ''; }).join('')}</div>
      <div class="row"><button class="btn ghost" data-act="tpickCancel">${t('cancel')}</button><button class="btn primary" data-act="tpickGo" ${T.pick.length ? '' : 'disabled'}>${t('show_child', { n: T.pick.length })}</button></div></div>` : '';
  return `<div class="tog${T.flip ? ' flip' : ''}">
    <div class="tog-adult">
      <div class="tog-said" id="togSaid" aria-live="polite">${esc(U.last || t('tog_hint'))}</div>
      ${T.heard ? `<p class="heard">« ${esc(T.heard)} »</p>` : ''}
      ${picker || `<div class="tog-qs">${qs.map(([k, l]) => `<button class="chip${T.set === k ? ' on' : ''}" data-act="tq" data-q="${k}">${l}</button>`).join('')}<button class="chip" data-act="tpickOpen">${UI('plus')}${t('q_choose')}</button></div>
      <form class="tog-ask" data-form="ask">${SR ? `<button type="button" class="mic${U.listening ? ' on' : ''}" data-act="listen" aria-label="${t('listen')}">${UI('mic')}</button>` : ''}<input name="q" autocomplete="off" placeholder="${t('ask_ph')}" aria-label="${t('ask_ph')}"><button class="btn primary" type="submit">${t('ok')}</button></form>`}
    </div>
    <button class="tog-flip" data-act="tflip" aria-label="${t('flip')}">${UI('flip')}<span>${T.flip ? t('face_to_face') : t('side_by_side')}</span></button>
    <div class="tog-child">${child}</div>
  </div>`;
}
function togAnswer(id) {
  let txt;
  if (id.startsWith('core:')) { const c = CORE.find((x) => 'core:' + x.id === id); txt = c[UIL()].say; }
  else {
    const w = word(id), T = U.tog;
    if (w.k === 'social' || w.k === 'q') txt = data(w).p;
    else {
      const ctx = w.k === 'feel' ? 'am' : w.k === 'person' && T.ctx === 'want' ? 'want' : T.ctx || 'want';
      txt = GRAMMAR.compose([{ t: 'st', id: ctx }, { t: 'w', w }], LANG(), { g: P().g });
    }
  }
  buzz(20);
  sayOut(txt, 'say');
  $$('.tog-child .cell').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
}
function listen() {
  if (!SR) return;
  if (U.listening && U.rec) { U.rec.stop(); return; }
  const r = new SR();
  r.lang = P().lang; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = (e) => { const txt = e.results[0][0].transcript; askText(txt); };
  r.onerror = (e) => { if (e.error === 'not-allowed') toast(t('mic_denied')); };
  r.onend = () => { U.listening = false; U.rec = null; const m = $('.mic'); if (m) m.classList.remove('on'); };
  U.rec = r; U.listening = true;
  try { r.start(); $('.mic').classList.add('on'); } catch (e) { U.listening = false; }
}
function askText(txt) {
  const res = parseQuestion(txt);
  U.tog = Object.assign(U.tog, { heard: txt, set: res.set, ids: res.ids || [], ctx: res.ctx || 'want' });
  render();
}

/* ---------- Écrire ---------- */
const SEED = {
  fr: "je veux de l'eau. je veux manger. j'ai mal. j'ai besoin d'aide. je suis fatigué. je ne sais pas. merci beaucoup. s'il te plaît. je voudrais boire. je suis content. je n'aime pas ça. où est maman ? je peux sortir ? c'est bon. je t'aime. on peut parler plus tard ? j'ai besoin d'une pause. appelle le docteur. je veux rentrer à la maison.",
  en: "i want some water. i want to eat. it hurts. i need help. i'm tired. i don't know. thank you very much. please. i would like a drink. i'm happy. i don't like that. where is mom ? can i go out ? it's good. i love you. can we talk later ? i need a break. call the doctor. i want to go home."
};
function corpus() {
  const pid = P().id;
  return S.log.filter((l) => l.p === pid && l.x && (l.k === 'say' || l.k === 'write')).map((l) => l.x.toLowerCase()).concat(SEED[UIL()].split(/(?<=[.?!])\s+/));
}
function predict(text) {
  const c = corpus(), low = text.toLowerCase(), words = low.split(/\s+/), partial = !/\s$/.test(text) && text.length > 0;
  const frag = partial ? words[words.length - 1] : '';
  const all = {}, split = c.map((s) => s.replace(/[.?!,]/g, ' ').split(/\s+/).filter(Boolean));
  split.forEach((ws) => ws.forEach((w) => { all[w] = (all[w] || 0) + 1; }));
  const by = (o) => (a, b) => (o[b] || 0) - (o[a] || 0);
  const comp = frag ? Object.keys(all).filter((w) => w.startsWith(frag) && w !== frag).sort(by(all)).slice(0, 4) : [];
  const after = partial ? (all[frag] ? frag : null) : words[words.length - 2] === undefined ? '' : words.filter(Boolean).pop() || '';
  const nx = {};
  if (after !== null) split.forEach((ws) => ws.forEach((w, i) => { if ((i && ws[i - 1] === after) || (!i && !after)) nx[w] = (nx[w] || 0) + 1; }));
  const items = comp.map((w) => ({ w, f: frag })).concat(Object.keys(nx).filter((w) => !comp.includes(w)).sort(by(nx)).map((w) => ({ w, f: '' }))).slice(0, 6);
  const sents = low.trim().length > 1 ? [...new Set(c.filter((s) => s.startsWith(low.trim()) && s !== low.trim()))].slice(0, 3) : [];
  return { items, sents };
}
function viewWrite() {
  return `<div class="write">
    <textarea id="wText" rows="3" placeholder="${t('write_ph')}" aria-label="${t('write_ph')}" autocomplete="off" autocapitalize="sentences" spellcheck="true">${esc(U.wtext || '')}</textarea>
    <div class="w-sugg" id="wSugg"></div>
    <div class="w-sents" id="wSents"></div>
    <div class="row w-btns"><button class="btn ghost" data-act="wclear">${UI('clear')}<span>${t('erase_all')}</span></button><button class="btn ghost" data-act="wshow">${UI('eye')}<span>${t('show')}</span></button><button class="btn primary" data-act="wsay">${UI('speak')}<span>${t('speak')}</span></button></div>
  </div>`;
}
function initWrite() {
  const ta = $('#wText');
  const upd = () => {
    U.wtext = ta.value;
    const r = predict(ta.value);
    $('#wSugg').innerHTML = r.items.map((x) => `<button class="chip" data-act="wword" data-w="${esc(x.w)}" data-f="${esc(x.f)}">${esc(x.w)}</button>`).join('');
    $('#wSents').innerHTML = r.sents.map((s) => `<button class="w-sent" data-act="wsent" data-s="${esc(s)}">${esc(s.charAt(0).toUpperCase() + s.slice(1))}</button>`).join('');
  };
  ta.addEventListener('input', upd);
  upd();
}
function writeInsert(w, frag) {
  const ta = $('#wText'); let v = ta.value;
  if (frag) v = v.slice(0, v.length - frag.length);
  else if (v && !/\s$/.test(v)) v += ' ';
  ta.value = v + w + ' '; ta.dispatchEvent(new Event('input')); ta.focus();
}

/* ---------- Calques (fenêtres par-dessus) et retour système ---------- */
function openLayer(name, html) {
  const was = U.layer;
  U.layer = name;
  $('#layer').innerHTML = `<div class="layer-in l-${name}">${html}</div>`;
  $('#layer').hidden = false;
  document.body.classList.add('has-layer');
  if (!was) history.pushState({ layer: name }, '');
}
function closeLayer(fromPop) {
  if (!U.layer) return;
  clearTimeout(U.breT); clearTimeout(U.timerT);
  if (U.recorder && U.recorder.state === 'recording') U.recorder.stop();
  U.layer = null;
  $('#layer').innerHTML = ''; $('#layer').hidden = true;
  document.body.classList.remove('has-layer');
  if (!fromPop) history.back();
  render();
}
window.addEventListener('popstate', () => { if (U.layer) closeLayer(true); });

/* ---------- Appui long sur le prénom → espace parents ---------- */
function setupHold() {
  const el = $('#who');
  let tm;
  const cancel = () => { clearTimeout(tm); el.classList.remove('holding'); };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('holding'); tm = setTimeout(() => { cancel(); buzz(30); askPin(); }, 1600); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, cancel));
  el.addEventListener('click', () => { if (!el.classList.contains('holding')) toast(t('hold_hint')); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.shiftKey) askPin(); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---------- Actions (délégation des appuis) ---------- */
const ACT = {
  tab: (el) => { U.tab = el.dataset.tab; U.flash = ''; render(); $('#main').scrollTop = 0; },
  cat: (el) => { U.cat = el.dataset.id; refreshTalk(); },
  page: (el) => { U.page[U.cat] = (U.page[U.cat] || 0) + +el.dataset.d; refreshTalk(); },
  word: (el) => tapWord(el.dataset.id),
  starter: (el) => tapStarter(el.dataset.id),
  core: (el) => tapCore(el.dataset.id),
  speak: () => { if (U.flash) return say(U.flash); speakNow(); },
  back: () => { U.flash = ''; U.done = false; U.toks.pop(); refreshTalk(); },
  clear: () => { U.flash = ''; U.done = false; U.toks = []; refreshTalk(); },
  sayph: (el) => sayOut(el.dataset.x),
  fav: (el) => { const f = P().favs, x = el.dataset.x, i = f.indexOf(x); if (i >= 0) f.splice(i, 1); else f.push(x); save(); refreshTalk(); },
  side: (el) => { U.side = el.dataset.side; render(); },
  zone: (el) => { if (U.pain.z !== el.dataset.zone) { U.pain.l = 2; U.pain.k = null; } U.pain.z = el.dataset.zone; buzz(20); painChanged(); },
  plvl: (el) => { U.pain.l = +el.dataset.l; painChanged(); },
  pkind: (el) => { U.pain.k = U.pain.k === el.dataset.k ? null : el.dataset.k; painChanged(); },
  sayPain: () => say(U.pain.z ? painText() : t('where_hurt')),
  fseg: (el) => { U.feelSeg = el.dataset.seg; render(); },
  emo: (el) => { U.emo = el.dataset.id; U.emoLvl = 2; U.feelLog = 0; feelChanged(); },
  elvl: (el) => { U.emoLvl = +el.dataset.l; feelChanged(); },
  sayFeel: () => { if (U.emo) say(GRAMMAR.feeling(word(U.emo), U.emoLvl, LANG(), P().g)); else say(t('how_feel')); },
  need: (el) => { const n = NEEDS.find((x) => x.id === el.dataset.id); buzz(20); sayOut(n[UIL()], 'need'); $$('.needs .cell').forEach((b) => b.classList.toggle('on', b === el)); },
  breathe: () => openBreathe(),
  sayDay: () => sayDay(),
  dayDone: () => { const { p, cur } = dayState(); if (cur >= 0) { p.dayDone.i.push(cur); save(); buzz(30); const nx = p.day[cur + 1]; if (nx) sayOut(t('now') + ' : ' + actLabel(nx.a) + '.', 'day'); else sayOut(t('day_all_done'), 'day'); render(); } },
  dayReset: () => { P().dayDone = { d: today(), i: [] }; save(); render(); },
  timer: () => openTimer(),
  tstart: (el) => startTimer(+el.dataset.m),
  closeLayer: () => closeLayer(),
  tq: (el) => { const q = el.dataset.q; U.tog = Object.assign(U.tog, { set: q, heard: '', ctx: q === 'feel' ? 'am' : 'want' }); render(); },
  tchoice: (el) => togAnswer(el.dataset.id),
  tflip: () => { U.tog.flip = !U.tog.flip; render(); },
  tpickOpen: () => { U.tog.picking = true; U.tog.pick = []; render(); },
  tpcat: (el) => { U.tog.pcat = el.dataset.id; render(); },
  tpick: (el) => { const a = U.tog.pick, i = a.indexOf(el.dataset.id); if (i >= 0) a.splice(i, 1); else if (a.length < 6) a.push(el.dataset.id); render(); },
  tpickCancel: () => { U.tog.picking = false; render(); },
  tpickGo: () => { U.tog = Object.assign(U.tog, { picking: false, set: 'words', ids: U.tog.pick.slice(), ctx: 'want', heard: '' }); render(); },
  listen: () => listen(),
  wword: (el) => writeInsert(el.dataset.w, el.dataset.f),
  wsent: (el) => { const ta = $('#wText'); ta.value = el.dataset.s.charAt(0).toUpperCase() + el.dataset.s.slice(1); ta.dispatchEvent(new Event('input')); },
  wclear: () => { const ta = $('#wText'); ta.value = ''; ta.dispatchEvent(new Event('input')); ta.focus(); },
  wsay: () => { const v = $('#wText').value.trim(); if (v) sayOut(v, 'write'); },
  wshow: () => { const v = $('#wText').value.trim(); if (v) openLayer('show', `<button class="showbig" data-act="closeLayer"><span>${esc(v)}</span><small>${t('tap_close')}</small></button>`); }
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = ACT[el.dataset.act] || (window.PACT && PACT[el.dataset.act]);
  if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g.zone')) { e.preventDefault(); ACT.zone(e.target); }
  if (e.key === 'Escape' && U.layer) closeLayer();
});
document.addEventListener('submit', (e) => {
  const f = e.target.dataset.form;
  if (!f) return;
  e.preventDefault();
  if (f === 'ask') { const v = e.target.q.value.trim(); if (v) askText(v); return; }
  if (window.PFORM && PFORM[f]) PFORM[f](e.target);
});

/* ---------- Démarrage ---------- */
function boot() {
  S = load();
  setupHold();
  if (!S) { applyTheme(); return startOnboarding(); }
  S.log = S.log || [];
  applyTheme();
  render();
  loadMedia().then(() => { if (!U.layer) render(); });
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js').catch(() => {});
window.addEventListener('DOMContentLoaded', boot);
