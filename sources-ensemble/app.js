/* ---------- Ensemble : application ---------- */
const APP_VERSION = '4.34.0';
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
  ask: { step: 'home', set: 'yesno', ids: [], ctx: 'want', q: '', pcat: 'food', find: '', flip: false, answer: null, manual: false },
  edit: false, unlockUntil: 0, editDay: null,
  layer: null, psec: 'kids', pcat: 'food', editProfile: null, editWord: null, onb: { step: 0 }
};
const LEVEL = { 1: { grid: 4, auto: true }, 2: { grid: 9, auto: false }, 3: { grid: 16, auto: false }, 4: { grid: 16, auto: false }, 5: { grid: 25, auto: false } };
const LEVELS = [1, 2, 3, 4, 5];
const TABS = ['talk', 'learn', 'body', 'feel', 'day', 'ask', 'write'];
/* Aide pour faire la phrase : complète (niveaux 1 à 3), un peu (niveau 4), mot à mot (niveau 5 : l'enfant choisit
   chaque mot, même « le », « ça », « me »). Pour un adulte, l'aide reste complète sauf si l'aidant la change. */
const HELPS = ['full', 'some', 'none'];
const helpFor = (lvl, who) => (who === 'adult' || lvl <= 3 ? 'full' : lvl === 4 ? 'some' : 'none');
const TAB_IC = { talk: 'talk', learn: 'learn', body: 'body', feel: 'feel', day: 'day', ask: 'ask', write: 'write' };
/* Onglets conseillés selon le niveau : l'adulte peut ensuite en ajouter ou en retirer, jusqu'à les afficher tous.
   Niveau 1 : l'essentiel (5). Niveaux 2 à 4 : + Questions (l'adulte propose des choix). Niveau 5 et adultes dès le niveau 3 : + Écrire. */
function tabsFor(lvl, who) {
  const t = ['talk', 'learn', 'body', 'feel', 'day'];
  if (lvl >= 2 || who === 'adult') t.push('ask');
  if (lvl >= 5 || (who === 'adult' && lvl >= 3)) t.push('write');
  return t;
}
const COLORS = ['#3D7FE0', '#E5484D', '#2F8A4E', '#9A6AD6', '#E07B1A', '#D9437A'];
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/* Mots de la petite enfance, cachés au départ pour un adulte (on peut les réafficher dans Mots) */
const CHILD_ONLY = ['doudou', 'bulles', 'cachecache', 'petitevoiture', 'cubes', 'maitresse'];
function newProfile(o) {
  const lvl = (o && o.lvl) || 2, adult = !!o && o.who === 'adult';
  const forAdult = adult ? { speakWords: false, painScale: 10, hidden: Object.fromEntries(CHILD_ONLY.map((id) => [id, 1])) } : {};
  return fillProfile(Object.assign({ id: uid('p'), name: '', g: 'f', who: 'child', lang: 'fr', lvl, lvV: 2, ltab: 2, grid: LEVEL[lvl].grid, auto: LEVEL[lvl].auto, tabs: tabsFor(lvl, adult ? 'adult' : 'child'), help: helpFor(lvl, adult ? 'adult' : 'child') }, forAdult, o || {}));
}
/* Données lues (mémoire, sauvegarde, compte) : une valeur abîmée est remplacée ou retirée, jamais une page blanche.
   Un identifiant ne contient que des lettres, chiffres, « _ », « : », « . » et « - » : il est écrit tel quel dans la page. */
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const ID_OK = (x) => typeof x === 'string' && /^[\w:.-]{1,120}$/.test(x);
const sameKind = (v, d) => (Array.isArray(d) ? Array.isArray(v) : isObj(d) ? isObj(v) : typeof d === 'number' ? Number.isFinite(v) : typeof d === 'string' ? typeof v === 'string' : v !== undefined);
function cleanProfile(p) {
  const items = (k, ok) => { p[k] = p[k].filter((x) => isObj(x) && ID_OK(x.id) && (!ok || ok(x))); };
  if (!ID_OK(p.id)) p.id = uid('p');
  p.name = typeof p.name === 'string' ? p.name.slice(0, 60) : '';
  if (!TTS_LANG[p.lang]) p.lang = /^en/.test(p.lang) ? 'en-US' : 'fr';
  if (p.g !== 'm') p.g = 'f';
  if (p.who !== 'adult') p.who = 'child';
  if (!/^#[0-9a-f]{3,8}$/i.test(p.color)) p.color = COLORS[0];
  p.tabs = p.tabs.filter((x) => typeof x === 'string');
  p.favs = p.favs.filter((x) => typeof x === 'string');
  ['emos', 'needs', 'core'].forEach((k) => { p[k] = p[k].filter(ID_OK); });
  items('folders', (f) => typeof f.name === 'string');
  items('custom', (w) => isObj(w.fr) || isObj(w.en));
  p.custom.forEach((w) => { if (!ID_OK(w.cat)) w.cat = 'things'; if (!ID_OK(w.k)) w.k = 'thing'; });
  ['emoCustom', 'needCustom', 'coreCustom'].forEach((k) => items(k, (x) => typeof x.w === 'string' && typeof x.say === 'string'));
  items('askSaved', (x) => typeof x.q === 'string');
  p.askSaved.forEach((x) => { x.ids = Array.isArray(x.ids) ? x.ids.filter(ID_OK) : []; });
  p.day = p.day.filter((x) => isObj(x) && ID_OK(x.a));
  p.day.forEach((x) => { if (!ID_OK(x.id)) x.id = uid('d'); if (typeof x.t !== 'string') x.t = ''; if (x.days !== undefined && !Array.isArray(x.days)) delete x.days; });
  Object.keys(p.order).forEach((k) => { if (Array.isArray(p.order[k])) p.order[k] = p.order[k].filter(ID_OK); else delete p.order[k]; });
  if (!Array.isArray(p.homeOrder)) p.homeOrder = null;
  ['min', 'sec'].forEach((k) => { if (!Number.isFinite(p.timer[k])) delete p.timer[k]; });
  ['view', 'sound', 'next'].forEach((k) => { if (p.timer[k] !== '' && !ID_OK(p.timer[k])) delete p.timer[k]; });
  if (typeof p.timer.msg !== 'string') delete p.timer.msg;
  if (!Array.isArray(p.dayDone.ids)) p.dayDone = { d: '', ids: [] };
  Object.keys(p.media).forEach((k) => { const m = p.media[k]; if (!isObj(m)) { delete p.media[k]; return; } ['photo', 'voice'].forEach((x) => { if (m[x] !== undefined && !MKEY_OK(m[x])) delete m[x]; }); if (!m.photo && !m.voice) delete p.media[k]; });
  ['icons', 'catName', 'coreSay', 'pron', 'catOverride'].forEach((n) => Object.keys(p[n]).forEach((k) => { if (typeof p[n][k] !== 'string') delete p[n][k]; }));
}
/* Complète un profil (nouveau ou venant d'une ancienne version) */
function fillProfile(p) {
  const d = {
    speakWords: true, tabs: ['talk', 'body', 'feel', 'day', 'ask'], voice: '', rate: 1, pitch: 1, hidden: {}, custom: [], media: {}, favs: [], color: COLORS[0],
    day: DEFAULT_DAY.map(([a, t]) => ({ id: uid('d'), a, t })), dayDone: { d: '', ids: [] },
    emos: EMOTIONS.slice(), emoCustom: [], needs: NEEDS_DEFAULT.slice(), needCustom: [],
    holdMs: 0, repeatMs: 0, autoHome: true, painScale: 3, search: true, listen: true, colorMode: 'full', icons: {}, askSaved: [], askHidden: {},
    pron: {}, corePos: 'auto', haptics: true, motion: 'auto', barSize: 'auto', lblSize: 'normal', amb: 'douce', picSize: 'normal', sentMode: 'both', suggest: true, usage: {}, folders: [], catHidden: {}, catName: {}, homeOrder: null, catOverride: {}, order: {}, core: CORE.map((c) => c.id), coreCustom: [], coreSay: {}, timer: {}
  };
  Object.keys(d).forEach((k) => { if (!sameKind(p[k], d[k])) p[k] = d[k]; });
  cleanProfile(p);
  if (p.vous === undefined) p.vous = p.who === 'adult';
  p.tabs = p.tabs.map((x) => (x === 'together' ? 'ask' : x));
  /* v4 : 5 étapes de langage et onglet Apprendre */
  if (p.lvV !== 2) { p.lvl = LVL_FROM_V1[p.lvl] || 3; p.lvV = 2; if (!p.tabs.includes('learn')) p.tabs.splice(Math.min(1, p.tabs.length), 0, 'learn'); }
  if (!LEVELS.includes(p.lvl)) p.lvl = 3;
  if (![4, 9, 16, 25].includes(p.grid)) p.grid = LEVEL[p.lvl].grid;
  if (!p.ltab) { p.ltab = 1; if (!p.tabs.includes('learn')) p.tabs.splice(Math.min(1, p.tabs.length), 0, 'learn'); p.tabs = p.tabs.slice(0, 6); }
  if (p.ltab < 2) { p.ltab = 2; if (p.tabs.length > 5) p.tabs = p.tabs.includes('ask') && p.tabs.indexOf('ask') > 0 ? p.tabs.filter((x) => x !== 'ask').slice(0, 5) : p.tabs.slice(0, 5); }
  if (!HELPS.includes(p.help)) p.help = helpFor(p.lvl, p.who);
  if (typeof learnFill === 'function') {
    const L = learnFill(p);
    ['items', 'skills'].forEach((n) => Object.keys(L[n]).forEach((k) => { if (!isObj(L[n][k])) delete L[n][k]; }));
    /* compteurs : toujours des nombres (sinon un exercice ou « Progrès » s'arrête en erreur) */
    const nums = (x, l) => l.forEach((k) => { if (!Number.isFinite(x[k])) x[k] = 0; }), box = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v) || lo));
    Object.values(L.items).forEach((x) => { nums(x, ['b', 'n', 'ok', 'e', 'due', 't']); x.b = box(x.b, 0, 5); });
    Object.values(L.skills).forEach((x) => { nums(x, ['last', 'run']); x.d = box(x.d, 1, 5); ['h', 'rec'].forEach((k) => { x[k] = Array.isArray(x[k]) ? x[k].map((v) => (v ? 1 : 0)) : []; }); });
    L.sessions = L.sessions.filter((x) => isObj(x) && Number.isFinite(x.t));
    L.sessions.forEach((x) => { if (!isObj(x.sk)) x.sk = {}; if (!Array.isArray(x.words)) x.words = []; nums(x, ['n', 'ok', 'hint', 'model', 'dur']); });
    const o = L.set; o.focus = o.focus.filter(ID_OK);
    if (![0, 1, 2, 3, 4, 5].includes(o.lvl)) o.lvl = 0;
    if (![4, 6, 8, 12].includes(o.len)) o.len = 6;
    if (!['auto', 'always', 'never'].includes(o.text)) o.text = 'auto';
    o.sound = o.sound !== false;
  }
  if (p.cmV !== 2) { p.colorMode = 'full'; p.cmV = 2; }
  if (!p.fv) {
    p.fv = 1;
    const mine = p.custom.filter((c) => c.cat === 'mine');
    if (mine.length) { const f = { id: uid('f_'), name: p.lang === 'fr' ? 'Mes mots' : 'My words', ic: 'mesmots', col: 'neutral' }; p.folders.push(f); mine.forEach((c) => { c.cat = f.id; }); }
  }
  /* Mots ajoutés par version (since = 427, 428…). Dans un dossier où l'adulte avait déjà mis ses mots, l'ordre d'avant est figé :
     les nouveaux mots viennent après les siens, aucun mot connu de l'enfant ne change de place. */
  const WV = WORDS.reduce((m, w) => Math.max(m, w.since || 0), 0), wv0 = p.wv || 0;
  if (wv0 < WV) {
    p.wv = WV;
    const isNew = (id) => { const w = WORDS.find((x) => x.id === id); return !!(w && w.since > wv0); };
    new Set(WORDS.filter((w) => w.since > wv0).map((w) => w.cat)).forEach((cat) => {
      if ((p.order || {})[cat] || !p.custom.some((c) => c.cat === cat)) return;
      const ord = FOLDER_ORDER[cat];
      const ids = WORDS.map((w) => w.id).filter((id) => !isNew(id));
      if (ord) ids.sort((x, y) => ord.indexOf(x) - ord.indexOf(y));
      p.order[cat] = ids.concat(p.custom.filter((c) => c.cat === cat).map((c) => c.id));
    });
  }
  p.tabs = p.tabs.filter((x) => TABS.includes(x));
  if (!p.tabs.length) p.tabs = ['talk'];
  return p;
}
/* Une lecture entière : null si le texte est illisible ou ne contient aucune personne */
function cleanState(s) {
  if (!isObj(s) || !Array.isArray(s.profiles)) return null;
  s.profiles = s.profiles.filter(isObj);
  if (!s.profiles.length) return null;
  s.profiles.forEach(fillProfile);
  s.log = (Array.isArray(s.log) ? s.log : []).filter((l) => isObj(l) && Number.isFinite(l.t) && typeof l.k === 'string');
  if (typeof s.pin !== 'string' || !s.pin) s.pin = null;
  if (!s.profiles.some((p) => p.id === s.cur)) s.cur = s.profiles[0].id;
  if (!['auto', 'light', 'dark'].includes(s.theme)) s.theme = 'auto';
  if (!Number.isFinite(s.lastBackup)) delete s.lastBackup;
  return s;
}
function readState(raw) { try { return cleanState(JSON.parse(raw)); } catch (e) { return null; } }

/* ---------- Copies de sécurité, sur l'appareil seulement ----------
   -jour : la dernière version qui s'ouvrait bien, refaite une fois par jour ; reprise si les données deviennent illisibles.
   -avant-import : les données d'avant une restauration, pour pouvoir revenir en arrière (7 jours).
   -secours-… : des données illisibles, mises de côté au lieu d'être écrasées (une seule, 30 jours). */
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* rien */ } },
  keys: () => { try { return Object.keys(localStorage); } catch (e) { return []; } }
};
/* ---------- Journal des erreurs : gardé sur l'appareil, jamais envoyé ----------
   Espace parents › À propos : l'adulte peut le lire, le copier ou le partager s'il demande de l'aide, et l'effacer.
   Seulement la date, la version, l'erreur et l'endroit du code ; ni prénom, ni phrase, ni photo. */
const ERR_KEY = 'jpat-errors';
const errList = () => { try { const l = JSON.parse(ls.get(ERR_KEY) || '[]'); return Array.isArray(l) ? l.filter((x) => isObj(x) && typeof x.m === 'string') : []; } catch (e) { return []; } };
function logErr(e, where) {
  try {
    const m = String((e && e.message) || e || '?').slice(0, 200), at = String((e && e.stack) || '').split('\n').slice(0, 4).map((x) => (x.match(/(?:at )?([\w$.<>]*)[^\n]*?:(\d+):(\d+)\)?\s*$/) || []).slice(1).join(':')).filter(Boolean).join(' < ').slice(0, 200);
    if (/ResizeObserver loop/.test(m)) return;
    const l = errList(), last = l.find((x) => x.m === m && x.at === at && x.v === APP_VERSION);
    if (last) { last.n = (last.n || 1) + 1; last.t = Date.now(); } else l.push({ t: Date.now(), v: APP_VERSION, m, at, w: where || '', n: 1 });
    ls.set(ERR_KEY, JSON.stringify(l.slice(-20)));
  } catch (x) { /* le journal ne doit jamais gêner l'appli */ }
}
window.addEventListener('error', (e) => { if (e.error || e.message) logErr(e.error || e.message); });
window.addEventListener('unhandledrejection', (e) => logErr(e.reason, 'promesse'));
const CP_DAY = STORE + '-jour', CP_UNDO = STORE + '-avant-import', CP_SEC = STORE + '-secours-', DAY_MS = 864e5;
const secKeys = () => ls.keys().filter((k) => k.startsWith(CP_SEC));
const copyWrap = (json) => '{"at":' + Date.now() + ',"state":' + json + '}';
const copyAt = (raw) => { const m = /^\{"at":(\d+),"state":/.exec(raw || ''); return m ? +m[1] : 0; };
function copyRead(k) { try { return cleanState(JSON.parse(ls.get(k)).state); } catch (e) { return null; } }
function dayCopy(force) {
  if (!S) return;
  const at = copyAt(ls.get(CP_DAY));
  if (force || !at || new Date(at).toDateString() !== new Date().toDateString()) ls.set(CP_DAY, copyWrap(JSON.stringify(S)));
}
/* Données illisibles : gardées telles quelles (la plus récente seulement) */
function keepRaw(raw) {
  const ks = secKeys();
  if (!raw || ks.some((k) => ls.get(k) === raw)) return;
  ks.forEach(ls.del); ls.set(CP_SEC + Date.now(), raw);
}
/* Suppression demandée par l'adulte (personne, historique) : aucune ancienne copie ne doit garder ces données */
function dropCopies() { ls.del(CP_DAY); ls.del(CP_UNDO); secKeys().forEach(ls.del); }
function forgetCopies() { writeState(); dropCopies(); dayCopy(true); sweepMedia(); }
function oldCopies() {
  const u = ls.get(CP_UNDO);
  /* copie faite par une version d'avant 4.30 (sans date) : on lui en donne une, elle partira dans 7 jours */
  if (u && !copyAt(u)) { ls.del(CP_UNDO); if (readState(u)) ls.set(CP_UNDO, copyWrap(u)); }
  else if (u && Date.now() - copyAt(u) > 7 * DAY_MS) ls.del(CP_UNDO);
  secKeys().forEach((k) => { if (Date.now() - (+k.slice(CP_SEC.length) || 0) > 30 * DAY_MS) ls.del(k); });
}
/* Appli installée (Android / iPhone) : une 2e copie des données dans le stockage natif de l'appli,
   que le système ne vide pas pour faire de la place. Si la copie du navigateur intégré disparaît, on repart de celle-ci. */
const prefsPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
function mirror(json) { const pf = prefsPlugin(); if (pf) Promise.resolve().then(() => pf.set({ key: STORE, value: json })).catch(() => {}); }
/* Mémoire pleine : on lâche les copies de sécurité avant de renoncer à enregistrer */
function writeState() {
  const json = JSON.stringify(S);
  const ok = ls.set(STORE, json) || [CP_DAY, CP_UNDO].concat(secKeys()).some((k) => ls.get(k) !== null && (ls.del(k), ls.set(STORE, json)));
  if (ok) lastJSON = json;
  mirror(json); return ok;
}
let saveT, lastJSON = null;
/* Appli ouverte dans deux onglets : ce que l'un enregistre est repris par l'autre, au lieu d'être écrasé à son prochain
   enregistrement. Chaque onglet garde la personne et la phrase en cours affichées. */
function syncTabs() {
  const raw = ls.get(STORE);
  if (!S || !raw || raw === lastJSON) return;
  const st = readState(raw);
  if (!st) return;
  const cur = S.cur;
  clearTimeout(saveT); saveT = 0; lastJSON = raw; S = st;
  if (S.profiles.some((p) => p.id === cur)) S.cur = cur;
  U.fit = null;
  loadMedia().then(() => { if (U.layer) { if (U.layer === 'parent' && !U.editProfile && !U.editWord) renderParent(); } else if (U.tab !== 'write' && !U.L) render(); });
}
window.addEventListener('storage', (e) => { if (e.key === STORE) syncTabs(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) syncTabs(); });
function save() { clearTimeout(saveT); saveT = setTimeout(() => { saveT = 0; if (!writeState()) toast(t('err_save'), true); if (typeof cloudDirty === 'function') cloudDirty(); }, 120); }
/* Fermeture de l'appli ou passage en arrière-plan : on enregistre tout de suite (sans attendre) */
function saveNow() { if (!saveT || !S) return; clearTimeout(saveT); saveT = 0; writeState(); if (typeof cloudDirty === 'function') cloudDirty(); }
addEventListener('pagehide', saveNow);
/* (retour dans l'appli laissée ouverte plusieurs jours : la copie du jour est refaite) */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); else dayCopy(); });
const P = () => S.profiles.find((p) => p.id === S.cur) || S.profiles[0];
const LANG = () => (S ? P().lang : U.onb.lang || 'fr');
const UIL = () => (LANG() === 'fr' ? 'fr' : 'en');
/* Profil adulte : on vouvoie en français (réglable dans la fiche) et on parle de « la personne », jamais de « l'enfant » */
const ADULT_RE = {
  fr: [[/\b([Ll])[’']enfant\b/g, (m, l) => (l === 'L' ? 'La' : 'la') + ' personne'], [/\b([Uu])n enfant\b/g, (m, u) => (u === 'U' ? 'Une' : 'une') + ' personne'],
    [/code parent\b/g, 'code d’accès'], [/([Ee])space parents\b/g, '$1space aidant'], [/\bLes parents\b/g, 'Les aidants']],
  en: [[/\b([Tt])he child\b/g, '$1he person'], [/\b([Aa]) child\b/g, '$1 person'],
    [/parent code\b/g, 'access code'], [/\b([Pp])arent area\b/g, (m, c) => (c === 'P' ? 'C' : 'c') + 'aregiver area'], [/\bParents can\b/g, 'Caregivers can']]
};
/* Typographie française : espace insécable avant ? ! : ; » et après «, pour qu'un signe ne passe jamais seul à la ligne */
const nb = (s) => (UIL() === 'fr' && typeof s === 'string' ? s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s);
function t(k, v) {
  const L = UIL(), p = S && S.profiles && P(), adult = !!p && p.who === 'adult';
  if (v && v.n === 1 && I18N[L] && I18N[L][k + '_1']) k += '_1'; /* singulier : « 1 exercice fait » */
  let s = (L === 'fr' && p && p.vous && I18N.frv[k]) || (adult && I18N.adult[L][k]) || (I18N[L] && I18N[L][k]) || I18N.fr[k] || k;
  if (adult) ADULT_RE[L].forEach(([re, r]) => { s = s.replace(re, r); });
  if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); });
  return nb(s);
}
/* Texte d'une liste {fr, en, gb, ff} selon la langue et le genre */
function tx(o) {
  if (!o) return '';
  if (LANG() === 'en-GB' && o.gb) return o.gb;
  if (LANG() === 'fr' && P().g === 'f' && o.ff) return nb(o.ff);
  return nb(o[UIL()] || o.fr);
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
function label(w) { return nb(labelRaw(w)); }
function labelRaw(w) {
  /* Mot ajouté : son texte (une description enregistrée avant 4.21 n'avait que « m ») */
  if (w.custom) { const d = w[LANG() === 'fr' ? 'fr' : 'en'] || w.fr || w.en || {}; return d.w || d.m || d.p || d.inf || d.v || ''; }
  if (w.k === 'feel' && LANG() === 'fr' && w.cat !== 'colors' && !w.fr.before && !w.fr.after) return GRAMMAR.agree(w, P().g);
  return GRAMMAR.labelOf(w, LANG());
}
const KCOL = { person: 'yellow', pron: 'yellow', verb: 'green', feel: 'blue', adv: 'blue', social: 'pink', q: 'purple', conj: 'neutral', time: 'neutral', small: 'neutral' };
const colOf = (w) => w.col || KCOL[w.k] || 'orange';
const FOLDER_COL = { start: 'green', who: 'yellow', food: 'orange', do: 'green', play: 'green', animals: 'orange', mine: 'neutral', things: 'orange', people: 'yellow', places: 'orange', feel: 'blue', colors: 'blue', link: 'neutral', talk: 'pink', saved: 'neutral', small: 'neutral' };
/* Dossier où se trouve un mot (l'adulte peut le déplacer) */
const effCat = (w) => (w.custom ? w.cat : (P().catOverride || {})[w.id] || w.cat);
/* Un dossier : intégré (CATS) ou créé par l'adulte */
function folder(id) {
  const p = P(), f = p.folders.find((x) => x.id === id);
  if (f) return { id, name: nb(f.name), ic: f.ic || 'etoile', col: FCOLS.includes(f.col) ? f.col : 'neutral', custom: 1, lvl: 1 };
  const c = CATS.find((x) => x.id === id);
  if (!c || id === 'mine') return null;
  return { id, name: nb((p.catName || {})[id] || c[UIL()]), ic: c.ic, col: FOLDER_COL[id] || 'neutral', lvl: c.lvl };
}
function homeOrderIds() {
  const p = P(), all = CATS.filter((c) => c.id !== 'mine').map((c) => c.id).concat(p.folders.map((f) => f.id));
  const ord = (p.homeOrder || []).filter((id) => all.includes(id));
  all.forEach((id) => { if (!ord.includes(id)) { const si = ord.indexOf('saved'); if (id.startsWith('f_') && si >= 0) ord.splice(si, 0, id); else ord.push(id); } });
  return ord;
}
const homeCats = () => homeOrderIds().map(folder).filter((f) => f && (U.edit || !P().catHidden[f.id]) && f.lvl <= P().lvl && (f.id !== 'small' || smallOn()));
/* Petits mots : seulement quand l'aide n'est pas complète, et dans la langue du profil */
const smallOn = () => P().help === 'some' || P().help === 'none';
const wordOk = (w) => !w.only || w.only === (LANG() === 'fr' ? 'fr' : 'en');
/* Dossiers où l'on peut ranger des mots */
const wordFolders = () => homeOrderIds().filter((id) => id !== 'start' && id !== 'saved').map(folder).filter(Boolean);
/* Mots d'un dossier, dans l'ordre fixe, selon le niveau (all : tout, pour l'adulte) */
function catIds(cat, all) {
  const p = P(), lvl = all ? 9 : p.lvl;
  if (cat === 'start') return STARTERS.filter((s) => s.lvl <= lvl).map((s) => 'st:' + s.id);
  if (cat === 'mine') return p.custom.map((c) => c.id);
  const ov = p.catOverride || {};
  let ids = WORDS.filter((w) => effCat(w) === cat && wordOk(w) && ((w.lvl || 2) <= lvl || ov[w.id])).map((w) => w.id);
  const ord = FOLDER_ORDER[cat];
  if (ord) ids.sort((x, y) => ord.indexOf(x) - ord.indexOf(y));
  ids = ids.concat(p.custom.filter((c) => c.cat === cat).map((c) => c.id));
  const o = (p.order || {})[cat];
  if (o) ids.sort((x, y) => { const i = o.indexOf(x), j = o.indexOf(y); return (i < 0 ? 1e4 : i) - (j < 0 ? 1e4 : j); });
  return ids;
}
const wordsAtLevel = (l) => WORDS.filter((w) => w.cat !== 'emo' && w.cat !== 'small' && (w.lvl || 2) <= l).length + STARTERS.filter((s) => s.lvl <= l).length;
function media(id) { return (P().media || {})[id] || {}; }
const URLS = {};
function picFor(id, ic) {
  const m = media(id), o = (P().icons || {})[id];
  if (o) ic = o;
  if (m.photo && URLS[m.photo]) return `<img src="${URLS[m.photo]}" alt="">`;
  return PICTO(ic || 'etoile');
}
/* Petits mots (le, ça, à…) : le mot lui-même tient lieu d'image, sauf photo ou image choisie par l'adulte */
const pic = (w, ic) => (w && w.ic === 'txt' && !ic && !(P().icons || {})[w.id] && !media(w.id).photo ? PICTO.txt(labelRaw(w)) : picFor(w ? w.id : '', ic || (w && w.ic)));
const longW = (s, n = 8) => String(s).length > 13 || String(s).split(/\s+/).some((x) => x.length > n);

/* ---------- Médias (photos, voix) ----------
   Rangés dans IndexedDB. Appli installée : une 2e copie dans les fichiers de l'appli, que le système ne vide pas
   pour faire de la place ; si la 1re disparaît, la photo ou la voix est reprise d'ici. */
const MKEY_OK = (k) => typeof k === 'string' && /^[\w:-]{1,160}$/.test(k);
const toDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
/* Certains navigateurs (Chrome 153) perdent la fin du type (« ;codecs=opus ») : on la remet */
const fromDataURL = async (d) => { const b = await (await fetch(d)).blob(), m = /^data:([^,]*?)(?:;base64)?,/.exec(d); return m && m[1] && m[1] !== b.type ? b.slice(0, b.size, m[1]) : b; };
const MFILES = (() => {
  const fs = () => isNative() && window.Capacitor.Plugins.Filesystem, at = (k) => ({ path: 'media/' + k.replace(/:/g, '.'), directory: 'LIBRARY' });
  return {
    on: () => !!fs(),
    put: async (k, b) => { if (fs()) await fs().writeFile(Object.assign(at(k), { data: await toDataURL(b), encoding: 'utf8', recursive: true })); },
    get: async (k) => { if (!fs()) return null; const r = await fs().readFile(Object.assign(at(k), { encoding: 'utf8' })); return r && MDATA_OK(r.data) ? fromDataURL(r.data) : null; },
    del: async (k) => { if (fs()) await fs().deleteFile(at(k)); },
    keys: async () => { if (!fs()) return []; const r = await fs().readdir({ path: 'media', directory: 'LIBRARY' }); return (r.files || []).map((x) => String(x.name || x).replace(/\./g, ':')); }
  };
})();
const MDATA_OK = (d) => typeof d === 'string' && /^data:(image|audio)\/[\w.+-]+(;[\w.+-]+=[\w.+-]+)*;base64,/.test(d);
const IDB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ensemble-media', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); };
  }));
  const tx2 = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const x = db.transaction('m', mode), q = fn(x.objectStore('m'));
    x.oncomplete = () => res(q && q.result); x.onerror = () => rej(x.error); x.onabort = () => rej(x.error);
  }));
  const none = () => undefined;
  return {
    get: async (k) => {
      const b = await tx2('readonly', (s) => s.get(k)).catch(none);
      if (b) return b;
      const f = await MFILES.get(k).catch(none);
      if (f) tx2('readwrite', (s) => s.put(f, k)).catch(none);
      return f || undefined;
    },
    /* une des deux copies suffit pour dire « enregistré » */
    put: async (k, v) => {
      let err = null;
      await tx2('readwrite', (s) => s.put(v, k)).catch((e) => { err = e || new Error('idb'); });
      if (!MFILES.on()) { if (err) throw err; return; }
      await MFILES.put(k, v).catch((e) => { if (err) throw e; });
    },
    del: async (k) => { await tx2('readwrite', (s) => s.delete(k)).catch(none); await MFILES.del(k).catch(none); },
    keys: async () => [...new Set((await tx2('readonly', (s) => s.getAllKeys()).catch(() => [])).concat(await MFILES.keys().catch(() => [])))],
    /* photos et voix d'une version d'avant 4.30 : la 2e copie est faite une fois */
    copyAll: async (keys) => {
      if (!MFILES.on()) return;
      const have = new Set(await MFILES.keys().catch(() => []));
      for (const k of keys) if (!have.has(k)) { const b = await tx2('readonly', (s) => s.get(k)).catch(none); if (b) await MFILES.put(k, b).catch(none); }
    }
  };
})();
const mKeys = (p) => Object.values(p.media || {}).flatMap((m) => [m && m.photo, m && m.voice]).filter(Boolean);
const mAll = (s) => (s ? s.profiles.flatMap(mKeys) : []);
async function loadMedia() {
  for (const k of mAll(S)) {
    if (URLS[k]) continue;
    try { const b = await IDB.get(k); if (b) URLS[k] = URL.createObjectURL(b); } catch (e) { /* média absent */ }
  }
}
/* Suppression réelle des photos et des voix qui ne servent plus à personne (ni aux données d'avant une restauration) */
let mBusy = 0;
async function dropMedia(keys, sweep) {
  const used = new Set(mAll(S).concat(mAll(copyRead(CP_UNDO))));
  for (const k of keys) if (k && !used.has(k)) { if (sweep && mBusy) return; if (URLS[k]) { URL.revokeObjectURL(URLS[k]); delete URLS[k]; } await IDB.del(k); }
}
/* Photos, voix et images choisies d'éléments supprimés (mot, dossier, émotion, besoin, mot essentiel) */
function purgeItems(p, ids) {
  const files = [];
  ids.forEach((k) => { const m = (p.media || {})[k]; if (m) { files.push(m.photo, m.voice); delete p.media[k]; } if (p.icons) delete p.icons[k]; });
  dropMedia(files);
}
/* Ménage au démarrage : ce qui restait d'éléments supprimés avec une version d'avant 4.30, ou d'une copie effacée.
   Rien n'est touché tant que des données illisibles sont gardées de côté : leurs photos peuvent encore servir. */
