/* ---------- Apprendre : 5 étapes, 5 façons de travailler ----------
   Chaque étape a ses propres activités (pas les mêmes jeux avec d'autres mots) :
   1 Découvrir et reconnaître  : montrer, relier un mot à son image, trouver dans son tableau
   2 Comprendre et associer    : qui fait quoi, avec quoi, ranger dans des paniers, consignes à 2 éléments
   3 Phrases simples           : remettre dans l'ordre, choisir le pronom, choisir le verbe, phrase guidée
   4 Enrichir ses phrases      : ajouter des détails, choisir le mot qui a du sens, relier deux idées, transformer
   5 Autonomie                 : décrire une image librement, corriger, raconter, dire autrement
   L'étape d'Apprendre se règle à part de l'étape de langage (vocabulaire de Parler) : un enfant peut avoir
   beaucoup de mots et peu de phrases, ou l'inverse.
   Principes : consignes courtes dites à voix haute ; aide graduée (indice, puis modèle) ; jamais de « faux » ;
   répétition espacée ; difficulté qui s'adapte ; une révision de l'étape d'avant pour commencer par une réussite. */

const LBOX = [0, 1, 2, 4, 7, 14];
const DAYMS = 864e5;
const LKINDS = ['food', 'drink', 'thing', 'animal', 'person', 'place', 'verb', 'feel'];
const NOUNK = ['food', 'drink', 'thing', 'animal', 'person', 'place'];
const LACTS = {
  1: ['see', 'pairs', 'find'],
  2: ['who', 'link', 'basket', 'two'],
  3: ['order', 'pron', 'verb', 'guided'],
  4: ['enrich', 'gap', 'connect', 'change'],
  5: ['describe', 'fix', 'tell', 'say2']
};
const ACT_IC = { see: 'regarde', pairs: 'lien', find: 'mesmots', who: 'qui', link: 'c_et', basket: 'ranger', two: 'ecouter', order: 'c_apres', pron: 'pr_elle', verb: 'aller', guided: 'parler', enrich: 'beau', gap: 'quoi', connect: 'c_parceque', change: 't_demain', describe: 'dessiner', fix: 'pasdire', tell: 'livre', say2: 'repete' };
const actLvl = (a) => +Object.keys(LACTS).find((l) => LACTS[l].includes(a));

function learnFill(p) {
  const L = (p.learn = isObj(p.learn) ? p.learn : {}), base = { len: 6, off: {}, text: 'auto', sound: true, focus: [], lvl: 0 };
  ['items', 'skills'].forEach((k) => { if (!isObj(L[k])) L[k] = {}; });
  if (!Array.isArray(L.sessions)) L.sessions = [];
  L.set = Object.assign({}, base, isObj(L.set) ? L.set : {});
  if (!isObj(L.set.off)) L.set.off = {};
  if (!Array.isArray(L.set.focus)) L.set.focus = [];
  return L;
}
const LP = () => learnFill(P());
/* Étape des activités : celle d'Apprendre si l'adulte l'a choisie, sinon l'étape de langage */
const LLV = () => LP().set.lvl || P().lvl;
const lShuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lRnd = (a) => a[Math.floor(Math.random() * a.length)];
const lOk = (id) => { const w = word(id), p = P(); return !!w && w.cat !== 'emo' && w.cat !== 'small' && (w.custom || (w.lvl || 2) <= p.lvl) && !p.hidden[id]; };
const lHas = (id) => { const w = word(id); return !!w && !P().hidden[id]; };
const lLv = (ids) => ids.filter(lOk);
const lAny = (ids) => ids.filter(lHas);
const TK = { st: (id) => ({ t: 'st', id }), w: (id) => ({ t: 'w', w: word(id) }) };
const tokId = (x) => (x.t === 'st' ? 'st:' + x.id : x.w.id);
const lSay = (toks) => GRAMMAR.compose(toks.filter(Boolean), LANG(), { g: P().g, subj: true });
const cap1 = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const low1 = (s) => String(s).charAt(0).toLowerCase() + String(s).slice(1);
const noDot = (s) => String(s).replace(/\s*[.!?]$/, '');
const pronOf = (id) => ((word(id).fr || {}).g === 'f' ? 'elle' : 'il');
const lNP = (id) => { const w = word(id), d = (LANG() === 'fr' ? w.fr : w.en) || {}, s = noDot(lSay([TK.w(id), TK.w('dormir')])).replace(/ (dort|is sleeping)$/, ''); return d.a === 'name' || d.t === 'name' ? s : low1(s); };

function lWords(kinds) {
  const p = P();
  return WORDS.filter((w) => kinds.includes(w.k) && lOk(w.id) && PICTO.has(w.ic)).map((w) => w.id)
    .concat(p.custom.filter((c) => kinds.includes(c.k) && !p.hidden[c.id]).map((c) => c.id));
}

/* ---------- Mémoire : boîtes de Leitner et difficulté par activité ---------- */
function lSkill(sk) {
  const s = LP().skills;
  if (!s[sk]) s[sk] = { d: 1, h: [], last: 0 };
  return s[sk];
}
function lAdapt(sk, first) {
  const s = lSkill(sk);
  s.h.push(first ? 1 : 0); if (s.h.length > 20) s.h.shift();
  s.last = Date.now();
  s.run = first ? (s.run || 0) + 1 : 0;
  s.rec = (s.rec || []).concat(first ? 1 : 0).slice(-3);
  if (s.run >= 4 && s.d < 5) { s.d++; s.run = 0; s.rec = []; } else if (s.rec.length === 3 && s.rec.filter((x) => !x).length >= 2 && s.d > 1) { s.d--; s.rec = []; }
}
/* res : 2 du premier coup, 1 après un indice, 0 avec le modèle */
function lMark(key, res) {
  const I = LP().items, now = Date.now(), m = (I[key] = I[key] || { b: 0, n: 0, ok: 0, e: 0, due: 0, t: 0 });
  m.n++; m.t = now;
  if (res === 2) { m.ok++; if (now >= m.due - DAYMS / 4 || m.b === 0) m.b = Math.min(5, m.b + 1); } else { m.e++; m.b = res === 1 ? Math.max(0, m.b - 1) : 0; }
  m.due = now + LBOX[m.b] * DAYMS;
  return m;
}
const lState = (m) => (!m ? 'new' : m.b >= 3 ? 'known' : m.due <= Date.now() && m.e ? 'review' : 'doing');
function lPick(n, ids, prefix) {
  const now = Date.now(), I = LP().items, focus = LP().set.focus;
  const due = [], fresh = [], doing = [], known = [];
  lShuf(ids).forEach((id) => { const m = I[prefix + id]; if (!m) fresh.push(id); else if (m.due <= now && m.b < 5) due.push(id); else if (m.b < 3) doing.push(id); else known.push(id); });
  const fz = (a) => a.sort((x, y) => focus.includes(y) - focus.includes(x));
  due.sort((a, b) => I[prefix + a].due - I[prefix + b].due); fz(fresh); fz(doing); fz(due);
  const out = [], take = (a, k) => { while (k-- > 0 && a.length && out.length < n) out.push(a.shift()); };
  take(known, 1); take(due, Math.ceil(n * 0.4)); take(fresh, 2); take(doing, n); take(due, n); take(fresh, n); take(known, n);
  return out;
}
function lDistract(id, k, d, pool) {
  const w = word(id), L = label(w);
  const c = pool.filter((x) => x !== id && word(x) && word(x).ic !== w.ic && label(word(x)) !== L);
  const same = lShuf(c.filter((x) => word(x).cat === w.cat || word(x).k === w.k)), other = lShuf(c.filter((x) => word(x).cat !== w.cat && word(x).k !== w.k));
  return (d >= 3 ? same.concat(other) : other.concat(same)).slice(0, k);
}
const lText = () => { const m = LP().set.text; return m === 'always' || (m === 'auto' && LLV() >= 3); };
function lPraise() { return t('l_ok' + (1 + Math.floor(Math.random() * 3))); }
function lWhere(w) { return NOUNK.includes(w.k) ? lSay([TK.st('where'), { t: 'w', w }]) : t('l_show', { w: label(w) }); }
function lOkText(w) { return lPraise() + ' ' + (NOUNK.includes(w.k) ? lSay([TK.st('itis'), { t: 'w', w }]) : cap1(label(w)) + '.'); }
/* Parties qui changent entre plusieurs phrases (pour faire un trou : « La fille ___ du lait. ») */
function lGap(sents) {
  const W = sents.map((s) => noDot(s).split(' '));
  let a = 0; while (a < W[0].length && W.every((w) => w[a] === W[0][a])) a++;
  let b = 0; while (b < W[0].length - a && W.every((w) => w.length - b - 1 >= a && w[w.length - 1 - b] === W[0][W[0].length - 1 - b])) b++;
  return { pre: W[0].slice(0, a).join(' '), suf: W[0].slice(W[0].length - b).join(' '), parts: W.map((w) => w.slice(a, w.length - b).join(' ')) };
}

/* ---------- Scènes : une image composée (qui, fait quoi, quoi, où, quand, comment, pourquoi) ---------- */
const SC_SUBJ = ['garcon', 'fille', 'maman', 'papa', 'bebe', 'frere', 'soeur', 'mamie', 'papi'];
const SC_ACT = {
  manger: { o: ['pomme', 'banane', 'pain', 'gateau', 'pates', 'yaourt', 'biscuit', 'soupe', 'pizza', 'carotte'], l: ['cuisine', 'maison', 'parc', 'ecole'] },
  boire: { o: ['eau', 'lait', 'jus'], l: ['cuisine', 'maison', 'parc'] },
  jouer: { o: ['ballon', 'cubes', 'puzzle', 'bulles', 'petitevoiture'], l: ['parc', 'jardin', 'chambre', 'ecole', 'plage'], out: 1 },
  lire: { o: ['livre'], l: ['chambre', 'ecole', 'maison'] },
  dessiner: { o: [], l: ['ecole', 'chambre', 'maison'] },
  dormir: { o: [], l: ['chambre', 'maison'] },
  nager: { o: [], l: ['piscine', 'plage'], out: 1 },
  courir: { o: [], l: ['parc', 'jardin', 'plage'], out: 1 },
  danser: { o: [], l: ['maison', 'ecole'] },
  chanter: { o: [], l: ['ecole', 'maison', 'voiture'] }
};
const OUTDOOR = ['parc', 'jardin', 'plage', 'piscine'];
const COLOK = {
  ballon: 0, petitevoiture: 0, cubes: 0, crayons: 0, tshirt: 0, pantalon: 0, bonnet: 0, chaussettes: 0, chaussures: 0, manteau: 0, velo: 0, doudou: 0, livre: 0,
  chat: ['noir', 'blanc', 'marron', 'orange'], chien: ['noir', 'blanc', 'marron'], cheval: ['noir', 'blanc', 'marron'], lapin: ['blanc', 'marron', 'noir'],
  canard: ['jaune', 'blanc'], poisson: ['rouge', 'orange', 'jaune', 'bleu'], oiseau: ['bleu', 'jaune', 'rouge', 'vert'], mouton: ['blanc', 'noir'],
  vache: ['noir', 'blanc', 'marron'], pomme: ['rouge', 'vert', 'jaune']
};
const ALLCOL = ['rouge', 'bleu', 'jaune', 'vert', 'orange', 'rose', 'violet', 'noir', 'blanc', 'marron'];
const colFor = (id, any) => (any ? lAny : lLv)(COLOK[id] === 0 ? ALLCOL : COLOK[id] || []);
const colNouns = () => lLv(Object.keys(COLOK)).filter((id) => colFor(id).length);
const MANNER = { courir: ['vite', 'lentement'], jouer: ['joyeusement', 'doucement'], danser: ['joyeusement', 'doucement'], chanter: ['joyeusement', 'doucement'], manger: ['vite', 'lentement'], nager: ['vite', 'lentement'] };
/* o : options d'une scène (parts voulues). Renvoie { s, sa, v, o, oa, l, t, m, y } */
function lScene(o = {}) {
  const acts = Object.keys(SC_ACT).filter((v) => lHas(v) && (!o.needObj || SC_ACT[v].o.some(lHas)) && (!o.needMan || MANNER[v]));
  const v = o.v || lRnd(acts), A = SC_ACT[v], s = o.s || lRnd(lAny(o.subj || SC_SUBJ));
  const sc = { s, v, o: lRnd(lAny(A.o)) || null, l: lRnd(lAny(A.l)) || null };
  if (o.sa && (word(s).fr || {}).a !== 'name') sc.sa = lRnd(['petit', 'grand']);
  if (o.oa && sc.o && colFor(sc.o, 1).length > 1) sc.oa = lRnd(colFor(sc.o, 1));
  if (o.t) sc.t = lRnd(['hier', 'demain']);
  if (o.m && MANNER[v]) sc.m = lRnd(MANNER[v]);
  if (o.y && sc.l && OUTDOOR.includes(sc.l)) sc.y = 'beautemps';
  return sc;
}
/* Jetons d'une scène dans l'ordre canonique (parts : liste des éléments à dire) */
function lSceneToks(sc, parts) {
  const has = (k) => !parts || parts.includes(k);
  const t = [];
  if (sc.t && has('t')) t.push(TK.w(sc.t));
  t.push(TK.w(sc.s)); if (sc.sa && has('sa')) t.push(TK.w(sc.sa));
  if (sc.mood) t.push(TK.w(sc.mood));
  if (sc.v) t.push(TK.w(sc.v)); if (sc.m && has('m')) t.push(TK.w(sc.m));
  if (sc.o && has('o')) { t.push(TK.w(sc.o)); if (sc.oa && has('oa')) t.push(TK.w(sc.oa)); }
  if (sc.l && has('l')) t.push(TK.w(sc.l));
  if (sc.y && has('y')) t.push(TK.w('parceque'), TK.w(sc.y));
  return t;
}
function lSceneHTML(sc, cls) {
  /* Chaque élément dans sa propre case, dans l'ordre de la phrase : rien ne se superpose */
  const P_ = (id) => pic(word(id));
  const tiles = [];
  if (sc.t) tiles.push(['sc-t', sc.t === 'hier' ? 'hier' : 'demain']);
  tiles.push(['sc-s' + (sc.sa === 'petit' ? ' small' : sc.sa === 'grand' ? ' big' : ''), sc.s]);
  if (sc.v || sc.mood) tiles.push(['sc-v', sc.v || sc.mood]);
  if (sc.m) tiles.push(['sc-m', sc.m]);
  if (sc.o) tiles.push(['sc-o', sc.o]);
  if (sc.oa) tiles.push(['sc-col', sc.oa]);
  if (sc.l) tiles.push(['sc-l', sc.l]);
  if (sc.y) tiles.push(['sc-y', sc.y]);
  const n = tiles.length, cols = n <= 2 ? n : n <= 4 ? 2 : 3;
  return `<div class="scene${cls ? ' ' + cls : ''}" style="--sc:${cols}" role="img" aria-label="${esc(lSay(lSceneToks(sc)))}">${tiles.map(([c, id]) => `<span class="sc-tile ${c}">${P_(id)}</span>`).join('')}</div>`;
}

