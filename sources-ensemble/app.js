/* ---------- Ensemble : application ---------- */
const APP_VERSION = '2.0.0';
const STORE = 'ensemble-state-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- État ---------- */
let S = null;
const U = {
  tab: 'talk', cat: 'home', page: {}, toks: [], done: false, flash: '', last: '',
  side: 'front', bodySeg: 'pain', pain: { z: null, lr: null, l: 2, k: null, s: null },
  feelSeg: 'feel', emo: null, emoLvl: 2,
  ask: { step: 'menu', set: 'yesno', ids: [], ctx: 'want', q: '', pick: [], pcat: 'food', find: '', flip: false, answer: null },
  edit: false, unlockUntil: 0, editDay: null,
  layer: null, psec: 'kids', pcat: 'food', editProfile: null, editWord: null, onb: { step: 0 }
};
const LEVEL = { 1: { grid: 4, auto: true }, 2: { grid: 9, auto: false }, 3: { grid: 16, auto: false } };
const TABS = ['talk', 'body', 'feel', 'day', 'ask', 'write'];
const TAB_IC = { talk: 'talk', body: 'body', feel: 'feel', day: 'day', ask: 'ask', write: 'write' };
const COLORS = ['#3D7FE0', '#E5484D', '#2F8A4E', '#9A6AD6', '#E07B1A', '#D9437A'];
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

function newProfile(o) {
  const lvl = (o && o.lvl) || 2;
  return fillProfile(Object.assign({ id: uid('p'), name: '', g: 'f', who: 'child', lang: 'fr', lvl, grid: LEVEL[lvl].grid, auto: LEVEL[lvl].auto }, o || {}));
}
/* Complète un profil (nouveau ou venant d'une ancienne version) */
function fillProfile(p) {
  const d = {
    speakWords: true, tabs: ['talk', 'body', 'feel', 'day', 'ask'], voice: '', rate: 1, pitch: 1, hidden: {}, custom: [], media: {}, favs: [], color: COLORS[0],
    day: DEFAULT_DAY.map(([a, t]) => ({ id: uid('d'), a, t })), dayDone: { d: '', ids: [] },
    emos: EMOTIONS.slice(), emoCustom: [], needs: NEEDS_DEFAULT.slice(), needCustom: [],
    holdMs: 0, repeatMs: 0, autoHome: true, painScale: 3, search: true, colorMode: 'full', icons: {}, askSaved: [], askHidden: {}
  };
  Object.keys(d).forEach((k) => { if (p[k] === undefined) p[k] = d[k]; });
  p.tabs = p.tabs.map((x) => (x === 'together' ? 'ask' : x));
  if (p.cmV !== 2) { p.colorMode = 'full'; p.cmV = 2; }
  p.day.forEach((it) => { if (!it.id) it.id = uid('d'); });
  if (!p.dayDone.ids) p.dayDone = { d: '', ids: [] };
  return p;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.profiles && s.profiles.length) { s.profiles.forEach(fillProfile); return s; } } catch (e) { /* mémoire illisible : on repart de zéro */ }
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
/* Texte d'une liste {fr, en, gb, ff} selon la langue et le genre */
function tx(o) {
  if (!o) return '';
  if (LANG() === 'en-GB' && o.gb) return o.gb;
  if (LANG() === 'fr' && P().g === 'f' && o.ff) return o.ff;
  return o[UIL()] || o.fr;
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
  if (w.custom) return (w[LANG() === 'fr' ? 'fr' : 'en'] || {}).w || (w.fr && w.fr.w) || '';
  if (w.k === 'feel' && LANG() === 'fr') return GRAMMAR.agree(w, P().g);
  return GRAMMAR.labelOf(w, LANG());
}
const KCOL = { person: 'yellow', verb: 'green', feel: 'blue', social: 'pink', q: 'purple' };
const colOf = (w) => KCOL[w.k] || 'orange';
const FOLDER_COL = { start: 'green', food: 'orange', do: 'green', play: 'green', mine: 'neutral', things: 'orange', people: 'yellow', places: 'orange', feel: 'blue', talk: 'pink', saved: 'neutral' };
/* Mots d'un dossier, dans l'ordre fixe, selon le niveau (all : tout, pour l'adulte) */
function catIds(cat, all) {
  const p = P(), lvl = all ? 9 : p.lvl;
  if (cat === 'start') return STARTERS.filter((s) => s.lvl <= lvl).map((s) => 'st:' + s.id);
  if (cat === 'mine') return p.custom.map((c) => c.id);
  let ids = WORDS.filter((w) => w.cat === cat && (w.lvl || 2) <= lvl).map((w) => w.id);
  const ord = FOLDER_ORDER[cat];
  if (ord) ids.sort((x, y) => ord.indexOf(x) - ord.indexOf(y));
  return ids.concat(p.custom.filter((c) => c.cat === cat).map((c) => c.id));
}
const homeCats = () => CATS.filter((c) => (c.id === 'mine' ? P().custom.length > 0 : c.lvl <= P().lvl));
const wordsAtLevel = (l) => WORDS.filter((w) => w.cat !== 'emo' && (w.lvl || 2) <= l).length + STARTERS.filter((s) => s.lvl <= l).length;
function media(id) { return (P().media || {})[id] || {}; }
const URLS = {};
function picFor(id, ic) {
  const m = media(id), o = (P().icons || {})[id];
  if (o) ic = o;
  if (m.photo && URLS[m.photo]) return `<img src="${URLS[m.photo]}" alt="">`;
  return PICTO(ic || 'etoile');
}
const pic = (w, ic) => picFor(w ? w.id : '', ic || (w && w.ic));
const longW = (s, n = 8) => String(s).length > 13 || String(s).split(/\s+/).some((x) => x.length > n);

/* ---------- Médias (photos, voix) : IndexedDB ---------- */
const IDB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ensemble-media', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx2 = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const x = db.transaction('m', mode), q = fn(x.objectStore('m'));
    x.oncomplete = () => res(q && q.result); x.onerror = () => rej(x.error);
  }));
  return { get: (k) => tx2('readonly', (s) => s.get(k)), put: (k, v) => tx2('readwrite', (s) => s.put(v, k)), del: (k) => tx2('readwrite', (s) => s.delete(k)) };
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
function chime() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.0001, A.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.3, A.currentTime + i * 0.25 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + i * 0.25 + 0.6); o.start(A.currentTime + i * 0.25); o.stop(A.currentTime + i * 0.25 + 0.7); });
  } catch (e) { /* pas de son */ }
}

/* ---------- Coque : en-tête, mode modification, onglets ---------- */
const EDITABLE = ['talk', 'feel', 'day', 'ask'];
function avatarHTML(p, cls) {
  const m = (p.media || {}).avatar || {};
  return `<span class="ava${cls ? ' ' + cls : ''}" style="background:${p.color}">${m.photo && URLS[m.photo] ? `<img src="${URLS[m.photo]}" alt="">` : esc((p.name || '?').charAt(0).toUpperCase())}</span>`;
}
function renderShell() {
  const p = P();
  document.body.dataset.cm = p.colorMode || 'edge';
  $('#who').innerHTML = `${avatarHTML(p)}<span class="who-name">${esc(p.name)}</span><span class="hold-ring" aria-hidden="true"></span>`;
  $('#who').setAttribute('aria-label', t('hold_hint'));
  const tabs = p.tabs.filter((x) => TABS.includes(x));
  if (!tabs.includes(U.tab)) U.tab = tabs[0] || 'talk';
  $('#tabs').innerHTML = tabs.map((x) => `<button class="tab${U.tab === x ? ' on' : ''}" data-act="tab" data-tab="${x}" aria-current="${U.tab === x ? 'page' : 'false'}"><span class="tab-ic">${UI(TAB_IC[x])}</span><span class="tab-l">${t('tab_' + x)}</span></button>`).join('');
  $('#tabs').hidden = tabs.length < 2;
  document.body.classList.toggle('editing', U.edit);
  if (U.edit) {
    $('#topTitle').innerHTML = `<span class="edit-pill">${UI('pen')}<span>${t('edit_mode')}</span></span>`;
    $('#topExtra').innerHTML = `<button class="btn primary sm" data-act="editDone">${UI('check')}<span>${t('done')}</span></button>`;
    return;
  }
  $('#topTitle').textContent = U.tab === 'talk' ? '' : t('tab_' + U.tab);
  $('#topExtra').innerHTML = (U.tab === 'day' ? `<button class="chip" data-act="timer">${UI('timer')}<span>${t('timer')}</span></button>` : '') +
    (EDITABLE.includes(U.tab) ? `<button class="pen" data-hold="edit" aria-label="${t('edit_hint')}" title="${t('edit_hint')}">${UI('pen')}<span class="hold-ring" aria-hidden="true"></span></button>` : '');
}
function render() {
  if (!S) return;
  applyTheme();
  renderShell();
  const m = $('#main');
  m.className = 'main scr-' + U.tab;
  m.innerHTML = ({ talk: viewTalk, body: viewBody, feel: viewFeel, day: viewDay, ask: viewAsk, write: viewWrite }[U.tab] || viewTalk)();
  if (U.tab === 'write') initWrite();
}
function startEdit() {
  if (Date.now() < U.unlockUntil) { U.edit = true; render(); toast(t('edit_tip')); return; }
  U.pinThen = () => { closeLayer(); U.edit = true; render(); toast(t('edit_tip')); };
  askPin();
}