async function sweepMedia() {
  if (!S || secKeys().length || mBusy) return;
  let n = 0;
  S.profiles.forEach((p) => {
    const has = (L, id) => L.some((x) => x.id === id);
    const dead = Object.keys(p.media).filter((k) => (/^(core:w:)?u_/.test(k) && !has(p.custom, k.replace('core:w:', ''))) || (/^core:cc_/.test(k) && !has(p.coreCustom, k.slice(5)))
      || (/^emo:ue_/.test(k) && !has(p.emoCustom, k.slice(4))) || (/^need:un_/.test(k) && !has(p.needCustom, k.slice(5))) || (/^cat:f_/.test(k) && !has(p.folders, k.slice(4))));
    if (dead.length) { n += dead.length; purgeItems(p, dead); }
  });
  if (n) save();
  const all = await IDB.keys();
  if (!mBusy) await dropMedia(all, true);
}
/* Navigateur : demander que les photos et les voix ne soient pas vidées pour faire de la place */
let persistAsked = false;
function askPersist() { if (persistAsked || isNative()) return; persistAsked = true; try { navigator.storage.persist().catch(() => {}); } catch (e) { /* navigateur ancien */ } }

/* ---------- Voix ---------- */
/* « fr » seul peut donner une voix canadienne ou belge : on demande la voix de France, des États-Unis ou du Royaume-Uni */
const TTS_LANG = { fr: 'fr-FR', 'en-US': 'en-US', 'en-GB': 'en-GB' };
const ttsLang = (l) => TTS_LANG[l] || l || 'fr-FR';
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const ttsPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
let voicesReady = [];
function loadVoices() { if (ttsPlugin()) return loadNativeVoices(); if ('speechSynthesis' in window) voicesReady = speechSynthesis.getVoices(); }
/* Appli installée : les voix du téléphone, demandées au module de voix. Leur numéro (idx) sert à choisir la voix au moment
   de parler ; il peut changer si une voix est ajoutée, donc on retient le nom technique (voiceURI) et on relit la liste. */
async function loadNativeVoices() {
  const cap = ttsPlugin();
  if (!cap || !cap.getSupportedVoices) return;
  try { const r = await cap.getSupportedVoices(); if (r && Array.isArray(r.voices)) voicesReady = r.voices.map((v, idx) => Object.assign({}, v, { idx })).filter((v) => typeof v.lang === 'string'); } catch (e) { /* moteur de voix pas encore prêt */ }
}
const voiceKey = (v) => (v.idx === undefined ? v.name : v.voiceURI || v.name);
/* Android donne le même nom à toutes les voix d'une langue (« français France ») : on les numérote, avec leur pays */
function voiceNames(vs) {
  const same = vs.length > 1 && vs[0].idx !== undefined && new Set(vs.map((v) => v.name)).size < vs.length;
  let land = null; try { land = new Intl.DisplayNames([LANG()], { type: 'region' }); } catch (e) { /* ancien téléphone */ }
  return vs.map((v, i) => {
    const cc = (v.lang.split(/[-_]/)[1] || '').toUpperCase(), pays = (land && /^[A-Z]{2}$/.test(cc) && land.of(cc)) || v.lang;
    return (same ? t('voice_n', { n: i + 1 }) : v.name) + ' (' + pays + (v.localService === false ? ', ' + t('voice_net') : '') + ')';
  });
}
loadVoices();
if ('speechSynthesis' in window && !ttsPlugin()) speechSynthesis.onvoiceschanged = loadVoices;
/* Voix de la bonne langue, la plus sûre d'abord : bon pays, puis voix installée sur l'appareil (elle marche hors ligne) */
function voicesFor(lang) {
  const want = ttsLang(lang).toLowerCase(), base = want.slice(0, 2), norm = (v) => v.lang.replace('_', '-').toLowerCase();
  const score = (v) => (norm(v) === want ? 4 : 0) + (v.localService ? 2 : 0) + (v.default ? 1 : 0);
  return voicesReady.filter((v) => norm(v).startsWith(base)).sort((a, b) => score(b) - score(a));
}
/* iPhone et iPad : la voix ne parle qu'après un premier appui. On la « réveille » en silence au premier contact. */
document.addEventListener('pointerdown', () => {
  if (!('speechSynthesis' in window) || ttsPlugin()) return;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { /* pas de voix */ }
}, { once: true, capture: true });
let curAudio = null;
const SPK = { n: 0, u: null };
function stopSpeech() {
  SPK.n++;
  if (curAudio) { curAudio.pause(); curAudio = null; }
  const cap = ttsPlugin();
  if (cap) { cap.stop().catch(() => {}); return; }
  if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) { /* rien */ }
}
/* Prononciation : la voix dit « Mac Do » quand l'écran affiche « McDo ». Corrections intégrées + celles de l'adulte (Voix). */
const PRON_DEF = { fr: { McDo: 'Mac Do', Macdo: 'Mac Do', MacDo: 'Mac Do', "McDonald's": 'Mac Donalde', KFC: 'K F C' }, en: {} };
function pron(text, lang) {
  const m = Object.assign({}, PRON_DEF[String(lang || '').startsWith('fr') ? 'fr' : 'en'], S && S.profiles ? P().pron || {} : {});
  const ks = Object.keys(m).filter((k) => k.trim() && m[k]).sort((a, b) => b.length - a.length);
  let s = String(text).replace(/\u00a0/g, ' ');
  ks.forEach((k) => { s = s.replace(new RegExp('(^|[^\\p{L}\\p{N}])(' + k.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=$|[^\\p{L}\\p{N}])', 'giu'), (x, a) => a + m[k]); });
  return s;
}
function say(text, o = {}) {
  if (!text) return;
  const p = S ? P() : { lang: LANG(), rate: 1, pitch: 1, voice: '' };
  const busy = 'speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending);
  stopSpeech();
  const tok = SPK.n, done = () => { if (tok === SPK.n && o.onEnd) o.onEnd(); };
  if (o.audio && URLS[o.audio]) { curAudio = new Audio(URLS[o.audio]); curAudio.onended = done; curAudio.play().catch(done); return; }
  const clean = pron(text.replace(/…/g, '').replace(/\s+\?/g, '?'), p.lang);
  const cap = ttsPlugin();
  /* Appli Android / iPhone : voix du téléphone, même quand le bouton silencieux de l'iPhone est activé */
  if (cap) {
    const opt = { text: clean, lang: ttsLang(p.lang), rate: p.rate || 1, pitch: p.pitch || 1, volume: 1, category: 'playback', queueStrategy: 0 };
    const go = (v, n) => cap.speak(v ? Object.assign({ voice: v.idx }, opt) : opt).then(done, (e) => {
      if (tok !== SPK.n) return;
      const why = String((e && (e.message || e.code)) || e);
      /* juste après l'ouverture, le moteur de voix se prépare encore : on réessaie pendant 3 secondes */
      if (/not yet initialized|unavailable/i.test(why) && n < 8) return void setTimeout(() => { if (tok === SPK.n) go(v, n + 1); }, 400);
      /* voix choisie impossible (en ligne sans Internet, désinstallée) : on redit avec la voix habituelle du téléphone */
      if (v) return go(null, n);
      if (/not supported/i.test(why) && !SPK.told) { SPK.told = true; toast(t('no_voice_app'), true); }
      done();
    });
    const mine = () => voicesFor(p.lang).find((x) => voiceKey(x) === p.voice) || null;
    if (p.voice && !voicesReady.length) loadNativeVoices().then(() => { if (tok === SPK.n) go(mine(), 0); });
    else go(p.voice ? mine() : null, 0);
    return;
  }
  if (!('speechSynthesis' in window)) { done(); return; }
  const speak = (voice, retried) => {
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = ttsLang(p.lang); u.rate = p.rate || 1; u.pitch = p.pitch || 1;
    if (voice) u.voice = voice;
    if (o.onWord) u.onboundary = (e) => { if (tok === SPK.n) o.onWord(e.charIndex); };
    u.onend = done;
    u.onerror = (e) => {
      if (tok !== SPK.n || e.error === 'interrupted' || e.error === 'canceled') return;
      /* Voix en ligne sans réseau : on redit la phrase avec une voix installée sur l'appareil */
      const local = !retried && voice && !voice.localService && voicesFor(p.lang).find((x) => x.localService);
      if (local) speak(local, true); else done();
    };
    SPK.u = u; /* garder la phrase en mémoire : sinon Chrome peut la perdre et ne jamais dire qu'elle est finie */
    speechSynthesis.speak(u);
  };
  const vs = voicesFor(p.lang), v = vs.find((x) => voiceKey(x) === p.voice) || vs[0];
  /* Juste après une coupure, certains navigateurs avalent la phrase suivante : petite pause d'abord */
  if (busy) setTimeout(() => { if (tok === SPK.n) speak(v); }, 60); else speak(v);
}
function sayOut(text, kind, extra) {
  U.last = text;
  say(text, extra);
  logIt(kind || 'say', { x: text });
}

/* ---------- Petits outils ---------- */
let toastT;
/* Durée selon la longueur (3,5 s à 7 s). Message important (erreur) : au moins 6 s ; il ne bloque jamais l'écran :
   un toucher n'importe où le ferme ET agit normalement (ex. « Dire » parle du premier coup), petite croix en plus. */
function toast(msg, important) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show'); el.classList.toggle('tap', !!important);
  if (important) { const x = document.createElement('button'); x.type = 'button'; x.className = 'toast-x'; x.tabIndex = -1; x.setAttribute('aria-hidden', 'true'); x.innerHTML = UI('clear'); el.appendChild(x); }
  if (!el.dataset.tapInit) { el.dataset.tapInit = '1'; document.addEventListener('pointerdown', () => { if (el.classList.contains('tap') && el.classList.contains('show')) { clearTimeout(toastT); el.classList.remove('show'); } }, true); }
  const ms = Math.min(7000, Math.max(important ? 6000 : 3500, 1800 + String(msg).length * 60));
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
}
/* Vibration au toucher.
   - Appli installée (Android, iPhone) : le vibreur du téléphone (module Haptics).
   - Navigateur Android : navigator.vibrate (au moins 35 ms, sinon beaucoup de téléphones ne vibrent pas).
   - Safari sur iPhone (pas de navigator.vibrate) : petit « clic » du système à partir d'iOS 18.
   Beaucoup de tablettes n'ont pas de vibreur : rien ne se passe, sans erreur. */
const hapPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let iosSw = null;
function iosTick() {
  try {
    if (!iosSw) {
      iosSw = document.createElement('label'); iosSw.setAttribute('aria-hidden', 'true'); iosSw.className = 'ios-tick';
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; iosSw.appendChild(i); document.body.appendChild(iosSw);
    }
    iosSw.click();
  } catch (e) { /* pas de retour tactile */ }
}
function buzz(ms) {
  if (S && P().haptics === false) return;
  const pat = Array.isArray(ms) ? ms : [Math.max(35, ms || 35)], h = hapPlugin();
  try {
    if (h) {
      if (pat.length === 1) return void Promise.resolve(h.impact({ style: pat[0] >= 30 ? 'HEAVY' : 'MEDIUM' })).catch(() => {});
      let at = 0; pat.forEach((d, i) => { if (i % 2 === 0) setTimeout(() => Promise.resolve(h.vibrate({ duration: d })).catch(() => {}), at); at += d; });
      return;
    }
    if (navigator.vibrate) return void navigator.vibrate(pat.length === 1 ? pat[0] : pat.map((d) => Math.max(35, d)));
    if (IS_IOS) iosTick();
  } catch (e) { /* pas de vibreur */ }
}
/* Date du jour à l'heure du téléphone (pas l'heure de Londres : la Journée se remettait à zéro en pleine soirée ou en matinée selon le pays) */
const today = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
function applyTheme() {
  const th = S ? S.theme || 'auto' : 'auto';
  if (th === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = th;
  document.documentElement.lang = UIL(); document.title = t('app_name');
  /* appli installée : l'heure et la batterie restent lisibles quand « Clair ou sombre » n'est pas celui du téléphone */
  const B = isNative() && window.Capacitor.Plugins.SystemBars;
  if (B && B.setStyle) Promise.resolve().then(() => B.setStyle({ style: th === 'dark' ? 'DARK' : th === 'light' ? 'LIGHT' : 'DEFAULT' })).catch(() => {});
}
let AC = null;
function chime() {
  try {
    const A = AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
    if (A.state === 'suspended') A.resume().catch(() => {});
    [660, 880].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.0001, A.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.3, A.currentTime + i * 0.25 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + i * 0.25 + 0.6); o.start(A.currentTime + i * 0.25); o.stop(A.currentTime + i * 0.25 + 0.7); });
  } catch (e) { /* pas de son */ }
}

/* ---------- Coque : en-tête, mode modification, onglets ---------- */
const EDITABLE = ['talk', 'feel', 'day', 'ask'];
/* Couleur d'un profil : seulement un code couleur valide (donnée venant d'une sauvegarde ou du compte),
   et lettre blanche ou foncée selon ce qui se lit le mieux sur cette couleur */