/* ---------- Matière de l'étape 1 et 2 ---------- */
const CLOTHES = ['tshirt', 'pantalon', 'chaussettes', 'chaussures', 'bonnet', 'manteau', 'pyjama'];
const KIND = {
  food: (w) => w.k === 'food', drink: (w) => w.k === 'drink', animal: (w) => w.k === 'animal', person: (w) => w.k === 'person',
  place: (w) => w.k === 'place', clothes: (w) => CLOTHES.includes(w.id), color: (w) => w.cat === 'colors', action: (w) => w.k === 'verb', thing: (w) => w.k === 'thing' && !CLOTHES.includes(w.id)
};
const BASKETS = [['food', 'thing'], ['animal', 'person'], ['clothes', 'food'], ['action', 'thing'], ['drink', 'food'], ['animal', 'thing']];
const LINKS = [['manger', ['pomme', 'pain', 'banane', 'gateau']], ['boire', ['eau', 'lait', 'jus']], ['lire', ['livre']], ['jouer', ['ballon', 'cubes', 'puzzle']], ['dessiner', ['crayons']], ['nager', ['piscine']], ['dormir', ['pyjama', 'doudou']], ['regarder', ['tele']], ['brosser', ['dents']], ['habiller', ['tshirt', 'pantalon']]];
/* Un thème par séance : les images restent d'une même famille (à manger, animaux…), pour ne pas tout mélanger */
const LTHEMES = { food: ['food', 'drink'], animal: ['animal'], person: ['person'], clothes: ['clothes'], thing: ['thing'] };
const LTH_IC = { food: 'pomme', animal: 'chat', person: 'maman', clothes: 'tshirt', thing: 'ballon' };
let L_TH = null;
const lInTh = (th, id) => !!word(id) && LTHEMES[th].some((k) => KIND[k](word(id)));
function lThemed(pool, min) { if (!L_TH) return pool; const f = pool.filter((id) => lInTh(L_TH, id)); return f.length >= min ? f : pool; }
function lChooseTheme() { const pool = lWords(LKINDS); const ok = Object.keys(LTHEMES).filter((th) => pool.filter((id) => lInTh(th, id)).length >= 4); return ok.length ? lRnd(ok) : null; }
const SOLO = ['manger', 'boire', 'dormir', 'jouer', 'courir', 'danser', 'chanter', 'lire', 'nager', 'dessiner'];

