/* ---------- Apprendre : séances courtes adaptées à l'étape de langage ----------
   Principes (orthophonie et sciences cognitives) :
   - consigne courte, dite à voix haute, rejouable ; jamais de chrono ni de « faux » affiché ;
   - aide graduée : 1re erreur → indice (la bonne réponse brille), 2e erreur → modèle (on montre et on dit) ;
   - répétition espacée (boîtes de Leitner) : un mot est « acquis » après 3 réussites du premier coup, à des jours différents ;
   - difficulté qui s'adapte : 4 réussites d'affilée → plus de choix ; 2 erreurs sur 3 → plus simple ;
   - au plus 2 mots nouveaux par séance, on commence par une réussite probable ;
   - transfert : « Trouve dans ton tableau » s'entraîne sur le vrai tableau Parler, aux mêmes places. */

const LBOX = [0, 1, 2, 4, 7, 14];
const DAYMS = 864e5;
const LSKILLS = [
  { id: 'vocab', lvl: 1, ic: 'regarde' },
  { id: 'find', lvl: 1, ic: 'mesmots' },
  { id: 'sort', lvl: 2, ic: 'ranger' },
  { id: 'build', lvl: 2, ic: 'parler' },
  { id: 'listen', lvl: 2, ic: 'ecouter' },
  { id: 'story', lvl: 3, ic: 'c_apres' }
];
const LKINDS = ['food', 'drink', 'thing', 'animal', 'person', 'place', 'verb', 'feel'];
const NOUNK = ['food', 'drink', 'thing', 'animal', 'person', 'place'];

function learnFill(p) {
  const L = (p.learn = p.learn || {});
  L.items = L.items || {}; L.skills = L.skills || {}; L.sessions = L.sessions || [];
  L.set = Object.assign({ len: 6, off: {}, text: 'auto', sound: true, focus: [] }, L.set || {});
  return L;
}
const LP = () => learnFill(P());
const lShuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lRnd = (a) => a[Math.floor(Math.random() * a.length)];
const lOk = (id) => { const w = word(id), p = P(); return !!w && w.cat !== 'emo' && (w.custom || (w.lvl || 2) <= p.lvl) && !p.hidden[id]; };
const lLv = (ids) => ids.filter(lOk);
const lSt = (ids) => ids.filter((id) => { const s = STARTERS.find((x) => x.id === id); return s && s.lvl <= P().lvl; });
const TK = { st: (id) => ({ t: 'st', id }), w: (id) => ({ t: 'w', w: word(id) }) };
const tokId = (x) => (x.t === 'st' ? 'st:' + x.id : x.w.id);
const lSay = (toks) => GRAMMAR.compose(toks, LANG(), { g: P().g });

/* Mots utilisables à l'étape de l'enfant (vocabulaire + mots ajoutés par l'adulte) */
function lWords(kinds) {
  const p = P();
  return WORDS.filter((w) => kinds.includes(w.k) && lOk(w.id) && PICTO.has(w.ic)).map((w) => w.id)
    .concat(p.custom.filter((c) => kinds.includes(c.k) && !p.hidden[c.id]).map((c) => c.id));
}