const safeCol = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : COLORS[0]);
function inkOn(hex) {
  const L = (i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const l = 0.2126 * L(1) + 0.7152 * L(3) + 0.0722 * L(5);
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.0592 ? '#fff' : '#16181D';
}
const avaStyle = (c) => { const k = safeCol(c); return `background:${k};color:${inkOn(k)}`; };
function avatarHTML(p, cls) {
  const m = (p.media || {}).avatar || {};
  return `<span class="ava${cls ? ' ' + cls : ''}" style="${avaStyle(p.color)}">${m.photo && URLS[m.photo] ? `<img src="${URLS[m.photo]}" alt="">` : esc((p.name || '?').charAt(0).toUpperCase())}</span>`;
}
function renderShell() {
  const p = P();
  document.body.dataset.cm = p.colorMode || 'edge';
  document.body.dataset.core = p.corePos || 'auto';
  document.body.dataset.bar = p.barSize || 'auto';
  document.body.dataset.lbl = p.lblSize || 'normal';
  document.body.dataset.amb = p.amb || 'douce';
  document.body.dataset.pic = p.picSize || 'normal';
  document.body.dataset.sent = p.sentMode || 'both';
  document.body.dataset.motion = p.motion || 'auto';
  $('#who').innerHTML = `${avatarHTML(p)}<span class="who-name">${esc(p.name)}</span><span class="hold-ring" aria-hidden="true"></span>`;
  $('#who').setAttribute('aria-label', `${p.name ? p.name + '. ' : ''}${t('hold_hint')}. ${t('who_key')}`);
  const tabs = p.tabs.filter((x) => TABS.includes(x));
  if (!tabs.includes(U.tab)) U.tab = tabs[0] || 'talk';
  $('#tabs').innerHTML = tabs.map((x) => `<button class="tab${U.tab === x ? ' on' : ''}" data-act="tab" data-tab="${x}" aria-current="${U.tab === x ? 'page' : 'false'}"><span class="tab-ic">${UI(TAB_IC[x])}</span><span class="tab-l">${t('tab_' + x)}</span></button>`).join('');
  $('#tabs').hidden = tabs.length < 2;
  $('#tabs').classList.toggle('many', tabs.length > 5);
  document.body.classList.toggle('editing', U.edit);
  if (U.edit) {
    $('#topTitle').innerHTML = `<span class="edit-pill">${UI('pen')}<span>${t('edit_mode')}</span></span>`;
    $('#topExtra').innerHTML = (U.tab === 'talk' ? `<button class="btn sm ap-btn" data-act="appearance" aria-label="${t('appearance')}">${UI('eye')}<span>${t('appearance')}</span></button>` : '') + `<button class="btn primary sm" data-act="editDone">${UI('check')}<span>${t('done')}</span></button>`;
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
  $$('.fly').forEach((x) => x.remove());
  m.innerHTML = ({ talk: viewTalk, learn: viewLearn, body: viewBody, feel: viewFeel, day: viewDay, ask: viewAsk, write: viewWrite }[U.tab] || viewTalk)();
  if (U.tab === 'write') initWrite();
  if (U.tab === 'talk' || U.tab === 'learn') fitBoard();
  fitLabels();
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
function sentence() { const p = P(); return GRAMMAR.compose(U.toks, LANG(), { g: p.g, auto: p.auto && p.help === 'full', subj: p.lvl >= 3, help: p.help }); }
function compat(st, w) {
  if (!st || !w) return true;
  const k = w.k, noun = ['food', 'drink', 'thing', 'animal'].includes(k), adj = k === 'feel' && w.fr && (w.fr.before || w.fr.after);
  const last = U.toks[U.toks.length - 1];
  if (k === 'pron' || k === 'conj' || k === 'time' || k === 'adv') return true;
  if (adj && last && last.t === 'w' && ['food', 'drink', 'thing', 'animal'].includes(last.w.k)) return true;
  if (k === 'social' || k === 'q') return false;
  switch (st) {
    case 'am': case 'itis': case 'did': case 'go': case 'can': return true;
    case 'where': return k !== 'feel';
    case 'see': return noun || k === 'place' || k === 'person';
    default: return k !== 'feel';
  }
}
/* Mot à mot : seuls les mots qui peuvent suivre restent actifs, en tenant compte de la suite de la phrase.
   « ne » attend un verbe (ou me, te, pas) ; « ne » + verbe attend « pas » ; « don't » attend un verbe ;
   après le, la, un, mon… un nom ou une description ; jamais deux petits mots de lieu à la suite (« à de »).
   Les autres mots sont grisés et ne s'ajoutent pas. step : l'étape suivante à montrer. */
const NOUNISH = ['food', 'drink', 'thing', 'body', 'animal', 'person', 'place'];
function nextRule() {
  /* « Tout autoriser » (réglage par personne) : aucun mot grisé, pas d'étape guidée */
  if (U.done || U.edit || !U.toks.length || P().free) return null;
  const T = U.toks, n = T.length;
  const sm = (x) => (x && x.t === 'w' && x.w.cat === 'small' ? data(x.w) : null);
  const isNe = (x) => { const d = sm(x); return !!d && d.r === 'neg' && d.w === 'ne'; };
  const isPas = (x) => !!x && x.t === 'w' && x.w.id === 'sm_pas';
  const clit = (w) => w.cat === 'small' && data(w).r === 'clit';
  const verb = (w) => w.k === 'verb';
  let j = -1;
  for (let i = n - 1; i >= 0; i--) if (isNe(T[i])) { j = i; break; }
  if (j >= 0) {
    const after = T.slice(j + 1), vi = after.findIndex((x) => x.t === 'w' && verb(x.w));
    const pasBefore = after.slice(0, vi < 0 ? after.length : vi).some(isPas), hasClit = after.some((x) => x.t === 'w' && clit(x.w));
    if (vi < 0 && after.every((x) => x.t === 'w' && (clit(x.w) || isPas(x)))) return { ok: (w) => verb(w) || (clit(w) && !hasClit) || (w.id === 'sm_pas' && !after.length), step: 'verb' };
    if (vi >= 0 && vi === after.length - 1 && !pasBefore) return { ok: (w) => w.id === 'sm_pas', step: 'pas' };
  }
  const d = sm(T[n - 1]), lastId = d && T[n - 1].w.id;
  if (!d) return null;
  const not2 = (f) => (w) => w.id !== lastId && f(w);
  if (d.r === 'dont') return { ok: verb, step: 'verb' };
  if (d.r === 'det') return { ok: not2((w) => NOUNISH.includes(w.k) || w.k === 'feel' || (verb(w) && d.d === 'def' && LANG().startsWith('fr'))) };
  if (d.r === 'prep') return { ok: not2((w) => !(w.cat === 'small' && data(w).r === 'prep')) };
  /* Le même petit mot deux fois de suite (« pas pas », « je veux veux ») n'a pas de sens */
  return { ok: not2(() => true), st: true };
}
const blocked = (w) => { const R = nextRule(); return !!R && !!w && !R.ok(w); };
/* Appui sur un mot grisé : petite secousse, rien n'est ajouté */
function nope(id) {
  buzz([18, 40, 18]);
  const el = document.querySelector(`#main [data-id="${CSS.escape(id)}"]`);
  if (el) {
    el.classList.remove('nope-hit'); void el.offsetWidth; el.classList.add('nope-hit');
    /* même retour sans mouvement (animations réduites) : le contour s'épaissit un instant */
    el.classList.add('nope-flash'); setTimeout(() => el.classList.remove('nope-flash'), 700);
  }
  /* annonce pour lecteur d'écran, rien d'affiché à l'enfant */
  const sr = $('#srlive'); if (sr) { sr.textContent = ''; setTimeout(() => { sr.textContent = t('nope_sr'); }, 30); }
}
/* L'étape suivante : après « ne » + verbe, « Petits mots » s'ouvre et « pas » est mis en avant */
function nextStep() {
  const R = nextRule();
  if (!R || !R.step) return;
  if (R.step === 'pas') {
    const ids = catIds('small'), n = gridSide() * gridSide();
    U.cat = 'small'; U.page.small = Math.max(0, Math.floor(ids.indexOf('sm_pas') / n)); U.spot = 'sm_pas';
    return;
  }
  if (U.cat === 'home' || !catIds(U.cat).some((x) => { const w = word(x); return w && R.ok(w); })) { U.cat = 'small'; U.page.small = 0; }
}
function folderLit(cat) {
  const R = nextRule();
  if (R && R.st && cat === 'start') return true;
  if (R) return cat === 'saved' || (cat !== 'start' && catIds(cat).some((id) => { const w = word(id); return w && R.ok(w); }));
  const st = curStarter();
  if (!st || U.done || cat === 'start' || cat === 'saved') return true;
  return catIds(cat).some((id) => compat(st, word(id)));
}
function sentHTML(text) {
  let i = 0;
  return nb(text).split(/(\s+)/).map((part) => { const s = i; i += part.length; return /\s/.test(part) || !part ? part : `<span data-i="${s}" data-e="${i}">${esc(part)}</span>`; }).join('');
}
function karaoke(ci) { $$('#sent span').forEach((el) => el.classList.toggle('on', +el.dataset.i <= ci && ci < +el.dataset.e)); }
function viewBar() {
  const txt = U.flash || sentence();
  const toks = U.flash ? '' : U.toks.map((x) => {
    if (x.t === 'st') { const s = STARTERS.find((y) => y.id === x.id); return `<span class="tok c-${s.col}">${picFor('st:' + s.id, 'st_' + s.id)}</span>`; }
    if (x.t === 'more') return `<span class="tok c-green">${PICTO('encore')}</span>`;
    return `<span class="tok c-${colOf(x.w)}">${pic(x.w)}</span>`;
  }).join('');
  return `<div class="bar${U.done ? ' done' : ''}${txt ? '' : ' empty'}${U.talking ? ' talking' : ''}">
    <button class="say" data-act="speak" aria-label="${esc(t('speak') + ' : ' + (txt || t('bar_empty')))}"><span class="toks">${toks}</span><span class="sent" id="sent">${txt ? sentHTML(txt) : `<em>${t('bar_empty')}</em>`}</span></button>
    <div class="bar-side">
      <button class="speak" data-act="speak" aria-hidden="true" tabindex="-1">${UI('speak')}</button>
      <div class="bar-tools"><button class="tool" data-act="back" aria-label="${t('erase_last')}">${UI('back')}</button><button class="tool" data-act="clear" aria-label="${t('erase_all')}">${UI('clear')}</button></div>
    </div></div>`;
}
function cellHTML(id) {
  const p = P();
  if (id === '__') return '<div class="cell empty"></div>';
  if (id === '__add') return `<button class="cell add" data-act="addWord">${UI('plus')}<span class="lbl">${t('add_word')}</span></button>`;
  if (id.startsWith('st:')) {
    const s = STARTERS.find((x) => 'st:' + x.id === id);
    const R = nextRule(), no = !!R && !R.st;
    return `<button class="cell c-${s.col}${no ? ' dim nope' : ''}${longW(s[UIL()]) ? ' long' : ''}"${no ? ' aria-disabled="true"' : ''} data-act="starter" data-id="${s.id}"><span class="pic">${picFor('st:' + s.id, 'st_' + s.id)}</span><span class="lbl">${esc(s[UIL()])}</span></button>`;
  }
  const w = word(id);
  if (!w) return '<div class="cell empty"></div>';
  const L = label(w), hid = p.hidden[id];
  if (hid && !U.edit) return '<div class="cell empty"></div>';
  const no = blocked(w), dim = no || (!U.done && !U.edit && !compat(curStarter(), w));
  return `<button class="cell c-${colOf(w)}${dim ? ' dim' : ''}${no ? ' nope' : ''}${hid ? ' ghost' : ''}${longW(L) ? ' long' : ''}${U.spot === id ? ' spot' : ''}"${no ? ' aria-disabled="true"' : ''} data-act="word" data-id="${esc(id)}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span>${hid ? `<span class="badge">${UI('eyeoff')}</span>` : ''}</button>`;
}
function folderHTML(f) {
  if (f === '__addf') return `<button class="cell add" data-act="addFolder" aria-label="${t('folder_new')}">${UI('plus')}<span class="lbl">${t('folder_add_short')}</span></button>`;
  const lit = folderLit(f.id), hid = P().catHidden[f.id];
  return `<button class="cell folder c-${f.col}${lit ? '' : ' dim'}${hid ? ' ghost' : ''}${longW(f.name, 9) ? ' long' : ''}${U.spot === 'cat:' + f.id ? ' spot' : ''}" data-act="folder" data-id="${f.id}"><span class="pic">${picFor('cat:' + f.id, f.ic)}</span><span class="lbl">${esc(f.name)}</span>${hid ? `<span class="badge">${UI('eyeoff')}</span>` : U.edit ? `<span class="badge ed">${UI('pen')}</span>` : ''}</button>`;
}
function viewTalk() {
  const p = P();
  let head, body, pgInfo = '';
  if (U.cat === 'home') {
    const cats = homeCats().concat(U.edit ? ['__addf'] : []), side = cats.length <= 4 ? 2 : 3, rows = Math.ceil(cats.length / side);
    const hr = new Date().getHours(), hi = hr < 12 ? 'hello_m' : hr < 18 ? 'hello_a' : 'hello_e';
    head = `<div class="board-head home-head"><h2 class="hello"><span class="hello-ic">${PICTO(hr >= 19 || hr < 6 ? 'dodo' : hr < 12 ? 'reveil' : 'dehors')}</span><span>${t(hi, { n: esc(p.name) })}</span></h2>${p.search ? `<button class="search-pill" data-act="search" aria-label="${t('search')}">${UI('search')}<span>${t('search')}</span></button>` : ''}${p.listen ? `<button class="round-btn" data-act="hear" aria-label="${t(canListen() ? 'hear' : 'hear_w')}">${UI(canListen() ? 'mic' : 'write')}</button>` : ''}</div>`;
    body = `<div class="grid home g${side}${cats.length > 9 ? ' many' : ''}" style="--n:${side};--rows:${rows}">${cats.map(folderHTML).join('')}</div>`;
  } else {
    const c = folder(U.cat);
    if (!c) { U.cat = 'home'; return viewTalk(); }
    if (U.cat === 'saved') body = viewSaved();
    else {
      const side = gridSide(), n = side * side, ids = catIds(U.cat).concat(U.edit && U.cat !== 'start' ? ['__add'] : []);
      const pages = Math.max(1, Math.ceil(ids.length / n));
      const pg = Math.min(U.page[U.cat] || 0, pages - 1);
      U.page[U.cat] = pg;
      const slice = ids.slice(pg * n, pg * n + n);
      while (slice.length < n) slice.push('__');
      const compact = innerHeight < 760 && innerHeight > innerWidth;
      if (pages > 1) pgInfo = compact ? `<span class="pg-mini"><button class="pg" data-act="page" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="pg-n" aria-label="${t('page_of', { a: pg + 1, b: pages })}">${pg + 1}/${pages}</span><button class="pg" data-act="page" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></span>` : `<span class="pg-n" aria-label="${t('page_of', { a: pg + 1, b: pages })}">${pg + 1}/${pages}</span>`;
      body = `<div class="grid g${side}" style="--n:${side}">${slice.map(cellHTML).join('')}</div>` +
        (pages > 1 && !compact ? `<div class="pager"><button class="pg" data-act="page" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="dots" aria-label="${t('page_of', { a: pg + 1, b: pages })}">${Array.from({ length: pages }, (_, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</span><button class="pg" data-act="page" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></div>` : '');
    }
  }
  if (U.cat !== 'home') {
    const c = folder(U.cat);
    head = `<div class="board-head in-folder c-${c.col}"><button class="home-btn" data-act="folder" data-id="home" aria-label="${t('home')}">${UI('home')}<span>${t('home')}</span></button><h2 class="board-title"><span class="crumb-ic">${picFor('cat:' + c.id, c.ic)}</span><span class="bt-n">${esc(c.name)}</span></h2>${U.edit ? `<button class="btn sm fold-ed" data-act="folderSheetHere" data-id="${c.id}">${UI('pen')}<span>${t('folder_edit')}</span></button>` : ''}${pgInfo}${p.search && !/pg-mini/.test(pgInfo) ? `<button class="round-btn" data-act="search" aria-label="${t('search')}">${UI('search')}</button>` : ''}</div>`;
  }
  const items = p.core.map(coreItem).filter(Boolean);
  const core = items.map((c) => `<button class="cell core c-${c.col}${longW(c.label, 7) ? ' long' : ''}" data-act="core" data-id="${esc(c.id)}"><span class="pic">${c.html}</span><span class="lbl">${esc(c.label)}</span></button>`).join('') +
    (U.edit && items.length < 8 ? `<button class="cell core add" data-act="coreAdd" aria-label="${t('core_add')}">${UI('plus')}</button>` : '');
  const cn = items.length + (U.edit && items.length < 8 ? 1 : 0);
  const fc = U.cat !== 'home' ? folder(U.cat) : null;
  return `<button class="skip-link" data-act="skipCore">${t('skip_core')}</button>` + viewBar() + head + `<div class="board${fc ? ' in-folder c-' + fc.col : ''}"><div class="board-main">${suggestHTML()}${body}</div><aside class="core-rail" style="--cn:${cn};--cc:${cn <= 4 ? cn : Math.ceil(cn / 2)}" aria-label="${t('core_words')}">${core}</aside></div>`;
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
function learn(id) {
  const p = P(), u = (p.usage = p.usage || {}), e = (u[id] = u[id] || { h: {}, s: {} }), h = new Date().getHours(), st = curStarter() || '_';
  e.h[h] = (e.h[h] || 0) + 1; e.s[st] = (e.s[st] || 0) + 1;
}
function tapWord(id) {
  const w = word(id), p = P();
  if (!w) return;
  if (blocked(w)) return nope(id);
  learn(id);
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = ''; U.spot = null;
  U.toks.push({ t: 'w', w });
  buzz();
  if (data(w).chime) chime();
  const st = curStarter(), only = U.toks.length === 1;
  const fullAuto = p.auto && p.help === 'full' && !['person', 'pron', 'conj', 'time'].includes(w.k) && ((only && !st) || (st && U.toks[U.toks.length - 2].t === 'st'));
  if (fullAuto) speakNow();
  else if (p.speakWords) say(wordSpeech(w), { audio: media(id).voice });
  nextStep();
  refreshTalk();
}
function tapStarter(id) {
  const R = nextRule();
  if (R && !R.st) return nope(id);
  if (U.done) { U.toks = []; U.done = false; }
  U.flash = ''; U.spot = null;
  U.toks.push({ t: 'st', id });
  buzz();
  const s = STARTERS.find((x) => x.id === id);
  if (P().speakWords) say(s[UIL()]);
  if (s.next) { U.cat = s.next; U.page[s.next] = 0; }
  refreshTalk();
}
/* Un mot essentiel : intégré (CORE), un mot du vocabulaire (w:id) ou créé par l'adulte */
function coreItem(id) {
  const p = P(), own = (p.coreSay || {})[id], c = CORE.find((x) => x.id === id);
  if (c) { const L = c[UIL()]; return { id, label: L.w, say: own || (LANG() === 'en-GB' && L.gb ? L.gb : L.say), col: c.col, html: picFor('core:' + id, c.id) }; }
  if (id.startsWith('w:')) {
    const w = word(id.slice(2)); if (!w) return null;
    const def = w.k === 'social' || w.k === 'q' ? data(w).p : GRAMMAR.compose([{ t: 'w', w }], LANG(), { g: p.g, auto: true });
    return { id, label: label(w), say: own || def, col: colOf(w), html: picFor('core:' + id, w.ic) };
  }
  const cc = (p.coreCustom || []).find((x) => x.id === id);
  return cc ? { id, label: cc.w, say: own || cc.say, col: 'blue', html: picFor('core:' + id, cc.ic || 'etoile') } : null;
}
function painHome() { U.tab = 'body'; U.bodySeg = 'pain'; U.pain = { z: null, lr: null, l: P().painScale === 10 ? 4 : 2, k: null, s: null }; render(); }
function tapCore(id) {
  const it = coreItem(id);
  if (!it) return;
  buzz(20);
  if (U.toks.length && !U.done && (id === 'aide' || id === 'toilettes' || id === 'encore')) {
    U.toks.push(id === 'encore' ? { t: 'more' } : { t: 'w', w: word(id) });
    if (P().speakWords) say(it.label);
    return refreshTalk();
  }
  const txt = it.say;
  sayOut(txt, 'core', { audio: media('core:' + id).voice });
  if (id === 'mal') return painHome();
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
  sayOut(txt, 'say', { audio: one && !P().auto ? media(one.id).voice : null, onWord: (c) => { karaoke(c); talking(true); }, onEnd: () => { karaoke(-1); talking(false); } });
  talking(true); clearTimeout(U.talkT); U.talkT = setTimeout(() => talking(false), 1200 + txt.length * 75);
  if (P().autoHome && !U.edit) U.cat = 'home';
  refreshTalk();
  const bar = $('.bar'); if (bar) bar.classList.add('pulse');
}
function refreshTalk() { if (U.tab === 'talk') { $('#main').innerHTML = viewTalk(); fitBoard(); fitLabels(); } }
/* Taille du mot et de l'image calculée d'après la taille réelle des cases (téléphone, tablette, 4 à 25 cases) :
   « Grands mots » et « Grande image » se voient nettement sur tous les écrans */
function sizeCells() {
  const p = P(), big = p.picSize === 'big', large = p.lblSize === 'large';
  $$('#main .grid:not(.home)').forEach((g) => {
    const c = g.querySelector('.cell:not(.empty):not(.add)');
    if (!c) return;
    const r = c.getBoundingClientRect(), wide = g.classList.contains('g-wide');
    /* case large : le mot est à côté de l'image, il a la place qui reste à droite */
    let fs = wide ? Math.min(r.height * 0.2, (r.width - r.height) * 0.25, 40) : Math.min(r.width * 0.15, r.height * 0.13, 30);
    fs = Math.max(11, fs) * (large ? 1.4 : 1) * (big ? 0.8 : 1);
    g.classList.add('sized');
    g.style.setProperty('--lfs', fs.toFixed(1) + 'px');
  });
  /* Accueil : tous les noms de dossiers à la même taille, d'après la largeur des cases (les plus longs passent sur 2 lignes) */
  $$('#main .grid.home').forEach((g) => {
    const c = g.querySelector('.cell.folder');
    if (!c) return;
    const r = c.getBoundingClientRect();
    g.classList.add('sized');
    g.style.setProperty('--hfs', Math.max(12, Math.min(r.width * 0.11, r.height * 0.18, 20)).toFixed(1) + 'px');
  });
}
/* Un mot trop long pour sa case (« joyeusement », un mot ajouté par l'adulte…) : le texte rapetisse juste assez,
   au lieu d'être coupé. Valable pour tous les écrans et toutes les langues. */
function fitLabels() {
  if (S && S.profiles && S.profiles.length) sizeCells();
  const over = (e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2;
  /* mots des cases et nom du dossier ouvert ; « important » pour passer devant les tailles fixes du téléphone à l'horizontale */
  $$('#main .cell .lbl, #main .bt-n, #tabs .tab-l').forEach((e) => {
    if (e.style.fontSize) e.style.fontSize = '';
    if (!e.clientWidth || !over(e)) return;
    let fs = parseFloat(getComputedStyle(e).fontSize);
    while (over(e) && fs > 9) { fs -= 0.5; e.style.setProperty('font-size', fs + 'px', 'important'); }
  });
}
/* Cases par page réellement affichées : celles choisies par l'adulte, réduites si l'écran est trop petit
   pour que chaque image reste lisible (au moins 52 px de haut). Les places restent fixes sur un même écran. */
/* Pendant l'Apparence, l'écran est plus petit : on montre le nombre de cases choisi, sans le réduire */
function gridSide() { const s = Math.round(Math.sqrt(P().grid)); return apHold() ? s : Math.max(2, Math.min(s, U.fit || s)); }
/* Mots essentiels sur 2 rangées (téléphone vertical) : possible seulement s'il y a la place */
const core2rows = (rail) => rail && (parseInt(rail.style.getPropertyValue('--cn')) || 0) > 4 && matchMedia('(max-width: 600px) and (orientation: portrait)').matches && /auto|bottom/.test(document.body.dataset.core || '');
/* La forme de la barre est choisie une seule fois (même forme à l'accueil et dans les dossiers) : on mesure une case
   de dossier avec 2 rangées ; si elle est trop juste (marge pour la phrase et les suggestions), 1 rangée comme avant. */
function coreForm() {
  if (U.coreOk || apHold()) return;
  U.coreOk = true;
  if (U.row1 || !core2rows($('.core-rail'))) return;
  const keep = U.cat, f = keep === 'home' ? homeCats().find((x) => x.id !== 'start') : null;
  if (f) { U.cat = f.id; $('#main').innerHTML = viewTalk(); }
  const c = $('#main .board-main > .grid:not(.home) .cell'), h = c ? c.getBoundingClientRect().height : 0;
  if (h < 74) { U.row1 = true; document.body.classList.add('core-1row'); }
  if (U.cat !== keep) { U.cat = keep; $('#main').innerHTML = viewTalk(); }
}
function fitBoard() {
  if (U.tab === 'talk') coreForm();
  const view = U.tab === 'learn' ? viewLearn : viewTalk, sel = U.tab === 'learn' ? '#main .l-board > .grid:not(.home)' : '#main .board-main > .grid:not(.home)';
  for (let k = 0; k < 5; k++) {
    const g = $(sel), c = g && g.querySelector('.cell');
    if (!c) return;
    const r = c.getBoundingClientRect(), side = gridSide();
    if ((r.height >= 62 && r.width >= 60) || side <= 2 || apHold()) {
      /* Case plus large que haute : l'image à côté du mot, pour qu'elle reste grande */
      g.classList.toggle('g-wide', r.width / Math.max(1, r.height) > 1.55);
      return;
    }
    /* mots essentiels sur 2 rangées : d'abord les remettre sur 1 rangée, la grille ne change qu'ensuite */
    const rail = $('.core-rail');
    if (!U.row1 && core2rows(rail)) {
      U.row1 = true; document.body.classList.add('core-1row');
    } else U.fit = side - 1;
    $('#main').innerHTML = view();
  }
}
let fitT;
window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { if (!S || U.layer) return; const had = U.fit; U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); if (U.tab === 'talk') { refreshTalk(); } else if (had) render(); }, 200); });
function talking(on) { U.talking = on; const b = $('.bar'); if (b) b.classList.toggle('talking', on); }

/* « Pour toi » : suggestions qui apprennent de l'enfant (heure de la journée, début de phrase) — la grille, elle, ne bouge jamais */
const SUG_TIME = [
  [6, 10, ['lait', 'cereales', 'pain', 'jus', 'habiller', 'calin']],
  [10, 12, ['jouer', 'dehors', 'eau', 'dessiner', 'ballon', 'tablette']],
  [12, 14, ['manger', 'eau', 'pates', 'poulet', 'pain', 'yaourt']],
  [14, 16, ['jouer', 'dehors', 'eau', 'livre', 'tablette', 'reposer']],
  [16, 18, ['gouter', 'biscuit', 'jus', 'jouer', 'dehors', 'chocolat']],
  [18, 20, ['bain', 'manger', 'soupe', 'regarder', 'jouer', 'calin']],
  [20, 24, ['dormir', 'doudou', 'lire', 'calin', 'eau', 'pyjama']],
  [0, 6, ['dormir', 'doudou', 'eau', 'calin', 'peur', 'toilettes']]
];
const SUG_ST = {
  want: ['eau', 'gouter', 'jouer', 'tablette', 'calin', 'dehors'], notwant: ['manger', 'dormir', 'bain', 'soupe', 'ecole', 'habiller'],
  am: ['content', 'fatigue', 'faim', 'triste', 'soif', 'malade'], need: ['aide', 'toilettes', 'eau', 'dormir', 'calin', 'reposer'],
  like: ['chocolat', 'jouer', 'musique', 'maman', 'dehors', 'tablette'], dislike: ['soupe', 'bain', 'dormir', 'ecole', 'habiller', 'chien'],
  where: ['maman', 'papa', 'doudou', 'chaussures', 'tablette', 'ballon'], youcan: ['aider', 'ouvrir', 'jouer', 'donner', 'lire', 'calin'],
  see: ['chien', 'chat', 'maman', 'papa', 'ballon', 'voiture'], can: ['jouer', 'sortir', 'tablette', 'regarder', 'gouter', 'parc'],
  itis: ['bon', 'chaud', 'froid', 'grand', 'petit', 'drole'], go: ['dehors', 'parc', 'maison', 'ecole', 'jouer', 'dormir'], did: ['manger', 'jouer', 'dormir', 'dessiner', 'parc', 'ecole']
};
function suggestions(n) {
  const p = P(), u = p.usage || {}, h = new Date().getHours(), st = U.done ? null : curStarter();
  const usable = (id) => { const w = word(id); return w && w.cat !== 'emo' && wordOk(w) && (w.cat !== 'small' || smallOn()) && !p.hidden[id] && !p.catHidden[effCat(w)] && ((w.lvl || 2) <= p.lvl || (p.catOverride || {})[id]) && (!st || compat(st, w)) && w.k !== 'social' && w.k !== 'q'; };
  const score = {};
  const add = (id, s2) => { if (usable(id)) score[id] = (score[id] || 0) + s2; };
  Object.keys(u).forEach((id) => {
    const e = u[id];
    for (let d = -1; d <= 1; d++) add(id, (e.h[(h + d + 24) % 24] || 0) * (d ? 1 : 2));
    if (st) add(id, (e.s[st] || 0) * 4);
    else add(id, Object.values(e.s).reduce((a, b) => a + b, 0) * 0.2);
  });
  (st ? SUG_ST[st] || [] : (SUG_TIME.find(([a, b]) => h >= a && h < b) || SUG_TIME[0])[2]).forEach((id, i) => add(id, 3 - i * 0.3));
  return Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, n);
}
function suggestHTML() {
  const p = P();
  if (!p.suggest || U.edit || U.done) return '';
  /* Par défaut, pas sur téléphone : la place va aux mots. « Toujours » pour l'avoir aussi sur téléphone. */
  if (p.suggest === true && (innerWidth < 600 || innerHeight < 560)) return '';
  const st = curStarter(), last = U.toks[U.toks.length - 1];
  if (U.cat !== 'home' && !(last && last.t === 'st')) return '';
  const ids = suggestions(6);
  if (!ids.length) return '';
  return `<div class="sug" aria-label="${t('for_you')}"><span class="sug-l">${UI('starf')}<span>${t(st ? 'often' : 'for_you')}</span></span><div class="sug-row">${ids.map((id) => { const w = word(id), no = blocked(w); return `<button class="sug-it c-${colOf(w)}${no ? ' dim nope' : ''}"${no ? ' aria-disabled="true"' : ''} data-act="word" data-id="${id}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(label(w))}</span></button>`; }).join('')}</div></div>`;
}