/* ---------- Parler : accueil en dossiers, phrase, mots essentiels ---------- */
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
    case 'where': case 'see': return noun || k === 'place' || k === 'person';
    case 'did': case 'go': return true;
    default: return k !== 'feel';
  }
}
function folderLit(cat) {
  const st = curStarter();
  if (!st || U.done || cat === 'start' || cat === 'saved') return true;
  return catIds(cat).some((id) => compat(st, word(id)));
}
function sentHTML(text) {
  let i = 0;
  return text.split(/(\s+)/).map((part) => { const s = i; i += part.length; return /\s/.test(part) || !part ? part : `<span data-i="${s}" data-e="${i}">${esc(part)}</span>`; }).join('');
}
function karaoke(ci) { $$('#sent span').forEach((el) => el.classList.toggle('on', +el.dataset.i <= ci && ci < +el.dataset.e)); }
function viewBar() {
  const txt = U.flash || sentence();
  const toks = U.flash ? '' : U.toks.map((x) => {
    if (x.t === 'st') { const s = STARTERS.find((y) => y.id === x.id); return `<span class="tok c-${s.col}">${PICTO('st_' + s.id)}</span>`; }
    if (x.t === 'more') return `<span class="tok c-green">${PICTO('encore')}</span>`;
    return `<span class="tok c-${colOf(x.w)}">${pic(x.w)}</span>`;
  }).join('');
  return `<div class="bar${U.done ? ' done' : ''}${txt ? '' : ' empty'}">
    <button class="say" data-act="speak" aria-label="${t('speak')}"><span class="toks">${toks}</span><span class="sent" id="sent">${txt ? sentHTML(txt) : `<em>${t('bar_empty')}</em>`}</span></button>
    <div class="bar-side">
      <button class="speak" data-act="speak" aria-label="${t('speak')}">${UI('speak')}</button>
      <div class="bar-tools"><button class="tool" data-act="back" aria-label="${t('erase_last')}">${UI('back')}</button><button class="tool" data-act="clear" aria-label="${t('erase_all')}">${UI('clear')}</button></div>
    </div></div>`;
}
function cellHTML(id) {
  const p = P();
  if (id === '__') return '<div class="cell empty"></div>';
  if (id === '__add') return `<button class="cell add" data-act="addWord">${UI('plus')}<span class="lbl">${t('add_word')}</span></button>`;
  if (id.startsWith('st:')) {
    const s = STARTERS.find((x) => 'st:' + x.id === id);
    return `<button class="cell c-${s.col}${longW(s[UIL()]) ? ' long' : ''}" data-act="starter" data-id="${s.id}"><span class="pic">${PICTO('st_' + s.id)}</span><span class="lbl">${esc(s[UIL()])}</span></button>`;
  }
  const w = word(id);
  if (!w) return '<div class="cell empty"></div>';
  const L = label(w), hid = p.hidden[id];
  if (hid && !U.edit) return '<div class="cell empty"></div>';
  const dim = !U.done && !U.edit && !compat(curStarter(), w);
  return `<button class="cell c-${colOf(w)}${dim ? ' dim' : ''}${hid ? ' ghost' : ''}${longW(L) ? ' long' : ''}${U.spot === id ? ' spot' : ''}" data-act="word" data-id="${esc(id)}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span>${hid ? `<span class="badge">${UI('eyeoff')}</span>` : ''}</button>`;
}
function folderHTML(c) {
  const col = FOLDER_COL[c.id] || 'neutral', lit = folderLit(c.id);
  return `<button class="cell folder c-${col}${lit ? '' : ' dim'}${longW(c[UIL()], 9) ? ' long' : ''}${U.spot === 'cat:' + c.id ? ' spot' : ''}" data-act="folder" data-id="${c.id}"><span class="pic">${PICTO(c.ic)}</span><span class="lbl">${esc(c[UIL()])}</span></button>`;
}
function viewTalk() {
  const p = P();
  let head, body;
  if (U.cat === 'home') {
    const cats = homeCats(), side = cats.length <= 4 ? 2 : 3, rows = Math.ceil(cats.length / side);
    head = `<div class="board-head">${p.search ? `<button class="search-pill" data-act="search">${UI('search')}<span>${t('search_ph')}</span></button>` : `<h2 class="board-title">${t('home')}</h2>`}</div>`;
    body = `<div class="grid home g${side}${cats.length > 9 ? ' many' : ''}" style="--n:${side};--rows:${rows}">${cats.map(folderHTML).join('')}</div>`;
  } else {
    const c = CATS.find((x) => x.id === U.cat) || CATS[0];
    head = `<div class="board-head"><button class="round-btn" data-act="folder" data-id="home" aria-label="${t('home')}">${UI('left')}</button><h2 class="board-title"><span class="crumb-ic">${PICTO(c.ic)}</span><span>${esc(c[UIL()])}</span></h2>${p.search ? `<button class="round-btn" data-act="search" aria-label="${t('search')}">${UI('search')}</button>` : ''}</div>`;
    if (U.cat === 'saved') body = viewSaved();
    else {
      const n = p.grid, side = Math.round(Math.sqrt(n)), ids = catIds(U.cat).concat(U.edit ? ['__add'] : []);
      const pages = Math.max(1, Math.ceil(ids.length / n));
      const pg = Math.min(U.page[U.cat] || 0, pages - 1);
      U.page[U.cat] = pg;
      const slice = ids.slice(pg * n, pg * n + n);
      while (slice.length < n) slice.push('__');
      body = `<div class="grid g${side}" style="--n:${side}">${slice.map(cellHTML).join('')}</div>` +
        (pages > 1 ? `<div class="pager"><button class="pg" data-act="page" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="dots" aria-label="${t('page_of', { a: pg + 1, b: pages })}">${Array.from({ length: pages }, (_, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</span><button class="pg" data-act="page" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></div>` : '');
    }
  }
  const core = CORE.map((c) => `<button class="cell core c-${c.col}${longW(c[UIL()].w, 7) ? ' long' : ''}" data-act="core" data-id="${c.id}"><span class="pic">${picFor('core:' + c.id, c.id)}</span><span class="lbl">${esc(c[UIL()].w)}</span></button>`).join('');
  return viewBar() + head + `<div class="board"><div class="board-main">${body}</div><aside class="core-rail" aria-label="${t('core_words')}">${core}</aside></div>`;
}
function recentSaid() {
  const pid = P().id, seen = new Set(), out = [];
  for (let i = S.log.length - 1; i >= 0 && out.length < 8; i--) {
    const l = S.log[i];
    if (l.p !== pid || !l.x || seen.has(l.x) || !['say', 'core', 'write'].includes(l.k)) continue;
    seen.add(l.x); out.push(l.x);
  }
  return out;
}
function viewSaved() {
  const p = P(), fav = p.favs, rec = recentSaid().filter((x) => !fav.includes(x));
  const row = (x, on) => `<div class="ph"><button class="ph-say" data-act="sayph" data-x="${esc(x)}">${esc(x)}</button><button class="ph-star" data-act="fav" data-x="${esc(x)}" aria-label="${t(on ? 'unfav' : 'fav')}">${UI(on ? 'starf' : 'star')}</button></div>`;
  return `<div class="phrases">${fav.length ? `<h3>${t('favs')}</h3>${fav.map((x) => row(x, 1)).join('')}` : ''}<h3>${t('recent')}</h3>${rec.length ? rec.map((x) => row(x, 0)).join('') : `<p class="muted">${t('recent_none')}</p>`}</div>`;
}
function wordSpeech(w) { return w.k === 'social' || w.k === 'q' ? data(w).p : label(w); }
function tapWord(id) {
  const w = word(id), p = P();
  if (!w) return;
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = ''; U.spot = null;
  U.toks.push({ t: 'w', w });
  buzz();
  if (data(w).chime) chime();
  const st = curStarter(), only = U.toks.length === 1;
  const fullAuto = p.auto && w.k !== 'person' && ((only && !st) || (st && U.toks[U.toks.length - 2].t === 'st'));
  if (fullAuto) speakNow();
  else if (p.speakWords) say(wordSpeech(w), { audio: media(id).voice });
  refreshTalk();
}
function tapStarter(id) {
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = ''; U.spot = null;
  U.toks.push({ t: 'st', id });
  buzz();
  const s = STARTERS.find((x) => x.id === id);
  if (P().speakWords) say(s[UIL()]);
  if (s.next) { U.cat = s.next; U.page[s.next] = 0; }
  refreshTalk();
}
function tapCore(id) {
  const c = CORE.find((x) => x.id === id), L = c[UIL()];
  buzz(20);
  if (U.toks.length && !U.done && (id === 'aide' || id === 'toilettes' || id === 'encore')) {
    U.toks.push(id === 'encore' ? { t: 'more' } : { t: 'w', w: word(id) });
    if (P().speakWords) say(L.w);
    return refreshTalk();
  }
  const txt = LANG() === 'en-GB' && L.gb ? L.gb : L.say;
  sayOut(txt, 'core', { audio: media('core:' + id).voice });
  if (id === 'mal') { U.tab = 'body'; U.bodySeg = 'pain'; U.pain = { z: null, lr: null, l: P().painScale === 10 ? 4 : 2, k: null, s: null }; return render(); }
  U.flash = txt;
  refreshTalk();
  clearTimeout(U.flashT);
  U.flashT = setTimeout(() => { U.flash = ''; if (U.tab === 'talk') refreshTalk(); }, 3200);
}
function speakNow() {
  const txt = U.flash || sentence();
  if (!txt) return;
  const one = U.toks.length === 1 && U.toks[0].t === 'w' ? U.toks[0].w : null;
  U.done = true;
  sayOut(txt, 'say', { audio: one && !P().auto ? media(one.id).voice : null, onWord: karaoke, onEnd: () => karaoke(-1) });
  if (P().autoHome && !U.edit) U.cat = 'home';
  refreshTalk();
  const bar = $('.bar'); if (bar) bar.classList.add('pulse');
}
function refreshTalk() { if (U.tab === 'talk') $('#main').innerHTML = viewTalk(); }