/* ---------- Les activités ---------- */
const LEX = {
  /* Étape 1 : reconnaître une image quand on entend le mot */
  see: {
    can: () => lWords(LKINDS).length >= 3,
    make(n) {
      const pool = lThemed(lWords(LKINDS), 3), d = lSkill('see').d, k = Math.min([2, 2, 3, 4, 4, 4][d], pool.length);
      return lPick(n, pool, 'w:').map((id) => ({ sk: 'see', key: 'w:' + id, id, ch: lShuf([id].concat(lDistract(id, k - 1, d, pool))) }));
    },
    say: (it) => lWhere(word(it.id)), text: (it) => label(word(it.id))
  },
  /* Étape 1 : relier chaque image à son mot écrit (le mot est dit quand on le touche) */
  pairs: {
    can: () => lWords(['food', 'drink', 'thing', 'animal', 'person']).length >= 4,
    make(n) {
      const pool = lThemed(lWords(['food', 'drink', 'thing', 'animal', 'person']), 4), d = lSkill('pairs').d, k = d <= 1 ? 2 : d <= 3 ? 3 : 4, out = [];
      for (let i = 0; i < Math.max(1, Math.round(n / 2)); i++) {
        const ids = []; lShuf(pool).forEach((id) => { if (ids.length < k && !ids.some((x) => word(x).ic === word(id).ic)) ids.push(id); });
        out.push({ sk: 'pairs', key: 'p:words', a: lShuf(ids), b: lShuf(ids), mode: 'word', done: [] });
      }
      return out;
    },
    say: () => t('l_pairs'), text: () => t('l_pairs')
  },
  find: {
    can: () => P().tabs.includes('talk') && lFindPool().length >= 2,
    make(n) { return lPick(n, lThemed(lFindPool(), 2), 'f:').map((id) => ({ sk: 'find', key: 'f:' + id, id, cat: word(id).custom ? word(id).cat : effCat(word(id)), nav: 'home', pg: 0 })); },
    say: (it) => t('l_find', { w: label(word(it.id)) }), text: (it) => label(word(it.id))
  },
  /* Étape 2 : qui fait quoi ? (3 petites scènes) */
  who: {
    can: () => lAny(SC_SUBJ).length >= 3,
    make(n) {
      const d = lSkill('who').d, out = [];
      for (let i = 0; i < n; i++) {
        const subs = lShuf(lAny(SC_SUBJ)).slice(0, 3), acts = lShuf(lAny(SOLO)).slice(0, 3);
        const sc = subs.map((s, j) => ({ s, v: acts[j] })), ans = Math.floor(Math.random() * 3), byAct = d < 3 || Math.random() < 0.5;
        out.push({ sk: 'who', key: 'g:who', sc, ans, byAct, ch: byAct ? null : lShuf([acts[ans]].concat(lShuf(lAny(SOLO).filter((v) => !acts.includes(v))).slice(0, 1), acts.filter((v, j) => j !== ans).slice(0, 1))) });
      }
      return out;
    },
    say: (it) => (it.byAct ? t('l_who_q', { v: noDot(lSay([TK.w('il'), TK.w(it.sc[it.ans].v)])).replace(/^(Il|He's|He is) /, '') }) : t('l_what_q', { s: lNP(it.sc[it.ans].s) })),
    text: (it) => LEX.who.say(it)
  },
  /* Étape 2 : relier une action à ce qui va avec */
  link: {
    can: () => LINKS.filter(([v, o]) => lHas(v) && lAny(o).length).length >= 3,
    make(n) {
      const d = lSkill('link').d, k = d <= 2 ? 3 : 4, out = [];
      for (let i = 0; i < Math.max(1, Math.round(n / 2)); i++) {
        const L = lShuf(LINKS.filter(([v, o]) => lHas(v) && lAny(o).length)).slice(0, k), a = L.map(([v]) => v), b = L.map(([, o]) => lRnd(lAny(o)));
        out.push({ sk: 'link', key: 'g:link', a: lShuf(a), b: lShuf(b), pair: Object.fromEntries(L.map(([v], j) => [v, b[j]])), mode: 'pic', done: [] });
      }
      return out;
    },
    say: () => t('l_link'), text: () => t('l_link')
  },
  /* Étape 2 : ranger dans le bon panier */
  basket: {
    can: () => BASKETS.some(lBasketOk),
    make(n) {
      const d = lSkill('basket').d, k = d <= 2 ? 4 : 6, out = [];
      for (let i = 0; i < Math.max(1, Math.round(n / 3)); i++) {
        const bk = lRnd(BASKETS.filter(lBasketOk)), pool = lWords(LKINDS).concat(lAny(['dents', 'tele', 'crayons']));
        const A = lShuf(pool.filter((id) => KIND[bk[0]](word(id)))).slice(0, k / 2), B = lShuf(pool.filter((id) => KIND[bk[1]](word(id)) && !KIND[bk[0]](word(id)))).slice(0, k / 2);
        out.push({ sk: 'basket', key: 'c:' + bk.join('-'), bk, q: lShuf(A.map((id) => [id, 0]).concat(B.map((id) => [id, 1]))), pos: 0 });
      }
      return out;
    },
    say: () => t('l_basket'), text: () => t('l_basket')
  },
  /* Étape 2 : consigne à deux éléments (objet + couleur, objet + taille) */
  two: {
    can: () => colNouns().length >= 2 || lWords(['animal', 'thing']).length >= 2,
    make(n) {
      const d = lSkill('two').d, out = [];
      for (let i = 0; i < n; i++) { const it = colNouns().length >= 2 && Math.random() < 0.6 ? LISTEN.adj(d) : LISTEN.size(d); if (it) out.push(it); }
      return out;
    },
    say: (it) => it.say, text: (it) => it.say
  },
  /* Étape 3 : remettre les mots dans l'ordre (d'après l'image, sans modèle) */
  order: {
    can: () => lAny(SC_SUBJ).length > 0,
    make(n) {
      const d = lSkill('order').d, out = [];
      for (let i = 0; i < n; i++) {
        const sc = lScene({ needObj: d >= 2 }), parts = d <= 1 ? [] : d <= 3 ? ['o'] : ['o', 'l'];
        const toks = lSceneToks(sc, parts), dis = d >= 3 ? [lAlt(toks[toks.length - 1], toks)].filter(Boolean) : [];
        out.push({ sk: 'order', key: 'b:order', sc, toks, tiles: lShuf(toks.map((x, k) => ({ x, k })).concat(dis.map((x) => ({ x, k: -1 })))), pos: 0 });
      }
      return out;
    },
    say: () => t('l_order'), text: () => t('l_order')
  },
  /* Étape 3 : qui fait l'action ? le bon pronom */
  pron: {
    can: () => lAny(['il', 'elle']).length === 2,
    make(n) {
      const d = lSkill('pron').d, out = [];
      for (let i = 0; i < n; i++) {
        const sc = lScene({ needObj: 1 }), right = pronOf(sc.s), opts = ['il', 'elle'].concat(d >= 3 ? ['ils', 'je'] : []).filter(lHas);
        const sents = opts.map((p) => lSay([TK.w(p), TK.w(sc.v)].concat(sc.o ? [TK.w(sc.o)] : []))), g = lGap(sents);
        out.push({ sk: 'pron', key: 'g:pron', sc, gap: g, ch: opts.map((p, k) => ({ v: p, lbl: low1(g.parts[k]) })), ans: right, full: sents[opts.indexOf(right)] });
      }
      return out;
    },
    say: () => t('l_pron'), text: (it) => lGapText(it.gap)
  },
  /* Étape 3 : le bon verbe pour l'image */
  verb: {
    can: () => Object.keys(SC_ACT).filter(lHas).length >= 3,
    make(n) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const sc = lScene({ needObj: 1 }), others = lShuf(Object.keys(SC_ACT).filter((v) => lHas(v) && v !== sc.v && !SC_ACT[v].o.includes(sc.o))).slice(0, 2);
        const opts = lShuf([sc.v].concat(others)), sents = opts.map((v) => lSay([TK.w(sc.s), TK.w(v)].concat(sc.o ? [TK.w(sc.o)] : []))), g = lGap(sents);
        out.push({ sk: 'verb', key: 'g:verb', sc, gap: g, ch: opts.map((v, k) => ({ v, lbl: g.parts[k] })), ans: sc.v, full: sents[opts.indexOf(sc.v)] });
      }
      return out;
    },
    say: () => t('l_verb'), text: (it) => lGapText(it.gap)
  },
  /* Étape 3 : phrase guidée (on l'entend et on la voit, puis on la refait) */
  guided: {
    can: () => lAny(SC_SUBJ).length > 0,
    make(n) {
      const d = lSkill('guided').d, out = [];
      for (let i = 0; i < n; i++) {
        const sc = lScene({ needObj: 1 }), toks = lSceneToks(sc, ['o']), dis = d >= 2 ? [lAlt(toks[1], toks)].filter(Boolean) : [];
        out.push({ sk: 'guided', key: 'b:guided', sc, toks, tiles: lShuf(toks.map((x, k) => ({ x, k })).concat(dis.map((x) => ({ x, k: -1 })))), pos: 0, model: d <= 3 });
      }
      return out;
    },
    say: (it) => lSay(it.toks), text: (it) => lSay(it.toks)
  },
  /* Étape 4 : enrichir une phrase avec les détails de l'image */
  enrich: {
    can: () => lAny(SC_SUBJ).length > 0,
    make(n) {
      const d = lSkill('enrich').d, out = [];
      for (let i = 0; i < n; i++) {
        const sc = lScene({ needObj: 1, sa: d >= 3, oa: 1, t: d >= 2, m: d >= 4 });
        const steps = ['oa', 'l', 't', 'sa', 'm'].filter((k) => sc[k]).slice(0, d <= 1 ? 2 : d <= 3 ? 3 : 4);
        out.push({ sk: 'enrich', key: 'e:enrich', sc, steps, done: [], stepOpts: steps.map((k) => lEnrichOpts(sc, k)) });
      }
      return out;
    },
    say: (it) => lEnrichQ(it), text: (it) => lEnrichQ(it)
  },
  /* Étape 4 : le mot qui a du sens dans la phrase */
  gap: {
    can: () => GAPS.some((g) => g.ok()),
    make(n) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const G = lRnd(GAPS.filter((g) => g.ok())), x = G.make(), sents = x.opts.map((o) => lSay(x.toks(o))), gp = lGap(sents);
        out.push({ sk: 'gap', key: 'g:gap', gap: gp, ch: x.opts.map((o, k) => ({ v: o, lbl: gp.parts[k] || label(word(o)) })), ans: x.opts[0], full: sents[0], sc: x.sc }), out[out.length - 1].ch = lShuf(out[out.length - 1].ch);
      }
      return out;
    },
    say: (it) => t('l_gap') + ' ' + lGapText(it.gap).replace('___', '…'), text: (it) => lGapText(it.gap)
  },
  /* Étape 4 : relier deux idées (parce que, mais, et après) */
  connect: {
    can: () => lAny(['parceque', 'mais', 'apres']).length === 3,
    make(n) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const C = lRnd(CONNECT), s = lRnd(lAny(['garcon', 'fille'])), x = C(s), p = pronOf(s), soc = word(x.b[0]).k === 'social';
        const bT = (soc ? [] : [TK.w(p)]).concat(x.b.map(TK.w));
        out.push({ sk: 'connect', key: 'g:conj', s, a: lSay([TK.w(s)].concat(x.a.map(TK.w))), b: lSay(bT), ans: x.c, ch: lShuf(['parceque', 'mais', 'apres']), full: lSay([TK.w(s)].concat(x.a.map(TK.w), [TK.w(x.c)], bT)), pics: [[s].concat(x.a), x.b] });
      }
      return out;
    },
    say: () => t('l_connect'), text: () => t('l_connect')
  },
  /* Étape 4 : transformer une phrase (autre personne, passé, plusieurs) */
  change: {
    can: () => lAny(['elle', 'il', 'ils', 'hier']).length === 4,
    make(n) { const out = []; for (let i = 0; i < n; i++) { const x = lChange(); if (x) out.push(x); } return out; },
    say: (it) => it.q + ' ' + it.base, text: (it) => it.q
  },
  /* Étape 5 : décrire l'image librement, avec le plus de détails possible */
  describe: {
    can: () => lAny(SC_SUBJ).length > 0,
    make(n) {
      const out = [];
      for (let i = 0; i < Math.max(1, Math.round(n / 3)); i++) {
        const sc = lScene({ needObj: 1, sa: 1, oa: 1, t: Math.random() < 0.6, m: 1, y: 1 });
        out.push({ sk: 'describe', key: 'x:describe', sc, toks: [], tab: 'who', bank: lBank(sc) });
      }
      return out;
    },
    say: () => t('l_describe'), text: () => t('l_describe')
  },
  /* Étape 5 : trouver et corriger l'erreur */
  fix: {
    can: () => lAny(SC_SUBJ).length > 0,
    make(n) { const out = []; for (let i = 0; i < n; i++) { const x = lFix(); if (x) out.push(x); } return out; },
    say: (it) => (it.step ? t('l_fix2') : t('l_fix1')), text: (it) => (it.step ? t('l_fix2') : t('l_fix1'))
  },
  /* Étape 5 : raconter une petite histoire, image par image */
  tell: {
    can: () => TELL.some((s) => s.steps.every((x) => lHas(x.v))),
    make() {
      const st = lRnd(TELL.filter((s) => s.steps.every((x) => lHas(x.v)))), s = lRnd(lAny(['garcon', 'fille']));
      return [{ sk: 'tell', key: 's:' + st.id, s, steps: st.steps, pos: 0, pick: {}, story: [] }];
    },
    say: (it) => t('l_tell', { n: it.pos + 1 }), text: (it) => t('l_tell', { n: it.pos + 1 })
  },
  /* Étape 5 : dire la même chose autrement */
  say2: {
    can: () => lAny(['il', 'elle', 'alors', 'parceque']).length === 4,
    make(n) { const out = []; for (let i = 0; i < n; i++) { const x = lSay2(); if (x) out.push(x); } return out; },
    say: (it) => t('l_say2') + ' ' + it.base, text: () => t('l_say2')
  }
};
const lGapText = (g) => [g.pre, '___', g.suf].filter(Boolean).join(' ') + '.';
function lFindPool() {
  const cats = homeCats().map((f) => f.id).filter((c) => c !== 'start' && c !== 'saved');
  return lWords(LKINDS).filter((id) => { const w = word(id), c = w.custom ? w.cat : effCat(w); return cats.includes(c) && catIds(c).includes(id); });
}
function lBasketOk(bk) { const pool = lWords(LKINDS); return pool.filter((id) => KIND[bk[0]](word(id))).length >= 2 && pool.filter((id) => KIND[bk[1]](word(id))).length >= 2; }
function lAlt(x, used) {
  const ids = used.map(tokId);
  if (!x || x.t === 'st') return null;
  const k = x.w.k, c = lRnd(lAny(WORDS.filter((w) => w.k === k && w.cat !== 'emo' && PICTO.has(w.ic)).map((w) => w.id)).filter((id) => !ids.includes(id)));
  return c && TK.w(c);
}
/* Écoute à deux éléments */
const LISTEN = {
  adj(d) {
    const ns = lShuf(colNouns()), n = ns[0], n2 = ns.find((x) => x !== n && colFor(x).length > 1) || ns[1];
    const cs = lShuf(colFor(n)), c = cs[0], c2 = cs[1] || lRnd(ALLCOL.filter((x) => x !== c && lOk(x)));
    if (!n || !n2 || !c || !c2) return null;
    const opts = [[n, c], [n, c2], [n2, colFor(n2).includes(c) ? c : lRnd(colFor(n2))]];
    if (d >= 3) opts.push([n2, lRnd(colFor(n2).filter((x) => x !== opts[2][1])) || c2]);
    const uniq = opts.filter((o, i) => opts.findIndex((q) => q[0] === o[0] && q[1] === o[1]) === i);
    return { sk: 'two', key: 'g:adj', mode: 'adj', say: lSay([TK.st('where'), TK.w(n), TK.w(c)]), ch: lShuf(uniq.map((o) => ({ v: o.join('+'), html: lCombo('adj', o) }))), ans: n + '+' + c };
  },
  size(d) {
    const ns = lShuf(lWords(['animal', 'thing'])), n = ns[0], n2 = ns[1], s = lRnd(['grand', 'petit']), s2 = s === 'grand' ? 'petit' : 'grand';
    if (!n || !n2) return null;
    const opts = [[n, s], [n, s2]].concat(d >= 3 ? [[n2, s]] : []);
    return { sk: 'two', key: 'g:size', mode: 'size', say: lSay([TK.st('where'), TK.w(n), TK.w(s)]), ch: lShuf(opts.map((o) => ({ v: o.join('+'), html: lCombo('size', o) }))), ans: n + '+' + s };
  }
};
function lCombo(mode, o) {
  const w0 = word(o[0]), w1 = word(o[1]);
  if (mode === 'adj') return `<span class="cb cb-adj"><span class="cb-a">${pic(w0)}</span><span class="cb-col">${pic(w1)}</span></span>`;
  return `<span class="cb cb-size ${o[1]}"><span class="cb-a">${pic(w0)}</span></span>`;
}
const lComboLabel = (it, v) => { const [a, b] = v.split('+'); return lSay([TK.st('where'), TK.w(a), TK.w(b)]).replace(/^(Où (est|sont)|Where (is|are)) /, '').replace(/\s*\?$/, ''); };

/* Étape 4 : options de chaque détail à ajouter */
function lEnrichOpts(sc, k) {
  const pickOthers = (all, right, n) => lShuf([right].concat(lShuf(all.filter((x) => x !== right)).slice(0, n)));
  if (k === 'oa') return pickOthers(lAny(ALLCOL), sc.oa, 2);
  if (k === 'l') return pickOthers(lAny(['cuisine', 'chambre', 'parc', 'ecole', 'piscine', 'jardin', 'plage', 'maison']), sc.l, 2);
  if (k === 't') return pickOthers(lAny(['hier', 'demain', 'maintenant']), sc.t, 2);
  if (k === 'sa') return lShuf(['petit', 'grand']);
  if (k === 'm') return pickOthers(lAny(['vite', 'lentement', 'joyeusement', 'doucement']), sc.m, 2);
  return [];
}
function lEnrichQ(it) {
  const k = it.steps[it.done.length], sc = it.sc;
  if (!k) return '';
  if (k === 'oa') return t('l_q_color', { o: noDot(lSay([TK.st('where'), TK.w(sc.o)])).replace(/^(Où (est|sont)|Where (is|are)) /, '').replace(/\s*\?$/, '') });
  if (k === 'sa') return t('l_q_size', { s: lNP(sc.s) });
  return t({ l: 'l_q_where', t: 'l_q_when', m: 'l_q_how' }[k]);
}
const lEnrichToks = (it) => lSceneToks(it.sc, ['o'].concat(it.done));

/* Étape 4 : le mot qui a du sens (le premier de opts est le bon) */
const GAPS = [
  { ok: () => lAny(['boire', 'eau', 'pain', 'ballon']).length === 4, make: () => { const s = lRnd(lAny(SC_SUBJ)); return { opts: [lRnd(lAny(['eau', 'lait', 'jus'])), lRnd(lAny(['pain', 'gateau'])), lRnd(lAny(['ballon', 'livre']))], toks: (o) => [TK.w(s), TK.w('boire'), TK.w(o)] }; } },
  { ok: () => lAny(['manger', 'pomme', 'livre', 'eau']).length === 4, make: () => { const s = lRnd(lAny(SC_SUBJ)); return { opts: [lRnd(lAny(['pomme', 'banane', 'pain'])), lRnd(lAny(['livre', 'ballon'])), lRnd(lAny(['chaussures', 'bonnet']))], toks: (o) => [TK.w(s), TK.w('manger'), TK.w(o)] }; } },
  { ok: () => lAny(['nager', 'piscine', 'cuisine', 'chambre']).length === 4, make: () => { const s = lRnd(lAny(SC_SUBJ)); return { opts: [lRnd(lAny(['piscine', 'plage'])), 'cuisine', 'chambre'], toks: (o) => [TK.w(s), TK.w('nager'), TK.w(o)] }; } },
  { ok: () => lAny(['dormir', 'chambre', 'piscine', 'parc']).length === 4, make: () => { const s = lRnd(lAny(SC_SUBJ)); return { opts: ['chambre', 'piscine', 'parc'], toks: (o) => [TK.w(s), TK.w('dormir'), TK.w(o)] }; } },
  { ok: () => lAny(['froid', 'manteau', 'tshirt']).length === 3, make: () => { const s = lRnd(lAny(['garcon', 'fille'])), p = pronOf(s); return { opts: ['manteau', lRnd(lAny(['tshirt', 'chaussettes'])), 'pomme'], toks: (o) => [TK.w(s), TK.w('froid'), TK.w('alors'), TK.w(p), TK.w('prendre'), TK.w(o)] }; } }
];