/* Apparence : un réglage à la fois, dans un panneau en bas (à droite sur téléphone à l'horizontale).
   L'écran de la personne rétrécit juste à côté du panneau et change en direct : on voit le vrai résultat. */
const AP_KEYS = ['theme', 'amb', 'colorMode', 'grid', 'picSize', 'lblSize', 'sentMode', 'barSize', 'corePos', 'suggest', 'motion', 'haptics'];
function apDef(k) {
  const amb = (a) => `<span class="amb-prev" data-amb="${a}"><i class="c-orange"></i><i class="c-green"></i><i class="c-yellow"></i></span>`;
  const cm = (m) => `<span class="amb-prev cm" data-cm="${m}"><i class="c-orange"></i><i class="c-green"></i></span>`;
  return {
    grid: [t('grid'), [[4, '4'], [9, '9'], [16, '16'], [25, '25']], t('grid_help')],
    picSize: [t('pic_size'), [['normal', t('pic_normal')], ['big', t('pic_big')]], t('pic_help')],
    lblSize: [t('lbl_size'), [['normal', t('lbl_normal')], ['large', t('lbl_large')], ['off', t('lbl_off')]], t('lbl_help')],
    colorMode: [t('color_mode'), [['full', t('cm_full'), cm('full')], ['edge', t('cm_edge'), cm('edge')], ['neutral', t('cm_neutral'), cm('neutral')]], t('color_mode_help')],
    amb: [t('amb'), [['douce', t('amb_douce'), amb('douce')], ['calme', t('amb_calme'), amb('calme')], ['contraste', t('amb_contraste'), amb('contraste')], ['vive', t('amb_vive'), amb('vive')]], t('amb_help')],
    theme: [t('theme_ap'), [['auto', t('th_auto')], ['light', t('th_light')], ['dark', t('th_dark')]], t('theme_help')],
    sentMode: [t('sent_mode'), [['both', t('sent_both')], ['pics', t('sent_pics')], ['text', t('sent_text')]], t('sent_help')],
    barSize: [t('bar_size'), [['auto', t('opt_auto')], ['compact', t('bar_compact')], ['large', t('bar_large')]], t('bar_help')],
    corePos: [t('core_pos'), [['auto', t('opt_auto')], ['side', t('core_side')], ['bottom', t('core_bottom')]], t('core_help')],
    suggest: [t('suggest_on'), [[true, t('sug_auto')], ['always', t('sug_always')], [false, t('off')]], t('suggest_help')],
    motion: [t('motion'), [['auto', t('opt_auto')], ['calm', t('motion_calm')]], t('motion_help')],
    haptics: [t('haptics'), [[true, t('yes')], [false, t('off')]], t('haptics_help')]
  }[k];
}
function apGroup(k, opts, help, extra) {
  const v = k === 'theme' ? S.theme || 'auto' : P()[k];
  return `<div class="ap-g"><div class="ap-opts">${opts.map(([val, l, prev]) => `<button class="ap-o${String(v) === String(val) ? ' on' : ''}" data-act="apSet" data-k="${k}" data-v="${val}" aria-pressed="${String(v) === String(val)}">${prev || ''}<span>${l}</span></button>`).join('')}${extra || ''}</div>${help ? `<small class="muted">${help}</small>` : ''}</div>`;
}
function appearanceSheet() {
  const k = AP_KEYS.includes(U.apK) ? U.apK : AP_KEYS[0], [, opts, help] = apDef(k);
  return `<div class="ap"><div class="sheet-head"><span class="pic sm t-ic">${UI('eye')}</span><h2 class="grow">${t('appearance')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <div class="ap-keys" role="tablist" aria-label="${t('appearance')}">${AP_KEYS.map((x) => `<button role="tab" class="ap-k${x === k ? ' on' : ''}" aria-selected="${x === k}" data-act="apPick" data-k="${x}">${apDef(x)[0]}</button>`).join('')}</div>
    ${apGroup(k, opts, help, k === 'haptics' ? `<button class="ap-o" data-act="buzzTest"><span>${t('haptics_test')}</span></button>` : '')}
  </div>`;
}
/* Redessine le panneau sans perdre la position de la rangée des réglages */
function apRefresh() {
  const r = $('.ap-keys'), sl = r ? r.scrollLeft : 0;
  refreshSheet();
  const n = $('.ap-keys'); if (!n) return;
  n.scrollLeft = sl;
  const on = $('.ap-k.on', n);
  if (on && (on.offsetLeft < n.scrollLeft || on.offsetLeft + on.offsetWidth > n.scrollLeft + n.clientWidth)) n.scrollLeft = on.offsetLeft - 12;
}
const apOpen = () => document.body.classList.contains('ap-open');
/* Panneau en bas : l'écran a perdu de la hauteur, on garde le nombre de cases choisi (le vrai écran a la place) */
const apHold = () => apOpen() && matchMedia('(orientation: portrait)').matches;

/* Animation : l'image touchée rejoint la phrase (désactivée si l'appareil demande moins de mouvement) */
const calm = () => (!!S && P().motion === 'calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  const done = () => { n.remove(); dest.style.visibility = ''; };
  a.onfinish = done; setTimeout(done, 520);
}