/* Animation : l'image touchée rejoint la phrase (désactivée si l'appareil demande moins de mouvement) */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function flyFrom(el) {
  const pc = el.querySelector('.pic');
  if (!pc || calm()) return null;
  return { r: pc.getBoundingClientRect(), html: pc.innerHTML };
}
function flyTo(f) {
  if (!f || U.tab !== 'talk') return;
  const toks = $$('.toks .tok'), dest = toks.length ? toks[toks.length - 1] : $('.bar .sent');
  if (!dest) return;
  const d = dest.getBoundingClientRect(), s = Math.min(f.r.width, f.r.height), x = f.r.left + (f.r.width - s) / 2, y = f.r.top + (f.r.height - s) / 2;
  const n = document.createElement('div');
  n.className = 'fly'; n.innerHTML = f.html;
  Object.assign(n.style, { left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px' });
  document.body.appendChild(n);
  if (toks.length) dest.style.visibility = 'hidden';
  const k = Math.max(0.2, Math.min(d.width, d.height) / s);
  const a = n.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${d.left - x + (d.width - s * k) / 2}px, ${d.top - y + (d.height - s * k) / 2}px) scale(${k})`, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' });
  a.onfinish = () => { n.remove(); dest.style.visibility = ''; };
}

/* Recherche d'un mot : l'ajoute à la phrase et montre où il se trouve */
function searchSheet() {
  return `<div class="sheet-in"><div class="sheet-head"><h2>${t('search')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <input id="findIn" class="big-input" type="search" autocomplete="off" placeholder="${t('search_ph')}" aria-label="${t('search_ph')}" value="${esc(U.find || '')}">
    <div class="find-res" id="findRes">${findResults(U.find || '')}</div></div>`;
}
const normS = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
function findWords(q) {
  q = normS(q);
  if (!q) return [];
  const out = [];
  STARTERS.filter((s) => s.lvl <= P().lvl).forEach((s) => { if (normS(s[UIL()]).includes(q)) out.push({ id: 'st:' + s.id, cat: 'start', score: normS(s[UIL()]).startsWith(q) ? 0 : 1 }); });
  WORDS.concat(P().custom).forEach((w) => {
    if (w.cat === 'emo' || P().hidden[w.id] || (w.lvl || 2) > P().lvl) return;
    const d = GRAMMAR.data(w, LANG()) || {}, forms = [label(w), d.p, d.inf, d.v].filter(Boolean).map(normS);
    const hit = forms.findIndex((f) => f.includes(q));
    if (hit >= 0) out.push({ id: w.id, cat: w.cat, score: forms[hit].startsWith(q) ? 0 : 1 });
  });
  return out.sort((a, b) => a.score - b.score).slice(0, 12);
}
function findResults(q) {
  if (!q.trim()) return `<p class="muted">${t('search_help')}</p>`;
  const res = findWords(q);
  if (!res.length) return `<p class="muted">${t('search_none')}</p>`;
  return res.map((r) => {
    const c = CATS.find((x) => x.id === r.cat), isSt = r.id.startsWith('st:'), s = isSt && STARTERS.find((x) => 'st:' + x.id === r.id), w = !isSt && word(r.id);
    return `<button class="find-row" data-act="findPick" data-id="${esc(r.id)}"><span class="pic sm c-${isSt ? s.col : colOf(w)}">${isSt ? PICTO('st_' + s.id) : pic(w)}</span><span class="grow"><b>${esc(isSt ? s[UIL()] : label(w))}</b><small>${t('home')} › ${esc(c ? c[UIL()] : '')}</small></span>${UI('next')}</button>`;
  }).join('');
}
function showWhere(id) {
  const isSt = id.startsWith('st:'), w = !isSt && word(id), cat = isSt ? 'start' : w.cat;
  const ids = catIds(cat), n = P().grid;
  closeLayer();
  U.cat = 'home'; U.spot = 'cat:' + cat; refreshTalk();
  setTimeout(() => {
    U.cat = cat; U.page[cat] = Math.max(0, Math.floor(ids.indexOf(id) / n)); U.spot = id;
    if (isSt) tapStarter(id.slice(3)); else tapWord(id);
    U.cat = cat; U.spot = id; refreshTalk();
    setTimeout(() => { U.spot = null; $$('.spot').forEach((el) => el.classList.remove('spot')); }, 2600);
  }, 900);
}

/* ---------- Corps : douleur (où, combien, comment, depuis quand) et symptômes ---------- */
function painText() { return GRAMMAR.pain(Object.assign({ ten: P().painScale === 10 }, U.pain), LANG()); }
function viewBody() {
  const p = P(), ten = p.painScale === 10, sides = [['front', t('front')], ['back', t('back_side')], ['face', t('face')]];
  const segs = `<div class="seg wide" role="tablist">${[['pain', t('pain')], ['sym', t('symptoms')]].map(([k, l]) => `<button class="${U.bodySeg === k ? 'on' : ''}" data-act="bseg" data-seg="${k}">${l}</button>`).join('')}</div>`;
  if (U.bodySeg === 'sym') {
    return segs + `<div class="syms">${SYMPTOMS.map((s) => `<button class="cell c-${s.id === 'docteur' || s.id === 'medicament' ? 'yellow' : 'red'}" data-act="symptom" data-id="${s.id}"><span class="pic">${picFor('sym:' + s.id, s.id)}</span><span class="lbl">${esc(tx(s.w))}</span></button>`).join('')}</div>`;
  }
  const lv = ten ? [0, 2, 4, 6, 8, 10].map((n) => [n, ['p0', 'p1', 'p2', 'p2', 'pain', 'pain'][n / 2], String(n)]) : [[1, 'p1', t('pain1')], [2, 'p2', t('pain2')], [3, 'pain', t('pain3')]];
  return segs + `<button class="said" data-act="sayPain">${UI('speak')}<span>${esc(U.pain.z ? painText() : t('where_hurt'))}</span></button>
  <div class="body-area">
    <div class="seg" role="tablist">${sides.map(([k, l]) => `<button class="${U.side === k ? 'on' : ''}" data-act="side" data-side="${k}">${l}</button>`).join('')}</div>
    <div class="body-svg">${BODYMAP(U.side, U.pain.z, U.pain.lr)}</div>
  </div>
  <div class="pain-ctl${U.pain.z ? '' : ' off'}">
    <div class="lvl${ten ? ' ten' : ''}">${lv.map(([n, f, l]) => `<button class="lv${U.pain.l === n ? ' on' : ''}" data-act="plvl" data-l="${n}"><span class="lv-face">${PICTO.face(f === 'p0' ? 'happy' : f)}</span>${ten ? `<b class="lv-n">${l}</b>` : `<span class="lv-bars">${'<i></i>'.repeat(n)}</span><span>${l}</span>`}</button>`).join('')}</div>
    <div class="chips-line"><span class="cl-l">${t('pain_how')}</span>${PAIN_KIND.map((k) => `<button class="chip${U.pain.k === k.id ? ' on' : ''}" data-act="pkind" data-k="${k.id}">${esc(k[UIL()])}</button>`).join('')}</div>
    <div class="chips-line"><span class="cl-l">${t('pain_since')}</span>${PAIN_SINCE.map((k) => `<button class="chip${U.pain.s === k.id ? ' on' : ''}" data-act="psince" data-k="${k.id}">${esc(tx(k.w))}</button>`).join('')}</div>
  </div>`;
}
function painChanged() {
  const txt = painText();
  sayOut(txt, 'pain-say');
  const now = Date.now(), last = lastLog('pain');
  const rec = { z: U.pain.z, lr: U.pain.lr, l: U.pain.l, pk: U.pain.k, ps: U.pain.s, ten: P().painScale === 10, x: txt };
  if (last && last.z === U.pain.z && last.lr === U.pain.lr && now - last.t < 120000) Object.assign(last, rec);
  else logIt('pain', rec);
  save();
  render();
}

/* ---------- Émotions et besoins (listes modifiables sur place) ---------- */
function emoItem(id) {
  if (!id) return null;
  if (id.startsWith('ue_')) { const c = P().emoCustom.find((x) => x.id === id); return c && { id, label: c.w, say: c.say, html: picFor('emo:' + id, 'content'), custom: 1 }; }
  const w = word(id); if (!w) return null;
  return { id, label: label(w), w, html: picFor('emo:' + id, id) };
}
function needItem(id) {
  if (!id) return null;
  if (id.startsWith('un_')) { const c = P().needCustom.find((x) => x.id === id); return c && { id, label: c.w, say: c.say, html: picFor('need:' + id, 'etoile'), custom: 1 }; }
  const n = NEEDS.find((x) => x.id === id); if (!n) return null;
  return { id, label: tx(n.w), say: tx(n), html: picFor('need:' + id, n.ic || n.id), col: id === 'aide' || id === 'touche' ? 'red' : id === 'calin' ? 'pink' : 'green' };
}
function feelText() {
  const it = emoItem(U.emo);
  if (!it) return t('how_feel');
  return it.custom ? it.say : GRAMMAR.feeling(it.w, U.emoLvl, LANG(), P().g);
}
function viewFeel() {
  const p = P(), segs = [['feel', t('i_feel')], ['need', t('i_need')], ['calm', t('breathe')]];
  let inner = '';
  if (U.feelSeg === 'feel') {
    const items = p.emos.map(emoItem).filter(Boolean), cur = U.emo && emoItem(U.emo);
    const n = items.length + (U.edit ? 1 : 0), cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
    inner = `<button class="said" data-act="sayFeel">${UI('speak')}<span>${esc(feelText())}</span></button>
      <div class="emos" style="--c:${cols}">${items.map((it) => `<button class="emo c-blue${U.emo === it.id ? ' on' : ''}" data-act="emo" data-id="${it.id}"><span class="pic">${it.html}</span><span class="lbl">${esc(it.label)}</span></button>`).join('')}${U.edit ? `<button class="cell add" data-act="addEmo">${UI('plus')}<span class="lbl">${t('add_emotion')}</span></button>` : ''}</div>
      <div class="intens${cur && !cur.custom && !U.edit ? '' : ' off'}">${[[1, t('a_little')], [2, t('normal')], [3, t('very')]].map(([n2, l]) => `<button class="chip${U.emoLvl === n2 ? ' on' : ''}" data-act="elvl" data-l="${n2}"><span class="sizes">${'<i></i>'.repeat(n2)}</span>${l}</button>`).join('')}</div>`;
  } else if (U.feelSeg === 'need') {
    const items = p.needs.map(needItem).filter(Boolean), n = items.length + (U.edit ? 1 : 0), cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
    inner = `<div class="needs" style="--c:${cols}">${items.map((it) => `<button class="cell c-${it.col || 'green'}" data-act="need" data-id="${it.id}"><span class="pic">${it.html}</span><span class="lbl">${esc(it.label)}</span></button>`).join('')}${U.edit ? `<button class="cell add" data-act="addNeed">${UI('plus')}<span class="lbl">${t('add_need')}</span></button>` : ''}</div>`;
  } else {
    inner = `<div class="calm-start"><button class="breathe-btn" data-act="breathe"><span class="pic">${PICTO('respirer')}</span><span>${t('breathe_start')}</span></button><p class="muted">${t('breathe_hint')}</p></div>`;
  }
  return `<div class="seg wide" role="tablist">${segs.map(([k, l]) => `<button class="${U.feelSeg === k ? 'on' : ''}" data-act="fseg" data-seg="${k}">${l}</button>`).join('')}</div>${inner}`;
}
function feelChanged() {
  const it = emoItem(U.emo), txt = feelText();
  sayOut(txt, 'feel-say', { audio: U.emoLvl === 2 ? media('emo:' + U.emo).voice : null });
  const now = Date.now(), last = lastLog('feel');
  if (last && last.e === U.emo && now - last.t < 60000) Object.assign(last, { l: U.emoLvl, x: txt, lb: it && it.label });
  else logIt('feel', { e: U.emo, l: U.emoLvl, x: txt, lb: it && it.label });
  render();
}

/* ---------- Respirer ---------- */
function openBreathe() {
  openLayer('breathe', `<div class="breathe"><div class="b-circle"></div><p class="b-word" id="bWord">${t('in')}</p><p class="b-count" id="bCount"></p><button class="btn ghost" data-act="closeLayer">${t('stop_breathe')}</button></div>`);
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

/* ---------- Journée (par jour de la semaine, modifiable sur place) ---------- */
const weekday = () => (new Date().getDay() + 6) % 7;
function dayItems(wd) { return P().day.filter((it) => !it.days || !it.days.length || it.days.includes(wd)); }
function dayState() {
  const p = P();
  if (p.dayDone.d !== today()) p.dayDone = { d: today(), ids: [] };
  const items = dayItems(weekday()), cur = items.findIndex((it) => !p.dayDone.ids.includes(it.id));
  return { p, items, cur };
}
const actLabel = (a) => { const x = ACTIVITIES[a] || {}; return (LANG() === 'en-GB' && x.gb) || x[UIL()] || a; };
const actIc = (a) => (ACTIVITIES[a] && ACTIVITIES[a].ic) || (PICTO.has(a) ? a : 'etoile');
const actPic = (a) => picFor('act:' + a, actIc(a));
const DAYS = () => t('days_short').split(',');
function viewDay() {
  if (U.edit) return viewDayEdit();
  const { p, items, cur } = dayState();
  if (!items.length) return `<p class="empty-note">${t('day_empty')}</p>`;
  if (cur < 0) return `<div class="day-done"><span class="pic big">${PICTO('bravo')}</span><p>${t('day_all_done')}</p><button class="btn" data-act="dayReset">${t('day_restart')}</button></div>`;
  const now = items[cur], nxt = items[cur + 1];
  return `<div class="day">
    <div class="day-now">
      <button class="now-card" data-act="sayDay"><span class="tag">${t('now')}</span><span class="pic">${actPic(now.a)}</span><span class="lbl">${esc(actLabel(now.a))}</span><span class="time">${esc(now.t || '')}</span></button>
      ${nxt ? `<button class="next-card" data-act="sayDay"><span class="tag">${t('then')}</span><span class="pic">${actPic(nxt.a)}</span><span class="lbl">${esc(actLabel(nxt.a))}</span></button>` : ''}
    </div>
    <button class="btn primary big" data-act="dayDone">${UI('check')}<span>${t('finished')}</span></button>
    <ol class="strip">${items.map((it, i) => { const dn = p.dayDone.ids.includes(it.id); return `<li><button class="st-it${dn ? ' past' : ''}${i === cur ? ' cur' : ''}" data-act="dayUndo" data-id="${it.id}" aria-label="${esc(actLabel(it.a))}"><span class="pic">${actPic(it.a)}</span><span class="time">${esc(it.t || '')}</span>${dn ? `<span class="tick">${UI('check')}</span>` : ''}</button></li>`; }).join('')}</ol>
  </div>`;
}
function viewDayEdit() {
  const wd = U.editDay == null ? weekday() : U.editDay, items = dayItems(wd);
  return `<div class="day-edit">
    <p class="muted">${t('day_edit_help')}</p>
    <div class="seg wide days">${DAYS().map((d, i) => `<button class="${i === wd ? 'on' : ''}" data-act="dayView" data-d="${i}">${d}</button>`).join('')}</div>
    <div class="wlist">${items.map((it) => `<button class="drow" data-act="dayItem" data-id="${it.id}"><span class="pic sm">${actPic(it.a)}</span><b class="grow">${esc(actLabel(it.a))}</b><span class="time">${esc(it.t || '—')}</span>${it.days && it.days.length && it.days.length < 7 ? `<small class="muted">${it.days.map((d) => DAYS()[d]).join(' ')}</small>` : ''}${UI('next')}</button>`).join('') || `<p class="muted pad">${t('day_empty')}</p>`}</div>
    <div class="row"><button class="btn" data-act="dayAdd">${UI('plus')}<span>${t('add_activity')}</span></button><button class="btn ghost" data-act="dreset">${t('day_model')}</button></div></div>`;
}
function sayDay() {
  const { items, cur } = dayState();
  if (cur < 0) return;
  const nxt = items[cur + 1];
  sayOut(t('now') + ' : ' + actLabel(items[cur].a) + '.' + (nxt ? ' ' + t('then') + ' : ' + actLabel(nxt.a) + '.' : ''), 'day');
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
    const left = Math.max(0, end - Date.now()), arc = $('#tArc');
    if (!arc) return;
    arc.setAttribute('stroke-dashoffset', String(C * (1 - left / total)));
    const s = Math.ceil(left / 1000);
    $('#tLeft').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (left <= 0) { chime(); buzz([200, 100, 200]); sayOut(t('timer_end'), 'timer'); $('#tLeft').textContent = t('timer_end'); return; }
    U.timerT = setTimeout(tick, 250);
  };
  tick();
}

/* ---------- Questions : l'adulte demande, l'enfant répond en images ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = (s) => ' ' + normS(s) + ' ';
function frequentWants() {
  const pid = P().id, n = {};
  S.log.forEach((l) => { if (l.p === pid && l.k === 'say' && l.x) WORDS.forEach((w) => { if (['food', 'drink', 'thing', 'verb', 'place'].includes(w.k) && norm(l.x).includes(norm(label(w)))) n[w.id] = (n[w.id] || 0) + 1; }); });
  const top = Object.keys(n).sort((a, b) => n[b] - n[a]).filter((i) => !P().hidden[i]).slice(0, 6);
  ['eau', 'gouter', 'jouer', 'tablette', 'calin', 'dehors'].forEach((d) => { if (top.length < 6 && !top.includes(d)) top.push(d); });
  return top;
}
function parseQuestion(text) {
  const q = norm(text), fr = LANG() === 'fr';
  let ctx = 'want';
  if (fr) {
    if (/ (mal|douleur|bobo|blesse) /.test(q)) ctx = 'pain';
    else if (/ (sens|ca va|humeur|emotion) /.test(q)) ctx = 'feel';
    else if (/ (aimes|preferes|adores) /.test(q)) ctx = 'like';
    else if (/ besoin /.test(q)) ctx = 'need';
    else if (/ (as fait|avez fait|etais|es alle) /.test(q)) ctx = 'did';
  } else {
    if (/ (hurt|hurts|pain|sore|ouch) /.test(q)) ctx = 'pain';
    else if (/ (feel|feeling|how are you|mood) /.test(q)) ctx = 'feel';
    else if (/ would you like /.test(q)) ctx = 'want';
    else if (/ (like|love) /.test(q)) ctx = 'like';
    else if (/ need /.test(q)) ctx = 'need';
    else if (/ (did you|were you) /.test(q)) ctx = 'did';
  }
  const ids = [];
  WORDS.concat(P().custom).forEach((w) => {
    if (['social', 'q'].includes(w.k) || P().hidden[w.id]) return;
    const d = GRAMMAR.data(w, LANG()) || {};
    const forms = [label(w), d.w, d.m, d.av, d.inf, d.v].filter(Boolean).map((x) => normS(x)).filter((x) => x.length > 1);
    if (forms.some((f) => q.includes(' ' + f + ' ') || q.includes(' ' + f + 's ')) && !ids.includes(w.id)) ids.push(w.id);
  });
  if (ctx === 'pain' && !ids.length) return { set: 'pain' };
  if (ctx === 'feel' && !ids.length) return { set: 'feel' };
  if (ids.length) return { set: 'words', ids: ids.slice(0, 6), ctx: ids.every((i) => word(i).k === 'feel') ? 'am' : ctx === 'pain' || ctx === 'feel' ? 'want' : ctx };
  return { set: 'yesno' };
}
function askChoices() {
  const A = U.ask;
  if (A.set === 'yesno') return ['core:oui', 'core:non', 'jsp'];
  if (A.set === 'feel') return P().emos.slice(0, 9);
  if (A.set === 'want') return frequentWants();
  if (A.set === 'words') return A.ids;
  return [];
}
function askCell(id) {
  if (id.startsWith('core:')) { const c = CORE.find((x) => 'core:' + x.id === id); return `<button class="cell c-${c.col}" data-act="answer" data-id="${id}"><span class="pic">${picFor(id, c.id)}</span><span class="lbl">${esc(c[UIL()].w)}</span></button>`; }
  if (U.ask.set === 'feel') { const it = emoItem(id); return it ? `<button class="cell c-blue" data-act="answer" data-id="${id}"><span class="pic">${it.html}</span><span class="lbl">${esc(it.label)}</span></button>` : ''; }
  const w = word(id); if (!w) return '';
  return `<button class="cell c-${colOf(w)}" data-act="answer" data-id="${id}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(label(w))}</span></button>`;
}
const ASK_TILES = [['yesno', 'q_yesno', 'q_yesno'], ['choose', 'q_choice', 'q_choose'], ['want', 'st_want', 'q_want'], ['pain', 'mal', 'q_pain'], ['feel', 'content', 'q_feel']];
function savedPic(s) {
  if (!s.ids.length) return PICTO('q_yesno');
  return `<span class="mini2">${s.ids.slice(0, 2).map((i) => (word(i) ? pic(word(i)) : '')).join('')}</span>`;
}
function viewAsk() {
  const A = U.ask, name = esc(P().name), p = P();
  if (A.step === 'menu') {
    const tiles = ASK_TILES.filter(([k]) => U.edit || !p.askHidden[k]).map(([k, ic, l]) => `<button class="ask-tile${p.askHidden[k] ? ' ghost' : ''}" data-act="askGo" data-set="${k}"><span class="pic">${PICTO(ic)}</span><span>${t(l)}</span>${p.askHidden[k] ? `<span class="badge">${UI('eyeoff')}</span>` : ''}</button>`).join('') +
      p.askSaved.map((s) => `<button class="ask-tile mine" data-act="askSaved" data-id="${s.id}"><span class="pic">${savedPic(s)}</span><span>${esc(s.q || s.ids.map((i) => label(word(i))).join(' / '))}</span></button>`).join('') +
      (U.edit ? `<button class="ask-tile add" data-act="askNew">${UI('plus')}<span>${t('ask_create')}</span></button>` : '');
    return `<div class="ask">
      <h2 class="ask-title">${t('ask_title', { n: name })}</h2>
      <div class="ask-tiles">${tiles}</div>
      <form class="ask-free card" data-form="ask"><label for="askQ"><b>${t('ask_free')}</b><small class="muted">${t('ask_free_help')}</small></label>
        <div class="row nowrap">${SR ? `<button type="button" class="mic${U.listening ? ' on' : ''}" data-act="listen" aria-label="${t('listen')}">${UI('mic')}</button>` : ''}<input id="askQ" name="q" autocomplete="off" placeholder="${t('ask_ph')}"><button class="btn primary" type="submit">${t('ok')}</button></div></form>
    </div>`;
  }
  if (A.step === 'pick') {
    const ids = A.find ? findWords(A.find).filter((r) => !r.id.startsWith('st:')).map((r) => r.id) : catIds(A.pcat).filter((i) => !P().hidden[i]);
    return `<div class="ask pick">
      <div class="ask-bar"><button class="btn ghost" data-act="askBack">${UI('left')}<span>${t('back')}</span></button><b class="grow">${t(A.saving ? 'ask_create' : 'pick_title', { n: name })}</b></div>
      <input class="big-input" id="pickQ" autocomplete="off" placeholder="${t('ask_q_ph')}" value="${esc(A.qdraft || '')}" aria-label="${t('ask_q_ph')}">
      <input class="big-input" id="pickFind" type="search" autocomplete="off" placeholder="${t('search_ph')}" value="${esc(A.find || '')}" aria-label="${t('search_ph')}">
      ${A.find ? '' : `<div class="pk-cats">${CATS.filter((c) => !['start', 'saved'].includes(c.id) && (c.id !== 'mine' || P().custom.length)).map((c) => `<button class="chip${A.pcat === c.id ? ' on' : ''}" data-act="pickCat" data-id="${c.id}">${esc(c[UIL()])}</button>`).join('')}</div>`}
      <div class="pk-words">${ids.map((i) => { const w = word(i); return w ? `<button class="pk-w${A.pick.includes(i) ? ' on' : ''}" data-act="pickWord" data-id="${i}"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span></button>` : ''; }).join('')}</div>
      <div class="row pick-actions">${A.saving ? '' : `<button class="btn primary big" data-act="pickGo" ${A.pick.length >= 1 ? '' : 'disabled'}>${t('show_child', { n: name, c: A.pick.length })}</button>`}
        <button class="btn${A.saving ? ' primary big' : ''}" data-act="askSaveQ">${UI('save')}<span>${t(A.saving ? 'ask_save' : 'ask_save_later')}</span></button></div>
      <small class="muted">${t('ask_save_help')}</small></div>`;
  }
  if (A.step === 'answer') {
    const ch = askChoices();
    const body = A.set === 'pain' ? `<div class="tog-body">${BODYMAP('front', null, null)}</div>` : `<div class="tog-grid n${Math.min(ch.length, 9)}">${ch.map(askCell).join('')}</div>`;
    return `<div class="ask answer">
      <div class="ask-bar"><button class="btn ghost sm" data-act="askBack">${UI('left')}<span>${t('other_q')}</span></button></div>
      <div class="ask-q"><span class="pic">${PICTO(A.set === 'pain' ? 'mal' : A.set === 'feel' ? 'content' : A.set === 'yesno' ? 'q_yesno' : 'q_choice')}</span><p>${esc(A.q || t('q_' + (A.set === 'words' ? 'pick' : A.set)))}</p></div>
      ${body}</div>`;
  }
  const ans = A.answer || {};
  return `<div class="ask result${A.flip ? ' flip' : ''}">
    <div class="res-card"><span class="res-who">${t('answered', { n: name })}</span>${ans.html ? `<span class="pic">${ans.html}</span>` : ''}<p class="res-text">${esc(ans.text || '')}</p></div>
    <div class="row center"><button class="btn" data-act="askRepeat">${UI('speak')}<span>${t('repeat')}</span></button><button class="btn" data-act="askFlip">${UI('flip')}<span>${t('turn_screen')}</span></button><button class="btn primary" data-act="askBack">${UI('ask')}<span>${t('new_q')}</span></button></div></div>`;
}
function askAnswer(id) {
  const A = U.ask;
  let text, html;
  if (id.startsWith('core:')) { const c = CORE.find((x) => 'core:' + x.id === id); text = c[UIL()].say; html = picFor(id, c.id); }
  else if (A.set === 'feel') { const it = emoItem(id); text = it.custom ? it.say : GRAMMAR.feeling(it.w, 2, LANG(), P().g); html = it.html; }
  else {
    const w = word(id);
    html = pic(w);
    if (w.k === 'social' || w.k === 'q') text = data(w).p;
    else text = GRAMMAR.compose([{ t: 'st', id: w.k === 'feel' ? 'am' : A.ctx || 'want' }, { t: 'w', w }], LANG(), { g: P().g });
  }
  buzz(20);
  sayOut(text, 'say');
  A.answer = { text, html }; A.step = 'result'; A.flip = false;
  render();
}
function listen() {
  if (!SR) return;
  if (U.listening && U.rec) { U.rec.stop(); return; }
  const r = new SR();
  r.lang = P().lang; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = (e) => askText(e.results[0][0].transcript);
  r.onerror = (e) => { if (e.error === 'not-allowed') toast(t('mic_denied')); };
  r.onend = () => { U.listening = false; U.rec = null; const m = $('.mic'); if (m) m.classList.remove('on'); };
  U.rec = r; U.listening = true;
  try { r.start(); $('.mic').classList.add('on'); } catch (e) { U.listening = false; }
}
function askText(txt) {
  const res = parseQuestion(txt);
  Object.assign(U.ask, { q: txt, set: res.set, ids: res.ids || [], ctx: res.ctx || 'want', step: 'answer' });
  render();
}

/* ---------- Écrire ---------- */
const SEED = {
  fr: "je veux de l'eau. je veux manger. j'ai mal. j'ai besoin d'aide. je suis fatigué. je ne sais pas. merci beaucoup. s'il te plaît. je voudrais boire. je suis content. je n'aime pas ça. où est maman ? je peux sortir ? c'est bon. je t'aime. on peut parler plus tard ? j'ai besoin d'une pause. appelle le docteur. je veux rentrer à la maison. laisse-moi le temps. je ne comprends pas. tu peux répéter ?",
  en: "i want some water. i want to eat. it hurts. i need help. i'm tired. i don't know. thank you very much. please. i would like a drink. i'm happy. i don't like that. where is mom ? can i go out ? it's good. i love you. can we talk later ? i need a break. call the doctor. i want to go home. give me time. i don't understand. can you say that again ?"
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
  const after = partial ? (all[frag] ? frag : null) : words.filter(Boolean).pop() || '';
  const nx = {};
  if (after !== null) split.forEach((ws) => ws.forEach((w, i) => { if ((i && ws[i - 1] === after) || (!i && !after)) nx[w] = (nx[w] || 0) + 1; }));
  const items = comp.map((w) => ({ w, f: frag })).concat(Object.keys(nx).filter((w) => !comp.includes(w)).sort(by(nx)).map((w) => ({ w, f: '' }))).slice(0, 6);
  const sents = low.trim().length > 1 ? [...new Set(c.filter((s) => s.startsWith(low.trim()) && s !== low.trim()))].slice(0, 3) : [];
  return { items, sents };
}
function viewWrite() {
  return `<div class="write">
    <textarea id="wText" rows="3" placeholder="${t('write_ph')}" aria-label="${t('write_ph')}" autocomplete="off" autocapitalize="sentences" spellcheck="true">${esc(U.wtext || '')}</textarea>
    <div class="w-sugg" id="wSugg"></div><div class="w-sents" id="wSents"></div>
    <div class="row w-btns"><button class="btn ghost" data-act="wclear">${UI('clear')}<span>${t('erase_all')}</span></button><button class="btn ghost" data-act="wshow">${UI('eye')}<span>${t('show')}</span></button><button class="btn primary" data-act="wsay">${UI('speak')}<span>${t('speak')}</span></button></div></div>`;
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

/* ---------- Fenêtres (calques, feuilles) et retour système ---------- */
function openLayer(name, html) {
  const was = U.layer;
  U.layer = name;
  $('#layer').innerHTML = `<div class="layer-in l-${name}">${html}</div>`;
  $('#layer').hidden = false;
  document.body.classList.add('has-layer');
  if (!was) history.pushState({ layer: name }, '');
}
function openSheet(fn) {
  U.sheet = fn;
  openLayer('sheet', `<div class="sheet-card" role="dialog" aria-modal="true">${fn()}</div>`);
}
function refreshSheet() { if (U.layer === 'sheet' && U.sheet) { $('.sheet-card').innerHTML = U.sheet(); } }
function refreshAny() { if (U.layer === 'parent') renderParent(); else if (U.layer === 'sheet') { refreshSheet(); render(); } else render(); }
function closeLayer(fromPop) {
  if (!U.layer) return;
  clearTimeout(U.breT); clearTimeout(U.timerT);
  if (U.recorder && U.recorder.state === 'recording') U.recorder.stop();
  U.layer = null; U.sheet = null;
  $('#layer').innerHTML = ''; $('#layer').hidden = true;
  document.body.classList.remove('has-layer');
  if (fromPop !== true) history.back();
  render();
}
window.addEventListener('popstate', () => { if (U.layer) closeLayer(true); });

/* ---------- Modification sur place (adulte) ---------- */
const MOVE = (arr, id, d) => { const i = arr.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };
function mediaButtons(key) {
  const m = media(key);
  return `<div class="row"><label class="btn">${UI('cam')}<span>${t(m.photo ? 'photo_change' : 'photo_add')}</span><input type="file" accept="image/*" data-photo="${esc(key)}" hidden></label>
    ${m.photo ? `<button class="btn ghost" data-act="mDel" data-k="${esc(key)}" data-kind="photo">${UI('clear')}<span>${t('photo_del')}</span></button>` : ''}</div>
    <div class="row"><button class="btn${U.recFor === key ? ' rec' : ''}" data-act="mRec" data-k="${esc(key)}">${UI(U.recFor === key ? 'stopsq' : 'mic')}<span>${t(U.recFor === key ? 'rec_stop' : m.voice ? 'rec_again' : 'record')}</span></button>
    ${m.voice ? `<button class="btn ghost" data-act="mPlay" data-k="${esc(key)}">${UI('play')}<span>${t('play')}</span></button><button class="btn ghost" data-act="mDel" data-k="${esc(key)}" data-kind="voice">${UI('trash')}<span>${t('voice_del')}</span></button>` : ''}</div>`;
}
function sheetHead(html, title) {
  return `<div class="sheet-head"><span class="pic sm">${html}</span><h2 class="grow">${esc(title)}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>`;
}
function wordSheet(id) {
  return () => {
    const core = id.startsWith('core:'), c = core && CORE.find((x) => 'core:' + x.id === id), w = !core && word(id), hid = P().hidden[id];
    return sheetHead(core ? picFor(id, c.id) : pic(w), core ? c[UIL()].w : label(w)) +
      (core ? `<p class="muted">${t('core_locked')}</p>` : `<button class="btn" data-act="eHide" data-id="${esc(id)}">${UI(hid ? 'eye' : 'eyeoff')}<span>${t(hid ? 'show_word' : 'hide_word')}</span></button>`) +
      `<button class="btn" data-act="icOpen" data-k="${esc(id)}">${UI('grid')}<span>${t('change_picto')}</span></button>` +
      mediaButtons(id) + (w && w.custom ? `<button class="btn danger" data-act="eDelWord" data-id="${esc(id)}">${UI('trash')}<span>${t('delete')}</span></button>` : '');
  };
}
function listSheet(kind, id) {
  return () => {
    const isEmo = kind === 'emo', it = isEmo ? emoItem(id) : needItem(id), arr = isEmo ? P().emos : P().needs;
    if (!it) return '';
    return sheetHead(it.html, it.label) +
      `<div class="row"><button class="btn" data-act="eMove" data-kind="${kind}" data-id="${id}" data-d="-1" ${arr.indexOf(id) ? '' : 'disabled'}>${UI('prev')}<span>${t('move_before')}</span></button><button class="btn" data-act="eMove" data-kind="${kind}" data-id="${id}" data-d="1" ${arr.indexOf(id) < arr.length - 1 ? '' : 'disabled'}><span>${t('move_after')}</span>${UI('next')}</button></div>` +
      `<button class="btn" data-act="icOpen" data-k="${kind}:${id}">${UI('grid')}<span>${t('change_picto')}</span></button>` +
      mediaButtons(kind + ':' + id) +
      `<button class="btn danger" data-act="eRemove" data-kind="${kind}" data-id="${id}">${UI('eyeoff')}<span>${t('remove_from_screen')}</span></button>`;
  };
}
function bankSheet(kind) {
  return () => {
    const isEmo = kind === 'emo', p = P(), have = isEmo ? p.emos : p.needs;
    const bank = isEmo ? EMOTIONS.concat(EMO_BANK).filter((x) => !have.includes(x)).map(emoItem) : NEEDS.map((n) => n.id).filter((x) => !have.includes(x)).map(needItem);
    return `<div class="sheet-head"><h2 class="grow">${t(isEmo ? 'add_emotion' : 'add_need')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
      ${bank.length ? `<div class="act-grid">${bank.filter(Boolean).map((it) => `<button class="act" data-act="eAdd" data-kind="${kind}" data-id="${it.id}"><span class="pic">${it.html}</span><span>${esc(it.label)}</span></button>`).join('')}</div>` : ''}
      <form class="card form" data-form="customItem" data-kind="${kind}"><h3>${t(isEmo ? 'create_emotion' : 'create_need')}</h3>
        <label class="field"><span>${t('word_label')}</span><input name="w" required maxlength="30" autocomplete="off"></label>
        <label class="field"><span>${t('sentence_said')}</span><input name="say" required maxlength="80" autocomplete="off" placeholder="${t(isEmo ? 'emo_ph' : 'need_ph')}"></label>
        <label class="field"><span>${t('photo_opt')}</span><input type="file" accept="image/*" name="photo"></label>
        <button class="btn primary" type="submit">${t('save')}</button></form>`;
  };
}
function daySheet(itemId) {
  return () => {
    const it = P().day.find((x) => x.id === itemId);
    if (!it) return '';
    const days = it.days && it.days.length ? it.days : [0, 1, 2, 3, 4, 5, 6];
    return sheetHead(actPic(it.a), actLabel(it.a)) +
      `<label class="field"><span>${t('time')}</span><input type="time" value="${esc(it.t || '')}" data-dtime="${it.id}"></label>
      <div class="field"><span>${t('which_days')}</span><div class="checks">${DAYS().map((d, i) => `<button class="chip${days.includes(i) ? ' on' : ''}" data-act="dDayTog" data-id="${it.id}" data-d="${i}" aria-pressed="${days.includes(i)}">${d}</button>`).join('')}</div></div>
      <div class="row"><button class="btn" data-act="dMove" data-id="${it.id}" data-d="-1">${UI('up')}<span>${t('up')}</span></button><button class="btn" data-act="dMove" data-id="${it.id}" data-d="1">${UI('down')}<span>${t('down')}</span></button></div>
      <details class="card"><summary><b>${t('change_activity')}</b></summary><div class="act-grid">${Object.keys(ACTIVITIES).map((a) => `<button class="act${a === it.a ? ' on' : ''}" data-act="dSetAct" data-id="${it.id}" data-a="${a}"><span class="pic">${actPic(a)}</span><span>${esc(actLabel(a))}</span></button>`).join('')}</div></details>
      ${mediaButtons('act:' + it.a)}
      <button class="btn danger" data-act="dDel" data-id="${it.id}">${UI('trash')}<span>${t('delete')}</span></button>`;
  };
}
function askTileSheet(kind, id) {
  return () => {
    if (kind === 'base') {
      const tl = ASK_TILES.find((x) => x[0] === id), hid = P().askHidden[id];
      return sheetHead(PICTO(tl[1]), t(tl[2])) + `<button class="btn" data-act="askHide" data-id="${id}">${UI(hid ? 'eye' : 'eyeoff')}<span>${t(hid ? 'show_word' : 'hide_word')}</span></button>`;
    }
    const s = P().askSaved.find((x) => x.id === id);
    return sheetHead(savedPic(s), s.q || '') + `<button class="btn" data-act="askEdit" data-id="${id}">${UI('pen')}<span>${t('edit')}</span></button><button class="btn danger" data-act="askDel" data-id="${id}">${UI('trash')}<span>${t('delete')}</span></button>`;
  };
}
function dayAddSheet() {
  return `<div class="sheet-head"><h2 class="grow">${t('choose_activity')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <div class="act-grid">${Object.keys(ACTIVITIES).map((a) => `<button class="act" data-act="dadd" data-a="${a}"><span class="pic">${actPic(a)}</span><span>${esc(actLabel(a))}</span></button>`).join('')}</div>`;
}

/* ---------- Pictogrammes : suggestions par mot et liste complète ---------- */
let PIDX = null;
function pictoIndex() {
  if (PIDX) return PIDX;
  const m = {};
  const add = (ic, ...ls) => { if (!ic || !PICTO.has(ic)) return; ls.flat().filter(Boolean).forEach((l) => { const k = normS(l); if (k) (m[ic] = m[ic] || new Set()).add(k); }); };
  WORDS.forEach((w) => ['fr', 'en'].forEach((L) => { const d = w[L] || {}; add(w.ic, d.w, d.p, d.inf, d.v, d.m, d.av, (d.gb || {}).w); }));
  CORE.forEach((c) => add(c.id, c.fr.w, c.en.w));
  NEEDS.forEach((n) => add(n.ic || n.id, n.w.fr, n.w.en, n.fr, n.en));
  SYMPTOMS.forEach((s) => add(s.id, s.w.fr, s.w.en, s.fr, s.en));
  Object.keys(ACTIVITIES).forEach((a) => add(actIc(a), ACTIVITIES[a].fr, ACTIVITIES[a].en));
  Object.keys(BODY).forEach((b) => add('mal', BODY[b].fr.w, BODY[b].en.w));
  PIDX = m;
  return m;
}
const ALL_PICTOS = () => PICTO.ids().filter((i) => !/^(q_|st_|vide$|mic_s$|velo_t$|mamie_l$)|_n$/.test(i));
function suggestPictos(text) {
  const q = normS(text), idx = pictoIndex(), out = [];
  if (q.length < 2) return out;
  const toks = q.split(' ').filter((x) => x.length > 2);
  Object.keys(idx).forEach((ic) => {
    let best = 9;
    idx[ic].forEach((k) => {
      if (k === q) best = 0;
      else if (k.startsWith(q) || q.startsWith(k)) best = Math.min(best, 1);
      else if (toks.some((tk) => k.split(' ').includes(tk) || k.startsWith(tk))) best = Math.min(best, 2);
    });
    if (best < 9) out.push([best, ic]);
  });
  return out.sort((x, y) => x[0] - y[0]).map((x) => x[1]).slice(0, 10);
}
function pictoGrid(ids, act, extra, cur) {
  return ids.map((ic) => `<button type="button" class="ic-b${ic === cur ? ' on' : ''}" data-act="${act}" data-ic="${ic}"${extra || ''}>${PICTO(ic)}</button>`).join('');
}
function iconSheet(key) {
  return () => {
    const cur = (P().icons || {})[key];
    return `<div class="sheet-head"><h2 class="grow">${t('change_picto')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
      <input id="icFind" class="big-input" type="search" autocomplete="off" placeholder="${t('picto_find')}" value="${esc(U.icFind || '')}">
      <div class="ic-grid" id="icSug">${pictoGrid(suggestPictos(U.icFind || ''), 'icSet', ` data-k="${esc(key)}"`, cur)}</div>
      ${cur ? `<button class="btn ghost" data-act="icReset" data-k="${esc(key)}">${t('picto_reset')}</button>` : ''}
      <h3>${t('all_pictos')}</h3><div class="ic-grid">${pictoGrid(ALL_PICTOS(), 'icSet', ` data-k="${esc(key)}"`, cur)}</div>`;
  };
}

/* ---------- Appui long (prénom → espace parents, crayon → modifier) ---------- */
function setupHold() {
  let tm, el;
  const cancel = () => { clearTimeout(tm); if (el) el.classList.remove('holding'); el = null; };
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('#who, [data-hold]');
    if (!h || !S) return;
    e.preventDefault(); el = h; h.classList.add('holding');
    tm = setTimeout(() => { const kind = h.id === 'who' ? 'parent' : h.dataset.hold; cancel(); buzz(30); if (kind === 'edit') startEdit(); else askPin(); }, 1500);
  });
  ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, cancel));
  document.addEventListener('pointerleave', cancel, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('#who, [data-hold]')) e.preventDefault(); });
  document.addEventListener('click', (e) => { const h = e.target.closest('#who, [data-hold]'); if (h && S) toast(h.id === 'who' ? t('hold_hint') : t('edit_hint')); });
  document.addEventListener('keydown', (e) => { const h = e.target.closest && e.target.closest('#who, [data-hold]'); if (h && e.key === 'Enter' && e.shiftKey) { if (h.id === 'who') askPin(); else startEdit(); } });
}