/* Étape 4 : deux idées et le bon mot pour les relier */
const CONNECT = [
  () => ({ a: ['content'], b: [lRnd(lAny(['jouer', 'danser', 'chanter']))], c: 'parceque' }),
  () => ({ a: ['fatigue'], b: [lRnd(lAny(['jouer', 'courir', 'danser']))], c: 'mais' }),
  () => ({ a: ['manger'], b: ['dormir'], c: 'apres' }),
  () => ({ a: ['triste'], b: ['pluie'], c: 'parceque' }),
  () => ({ a: ['mains'], b: ['manger'], c: 'apres' })
];

/* Étape 4 : transformer */
function lChange() {
  const sc = lScene({ needObj: 1 }), base = lSay([TK.w('je'), TK.w(sc.v)].concat(sc.o ? [TK.w(sc.o)] : [])), type = lRnd(['sub', 'past', 'plural']);
  const rest = sc.o ? [TK.w(sc.o)] : [];
  const nousV = noDot(lSay([TK.w('nous'), TK.w(sc.v)])).split(' ').slice(1).join(' ');
  if (type === 'sub') {
    const p = lRnd(['il', 'elle']), q = p === 'il' ? 'elle' : 'il', ok = lSay([TK.w(p), TK.w(sc.v)].concat(rest));
    const okV = noDot(lSay([TK.w(p), TK.w(sc.v)])).split(' ').slice(1).join(' ');
    return { sk: 'change', key: 'g:change', q: t('l_change_sub', { p }), base, ans: ok, ch: lShuf([ok, ok.replace(okV, nousV), lSay([TK.w(q), TK.w(sc.v)].concat(rest))]).filter((x, i, a) => a.indexOf(x) === i) };
  }
  if (type === 'past') {
    const ok = lSay([TK.w('hier'), TK.w('je'), TK.w(sc.v)].concat(rest)), now = lSay([TK.w('je'), TK.w(sc.v)].concat(rest)), fut = lSay([TK.w('demain'), TK.w('je'), TK.w(sc.v)].concat(rest));
    const hier = cap1(label(word('hier')));
    return { sk: 'change', key: 'g:change', q: t('l_change_past'), base, ans: ok, ch: lShuf([ok, hier + ', ' + low1(now), hier + ', ' + low1(fut.replace(/^[^,]+, /, ''))]).filter((x, i, a) => a.indexOf(x) === i) };
  }
  const ok = lSay([TK.w('ils'), TK.w(sc.v)].concat(rest)), ilsV = noDot(lSay([TK.w('ils'), TK.w(sc.v)])).split(' ').slice(1).join(' '), ilV = noDot(lSay([TK.w('il'), TK.w(sc.v)])).split(' ').slice(1).join(' ');
  return { sk: 'change', key: 'g:change', q: t('l_change_pl'), base, ans: ok, ch: lShuf([ok, ilsV !== ilV ? ok.replace(ilsV, ilV) : ok.replace(/^\S+/, cap1(label(word('il')))), lSay([TK.w('il'), TK.w(sc.v)].concat(rest))]).filter((x, i, a) => a.indexOf(x) === i) };
}

/* Étape 5 : banque de mots par catégories pour décrire l'image */
function lBank(sc) {
  const subj = lShuf([sc.s].concat(lShuf(lAny(SC_SUBJ).filter((x) => x !== sc.s)).slice(0, 2), lAny(['il', 'elle'])));
  const verbs = lShuf([sc.v].concat(lShuf(lAny(Object.keys(SC_ACT)).filter((x) => x !== sc.v)).slice(0, 2)));
  const what = lShuf([sc.o].concat(lShuf(lAny(Object.values(SC_ACT).flatMap((a) => a.o)).filter((x) => x !== sc.o)).slice(0, 2))).filter(Boolean);
  const how = lShuf(lAny(['petit', 'grand', sc.oa, lRnd(ALLCOL.filter((c) => c !== sc.oa)), sc.m, lRnd(['vite', 'lentement', 'joyeusement', 'doucement'].filter((m) => m !== sc.m))]).filter((x, i, a) => x && a.indexOf(x) === i));
  const where = lShuf([sc.l].concat(lShuf(lAny(['cuisine', 'chambre', 'parc', 'ecole', 'piscine', 'jardin', 'plage'])).filter((x) => x !== sc.l).slice(0, 2))).filter(Boolean);
  const when = lAny(['hier', 'aujourdhui', 'maintenant', 'demain']);
  const why = lAny(['parceque', 'beautemps', 'pluie', 'content', 'fatigue']);
  return { who: subj, act: verbs, what, how, where, when, why };
}
const BANK_TABS = ['who', 'act', 'what', 'how', 'where', 'when', 'why'];
/* Remet les mots de l'enfant dans l'ordre d'une phrase française (l'ordre a été travaillé à l'étape 3) */
function lDescribeToks(ids, sc) {
  const rank = (id) => { const w = word(id); if (w.k === 'time') return 0; if (w.k === 'person' || w.k === 'pron') return 1; if (['petit', 'grand'].includes(id)) return 2; if (w.k === 'verb') return 3; if (w.k === 'adv') return 4; if (NOUNK.includes(w.k) && w.k !== 'place') return 5; if (w.cat === 'colors') return 6; if (w.k === 'place') return 7; if (id === 'parceque') return 8; return 9; };
  const out = ids.slice().sort((a, b) => rank(a) - rank(b)).map((id) => TK.w(id)), k = out.findIndex((x) => x.w.id === 'parceque');
  if (k >= 0 && out[k + 1] && out[k + 1].w.k === 'feel') out.splice(k + 1, 0, TK.w(sc ? pronOf(sc.s) : 'il'));
  return out;
}
/* Vérifie la phrase de l'enfant par rapport à l'image : ce qui est juste, ce qui manque, ce qui ne va pas */
function lDescribeCheck(it) {
  const sc = it.sc, ids = it.toks, has = (x) => ids.includes(x);
  const subj = ids.find((id) => ['person', 'pron'].includes(word(id).k)), verb = ids.find((id) => word(id).k === 'verb');
  const wrong = ids.filter((id) => {
    const w = word(id);
    if (w.k === 'person') return id !== sc.s;
    if (w.k === 'pron') return id !== pronOf(sc.s);
    if (w.k === 'verb') return id !== sc.v;
    if (w.k === 'place') return id !== sc.l;
    if (NOUNK.includes(w.k)) return id !== sc.o;
    if (w.cat === 'colors') return id !== sc.oa;
    if (['petit', 'grand'].includes(id)) return id !== sc.sa;
    if (w.k === 'adv') return id !== sc.m;
    if (id === 'hier' || id === 'demain') return id !== sc.t;
    if (id === 'aujourdhui' || id === 'maintenant') return !!sc.t;
    if (id === 'pluie') return true;
    if (id === 'beautemps') return sc.y !== 'beautemps';
    return false;
  });
  const det = { o: sc.o && has(sc.o), oa: sc.oa && has(sc.oa), l: sc.l && has(sc.l), t: (sc.t && has(sc.t)) || (!sc.t && (has('maintenant') || has('aujourdhui'))), sa: sc.sa && has(sc.sa), m: sc.m && has(sc.m), y: has('parceque') && (has(sc.y) || has('content')) };
  const n = Object.values(det).filter(Boolean).length;
  const missing = ['o', 'l', 't', 'm', 'y'].filter((k) => !det[k] && (k === 't' || k === 'y' || sc[k]));
  return { subj, verb, wrong, n, missing };
}

/* Étape 5 : corriger une phrase (accord, conjugaison, pronom, temps) */
function lFix() {
  const sc = lScene({ needObj: 1 }), rest = sc.o ? [TK.w(sc.o)] : [], type = lRnd(LANG() === 'fr' ? ['agree', 'conj', 'pron', 'tense'] : ['conj', 'pron', 'tense']);
  let ok, bad;
  if (type === 'agree') {
    const s = lRnd(lAny(['fille', 'maman', 'soeur'])), a = lRnd(lAny(['content', 'fatigue', 'petit', 'grand']));
    ok = lSay([TK.w(s), TK.w(a)]); const m = (word(a).fr || {}).m; bad = ok.replace(new RegExp('\\S+(?=\\.$)'), m);
    sc.s = s; sc.v = null; sc.o = null; sc.l = null; sc.m = null; sc.mood = a;
  } else if (type === 'conj') {
    ok = lSay([TK.w(sc.s), TK.w(sc.v)].concat(rest));
    if (LANG() === 'fr') { const okV = noDot(lSay([TK.w(pronOf(sc.s)), TK.w(sc.v)])).split(' ').slice(1)[0], nv = noDot(lSay([TK.w('nous'), TK.w(sc.v)])).split(' ').slice(1).filter((x) => x !== 'nous')[0]; bad = ok.replace(' ' + okV + ' ', ' ' + nv + ' ').replace(' ' + okV + '.', ' ' + nv + '.'); } else bad = ok.replace(' is ', ' are ');
  } else if (type === 'pron') {
    const p = pronOf(sc.s), q = p === 'il' ? 'elle' : 'il';
    ok = lSay([TK.w(p), TK.w(sc.v)].concat(rest)); bad = lSay([TK.w(q), TK.w(sc.v)].concat(rest));
  } else {
    sc.t = 'hier';
    ok = lSay([TK.w('hier'), TK.w(sc.s), TK.w(sc.v)].concat(rest));
    bad = cap1(label(word('hier'))) + ', ' + low1(lSay([TK.w(sc.s), TK.w(sc.v)].concat(rest)));
  }
  if (!bad || bad === ok) return null;
  const g = lGap([ok, bad]), W = noDot(bad).split(' '), pre = g.pre ? g.pre.split(' ').length : 0, len = g.parts[1].split(' ').length;
  const third = type === 'tense' ? noDot(lSay([TK.w('demain'), TK.w(sc.s), TK.w(sc.v)].concat(rest))).split(' ').slice(pre, pre + 2).join(' ') : null;
  return { sk: 'fix', key: 'x:fix', type, sc, ok, bad, words: W, wi: pre, wn: len, right: g.parts[0], ch: lShuf([g.parts[0], g.parts[1]].concat(third && third !== g.parts[0] && third !== g.parts[1] ? [third] : [])), step: 0 };
}

/* Étape 5 : histoires en 3 images (connecteur, qui, fait quoi, où ou quoi) */
const TELL = [
  { id: 'matin', steps: [{ v: 'lever', c: 'chambre' }, { v: 'habiller', c: 'chambre' }, { v: 'manger', c: 'pain' }] },
  { id: 'repas', steps: [{ v: 'mains', c: 'sdb' }, { v: 'manger', c: 'soupe' }, { v: 'brosser', c: 'sdb' }] },
  { id: 'parc', steps: [{ v: 'sortir', c: 'parc' }, { v: 'jouer', c: 'ballon' }, { v: 'rentrer', c: 'maison' }] },
  { id: 'piscine', steps: [{ v: 'nager', c: 'piscine' }, { v: 'boire', c: 'eau' }, { v: 'dormir', c: 'chambre' }] }
];
const TELL_C = ['l_first', 'l_then', 'l_last'];
function lTellRows(it) {
  const st = it.steps[it.pos], others = (pool, right) => lShuf([right].concat(lShuf(pool.filter((x) => x !== right)).slice(0, 2)));
  if (!it.rows || it.rows.pos !== it.pos) it.rows = { pos: it.pos, c: lShuf([0, 1, 2]), who: lShuf([it.s, pronOf(it.s), it.s === 'garcon' ? 'fille' : 'garcon']), v: others(lAny(it.steps.map((x) => x.v).concat(['dormir', 'courir', 'lire'])), st.v), x: others(lAny(['chambre', 'cuisine', 'parc', 'maison', 'pain', 'soupe', 'ballon', 'eau', 'sdb', 'piscine']), st.c) };
  return it.rows;
}
const lTellSent = (it, k, who) => { const st = it.steps[k]; return t(TELL_C[k]) + ' ' + low1(lSay([TK.w(who), TK.w(st.v), TK.w(st.c)])); };