/* Recherche d'un mot : l'ajoute à la phrase et montre où il se trouve */
function searchSheet() {
  return `<div class="sheet-in"><div class="sheet-head"><h2>${t('search')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <input id="findIn" class="big-input" type="search" autocomplete="off" placeholder="${t('search_ph')}" aria-label="${t('search_ph')}" value="${esc(U.find || '')}">
    <div class="find-res" id="findRes">${findResults(U.find || '')}</div></div>`;
}
const normS = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim();
function findWords(q, adult) {
  q = normS(q);
  if (!q) return [];
  const out = [];
  STARTERS.filter((s) => s.lvl <= P().lvl).forEach((s) => { if (normS(s[UIL()]).includes(q)) out.push({ id: 'st:' + s.id, cat: 'start', score: normS(s[UIL()]).startsWith(q) ? 0 : 1 }); });
  WORDS.concat(P().custom).forEach((w) => {
    if (w.cat === 'emo' || P().hidden[w.id] || (w.lvl || 2) > P().lvl || !folder(effCat(w)) || !wordOk(w) || (w.cat === 'small' && !smallOn()) || (!adult && !U.edit && P().catHidden[effCat(w)])) return;
    const d = GRAMMAR.data(w, LANG()) || {}, forms = [label(w), d.p, d.inf, d.v].concat(WSYN[w.id] || []).filter(Boolean).map(normS);
    const hit = forms.findIndex((f) => f.includes(q));
    if (hit >= 0) out.push({ id: w.id, cat: effCat(w), score: forms[hit] === q ? -1 : forms[hit].startsWith(q) ? 0 : 1 });
  });
  return out.sort((a, b) => a.score - b.score).slice(0, 12);
}
function findResults(q) {
  if (!q.trim()) return `<p class="muted">${t('search_help')}</p>`;
  const res = findWords(q);
  if (!res.length) return `<p class="muted">${t('search_none')}</p>`;
  return res.map((r) => {
    const c = folder(r.cat), isSt = r.id.startsWith('st:'), s = isSt && STARTERS.find((x) => 'st:' + x.id === r.id), w = !isSt && word(r.id);
    return `<button class="find-row" data-act="findPick" data-id="${esc(r.id)}"><span class="pic sm c-${isSt ? s.col : colOf(w)}">${isSt ? PICTO('st_' + s.id) : pic(w)}</span><span class="grow"><b>${esc(isSt ? s[UIL()] : label(w))}</b><small>${t('home')} › ${esc(c ? c.name : '')}</small></span>${UI('next')}</button>`;
  }).join('');
}
function showWhere(id) {
  const isSt = id.startsWith('st:'), w = !isSt && word(id), cat = isSt ? 'start' : effCat(w);
  const ids = catIds(cat), n = gridSide() * gridSide();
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
/* ---------- Je parle, l'appli montre : l'adulte dit une phrase, l'appli l'affiche en pictogrammes ----------
   Chaque mot entendu est cherché dans le vocabulaire (formes conjuguées, féminin, pluriel, synonymes) ;
   les petits mots (le, de, est…) sont passés ; un mot inconnu s'affiche écrit, et l'adulte peut l'ajouter. */
const LSKIP = {
  fr: 'le la les l un une des du de d au aux a c ca ce cet cette ces y en ne n qu que me m te t se s est suis es sommes etes sont ai as avons avez ont ete chez ' +
    'etais etait etions etiez etaient serai seras sera serons serez seront serais serait avais avait avions aviez avaient aurai auras aura aurons aurez auront aurais aurait ' +
    'faut faudra fallait mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs moi toi lui eux avec dans sur sous pour par vers sans tres trop aussi bien ici ' +
    'tout toute tous toutes deja vraiment beaucoup juste abord quelque heure euh hum ben bah hein donc voila oh ah cheri cherie loulou',
  en: 'the a an some of to is am are was were be been being do does did it its that this these those let s re ll ve m d ' +
    'will would shall my your his her our their me him us them with in on at for by from into about just very too really all here there ' +
    'or first time anywhere somewhere um uh oh well sweetie honey sweetheart darling buddy gotta'
};
/* Groupes de mots qu'on ne montre pas (« il faut », « mon cœur », « have to ») */
const LSKIPN = {
  fr: ['mon coeur', 'ma puce', 'mon ange', 'quelque part', 'il y a', 'il y avait', 'il y aura', 'il faut', 'il fallait', 'il faudra', 'il ne faut', 'il ne fallait', 'il ne faudra', 'il est l heure', 'il est temps'],
  en: ['have to', 'has to', 'had to', 'got to', 'need to', 'it s time to', 'time for']
};
/* Façons courantes de parler à un enfant, pour « Je parle, l'appli montre » seulement (pas la recherche) */
const LSYN = {
  maman: ['mere', 'mommy', 'mummy', 'mom', 'mum', 'mama', 'mother'], papa: ['pere', 'daddy', 'dad', 'father'],
  coucher: ['au lit', 'le lit', 'mon lit', 'ton lit', 'son lit', 'aller au lit', 'bed', 'bedtime', 'go to bed'], dormir: ['dodo', 'faire dodo', 'sieste', 'faire la sieste', 'nap'],
  jouer: ['jouet', 'jouets', 'jeu', 'jeux', 'toy', 'toys', 'game', 'games'], calin: ['hug', 'hugs', 'calins'], bisou: ['bisous', 'bise', 'kiss', 'kisses'],
  aujourdhui: ['ce soir', 'ce matin', 'cet apres midi', 'cette apres midi', 'tonight', 'this morning', 'this afternoon', 'this evening'],
  apres: ['bientot', 'tout a l heure', 'plus tard', 'tout de suite apres', 'soon', 'later', 'afterwards', 'next'], maintenant: ['tout de suite', 'right now', 'right away'],
  manger: ['repas', 'dejeuner', 'diner', 'petit dejeuner', 'a table', 'lunch', 'dinner', 'breakfast', 'meal'], gouter: ['quatre heures'],
  toilettes: ['faire pipi', 'pee', 'poo', 'potty', 'loo'], bain: ['douche', 'shower', 'bath time', 'bathtime'], magasin: ['faire les courses', 'go shopping'],
  chaussures: ['baskets', 'sneakers', 'trainers'], manteau: ['blouson', 'veste', 'jacket'], ecole: ['nursery', 'daycare', 'kindergarten', 'preschool'],
  maison: ['chez nous', 'house'], parc: ['square'], colere: ['fache', 'fachee', 'mad'], peur: ['afraid', 'frightened'], fatigue: ['sleepy'], malade: ['ill', 'unwell'],
  beau: ['joli', 'jolie', 'pretty', 'lovely'], gentil: ['sage', 'nice', 'good boy', 'good girl'], grand: ['gros', 'grosse', 'large'], petit: ['small', 'tiny'],
  vite: ['depeche toi', 'depeche', 'quick', 'quickly', 'hurry', 'hurry up'], calme: ['calmement', 'calm down'], regard: ['watch'], regarder: ['watch tv', 'watching tv'],
  parler: ['dire', 'raconter', 'say', 'tell'], ranger: ['tidy', 'clean up', 'pick up'], telephoner: ['appeler', 'call'], asseoir: ['assis', 'assise', 'sit', 'sit down'],
  lever: ['debout', 'stand up'], maitresse: ['maitre', 'prof', 'professeur', 'instit'], chien: ['toutou', 'chiot', 'doggy', 'puppy'], chat: ['minou', 'chaton', 'kitty', 'kitten'],
  aller: ['gonna'], promener: ['balade', 'se promener', 'faire une balade'], content: ['heureux', 'heureuse', 'glad'], bon: ['delicieux', 'yummy', 'tasty'], doudou: ['peluche'],
};
/* Autres façons de dire les mots essentiels (« bobo » → J'ai mal, « done » → Fini) */
const CSYN = { mal: ['mal', 'bobo', 'douleur', 'hurt', 'hurts', 'pain', 'sore', 'ouch'], fini: ['fini', 'finie', 'termine', 'terminee', 'done', 'finished', 'all done'], encore: ['again', 'more'], aide: ['au secours'] };
/* Appli installée : le navigateur intégré affiche parfois un micro qui n'entend rien ; on passe par le module
   @capgo/capacitor-speech-recognition (service de reconnaissance vocale du téléphone). NatRec lui donne la même forme que
   le micro du navigateur (start, stop, abort, onresult, onerror, onend) : tout le reste du code est commun. */
const recogPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
const recog = () => (isNative() ? (recogPlugin() && !NAT.none ? NatRec : null) : window.SpeechRecognition || window.webkitSpeechRecognition || null);
const canListen = () => !!recog();
/* cur : le micro en cours ; busy : le téléphone n'a pas fini d'éteindre le précédent ; none : pas de reconnaissance vocale sur ce téléphone */
const NAT = { cur: null, busy: false, none: false, on: false };
const NAT_ERR = { NETWORK: 'network', NETWORK_TIMEOUT: 'network', INSUFFICIENT_PERMISSIONS: 'not-allowed', MICROPHONE_PERMISSION_DENIED: 'not-allowed', NO_MATCH: 'no-speech', SPEECH_TIMEOUT: 'no-speech', KAFASSISTANTERRORDOMAIN_1110: 'no-speech', UNKNOWN_12: 'language-not-supported', UNKNOWN_13: 'language-not-supported', UNSUPPORTED_LOCALE: 'language-not-supported' };
const natErr = (c) => NAT_ERR[c] || (navigator.onLine === false ? 'network' : String(c || 'err').toLowerCase());
function natInit() {
  const pl = recogPlugin();
  if (NAT.on || !isNative() || !pl) return;
  NAT.on = true;
  /* chaque écoute a un numéro : les nouvelles d'une ancienne écoute ne touchent pas à la suivante */
  const mine = (e) => { const c = NAT.cur; return c && e && c.sid != null && (e.sessionId === undefined || e.sessionId === c.sid) ? c : null; };
  const on = (n, fn) => { try { pl.addListener(n, fn); } catch (e) { logErr(e, 'micro'); } };
  on('listeningState', (e) => {
    if (e.state === 'startingListening') { if (NAT.cur && NAT.cur.sid == null) NAT.cur.sid = e.sessionId; return; }
    const c = mine(e); if (!c) return;
    if (e.state === 'started' && c.onstart) c.onstart();
    if (e.state === 'stopped') c.finish();
  });
  on('audioLevel', (e) => { const c = mine(e); if (c && !c.audio) { c.audio = true; if (c.onaudiostart) c.onaudiostart(); } });
  on('partialResults', (e) => { const c = mine(e); if (c && Array.isArray(e.matches) && e.matches.some((x) => String(x || '').trim())) c.heard(e.matches); });
  on('error', (e) => { const c = mine(e); if (c) c.fail(natErr(e.code)); });
  /* Android sans service de reconnaissance vocale : pas de bouton micro, on écrit la phrase */
  if (/Android/.test(navigator.userAgent) && pl.available) Promise.resolve().then(() => pl.available()).then((r) => { if (r && r.available === false) { NAT.none = true; if (S && !U.layer) render(); } }).catch(() => {});
}
class NatRec {
  start() {
    if (this.used) throw new Error('already started');
    this.used = true;
    const t0 = Date.now(), go = () => {
      if (this.dead) return;
      if (NAT.busy && Date.now() - t0 < 2000) { this.tm = setTimeout(go, 60); return; }
      NAT.cur = this; NAT.busy = true; this.live = true; this.wait(MIC.quiet);
      const no = (e) => { if (this.dead) return; micLog('module : ' + String((e && e.message) || e).slice(0, 60)); recogPlugin().forceStop({ timeout: 0 }).catch(() => {}); this.fail(/permission/i.test(String(e && e.message)) ? 'not-allowed' : natErr('START')); this.finish(); };
      Promise.resolve().then(() => recogPlugin().start({ language: this.lang, maxResults: this.maxAlternatives || 1, partialResults: true, popup: false })).catch(no);
    };
    go();
  }
  /* Questions (pas de texte en direct) : sur iPhone le module écoute sans fin, c'est donc ici qu'on repère le silence.
     Pour « Je parle », micGo s'en occupe. */
  wait(ms) { if (this.interimResults) return; clearTimeout(this.tm); this.tm = setTimeout(() => this.stop(), ms); }
  heard(alts) { this.last = alts; this.wait(MIC.pause); if (this.interimResults) this.emit(false); }
  emit(fin) { const r = this.last.map((x) => ({ transcript: String(x || ''), confidence: 0 })); r.isFinal = fin; if (this.onresult) this.onresult({ results: [r], resultIndex: 0 }); }
  fail(e) { if (!this.last && !this.err) { this.err = e; if (this.onerror) this.onerror({ error: e }); } }
  finish() {
    if (this.dead) return;
    this.dead = true; clearTimeout(this.tm);
    if (NAT.cur === this) { NAT.cur = null; NAT.busy = false; }
    if (this.last) this.emit(true);
    if (this.onend) this.onend();
  }
  /* déjà éteint (ou pas encore allumé) : on le dit tout de suite, sinon la phrase suivante attendrait pour rien */
  off() { setTimeout(() => { if (!this.dead) this.finish(); else if (this.onend) this.onend(); }, 0); }
  stop() { if (this.live && !this.dead) recogPlugin().stop().catch(() => {}); else this.off(); }
  abort() { if (this.live && !this.dead) recogPlugin().forceStop({ timeout: 0 }).catch(() => {}); else this.off(); }
}
/* Avant la première écoute dans l'appli installée : dire ce que devient la voix, puis demander le micro au téléphone.
   Sur le site, c'est le navigateur qui s'en charge. fn n'est lancé que si l'adulte a accepté et que l'écran est toujours là. */
async function micAllow(fn) {
  if (!isNative()) return fn();
  if (NAT.ask) return;
  NAT.ask = true;
  const lay = U.layer, tab = U.tab;
  try {
    if (!S.dictOk) {
      if (!(await ask(t('dict_why'), t('continue')))) return;
      S.dictOk = 1; save();
    }
    const pl = recogPlugin(); let r = await pl.checkPermissions();
    if (r.speechRecognition !== 'granted') r = await pl.requestPermissions();
    if (r.speechRecognition !== 'granted') return toast(t('listen_deny'), true);
    if (U.layer === lay && U.tab === tab && !document.hidden) fn();
  } catch (e) { micLog('autorisation : ' + String((e && e.message) || e).slice(0, 60)); toast(t('listen_stuck'), true); } finally { NAT.ask = false; }
}
function listenIndex() {
  const p = P(), key = [LANG(), p.id, p.custom.map((w) => w.id + ':' + label(w)).join('|'), Object.keys(p.hidden).filter((k) => p.hidden[k]).join('|')].join('#');
  if (U.lidx && U.lidx.k === key) return U.lidx;
  /* m : formes telles quelles ; m2 : les mêmes sans les petits mots (« wash my hands » → « wash hands »), pour « wash your hands » */
  const L = LANG(), skip = new Set(LSKIP[UIL()].split(' ')), m = new Map(), m2 = new Map();
  const add = (f, id) => {
    const k = normS(f || ''); if (!k) return;
    if (!m.has(k)) m.set(k, id);
    const c = k.split(' ').filter((x) => !skip.has(x)).join(' ');
    if (c && c !== k && !m2.has(c)) m2.set(c, id);
  };
  const ok = (w) => wordOk(w) && !p.hidden[w.id], ws = p.custom.concat(WORDS).filter((w) => ok(w) && w.cat !== 'small' && w.cat !== 'emo');
  const base = (w) => { const d = data(w) || {}; return [label(w), d.w, d.inf, d.v, d.p, d.m, d.av]; };
  LSKIPN[UIL()].forEach((f) => add(f, '-'));
  /* Ordre de priorité : noms des mots, puis autres façons de les dire, puis formes conjuguées (« au lit » = se coucher, « il lit » = lire) */
  ws.forEach((w) => base(w).forEach((f) => add(f, w.id)));
  CORE.forEach((c) => add(c[UIL()].w, 'core:' + c.id));
  ws.forEach((w) => (WSYN[w.id] || []).concat(LSYN[w.id] || []).forEach((f) => add(f, w.id)));
  Object.keys(CSYN).forEach((id) => CSYN[id].forEach((f) => add(f, 'core:' + id)));
  ws.forEach((w) => GRAMMAR.forms(w, L).forEach((f) => add(f, w.id)));
  /* Ressentis de la banque (fier, déçu…) : ils ont une image, on les montre aussi */
  WORDS.filter((w) => ok(w) && w.cat === 'emo').forEach((w) => base(w).concat(GRAMMAR.forms(w, L)).forEach((f) => add(f, w.id)));
  /* Petits mots : seulement la négation et les verbes (vouloir, faire…), après le vocabulaire */
  WORDS.filter((w) => ok(w) && w.cat === 'small').forEach((w) => {
    const d = data(w);
    if (w.id === 'sm_pas') (UIL() === 'fr' ? ['plus', 'jamais'] : ['never', 'can t', 'cannot', 'won t', 'isn t', 'aren t', 'wasn t']).forEach((f) => add(f, w.id));
    if (d.r === 'dont') ['didn t', 'doesn t'].forEach((f) => add(f, w.id));
    if (d.r === 'neg' || d.r === 'dont' || d.inf || d.v) [label(w)].concat(GRAMMAR.forms(Object.assign({}, w, { k: 'verb' }), L)).forEach((f) => add(f, w.id));
  });
  /* Formes des verbes à part : « il lit » = lire (pas le lit), « brosse-toi les dents » = se brosser (pas la brosse à dents) */
  const mv = new Map(), mv2 = new Map();
  ws.filter((w) => w.k === 'verb').forEach((w) => base(w).concat(GRAMMAR.forms(w, L)).forEach((f) => {
    const k = normS(f || ''); if (!k) return;
    if (!mv.has(k)) mv.set(k, w.id);
    const c = k.split(' ').filter((x) => !skip.has(x)).join(' ');
    if (c && !mv2.has(c)) mv2.set(c, w.id);
  }));
  U.lidx = { k: key, m, m2, skip, mv, mv2 };
  return U.lidx;
}
/* Verbe « aller » du futur proche (« on va manger ») : pas un déplacement, on ne le montre pas devant un autre verbe */
const LGO = new Set(['va', 'vais', 'vas', 'vont', 'going', 'gonna']);
function listenInf(x) {
  const w = x && x.id && word(x.id), d = w && data(w);
  if (!d || !(w.k === 'verb' || d.inf || d.v)) return false;
  const inf = normS(d.inf || d.v || '');
  return x.f === inf || inf.startsWith(x.f + ' ') || (/^(se|s|me|m|te|t)\s/.test(x.f) && inf === x.f.replace(/^\S+\s/, ''));
}
function listenParse(text) {
  const { m, m2, skip, mv, mv2 } = listenIndex(), fr = UIL() === 'fr';
  const SUBJ = new Set(fr ? ['je', 'j', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'ne', 'n'] : ['i', 'you', 'he', 'she', 'we', 'they', 'to']);
  const IMPV = new Set(fr ? ['toi', 'vous', 'moi', 'nous'] : []);
  /* Un nom trouvé alors que la place appelle un verbe (après « il », ou « …-toi ») : on prend le verbe s'il existe */
  const asVerb = (hit, i, used, map) => {
    const w = hit && hit !== '-' && !String(hit).startsWith('core:') && word(hit);
    if (!w || w.k === 'verb') return hit;
    if (!(i > 0 && SUBJ.has(toks[i - 1])) && !IMPV.has(toks[i + 1])) return hit;
    return map.get(map === mv ? toks.slice(i, i + used).join(' ') : toks.slice(i, i + used).filter((x) => !skip.has(x)).join(' ')) || hit;
  };
  const orig = String(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean), out = [];
  const toks = orig.map(normS).map((k) => (fr ? k : { wanna: 'want', gonna: 'going' }[k] || k));
  const one = (k) => m.get(k) || m2.get(k) || (k.length > 3 ? ['s', 'x', 'e', 'es'].map((e) => k.endsWith(e) && m.get(k.slice(0, -e.length))).find(Boolean) : null);
  for (let i = 0; i < toks.length;) {
    let hit = null, used = 0;
    /* 1. groupe de mots tel quel (« au lit », « s'il te plaît ») */
    for (let n = Math.min(4, toks.length - i); n >= 2 && !hit; n--) { hit = m.get(toks.slice(i, i + n).join(' ')); used = n; }
    /* 2. groupe sans les petits mots (« brosse-toi les dents » → « brosse dents ») */
    if (!hit && !skip.has(toks[i])) {
      const at = []; for (let j = i; j < toks.length && j < i + 7 && at.length < 4; j++) if (!skip.has(toks[j])) at.push(j);
      for (let n = at.length; n >= 2 && !hit; n--) { hit = m2.get(at.slice(0, n).map((j) => toks[j]).join(' ')); used = at[n - 1] - i + 1; }
      if (hit) hit = asVerb(hit, i, used, mv2);
    }
    /* 3. un seul mot (« ou » sans accent = le choix, pas la question « où ») */
    if (!hit && !skip.has(toks[i]) && !(fr && orig[i].toLowerCase() === 'ou')) { hit = one(toks[i]); used = 1; if (hit) hit = asVerb(hit, i, 1, mv); }
    if (hit) { if (hit !== '-' && (!out.length || out[out.length - 1].id !== hit)) out.push({ id: hit, f: toks.slice(i, i + used).join(' ') }); i += used; }
    else { if (!skip.has(toks[i]) && !(fr && toks[i] === 'ou')) out.push({ unk: orig[i].toLowerCase() }); i++; }
  }
  return out.filter((x, k) => !(x.id === 'aller' && LGO.has(x.f) && listenInf(out[k + 1])));
}
/* Parmi ce que le micro a pu entendre, garder la phrase dont l'appli connaît le plus de mots */
function listenBest(alts) {
  let best = '', sc = -1e9;
  alts.map((a) => String(a || '').trim()).filter(Boolean).forEach((a, i) => {
    const r = listenParse(a), s = r.filter((x) => !x.unk).length * 2 - r.filter((x) => x.unk).length - i * 0.1;
    if (s > sc) { sc = s; best = a; }
  });
  return best;
}
function listenTile(x) {
  if (x.unk) return `<button class="cell lt unk c-neutral" data-act="listenAdd" data-w="${esc(x.unk)}" aria-label="${esc(t('listen_add', { w: x.unk }))}"><span class="pic">${PICTO.txt(x.unk)}</span><span class="lbl">${esc(x.unk)}</span><span class="badge">${UI('plus')}</span></button>`;
  if (x.id.startsWith('core:')) { const c = CORE.find((y) => 'core:' + y.id === x.id); return `<button class="cell lt c-${c.col}" data-act="listenWord" data-say="${esc(c[UIL()].w)}"><span class="pic">${picFor(x.id, c.id)}</span><span class="lbl">${esc(c[UIL()].w)}</span></button>`; }
  const w = word(x.id);
  return w ? `<button class="cell lt c-${colOf(w)}" data-act="listenWord" data-say="${esc(label(w))}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(label(w))}</span></button>` : '';
}
function listenSheet() {
  const L = U.listen || (U.listen = { text: '', on: false }), res = L.text ? listenParse(L.text) : [];
  const mic = canListen() ? `<button class="btn primary big listen-mic${L.on ? ' on' : ''}" data-act="listenMic">${UI('mic')}<span>${t(L.on ? 'listen_on' : 'listen_tap')}</span></button>` : '';
  return `<div class="sheet-in"><div class="sheet-head"><h2>${t(mic ? 'hear' : 'hear_w')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <p class="muted">${t(mic ? 'listen_help' : 'listen_help_w')}</p>${mic}
    <form class="row" data-form="listen"><input id="listenIn" name="q" class="big-input" autocomplete="off" placeholder="${t(mic ? 'listen_ph' : 'listen_ph_w')}" aria-label="${t(mic ? 'listen_ph' : 'listen_ph_w')}" value="${esc(L.text)}"><button class="btn" type="submit">${t('listen_show')}</button></form>
    ${res.length ? `<div class="lrow" aria-live="polite">${res.map(listenTile).join('')}</div>
    <div class="row"><button class="btn primary" data-act="listenSay">${UI('speak')}<span>${t('speak')}</span></button></div>
    ${res.some((x) => x.unk) ? `<small class="muted">${t('listen_unk')}</small>` : ''}` : ''}
    ${MLOG.length ? `<details class="mic-log"><summary>${t('listen_log')}</summary><pre>${esc(micEnv() + '\n' + MLOG.slice(-25).join('\n'))}</pre></details>` : ''}</div>`;
}
function listenShow(text) { micOff(); U.listen.text = String(text || '').trim(); U.listen.on = false; refreshSheet(); }
/* Micro : une phrase, puis il s'arrête tout seul (fin de la phrase, silence, durée maximum).
   Il s'arrête aussi quand on ferme la fenêtre ou qu'on quitte l'appli (voir micAway).
   Pour pouvoir refaire une phrase : on l'arrête doucement (stop), on attend qu'il soit vraiment éteint (« end ») avant
   d'en rallumer un, on coupe la voix de l'appli avant d'écouter, et s'il ne démarre pas on réessaie une fois. */
/* attentes courtes (moins d'une seconde) : le téléphone garde le lien avec l'appui sur le bouton */
const MIC = { pause: 1500, quiet: 8000, max: 20000, wait: 900, quick: 2000 };
const MIC_HARD = ['not-allowed', 'service-not-allowed', 'network', 'language-not-supported'];
/* iPhone, iPad (Safari ou écran d'accueil) : à partir de la 2e dictée, le micro s'allume mais n'entend plus rien
   (bug connu de Safari, que seul un rechargement de la page répare). Donc, sur iPhone, chaque nouvelle dictée
   recharge la page et rouvre « Je parle » (ou Questions) avec le micro prêt (micReload, micResume). */
const iosWeb = () => !isNative() && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
/* Journal du micro (ce que fait le téléphone, pour comprendre un problème) : gardé le temps de la visite, jamais envoyé */
const MLOG = (() => { try { return JSON.parse(sessionStorage.getItem('jpat-miclog') || '[]'); } catch (e) { return []; } })();
function micLog(ev) {
  MLOG.push(new Date().toTimeString().slice(0, 8) + ' ' + ev);
  while (MLOG.length > 40) MLOG.shift();
  try { sessionStorage.setItem('jpat-miclog', JSON.stringify(MLOG)); } catch (e) { /* rien */ }
}
function micEnv() {
  const ua = navigator.userAgent, os = (ua.match(/(iPhone OS|CPU OS|Android) [\d_.]+/) || [''])[0].replace(/_/g, '.');
  const br = /CriOS/.test(ua) ? 'Chrome' : /FxiOS/.test(ua) ? 'Firefox' : /EdgiOS|Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '?';
  const home = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  return [os || navigator.platform, br, home ? 'écran d’accueil' : '', isNative() ? 'appli' : '', 'v' + APP_VERSION].filter(Boolean).join(' · ');
}
function micReload(kind) {
  /* on garde aussi la phrase en cours de l'enfant et l'endroit où il était */
  const toks = U.toks.map((x) => (x.w ? Object.assign({}, x, { w: null, wid: x.w.id }) : x));
  try { sessionStorage.setItem('jpat-micgo', JSON.stringify({ kind, text: (U.listen && U.listen.text) || '', q: (U.ask && U.ask.q) || '', toks, done: U.done, cat: U.cat, page: U.page, tab: U.tab, at: Date.now() })); } catch (e) { return false; }
  micLog('recharge la page (iPhone, iPad)');
  micOff(); saveNow(); location.reload();
  return true;
}
/* Après le rechargement : rouvrir là où on était, et allumer le micro tout de suite (sinon, il attend un appui) */
function micResume() {
  let g = null;
  try { g = JSON.parse(sessionStorage.getItem('jpat-micgo') || 'null'); sessionStorage.removeItem('jpat-micgo'); } catch (e) { return; }
  if (!g || Date.now() - g.at > 30000 || !S || !S.profiles || !S.profiles.length) return;
  micLog('page rechargée');
  U.toks = (g.toks || []).map((x) => (x.wid ? Object.assign({}, x, { w: word(x.wid), wid: undefined }) : x)).filter((x) => x.t !== 'w' || x.w);
  U.done = !!g.done; U.cat = g.cat || 'home'; U.page = g.page || {}; U.tab = g.tab || 'talk';
  render();
  if (g.kind === 'ask') { U.tab = 'ask'; if (g.q) U.ask.q = g.q; render(); return listen(true); }
  U.listen = { text: g.text || '', on: false };
  /* la page rechargée est déjà sur l'étape « fenêtre ouverte » de l'historique : ne pas en ajouter une (bouton retour) */
  openSheet(listenSheet);
  listenStart(true);
}
/* Éteindre un micro : stop, puis abort s'il n'a pas fini au bout de MIC.wait ; U.recOld tant qu'il n'est pas éteint */
function micRelease(r) {
  r.onresult = r.onerror = r.onstart = r.onaudiostart = r.onsoundstart = r.onspeechstart = null;
  U.recOld = r;
  const done = () => { clearTimeout(tm); r.onend = null; if (U.recOld === r) U.recOld = null; };
  const tm = setTimeout(() => { try { r.abort(); } catch (e) { /* déjà arrêté */ } done(); }, MIC.wait);
  r.onend = done;
  try { r.stop(); } catch (e) { done(); }
}
/* Lancer fn quand l'ancien micro est bien éteint (au plus MIC.wait) */
function micReady(fn) { if (U.recOld) { U.recT3 = setTimeout(() => micReady(fn), 60); return; } fn(); }
function micOff() {
  clearTimeout(U.recT1); clearTimeout(U.recT2); clearTimeout(U.recT3); clearTimeout(U.recT4); U.recT1 = U.recT2 = U.recT3 = U.recT4 = null;
  const r = U.rec; U.rec = null;
  if (r) micRelease(r);
  if (U.listening) { U.listening = false; const m = $('.mic'); if (m) m.classList.remove('on'); }
}
/* Fin de l'écoute : on coupe le micro et on montre ce qui a été entendu */
function micDone(err) {
  const L = U.listen;
  micOff();
  if (!L || !L.on) return;
  L.on = false;
  micLog('fin' + (err ? ' (' + err + ')' : '') + (L.heard ? ' : « ' + L.heard.slice(0, 40) + ' »' : ''));
  if (L.heard) return listenShow(L.heard);
  refreshSheet();
  if (L.auto && !L.alive) return toast(t('listen_ready'), true);
  const k = err === 'not-allowed' || err === 'service-not-allowed' ? 'listen_deny' : err === 'network' ? 'listen_net' : err === 'stuck' ? 'listen_stuck' : 'listen_err';
  /* le code de l'erreur (audio-capture…) aide à comprendre ce qui se passe sur un téléphone précis */
  toast(t(k) + (k === 'listen_err' && err && err !== 'no-speech' ? ' (' + err + ')' : ''), true);
}
function micAway() { if (U.rec || U.listening || (U.listen && U.listen.on)) { micOff(); if (U.listen && U.listen.on) { U.listen.on = false; refreshSheet(); } } }
document.addEventListener('visibilitychange', () => { if (document.hidden) micAway(); });
addEventListener('pagehide', micAway);
document.addEventListener('pause', micAway); /* appli installée (Capacitor) mise en arrière-plan */
function listenStart(auto) {
  const L = U.listen;
  if (L.on) return micDone();
  if (!auto && U.micUsed && iosWeb() && micReload('hear')) return;
  micOff();
  micLog(auto ? 'micro allumé tout seul' : 'appui sur le micro');
  /* la voix de l'appli et le micro ne vont pas ensemble (iPhone) : on coupe la voix, et on laisse un court temps si elle parlait */
  const talking = isNative() || ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending));
  stopSpeech();
  L.on = true; L.heard = ''; L.tries = 0; L.auto = !!auto; L.alive = false; L.logged = false; refreshSheet();
  U.recT2 = setTimeout(() => micDone(), MIC.max);
  if (talking) U.recT3 = setTimeout(() => micReady(micGo), 250); else micReady(micGo);
}
function micGo() {
  const L = U.listen;
  if (!L || !L.on) return;
  const R = recog(), rec = new R(), t0 = Date.now();
  let started = false, alive = false, err = '';
  /* le micro n'a pas vraiment démarré (aucun son, fini tout de suite) : on réessaie une fois avec un micro neuf */
  const quickFail = () => !alive && !L.heard && Date.now() - t0 < MIC.quick;
  const retry = () => { L.tries++; if (U.rec === rec) U.rec = null; micRelease(rec); clearTimeout(U.recT1); U.recT4 = null; micReady(micGo); };
  const failed = (e) => { micLog('raté (' + (e || '?') + ')'); if (L.tries < 1 && !L.auto && !MIC_HARD.includes(e)) return retry(); micDone(e || 'stuck'); };
  micLog('micro n° ' + ((U.micN = (U.micN || 0) + 1)) + (L.tries ? ' (nouvel essai)' : ''));
  rec.lang = ttsLang(LANG()); rec.continuous = false; rec.interimResults = true; rec.maxAlternatives = 5;
  rec.onstart = () => { started = true; U.micUsed = true; micLog('start'); };
  rec.onaudiostart = () => { started = alive = L.alive = true; U.micUsed = true; micLog('audiostart'); };
  rec.onsoundstart = () => micLog('son');
  rec.onspeechstart = () => micLog('voix');
  rec.onresult = (e) => {
    alive = L.alive = true;
    if (!L.logged) { L.logged = true; micLog('texte'); }
    /* toute la phrase (tous les morceaux), la meilleure version de chaque morceau ; affichée pendant qu'on parle */
    let txt = '', fin = true;
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i], alts = []; for (let j = 0; j < r.length; j++) alts.push(r[j].transcript);
      fin = fin && r.isFinal;
      txt += ' ' + (r.isFinal ? listenBest(alts) : String(alts[0] || '').trim());
    }
    L.heard = txt.trim();
    const inp = $('#listenIn'); if (inp) inp.value = L.heard;
    clearTimeout(U.recT1);
    if (fin && L.heard) return micDone();
    U.recT1 = setTimeout(() => micDone(), MIC.pause);
  };
  rec.onerror = (e) => { err = e.error || 'err'; micLog('erreur ' + err); if (MIC_HARD.includes(err)) return micDone(err); if (quickFail()) failed(err); };
  rec.onend = () => { if (U.rec !== rec) return; micLog('end'); if (quickFail()) return failed(err); micDone(err); };
  U.rec = rec;
  clearTimeout(U.recT1); U.recT1 = setTimeout(() => micDone(), MIC.quiet);
  /* s'il ne donne aucun signe de vie, il est bloqué : on réessaie */
  clearTimeout(U.recT4); U.recT4 = setTimeout(() => { if (U.rec === rec && !started && !alive) failed('stuck'); }, MIC.quick + 500);
  try { rec.start(); } catch (e) { failed('start'); }
}
function listenAdd(w) {
  const go = () => {
    U.listenBack = true; U.editWord = 'new'; U.pcat = 'mine';
    openSheet(() => wordForm());
    const i = $('.sheet-card input[name=w]'); if (i) { i.value = w; i.dispatchEvent(new Event('input', { bubbles: true })); }
  };
  if (Date.now() < U.unlockUntil || S.pinOff || !S.pin) return go();
  /* Ajouter un mot est réservé à l'adulte : le code est demandé par-dessus la fiche */
  U.pinThen = go; pinBuf = ''; openLayer('pin', pinPad(t('parents'), t('pin_enter')));
}
function painText() { return GRAMMAR.pain(Object.assign({ ten: P().painScale === 10 }, U.pain), LANG()); }
function viewBody() {
  const p = P(), ten = p.painScale === 10, sides = [['front', t('front')], ['back', t('back_side')], ['face', t('face')]];
  const segs = `<div class="seg wide" role="group" aria-label="${t('pain')}">${[['pain', t('pain')], ['sym', t('symptoms')]].map(([k, l]) => `<button class="${U.bodySeg === k ? 'on' : ''}" aria-pressed="${U.bodySeg === k}" data-act="bseg" data-seg="${k}">${l}</button>`).join('')}</div>`;
  if (U.bodySeg === 'sym') {
    return segs + `<div class="syms">${SYMPTOMS.map((s) => `<button class="cell c-${s.id === 'docteur' || s.id === 'medicament' ? 'yellow' : 'red'}" data-act="symptom" data-id="${s.id}"><span class="pic">${picFor('sym:' + s.id, s.id)}</span><span class="lbl">${esc(tx(s.w))}</span></button>`).join('')}</div>`;
  }
  const lv = ten ? [0, 2, 4, 6, 8, 10].map((n) => [n, ['p0', 'p1', 'p2', 'p2', 'pain', 'pain'][n / 2], String(n)]) : [[1, 'p1', t('pain1')], [2, 'p2', t('pain2')], [3, 'pain', t('pain3')]];
  return segs + `<button class="said" data-act="sayPain">${UI('speak')}<span>${esc(U.pain.z ? painText() : t('where_hurt'))}</span></button>
  <div class="body-area">
    <div class="seg" role="group" aria-label="${t('where_hurt')}">${sides.map(([k, l]) => `<button class="${U.side === k ? 'on' : ''}" aria-pressed="${U.side === k}" data-act="side" data-side="${k}">${l}</button>`).join('')}</div>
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
  return `<div class="seg wide" role="group" aria-label="${t('how_feel')}">${segs.map(([k, l]) => `<button class="${U.feelSeg === k ? 'on' : ''}" aria-pressed="${U.feelSeg === k}" data-act="fseg" data-seg="${k}">${l}</button>`).join('')}</div>${inner}`;
}
function feelChanged() {
  const it = emoItem(U.emo), txt = feelText();
  sayOut(txt, 'feel-say', { audio: U.emoLvl === 2 ? media('emo:' + U.emo).voice : null });
  const now = Date.now(), last = lastLog('feel');
  if (last && last.e === U.emo && now - last.t < 60000) Object.assign(last, { l: U.emoLvl, x: txt, lb: it && it.label });
  else logIt('feel', { e: U.emo, l: U.emoLvl, x: txt, lb: it && it.label });
  render();
}

/* ---------- Respirer : un cercle, une voix et un souffle à suivre ---------- */
const BR_PACE = { lent: [['in', 4], ['hold', 2], ['out', 6]], court: [['in', 3], ['hold', 1], ['out', 4]] };
const BR_TURNS = 5;
let brAudio = null;
/* Bruit de souffle fabriqué sur place (aucun fichier, marche hors ligne) : il monte quand on inspire, descend quand on souffle */
function brSound(kind, secs) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || kind === 'hold') return;
    if (!brAudio) {
      const ctx = new AC(), len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      brAudio = { ctx, buf };
    }
    const { ctx, buf } = brAudio, t0 = ctx.currentTime, up = kind === 'in';
    if (ctx.state === 'suspended') ctx.resume();
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(up ? 500 : 1100, t0); f.frequency.linearRampToValueAtTime(up ? 1300 : 350, t0 + secs);
    g.gain.setValueAtTime(0.0001, t0);
    if (up) { g.gain.linearRampToValueAtTime(0.35, t0 + secs * 0.8); g.gain.linearRampToValueAtTime(0.0001, t0 + secs); }
    else { g.gain.linearRampToValueAtTime(0.45, t0 + 0.4); g.gain.linearRampToValueAtTime(0.0001, t0 + secs); }
    src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t0); src.stop(t0 + secs + 0.05);
    U.brSrc = src;
  } catch (e) { /* pas de son : le cercle et le compte suffisent */ }
}
function brStopSound() { try { if (U.brSrc) U.brSrc.stop(); } catch (e) { /* déjà arrêté */ } U.brSrc = null; }
function breatheHTML() {
  const p = P(), pace = BR_PACE[p.brPace] ? p.brPace : 'lent', snd = p.brSound !== false;
  return `<div class="breathe" data-phase="in">
    <button class="btn ghost b-stop" data-act="closeLayer">${t('stop_breathe')}</button>
    <div class="b-stage"><div class="b-circle"></div><svg class="b-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="b-track" cx="50" cy="50" r="47"/><circle class="b-prog" cx="50" cy="50" r="47" pathLength="100"/></svg><p class="b-count" id="bCount" aria-hidden="true"></p></div>
    <p class="b-word" id="bWord" aria-live="polite">${t('in')}</p>
    <div class="b-turns" id="bTurns" aria-hidden="true">${'<i></i>'.repeat(BR_TURNS)}</div>
    <div class="b-done" hidden><p class="b-word">${t('breathe_done')}</p><div class="row"><button class="btn primary" data-act="breathe">${t('breathe_again')}</button><button class="btn" data-act="closeLayer">${t('close')}</button></div></div>
    <div class="b-opts"><button class="chip${snd ? ' on' : ''}" data-act="brSnd" aria-pressed="${snd}">${UI('speak')}<span>${t('breathe_sound')}</span></button>
      ${['lent', 'court'].map((k) => `<button class="chip${pace === k ? ' on' : ''}" data-act="brPace" data-v="${k}" aria-pressed="${pace === k}">${t('breathe_' + k)}</button>`).join('')}</div>
  </div>`;
}
function openBreathe() {
  clearTimeout(U.breT); brStopSound();
  if (U.layer === 'breathe') $('#layer .breathe').outerHTML = breatheHTML(); else openLayer('breathe', breatheHTML());
  const p = P(), steps = BR_PACE[p.brPace] || BR_PACE.lent;
  let phase = 0, n = 0, turn = 0;
  const tick = () => {
    if (U.layer !== 'breathe') return brStopSound();
    const el = $('.breathe'); if (!el) return;
    const [k, d] = steps[phase];
    if (n === 0) {
      el.dataset.phase = k; el.style.setProperty('--bd', d + 's');
      $('#bWord').textContent = t(k);
      const pr = $('.b-prog', el); pr.style.transition = 'none'; pr.style.strokeDashoffset = '100'; void pr.getBoundingClientRect(); pr.style.transition = '';
      if (P().brSound !== false) { say(t(k)); brSound(k, d); }
    }
    $('#bCount').textContent = String(d - n);
    $('.b-prog', el).style.strokeDashoffset = String(100 - (100 * (n + 1)) / d);
    n++;
    if (n >= d) {
      n = 0; phase = (phase + 1) % steps.length;
      if (phase === 0) {
        turn++; $$('#bTurns i').forEach((x, i) => x.classList.toggle('on', i < turn));
        if (turn >= BR_TURNS) { U.breT = setTimeout(() => { if (U.layer !== 'breathe') return; el.dataset.phase = 'done'; $('.b-done', el).hidden = false; if (P().brSound !== false) say(t('breathe_done')); }, 1000); return; }
      }
    }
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
  const items = dayItems(weekday()), d = new Date(), at = d.getHours() * 60 + d.getMinutes() - 30;
  /* Une activité commencée depuis une demi-heure ou plus est « maintenant » même si celles d'avant n'ont pas été cochées
     (sinon « Se réveiller » restait affiché le soir). Sans heure : l'ordre de la liste. */
  const from = items.reduce((k, it, i) => { const m = dayMin(it.t); return m !== null && m <= at && (k < 0 || m >= dayMin(items[k].t)) ? i : k; }, -1);
  const todo = (it, i) => i >= from && !p.dayDone.ids.includes(it.id), cur = items.findIndex(todo);
  return { p, items, cur, nxt: cur < 0 ? null : items.slice(cur + 1).find((it) => !p.dayDone.ids.includes(it.id)) || null };
}
const dayMin = (h) => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
const actLabel = (a) => { const x = ACTIVITIES[a] || {}; return (LANG() === 'en-GB' && x.gb) || x[UIL()] || a; };
const actIc = (a) => (ACTIVITIES[a] && ACTIVITIES[a].ic) || (PICTO.has(a) ? a : 'etoile');
const actPic = (a) => picFor('act:' + a, actIc(a));
const DAYS = () => t('days_short').split(',');
function viewDay() {
  if (U.edit) return viewDayEdit();
  const { p, items, cur, nxt } = dayState();
  if (!items.length) return `<p class="empty-note">${t('day_empty')}</p>`;
  const done = p.dayDone.ids.filter((id) => items.some((x) => x.id === id)).length, pct = Math.round((done / items.length) * 100);
  const dayName = t('days_full').split(',')[weekday()];
  const now = cur >= 0 ? items[cur] : null;
  const hero = now
    ? `<button class="now-card" data-act="sayDay"><span class="tag">${t('now')}${now.t ? ` · ${esc(now.t)}` : ''}</span><span class="pic">${actPic(now.a)}</span><span class="lbl">${esc(actLabel(now.a))}</span></button>
      <button class="btn primary big done-big" data-act="dayDone">${UI('check')}<span>${t('finished')}</span></button>
      ${nxt ? `<button class="next-row" data-act="sayDay"><span class="tag">${t('then')}</span><span class="pic">${actPic(nxt.a)}</span><b class="grow">${esc(actLabel(nxt.a))}</b><span class="time">${esc(nxt.t || '')}</span></button>` : ''}`
    : `<div class="day-done"><span class="pic big">${PICTO('bravo')}</span><p>${t('day_all_done')}</p><button class="btn" data-act="dayReset">${t('day_restart')}</button></div>`;
  const list = items.map((it, i) => {
    const dn = p.dayDone.ids.includes(it.id), st = dn ? 'past' : i === cur ? 'cur' : cur < 0 || i < cur ? 'miss' : 'todo';
    return `<li class="tl-it ${st}"><button class="tl-main" data-act="dayItemSay" data-id="${it.id}"><span class="tl-time">${esc(it.t || '')}</span><span class="pic">${actPic(it.a)}</span><span class="tl-lbl">${esc(actLabel(it.a))}</span>${st === 'cur' ? `<span class="tl-now">${t('now')}</span>` : dn ? `<span class="tl-ok">${UI('check')}</span>` : ''}</button>${dn ? `<button class="tl-undo" data-act="dayUndo" data-id="${it.id}" aria-label="${t('not_done')}" title="${t('not_done')}">${UI('repeat')}</button>` : ''}</li>`;
  }).join('');
  return `<div class="day2">
    <section class="day-hero">${hero}</section>
    <section class="day-list">
      <div class="day-head"><h3>${t('day_title')} · ${esc(dayName)}</h3><span class="prog-n">${t('day_progress', { a: done, b: items.length })}</span></div>
      <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${done}"><i style="width:${pct}%"></i></div>
      <ol class="tl">${list}</ol>
    </section>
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
  const { items, cur, nxt } = dayState();
  if (cur < 0) return;
  sayOut(t('now') + ' : ' + actLabel(items[cur].a) + '.' + (nxt ? ' ' + t('then') + ' : ' + actLabel(nxt.a) + '.' : ''), 'day');
}