/* ---------- Accès moteur : durée d'appui, appuis répétés ---------- */
const CHILD_ACTS = new Set(['word', 'starter', 'core', 'folder', 'emo', 'need', 'answer', 'zone', 'symptom', 'sayph', 'dayDone', 'speak', 'plvl', 'pkind', 'psince', 'elvl']);
let pd = { t: 0, el: null }, lastOk = 0;
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-act]');
  pd = { t: Date.now(), el };
  if (el && S && !U.edit && !U.layer && CHILD_ACTS.has(el.dataset.act) && P().holdMs) { el.style.setProperty('--hold-ms', P().holdMs + 'ms'); el.classList.add('pressing'); }
}, true);
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, () => { if (pd.el) pd.el.classList.remove('pressing'); }, true));
function accessOk(el, e) {
  if (!S || U.edit || !CHILD_ACTS.has(el.dataset.act)) return true;
  const p = P(), now = Date.now();
  if (p.holdMs && e.detail !== 0 && (pd.el !== el || now - pd.t < p.holdMs)) return false;
  if (p.repeatMs && now - lastOk < p.repeatMs) return false;
  lastOk = now;
  return true;
}

/* ---------- Actions (délégation des appuis) ---------- */
const ACT = {
  tab: (el) => { if (U.edit) { U.edit = false; U.editDay = null; toast(t('edit_saved')); } U.tab = el.dataset.tab; U.flash = ''; if (U.tab === 'ask' && U.ask.step === 'result') U.ask.step = 'menu'; render(); $('#main').scrollTop = 0; },
  folder: (el) => { const id = el.dataset.id; U.cat = id; U.spot = null; if (id !== 'home') U.page[id] = U.page[id] || 0; buzz(); refreshTalk(); },
  page: (el) => { U.page[U.cat] = (U.page[U.cat] || 0) + +el.dataset.d; refreshTalk(); },
  word: (el) => { if (U.edit) return openSheet(wordSheet(el.dataset.id)); const f = flyFrom(el); tapWord(el.dataset.id); flyTo(f); },
  starter: (el) => { const f = flyFrom(el); tapStarter(el.dataset.id); flyTo(f); },
  core: (el) => (U.edit ? openSheet(wordSheet('core:' + el.dataset.id)) : tapCore(el.dataset.id)),
  speak: () => { if (U.flash) return say(U.flash); speakNow(); },
  back: () => { U.flash = ''; U.done = false; U.toks.pop(); refreshTalk(); },
  clear: () => { U.flash = ''; U.done = false; U.toks = []; refreshTalk(); },
  sayph: (el) => sayOut(el.dataset.x),
  fav: (el) => { const f = P().favs, x = el.dataset.x, i = f.indexOf(x); if (i >= 0) f.splice(i, 1); else f.push(x); save(); refreshTalk(); },
  search: () => { U.find = ''; openSheet(searchSheet); setTimeout(() => { const i = $('#findIn'); if (i) i.focus(); }, 50); },
  findPick: (el) => showWhere(el.dataset.id),
  addWord: () => { U.pcat = U.cat; U.editWord = 'new'; openSheet(() => wordForm()); },
  bseg: (el) => { U.bodySeg = el.dataset.seg; render(); },
  side: (el) => { U.side = el.dataset.side; render(); },
  zone: (el) => {
    const z = el.dataset.zone, lr = el.dataset.lr || null;
    if (U.tab === 'ask') { buzz(20); const txt = GRAMMAR.pain({ z, lr, l: 2 }, LANG()); sayOut(txt, 'pain-say'); logIt('pain', { z, lr, l: 2, x: txt }); U.ask.answer = { text: txt, html: PICTO('mal') }; U.ask.step = 'result'; return render(); }
    if (U.pain.z !== z || U.pain.lr !== lr) { U.pain.k = null; U.pain.s = null; U.pain.l = P().painScale === 10 ? 4 : 2; }
    U.pain.z = z; U.pain.lr = lr; buzz(20); painChanged();
  },
  plvl: (el) => { U.pain.l = +el.dataset.l; painChanged(); },
  pkind: (el) => { U.pain.k = U.pain.k === el.dataset.k ? null : el.dataset.k; painChanged(); },
  psince: (el) => { U.pain.s = U.pain.s === el.dataset.k ? null : el.dataset.k; painChanged(); },
  sayPain: () => say(U.pain.z ? painText() : t('where_hurt')),
  symptom: (el) => { const s = SYMPTOMS.find((x) => x.id === el.dataset.id); buzz(20); sayOut(tx(s), 'symptom', { audio: media('sym:' + s.id).voice }); logIt('pain', { sym: s.id, x: tx(s) }); $$('.syms .cell').forEach((b) => b.classList.toggle('on', b === el)); },
  fseg: (el) => { U.feelSeg = el.dataset.seg; render(); },
  emo: (el) => { if (U.edit) return openSheet(listSheet('emo', el.dataset.id)); U.emo = el.dataset.id; U.emoLvl = 2; feelChanged(); },
  elvl: (el) => { U.emoLvl = +el.dataset.l; feelChanged(); },
  sayFeel: () => say(feelText()),
  need: (el) => {
    if (U.edit) return openSheet(listSheet('need', el.dataset.id));
    const it = needItem(el.dataset.id); buzz(20); sayOut(it.say, 'need', { audio: media('need:' + it.id).voice });
    $$('.needs .cell').forEach((b) => b.classList.toggle('on', b === el));
  },
  addEmo: () => openSheet(bankSheet('emo')),
  addNeed: () => openSheet(bankSheet('need')),
  breathe: () => openBreathe(),
  sayDay: () => sayDay(),
  dayDone: () => { const { p, items, cur } = dayState(); if (cur < 0) return; p.dayDone.ids.push(items[cur].id); save(); buzz(30); const nx = items[cur + 1]; sayOut(nx ? t('now') + ' : ' + actLabel(nx.a) + '.' : t('day_all_done'), 'day'); render(); },
  dayUndo: (el) => { const { p, items } = dayState(), i = items.findIndex((x) => x.id === el.dataset.id); if (i < 0 || !p.dayDone.ids.includes(el.dataset.id)) return; p.dayDone.ids = p.dayDone.ids.filter((id) => !items.slice(i).some((x) => x.id === id)); save(); render(); },
  dayReset: () => { P().dayDone = { d: today(), ids: [] }; save(); render(); },
  dayView: (el) => { U.editDay = +el.dataset.d; render(); },
  dayItem: (el) => openSheet(daySheet(el.dataset.id)),
  dayAdd: () => openSheet(dayAddSheet),
  timer: () => openTimer(),
  tstart: (el) => startTimer(+el.dataset.m),
  closeLayer: () => closeLayer(),
  editDone: () => { U.edit = false; U.editDay = null; render(); },
  askGo: (el) => { const s = el.dataset.set; if (U.edit) return openSheet(askTileSheet('base', s)); if (s === 'choose') Object.assign(U.ask, { step: 'pick', pick: [], find: '' }); else Object.assign(U.ask, { step: 'answer', set: s, q: '', ctx: s === 'feel' ? 'am' : 'want' }); render(); },
  askBack: () => { Object.assign(U.ask, { step: 'menu', saving: false, editId: null, qdraft: '' }); render(); },
  pickCat: (el) => { U.ask.pcat = el.dataset.id; render(); },
  pickWord: (el) => { const a = U.ask.pick, i = a.indexOf(el.dataset.id); if (i >= 0) a.splice(i, 1); else if (a.length < 6) a.push(el.dataset.id); else toast(t('pick_max')); render(); const f = $('#pickFind'); if (f && U.ask.find) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } },
  pickGo: () => { Object.assign(U.ask, { step: 'answer', set: 'words', ids: U.ask.pick.slice(), ctx: 'want', q: U.ask.qdraft || '' }); render(); },
  askSaveQ: () => {
    const A = U.ask, p = P(), q = (A.qdraft || '').trim();
    if (!q && !A.pick.length) return toast(t('ask_need'));
    const s = { id: A.editId || uid('q'), q, ids: A.pick.slice() };
    const i = p.askSaved.findIndex((x) => x.id === s.id);
    if (i >= 0) p.askSaved[i] = s; else p.askSaved.push(s);
    save(); Object.assign(A, { step: 'menu', saving: false, editId: null }); toast(t('ask_saved')); render();
  },
  askNew: () => { Object.assign(U.ask, { step: 'pick', pick: [], find: '', qdraft: '', saving: true, editId: null }); render(); },
  askSaved: (el) => {
    const s = P().askSaved.find((x) => x.id === el.dataset.id); if (!s) return;
    if (U.edit) return openSheet(askTileSheet('saved', s.id));
    Object.assign(U.ask, s.ids.length ? { step: 'answer', set: 'words', ids: s.ids.slice(), ctx: 'want', q: s.q } : { step: 'answer', set: 'yesno', q: s.q });
    render();
  },
  askHide: (el) => { const h = P().askHidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); closeLayer(); },
  askDel: (el) => { P().askSaved = P().askSaved.filter((x) => x.id !== el.dataset.id); save(); closeLayer(); },
  askEdit: (el) => { const s = P().askSaved.find((x) => x.id === el.dataset.id); closeLayer(); Object.assign(U.ask, { step: 'pick', pick: s.ids.slice(), qdraft: s.q, saving: true, editId: s.id, find: '' }); render(); },
  icOpen: (el) => { U.icFind = ''; U.icKey = el.dataset.k; const back = U.sheet; U.icBack = back; U.sheet = iconSheet(el.dataset.k); refreshSheet(); },
  icSet: (el) => { P().icons[el.dataset.k] = el.dataset.ic; save(); if (U.icBack) { U.sheet = U.icBack; U.icBack = null; refreshSheet(); } render(); toast(t('picto_set')); },
  icReset: (el) => { delete P().icons[el.dataset.k]; save(); if (U.icBack) { U.sheet = U.icBack; U.icBack = null; refreshSheet(); } render(); },
  answer: (el) => askAnswer(el.dataset.id),
  askRepeat: () => U.ask.answer && say(U.ask.answer.text),
  askFlip: () => { U.ask.flip = !U.ask.flip; render(); },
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
  if (!f) return;
  e.preventDefault();
  if (!accessOk(el, e)) return;
  f(el, e);
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g.zone')) { e.preventDefault(); ACT.zone(e.target); }
  if (e.key === 'Escape' && U.layer) closeLayer();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'findIn') { U.find = e.target.value; $('#findRes').innerHTML = findResults(U.find); }
  if (e.target.id === 'pickQ') U.ask.qdraft = e.target.value;
  if (e.target.id === 'icFind') { U.icFind = e.target.value; $('#icSug').innerHTML = pictoGrid(suggestPictos(U.icFind), 'icSet', ` data-k="${esc(U.icKey || '')}"`); }
  if (e.target.id === 'pickFind') { U.ask.find = e.target.value; const pos = e.target.selectionStart; render(); const f = $('#pickFind'); if (f) { f.focus(); f.setSelectionRange(pos, pos); } }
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