/* Étape 5 : dire autrement */
function lSay2() {
  const s = lRnd(lAny(['garcon', 'fille'])), p = pronOf(s), q = p === 'il' ? 'elle' : 'il', type = lRnd(['pron', 'cause', 'time']);
  if (type === 'pron') {
    const v = lRnd(lAny(Object.keys(SC_ACT))), o = lRnd(lAny(SC_ACT[v].o)), r = o ? [TK.w(o)] : [], o2 = lRnd(lAny(SC_ACT[v].o.filter((x) => x !== o)));
    const base = lSay([TK.w(s), TK.w(v)].concat(r)), ok = lSay([TK.w(p), TK.w(v)].concat(r));
    return { sk: 'say2', key: 'x:say2', base, ans: ok, ch: lShuf([ok, lSay([TK.w(q), TK.w(v)].concat(r)), o2 ? lSay([TK.w(p), TK.w(v), TK.w(o2)]) : lSay([TK.w(p), TK.w('dormir')])]) };
  }
  if (type === 'cause') {
    const v = lRnd(lAny(['jouer', 'danser', 'chanter'])), base = lSay([TK.w(p), TK.w(v), TK.w('parceque'), TK.w(p), TK.w('content')]);
    const ok = lSay([TK.w(p), TK.w('content'), TK.w('alors'), TK.w(p), TK.w(v)]);
    return { sk: 'say2', key: 'x:say2', base, ans: ok, ch: lShuf([ok, lSay([TK.w(p), TK.w(v), TK.w('alors'), TK.w(p), TK.w('content')]), lSay([TK.w(p), TK.w('content'), TK.w('mais'), TK.w(p), TK.w(v)])]) };
  }
  const v = lRnd(lAny(['manger', 'jouer', 'lire'])), o = lRnd(lAny(SC_ACT[v].o)), base = lSay([TK.w('hier'), TK.w(s), TK.w(v), TK.w(o)]);
  const past = noDot(lSay([TK.w('hier'), TK.w(s), TK.w(v), TK.w(o)])).replace(/^[^,]+, /, ''), ok = cap1(past) + ' ' + label(word('hier')) + '.';
  return { sk: 'say2', key: 'x:say2', base, ans: ok, ch: lShuf([ok, lSay([TK.w('demain'), TK.w(s), TK.w(v), TK.w(o)]), cap1(noDot(lSay([TK.w(s), TK.w(v), TK.w(o)]))) + ' ' + label(word('hier')) + '.']) };
}

/* ---------- Déroulement d'une séance ---------- */
function lPlan(force) {
  const L = LP(), n = L.set.len, lv = LLV();
  const ok = (a) => !L.set.off[a] && LEX[a].can();
  const cur = LACTS[lv].filter(ok);
  if (force) return ok(force) ? LEX[force].make(n).slice(0, n).map((it) => Object.assign(it, { err: 0 })) : [];
  if (!cur.length) return [];
  /* une révision de l'étape d'avant pour commencer, puis 2 ou 3 activités de l'étape, les moins récentes d'abord */
  const prev = lv > 1 ? LACTS[lv - 1].filter(ok) : [], q = [];
  if (prev.length) q.push(...LEX[lRnd(prev)].make(1).slice(0, 1).map((it) => Object.assign(it, { review: 1 })));
  const sks = cur.slice().sort((a, b) => lSkill(a).last - lSkill(b).last).slice(0, n >= 8 ? 3 : 2);
  const per = Math.ceil((n - q.length) / sks.length);
  sks.forEach((sk) => { if (q.length < n) q.push(...LEX[sk].make(Math.min(per, n - q.length)).slice(0, n - q.length)); });
  return q.filter(Boolean).map((it) => Object.assign(it, { err: 0 }));
}
function lStart(force) {
  L_TH = lChooseTheme();
  const q = lPlan(force);
  if (!q.length) { toast(t('l_none')); return; }
  U.L = { q, i: 0, t0: Date.now(), res: [], lock: false, len: q.length, pid: P().id, th: L_TH };
  render(); lPrompt(120);
}
function lCur() { return U.L && !U.L.done && U.L.q && U.L.q[U.L.i]; }
function lPrompt(delay) {
  clearTimeout(U.lT);
  U.lT = setTimeout(() => { const it = lCur(); if (it && U.tab === 'learn' && !U.layer) say(LEX[it.sk].say(it)); }, delay || 0);
}
/* Enregistre la séance (ou la met à jour) : rien n'est perdu si l'appli se ferme au milieu */
function lRecord() {
  const L = LP(), r = U.L.res, now = Date.now();
  if (!r.length) return;
  const sk = {};
  r.forEach((x) => { const s = (sk[x.sk] = sk[x.sk] || [0, 0]); s[1]++; if (x.res === 2) s[0]++; });
  const e = { t: U.L.t0, dur: Math.round((now - U.L.t0) / 1000), n: r.length, ok: r.filter((x) => x.res === 2).length, hint: r.filter((x) => x.res === 1).length, model: r.filter((x) => x.res === 0).length, sk, lvl: LLV(), words: r.map((x) => x.id).filter(Boolean), learned: U.L.learned || [], said: U.L.said || [] };
  const i = L.sessions.findIndex((x) => x.t === e.t);
  if (i >= 0) L.sessions[i] = e; else L.sessions.push(e);
  if (L.sessions.length > 150) L.sessions.splice(0, L.sessions.length - 150);
  save();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && S && U.L && !U.L.done && !U.L.book && U.L.res && U.L.res.length && U.L.pid === P().id) { lRecord(); saveNow(); }
});
function lFinish() {
  const r = U.L.res;
  lRecord();
  U.L.done = true;
  render();
  if (r.length) say(t('l_end_say'));
}
function lResult(it, res) {
  const m = lMark(it.key, res), id = it.id || null;
  lAdapt(it.sk, res === 2);
  U.L.res.push({ sk: it.sk, key: it.key, res, id });
  if (id && res === 2 && m.b === 3 && m.n >= 3 && !(U.L.learned || []).includes(id)) (U.L.learned = U.L.learned || []).push(id);
  if (res === 0 && !it.retry && U.L.q.length < U.L.len + 2 && ['see', 'find', 'two', 'pron', 'verb'].includes(it.sk)) U.L.q.push(Object.assign({}, it, { ch: it.ch ? lShuf(it.ch) : undefined, err: 0, retry: true, nav: 'home', pg: 0 }));
  save();
}
function lNext() {
  clearTimeout(U.lNextT);
  if (!U.L) return;
  U.L.i++; U.L.lock = false;
  if (U.L.i >= U.L.q.length) return lFinish();
  render(); lPrompt(80);
}
function lGood(el, it, text) {
  U.L.lock = true;
  const res = it.err === 0 ? 2 : it.err === 1 ? 1 : 0;
  lResult(it, res);
  if (el) el.classList.add('l-ok');
  $$('.l-stage').forEach((s) => s.classList.add('l-solved'));
  const said = noDot(String(text).replace(new RegExp('^(' + [1, 2, 3].map((k) => t('l_ok' + k).replace(/[.*+?^${}()|[\]\\!]/g, '\\$&')).join('|') + ')\\s*'), ''));
  if (/[a-z]/i.test(said) && ['guided', 'order', 'pron', 'verb', 'enrich', 'gap', 'connect', 'change', 'describe', 'fix', 'tell', 'say2', 'who'].includes(it.sk)) (U.L.said = U.L.said || []).push(said);
  if (LP().set.sound) chime();
  buzz(18);
  const go = () => { if (U.L && !U.L.done && U.L.q[U.L.i] === it) lNext(); };
  /* Réponse juste : on parle tout de suite et on enchaîne dès la fin de la phrase (un appui passe à la suite).
     Au moins 0,9 s pour voir la bonne réponse, même si la voix ne marche pas. */
  const t0 = Date.now();
  setTimeout(() => say(text, { onEnd: () => setTimeout(go, Math.max(120, t0 + 650 - Date.now())) }), LP().set.sound ? 60 : 0);
  U.lNextT = setTimeout(go, 1000 + String(text).length * 40);
  U.L.skipAt = Date.now() + 150;
}
/* Pendant le bravo, toucher l'écran passe à la question suivante */
document.addEventListener('click', (e) => {
  if (!U.L || !U.L.lock || U.L.done || !U.L.skipAt || Date.now() < U.L.skipAt || U.tab !== 'learn' || !e.target.closest('.learn') || e.target.closest('[data-act=lstop]')) return;
  e.stopPropagation(); e.preventDefault(); U.L.skipAt = 0; stopSpeech(); lNext();
}, true);
function lMiss(el, it, goodSel, goodLabel) {
  it.err++;
  if (el) { el.classList.remove('l-no'); void el.offsetWidth; el.classList.add('l-no'); }
  buzz(8);
  const g = goodSel && $(goodSel);
  if (it.err === 1) { if (g) g.classList.add('l-hint'); say(t('l_try') + ' ' + LEX[it.sk].say(it)); } else { if (g) { g.classList.remove('l-hint'); g.classList.add('l-model'); } say(t('l_model', { w: goodLabel || '' })); }
}
/* Une étape d'une activité à plusieurs étapes est réussie : on dit la réussite, sans passer à la suite */
function lStep(text) { if (LP().set.sound) chime(); buzz(14); if (text) say(text); }