/* ---------- Minuteur réglable ---------- */
const TCOLORS = ['#E5484D', '#F08A24', '#2E9447', '#3D7FE0', '#9A6AD6'];
const TCOLNAME = { '#E5484D': 'red', '#F08A24': 'orange', '#2E9447': 'green', '#3D7FE0': 'blue', '#9A6AD6': 'purple' };
function timerCfg() { const p = P(); p.timer = Object.assign({ min: 5, sec: 0, view: 'disk', color: TCOLORS[0], sound: 'chime', vib: true, warn: true, msg: '', next: '' }, p.timer || {}); if (!TCOLORS.includes(p.timer.color)) p.timer.color = TCOLORS[0]; return p.timer; }
const fmtDur = (s) => (s >= 60 ? Math.floor(s / 60) + ' ' + t('min') + (s % 60 ? ' ' + (s % 60) + ' s' : '') : s + ' s');
const segBtns = (act, val, opts) => `<div class="seg wide">${opts.map(([v, l]) => `<button class="${v === val ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`).join('')}</div>`;
const togRow = (k, on, l) => `<button class="tog-row" data-act="tTog" data-k="${k}" aria-pressed="${!!on}"><span class="grow">${l}</span><span class="sw${on ? ' on' : ''}"></span></button>`;
function timerSheet() {
  const c = timerCfg(), tot = c.min * 60 + c.sec;
  return `<div class="sheet-head"><span class="pic sm t-ic">${UI('timer')}</span><h2 class="grow">${t('timer')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <div class="t-dur"><button class="round-btn" data-act="tAdj" data-s="-60" aria-label="${t('t_less')}">${UI('down')}</button><b class="t-big">${fmtDur(tot)}</b><button class="round-btn" data-act="tAdj" data-s="60" aria-label="${t('t_more')}">${UI('up')}</button></div>
    <div class="chips-row center">${[1, 2, 3, 5, 10, 15, 20, 30].map((m) => `<button class="chip${tot === m * 60 ? ' on' : ''}" data-act="tSet" data-s="${m * 60}">${m} ${t('min')}</button>`).join('')}<button class="chip" data-act="tAdj" data-s="30">+ 30 s</button><button class="chip" data-act="tAdj" data-s="-30">− 30 s</button></div>
    <div class="field"><span>${t('t_after')}</span><div class="t-next">${[''].concat(Object.keys(ACTIVITIES)).map((x) => `<button class="ic-b${c.next === x ? ' on' : ''}" data-act="tNext" data-a="${x}" aria-label="${x ? esc(actLabel(x)) : t('none')}">${x ? actPic(x) : `<span class="none">${t('none')}</span>`}</button>`).join('')}</div></div>
    <label class="field"><span>${t('t_msg')}</span><input class="big-input" data-tcfg="msg" value="${esc(c.msg)}" placeholder="${t('timer_end')}"></label>
    <div class="field"><span>${t('t_view')}</span>${segBtns('tView', c.view, [['disk', t('t_disk')], ['bar', t('t_bar')], ['sand', t('t_sand')]])}</div>
    <div class="field"><span>${t('t_color')}</span><div class="swatches">${TCOLORS.map((col) => `<button class="sw-b${c.color === col ? ' on' : ''}" style="--c:${col}" data-act="tColor" data-c="${col}" aria-label="${t('cl_' + TCOLNAME[col])}" aria-pressed="${c.color === col}"></button>`).join('')}</div></div>
    <div class="field"><span>${t('t_sound')}</span>${segBtns('tSound', c.sound, [['chime', t('t_chime')], ['bell', t('t_bell')], ['none', t('off')]])}</div>
    <div class="card tog-card">${togRow('warn', c.warn, t('t_warn'))}${togRow('vib', c.vib, t('t_vib'))}</div>
    <button class="btn primary big" data-act="tGo" ${tot ? '' : 'disabled'}>${UI('play')}<span>${t('t_start')}</span></button>`;
}
function openTimer() { openSheet(timerSheet); }
function timerVisual(c, frac) {
  if (c.view === 'bar') return `<div class="t-barbox"><div class="t-barfill" id="tFill" style="width:${frac * 100}%;background:${c.color}"></div></div>`;
  if (c.view === 'sand') return `<div class="t-sand"><div class="t-sandfill" id="tFill" style="height:${frac * 100}%;background:${c.color}"></div></div>`;
  const C = 2 * Math.PI * 45;
  return `<svg viewBox="0 0 200 200" class="t-disk"><circle cx="100" cy="100" r="90" class="t-bg"/><circle cx="100" cy="100" r="45" class="t-fg" id="tArc" style="stroke:${c.color}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 100 100)"/></svg>`;
}
function timerRunHTML() {
  const c = timerCfg(), T = U.tm;
  return `<div class="timer-run">${c.next ? `<div class="t-then"><span>${t('then')}</span><span class="pic">${actPic(c.next)}</span><b>${esc(actLabel(c.next))}</b></div>` : ''}
    ${timerVisual(c, T.left / T.total)}<p class="t-left" id="tLeft"></p>
    <div class="row center"><button class="btn" data-act="tPause">${UI(T.paused ? 'play' : 'stopsq')}<span>${t(T.paused ? 't_resume' : 't_pause')}</span></button><button class="btn" data-act="tPlus">+ 1 ${t('min')}</button><button class="btn ghost" data-act="closeLayer">${t('stop')}</button></div></div>`;
}
function startTimer() {
  const c = timerCfg(), total = (c.min * 60 + c.sec) * 1000;
  if (!total) return;
  U.tm = { total, left: total, end: Date.now() + total, paused: false, warned: total <= 60000, done: false };
  openLayer('timer', timerRunHTML());
  timerTick();
}
function timerTick() {
  clearTimeout(U.timerT);
  if (U.layer !== 'timer' || !U.tm || U.tm.done) return;
  const c = timerCfg(), T = U.tm;
  if (!T.paused) T.left = Math.max(0, T.end - Date.now());
  const frac = T.left / T.total, arc = $('#tArc'), fill = $('#tFill');
  if (arc) arc.setAttribute('stroke-dashoffset', String(2 * Math.PI * 45 * (1 - frac)));
  if (fill) fill.style[c.view === 'sand' ? 'height' : 'width'] = frac * 100 + '%';
  const s = Math.ceil(T.left / 1000), el = $('#tLeft');
  if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  if (c.warn && !T.warned && T.left <= 60000) { T.warned = true; say(t('t_one_min')); }
  if (T.left <= 0) {
    T.done = true;
    if (c.sound === 'chime') chime(); else if (c.sound === 'bell') bell();
    if (c.vib) buzz([300, 150, 300, 150, 300]);
    const msg = (c.msg || t('timer_end')) + (c.next ? ' ' + t('now') + ' : ' + actLabel(c.next) + '.' : '');
    sayOut(msg, 'timer');
    if (el) el.textContent = c.msg || t('timer_end');
    return;
  }
  U.timerT = setTimeout(timerTick, 250);
}
function bell() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)();
    [784, 659, 523].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(A.destination); const s0 = A.currentTime + i * 0.45; g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.35, s0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 1.2); o.start(s0); o.stop(s0 + 1.3); });
  } catch (e) { /* pas de son */ }
}