/* ---------- Mémoire : boîtes de Leitner et difficulté par activité ---------- */
function lSkill(sk) {
  const s = LP().skills;
  if (!s[sk]) s[sk] = { d: ['vocab', 'sort', 'listen'].includes(sk) ? Math.min(4, Math.max(1, P().lvl - 1)) : 1, h: [], last: 0 };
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

/* Choisit n mots : une réussite probable d'abord, les révisions dues, 2 nouveaux au plus, puis ceux en cours */
function lPick(n, ids, prefix) {
  const now = Date.now(), I = LP().items, focus = LP().set.focus;
  const due = [], fresh = [], doing = [], known = [];
  lShuf(ids).forEach((id) => {
    const m = I[prefix + id];
    if (!m) fresh.push(id); else if (m.due <= now && m.b < 5) due.push(id); else if (m.b < 3) doing.push(id); else known.push(id);
  });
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
const NCH = [2, 2, 3, 4, 4, 6];
const lText = () => { const m = LP().set.text; return m === 'always' || (m === 'auto' && P().lvl >= 3); };

/* ---------- Consignes ---------- */
function lWhere(w) {
  if (NOUNK.includes(w.k)) return lSay([TK.st('where'), { t: 'w', w }]);
  return t('l_show', { w: label(w) });
}
function lPraise() { return t('l_ok' + (1 + Math.floor(Math.random() * 3))); }
function lOkText(w) {
  if (!w) return lPraise();
  const it = NOUNK.includes(w.k) ? lSay([TK.st('itis'), { t: 'w', w }]) : cap1(label(w)) + '.';
  return lPraise() + ' ' + it;
}
const cap1 = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/* ---------- Matière des exercices ---------- */
const CLOTHES = ['tshirt', 'pantalon', 'chaussettes', 'chaussures', 'bonnet', 'manteau', 'pyjama'];
const LSORT = [
  { id: 'food', test: (w) => w.k === 'food' }, { id: 'drink', test: (w) => w.k === 'drink' }, { id: 'animal', test: (w) => w.k === 'animal' },
  { id: 'person', test: (w) => w.k === 'person' }, { id: 'place', test: (w) => w.k === 'place' }, { id: 'clothes', test: (w) => CLOTHES.includes(w.id) },
  { id: 'color', test: (w) => w.cat === 'colors' }, { id: 'action', test: (w) => w.k === 'verb' }
];
const PAIRS = {
  manger: ['pomme', 'banane', 'pain', 'gateau', 'pates', 'yaourt', 'biscuit', 'fromage', 'pizza', 'soupe', 'carotte', 'frites', 'riz', 'chocolat'],
  boire: ['eau', 'lait', 'jus'], jouer: ['ballon', 'cubes', 'puzzle', 'bulles', 'petitevoiture'], lire: ['livre'], prendre: ['doudou', 'manteau', 'velo', 'ballon']
};
const SOLO = ['manger', 'boire', 'dormir', 'jouer', 'courir', 'danser', 'chanter', 'lire', 'nager', 'sauter', 'dessiner'];
const FUN = ['jouer', 'danser', 'chanter', 'nager', 'dessiner', 'courir', 'lire'];
const COLOK = {
  ballon: 0, petitevoiture: 0, cubes: 0, crayons: 0, tshirt: 0, pantalon: 0, bonnet: 0, chaussettes: 0, chaussures: 0, manteau: 0, velo: 0, doudou: 0, livre: 0,
  chat: ['noir', 'blanc', 'marron', 'orange'], chien: ['noir', 'blanc', 'marron'], cheval: ['noir', 'blanc', 'marron'], lapin: ['blanc', 'marron', 'noir'],
  canard: ['jaune', 'blanc'], poisson: ['rouge', 'orange', 'jaune', 'bleu'], oiseau: ['bleu', 'jaune', 'rouge', 'vert'], mouton: ['blanc', 'noir'],
  vache: ['noir', 'blanc', 'marron'], pomme: ['rouge', 'vert', 'jaune']
};
const ALLCOL = ['rouge', 'bleu', 'jaune', 'vert', 'orange', 'rose', 'violet', 'noir', 'blanc', 'marron'];
const colFor = (id) => lLv(COLOK[id] === 0 ? ALLCOL : COLOK[id] || []);
const colNouns = () => lLv(Object.keys(COLOK)).filter((id) => colFor(id).length);
const LSTORY = [
  { id: 'repas', steps: ['mains', 'manger', 'brosser'] }, { id: 'soir', steps: ['bain', 'pyjama', 'dormir'] },
  { id: 'parc', steps: ['sortir', 'jouer', 'rentrer'] }, { id: 'matin', steps: ['lever', 'habiller', 'manger'] },
  { id: 'dessin', steps: ['crayons', 'dessiner', 'ranger'] }, { id: 'gouter', steps: ['mains', 'gouter', 'jouer'] }
];
const lStories = () => LSTORY.filter((s) => s.steps.every(lOk));
const PRON4 = ['il', 'elle', 'je', 'tu', 'nous'];

/* Modèles de phrases : chaque étape a les siens (on ne travaille que l'étape et celle d'avant) */
const LTPL = [
  { id: 'st_noun', n: 2, lvl: 2, make: () => { const st = lRnd(lSt(['want', 'like', 'see'])), n = lRnd(lLv(PAIRS.manger.concat(PAIRS.jouer, ['chat', 'chien', 'oiseau', 'poisson', 'doudou']))); return st && n && [TK.st(st), TK.w(n)]; } },
  { id: 'am_feel', n: 2, lvl: 2, make: () => { const f = lRnd(lLv(['content', 'triste', 'fatigue', 'faim', 'soif', 'colere', 'peur'])); return f && [TK.st('am'), TK.w(f)]; } },
  { id: 'itis_col', n: 2, lvl: 2, make: () => { const c = lRnd(lLv(ALLCOL)); return c && lSt(['itis']).length && [TK.st('itis'), TK.w(c)]; } },
  { id: 'noun_adj', n: 3, lvl: 3, make: () => { const n = lRnd(colNouns()), st = lRnd(lSt(['want', 'see'])); return n && st && [TK.st(st), TK.w(n), TK.w(lRnd(colFor(n)))]; } },
  { id: 'verb_obj', n: 3, lvl: 3, make: () => { const v = lRnd(lLv(Object.keys(PAIRS))), o = v && lRnd(lLv(PAIRS[v])); return o && [TK.st('want'), TK.w(v), TK.w(o)]; } },
  { id: 'notwant', n: 2, lvl: 3, make: () => { const n = lRnd(lLv(PAIRS.manger)); return n && [TK.st('notwant'), TK.w(n)]; } },
  { id: 'pron_verb', n: 3, lvl: 4, make: () => { const pr = lRnd(lLv(PRON4)), v = lRnd(lLv(Object.keys(PAIRS))), o = v && lRnd(lLv(PAIRS[v])); return pr && o && [TK.w(pr), TK.w(v), TK.w(o)]; } },
  { id: 'pron_feel', n: 2, lvl: 4, make: () => { const pr = lRnd(lLv(PRON4)), f = lRnd(lLv(['content', 'triste', 'fatigue', 'malade', 'calme'])); return pr && f && [TK.w(pr), TK.w(f)]; } },
  { id: 'time', n: 3, lvl: 4, make: () => { const tw = lRnd(lLv(['hier', 'demain'])), pr = lRnd(lLv(PRON4)), v = lRnd(lLv(SOLO)); return tw && pr && v && [TK.w(tw), TK.w(pr), TK.w(v)]; } },
  { id: 'because', n: 5, lvl: 4, make: () => { const f = lRnd(lLv(['content', 'calme'])), v = lRnd(lLv(FUN)); return f && v && lOk('parceque') && [TK.w('je'), TK.w(f), TK.w('parceque'), TK.w('je'), TK.w(v)]; } },
  { id: 'then', n: 5, lvl: 4, make: () => { const s = lRnd(lStories()), pr = lRnd(lLv(['je', 'il', 'elle'])); return s && pr && lOk('apres') && [TK.w(pr), TK.w(s.steps[0]), TK.w('apres'), TK.w(pr), TK.w(s.steps[1])]; } },
  { id: 'but', n: 5, lvl: 5, make: () => { const pr = lRnd(lLv(['je', 'il', 'elle'])), f = lRnd(lLv(['fatigue', 'triste'])), v = lRnd(lLv(FUN)); return pr && f && v && lOk('mais') && [TK.w(pr), TK.w(f), TK.w('mais'), TK.w(pr), TK.w(v)]; } },
  { id: 'when', n: 5, lvl: 5, make: () => { const f = lRnd(lLv(['triste', 'peur', 'colere'])); return f && lOk('quandc') && lOk('calin') && [TK.w('quandc'), TK.w('je'), TK.w(f), TK.w('je'), TK.w('calin')]; } }
];
const lTpls = () => LTPL.filter((x) => x.lvl <= P().lvl && x.lvl >= P().lvl - 1);

/* ---------- Les exercices ---------- */
const LEX = {
  vocab: {
    can: () => lWords(LKINDS).length >= 3,
    make(n) {
      const pool = lWords(LKINDS), d = lSkill('vocab').d, k = Math.min(NCH[d], pool.length);
      return lPick(n, pool, 'w:').map((id) => ({ sk: 'vocab', key: 'w:' + id, id, ch: lShuf([id].concat(lDistract(id, k - 1, d, pool))) }));
    },
    say: (it) => lWhere(word(it.id)),
    text: (it) => label(word(it.id))
  },
  find: {
    can: () => P().tabs.includes('talk') && lFindPool().length >= 2,
    make(n) { return lPick(n, lFindPool(), 'f:').map((id) => ({ sk: 'find', key: 'f:' + id, id, cat: effCat(word(id)), nav: 'home', pg: 0 })); },
    say: (it) => t('l_find', { w: label(word(it.id)) }),
    text: (it) => label(word(it.id))
  },
  sort: {
    can: () => lSortCats().length > 0,
    make(n) {
      const d = lSkill('sort').d, out = [];
      for (let i = 0; i < n; i++) {
        const cats = lSortCats(), c = lRnd(cats); if (!c) break;
        const pool = lWords(LKINDS).filter((id) => word(id).cat !== 'emo'), yes = lShuf(pool.filter((id) => c.test(word(id)))), no = lShuf(pool.filter((id) => !c.test(word(id))));
        const k = Math.min(NCH[Math.max(2, d)], 4), odd = d >= 3 && yes.length >= k - 1 && Math.random() < 0.5;
        const ch = odd ? yes.slice(0, k - 1).concat(no.slice(0, 1)) : yes.slice(0, 1).concat(no.slice(0, k - 1));
        out.push({ sk: 'sort', key: 'c:' + c.id, cat: c.id, odd, ans: odd ? no[0] : yes[0], ch: lShuf(ch) });
      }
      return out;
    },
    say: (it) => t((it.odd ? 'l_odd_' : 'l_sort_') + it.cat),
    text: (it) => t((it.odd ? 'l_odd_' : 'l_sort_') + it.cat)
  },
  listen: {
    can: () => lListenModes().length > 0,
    make(n) {
      const d = lSkill('listen').d, out = [];
      for (let i = 0; i < n; i++) { const m = lRnd(lListenModes()); const it = m && LISTEN[m](d); if (it) out.push(it); }
      return out;
    },
    say: (it) => it.say,
    text: (it) => it.say
  },
  build: {
    can: () => lTpls().some((x) => x.make()),
    make(n) {
      const d = lSkill('build').d, out = [], tp = lTpls();
      for (let i = 0; i < n * 3 && out.length < n; i++) {
        const tpl = lRnd(tp), toks = tpl.make(); if (!toks) continue;
        const extra = d >= 4 ? 2 : d >= 2 ? 1 : 0, dis = [];
        for (let j = 0; j < extra; j++) { const x = lAlt(lRnd(toks), toks.concat(dis)); if (x) dis.push(x); }
        out.push({ sk: 'build', key: 'b:' + tpl.id, toks, tiles: lShuf(toks.map((x, k) => ({ x, k })).concat(dis.map((x) => ({ x, k: -1 })))), pos: 0, model: d <= 2 });
      }
      return out;
    },
    say: (it) => lSay(it.toks),
    text: (it) => lSay(it.toks)
  },
  story: {
    can: () => lStories().length > 0,
    make(n) { return lShuf(lStories()).slice(0, Math.max(1, Math.min(n, 2))).map((s) => ({ sk: 'story', key: 's:' + s.id, steps: s.steps, ch: lShuf(s.steps.map((x, k) => k)), pos: 0 })); },
    say: () => t('l_story'),
    text: () => t('l_story')
  }
};
function lFindPool() {
  const cats = homeCats().map((f) => f.id).filter((c) => c !== 'start' && c !== 'saved');
  return lWords(LKINDS).filter((id) => { const w = word(id), c = w.custom ? w.cat : effCat(w); return cats.includes(c) && catIds(c).includes(id); });
}
function lSortCats() {
  const pool = lWords(LKINDS);
  return LSORT.filter((c) => { const y = pool.filter((id) => c.test(word(id))).length; return y >= 1 && pool.length - y >= 3; });
}
/* Un jeton de remplacement de même nature (distracteur pour « Fais la phrase ») */
function lAlt(x, used) {
  const ids = used.map(tokId);
  if (x.t === 'st') { const s = lRnd(lSt(['want', 'notwant', 'like', 'see', 'am']).filter((id) => !ids.includes('st:' + id))); return s && TK.st(s); }
  const k = x.w.k, c = lRnd(lWords([k]).concat(k === 'pron' ? lLv(PRON4) : []).filter((id) => !ids.includes(id) && word(id).k === k));
  return c && TK.w(c);
}

/* Écoute : 2 critères (nom + couleur), pronoms, temps */
function lListenModes() {
  const m = [];
  if (colNouns().length >= 2) m.push('adj');
  if (lLv(['grand', 'petit']).length === 2 && lWords(['animal', 'thing']).length >= 2) m.push('size');
  if (lLv(['il', 'elle']).length === 2) m.push('pron');
  if (lLv(['hier', 'demain', 'maintenant']).length === 3) m.push('tense');
  return m;
}
const LISTEN = {
  adj(d) {
    const ns = lShuf(colNouns()), n = ns[0], n2 = ns.find((x) => x !== n && colFor(x).length > 1) || ns[1];
    const cs = lShuf(colFor(n)), c = cs[0], c2 = cs[1] || lRnd(ALLCOL.filter((x) => x !== c && lOk(x)));
    if (!n || !n2 || !c || !c2) return null;
    const opts = [[n, c], [n, c2], [n2, colFor(n2).includes(c) ? c : lRnd(colFor(n2))]];
    if (d >= 3) opts.push([n2, lRnd(colFor(n2).filter((x) => x !== opts[2][1])) || c2]);
    const uniq = opts.filter((o, i) => opts.findIndex((q) => q[0] === o[0] && q[1] === o[1]) === i);
    return { sk: 'listen', key: 'g:adj', mode: 'adj', say: lSay([TK.st('where'), TK.w(n), TK.w(c)]), ch: lShuf(uniq.map((o) => ({ v: o.join('+'), html: lCombo('adj', o) }))), ans: n + '+' + c };
  },
  size(d) {
    const ns = lShuf(lWords(['animal', 'thing'])), n = ns[0], n2 = ns[1], s = lRnd(['grand', 'petit']), s2 = s === 'grand' ? 'petit' : 'grand';
    const opts = [[n, s], [n, s2]].concat(d >= 3 ? [[n2, s]] : []);
    return { sk: 'listen', key: 'g:size', mode: 'size', say: lSay([TK.st('where'), TK.w(n), TK.w(s)]), ch: lShuf(opts.map((o) => ({ v: o.join('+'), html: lCombo('size', o) }))), ans: n + '+' + s };
  },
  pron(d) {
    const v = lRnd(lLv(SOLO)), v2 = lRnd(lLv(SOLO).filter((x) => x !== v)), p = lRnd(['il', 'elle']), p2 = p === 'il' ? 'elle' : 'il';
    if (!v) return null;
    const opts = [[p, v], [p2, v]].concat(d >= 3 && v2 ? [[p, v2]] : []);
    return { sk: 'listen', key: 'g:pron', mode: 'pron', say: lSay([TK.w(p), TK.w(v)]), ch: lShuf(opts.map((o) => ({ v: o.join('+'), html: lCombo('pron', o) }))), ans: p + '+' + v };
  },
  tense(d) {
    const v = lRnd(lLv(SOLO)), p = lRnd(['il', 'elle']), tw = lRnd(d >= 3 ? ['hier', 'demain', 'maintenant'] : ['hier', 'demain']);
    if (!v) return null;
    const raw = lSay([TK.w(tw), TK.w(p), TK.w(v)]), sayTxt = cap1(raw.replace(/^[^,]+, /, '').replace(/ (maintenant|now)\.$/, '.'));
    const opts = (d >= 3 ? ['hier', 'maintenant', 'demain'] : ['hier', 'demain']).map((x) => ({ v: x, html: lCombo('tense', [x, v]) }));
    return { sk: 'listen', key: 'g:tense', mode: 'tense', say: sayTxt, ch: opts, ans: tw };
  }
};
/* Carte qui combine deux idées : objet + couleur, objet + taille, personne + action, moment + action */
function lCombo(mode, o) {
  const w0 = word(o[0]), w1 = word(o[1]);
  if (mode === 'adj') return `<span class="cb cb-adj"><span class="cb-a">${pic(w0)}</span><span class="cb-col">${pic(w1)}</span></span>`;
  if (mode === 'size') return `<span class="cb cb-size ${o[1]}"><span class="cb-a">${pic(w0)}</span></span>`;
  return `<span class="cb cb-two"><span class="cb-a">${pic(w0)}</span><span class="cb-b">${pic(w1)}</span></span>`;
}
/* Libellé d'une carte : groupe nominal accordé (« un petit canard », « elle mange ») */
const lComboLabel = (it, v) => {
  if (it.mode === 'tense') return label(word(v));
  const [a, b] = v.split('+');
  if (it.mode === 'pron') return lSay([TK.w(a), TK.w(b)]).replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase());
  return lSay([TK.st('where'), TK.w(a), TK.w(b)]).replace(/^(Où (est|sont)|Where (is|are)) /, '').replace(/\s*\?$/, '');
};

/* ---------- Déroulement d'une séance ---------- */
function lPlan(force) {
  const p = P(), L = LP(), n = L.set.len;
  const avail = LSKILLS.filter((s) => s.lvl <= p.lvl && !L.set.off[s.id] && LEX[s.id].can());
  if (!avail.length) return [];
  const sks = force && avail.some((s) => s.id === force) ? [force] : avail.slice().sort((a, b) => lSkill(a.id).last - lSkill(b.id).last).slice(0, n >= 8 ? 3 : 2).map((s) => s.id);
  const per = Math.ceil(n / sks.length), q = [];
  sks.forEach((sk) => { if (q.length < n) q.push(...LEX[sk].make(Math.min(per, n - q.length))); });
  return q.filter(Boolean).map((it) => Object.assign(it, { err: 0 }));
}
function lStart(force) {
  const q = lPlan(force);
  if (!q.length) { toast(t('l_none')); return; }
  U.L = { q, i: 0, t0: Date.now(), res: [], lock: false, len: q.length, pid: P().id };
  render(); lPrompt(300);
}
function lCur() { return U.L && !U.L.done && U.L.q[U.L.i]; }
function lPrompt(delay) {
  clearTimeout(U.lT);
  U.lT = setTimeout(() => { const it = lCur(); if (it && U.tab === 'learn' && !U.layer) say(LEX[it.sk].say(it)); }, delay || 0);
}
function lFinish() {
  const L = LP(), r = U.L.res, now = Date.now();
  if (r.length) {
    const sk = {};
    r.forEach((x) => { const s = (sk[x.sk] = sk[x.sk] || [0, 0]); s[1]++; if (x.res === 2) s[0]++; });
    L.sessions.push({ t: U.L.t0, dur: Math.round((now - U.L.t0) / 1000), n: r.length, ok: r.filter((x) => x.res === 2).length, hint: r.filter((x) => x.res === 1).length, model: r.filter((x) => x.res === 0).length, sk, lvl: P().lvl, words: r.map((x) => x.id).filter(Boolean), learned: U.L.learned || [] });
    if (L.sessions.length > 150) L.sessions.splice(0, L.sessions.length - 150);
    save();
  }
  U.L.done = true;
  render();
  if (r.length) say(t('l_end_say'));
}
function lResult(it, res) {
  const m = lMark(it.key, res), id = it.id || null;
  lAdapt(it.sk, res === 2);
  U.L.res.push({ sk: it.sk, key: it.key, res, id });
  if (m.b >= 3 && m.n >= 3 && id && res === 2 && !(U.L.learned || []).includes(id) && m.b === 3) (U.L.learned = U.L.learned || []).push(id);
  /* Réessayer plus tard dans la séance ce qui a demandé le modèle (récupération espacée) */
  if (res === 0 && !it.retry && U.L.q.length < U.L.len + 2) U.L.q.push(Object.assign({}, it, { tiles: it.tiles ? lShuf(it.tiles) : undefined, ch: it.ch ? lShuf(it.ch) : undefined, err: 0, retry: true, pos: 0, used: [], nav: 'home', pg: 0 }));
  save();
}
function lNext() {
  clearTimeout(U.lNextT);
  if (!U.L) return;
  U.L.i++; U.L.lock = false;
  if (U.L.i >= U.L.q.length) return lFinish();
  render(); lPrompt(250);
}
/* Bonne réponse : son doux, on redit le mot (forme correcte), puis la suite */
function lGood(el, it, text) {
  U.L.lock = true;
  const res = it.err === 0 ? 2 : it.err === 1 ? 1 : 0;
  lResult(it, res);
  if (el) el.classList.add('l-ok');
  $$('.l-stage').forEach((s) => s.classList.add('l-solved'));
  if (LP().set.sound) chime();
  buzz(18);
  const go = () => { if (U.L && !U.L.done && U.L.q[U.L.i] === it) lNext(); };
  setTimeout(() => say(text, { onEnd: () => setTimeout(go, 500) }), LP().set.sound ? 380 : 0);
  U.lNextT = setTimeout(go, 2400 + String(text).length * 60);
}
/* Erreur : rien de rouge, pas de buzzer. 1re fois un indice, 2e fois le modèle. */
function lMiss(el, it, goodSel, goodLabel) {
  it.err++;
  if (el) { el.classList.remove('l-no'); void el.offsetWidth; el.classList.add('l-no'); }
  buzz(8);
  const g = goodSel && $(goodSel);
  if (it.err === 1) { if (g) g.classList.add('l-hint'); say(t('l_try') + ' ' + LEX[it.sk].say(it)); }
  else { if (g) { g.classList.remove('l-hint'); g.classList.add('l-model'); } say(t('l_model', { w: goodLabel || '' })); }
}

/* ---------- Affichage ---------- */
function viewLearn() {
  if (U.L && U.L.pid && U.L.pid !== P().id) U.L = null;
  if (!U.L) return lHome();
  if (U.L.book) return lBook();
  if (U.L.done) return lSummary();
  const it = lCur();
  if (!it) return lHome();
  const dots = U.L.q.map((x, i) => `<i class="${i < U.L.i ? 'done' : i === U.L.i ? 'cur' : ''}"></i>`).join('');
  const showT = lText() || it.sk === 'sort' || it.sk === 'story';
  const head = `<div class="l-top"><button class="l-x" data-act="lstop" aria-label="${t('l_stop')}">${UI('clear')}</button><div class="l-dots" aria-label="${t('l_progress', { a: U.L.i + 1, b: U.L.q.length })}">${dots}</div><span class="l-sk">${PICTO(LSKILLS.find((s) => s.id === it.sk).ic)}</span></div>`;
  const prompt = `<div class="l-prompt"><button class="l-ear" data-act="lsay" aria-label="${t('l_replay')}">${UI('speak')}</button><div class="l-q">${showT ? `<b>${esc(LEX[it.sk].text(it))}</b>` : `<b class="l-listen">${t('l_listen')}</b>`}${it.sk === 'build' && it.model ? lModelStrip(it) : ''}</div></div>`;
  return `<div class="learn l-play l-${it.sk}">${head}${prompt}<div class="l-stage">${LSTAGE[it.sk](it)}</div></div>`;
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
const lCols = (n) => (n <= 2 ? 2 : n <= 4 ? 2 : 3);
const LSTAGE = {
  vocab: (it) => `<div class="l-grid n${it.ch.length}" style="--c:${lCols(it.ch.length)}">${it.ch.map((id) => lCard(id, 'lpick')).join('')}</div>`,
  sort: (it) => `<div class="l-grid n${it.ch.length}" style="--c:${lCols(it.ch.length)}">${it.ch.map((id) => lCard(id, 'lpick')).join('')}</div>`,
  listen: (it) => `<div class="l-grid n${it.ch.length}" style="--c:${lCols(it.ch.length)}">${it.ch.map((c) => `<button class="cell l-card l-combo" data-act="lpick" data-v="${esc(c.v)}"><span class="pic">${c.html}</span><span class="lbl">${esc(lComboLabel(it, c.v))}</span></button>`).join('')}</div>`,
  build: (it) => {
    const slots = it.toks.map((x, i) => { if (i < it.pos) { const v = lTile(x); return `<span class="l-slot full c-${v.col}"><span class="pic">${v.html}</span><span class="lbl">${esc(v.lbl)}</span></span>`; } return `<span class="l-slot${i === it.pos ? ' next' : ''}"></span>`; }).join('');
    const used = it.used || [];
    return `<div class="l-slots" style="--n:${it.toks.length}">${slots}</div><div class="l-tiles">${it.tiles.map((tl, i) => { if (used.includes(i)) return '<span class="l-tile gone"></span>'; const v = lTile(tl.x); return `<button class="cell l-tile c-${v.col}${longW(v.lbl) ? ' long' : ''}" data-act="ltile" data-i="${i}"><span class="pic">${v.html}</span><span class="lbl">${esc(v.lbl)}</span></button>`; }).join('')}</div>`;
  },
  story: (it) => {
    const slots = it.steps.map((id, i) => (i < it.pos ? `<span class="l-slot full"><b class="l-n">${i + 1}</b><span class="pic">${pic(word(id))}</span></span>` : `<span class="l-slot${i === it.pos ? ' next' : ''}"><b class="l-n">${i + 1}</b></span>`)).join('');
    return `<div class="l-slots story" style="--n:${it.steps.length}">${slots}</div><div class="l-grid n${it.steps.length}" style="--c:${it.steps.length}">${it.ch.map((k) => (k < it.pos ? '<span class="l-tile gone"></span>' : lCard(it.steps[k], 'lstep', ` data-k="${k}"`))).join('')}</div>`;
  },
  find: (it) => lBoard(it)
};
/* Le vrai tableau, aux mêmes places que dans Parler */
function lBoard(it) {
  if (it.nav === 'home') {
    const cats = homeCats(), side = cats.length <= 4 ? 2 : 3, rows = Math.ceil(cats.length / side);
    return `<div class="l-board"><div class="grid home g${side}" style="--n:${side};--rows:${rows}">${cats.map((f) => `<button class="cell folder c-${f.col}${longW(f.name, 9) ? ' long' : ''}" data-act="lfolder" data-id="${f.id}"><span class="pic">${picFor('cat:' + f.id, f.ic)}</span><span class="lbl">${esc(f.name)}</span></button>`).join('')}</div></div>`;
  }
  const p = P(), side = gridSide(), n = side * side, ids = catIds(it.nav), pages = Math.max(1, Math.ceil(ids.length / n)), pg = Math.min(it.pg || 0, pages - 1);
  const slice = ids.slice(pg * n, pg * n + n); while (slice.length < n) slice.push('__');
  const f = folder(it.nav);
  const cell = (id) => { if (id === '__' || id.startsWith('st:')) return id === '__' ? '<div class="cell empty"></div>' : `<button class="cell c-green" data-act="lword" data-v="${id}"><span class="pic">${picFor(id, 'st_' + id.slice(3))}</span><span class="lbl">${esc((STARTERS.find((s) => 'st:' + s.id === id) || {})[UIL()] || '')}</span></button>`; const w = word(id); if (!w || p.hidden[id]) return '<div class="cell empty"></div>'; const L = label(w); return `<button class="cell c-${colOf(w)}${longW(L) ? ' long' : ''}" data-act="lword" data-v="${esc(id)}"><span class="pic">${pic(w)}</span><span class="lbl">${esc(L)}</span></button>`; };
  return `<div class="l-board"><div class="board-head in-folder c-${f.col}"><button class="home-btn" data-act="lhome">${UI('home')}<span>${t('home')}</span></button><h2 class="board-title"><span class="crumb-ic">${picFor('cat:' + f.id, f.ic)}</span><span>${esc(f.name)}</span></h2>${pages > 1 ? `<span class="pg-n">${pg + 1}/${pages}</span>` : ''}</div><div class="grid g${side}" style="--n:${side}">${slice.map(cell).join('')}</div>${pages > 1 ? `<div class="pager"><button class="pg" data-act="lpage" data-d="-1" ${pg === 0 ? 'disabled' : ''} aria-label="${t('prev')}">${UI('prev')}</button><span class="dots">${Array.from({ length: pages }, (_, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</span><button class="pg" data-act="lpage" data-d="1" ${pg === pages - 1 ? 'disabled' : ''} aria-label="${t('next')}">${UI('next')}</button></div>` : ''}</div>`;
}
function lHome() {
  const p = P(), L = LP(), known = Object.keys(L.items).filter((k) => /^w:/.test(k) && L.items[k].b >= 3).length;
  const acts = LSKILLS.filter((s) => s.lvl <= p.lvl && !L.set.off[s.id] && LEX[s.id].can());
  const last = L.sessions[L.sessions.length - 1], todayN = L.sessions.filter((s) => new Date(s.t).toDateString() === new Date().toDateString()).length;
  return `<div class="learn l-home">
    <div class="lh-hero"><span class="lh-pic">${PICTO('apprendre')}</span><div><h2>${t('l_title', { n: esc(p.name) })}</h2><p>${t('l_step', { n: p.lvl, s: t('lvl' + p.lvl) })}${todayN ? ' · ' + t('l_today', { n: todayN }) : ''}</p></div></div>
    <button class="l-go" data-act="lgo" ${acts.length ? '' : 'disabled'}><span class="l-go-ic">${UI('play')}</span><span>${t(last ? 'l_go_again' : 'l_go')}</span></button>
    <h3 class="l-h">${t('l_choose')}</h3>
    <div class="l-acts">${acts.map((s) => `<button class="l-act" data-act="lgo" data-sk="${s.id}"><span class="l-act-ic">${PICTO(s.ic)}</span><span class="l-act-t">${t('l_sk_' + s.id)}</span></button>`).join('')}</div>
    <button class="l-book-btn" data-act="lbook"><span class="l-book-ic">${PICTO('livre')}</span><span class="grow">${t('l_book')}</span><b>${known}</b></button>
  </div>`;
}
function lSummary() {
  const r = U.L.res, ids = Array.from(new Set(r.map((x) => x.id).filter((id) => id && word(id)))).slice(0, 12), learned = (U.L.learned || []).filter((id) => word(id));
  const sks = Array.from(new Set(r.map((x) => x.sk)));
  return `<div class="learn l-end">
    <div class="l-end-hero"><span class="l-end-pic">${PICTO('beau')}</span><h2>${t(r.length ? 'l_end' : 'l_end_none')}</h2>${r.length ? `<p>${t('l_end_n', { n: r.length })}</p>` : ''}</div>
    ${learned.length ? `<div class="l-new"><b>${t('l_new_words')}</b><div class="l-chips">${learned.map((id) => `<button class="l-chip" data-act="lsayw" data-v="${esc(id)}"><span class="pic">${pic(word(id))}</span><span>${esc(label(word(id)))}</span></button>`).join('')}</div></div>` : ''}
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
    <p class="muted">${t('l_book_help', { a: known.length, b: all.length })}</p>
    <div class="l-chips big">${known.map((id) => chip(id, 'known')).join('') || `<p class="muted">${t('l_book_empty')}</p>`}</div>
    ${doing.length ? `<h3 class="l-h">${t('l_book_doing')}</h3><div class="l-chips">${doing.map((id) => chip(id, 'doing')).join('')}</div>` : ''}</div>`;
}

/* ---------- Appuis ---------- */
Object.assign(ACT, {
  lgo: (el) => { const sk = el.dataset.sk; U.L = null; lStart(sk); },
  lsay: () => { const it = lCur(); if (it) say(LEX[it.sk].say(it)); },
  lsayw: (el) => { const w = word(el.dataset.v); if (w) say(label(w)); },
  lstop: () => { if (!U.L) return; clearTimeout(U.lNextT); if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* rien */ } if (U.L.res.length) lFinish(); else { U.L = null; render(); } },
  lhomeL: () => { U.L = null; render(); },
  lbook: () => { U.L = { book: true }; render(); },
  ltalk: () => { U.L = null; U.tab = 'talk'; U.cat = 'home'; render(); },
  lpick: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const v = el.dataset.v;
    if (it.sk === 'vocab') return v === it.id ? lGood(el, it, lOkText(word(it.id))) : lMiss(el, it, `[data-act=lpick][data-v="${CSS.escape(it.id)}"]`, label(word(it.id)));
    if (it.sk === 'sort') return v === it.ans ? lGood(el, it, lOkText(word(it.ans))) : lMiss(el, it, `[data-act=lpick][data-v="${CSS.escape(it.ans)}"]`, label(word(it.ans)));
    if (it.sk === 'listen') return v === it.ans ? lGood(el, it, lPraise() + ' ' + it.say) : lMiss(el, it, `[data-act=lpick][data-v="${CSS.escape(it.ans)}"]`, lComboLabel(it, it.ans));
  },
  ltile: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const i = +el.dataset.i, tl = it.tiles[i], want = it.toks[it.pos];
    if (tokId(tl.x) === tokId(want)) {
      it.used = (it.used || []).concat(i); it.pos++;
      say(lTile(tl.x).lbl);
      if (it.pos >= it.toks.length) { render(); return lGood(null, it, lSay(it.toks)); }
      return render();
    }
    const gi = it.tiles.findIndex((x, k) => !(it.used || []).includes(k) && tokId(x.x) === tokId(want));
    lMiss(el, it, `[data-act=ltile][data-i="${gi}"]`, lTile(want).lbl);
  },
  lstep: (el) => {
    const it = lCur(); if (!it || U.L.lock) return;
    const k = +el.dataset.k;
    if (k === it.pos) {
      it.pos++; say(lSay([TK.w('je'), TK.w(it.steps[k])]));
      if (it.pos >= it.steps.length) { render(); return lGood(null, it, lStoryText(it.steps)); }
      return render();
    }
    lMiss(el, it, `[data-act=lstep][data-k="${it.pos}"]`, label(word(it.steps[it.pos])));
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
['lpick', 'ltile', 'lstep', 'lfolder', 'lword', 'lgo'].forEach((a) => CHILD_ACTS.add(a));
function lStoryText(steps) {
  const s = steps.map((id) => lSay([TK.w('je'), TK.w(id)]).replace(/\.$/, ''));
  return t('l_first') + ' ' + s[0].charAt(0).toLowerCase() + s[0].slice(1) + '. ' + t('l_then') + ' ' + s[1].charAt(0).toLowerCase() + s[1].slice(1) + '. ' + t('l_last') + ' ' + s[2].charAt(0).toLowerCase() + s[2].slice(1) + '.';
}

/* ---------- Espace parents : progrès et réglages ---------- */
function lStats(p) {
  const L = learnFill(p), I = L.items, now = Date.now();
  const w = Object.keys(I).filter((k) => /^w:/.test(k));
  const known = w.filter((k) => I[k].b >= 3), doing = w.filter((k) => I[k].b < 3 && !(I[k].due <= now && I[k].e)), review = w.filter((k) => I[k].b < 3 && I[k].due <= now && I[k].e);
  const wk = L.sessions.filter((s) => now - s.t < 7 * DAYMS);
  return { known, doing, review, week: wk.length, min: Math.round(wk.reduce((a, s) => a + s.dur, 0) / 60) };
}
function lCanDo(p) {
  const I = learnFill(p).items, out = [], b = (k) => (I[k] ? I[k].b : 0), nk = Object.keys(I).filter((k) => /^w:/.test(k) && I[k].b >= 3).length;
  if (nk) out.push(t('cd_words', { n: nk }));
  const bt = LTPL.filter((x) => b('b:' + x.id) >= 2);
  if (bt.length) out.push(t('cd_build', { n: Math.max(...bt.map((x) => x.n)) }));
  if (b('g:adj') >= 2 || b('g:size') >= 2) out.push(t('cd_adj'));
  if (b('g:pron') >= 2) out.push(t('cd_pron'));
  if (b('g:tense') >= 2) out.push(t('cd_tense'));
  if (Object.keys(I).some((k) => /^c:/.test(k) && I[k].b >= 2)) out.push(t('cd_sort'));
  if (Object.keys(I).some((k) => /^s:/.test(k) && I[k].b >= 2)) out.push(t('cd_story'));
  if (Object.keys(I).filter((k) => /^f:/.test(k) && I[k].b >= 2).length >= 3) out.push(t('cd_find'));
  return out;
}
function lReady(p) {
  const L = learnFill(p), all = WORDS.filter((w) => w.lvl === p.lvl && LKINDS.includes(w.k) && !p.hidden[w.id]);
  if (!all.length || p.lvl >= 5) return null;
  const k = all.filter((w) => L.items['w:' + w.id] && L.items['w:' + w.id].b >= 2).length;
  return Math.round((k / all.length) * 100);
}
function lProgressHTML() {
  const p = P(), L = LP(), st = lStats(p), cd = lCanDo(p), rd = lReady(p);
  const chipW = (k) => { const w = word(k.slice(2)); return w ? `<span class="l-chip sm"><span class="pic">${pic(w)}</span><span>${esc(label(w))}</span></span>` : ''; };
  const skills = LSKILLS.filter((s) => s.lvl <= p.lvl).map((s) => {
    const x = L.skills[s.id], h = x ? x.h : [], pct = h.length ? Math.round((h.filter(Boolean).length / h.length) * 100) : null;
    return `<div class="pg-row"><span class="pg-ic">${PICTO(s.ic)}</span><span class="grow"><b>${t('l_sk_' + s.id)}</b><small>${pct === null ? t('pg_never') : t('pg_rate', { n: pct })}</small></span><span class="pg-lvl" aria-label="${t('pg_diff', { n: x ? x.d : 1 })}">${[1, 2, 3, 4, 5].map((i) => `<i class="${x && i <= x.d ? 'on' : ''}"></i>`).join('')}</span></div>`;
  }).join('');
  const ses = L.sessions.slice(-6).reverse().map((s) => `<div class="pg-ses"><span>${new Date(s.t).toLocaleDateString(LANG(), { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>${t('pg_ses', { n: s.n, m: Math.max(1, Math.round(s.dur / 60)) })}</span><b>${Math.round((s.ok / Math.max(1, s.n)) * 100)} %</b></div>`).join('');
  return `<div class="lprog">
    <p class="muted">${t('pg_intro', { n: esc(p.name) })}</p>
    <div class="pg-cards"><div class="pg-card"><b>${st.known.length}</b><span>${t('pg_known')}</span></div><div class="pg-card"><b>${st.doing.length}</b><span>${t('pg_doing')}</span></div><div class="pg-card warn"><b>${st.review.length}</b><span>${t('pg_review')}</span></div><div class="pg-card"><b>${st.week}</b><span>${t('pg_week', { m: st.min })}</span></div></div>
    <div class="pg-step"><div class="grow"><b>${t('l_step', { n: p.lvl, s: t('lvl' + p.lvl) })}</b><small>${t('lvl_goal_' + p.lvl)}</small></div>${rd !== null ? `<div class="pg-bar" role="img" aria-label="${t('pg_ready', { n: rd })}"><i style="width:${rd}%"></i></div><small>${t('pg_ready', { n: rd })}</small>` : ''}</div>
    ${rd !== null && rd >= 70 ? `<div class="pg-up"><span>${UI('trophy')}</span><div class="grow"><b>${t('pg_up_t', { n: esc(p.name) })}</b><small>${t('pg_up_s', { s: t('lvl' + (p.lvl + 1)) })}</small></div><button class="btn primary sm" data-act="lLevelUp">${t('pg_up_btn', { n: p.lvl + 1 })}</button></div>` : ''}
    ${cd.length ? `<h3>${t('pg_cando', { n: esc(p.name) })}</h3><ul class="pg-cando">${cd.map((x) => `<li>${UI('check')}<span>${x}</span></li>`).join('')}</ul>` : ''}
    <h3>${t('pg_skills')}</h3><div class="pg-list">${skills}</div>
    ${st.review.length ? `<h3>${t('pg_review_t')}</h3><div class="l-chips">${st.review.slice(0, 14).map(chipW).join('')}</div><button class="btn sm" data-act="lFocusReview">${UI('star')}<span>${t('pg_focus_add')}</span></button>` : ''}
    <h3>${t('pg_sessions')}</h3>${ses || `<p class="muted">${t('pg_no_ses')}</p>`}
    <p class="muted small">${t('pg_method')}</p>
  </div>`;
}
function lSettingsHTML() {
  const p = P(), L = LP(), s = L.set;
  const segB = (k, v, opts) => `<div class="seg wide">${opts.map(([x, l]) => `<button class="${String(v) === String(x) ? 'on' : ''}" data-act="lset" data-k="${k}" data-v="${x}">${l}</button>`).join('')}</div>`;
  const ok = (c) => catIds(c).some((id) => !id.startsWith('st:') && word(id) && LKINDS.includes(word(id).k));
  const fls = wordFolders().filter((f) => ok(f.id)), fcat = U.lfcat && fls.some((f) => f.id === U.lfcat) ? U.lfcat : (fls[0] || {}).id;
  const fids = fcat ? catIds(fcat).filter((id) => !id.startsWith('st:') && word(id) && LKINDS.includes(word(id).k)) : [];
  return `<div class="pg-set">
    <h3>${t('ls_title')}</h3>
    <div class="field"><span>${t('ls_len')}</span>${segB('len', s.len, [[4, '4'], [6, '6'], [8, '8'], [12, '12']])}<small>${t('ls_len_help')}</small></div>
    <div class="field"><span>${t('ls_acts')}</span><div class="pg-togs">${LSKILLS.map((k) => `<button class="tog-row" data-act="lsk" data-k="${k.id}" aria-pressed="${!s.off[k.id]}" ${k.lvl > p.lvl ? 'disabled' : ''}><span class="pg-ic">${PICTO(k.ic)}</span><span class="grow">${t('l_sk_' + k.id)}${k.lvl > p.lvl ? ` <small>(${t('ls_from', { n: k.lvl })})</small>` : ''}</span><span class="sw${!s.off[k.id] && k.lvl <= p.lvl ? ' on' : ''}"></span></button>`).join('')}</div></div>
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
  lset: (el) => { const s = LP().set, k = el.dataset.k, v = el.dataset.v; s[k] = k === 'len' ? +v : v === 'true' ? true : v === 'false' ? false : v; save(); renderParent(); },
  lsk: (el) => { const o = LP().set.off; if (o[el.dataset.k]) delete o[el.dataset.k]; else o[el.dataset.k] = 1; save(); renderParent(); },
  lfcat: (el) => { U.lfcat = el.dataset.k; renderParent(); },
  lfocus: (el) => { const f = LP().set.focus, i = f.indexOf(el.dataset.v); if (i >= 0) f.splice(i, 1); else if (f.length < 30) f.push(el.dataset.v); save(); renderParent(); },
  lFocusReview: () => { const f = LP().set.focus; lStats(P()).review.forEach((k) => { const id = k.slice(2); if (!f.includes(id) && f.length < 30) f.push(id); }); save(); renderParent(); toast(t('pg_focus_done')); },
  lLevelUp: async () => { const p = P(); if (p.lvl >= 5 || !(await ask(t('pg_up_confirm', { n: p.lvl + 1, s: t('lvl' + (p.lvl + 1)) }), t('ok')))) return; p.lvl++; save(); renderParent(); toast(t('pg_up_done', { n: p.lvl })); },
  lReset: async () => { if (!(await ask(t('ls_reset_confirm', { n: P().name }), t('ls_reset')))) return; const s = LP().set; P().learn = { set: s }; learnFill(P()); save(); renderParent(); }
});