/* ---------- Affichage ---------- */
function viewLearn() {
  if (U.L && U.L.pid && U.L.pid !== P().id) U.L = null;
  if (!U.L) return lHome();
  if (U.L.book) return lBook();
  if (U.L.done) return lSummary();
  const it = lCur();
  if (!it) return lHome();
  const lv = actLvl(it.sk);
  const dots = U.L.q.map((x, i) => `<i class="${i < U.L.i ? 'done' : i === U.L.i ? 'cur' : ''}"></i>`).join('');
  const showT = lText() || !['see', 'find'].includes(it.sk);
  const head = `<div class="l-top"><button class="l-x" data-act="lstop" aria-label="${t('l_stop')}">${UI('clear')}</button><div class="l-dots" aria-label="${t('l_progress', { a: U.L.i + 1, b: U.L.q.length })}">${dots}</div><span class="l-badge lv${lv}">${it.review ? t('l_review') : t('l_step_short', { n: lv })}</span>${U.L.th && ['see', 'pairs', 'find'].includes(it.sk) ? `<span class="l-theme">${PICTO(word(LTH_IC[U.L.th]) ? word(LTH_IC[U.L.th]).ic : ACT_IC[it.sk])}<span>${t('th_' + U.L.th)}</span></span>` : `<span class="l-theme l-skn">${PICTO(ACT_IC[it.sk])}<span>${t('l_sk_' + it.sk)}</span></span>`}</div>`;
  const prompt = `<div class="l-prompt"><button class="l-ear" data-act="lsay" aria-label="${t('l_replay')}">${UI('speak')}</button><div class="l-q">${showT ? `<b>${esc(LEX[it.sk].text(it))}</b>` : `<b class="l-listen">${t('l_listen')}</b>`}${it.sk === 'guided' && it.model ? lModelStrip(it) : ''}</div></div>`;
  return `<div class="learn l-play la-${it.sk} lv${lv}">${head}${prompt}<div class="l-stage">${LSTAGE[it.sk](it)}</div></div>`;
}
function lTile(x) {
  if (x.t === 'st') { const s = STARTERS.find((y) => y.id === x.id); return { col: s.col, html: picFor('st:' + s.id, 'st_' + s.id), lbl: s[UIL()] }; }
  return { col: colOf(x.w), html: pic(x.w), lbl: label(x.w) };
}
function lModelStrip(it) { return `<div class="l-model-strip">${it.toks.map((x) => { const v = lTile(x); return `<span class="tok c-${v.col}">${v.html}</span>`; }).join('')}</div>`; }
function lCard(id, act, extra) {
  const w = word(id), L = label(w);
  return `<button class="cell l-card c-${colOf(w)}${longW(L) ? ' long' : ''}" data-act="${act}" data-v="${esc(id)}"${extra || ''}><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span></button>`;
}
const lCols = (n) => (n <= 4 ? 2 : 3);
const lChoiceText = (ch, act) => `<div class="l-opts">${ch.map((c) => `<button class="l-opt" data-act="${act}" data-v="${esc(c.v)}">${esc(c.lbl)}</button>`).join('')}</div>`;
const lSent = (txt, cls) => `<p class="l-sent${cls ? ' ' + cls : ''}">${esc(txt)}</p>`;
function lSlots(it, toks, pos) {
  return `<div class="l-slots" style="--n:${toks.length}">${toks.map((x, i) => { if (i < pos) { const v = lTile(x); return `<span class="l-slot full c-${v.col}"><span class="pic">${v.html}</span><span class="lbl">${esc(v.lbl)}</span></span>`; } return `<span class="l-slot${i === pos ? ' next' : ''}"></span>`; }).join('')}</div>`;
}
function lTiles(it) {
  const used = it.used || [];
  return `<div class="l-tiles">${it.tiles.map((tl, i) => { if (used.includes(i)) return '<span class="l-tile gone"></span>'; const v = lTile(tl.x); return `<button class="cell l-tile c-${v.col}${longW(v.lbl) ? ' long' : ''}" data-act="ltile" data-i="${i}"><span class="pic">${v.html}</span><span class="lbl">${esc(v.lbl)}</span></button>`; }).join('')}</div>`;
}
const lLive = (it) => (it.pos ? lSent(lSay(it.toks.slice(0, it.pos)), 'live') : '');
const LSTAGE = {
  see: (it) => `<div class="l-grid big n${it.ch.length}" style="--c:${lCols(it.ch.length)}">${it.ch.map((id) => lCard(id, 'lpick')).join('')}</div>`,
  pairs: (it) => lPairsHTML(it),
  link: (it) => lPairsHTML(it),
  find: (it) => lBoard(it),
  who: (it) => `<div class="l-scenes${it.byAct ? ' pickable' : ''}">${it.sc.map((s, k) => `<button class="l-scene-b" ${it.byAct ? `data-act="lpick" data-v="${k}"` : 'disabled'}>${lSceneHTML(s, 'mini')}<span class="lbl">${esc(label(word(s.s)))}</span></button>`).join('')}</div>${it.byAct ? '' : `<div class="l-grid n${it.ch.length}" style="--c:3">${it.ch.map((v) => lCard(v, 'lpick')).join('')}</div>`}`,
  basket: (it) => {
    const cur = it.q[it.pos];
    return `<div class="l-basket"><button class="l-bk" data-act="lbk" data-v="0"><span class="l-bk-t">${t('l_bk_' + it.bk[0])}</span><span class="l-bk-in">${it.q.slice(0, it.pos).filter((x) => x[1] === 0).map((x) => `<i>${pic(word(x[0]))}</i>`).join('')}</span></button>
      <div class="l-bk-cur">${cur ? lCard(cur[0], 'lsayw') : ''}<small>${it.pos + 1}/${it.q.length}</small></div>
      <button class="l-bk" data-act="lbk" data-v="1"><span class="l-bk-t">${t('l_bk_' + it.bk[1])}</span><span class="l-bk-in">${it.q.slice(0, it.pos).filter((x) => x[1] === 1).map((x) => `<i>${pic(word(x[0]))}</i>`).join('')}</span></button></div>`;
  },
  two: (it) => `<div class="l-grid n${it.ch.length}" style="--c:${lCols(it.ch.length)}">${it.ch.map((c) => `<button class="cell l-card l-combo" data-act="lpick" data-v="${esc(c.v)}"><span class="pic">${c.html}</span><span class="lbl">${esc(lComboLabel(it, c.v))}</span></button>`).join('')}</div>`,
  order: (it) => `<div class="l-row">${lSceneHTML(it.sc)}<div class="l-col">${lSlots(it, it.toks, it.pos)}${lLive(it)}</div></div>${lTiles(it)}`,
  guided: (it) => `${lSlots(it, it.toks, it.pos)}${lLive(it)}${lTiles(it)}`,
  pron: (it) => `<div class="l-row">${lSceneHTML(it.sc)}<div class="l-col">${lSent(lGapText(it.gap), 'gap')}${lChoiceText(it.ch, 'lpick')}</div></div>`,
  verb: (it) => `<div class="l-row">${lSceneHTML(it.sc)}<div class="l-col">${lSent(lGapText(it.gap), 'gap')}${lChoiceText(it.ch, 'lpick')}</div></div>`,
  enrich: (it) => {
    const k = it.steps[it.done.length], opts = it.stepOpts[it.done.length] || [];
    return `<div class="l-row">${lSceneHTML(it.sc)}<div class="l-col">${lSent(lSay(lEnrichToks(it)), 'grow-s')}<div class="l-steps">${it.steps.map((s, i) => `<i class="${i < it.done.length ? 'on' : ''}"></i>`).join('')}</div></div></div>${k ? `<div class="l-grid n${opts.length}" style="--c:${opts.length}">${opts.map((id) => lCard(id, 'lpick')).join('')}</div>` : ''}`;
  },
  gap: (it) => `${it.sc ? lSceneHTML(it.sc) : ''}${lSent(lGapText(it.gap), 'gap')}${lChoiceText(it.ch, 'lpick')}`,
  connect: (it) => `<div class="l-two"><div class="l-idea">${it.pics[0].map((id) => pic(word(id))).join('')}<p>${esc(noDot(it.a))}</p></div><div class="l-join">?</div><div class="l-idea">${it.pics[1].map((id) => pic(word(id))).join('')}<p>${esc(low1(noDot(it.b)))}</p></div></div><div class="l-grid n3" style="--c:3">${it.ch.map((id) => lCard(id, 'lpick')).join('')}</div>`,
  change: (it) => `${lSent(it.base, 'base')}<div class="l-opts col">${it.ch.map((s) => `<button class="l-opt" data-act="lpick" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`,
  say2: (it) => `${lSent(it.base, 'base')}<div class="l-opts col">${it.ch.map((s) => `<button class="l-opt" data-act="lpick" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`,
  describe: (it) => {
    const ids = it.toks, txt = ids.length ? lSay(lDescribeToks(ids, it.sc)) : '', chk = it.check;
    return `<div class="l-row">${lSceneHTML(it.sc, 'rich')}<div class="l-col">
      <div class="l-made">${ids.map((id, i) => `<button class="tok-chip c-${colOf(word(id))}${chk && chk.wrong.includes(id) ? ' bad' : ''}" data-act="ldel" data-i="${i}" aria-label="${esc(t('l_remove', { w: label(word(id)) }))}">${pic(word(id))}<span>${esc(label(word(id)))}</span></button>`).join('') || `<span class="muted">${t('l_describe_empty')}</span>`}</div>
      ${txt ? lSent(txt, 'live') : ''}
      ${chk ? `<div class="l-meter"><b>${t('l_details', { n: chk.n })}</b>${chk.missing.length ? `<small>${t('l_add_more', { w: chk.missing.map((k) => t('l_tab_' + { o: 'what', l: 'where', t: 'when', m: 'how', y: 'why' }[k])).join(', ') })}</small>` : ''}</div>` : ''}</div></div>
      <div class="l-tabs">${BANK_TABS.map((k) => `<button class="l-tab${it.tab === k ? ' on' : ''}" data-act="ltab" data-v="${k}">${t('l_tab_' + k)}</button>`).join('')}</div>
      <div class="l-bank">${(it.bank[it.tab] || []).map((id) => `<button class="cell l-tile c-${colOf(word(id))}${ids.includes(id) ? ' used' : ''}" data-act="ladd" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span class="lbl">${esc(label(word(id)))}</span></button>`).join('')}</div>
      <div class="l-done-row"><button class="btn" data-act="lundo" ${ids.length ? '' : 'disabled'}>${UI('back')}<span>${t('l_undo')}</span></button><button class="btn primary" data-act="lcheck" ${ids.length >= 2 ? '' : 'disabled'}>${UI('check')}<span>${t('l_finish')}</span></button></div>`;
  },
  fix: (it) => `${lSceneHTML(it.sc)}<p class="l-sent words">${it.words.map((w, i) => `<button class="l-word${i >= it.wi && i < it.wi + it.wn && it.step ? ' bad' : ''}" data-act="lword2" data-i="${i}" ${it.step ? 'disabled' : ''}>${esc(w)}</button>`).join(' ')}.</p>${it.step ? `<div class="l-opts">${it.ch.map((c) => `<button class="l-opt" data-act="lpick" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`,
  tell: (it) => {
    if (it.pos >= it.steps.length) return `<div class="l-col">${it.story.map((s) => `<p class="l-told">${esc(s)}</p>`).join('')}</div>`;
    const st = it.steps[it.pos], R = lTellRows(it), pk = it.pick;
    const row = (k, opts, lbl) => `<div class="l-trow"><span class="l-trow-t">${lbl}</span><div class="l-trow-o">${opts.map((v) => `<button class="l-opt sm${pk[k] === v ? ' on' : ''}" data-act="ltell" data-k="${k}" data-v="${esc(v)}">${esc(k === 'c' ? t(TELL_C[v]) : label(word(v)))}</button>`).join('')}</div></div>`;
    const sc = { s: it.s, v: st.v, o: NOUNK.includes(word(st.c).k) && word(st.c).k !== 'place' ? st.c : null, l: word(st.c).k === 'place' ? st.c : null };
    return `<div class="l-story-line">${it.steps.map((x, i) => `<span class="${i < it.pos ? 'done' : i === it.pos ? 'cur' : ''}">${i + 1}</span>`).join('')}</div>
      <div class="l-row">${lSceneHTML(sc)}<div class="l-col">${it.story.map((s) => `<p class="l-told">${esc(s)}</p>`).join('')}</div></div>
      ${row('c', R.c, t('l_tr_when'))}${row('who', R.who, t('l_tab_who'))}${row('v', R.v, t('l_tab_act'))}${row('x', R.x, t('l_tr_what'))}`;
  }
};
function lPairsHTML(it) {
  const sel = it.sel || {};
  const card = (id, side) => {
    const done = it.done.includes(side === 'a' ? id : lPairKey(it, id)), k = it.done.indexOf(side === 'a' ? id : lPairKey(it, id));
    const wordSide = side === 'b' && it.mode === 'word';
    return `<button class="l-pc${done ? ' done p' + k : ''}${sel[side] === id ? ' sel' : ''}${wordSide ? ' word' : ''}" data-act="lpair" data-side="${side}" data-v="${esc(id)}"${wordSide ? '' : ` aria-label="${esc(label(word(id)))}"`} ${done ? 'disabled' : ''}>${wordSide ? `<span class="l-pw">${esc(label(word(id)))}</span>${UI('speak')}` : `<span class="pic">${pic(word(id))}</span>`}</button>`;
  };
  return `<div class="l-pairs"><div class="l-pcol">${it.a.map((id) => card(id, 'a')).join('')}</div><div class="l-pcol">${it.b.map((id) => card(id, 'b')).join('')}</div></div>`;
}
const lPairKey = (it, b) => (it.mode === 'word' ? b : Object.keys(it.pair).find((a) => it.pair[a] === b));
function lBoard(it) {
  if (it.nav === 'home') {
    const cats = homeCats(), side = cats.length <= 4 ? 2 : 3, rows = Math.ceil(cats.length / side);
    return `<div class="l-board"><div class="grid home g${side}" style="--n:${side};--rows:${rows}">${cats.map((f) => `<button class="cell folder c-${f.col}${longW(f.name, 9) ? ' long' : ''}" data-act="lfolder" data-id="${f.id}"><span class="pic">${picFor('cat:' + f.id, f.ic)}</span><span class="lbl">${esc(f.name)}</span></button>`).join('')}</div></div>`;
  }
  const p = P(), side = gridSide(), n = side * side, ids = catIds(it.nav), pages = Math.max(1, Math.ceil(ids.length / n)), pg = Math.min(it.pg || 0, pages - 1);
  const slice = ids.slice(pg * n, pg * n + n); while (slice.length < n) slice.push('__');
  const f = folder(it.nav);
  const cell = (id) => { if (id === '__' || id.startsWith('st:')) return id === '__' ? '<div class="cell empty"></div>' : `<button class="cell c-green" data-act="lword" data-v="${id}"><span class="pic">${picFor(id, 'st_' + id.slice(3))}</span><span class="lbl">${esc((STARTERS.find((s) => 'st:' + s.id === id) || {})[UIL()] || '')}</span></button>`; const w = word(id); if (!w || p.hidden[id]) return '<div class="cell empty"></div>'; const L = label(w); return `<button class="cell c-${colOf(w)}${longW(L) ? ' long' : ''}" data-act="lword" data-v="${esc(id)}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span></button>`; };
  return `<div class="l-board"><div class="board-head in-folder c-${f.col}"><button class="home-btn" data-act="lhome">${UI('home')}<span>${t('home')}</span></button><h2 class="board-title"><span class="crumb-ic">${picFor('cat:' + f.id, f.ic)}</span><span>${esc(f.name)}</span></h2>${pages > 1 ? `<span class="pg-mini"><button class="pg" data-act="lpage" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="pg-n">${pg + 1}/${pages}</span><button class="pg" data-act="lpage" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></span>` : ''}</div><div class="grid g${side}" style="--n:${side}">${slice.map(cell).join('')}</div></div>`;
}
function lHome() {
  const p = P(), L = LP(), lv = LLV(), known = Object.keys(L.items).filter((k) => /^w:/.test(k) && L.items[k].b >= 3).length;
  const acts = LACTS[lv].filter((a) => !L.set.off[a] && LEX[a].can());
  const last = L.sessions[L.sessions.length - 1], todayN = L.sessions.filter((s) => new Date(s.t).toDateString() === new Date().toDateString()).length;
  return `<div class="learn l-home lv${lv}">
    <div class="lh-hero"><span class="lh-pic">${PICTO('apprendre')}</span><div><small class="lh-kick">${t('l_step_short', { n: lv })}</small><h2>${t('lvl' + lv)}</h2><p>${t('lvl_goal_' + lv)}</p></div></div>
    <div class="lh-steps" aria-label="${t('l_steps')}">${[1, 2, 3, 4, 5].map((n) => `<span class="${n < lv ? 'past' : n === lv ? 'now' : ''}">${n}</span>`).join('<i></i>')}</div>
    <button class="l-go" data-act="lgo" ${acts.length ? '' : 'disabled'}><span class="l-go-ic">${UI('play')}</span><span>${t(last ? 'l_go_again' : 'l_go')}${todayN ? `<small>${t('l_today', { n: todayN })}</small>` : ''}</span></button>
    <h3 class="l-h">${t('l_choose')}</h3>
    <div class="l-acts">${acts.map((a) => `<button class="l-act" data-act="lgo" data-sk="${a}"><span class="l-act-ic">${PICTO(ACT_IC[a])}</span><span class="l-act-t">${t('l_sk_' + a)}<small>${t('l_skd_' + a)}</small></span></button>`).join('')}</div>
    <button class="l-book-btn" data-act="lbook"><span class="l-book-ic">${PICTO('livre')}</span><span class="grow">${t('l_book')}</span><b>${known}</b></button>
  </div>`;
}
function lSummary() {
  const r = U.L.res, ids = Array.from(new Set(r.map((x) => x.id).filter((id) => id && word(id)))).slice(0, 12), learned = (U.L.learned || []).filter((id) => word(id)), said = (U.L.said || []).slice(-4);
  const sks = Array.from(new Set(r.map((x) => x.sk)));
  return `<div class="learn l-end">
    <div class="l-end-hero"><span class="l-end-pic">${PICTO('beau')}</span><h2>${t(r.length ? 'l_end' : 'l_end_none')}</h2>${r.length ? `<p>${t('l_end_n', { n: r.length })}</p>` : ''}</div>
    ${sks.length ? `<div class="l-seen"><b>${t('l_did')}</b><div class="l-chips">${sks.map((k) => `<span class="l-chip"><span class="pic">${PICTO(ACT_IC[k])}</span><span>${t('l_sk_' + k)}</span></span>`).join('')}</div></div>` : ''}
    ${learned.length ? `<div class="l-new"><b>${t('l_new_words')}</b><div class="l-chips">${learned.map((id) => `<button class="l-chip" data-act="lsayw" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span></button>`).join('')}</div></div>` : ''}
    ${said.length ? `<div class="l-seen"><b>${t('l_said')}</b>${said.map((s) => `<button class="l-said" data-act="lsays" data-v="${esc(s)}">${UI('speak')}<span>${esc(s)}.</span></button>`).join('')}</div>` : ''}
    ${ids.length ? `<div class="l-seen"><b>${t('l_seen')}</b><div class="l-chips">${ids.map((id) => `<button class="l-chip" data-act="lsayw" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span></button>`).join('')}</div></div>` : ''}
    <div class="l-end-btns"><button class="btn primary big" data-act="lgo">${UI('play')}<span>${t('l_more')}</span></button><button class="btn big" data-act="ltalk">${UI('talk')}<span>${t('l_go_talk')}</span></button><button class="btn ghost big" data-act="lhomeL">${UI('check')}<span>${t('l_done')}</span></button></div>
    ${sks.length ? `<details class="l-tip"><summary>${UI('bulb')}<span>${t('l_tip_title')}</span></summary><p>${t('l_tip_' + lRnd(sks))}</p></details>` : ''}
  </div>`;
}
function lBook() {
  const L = LP(), all = lWords(LKINDS), st = (id) => lState(L.items['w:' + id]);
  const known = all.filter((id) => st(id) === 'known'), doing = all.filter((id) => ['doing', 'review'].includes(st(id)));
  const chip = (id, cls) => `<button class="l-chip ${cls}" data-act="lsayw" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span></button>`;
  return `<div class="learn l-bookv"><div class="l-top"><button class="btn ghost sm" data-act="lhomeL">${UI('prev')}<span>${t('back')}</span></button><h2>${t('l_book')}</h2></div>
    <p class="muted">${t('l_book_help', { n: known.length, b: all.length })}</p>
    <div class="l-chips big">${known.map((id) => chip(id, 'known')).join('') || `<p class="muted">${t('l_book_empty')}</p>`}</div>
    ${doing.length ? `<h3 class="l-h">${t('l_book_doing')}</h3><div class="l-chips">${doing.map((id) => chip(id, 'doing')).join('')}</div>` : ''}</div>`;
}

/* ---------- Appuis ---------- */
const ref = () => { const y = $('.l-stage') ? $('.l-stage').scrollTop : 0; render(); const s = $('.l-stage'); if (s) s.scrollTop = y; };
Object.assign(ACT, {
  lgo: (el) => { const sk = el.dataset.sk; U.L = null; lStart(sk); },
  lsay: () => { const it = lCur(); if (it) say(LEX[it.sk].say(it)); },
  lsayw: (el) => { const w = word(el.dataset.v); if (w) say(label(w)); },
  lsays: (el) => say(el.dataset.v),
  lstop: () => { if (!U.L) return; clearTimeout(U.lNextT); stopSpeech(); if (U.L.res && U.L.res.length) lFinish(); else { U.L = null; render(); } },
  lhomeL: () => { U.L = null; render(); },
  lbook: () => { U.L = { book: true }; render(); },
  ltalk: () => { U.L = null; U.tab = 'talk'; U.cat = 'home'; render(); },
  lpick: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const v = el.dataset.v, sel = (x) => `[data-act=lpick][data-v="${CSS.escape(x)}"]`;
    switch (it.sk) {
      case 'see': return v === it.id ? lGood(el, it, lOkText(word(it.id))) : lMiss(el, it, sel(it.id), label(word(it.id)));
      case 'two': return v === it.ans ? lGood(el, it, lPraise() + ' ' + it.say) : lMiss(el, it, sel(it.ans), lComboLabel(it, it.ans));
      case 'who': {
        const ok = it.byAct ? +v === it.ans : v === it.sc[it.ans].v, s = it.sc[it.ans];
        return ok ? lGood(el, it, lPraise() + ' ' + lSay([TK.w(s.s), TK.w(s.v)])) : lMiss(el, it, it.byAct ? sel(String(it.ans)) : sel(s.v), it.byAct ? label(word(s.s)) : label(word(s.v)));
      }
      case 'pron': case 'verb': case 'gap': return v === it.ans ? lGood(el, it, it.full) : lMiss(el, it, sel(it.ans), (it.ch.find((c) => c.v === it.ans) || {}).lbl);
      case 'connect': return v === it.ans ? lGood(el, it, it.full) : lMiss(el, it, sel(it.ans), label(word(it.ans)));
      case 'change': case 'say2': return v === it.ans ? lGood(el, it, it.ans) : lMiss(el, it, sel(it.ans), it.ans);
      case 'enrich': {
        const k = it.steps[it.done.length], right = k === 'sa' ? it.sc.sa : it.sc[k];
        if (v !== right) return lMiss(el, it, sel(right), label(word(right)));
        it.done.push(k);
        if (it.done.length >= it.steps.length) { ref(); return lGood(null, it, lSay(lEnrichToks(it))); }
        ref(); lStep(lSay(lEnrichToks(it))); return;
      }
      case 'fix': {
        if (v !== it.right) return lMiss(el, it, sel(it.right), it.right);
        return lGood(el, it, it.ok);
      }
    }
  },
  ltile: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const i = +el.dataset.i, tl = it.tiles[i], want = it.toks[it.pos];
    if (tokId(tl.x) === tokId(want)) {
      it.used = (it.used || []).concat(i); it.pos++;
      say(lTile(tl.x).lbl);
      if (it.pos >= it.toks.length) { ref(); return lGood(null, it, lSay(it.toks)); }
      return ref();
    }
    const gi = it.tiles.findIndex((x, k) => !(it.used || []).includes(k) && tokId(x.x) === tokId(want));
    lMiss(el, it, `[data-act=ltile][data-i="${gi}"]`, lTile(want).lbl);
  },
  lpair: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const side = el.dataset.side, v = el.dataset.v, sel = (it.sel = it.sel || {});
    if (side === 'b' && it.mode === 'word') say(label(word(v)));
    sel[side] = sel[side] === v ? null : v;
    if (sel.a && sel.b) {
      const ok = it.mode === 'word' ? sel.a === sel.b : it.pair[sel.a] === sel.b;
      if (ok) {
        const a = sel.a, b = sel.b;
        it.done.push(a); it.sel = {};
        if (it.done.length >= it.a.length) { ref(); return lGood(null, it, t('l_pairs_ok')); }
        ref(); lStep(it.mode === 'word' ? label(word(a)) : label(word(a)) + ', ' + label(word(b)));
        return;
      }
      const goodB = it.mode === 'word' ? sel.a : it.pair[sel.a];
      it.sel = { a: sel.a };
      ref();
      return lMiss($(`[data-act=lpair][data-side=b][data-v="${CSS.escape(sel.b)}"]`), it, `[data-act=lpair][data-side=b][data-v="${CSS.escape(goodB)}"]`, label(word(goodB)));
    }
    ref();
  },
  lbk: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const cur = it.q[it.pos], v = +el.dataset.v;
    if (v !== cur[1]) return lMiss(el, it, `[data-act=lbk][data-v="${cur[1]}"]`, t('l_bk_' + it.bk[cur[1]]));
    it.pos++;
    if (it.pos >= it.q.length) { ref(); return lGood(null, it, t('l_bk_done')); }
    ref(); lStep(label(word(cur[0])));
  },
  lword2: (el) => {
    const it = lCur(); if (!it || U.L.lock || it.step) return;
    const i = +el.dataset.i;
    if (i >= it.wi && i < it.wi + it.wn) { it.step = 1; ref(); lStep(t('l_fix2')); return; }
    lMiss(el, it, `[data-act=lword2][data-i="${it.wi}"]`, it.words.slice(it.wi, it.wi + it.wn).join(' '));
  },
  ltab: (el) => { const it = lCur(); if (it) { it.tab = el.dataset.v; ref(); } },
  ladd: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const id = el.dataset.v, w = word(id);
    if (it.toks.includes(id)) { it.toks = it.toks.filter((x) => x !== id); it.check = null; return ref(); }
    /* une seule personne, un seul verbe : le nouveau remplace l'ancien */
    const kinds = { person: 'who', pron: 'who', verb: 'act', place: 'where', time: 'when' }, k = kinds[w.k];
    if (k) it.toks = it.toks.filter((x) => kinds[word(x).k] !== k);
    if (w.k === 'social' || id === 'content' || id === 'fatigue') it.toks = it.toks.filter((x) => !(word(x).k === 'social' || x === 'content' || x === 'fatigue'));
    it.toks.push(id); it.check = null;
    say(label(w)); ref();
  },
  ldel: (el) => { const it = lCur(); if (it) { it.toks.splice(+el.dataset.i, 1); it.check = null; ref(); } },
  lundo: () => { const it = lCur(); if (it) { it.toks.pop(); it.check = null; ref(); } },
  lcheck: () => {
    const it = lCur(); if (!it || U.L.lock) return;
    const c = lDescribeCheck(it), d = lSkill('describe').d, need = Math.min(5, d + 1);
    it.check = c;
    if (!c.subj || !c.verb) { it.err++; ref(); return say(t(!c.subj ? 'l_need_who' : 'l_need_act')); }
    if (c.wrong.length) { it.err++; ref(); return say(t('l_look_again', { w: c.wrong.map((x) => label(word(x))).join(', ') })); }
    const text = lSay(lDescribeToks(it.toks, it.sc));
    if (c.n < need) { ref(); return say(text + ' ' + t('l_more_details', { n: need - c.n })); }
    ref(); lGood(null, it, text);
  },
  ltell: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const k = el.dataset.k, v = k === 'c' ? +el.dataset.v : el.dataset.v, st = it.steps[it.pos];
    /* « elle » n'a de sens qu'une fois la personne présentée : à la 1re image, il faut dire qui c'est */
    const right = { c: it.pos, who: it.pos === 0 ? [it.s] : [it.s, pronOf(it.s)], v: st.v, x: st.c }[k];
    const ok = Array.isArray(right) ? right.includes(v) : v === right;
    if (!ok) return lMiss(el, it, null, k === 'c' ? t(TELL_C[it.pos]) : label(word(Array.isArray(right) ? right[0] : right)));
    it.pick[k] = v; ref();
    if (['c', 'who', 'v', 'x'].every((x) => it.pick[x] !== undefined)) {
      const s = lTellSent(it, it.pos, it.pick.who);
      it.story.push(s); it.pos++; it.pick = {};
      if (it.pos >= it.steps.length) { ref(); return lGood(null, it, it.story.join(' ')); }
      ref(); lStep(s);
    }
  },
  lfolder: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    if (el.dataset.id === it.cat) { it.nav = it.cat; it.pg = 0; buzz(); render(); return; }
    lMiss(el, it, `[data-act=lfolder][data-id="${it.cat}"]`, folder(it.cat).name);
  },
  lhome: () => { const it = lCur(); if (it) { it.nav = 'home'; it.pg = 0; render(); } },
  lpage: (el) => { const it = lCur(); if (it) { it.pg = (it.pg || 0) + +el.dataset.d; render(); } },
  lword: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    if (el.dataset.v === it.id) return lGood(el, it, lOkText(word(it.id)));
    const pg = Math.floor(catIds(it.cat).indexOf(it.id) / (gridSide() * gridSide()));
    lMiss(el, it, pg === (it.pg || 0) ? `[data-act=lword][data-v="${CSS.escape(it.id)}"]` : `[data-act=lpage][data-d="${pg > (it.pg || 0) ? 1 : -1}"]`, label(word(it.id)));
  }
});
['lpick', 'ltile', 'lfolder', 'lword', 'lgo', 'lpair', 'lbk', 'lword2', 'ladd', 'ltell'].forEach((a) => CHILD_ACTS.add(a));