/* ---------- Questions : l'adulte demande, l'enfant répond en images ---------- */
const norm = (s) => ' ' + normS(s) + ' ';
/* Change quand l'historique de la personne change : évite de tout recompter à chaque affichage ou à chaque lettre tapée */
const logKey = () => { const L = S.log, l = L[L.length - 1]; return [P().id, LANG(), L.length, l ? l.t : 0].join('|'); };
let WANTS = { k: null, n: {} };
function wantCounts() {
  if (WANTS.k === logKey()) return WANTS.n;
  const pid = P().id, said = new Map(), n = {};
  S.log.forEach((l) => { if (l.p === pid && l.k === 'say' && l.x) said.set(l.x, (said.get(l.x) || 0) + 1); });
  const ph = [...said].map(([x, c]) => [norm(x), c]), vu = [];
  WORDS.forEach((w) => { if (!['food', 'drink', 'thing', 'verb', 'place'].includes(w.k)) return; const L = norm(label(w)); let c = 0, f = -1; ph.forEach(([x, k], i) => { if (x.includes(L)) { c += k; if (f < 0) f = i; } }); if (c) vu.push([w.id, c, f]); });
  vu.sort((a, b) => a[2] - b[2]).forEach(([id, c]) => { n[id] = c; }); /* à égalité : le mot dit en premier, comme avant */
  WANTS = { k: logKey(), n };
  return n;
}
function frequentWants() {
  const n = wantCounts(), top = Object.keys(n).sort((a, b) => n[b] - n[a]).filter((i) => !P().hidden[i]).slice(0, 6);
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
  let ids = [];
  WORDS.concat(P().custom).forEach((w) => {
    if (['social', 'q', 'pron', 'conj', 'time'].includes(w.k) || P().hidden[w.id]) return;
    const d = GRAMMAR.data(w, LANG()) || {};
    const forms = [label(w), d.w, d.m, d.av, d.inf, d.v].filter(Boolean).map((x) => normS(x)).filter((x) => x.length > 1);
    if (forms.some((f) => q.includes(' ' + f + ' ') || q.includes(' ' + f + 's ')) && !ids.includes(w.id)) ids.push(w.id);
  });
  const raw = ' ' + String(text).toLowerCase().replace(/[^a-zà-ÿ'’ ]+/g, ' ') + ' ';
  const hasOr = / (ou|or) /.test(raw), hasWhere = / (où|where) /.test(raw), choice = hasOr || ids.length > 1;
  if (ctx === 'pain' && !ids.length) return hasWhere ? { set: 'pain' } : { set: 'yesno' };
  if (ctx === 'feel' && !ids.length) return { set: 'feel' };
  if (!ids.length && / (quoi|what) /.test(raw)) return { set: 'words', ids: frequentWants(), ctx: 'want' };
  if (ids.length === 1 && !choice) return { set: 'yesno' };
  /* ordre de la question ; sans le verbe quand on choisit entre des choses (« aller au parc ou à la piscine ») */
  const pos = (id) => { const w = word(id), d = GRAMMAR.data(w, LANG()) || {}; const f = [label(w), d.w, d.m, d.av, d.inf, d.v].filter(Boolean).map((x) => q.indexOf(' ' + normS(x))).filter((x) => x >= 0); return f.length ? Math.min(...f) : 1e4; };
  ids.sort((x, y) => pos(x) - pos(y));
  if (ids.some((i) => word(i).k !== 'verb') && ids.some((i) => word(i).k === 'verb')) ids = ids.filter((i) => word(i).k !== 'verb');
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
const QUICK_Q = [
  { id: 'qq_want', fr: 'Tu veux quoi ?', frv: 'Vous voulez quoi ?', en: 'What do you want?', set: 'want' },
  { id: 'qq_hurt', fr: 'Tu as mal ?', frv: 'Vous avez mal ?', en: 'Does it hurt?', set: 'yesno' },
  { id: 'qq_where', fr: 'Tu as mal où ?', frv: 'Vous avez mal où ?', en: 'Where does it hurt?', set: 'pain' },
  { id: 'qq_feel', fr: 'Comment tu te sens ?', frv: 'Comment vous sentez-vous ?', en: 'How do you feel?', set: 'feel' },
  { id: 'qq_hungry', fr: 'Tu as faim ?', frv: 'Vous avez faim ?', en: 'Are you hungry?', set: 'yesno' },
  { id: 'qq_toilet', fr: 'Tu veux aller aux toilettes ?', frv: 'Vous voulez aller aux toilettes ?', en: 'Do you need the toilet?', set: 'yesno' },
  { id: 'qq_play', fr: 'Tu veux jouer à quoi ?', frv: 'Vous voulez jouer à quoi ?', en: 'What do you want to play?', set: 'words', ids: ['jouer', 'ballon', 'tablette', 'regarder', 'dessiner', 'bulles'] },
  { id: 'qq_go', fr: 'Tu veux aller où ?', frv: 'Vous voulez aller où ?', en: 'Where do you want to go?', set: 'words', ids: ['dehors', 'parc', 'maison', 'chambre', 'piscine', 'magasin'] },
  { id: 'qq_who', fr: 'Qui veux-tu voir ?', frv: 'Qui voulez-vous voir ?', en: 'Who do you want to see?', set: 'words', ids: ['maman', 'papa', 'mamie', 'papi', 'frere', 'soeur'] },
  { id: 'qq_done', fr: 'Tu as fini ?', frv: 'Vous avez fini ?', en: 'Are you finished?', set: 'yesno' },
  { id: 'qq_more', fr: 'Tu en veux encore ?', frv: 'Vous en voulez encore ?', en: 'Do you want more?', set: 'yesno' },
  { id: 'qq_sleep', fr: 'Tu as bien dormi ?', frv: 'Vous avez bien dormi ?', en: 'Did you sleep well?', set: 'yesno' }
];
const quickList = () => QUICK_Q.filter((q) => U.edit || !P().askHidden[q.id]).map((q) => Object.assign({ q: (UIL() === 'fr' && P().vous && q.frv) || q[UIL()], builtin: 1 }, q)).concat(P().askSaved.map((s) => Object.assign({ set: s.ids && s.ids.length ? 'words' : 'yesno' }, s)));
function answersPreview(set, ids) {
  const mini = (h) => `<span class="mp">${h}</span>`;
  if (set === 'yesno') return mini(PICTO('oui')) + mini(PICTO('non'));
  if (set === 'feel') return mini(PICTO('content')) + mini(PICTO('triste')) + mini(PICTO('colere'));
  if (set === 'pain') return mini(PICTO('mal'));
  if (set === 'want') ids = frequentWants();
  return (ids || []).slice(0, 4).map((i) => (word(i) ? mini(pic(word(i))) : '')).join('');
}
function askPreviewHTML() {
  const A = U.ask, types = [['yesno', t('a_yesno')], ['words', t('a_images')], ['feel', t('a_feel')], ['pain', t('a_pain')]];
  const imgs = A.set === 'words' ? A.ids.map((i) => { const w = word(i); return w ? `<button class="ans-img" data-act="askRemoveImg" data-id="${i}" aria-label="${t('remove')} ${esc(label(w))}"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span><span class="x">${UI('clear')}</span></button>` : ''; }).join('') + `<button class="ans-img add" data-act="askAddImg">${UI('plus')}<span>${t('a_add')}</span></button>` : `<div class="ans-mini">${answersPreview(A.set, A.ids)}</div>`;
  return `<div class="seg wide ans-types">${types.map(([k, l]) => `<button type="button" class="${A.set === k || (k === 'words' && A.set === 'want') ? 'on' : ''}" data-act="askType" data-v="${k}">${l}</button>`).join('')}</div><div class="ans-prev">${imgs}</div>`;
}
function recentQA() {
  const pid = P().id, out = [];
  for (let i = S.log.length - 1; i >= 0 && out.length < 5; i--) { const l = S.log[i]; if (l.p === pid && l.k === 'qa') out.push(l); }
  return out;
}
function viewAsk() {
  const A = U.ask, name = esc(P().name);
  if (A.step === 'pick') {
    const ids = A.find ? findWords(A.find, true).filter((r) => !r.id.startsWith('st:')).map((r) => r.id) : catIds(A.pcat, true).filter((i) => !P().hidden[i]);
    return `<div class="ask pick">
      <div class="ask-bar"><button class="btn ghost" data-act="pickDone">${UI('left')}<span>${t('back')}</span></button><b class="grow">${t('pick_title', { n: name })}</b></div>
      <input class="big-input" id="pickFind" type="search" autocomplete="off" placeholder="${t('search_ph')}" value="${esc(A.find || '')}" aria-label="${t('search_ph')}">
      ${A.find ? '' : `<div class="pk-cats">${wordFolders().filter((c) => c.id !== 'who' && c.id !== 'link').map((c) => `<button class="chip${A.pcat === c.id ? ' on' : ''}" data-act="pickCat" data-id="${c.id}">${esc(c.name)}</button>`).join('')}</div>`}
      <div class="pk-words">${ids.map((i) => { const w = word(i); return w ? `<button class="pk-w${A.ids.includes(i) ? ' on' : ''}" data-act="pickWord" data-id="${i}"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span></button>` : ''; }).join('')}</div>
      <button class="btn primary big" data-act="pickDone">${UI('check')}<span>${t('pick_ok', { c: A.ids.length })}</span></button></div>`;
  }
  if (A.step === 'answer') {
    const ch = askChoices();
    const body = A.set === 'pain' ? `<div class="tog-body">${BODYMAP('front', null, null)}</div>` : `<div class="tog-grid n${Math.min(ch.length, 9)}">${ch.map(askCell).join('')}</div>`;
    return `<div class="ask answer">
      <div class="ask-bar"><button class="btn ghost sm" data-act="askBack">${UI('left')}<span>${t('other_q')}</span></button></div>
      <button class="ask-q" data-act="askSpeakQ"><span class="pic">${PICTO(A.set === 'pain' ? 'mal' : A.set === 'feel' ? 'content' : A.set === 'yesno' ? 'q_yesno' : 'q_choice')}</span><p class="grow">${esc(A.q || t({ yesno: 'q_yesno', feel: 'q_feel', pain: 'q_pain' }[A.set] || 'q_pick'))}</p>${UI('speak')}</button>
      ${body}</div>`;
  }
  if (A.step === 'result') {
    const ans = A.answer || {};
    return `<div class="ask result${A.flip ? ' flip' : ''}">
      <div class="res-card">${A.q ? `<span class="res-q">${esc(A.q)}</span>` : ''}<span class="res-who">${t('answered', { n: name })}</span>${ans.html ? `<span class="pic">${ans.html}</span>` : ''}<p class="res-text">${esc(ans.text || '')}</p></div>
      <div class="row center"><button class="btn" data-act="askRepeat">${UI('speak')}<span>${t('repeat')}</span></button><button class="btn" data-act="askFlip">${UI('flip')}<span>${t('turn_screen')}</span></button><button class="btn primary" data-act="askBack">${UI('ask')}<span>${t('new_q')}</span></button></div></div>`;
  }
  const qa = recentQA();
  return `<div class="ask home">
    <h2 class="ask-title">${t('ask_title', { n: name })}</h2>
    <form class="composer" data-form="ask">
      <div class="row nowrap">${recog() && P().listen !== false ? `<button type="button" class="mic${U.listening ? ' on' : ''}" data-act="listen" aria-label="${t('listen')}">${UI('mic')}</button>` : ''}<input id="askQ" name="q" autocomplete="off" placeholder="${t(recog() && P().listen !== false ? 'ask_ph2' : 'ask_ph3')}" value="${esc(A.q || '')}"></div>
      <span class="comp-l">${t('a_title', { n: name })}</span>
      <div id="askPrev">${askPreviewHTML()}</div>
      <div class="row"><button class="btn primary big grow" type="submit">${UI('ask')}<span>${t('ask_go')}</span></button><button type="button" class="btn" data-act="askKeep" aria-label="${t('ask_keep')}">${UI('star')}<span>${t('ask_keep')}</span></button></div>
    </form>
    <h3 class="sec-t">${t('ask_ready')}</h3>
    <div class="qq-list">${quickList().map((q) => `<button class="qq${q.builtin && P().askHidden[q.id] ? ' ghost' : ''}" data-act="askQuick" data-id="${q.id}"><span class="grow">${esc(q.q)}</span><span class="qq-ans">${answersPreview(q.set, q.ids)}</span>${q.builtin && P().askHidden[q.id] ? UI('eyeoff') : ''}</button>`).join('')}</div>
    ${qa.length ? `<h3 class="sec-t">${t('ask_last')}</h3><div class="qa-list">${qa.map((l) => `<div class="qa"><span class="qa-q">${esc(l.q || '…')}</span><b>${esc(l.x)}</b><small>${new Date(l.t).toLocaleTimeString(UIL() === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')}</div>` : ''}
  </div>`;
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
  answerDone(text, html);
}
function answerDone(text, html) {
  const A = U.ask;
  buzz(20);
  sayOut(text, 'say');
  logIt('qa', { q: A.q, x: text });
  A.answer = { text, html }; A.step = 'result'; A.flip = false;
  render();
}
function askGoNow() {
  const A = U.ask;
  if (A.set === 'words' && !A.ids.length) return toast(t('ask_need_img'));
  A.step = 'answer';
  render();
}
function listen(auto) {
  const SR = recog();
  if (!SR) return;
  if (U.listening) return micOff();
  if (!auto && U.micUsed && iosWeb() && micReload('ask')) return;
  micOff(); stopSpeech();
  micLog('Questions : ' + (auto ? 'micro allumé tout seul' : 'appui sur le micro'));
  U.listening = true; const m = $('.mic'); if (m) m.classList.add('on');
  micReady(() => listenAsk(auto));
}
function listenAsk(auto) {
  if (!U.listening) return;
  const R = recog(), r = new R();
  r.lang = ttsLang(LANG()); r.continuous = false; r.interimResults = false; r.maxAlternatives = 1;
  /* une question, puis le micro s'arrête (même s'il ne le fait pas tout seul, comme sur certains iPhone) */
  r.onstart = () => { U.micUsed = true; micLog('start'); };
  r.onaudiostart = () => { U.micUsed = true; r.alive = true; micLog('audiostart'); };
  r.onresult = (e) => { const txt = Array.from(e.results).map((x) => x[0].transcript).join(' ').trim(); micLog('texte : « ' + txt.slice(0, 40) + ' »'); micOff(); askText(txt); };
  r.onerror = (e) => { micLog('erreur ' + e.error); micOff(); if (e.error === 'not-allowed' && !(auto && !r.alive)) toast(t('mic_denied'), true); else if (auto && !r.alive) toast(t('listen_ready'), true); };
  r.onend = () => { micLog('end'); micOff(); };
  U.rec = r; U.recT2 = setTimeout(micOff, MIC.max);
  try { r.start(); } catch (e) { micOff(); }
}
function askText(txt) {
  const res = parseQuestion(txt);
  Object.assign(U.ask, { q: txt, set: res.set, ids: res.ids || [], ctx: res.ctx || 'want', manual: false });
  if (U.ask.step === 'home') { const i = $('#askQ'); if (i) i.value = txt; const pv = $('#askPrev'); if (pv) pv.innerHTML = askPreviewHTML(); }
}

/* ---------- Écrire ---------- */
const SEED = {
  fr: "je veux de l'eau. je veux manger. j'ai mal. j'ai besoin d'aide. je suis fatigué. je ne sais pas. merci beaucoup. s'il te plaît. je voudrais boire. je suis content. je n'aime pas ça. où est maman ? je peux sortir ? c'est bon. je t'aime. on peut parler plus tard ? j'ai besoin d'une pause. appelle le docteur. je veux rentrer à la maison. laisse-moi le temps. je ne comprends pas. tu peux répéter ?",
  en: "i want some water. i want to eat. it hurts. i need help. i'm tired. i don't know. thank you very much. please. i would like a drink. i'm happy. i don't like that. where is mom ? can i go out ? it's good. i love you. can we talk later ? i need a break. call the doctor. i want to go home. give me time. i don't understand. can you say that again ?"
};
function corpus() {
  if (CORPUS.k === logKey()) return CORPUS;
  const pid = P().id, c = S.log.filter((l) => l.p === pid && l.x && (l.k === 'say' || l.k === 'write')).map((l) => l.x.toLowerCase()).concat(SEED[UIL()].split(/(?<=[.?!])\s+/));
  const all = Object.create(null), split = c.map((s) => s.replace(/[.?!,]/g, ' ').split(/\s+/).filter(Boolean));
  split.forEach((ws) => ws.forEach((w) => { all[w] = (all[w] || 0) + 1; }));
  return (CORPUS = { k: logKey(), c, split, all });
}
let CORPUS = { k: null };
function predict(text) {
  const { c, split, all } = corpus(), low = text.toLowerCase(), words = low.split(/\s+/), partial = !/\s$/.test(text) && text.length > 0;
  const frag = partial ? words[words.length - 1] : '';
  const by = (o) => (a, b) => (o[b] || 0) - (o[a] || 0);
  const comp = frag ? Object.keys(all).filter((w) => w.startsWith(frag) && w !== frag).sort(by(all)).slice(0, 4) : [];
  const after = partial ? (all[frag] ? frag : null) : words.filter(Boolean).pop() || '';
  const nx = Object.create(null);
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

/* Un mot ou un dossier supprimé : on le retire de la phrase en cours et des listes du profil */
function purgeWords(ids) {
  const p = P(), gone = (id) => ids.includes(id);
  U.toks = U.toks.filter((x) => !(x.t === 'w' && x.w && gone(x.w.id)));
  p.core = (p.core || []).filter((x) => !(x.startsWith('w:') && gone(x.slice(2))));
  Object.keys(p.order || {}).forEach((k) => { if (Array.isArray(p.order[k])) p.order[k] = p.order[k].filter((x) => !gone(x)); });
  Object.keys(p.catOverride || {}).forEach((k) => { if (gone(k)) delete p.catOverride[k]; });
  if (p.hidden) ids.forEach((id) => { delete p.hidden[id]; });
  if (p.usage) ids.forEach((id) => { delete p.usage[id]; });
  const L = learnFill(p);
  ids.forEach((id) => { delete L.items['w:' + id]; delete p.coreSay['w:' + id]; });
  if (Array.isArray(L.set.focus)) L.set.focus = L.set.focus.filter((id) => !gone(id));
  purgeItems(p, ids.flatMap((id) => [id, 'core:w:' + id]));
  if (U.flash) U.flash = '';
}
/* ---------- Fenêtres (calques, feuilles) et retour système ---------- */
/* Accessibilité d'une fenêtre : rôle, nom, focus sur le conteneur (jamais sur un champ : pas de clavier tout seul) */
function layerA11y(name) {
  const root = $('#layer .sheet-card') || $('#layer .layer-in');
  if (!root) return null;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.tabIndex = -1;
  root.removeAttribute('aria-label'); root.removeAttribute('aria-labelledby');
  const fixed = { pin: 'parents', parent: 'parents', timer: 'timer', breathe: 'breathe', show: 'show' }[name];
  const h = !fixed && (root.querySelector('.ap') ? null : root.querySelector('h1, h2, h3'));
  if (fixed) root.setAttribute('aria-label', t(fixed));
  else if (root.querySelector('.ap')) root.setAttribute('aria-label', t('appearance'));
  else if (h) { h.id = 'layerTitle'; root.setAttribute('aria-labelledby', 'layerTitle'); }
  else root.setAttribute('aria-label', t('close'));
  return root;
}
function openLayer(name, html) {
  const was = U.layer;
  if (!was) { U.opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null; U.openerSel = openerSel(U.opener); }
  if (apOpen() && !html.includes('<div class="ap">')) { document.body.classList.remove('ap-open'); U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); }
  U.layer = name;
  $('#layer').innerHTML = `<div class="layer-in l-${name}">${html}</div>`;
  $('#layer').hidden = false;
  document.body.classList.add('has-layer');
  $('#app').inert = true;
  const root = layerA11y(name);
  if (root && !was) root.focus({ preventScroll: true });
  histSync();
}
/* Historique du navigateur : au plus UNE entrée « fenêtre » au-dessus de l'appli, et un seul mouvement à la fois.
   (Avant : fenêtres ouvertes et fermées très vite sur un appareil lent = deux retours de suite, et on quittait l'appli.) */
let histWait = 0, histOn = false;
function histSync() {
  if (histWait) return;
  const st = history.state && history.state.layer;
  try {
    if (U.layer) { if (!st) history.pushState({ layer: U.layer }, ''); else if (st !== U.layer) history.replaceState({ layer: U.layer }, ''); histOn = true; }
    else { histOn = false; if (st) { histWait = setTimeout(() => { histWait = 0; if (U.layer) histSync(); }, 1500); history.back(); } }
  } catch (e) { /* Safari limite le nombre de changements par minute : la fenêtre s'ouvre quand même */ }
}
window.addEventListener('popstate', () => {
  if (histWait || (U.layer && !histOn)) { clearTimeout(histWait); histWait = 0; return histSync(); } /* notre propre retour est arrivé */
  if (U.layer) closeLayer(true); else histSync();
});
function openSheet(fn) {
  U.sheet = fn;
  openLayer('sheet', `<div class="sheet-card" role="dialog" aria-modal="true">${fn()}</div>`);
}
function refreshSheet() { if (U.layer === 'sheet' && U.sheet) { $('.sheet-card').innerHTML = U.sheet(); layerA11y('sheet'); } }
function refreshAny() { if (U.layer === 'parent') renderParent(); else if (U.layer === 'sheet') { refreshSheet(); render(); } else render(); }
function closeLayer(fromPop) {
  if (!U.layer) return;
  U.listenBack = false;
  clearTimeout(U.breT); clearTimeout(U.timerT);
  if (U.recorder && U.recorder.state === 'recording') U.recorder.stop();
  micOff(); if (U.listen) U.listen.on = false;
  if (U.layer === 'pin') U.pinThen = null;
  U.layer = null; U.sheet = null;
  $('#layer').innerHTML = ''; $('#layer').hidden = true;
  $('#app').inert = false;
  document.body.classList.remove('has-layer');
  if (apOpen()) { document.body.classList.remove('ap-open'); U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); }
  histOn = false;
  if (fromPop !== true) setTimeout(histSync, 0); /* une fenêtre qui en remplace une autre tout de suite garde la même entrée */
  render();
  /* l'écran a pu être redessiné : on retrouve le même bouton par son id ou ses data-… */
  let op = U.opener; const sel = U.openerSel; U.opener = null; U.openerSel = '';
  if (op && !op.isConnected && sel) { try { op = document.querySelector(sel); } catch (e) { op = null; } }
  if (op && op.isConnected && !op.closest('[inert]') && op.focus) op.focus({ preventScroll: true });
}
/* Sélecteur qui retrouve un bouton après un nouveau rendu de l'écran */
function openerSel(el) {
  if (!el || !el.getAttribute) return '';
  if (el.id) return '#' + CSS.escape(el.id);
  const at = ['data-act', 'data-do', 'data-id', 'data-v', 'data-tab', 'data-hold'].filter((a) => el.hasAttribute(a));
  return at.length ? el.tagName.toLowerCase() + at.map((a) => `[${a}="${CSS.escape(el.getAttribute(a))}"]`).join('') : '';
}
/* Bouton ou geste « Retour » d'Android (appli installée, module App) : un pas en arrière dans l'appli.
   Fenêtre → modification → exercice, livre ou question → dossier → 1er onglet → « Appuyez encore pour quitter ».
   Renvoie ce qui a été fait (pour les tests). */
let backAt = 0;
function goBack() {
  const quit = () => { const A = window.Capacitor.Plugins.App; if (A && A.minimizeApp) A.minimizeApp(); return 'quit'; };
  const dlg = $('.dlg [data-r="0"]');
  if (dlg) { dlg.click(); return 'question'; }
  if (typeof payOn === 'function' && payOn()) return quit();
  if (!S) { if (U.onb.step > 0) { U.onb.step--; renderOnb(); return 'accueil'; } return quit(); }
  if (U.layer === 'parent' && (U.editProfile || U.editWord)) { U.editProfile = null; U.editWord = null; renderParent(); return 'fiche'; }
  if (U.layer === 'parent' && U.psec && !wide()) { U.psec = null; renderParent(); return 'rubrique'; }
  if (U.layer) { closeLayer(); return 'fenêtre'; }
  if (U.edit) { ACT.editDone(); return 'modification'; }
  if (U.tab === 'learn' && U.L) { if (U.L.book || U.L.done) ACT.lhomeL(); else ACT.lstop(); return 'exercice'; }
  if (U.tab === 'ask' && U.ask.step !== 'home') { ACT.askBack(); return 'questions'; }
  if (U.tab === 'talk' && U.cat !== 'home') { U.cat = 'home'; U.spot = null; render(); return 'dossier'; }
  const first = P().tabs[0];
  if (U.tab !== first) { U.tab = first; U.cat = 'home'; U.flash = ''; render(); return 'onglet'; }
  if (Date.now() - backAt < 3000) { backAt = 0; $('#toast').classList.remove('show'); return quit(); }
  backAt = Date.now(); toast(t('back_again')); return 'prévenu';
}
function backInit() {
  const A = isNative() && window.Capacitor.Plugins.App;
  if (A && A.addListener) try { A.addListener('backButton', goBack); } catch (e) { /* pas de bouton retour (iPhone) */ }
}
/* Apparence : toucher l'écran au-dessus du panneau le ferme */
document.addEventListener('click', (e) => { if (apOpen() && U.layer === 'sheet' && e.target.classList && e.target.classList.contains('l-sheet')) closeLayer(); });

/* ---------- Modification sur place (adulte) ---------- */
const MOVE = (arr, id, d) => { const i = arr.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; };
function mediaButtons(key) {
  const m = media(key);
  return `<div class="row"><label class="btn">${UI('cam')}<span>${t(m.photo ? 'photo_change' : 'photo_add')}</span><input type="file" accept="image/*" data-photo="${esc(key)}" hidden></label>
    ${m.photo ? `<button class="btn ghost" data-act="mDel" data-k="${esc(key)}" data-kind="photo">${UI('clear')}<span>${t('photo_del')}</span></button>` : ''}</div>
    <div class="row"><button class="btn${U.recFor === key ? ' rec' : ''}" data-act="mRec" data-k="${esc(key)}">${UI(U.recFor === key ? 'stopsq' : 'mic')}<span>${t(U.recFor === key ? 'rec_stop' : m.voice ? 'rec_again' : 'record')}</span></button>
    ${m.voice ? `<button class="btn ghost" data-act="mPlay" data-k="${esc(key)}">${UI('play')}<span>${t('play')}</span></button><button class="btn ghost" data-act="mDel" data-k="${esc(key)}" data-kind="voice">${UI('trash')}<span>${t('voice_del')}</span></button>` : ''}</div>`;
}
function photoBtn(key) {
  const m = media(key);
  return `<label class="btn">${UI('cam')}<span>${t(m.photo ? 'photo_change' : 'photo_add')}</span><input type="file" accept="image/*" data-photo="${esc(key)}" hidden></label>${m.photo ? `<button class="btn ghost" data-act="mDel" data-k="${esc(key)}" data-kind="photo">${UI('clear')}<span>${t('photo_del')}</span></button>` : ''}`;
}
function sheetHead(html, title) {
  return `<div class="sheet-head"><span class="pic sm">${html}</span><h2 class="grow">${esc(title)}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>`;
}
function wordSheet(id) {
  return () => {
    const core = id.startsWith('core:'), c = core && CORE.find((x) => 'core:' + x.id === id), w = !core && word(id), hid = P().hidden[id];
    return sheetHead(core ? picFor(id, c.id) : pic(w), core ? c[UIL()].w : label(w)) +
      (core ? `<p class="muted">${t('core_locked')}</p>` : `<button class="btn" data-act="eHide" data-id="${esc(id)}">${UI(hid ? 'eye' : 'eyeoff')}<span>${t(hid ? 'show_word' : 'hide_word')}</span></button>`) +
      (core ? '' : `<label class="field"><span>${t('in_folder')}</span><select data-wcat="${esc(id)}">${wordFolders().map((f) => `<option value="${f.id}" ${effCat(w) === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
        <div class="row"><button class="btn" data-act="wMove" data-id="${esc(id)}" data-d="-1">${UI('prev')}<span>${t('move_before')}</span></button><button class="btn" data-act="wMove" data-id="${esc(id)}" data-d="1"><span>${t('move_after')}</span>${UI('next')}</button></div>`) +
      `<button class="btn" data-act="icOpen" data-k="${esc(id)}">${UI('grid')}<span>${t('change_picto')}</span></button>` +
      (w && w.custom ? detEdit(w) : '') + (w ? pronField(labelRaw(w)) : '') +
      mediaButtons(id) + (w && w.custom ? `<button class="btn danger" data-act="eDelWord" data-id="${esc(id)}">${UI('trash')}<span>${t('delete')}</span></button>` : '');
  };
}
function pronField(lbl) {
  return `<label class="field"><span>${t('pron_l')}</span><input class="big-input" data-pron="${esc(lbl)}" value="${esc((P().pron || {})[lbl] || '')}" maxlength="60" autocomplete="off" placeholder="${t('pron_ph')}"><small>${t('pron_field_help')}</small></label>`;
}
function listSheet(kind, id) {
  return () => {
    const isEmo = kind === 'emo', it = isEmo ? emoItem(id) : needItem(id), arr = isEmo ? P().emos : P().needs;
    if (!it) return '';
    return sheetHead(it.html, it.label) +
      `<div class="row"><button class="btn" data-act="eMove" data-kind="${kind}" data-id="${id}" data-d="-1" ${arr.indexOf(id) ? '' : 'disabled'}>${UI('prev')}<span>${t('move_before')}</span></button><button class="btn" data-act="eMove" data-kind="${kind}" data-id="${id}" data-d="1" ${arr.indexOf(id) < arr.length - 1 ? '' : 'disabled'}><span>${t('move_after')}</span>${UI('next')}</button></div>` +
      `<button class="btn" data-act="icOpen" data-k="${kind}:${id}">${UI('grid')}<span>${t('change_picto')}</span></button>` +
      mediaButtons(kind + ':' + id) +
      `<button class="btn${it.custom ? '' : ' danger'}" data-act="eRemove" data-kind="${kind}" data-id="${id}">${UI('eyeoff')}<span>${t('remove_from_screen')}</span></button>` +
      (it.custom ? `<button class="btn danger" data-act="eDelItem" data-kind="${kind}" data-id="${id}">${UI('trash')}<span>${t('delete')}</span></button>` : '');
  };
}
function bankSheet(kind) {
  return () => {
    const isEmo = kind === 'emo', p = P(), have = isEmo ? p.emos : p.needs;
    const mine = (isEmo ? p.emoCustom : p.needCustom).map((x) => x.id);
    const bank = (isEmo ? EMOTIONS.concat(EMO_BANK) : NEEDS.map((n) => n.id)).concat(mine).filter((x) => !have.includes(x)).map(isEmo ? emoItem : needItem);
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
function starterSheet(id) {
  return () => {
    const s = STARTERS.find((x) => x.id === id);
    return sheetHead(picFor('st:' + id, 'st_' + id), s[UIL()]) + `<p class="muted">${t('starter_locked')}</p>
      <button class="btn" data-act="icOpen" data-k="st:${id}">${UI('grid')}<span>${t('change_picto')}</span></button>${mediaButtons('st:' + id)}`;
  };
}
function quickSheet(id) {
  return () => {
    const q = quickList().find((x) => x.id === id);
    if (!q) return '';
    const hid = P().askHidden[id];
    return `<div class="sheet-head"><h2 class="grow">${esc(q.q)}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
      <div class="ans-mini">${answersPreview(q.set, q.ids)}</div>` +
      (q.builtin ? `<button class="btn" data-act="askHide" data-id="${id}">${UI(hid ? 'eye' : 'eyeoff')}<span>${t(hid ? 'show_word' : 'hide_word')}</span></button>`
        : `<button class="btn danger" data-act="askDel" data-id="${id}">${UI('trash')}<span>${t('delete')}</span></button>`);
  };
}
/* Mots essentiels : feuille d'un mot, ajout, remplacement */
function coreSheet(id) {
  return () => {
    const it = coreItem(id), arr = P().core;
    if (!it) return '';
    return sheetHead(it.html, it.label) +
      `<label class="field"><span>${t('core_say')}</span><input class="big-input" data-coresay="${esc(id)}" value="${esc(it.say)}"></label>
      <button class="btn" data-act="coreReplace" data-id="${esc(id)}">${UI('flip')}<span>${t('core_replace')}</span></button>
      <div class="row"><button class="btn" data-act="coreMove" data-id="${esc(id)}" data-d="-1" ${arr.indexOf(id) ? '' : 'disabled'}>${UI('up')}<span>${t('up')}</span></button><button class="btn" data-act="coreMove" data-id="${esc(id)}" data-d="1" ${arr.indexOf(id) < arr.length - 1 ? '' : 'disabled'}>${UI('down')}<span>${t('down')}</span></button></div>
      <button class="btn" data-act="icOpen" data-k="core:${esc(id)}">${UI('grid')}<span>${t('change_picto')}</span></button>
      ${mediaButtons('core:' + id)}
      <button class="btn${id.startsWith('cc_') ? '' : ' danger'}" data-act="coreRemove" data-id="${esc(id)}" ${arr.length > 4 ? '' : 'disabled'}>${UI(id.startsWith('cc_') ? 'eyeoff' : 'trash')}<span>${t('core_remove')}</span></button>
      ${id.startsWith('cc_') ? `<button class="btn danger" data-act="coreDel" data-id="${esc(id)}" ${arr.length > 4 ? '' : 'disabled'}>${UI('trash')}<span>${t('delete')}</span></button>` : ''}
      ${arr.length > 4 ? '' : `<small class="muted">${t('core_min')}</small>`}`;
  };
}
const CORE_SUGGEST = ['jsp', 'attends', 'merci', 'svp', 'regarde', 'daccord', 'peutetre', 'letemps', 'comprendspas', 'calin', 'eau', 'maman', 'papa', 'jouer', 'dormir', 'manger', 'boire'];
function corePickSheet(replace) {
  return () => {
    const have = P().core, q = U.coreFind || '';
    const base = CORE.concat(P().coreCustom).map((c) => c.id).filter((x) => !have.includes(x));
    const words = (q ? findWords(q, true).filter((r) => !r.id.startsWith('st:')).map((r) => r.id) : CORE_SUGGEST).map((i) => 'w:' + i).filter((x) => !have.includes(x) && word(x.slice(2)));
    const btn = (id) => { const it = coreItem(id); return it ? `<button class="act" data-act="coreSet" data-id="${esc(id)}" data-r="${esc(replace || '')}"><span class="pic">${it.html}</span><span>${esc(it.label)}</span></button>` : ''; };
    return `<div class="sheet-head"><h2 class="grow">${t(replace ? 'core_replace' : 'core_add')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
      ${base.length ? `<h3>${t('core_words')}</h3><div class="act-grid">${base.map(btn).join('')}</div>` : ''}
      <h3>${t('core_any')}</h3><input id="coreFind" class="big-input" type="search" autocomplete="off" placeholder="${t('search_ph')}" value="${esc(q)}">
      <div class="act-grid" id="coreRes">${words.map(btn).join('')}</div>
      <form class="card form" data-form="coreNew" data-r="${esc(replace || '')}"><h3>${t('core_create')}</h3>
        <label class="field"><span>${t('word_label')}</span><input name="w" required maxlength="20" autocomplete="off"></label>
        <label class="field"><span>${t('sentence_said')}</span><input name="say" required maxlength="80" autocomplete="off"></label>
        <button class="btn primary" type="submit">${t('save')}</button></form>`;
  };
}
/* Dossiers : feuille d'un dossier, création */
const FCOLS = ['yellow', 'green', 'blue', 'orange', 'pink', 'purple', 'neutral'];
function folderSheet(id) {
  return () => {
    const f = folder(id), ord = homeOrderIds(), hid = P().catHidden[id];
    if (!f) return '';
    return sheetHead(picFor('cat:' + id, f.ic), f.name) +
      `<button class="btn primary" data-act="folderOpen" data-id="${id}">${UI('next')}<span>${t('folder_open')}</span></button>
      <div class="field"><span>${t('folder_img')}</span><div class="row"><button class="btn" data-act="icOpen" data-k="cat:${id}">${UI('grid')}<span>${t('change_picto')}</span></button>${photoBtn('cat:' + id)}</div><small>${t('folder_img_help')}</small></div>
      ${id === 'start' || id === 'saved' ? '' : `<label class="field"><span>${t('folder_name')}</span><input class="big-input" data-fname="${id}" value="${esc(f.name)}"></label>`}
      ${f.custom ? `<div class="field"><span>${t('color')}</span><div class="swatches">${FCOLS.map((c) => `<button class="sw-b c-${c}${f.col === c ? ' on' : ''}" style="--c:var(--edge)" data-act="folderCol" data-id="${id}" data-c="${c}" aria-label="${t('cl_' + c)}" aria-pressed="${f.col === c}"></button>`).join('')}</div></div>` : ''}
      <div class="row"><button class="btn" data-act="folderMove" data-id="${id}" data-d="-1" ${ord.indexOf(id) ? '' : 'disabled'}>${UI('prev')}<span>${t('move_before')}</span></button><button class="btn" data-act="folderMove" data-id="${id}" data-d="1" ${ord.indexOf(id) < ord.length - 1 ? '' : 'disabled'}><span>${t('move_after')}</span>${UI('next')}</button></div>
      ${f.custom ? `<button class="btn danger" data-act="folderDel" data-id="${id}">${UI('trash')}<span>${t('folder_del')}</span></button>` : `<button class="btn" data-act="folderHide" data-id="${id}">${UI(hid ? 'eye' : 'eyeoff')}<span>${t(hid ? 'folder_show' : 'folder_hide')}</span></button>`}`;
  };
}
function folderNewSheet() {
  return `<div class="sheet-head"><h2 class="grow">${t('folder_new')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <form class="card form" data-form="folderNew"><label class="field"><span>${t('folder_name')}</span><input name="name" required maxlength="24" autocomplete="off" data-fprev placeholder="${t('folder_ph')}"></label>
      <div class="field"><span>${t('picto')}</span><input type="hidden" name="ic" value="etoile"><div class="ic-grid" id="fIcSug"><p class="muted">${t('picto_type')}</p></div>
        <details><summary>${t('all_pictos')}</summary><div class="ic-grid">${pictoGrid(ALL_PICTOS(), 'icChoose')}</div></details></div>
      <div class="field"><span>${t('color')}</span><input type="hidden" name="col" value="neutral"><div class="swatches">${FCOLS.map((c) => `<button type="button" class="sw-b c-${c}${c === 'neutral' ? ' on' : ''}" style="--c:var(--edge)" data-act="fColPick" data-c="${c}" aria-label="${t('cl_' + c)}" aria-pressed="${c === 'neutral'}"></button>`).join('')}</div></div>
      <button class="btn primary big" type="submit">${t('save')}</button><small class="muted">${t('folder_help')}</small></form>`;
}
function dayAddSheet() {
  return `<div class="sheet-head"><h2 class="grow">${t('choose_activity')}</h2><button class="ib" data-act="closeLayer" aria-label="${t('close')}">${UI('clear')}</button></div>
    <div class="act-grid">${Object.keys(ACTIVITIES).map((a) => `<button class="act" data-act="dadd" data-a="${a}"><span class="pic">${actPic(a)}</span><span>${esc(actLabel(a))}</span></button>`).join('')}</div>`;
}

/* ---------- Pictogrammes : suggestions par mot et liste complète ---------- */
let PIDX = null;
/* Pictogrammes sans mot dans le vocabulaire : mots-clés pour les proposer quand l'adulte crée un mot */
const PICTO_KW = {"chevre": ["chèvre", "goat"], "poule": ["poule", "poulette", "hen", "chicken"], "ane": ["âne", "donkey"], "souris": ["souris", "mouse"], "tortue": ["tortue", "turtle", "tortoise"], "ours": ["ours", "nounours", "bear", "teddy"], "singe": ["singe", "monkey"], "elephant": ["éléphant", "elephant"], "girafe": ["girafe", "giraffe"], "serpent": ["serpent", "snake"], "grenouille": ["grenouille", "frog"], "abeille": ["abeille", "bee"], "papillon": ["papillon", "butterfly"], "escargot": ["escargot", "snail"], "tomate": ["tomate", "tomato"], "poire": ["poire", "pear"], "raisin": ["raisin", "raisins", "grapes"], "cerise": ["cerise", "cerises", "cherry", "cherries"], "orangef": ["orange fruit", "clémentine", "mandarine", "clementine"], "salade": ["salade", "légumes", "salad", "lettuce"], "glace": ["glace", "ice cream"], "jambon": ["jambon", "ham"], "viande": ["viande", "steak", "meat"], "saucisse": ["saucisse", "saucisson", "sausage", "hot dog"], "sandwich": ["sandwich", "tartine"], "crepe": ["crêpe", "crêpes", "pancake", "pancakes"], "compote": ["compote", "purée", "applesauce", "puree"], "lit": ["lit", "bed"], "table": ["table"], "chaise": ["chaise", "chair"], "porte": ["porte", "door"], "fenetre": ["fenêtre", "window"], "cle": ["clé", "clef", "key"], "sac": ["sac", "cartable", "sac à dos", "bag", "backpack", "schoolbag"], "colle": ["colle", "glue"], "ordinateur": ["ordinateur", "ordi", "computer", "laptop"], "savon": ["savon", "soap"], "serviette": ["serviette", "towel"], "couche": ["couche", "nappy", "diaper"], "biberon": ["biberon", "bottle", "baby bottle"], "tetine": ["tétine", "sucette", "pacifier", "dummy"], "robe": ["robe", "dress"], "jupe": ["jupe", "skirt"], "bottes": ["bottes", "botte", "boots"], "gants": ["gants", "moufles", "gloves", "mittens"], "echarpe": ["écharpe", "scarf"], "chapeau": ["chapeau", "casquette", "hat", "cap"], "parapluie": ["parapluie", "umbrella"], "fleur": ["fleur", "fleurs", "flower"], "arbre": ["arbre", "tree"], "lune": ["lune", "nuit", "moon", "night"], "nuage": ["nuage", "cloud"], "neige": ["neige", "flocon", "snow"], "train": ["train"], "avion": ["avion", "plane", "airplane"], "bus": ["bus", "car scolaire", "autobus", "school bus"], "bateau": ["bateau", "boat"], "trottinette": ["trottinette", "scooter"], "toboggan": ["toboggan", "slide"], "balancoire": ["balançoire", "swing"], "cadeau": ["cadeau", "gift", "present"], "anniversaire": ["anniversaire", "fête", "birthday", "party"], "foot": ["foot", "football", "match", "soccer", "ballon de foot"], "police": ["police", "policier", "policière", "gendarme", "police officer"], "pompier": ["pompier", "pompiers", "firefighter", "fireman"], "moto": ["moto", "scooter", "motorbike", "motorcycle"], "burger": ["mcdo", "macdo", "fast-food", "fast food", "burger king", "quick"], "cinema": ["cinéma", "ciné", "popcorn", "film"], "soda": ["coca", "limonade", "soda"], "ciseaux": ["ciseaux", "scissors", "coiffeur", "coiffeuse", "hairdresser"]};
/* Autres façons de dire un mot (recherche et choix d'image) : « mcdo » trouve fast-food et hamburger */
const WSYN = {
  fastfood: ['mcdo', 'macdo', 'mc do', 'mcdonald', 'mcdonalds', 'burger king', 'quick', 'kfc', 'fast food'], hamburger: ['burger', 'cheeseburger', 'mcdo', 'macdo', 'big mac'],
  soda: ['coca', 'cola', 'limonade', 'sirop', 'fanta', 'boisson', 'pop'], chips: ['crisps'], restaurant: ['resto', 'cantine', 'self', 'manger dehors'],
  cinema: ['ciné', 'cine', 'film', 'popcorn', 'pop corn', 'movie', 'movies'], hopital: ['urgences', 'clinique', 'hospital'], robot: [], dinosaure: ['dino', 'dinosaur'],
  camion: ['camion poubelle', 'tracteur', 'lorry'], tablette: ['ipad', 'tab'], jeuvideo: ['console', 'switch', 'playstation', 'ps5', 'nintendo', 'manette', 'xbox'],
  tele: ['dessin animé', 'dessins animés', 'youtube', 'télévision', 'cartoon', 'tv'], pates: ['spaghetti', 'spaghettis', 'nouilles', 'coquillettes', 'noodles'],
  poulet: ['nuggets', 'nugget'], doudou: ['peluche', 'nounours', 'teddy'], magasin: ['supermarché', 'courses', 'shopping'], parc: ['aire de jeux', 'playground'],
  docteur: ['médecin', 'doctor'], bonbon: ['sucette', 'sucreries'], gateau: ['gâteau anniversaire', 'cake'], telephone: ['portable', 'smartphone', 'phone'],
  ecole: ['classe', 'crèche', 'maternelle', 'school'], copain: ['ami', 'pote'], copine: ['amie'], mamie: ['grand-mère', 'mémé', 'grandma'], papi: ['grand-père', 'pépé', 'grandpa'],
  cubes: ['lego', 'duplo', 'construction'], apres: ['puis', 'ensuite', 'after'], musique: ['chanson', 'chansons'], toilettes: ['wc', 'pipi', 'caca', 'pot'], voiture: ['auto'], velo: ['bicyclette'],
};
function pictoIndex() {
  if (PIDX) return PIDX;
  const m = {};
  const add = (ic, ...ls) => { if (!ic || !PICTO.has(ic)) return; ls.flat().filter(Boolean).forEach((l) => { const k = normS(l); if (k) (m[ic] = m[ic] || new Set()).add(k); }); };
  WORDS.forEach((w) => { ['fr', 'en'].forEach((L) => { const d = w[L] || {}; add(w.ic, d.w, d.p, d.inf, d.v, d.m, d.av, (d.gb || {}).w); }); add(w.ic, WSYN[w.id]); });
  CORE.forEach((c) => add(c.id, c.fr.w, c.en.w));
  NEEDS.forEach((n) => add(n.ic || n.id, n.w.fr, n.w.en, n.fr, n.en));
  SYMPTOMS.forEach((s) => add(s.id, s.w.fr, s.w.en, s.fr, s.en));
  Object.keys(ACTIVITIES).forEach((a) => add(actIc(a), ACTIVITIES[a].fr, ACTIVITIES[a].en));
  Object.keys(BODY).forEach((b) => add('mal', BODY[b].fr.w, BODY[b].en.w));
  /* Pictogrammes sans mot dans le vocabulaire, proposés quand l'adulte crée un mot */
  Object.entries(PICTO_KW).forEach(([ic, ls]) => add(ic, ls));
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
      else if (q.length >= 3 && k.startsWith(q)) best = Math.min(best, 1);
      else if (toks.some((tk) => k.split(' ').includes(tk) || (tk.length >= 4 && k.split(' ').some((kw) => kw.length >= 4 && (kw.startsWith(tk) || tk === kw + 's' || kw === tk + 's'))))) best = Math.min(best, 2);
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
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input, textarea')) e.preventDefault(); });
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
  tab: (el) => { if (U.ask.step === 'result' && el.dataset.tab === 'ask') U.ask.step = 'home'; if (U.edit) { U.edit = false; U.editDay = null; toast(t('edit_saved')); } U.tab = el.dataset.tab; U.flash = ''; render(); $('#main').scrollTop = 0; },
  folder: (el) => { const id = el.dataset.id; if (U.edit && el.closest('.grid.home')) return openSheet(folderSheet(id)); U.cat = id; U.spot = null; if (id !== 'home') U.page[id] = U.page[id] || 0; buzz(); refreshTalk(); },
  page: (el) => { U.page[U.cat] = (U.page[U.cat] || 0) + +el.dataset.d; refreshTalk(); },
  word: (el) => { if (U.edit) return openSheet(wordSheet(el.dataset.id)); const f = flyFrom(el); tapWord(el.dataset.id); flyTo(f); },
  starter: (el) => { if (U.edit) return openSheet(starterSheet(el.dataset.id)); const f = flyFrom(el); tapStarter(el.dataset.id); flyTo(f); },
  core: (el) => (U.edit ? openSheet(coreSheet(el.dataset.id)) : tapCore(el.dataset.id)),
  appearance: () => { U.cat = U.cat || 'home'; document.body.classList.add('ap-open'); U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); render(); openSheet(appearanceSheet); },
  apPick: (el) => { U.apK = el.dataset.k; apRefresh(); },
  apSet: (el) => {
    const p = P(), k = el.dataset.k, raw = el.dataset.v;
    if (k === 'theme') { S.theme = raw; save(); applyTheme(); render(); apRefresh(); return; }
    p[k] = raw === 'true' ? true : raw === 'false' ? false : k === 'grid' ? +raw : raw;
    U.fit = null; U.row1 = false; U.coreOk = false; document.body.classList.remove('core-1row'); save(); render(); apRefresh();
  },
  speak: () => { if (U.flash) return say(U.flash); speakNow(); },
  back: () => { U.flash = ''; U.done = false; U.toks.pop(); refreshTalk(); },
  clear: () => { U.flash = ''; U.done = false; U.toks = []; refreshTalk(); },
  sayph: (el) => sayOut(el.dataset.x),
  fav: (el) => { const f = P().favs, x = el.dataset.x, i = f.indexOf(x); if (i >= 0) f.splice(i, 1); else f.push(x); save(); refreshTalk(); },
  search: () => { U.find = ''; openSheet(searchSheet); setTimeout(() => { const i = $('#findIn'); if (i) i.focus(); }, 50); },
  findPick: (el) => showWhere(el.dataset.id),
  hear: () => { U.listen = { text: '', on: false }; openSheet(listenSheet); },
  listenMic: () => (U.listen.on ? listenStart() : micAllow(() => listenStart())),
  listenSay: () => { if (U.listen && U.listen.text) say(U.listen.text); },
  listenWord: (el) => { buzz(); say(el.dataset.say); },
  listenAdd: (el) => listenAdd(el.dataset.w),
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
  folderSheetHere: (el) => openSheet(folderSheet(el.dataset.id)),
  brSnd: () => { const p = P(); p.brSound = p.brSound === false; save(); if (!p.brSound) { brStopSound(); stopSpeech(); } const b = $('[data-act=brSnd]'); if (b) { b.classList.toggle('on', p.brSound); b.setAttribute('aria-pressed', p.brSound); } },
  brPace: (el) => { P().brPace = el.dataset.v; save(); openBreathe(); },
  buzzTest: () => { if (P().haptics === false) return toast(t('haptics_is_off')); buzz(80); toast(t('haptics_sent')); },
  sayDay: () => sayDay(),
  dayItemSay: (el) => { const it = P().day.find((x) => x.id === el.dataset.id); if (it) { buzz(); say(actLabel(it.a) + (it.t ? ', ' + it.t.replace(':', (UIL() === 'fr' ? ' h ' : ':')).replace(/ h 00$/, ' h') : '')); } },
  dayDone: () => { const { p, items, cur } = dayState(); if (cur < 0) return; p.dayDone.ids.push(items[cur].id); save(); buzz(30); const nx = dayState().cur < 0 ? null : items[dayState().cur]; sayOut(nx ? t('now') + ' : ' + actLabel(nx.a) + '.' : t('day_all_done'), 'day'); render(); },
  dayUndo: (el) => { const { p, items } = dayState(), i = items.findIndex((x) => x.id === el.dataset.id); if (i < 0 || !p.dayDone.ids.includes(el.dataset.id)) return; p.dayDone.ids = p.dayDone.ids.filter((id) => !items.slice(i).some((x) => x.id === id)); save(); render(); },
  dayReset: () => { P().dayDone = { d: today(), ids: [] }; save(); render(); },
  dayView: (el) => { U.editDay = +el.dataset.d; render(); },
  dayItem: (el) => openSheet(daySheet(el.dataset.id)),
  dayAdd: () => openSheet(dayAddSheet),
  timer: () => openTimer(),
  closeLayer: () => closeLayer(),
  editDone: () => { U.edit = false; U.editDay = null; render(); },
  askType: (el) => { const A = U.ask, v = el.dataset.v; A.manual = true; A.set = v; if (v === 'words' && !A.ids.length) { A.step = 'pick'; A.find = ''; return render(); } const pv = $('#askPrev'); if (pv) pv.innerHTML = askPreviewHTML(); },
  askAddImg: () => { Object.assign(U.ask, { step: 'pick', find: '', manual: true }); render(); },
  askRemoveImg: (el) => { const A = U.ask; A.ids = A.ids.filter((x) => x !== el.dataset.id); A.manual = true; const pv = $('#askPrev'); if (pv) pv.innerHTML = askPreviewHTML(); },
  pickCat: (el) => { U.ask.pcat = el.dataset.id; render(); },
  pickWord: (el) => { const a2 = U.ask.ids, i = a2.indexOf(el.dataset.id); if (i >= 0) a2.splice(i, 1); else if (a2.length < 6) a2.push(el.dataset.id); else toast(t('pick_max')); U.ask.set = 'words'; render(); const f = $('#pickFind'); if (f && U.ask.find) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } },
  pickDone: () => { const A = U.ask; A.step = 'home'; if (!A.ids.length && A.set === 'words') A.set = 'yesno'; render(); },
  askQuick: (el) => {
    const q = quickList().find((x) => x.id === el.dataset.id); if (!q) return;
    if (U.edit) return openSheet(quickSheet(q.id));
    Object.assign(U.ask, { q: q.q, set: q.set, ids: q.set === 'want' ? frequentWants() : (q.ids || []).slice(), ctx: q.ctx || 'want', step: 'answer' });
    if (U.ask.set === 'want') U.ask.set = 'words';
    render();
  },
  askKeep: () => {
    const A = U.ask, i = $('#askQ'), q = (i ? i.value : A.q).trim();
    if (!q) return toast(t('ask_need'));
    P().askSaved.push({ id: uid('q'), q, ids: A.set === 'words' ? A.ids.slice() : [], set: A.set, ctx: A.ctx });
    save(); toast(t('ask_saved')); render();
  },
  askSpeakQ: () => U.ask.q && say(U.ask.q),
  answer: (el) => askAnswer(el.dataset.id),
  askRepeat: () => U.ask.answer && say(U.ask.answer.text),
  askFlip: () => { U.ask.flip = !U.ask.flip; render(); },
  askBack: () => { Object.assign(U.ask, { step: 'home', q: '', set: 'yesno', ids: [], manual: false, answer: null }); render(); },
  askHide: (el) => { const h = P().askHidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); closeLayer(); },
  askDel: (el) => { P().askSaved = P().askSaved.filter((x) => x.id !== el.dataset.id); save(); closeLayer(); },
  icOpen: (el) => { U.icFind = ''; U.icKey = el.dataset.k; U.icBack = U.sheet; U.sheet = iconSheet(el.dataset.k); refreshSheet(); },
  icSet: (el) => { P().icons[el.dataset.k] = el.dataset.ic; save(); if (U.icBack) { U.sheet = U.icBack; U.icBack = null; refreshSheet(); } render(); toast(t('picto_set')); },
  icReset: (el) => { delete P().icons[el.dataset.k]; save(); if (U.icBack) { U.sheet = U.icBack; U.icBack = null; refreshSheet(); } render(); },
  /* mots essentiels */
  coreAdd: () => { U.coreFind = ''; openSheet(corePickSheet(null)); },
  coreReplace: (el) => { U.coreFind = ''; U.sheet = corePickSheet(el.dataset.id); refreshSheet(); },
  coreSet: (el) => { const c = P().core, id = el.dataset.id, r = el.dataset.r; if (r) c.splice(c.indexOf(r), 1, id); else c.push(id); save(); closeLayer(); toast(t('added')); },
  coreMove: (el) => { MOVE(P().core, el.dataset.id, +el.dataset.d); save(); refreshAny(); },
  coreRemove: (el) => { const p = P(); if (p.core.length <= 4) return; p.core = p.core.filter((x) => x !== el.dataset.id); save(); closeLayer(); },
  coreDel: async (el) => {
    const p = P(), id = el.dataset.id;
    if (p.core.length <= 4 || !(await ask(t('delete_word'), t('delete')))) return;
    p.core = p.core.filter((x) => x !== id); p.coreCustom = p.coreCustom.filter((x) => x.id !== id); delete p.coreSay[id];
    purgeItems(p, ['core:' + id]); save(); closeLayer();
  },
  /* mots : déplacer dans le dossier */
  wMove: (el) => { const w = word(el.dataset.id), cat = effCat(w), p = P(); p.order[cat] = catIds(cat, true); MOVE(p.order[cat], w.id, +el.dataset.d); save(); refreshAny(); },
  /* dossiers */
  addFolder: () => openSheet(folderNewSheet),
  folderOpen: (el) => { closeLayer(); U.cat = el.dataset.id; render(); },
  folderMove: (el) => { const p = P(); p.homeOrder = homeOrderIds(); MOVE(p.homeOrder, el.dataset.id, +el.dataset.d); save(); refreshAny(); },
  folderHide: (el) => { const h = P().catHidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); refreshAny(); },
  skipCore: () => { const b = $('.core-rail button'); if (b) b.focus(); },
  folderCol: (el) => { const f = P().folders.find((x) => x.id === el.dataset.id); f.col = el.dataset.c; save(); refreshAny(); },
  folderDel: async (el) => {
    const p = P(), id = el.dataset.id, n = p.custom.filter((c) => c.cat === id).length;
    if (!(await ask(t('folder_del_confirm', { n }), t('delete')))) return;
    purgeWords(p.custom.filter((c) => c.cat === id).map((c) => c.id));
    p.custom = p.custom.filter((c) => c.cat !== id);
    if (p.catHidden) delete p.catHidden[id];
    if (p.order) delete p.order[id];
    Object.keys(p.catOverride).forEach((k) => { if (p.catOverride[k] === id) delete p.catOverride[k]; });
    p.folders = p.folders.filter((f) => f.id !== id);
    if (p.homeOrder) p.homeOrder = p.homeOrder.filter((x) => x !== id);
    purgeItems(p, ['cat:' + id]);
    save(); closeLayer();
  },
  fColPick: (el) => { const f = el.closest('form'); f.col.value = el.dataset.c; $$('.sw-b', f).forEach((b) => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); }); },
  /* minuteur */
  tAdj: (el) => { const c = timerCfg(); let s2 = Math.max(0, Math.min(5940, c.min * 60 + c.sec + +el.dataset.s)); c.min = Math.floor(s2 / 60); c.sec = s2 % 60; save(); refreshSheet(); },
  tSet: (el) => { const c = timerCfg(), s2 = +el.dataset.s; c.min = Math.floor(s2 / 60); c.sec = s2 % 60; save(); refreshSheet(); },
  tNext: (el) => { timerCfg().next = el.dataset.a; save(); refreshSheet(); },
  tView: (el) => { timerCfg().view = el.dataset.v; save(); refreshSheet(); },
  tColor: (el) => { timerCfg().color = el.dataset.c; save(); refreshSheet(); },
  tSound: (el) => { const c = timerCfg(); c.sound = el.dataset.v; save(); refreshSheet(); if (c.sound === 'chime') chime(); if (c.sound === 'bell') bell(); },
  tTog: (el) => { const c = timerCfg(); c[el.dataset.k] = !c[el.dataset.k]; save(); refreshSheet(); },
  tGo: () => startTimer(),
  tPause: () => { const T = U.tm; if (!T || T.done) return; if (T.paused) { T.paused = false; T.end = Date.now() + T.left; } else { T.paused = true; T.left = Math.max(0, T.end - Date.now()); } $('.l-timer').innerHTML = timerRunHTML(); timerTick(); },
  tPlus: () => { const T = U.tm; if (!T) return; T.total += 60000; if (T.paused) T.left += 60000; else T.end += 60000; if (T.done) { T.done = false; T.end = Date.now() + 60000; T.left = 60000; } $('.l-timer').innerHTML = timerRunHTML(); timerTick(); },
  listen: () => (U.listening ? listen() : micAllow(() => listen())),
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
  if (e.target.id === 'askQ') { U.ask.q = e.target.value; clearTimeout(U.askT); U.askT = setTimeout(() => { if (!U.ask.manual) { const r = parseQuestion(U.ask.q); Object.assign(U.ask, { set: r.set === 'pain' || r.set === 'feel' || r.set === 'words' ? r.set : 'yesno', ids: r.ids || [], ctx: r.ctx || 'want' }); } const pv = $('#askPrev'); if (pv) pv.innerHTML = askPreviewHTML(); }, 250); }
  if (e.target.id === 'coreFind') { U.coreFind = e.target.value; const s2 = U.sheet; if (s2) { const box = $('#coreRes'); const tmp = document.createElement('div'); tmp.innerHTML = s2(); const nb = tmp.querySelector('#coreRes'); if (box && nb) box.innerHTML = nb.innerHTML; } }
  if (e.target.dataset && e.target.dataset.fprev !== undefined) { const f = e.target.form, box = $('#fIcSug', f), sug = suggestPictos(e.target.value); if (!f.dataset.icManual) f.ic.value = sug[0] || 'etoile'; box.innerHTML = e.target.value ? (sug.length ? pictoGrid(sug, 'icChoose', '', f.ic.value) : `<p class="muted">${t('picto_none')}</p>`) : `<p class="muted">${t('picto_type')}</p>`; }
  if (e.target.id === 'icFind') { U.icFind = e.target.value; $('#icSug').innerHTML = pictoGrid(suggestPictos(U.icFind), 'icSet', ` data-k="${esc(U.icKey || '')}"`); }
  if (e.target.id === 'pickFind') { U.ask.find = e.target.value; const pos = e.target.selectionStart; render(); const f = $('#pickFind'); if (f) { f.focus(); f.setSelectionRange(pos, pos); } }
});
document.addEventListener('submit', (e) => {
  const f = e.target.dataset.form;
  if (!f) return;
  e.preventDefault();
  if (f === 'ask') { U.ask.q = e.target.q.value.trim(); return askGoNow(); }
  if (f === 'listen') return listenShow(e.target.q.value);
  if (window.PFORM && PFORM[f]) PFORM[f](e.target);
});