/* ---------- Espace parents : progrès et réglages ---------- */
function lStats(p) {
  const L = learnFill(p), I = L.items, now = Date.now();
  const w = Object.keys(I).filter((k) => /^w:/.test(k));
  const known = w.filter((k) => I[k].b >= 3), doing = w.filter((k) => I[k].b < 3 && !(I[k].due <= now && I[k].e)), review = w.filter((k) => I[k].b < 3 && I[k].due <= now && I[k].e);
  const wk = L.sessions.filter((s) => now - s.t < 7 * DAYMS);
  return { known, doing, review, week: wk.length, min: Math.round(wk.reduce((a, s) => a + s.dur, 0) / 60) };
}
/* Ce que la personne sait faire, activité par activité : au moins 4 réussites du premier coup sur les 5 derniers essais */
function lCanDo(p) {
  const L = learnFill(p), out = [];
  Object.keys(LACTS).forEach((lv) => LACTS[lv].forEach((a) => { const s = L.skills[a]; if (s && s.h.filter(Boolean).length >= 3 && s.h.slice(-5).filter(Boolean).length >= 4) out.push(t('cd_' + a)); }));
  const nk = Object.keys(L.items).filter((k) => /^w:/.test(k) && L.items[k].b >= 3).length;
  if (nk) out.unshift(t('cd_words', { n: nk }));
  return out;
}
/* Prêt pour l'étape d'Apprendre suivante : chaque activité essayée, 80 % de réussite du premier coup sur les derniers essais */
function lReady(p) {
  const L = learnFill(p), lv = L.set.lvl || p.lvl;
  if (lv >= 5) return null;
  /* Seulement les activités proposées : une activité coupée par le parent ou impossible avec ce vocabulaire ne compte pas */
  const acts = LACTS[lv].filter((a) => !L.set.off[a] && LEX[a].can());
  if (!acts.length) return null;
  const rates = acts.map((a) => { const h = (L.skills[a] || { h: [] }).h.slice(-8); return h.length >= 4 ? h.filter(Boolean).length / h.length : 0; });
  return Math.round((rates.reduce((x, y) => x + y, 0) / acts.length) * 100);
}
function lProgressHTML() {
  const p = P(), L = LP(), st = lStats(p), cd = lCanDo(p), rd = lReady(p), lv = LLV();
  const chipW = (k) => { const w = word(k.slice(2)); return w ? `<span class="l-chip sm"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span></span>` : ''; };
  const skills = [1, 2, 3, 4, 5].map((l) => `<div class="pg-lv${l === lv ? ' now' : ''}"><b>${t('l_step_short', { n: l })} · ${t('lvl' + l)}</b>${LACTS[l].map((a) => {
    const x = L.skills[a], h = x ? x.h : [], pct = h.length ? Math.round((h.filter(Boolean).length / h.length) * 100) : null;
    return `<div class="pg-row"><span class="pg-ic">${PICTO(ACT_IC[a])}</span><span class="grow"><b>${t('l_sk_' + a)}</b><small>${pct === null ? t('pg_never') : t('pg_rate', { n: pct })}</small></span><span class="pg-lvl" aria-label="${t('pg_diff', { n: x ? x.d : 1 })}">${[1, 2, 3, 4, 5].map((i) => `<i class="${x && i <= x.d ? 'on' : ''}"></i>`).join('')}</span></div>`;
  }).join('')}</div>`).join('');
  const ses = L.sessions.slice(-6).reverse().map((s) => `<div class="pg-ses"><span>${new Date(s.t).toLocaleDateString(LANG(), { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>${t('l_step_short', { n: s.lvl || 1 })} · ${t('pg_ses', { n: s.n, m: Math.max(1, Math.round(s.dur / 60)) })}</span><b>${Math.round((s.ok / Math.max(1, s.n)) * 100)} %</b></div>`).join('');
  return `<div class="lprog">
    <p class="muted">${t('pg_intro', { n: esc(p.name) })}</p>
    <div class="pg-cards"><div class="pg-card"><b>${st.known.length}</b><span>${t('pg_known')}</span></div><div class="pg-card"><b>${st.doing.length}</b><span>${t('pg_doing')}</span></div><div class="pg-card warn"><b>${st.review.length}</b><span>${t('pg_review')}</span></div><div class="pg-card"><b>${st.week}</b><span>${t('pg_week', { m: st.min })}</span></div></div>
    <div class="pg-step"><div class="grow"><b>${t('l_step_short', { n: lv })} · ${t('lvl' + lv)}</b><small>${t('lvl_goal_' + lv)}</small></div>${rd !== null ? `<div class="pg-bar" role="img" aria-label="${t('pg_ready', { n: rd })}"><i style="width:${rd}%"></i></div><small>${t('pg_ready', { n: rd })}</small>` : ''}</div>
    ${rd !== null && rd >= 80 ? `<div class="pg-up"><span>${UI('trophy')}</span><div class="grow"><b>${t('pg_up_t', { n: esc(p.name) })}</b><small>${t('pg_up_s', { s: t('lvl' + (lv + 1)) })}</small></div><button class="btn primary sm" data-act="lLevelUp">${t('pg_up_btn', { n: lv + 1 })}</button></div>` : ''}
    ${cd.length ? `<h3>${t('pg_cando', { n: esc(p.name) })}</h3><ul class="pg-cando">${cd.map((x) => `<li>${UI('check')}<span>${x}</span></li>`).join('')}</ul>` : ''}
    <h3>${t('pg_skills')}</h3><div class="pg-list">${skills}</div>
    ${st.review.length ? `<h3>${t('pg_review_t')}</h3><div class="l-chips">${st.review.slice(0, 14).map(chipW).join('')}</div><button class="btn sm" data-act="lFocusReview">${UI('star')}<span>${t('pg_focus_add')}</span></button>` : ''}
    <h3>${t('pg_sessions')}</h3>${ses || `<p class="muted">${t('pg_no_ses')}</p>`}
    <p class="muted small">${t('pg_method')}</p>
  </div>`;
}
function lSettingsHTML() {
  const p = P(), L = LP(), s = L.set, lv = LLV();
  const segB = (k, v, opts) => `<div class="seg wide">${opts.map(([x, l]) => `<button class="${String(v) === String(x) ? 'on' : ''}" data-act="lset" data-k="${k}" data-v="${x}">${l}</button>`).join('')}</div>`;
  const ok = (c) => catIds(c).some((id) => !id.startsWith('st:') && word(id) && LKINDS.includes(word(id).k));
  const fls = wordFolders().filter((f) => ok(f.id)), fcat = U.lfcat && fls.some((f) => f.id === U.lfcat) ? U.lfcat : (fls[0] || {}).id;
  const fids = fcat ? catIds(fcat).filter((id) => !id.startsWith('st:') && word(id) && LKINDS.includes(word(id).k)) : [];
  return `<div class="pg-set">
    <h3>${t('ls_title')}</h3>
    <div class="field"><span>${t('ls_lvl')}</span><div class="seg lvl-pick">${[[0, t('ls_lvl_auto', { n: p.lvl })]].concat([1, 2, 3, 4, 5].map((n) => [n, t('lvl' + n)])).map(([n, l]) => `<button class="${+s.lvl === n ? 'on' : ''}" data-act="lset" data-k="lvl" data-v="${n}"><b>${n || 'A'}</b><span>${l}</span></button>`).join('')}</div><small>${t('ls_lvl_help')}</small></div>
    <div class="field"><span>${t('ls_len')}</span>${segB('len', s.len, [[4, '4'], [6, '6'], [8, '8'], [12, '12']])}<small>${t('ls_len_help')}</small></div>
    <div class="field"><span>${t('ls_acts', { n: lv })}</span><div class="pg-togs">${LACTS[lv].map((a) => `<button class="tog-row" data-act="lsk" data-k="${a}" aria-pressed="${!s.off[a]}"><span class="pg-ic">${PICTO(ACT_IC[a])}</span><span class="grow">${t('l_sk_' + a)}</span><span class="sw${!s.off[a] ? ' on' : ''}"></span></button>`).join('')}</div></div>
    <div class="field"><span>${t('ls_text')}</span>${segB('text', s.text, [['auto', t('ls_auto')], ['always', t('ls_always')], ['never', t('ls_never')]])}<small>${t('ls_text_help')}</small></div>
    <button class="tog-row" data-act="lset" data-k="sound" data-v="${!s.sound}" aria-pressed="${s.sound}"><span class="grow">${t('ls_sound')}</span><span class="sw${s.sound ? ' on' : ''}"></span></button>
    <div class="field"><span>${t('ls_focus')}</span><small>${t('ls_focus_help')}</small>
      <div class="l-chips">${s.focus.filter((id) => word(id)).map((id) => `<button class="l-chip sm on" data-act="lfocus" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span>${UI('clear')}</button>`).join('') || `<span class="muted">${t('ls_focus_none')}</span>`}</div>
      <div class="chips">${fls.map((f) => `<button class="chip${f.id === fcat ? ' on' : ''}" data-act="lfcat" data-k="${f.id}">${esc(f.name)}</button>`).join('')}</div>
      <div class="l-chips pick">${fids.map((id) => `<button class="l-chip sm${s.focus.includes(id) ? ' on' : ''}" data-act="lfocus" data-v="${esc(id)}" aria-pressed="${s.focus.includes(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span></button>`).join('')}</div></div>
    <button class="btn danger" data-act="lReset">${UI('trash')}<span>${t('ls_reset')}</span></button>
  </div>`;
}
Object.assign(ACT, {
  lset: (el) => { const s = LP().set, k = el.dataset.k, v = el.dataset.v; s[k] = k === 'len' || k === 'lvl' ? +v : v === 'true' ? true : v === 'false' ? false : v; if (k === 'lvl') U.L = null; save(); renderParent(); },
  lsk: (el) => { const o = LP().set.off; if (o[el.dataset.k]) delete o[el.dataset.k]; else o[el.dataset.k] = 1; save(); renderParent(); },
  lfcat: (el) => { U.lfcat = el.dataset.k; renderParent(); },
  lfocus: (el) => { const f = LP().set.focus, i = f.indexOf(el.dataset.v); if (i >= 0) f.splice(i, 1); else if (f.length < 30) f.push(el.dataset.v); save(); renderParent(); },
  lFocusReview: () => { const f = LP().set.focus; lStats(P()).review.forEach((k) => { const id = k.slice(2); if (!f.includes(id) && f.length < 30) f.push(id); }); save(); renderParent(); toast(t('pg_focus_done')); },
  lLevelUp: async () => { const s = LP().set, lv = LLV(); if (lv >= 5 || !(await ask(t('pg_up_confirm', { n: lv + 1, s: t('lvl' + (lv + 1)) }), t('ok')))) return; s.lvl = lv + 1; U.L = null; save(); renderParent(); toast(t('pg_up_done', { n: lv + 1 })); },
  lReset: async () => { if (!(await ask(t('ls_reset_confirm', { n: P().name }), t('ls_reset')))) return; const s = LP().set; P().learn = { set: s }; learnFill(P()); save(); renderParent(); }
});