/* ---------- Démarrage ---------- */
/* Ordre de reprise : les données du navigateur, puis (appli installée) la copie native, puis la copie du jour.
   Une version qui ne s'ouvre pas est mise de côté et on essaie la suivante : jamais de page blanche, jamais de données écrasées en silence. */
function tryOpen(s) {
  if (!s) return false;
  try { S = s; applyTheme(); render(); return true; } catch (e) { logErr(e, 'ouverture'); S = null; return false; }
}
function boot() {
  setupHold(); backInit(); natInit();
  const raw = ls.get(STORE), pf = prefsPlugin();
  if (tryOpen(readState(raw))) { lastJSON = raw; mirror(JSON.stringify(S)); return start(); }
  keepRaw(raw);
  const next = (nat) => {
    if (nat && nat !== raw) {
      if (tryOpen(readState(nat))) { ls.set(STORE, nat); return start(); }
      keepRaw(nat);
    }
    const day = ls.get(CP_DAY);
    if (tryOpen(copyRead(CP_DAY))) {
      writeState(); start();
      return toast(t('rec_day', { d: dateLong(copyAt(day)) }), true);
    }
    S = null; U.lost = !!(raw || nat);
    applyTheme(); startOnboarding();
  };
  if (!pf) return next(null);
  /* Copie native qui tarde ou ne répond pas : jamais d'écran vide, l'accueil s'affiche au bout de 5 s. Si elle arrive ensuite,
     elle est reprise ; et si quelqu'un a déjà été créé entre-temps, elle est mise de côté, pas perdue. */
  let tard = false;
  const T = setTimeout(() => { tard = true; logErr('copie native lente', 'ouverture'); applyTheme(); startOnboarding(); }, 5000);
  Promise.resolve().then(() => pf.get({ key: STORE })).then((r) => (r && r.value) || null, () => null).then((nat) => {
    clearTimeout(T);
    if (!tard) return next(nat);
    if (S) return keepRaw(nat);
    if (!nat && !ls.get(CP_DAY)) return;
    $('#layer').innerHTML = ''; $('#layer').hidden = true; $('#app').hidden = false; /* l'accueil affiché en attendant s'en va */
    next(nat);
  });
}
const dateLong = (ms) => new Date(ms).toLocaleDateString(LANG(), { day: 'numeric', month: 'long', year: 'numeric' });
function start() {
  loadMedia().then(() => { if (!U.layer) render(); });
  if (typeof cloudBoot === 'function') cloudBoot();
  micResume();
  if (typeof payBoot === 'function') payBoot();
  /* Un peu plus tard, pour ne pas ralentir l'ouverture : copie du jour, anciennes copies, ménage des photos et des voix */
  setTimeout(() => { oldCopies(); dayCopy(); if (typeof dropExports === 'function') dropExports(); sweepMedia().then(() => IDB.copyAll(mAll(S))).catch(() => {}); }, 2500);
}
// Appli native (Capacitor) : les fichiers sont déjà dans l'appli, pas de service worker.
if ('serviceWorker' in navigator && !isNative() && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('service-worker.js').catch(() => {});
window.addEventListener('DOMContentLoaded', boot);
