/* ---------- Grammaire ----------
   compose(tokens, lang, opts) → phrase écrite.
   tokens : { t:'st', id } (début de phrase), { t:'w', w } (mot), { t:'more' } (encore).
   lang : 'fr' | 'en-US' | 'en-GB'. opts : { g:'f'|'m' (genre de l'enfant), auto (phrase complète en un appui) }.
   Une phrase est découpée en propositions : chaque début de phrase en ouvre une. */

const GRAMMAR = (() => {
  const NOUNS = ['food', 'drink', 'thing', 'body', 'animal'];
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const join = (a, and) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + and + ' ' + a[a.length - 1]);
  const data = (w, lang) => {
    let base = lang === 'fr' ? w.fr : w.en;
    if (!base) return null;
    /* Action ajoutée par l'adulte : passé composé (« j'ai fait du vélo ») et passé anglais (« I rode my bike ») devinés */
    if (w.k === 'verb') base = lang === 'fr' ? fillVerbFR(base) : fillVerbEN(base);
    return lang === 'en-GB' && base.gb ? Object.assign({}, base, base.gb) : base;
  };
  const PP_IRR = { faire: 'fait', refaire: 'refait', prendre: 'pris', apprendre: 'appris', comprendre: 'compris', mettre: 'mis', voir: 'vu', revoir: 'revu', lire: 'lu', boire: 'bu', aller: 'allé', venir: 'venu', revenir: 'revenu', devenir: 'devenu', tenir: 'tenu', courir: 'couru', écrire: 'écrit', dire: 'dit', avoir: 'eu', être: 'été', pouvoir: 'pu', vouloir: 'voulu', savoir: 'su', devoir: 'dû', recevoir: 'reçu', ouvrir: 'ouvert', couvrir: 'couvert', découvrir: 'découvert', offrir: 'offert', souffrir: 'souffert', construire: 'construit', conduire: 'conduit', cuire: 'cuit', peindre: 'peint', éteindre: 'éteint', craindre: 'craint', joindre: 'joint', croire: 'cru', vivre: 'vécu', suivre: 'suivi', rire: 'ri', sourire: 'souri', mourir: 'mort', naître: 'né', asseoir: 'assis', battre: 'battu', coudre: 'cousu', plaire: 'plu', pleuvoir: 'plu', connaître: 'connu', reconnaître: 'reconnu', disparaître: 'disparu' };
  const ETRE_V = /^(aller|venir|revenir|devenir|partir|repartir|sortir|arriver|entrer|rentrer|monter|descendre|tomber|rester|naître|mourir|retourner)$/;
  function fillVerbFR(f) {
    if (f.pp) return f;
    let inf = String(f.inf || f.w || '').trim(), refl = f.refl;
    if (/^s(e |['’])/i.test(inf)) { inf = inf.replace(/^s(e |['’])/i, ''); refl = 1; }
    const sp = inf.split(' '), h = (sp[0] || '').toLowerCase();
    /* Un complément d'objet juste après (« sortir le chien », « se brosser les dents ») : auxiliaire avoir, pas d'accord */
    const cod = sp.length > 1 && /^(le|la|les|l'|l’|un|une|des|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces)$/i.test(sp[1].replace(/^(l['’]).*/i, '$1'));
    return Object.assign({}, f, { inf, refl, inv: f.inv || (refl && cod) ? 1 : 0, pp: ppOf(h) + (sp.length > 1 ? ' ' + sp.slice(1).join(' ') : ''), etre: f.etre || (ETRE_V.test(h) && !cod ? 1 : 0) });
  }
  const PAST_IRR = { go: 'went', eat: 'ate', drink: 'drank', ride: 'rode', swim: 'swam', run: 'ran', make: 'made', take: 'took', see: 'saw', give: 'gave', have: 'had', get: 'got', do: 'did', read: 'read', write: 'wrote', sing: 'sang', sleep: 'slept', buy: 'bought', bring: 'brought', build: 'built', draw: 'drew', fly: 'flew', throw: 'threw', catch: 'caught', find: 'found', sit: 'sat', stand: 'stood', come: 'came', wear: 'wore', hold: 'held', feel: 'felt', hide: 'hid', break: 'broke', fall: 'fell', put: 'put', cut: 'cut', hit: 'hit', let: 'let', say: 'said', tell: 'told', think: 'thought', win: 'won', lose: 'lost', meet: 'met', leave: 'left', keep: 'kept', teach: 'taught', wake: 'woke', begin: 'began', drive: 'drove', blow: 'blew', grow: 'grew', know: 'knew', speak: 'spoke', choose: 'chose', forget: 'forgot', bite: 'bit', shake: 'shook', fight: 'fought', spend: 'spent', send: 'sent', lend: 'lent', hear: 'heard', pay: 'paid', lay: 'laid', sell: 'sold', shoot: 'shot', dig: 'dug', swing: 'swung', stick: 'stuck', bake: 'baked' };
  const DOUBLE = /^(stop|hop|skip|clap|jog|drop|shop|hug|nap|tap|plan|chat|pat|rub|grab|tip|drip|slip|trip|step|kid|nod|pop|zip|wrap|knit|spot|fit)$/;
  function fillVerbEN(e) {
    if (e.past) return e;
    const sp = String(e.v || e.w || '').trim().split(' '), h = (sp[0] || '').toLowerCase();
    const p = PAST_IRR[h] || (/e$/.test(h) ? h + 'd' : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'ied' : DOUBLE.test(h) ? h + h.slice(-1) + 'ed' : h + 'ed');
    return Object.assign({}, e, { past: [p].concat(sp.slice(1)).join(' ') });
  }

  /* ---------- Français ---------- */
  /* h aspiré : « le hamburger », « de hamster » (pas d'apostrophe) */
  const HASP = /^(hamburger|hamster|haricot|hibou|homard|hockey|handball|hache|hall|hamac|hangar|hanche|harpe|hérisson|héros|hoquet|hotte|houx|hublot|huit|huitième|hurl|hutte|haut|honte|hollande|hongrie)/i;
  const vow = (s) => /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(s || '') && !HASP.test(s || '') && !/^y[aeiouéèêàâ]/i.test(s || '');
  /* Après une négation : « faire du vélo » → « (ne pas) faire de vélo », « prendre une douche » → « prendre de douche » */
  const negDe = (v) => v.replace(/^(\S+) (?:du |de la |de l'|des |une? )(\S)/, (m, a, c) => a + (vow(c) ? " d'" : ' de ') + c);
  const de = (x) => (vow(x) ? "d'" : 'de ') + x;
  const a2 = (x) => (vow(x) ? "à l'" + x : 'à ' + x);
  const feminize = (m) => {
    if (/e$/.test(m)) return m;
    if (/eux$/.test(m)) return m.slice(0, -3) + 'euse';
    if (/if$/.test(m)) return m.slice(0, -2) + 'ive';
    if (/(on|en|el)$/.test(m)) return m + m.slice(-1) + 'e';
    if (/er$/.test(m)) return m.slice(0, -2) + 'ère';
    return m + 'e';
  };
  const plur = (m) => (/[sxz]$/.test(m) ? m : /(eau|eu)$/.test(m) ? m + 'x' : m + 's');
  const adjFR = (a, g, pl) => {
    if (a.inv) return a.m;
    let f = g === 'f' ? a.f || feminize(a.m) : a.m;
    return pl ? plur(f) : f;
  };

  const FR = {
    withAdj(f, adj) {
      if (!adj) return f;
      const af = adjFR(adj, f.g, f.pl);
      return Object.assign({}, f, { w: adj.before ? af + ' ' + f.w : f.w + ' ' + af });
    },
    def(f) { return f.pl ? 'les ' + f.w : vow(f.w) ? "l'" + f.w : (f.g === 'f' ? 'la ' : 'le ') + f.w; },
    poss(f) { const P = POSS_FR[CX.pr]; return (f.pl ? P[2] : f.g === 'f' && !vow(f.w) ? P[1] : P[0]) + ' ' + f.w; },
    ind(f) { return f.pl ? 'des ' + f.w : (f.g === 'f' ? 'une ' : 'un ') + f.w; },
    part(f) { return f.pl ? 'des ' + f.w : vow(f.w) ? "de l'" + f.w : (f.g === 'f' ? 'de la ' : 'du ') + f.w; },
    direct(f) {
      if (f.a === 'part') return FR.part(f);
      if (f.a === 'ind') return FR.ind(f);
      if (f.a === 'poss') return FR.poss(f);
      if (f.a === 'def') return FR.def(f);
      return f.w;
    },
    neg(f) { return f.a === 'part' || f.a === 'ind' ? de(f.w) : FR.direct(f); },
    deForm(f) {
      if (f.a === 'part') return de(f.w);
      if (f.a === 'ind') return f.pl ? de(f.w) : de(FR.ind(f));
      if (f.a === 'def') return f.pl ? 'des ' + f.w : vow(f.w) ? "de l'" + f.w : (f.g === 'f' ? 'de la ' : 'du ') + f.w;
      if (f.a === 'poss') return 'de ' + FR.poss(f);
      return de(f.w);
    },
    generic(f) {
      if (f.a === 'ind' && !f.pl) return 'les ' + (f.pw || plur(f.w));
      if (f.a === 'part' || f.a === 'ind') return FR.def(f);
      return FR.direct(f);
    },
    loc(f) {
      if (f.loc) return f.loc;
      if (f.a === 'chez') return 'chez ' + f.w;
      if (f.a === 'ville') return 'à ' + f.w;
      if (f.adv) return f.w;
      if (f.a === 'poss') return a2(FR.poss(f));
      if (f.pl) return 'aux ' + f.w;
      if (vow(f.w)) return "à l'" + f.w;
      return (f.g === 'f' ? 'à la ' : 'au ') + f.w;
    },
    vp(f, alone) {
      const t = possFix(alone && f.y ? 'y ' + f.inf : f.inf);
      return f.refl ? refl(t) : t;
    }
  };

  function objFR(item, mode, g) {
    const w = item.w, k = w.k;
    let f = data(w, 'fr');
    if (k === 'verb') {
      let v = FR.vp(f, true);
      /* Négation : « je ne veux pas faire de vélo », « … écouter de musique » (du, de la, de l', des → de, d') */
      if (mode === 'neg') v = negDe(v);
      return mode === 'de' ? de(v) : v;
    }
    if (k === 'feel') {
      /* Une couleur seule : « Je veux le rouge », « J'aime le rouge », « J'ai besoin du rouge » */
      if (isColor(w) && ['direct', 'neg', 'gen', 'de', 'can', 'where'].includes(mode)) {
        const np = (vow(f.m) ? "l'" : 'le ') + f.m;
        return mode === 'de' ? (vow(f.m) ? "de l'" : 'du ') + f.m : mode === 'can' ? 'avoir ' + np : np;
      }
      if (mode === 'itis' && f.m) return f.m;
      if (f.av) return mode === 'de' ? de('avoir ' + f.av) : 'avoir ' + f.av;
      const adj = adjFR(f, g);
      return mode === 'itis' ? f.m : mode === 'de' ? "d'être " + adj : 'être ' + adj;
    }
    f = FR.withAdj(f, item.adj && data(item.adj, 'fr'));
    if (k === 'place') {
      /* Lieu ajouté : « chez Jacques », « à Paris » */
      if (f.a === 'chez') return mode === 'gen' ? 'aller chez ' + f.w : mode === 'where' ? 'la maison ' + de(f.w) : mode === 'itis' ? 'chez ' + f.w : mode === 'am' ? FR.loc(f) : (mode === 'de' ? "d'aller " : 'aller ') + FR.loc(f);
      if (f.a === 'ville') return mode === 'gen' || mode === 'where' || mode === 'itis' ? f.w : mode === 'am' ? FR.loc(f) : (mode === 'de' ? "d'aller " : 'aller ') + FR.loc(f);
      if (mode === 'gen') return f.like || (f.a === 'poss' ? FR.poss(f) : FR.def(f));
      if (mode === 'where' || mode === 'itis') return f.adv ? f.w : f.a === 'poss' ? FR.poss(f) : FR.def(f);
      if (mode === 'am') return FR.loc(f);
      const go = 'aller ' + FR.loc(f);
      return mode === 'de' ? "d'" + go : go;
    }
    if (k === 'person') {
      if (mode === 'de') return FR.deForm(f);
      if (mode === 'can') return 'voir ' + FR.direct(f);
      if (mode === 'am') return 'avec ' + FR.direct(f);
      return FR.direct(f);
    }
    if (mode === 'neg') return FR.neg(f);
    if (mode === 'de') return FR.deForm(f);
    if (mode === 'gen') return FR.generic(f);
    if (mode === 'where') return f.a === 'poss' ? FR.poss(f) : FR.def(f);
    if (mode === 'can') return 'avoir ' + FR.direct(f);
    return FR.direct(f);
  }

  const ppAgree = (f, g) => (g === 'f' && !f.inv ? f.pf || f.pp.replace(/^(\S+)/, (m) => (/[éi]$/.test(m) ? m + 'e' : m)) : f.pp);
  function pastFR(i, g) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return f.refl ? 'je me suis ' + ppAgree(f, g) : f.etre ? (f.y ? "j'y suis " : 'je suis ') + ppAgree(f, g) : "j'ai " + f.pp;
    if (k === 'place') return 'je suis ' + (g === 'f' ? 'allée ' : 'allé ') + FR.loc(f);
    if (k === 'person') return "j'ai vu " + FR.direct(f);
    if (k === 'feel') return f.se ? 'je me suis ' + adjFR(f, g) : f.av ? "j'avais " + f.av : "j'étais " + adjFR(f, g);
    const n = FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
    return k === 'drink' ? "j'ai bu " + n : k === 'food' ? "j'ai mangé " + n : "j'ai pris " + n;
  }
  function goFR(i, g) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return FR.vp(f, true);
    if (k === 'place') return FR.loc(f);
    if (k === 'person') return 'voir ' + FR.direct(f);
    if (isColor(w)) return 'prendre ' + (vow(f.m) ? "l'" : 'le ') + f.m;
    if (k === 'feel') return f.av ? 'avoir ' + f.av : f.se ? "m'ennuyer" : 'être ' + adjFR(f, g);
    const n = FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
    return (k === 'drink' ? 'boire ' : k === 'food' ? 'manger ' : 'prendre ') + n;
  }
  function youFR(i) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return f.you || (f.refl ? "m'aider à " + FR.vp(f) : f.inf);
    if (k === 'place') return "m'emmener " + FR.loc(f);
    if (k === 'person') return 'appeler ' + FR.direct(f);
    if (isColor(w)) return 'me donner ' + (vow(f.m) ? "l'" : 'le ') + f.m;
    if (k === 'feel') return "m'aider";
    return 'me donner ' + FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
  }

  function clauseFR(c, g) {
    const it = c.items, more = c.more ? ' encore' : '', o = (m) => it.map((i) => objFR(i, m, g));
    switch (c.st) {
      case 'did': return it.length ? it.map((i) => pastFR(i, g)).join(' et ') : "j'ai fait ça";
      case 'go': return it.length ? 'je vais ' + join(it.map((i) => goFR(i, g)), 'et') : "j'y vais";
      case 'youcan': return (it.length ? 'tu peux ' + join(it.map(youFR), 'et') : "tu peux m'aider") + ' ?';
      case 'see': return it.length ? 'je vois ' + join(it.map((i) => (isColor(i.w) ? 'quelque chose ' + de(data(i.w, 'fr').m) : objFR(i, 'where', g))), 'et') : 'je vois';
      case 'want': return it.length ? 'je veux' + more + ' ' + join(o('direct'), 'et') : 'je veux' + more;
      case 'notwant': return it.length ? 'je ne veux pas ' + join(o('neg'), 'ni') : 'je ne veux pas';
      case 'need': return it.length ? "j'ai" + more + ' besoin ' + join(o('de'), 'et') : "j'ai besoin d'aide";
      case 'like': return it.length ? "j'aime" + more + ' ' + join(o('gen'), 'et') : "j'aime ça";
      case 'dislike': return it.length ? "je n'aime pas " + join(o('gen'), 'ni') : "je n'aime pas ça";
      case 'can': return (it.length ? 'je peux' + more + ' ' + join(o('can'), 'et') : 'je peux') + ' ?';
      case 'itis': {
        if (!it.length) return "c'est ça";
        if (it.every((i) => i.w.k === 'verb')) return "c'est l'heure " + de(join(it.map((i) => FR.vp(data(i.w, 'fr'), true)), 'et'));
        /* Un ressenti de la personne : « Ça me rend content », « Ça me fait peur » (et pas « C'est content ») */
        const caOf = (i) => { const f = data(i.w, 'fr'); return i.w.k === 'feel' && f.ca ? (g === 'f' && f.caf ? f.caf : f.ca.replace('#', adjFR(f, g))) : ''; };
        const rest = it.filter((i) => !caOf(i)), parts = [];
        if (rest.length) parts.push((rest.length > 1 || (data(rest[0].w, 'fr').pl && rest[0].w.k !== 'feel') ? 'ce sont ' : "c'est ") + join(rest.map((i) => objFR(i, 'itis', g)), 'et'));
        return parts.concat(it.map(caOf).filter(Boolean)).join(' et ');
      }
      case 'where': {
        if (!it.length) return 'où ?';
        if (it.every((i) => i.w.k === 'verb')) return 'où est-ce que je peux ' + join(it.map((i) => FR.vp(data(i.w, 'fr'))), 'et') + ' ?';
        const pl = it.length > 1 || data(it[0].w, 'fr').pl;
        return (pl ? 'où sont ' : 'où est ') + join(o('where'), 'et') + ' ?';
      }
      case 'am': {
        const parts = [], adj = [], av = [], rest = [];
        const have = [], doing = [];
        it.forEach((i) => {
          const f = data(i.w, 'fr');
          if (i.w.k === 'feel' && f.se) rest.push('SE:' + f.se);
          else if (i.w.k === 'feel') (f.av ? av : adj).push(f.av ? f.av : adjFR(f, g));
          else if (i.w.k === 'verb') doing.push(FR.vp(f, true));
          else if (NOUNS.includes(i.w.k)) have.push(FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr'))));
          else rest.push(objFR(i, 'am', g));
        });
        if (have.length) parts.push("j'ai " + join(have, 'et'));
        if (doing.length) parts.push('je suis en train ' + de(join(doing, 'et')));
        if (adj.length) parts.push('je suis' + more + ' ' + join(adj, 'et'));
        if (av.length) parts.push("j'ai" + (adj.length ? '' : more) + ' ' + join(av, 'et'));
        rest.filter((x) => x.startsWith('SE:')).forEach((x) => parts.push('je ' + x.slice(3)));
        const rs = rest.filter((x) => !x.startsWith('SE:'));
        if (rs.length) parts.push('je suis ' + join(rs, 'et'));
        return parts.length ? parts.join(' et ') : 'je suis là';
      }
    }
    return it.map((i) => labelOf(i.w, 'fr')).join(' ');
  }

  /* ---------- Anglais ---------- */
  const an = (x) => (/^[aeiou]/i.test(x) && !/^(uni|eu|one)/i.test(x) ? 'an ' : 'a ') + x;
  const plEN = (w) => (/(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
  const EN = {
    np(e, det, adj) {
      const w = adj ? adj + ' ' + e.w : e.w;
      switch (det) {
        case 'some': return e.t === 'mass' || e.t === 'pl' ? 'some ' + w : e.t === 'count' ? an(w) : EN.fixed(e, w);
        case 'any': return e.t === 'mass' || e.t === 'pl' ? 'any ' + w : e.t === 'count' ? an(w) : EN.fixed(e, w);
        case 'more': return e.t === 'mass' || e.t === 'pl' ? 'more ' + w : e.t === 'count' ? 'another ' + w : EN.fixed(e, w);
        case 'gen': return e.t === 'count' ? (adj ? adj + ' ' : '') + (e.plw || plEN(e.w)) : e.t === 'mass' || e.t === 'pl' ? w : EN.fixed(e, w);
        case 'the': return e.t === 'mass' || e.t === 'pl' || e.t === 'count' ? 'the ' + w : EN.fixed(e, w);
        case 'itis': return e.t === 'count' ? an(w) : e.t === 'mass' || e.t === 'pl' ? w : EN.fixed(e, w);
      }
      return w;
    },
    fixed(e, w) { return e.t === 'the' ? 'the ' + w : e.t === 'my' ? 'my ' + w : e.t === 'house' ? w + "'s house" : w; },
    go(e) { return e.go || (e.t === 'none' ? 'to ' + e.w : 'to ' + EN.fixed(e, e.w)); },
    at(e) { return e.at || (e.t === 'none' ? 'at ' + e.w : 'at ' + EN.fixed(e, e.w)); }
  };

  function objEN(item, mode, lang, more) {
    const w = item.w, k = w.k, e = data(w, lang);
    if (k === 'verb') {
      const v = e.v + (more ? ' again' : '');
      return mode === 'can' ? v : 'to ' + v;
    }
    if (k === 'feel' && isColor(w) && mode !== 'itis' && mode !== 'am') return mode === 'gen' ? e.w : (mode === 'can' ? 'have the ' : 'the ') + e.w + ' one';
    if (k === 'feel') return mode === 'itis' || mode === 'am' ? e.w : mode === 'can' ? 'be ' + (e.be || e.w) : 'to be ' + (e.be || e.w);
    const adj = item.adj ? data(item.adj, lang).w : '';
    if (k === 'place') {
      if (mode === 'gen') return e.like || (e.t === 'none' ? e.w : EN.fixed(e, e.w));
      if (mode === 'am') return EN.at(e);
      if (mode === 'where' || mode === 'itis') return EN.fixed(e, e.w);
      return (mode === 'can' ? 'go ' : 'to go ') + EN.go(e);
    }
    if (k === 'person') {
      const np = EN.fixed(e, e.w);
      if (mode === 'can') return 'see ' + np;
      if (mode === 'am') return 'with ' + np;
      return np;
    }
    if (more && (mode === 'some' || mode === 'can')) return (mode === 'can' ? 'have ' : '') + EN.np(e, 'more', adj);
    if (mode === 'can') return 'have ' + EN.np(e, 'some', adj);
    if (mode === 'where') return EN.np(e, 'the', adj);
    return EN.np(e, mode, adj);
  }

  const ING2 = ['run', 'swim', 'sit', 'get', 'stop', 'put', 'hop', 'shop', 'cut', 'chat', 'jog', 'dig', 'skip'];
  function ing(v) {
    const p = v.split(' '), h = p[0];
    p[0] = h === 'be' ? 'being' : /ie$/.test(h) ? h.slice(0, -2) + 'ying' : /[^e]e$/.test(h) ? h.slice(0, -1) + 'ing' : ING2.includes(h) ? h + h.slice(-1) + 'ing' : h + 'ing';
    return p.join(' ');
  }
  function npEN(i, lang, det) {
    const e = data(i.w, lang);
    return EN.np(e, det, i.adj ? data(i.adj, lang).w : '');
  }
  function pastEN(i, lang) {
    const w = i.w, k = w.k, e = data(w, lang);
    if (k === 'verb') return 'I ' + e.past;
    if (k === 'place') return 'I went ' + EN.go(e).replace(/^to home$/, 'home');
    if (k === 'person') return 'I saw ' + EN.fixed(e, e.w);
    if (k === 'feel') return 'I was ' + e.w;
    return (k === 'drink' ? 'I drank ' : k === 'food' ? 'I ate ' : 'I took ') + npEN(i, lang, 'itis');
  }
  function goEN(i, lang) {
    const w = i.w, k = w.k, e = data(w, lang);
    if (k === 'verb') return 'to ' + e.v;
    if (k === 'place') return EN.go(e);
    if (k === 'person') return 'to see ' + EN.fixed(e, e.w);
    if (isColor(w)) return 'to get the ' + e.w + ' one';
    if (k === 'feel') return 'to be ' + (e.be || e.w);
    return (k === 'drink' ? 'to drink ' : k === 'food' ? 'to eat ' : 'to get ') + npEN(i, lang, 'some');
  }
  function youEN(i, lang) {
    const w = i.w, k = w.k, e = data(w, lang);
    if (k === 'verb') return e.you || (w.fr && w.fr.refl ? 'help me ' + e.v.replace(/\bmy\b/, 'my') : e.v);
    if (k === 'place') return 'take me ' + EN.go(e);
    if (k === 'person') return 'call ' + EN.fixed(e, e.w);
    if (isColor(w)) return 'give me the ' + e.w + ' one';
    if (k === 'feel') return 'help me';
    return 'give me ' + npEN(i, lang, 'some');
  }

  const LIKE_ONLY = ['maitresse', 'garcon', 'fille', 'docteur'];
  function clauseEN(c, lang) {
    const it = c.items, m = c.more, o = (mode) => it.map((i) => objEN(i, mode, lang, m));
    if (c.st === 'did') return it.length ? it.map((i) => pastEN(i, lang)).join(' and ') : 'I did it';
    if (c.st === 'go') return it.length ? "I'm going " + join(it.map((i) => goEN(i, lang)), 'and') : "I'm going";
    if (c.st === 'see') return it.length ? 'I see ' + join(it.map((i) => (i.w.k === 'person' || i.w.k === 'place' ? EN.fixed(data(i.w, lang), data(i.w, lang).w) : isColor(i.w) ? 'something ' + data(i.w, lang).w : npEN(i, lang, 'itis'))), 'and') : 'I see';
    if (c.st === 'youcan') return it.length ? 'Can you ' + join(it.map((i) => youEN(i, lang)), 'and') + '?' : 'Can you help me?';
    const isPl = () => it.length > 1 || (data(it[0].w, lang).pl || data(it[0].w, lang).t === 'pl');
    switch (c.st) {
      case 'want': return it.length ? 'I want ' + join(o('some'), 'and') : m ? 'I want more' : 'I want';
      case 'notwant': return it.length ? "I don't want " + join(o('any'), 'or') : "I don't want";
      case 'need': return it.length ? 'I need ' + join(o('some'), 'and') : 'I need help';
      /* « J'aime Maman » = « I love Mom » */
      case 'like': return it.length ? 'I ' + (it.some((i) => i.w.k === 'person' && !LIKE_ONLY.includes(i.w.id)) ? 'love ' : 'like ') + join(o('gen'), 'and') : 'I like it';
      case 'dislike': return it.length ? "I don't like " + join(o('gen'), 'or') : "I don't like it";
      case 'can': return it.length ? 'Can I ' + join(o('can'), 'and') + '?' : 'Can I?';
      case 'itis':
        if (it.length && it.every((i) => i.w.k === 'verb')) return "It's time to " + join(it.map((i) => data(i.w, lang).v), 'and');
        if (!it.length) return "It's this";
        {
          const itOf = (i) => (i.w.k === 'feel' && data(i.w, lang).it) || '';
          const rest = it.filter((i) => !itOf(i)), parts = [];
          if (rest.length) parts.push((rest.length > 1 || ((data(rest[0].w, lang).pl || data(rest[0].w, lang).t === 'pl') && rest[0].w.k !== 'feel') ? "They're " : "It's ") + join(rest.map((i) => objEN(i, 'itis', lang, m)), 'and'));
          return parts.concat(it.map(itOf).filter(Boolean)).join(' and ');
        }
      case 'where':
        if (it.length && it.every((i) => i.w.k === 'verb')) return 'Where can I ' + join(it.map((i) => data(i.w, lang).v), 'and') + '?';
        return it.length ? (isPl() ? 'Where are ' : 'Where is ') + join(o('where'), 'and') + '?' : 'Where?';
      case 'am': {
        if (!it.length) return "I'm here";
        const parts = [], be = [], have = [], doing = [];
        it.forEach((i) => { const k = i.w.k; if (k === 'verb') doing.push(ing(data(i.w, lang).v)); else if (NOUNS.includes(k)) have.push(npEN(i, lang, 'some')); else be.push(objEN(i, 'am', lang, m)); });
        if (be.length) parts.push("I'm " + (m ? 'still ' : '') + join(be, 'and'));
        if (doing.length) parts.push("I'm " + join(doing, 'and'));
        if (have.length) parts.push('I have ' + join(have, 'and'));
        return parts.join(' and ');
      }
    }
    return it.map((i) => labelOf(i.w, lang)).join(' ');
  }

  /* ---------- Sujet, temps et mots pour relier ----------
     Une proposition peut avoir un sujet (pronom « il », « elle »…), un temps (hier = passé, demain = futur)
     et un mot pour la relier à la précédente (et, parce que, mais…). Sans tout cela, les règles du dessus s'appliquent. */
  const SUBJ_FR = { 1: 'je', 2: 'tu', 4: 'nous', 5: 'vous' };
  const REFL = { 1: 'me', 2: 'te', 3: 'se', 4: 'nous', 5: 'vous', 6: 'se' };
  const IMP_END = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
  const IRR = {
    'être': 'suis es est sommes êtes sont', 'avoir': 'ai as a avons avez ont', 'aller': 'vais vas va allons allez vont',
    'faire': 'fais fais fait faisons faites font', 'prendre': 'prends prends prend prenons prenez prennent', 'boire': 'bois bois boit buvons buvez boivent',
    'dormir': 'dors dors dort dormons dormez dorment', 'sortir': 'sors sors sort sortons sortez sortent', 'partir': 'pars pars part partons partez partent',
    'ouvrir': 'ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'voir': 'vois vois voit voyons voyez voient', 'lire': 'lis lis lit lisons lisez lisent',
    'courir': 'cours cours court courons courez courent', 'construire': 'construis construis construit construisons construisez construisent',
    'peindre': 'peins peins peint peignons peignez peignent', 'asseoir': 'assieds assieds assied asseyons asseyez asseyent',
    'vouloir': 'veux veux veut voulons voulez veulent', 'pouvoir': 'peux peux peut pouvons pouvez peuvent', 'mettre': 'mets mets met mettons mettez mettent',
    'dire': 'dis dis dit disons dites disent', 'venir': 'viens viens vient venons venez viennent', 'savoir': 'sais sais sait savons savez savent',
    'écrire': 'écris écris écrit écrivons écrivez écrivent', 'ennuyer': 'ennuie ennuies ennuie ennuyons ennuyez ennuient',
    'attendre': 'attends attends attend attendons attendez attendent', 'rire': 'ris ris rit rions riez rient',
    'sentir': 'sens sens sent sentons sentez sentent', 'conduire': 'conduis conduis conduit conduisons conduisez conduisent'
  };
  function presFR(inf) {
    if (IRR[inf]) return IRR[inf].split(' ');
    const st = inf.slice(0, -2);
    if (/er$/.test(inf)) {
      /* « nettoie », « essuie » : y → i devant un e muet */
      const grave = /[ou]y$/.test(st) ? st.slice(0, -1) + 'i' : st.replace(/[eé]([^aeiouyéèê])$/, 'è$1');
      const nous = /g$/.test(st) ? st + 'eons' : /c$/.test(st) ? st.slice(0, -1) + 'çons' : st + 'ons';
      return [grave + 'e', grave + 'es', grave + 'e', nous, st + 'ez', grave + 'ent'];
    }
    if (/ir$/.test(inf)) return [st + 'is', st + 'is', st + 'it', st + 'issons', st + 'issez', st + 'issent'];
    if (/re$/.test(inf)) return [st + 's', st + 's', st, st + 'ons', st + 'ez', st + 'ent'];
    return [inf, inf, inf, inf, inf, inf];
  }
  function conjFR(inf, pr, tense) {
    const f = presFR(inf);
    if (tense !== 'imp') return f[pr - 1];
    const stem = inf === 'être' ? 'ét' : f[3].replace(/ons$/, ''), e = IMP_END[pr - 1];
    /* « mangions », « commencions » (pas « mangeions ») */
    return (/^i/.test(e) ? stem.replace(/ge$/, 'g').replace(/ç$/, 'c') : stem) + e;
  }
  function ppOf(inf) { return PP_IRR[inf] || (/er$/.test(inf) ? inf.slice(0, -2) + 'é' : /oir$/.test(inf) ? inf.slice(0, -3) + 'u' : /ir$/.test(inf) ? inf.slice(0, -2) + 'i' : /re$/.test(inf) ? inf.slice(0, -2) + 'u' : inf); }

  let CX = { pr: 1, g: 'm', pl: false };
  const POSS_FR = { 1: ['mon', 'ma', 'mes'], 2: ['ton', 'ta', 'tes'], 3: ['son', 'sa', 'ses'], 4: ['notre', 'notre', 'nos'], 5: ['votre', 'votre', 'vos'], 6: ['leur', 'leur', 'leurs'] };
  const possFix = (s) => (CX.pr === 1 ? s : s.replace(/\b(mon|ma|mes)\b/g, (m) => POSS_FR[CX.pr][['mon', 'ma', 'mes'].indexOf(m)]));
  const refl = (next) => { const r = REFL[CX.pr]; return r.length === 2 && vow(next) ? r[0] + "'" + next : r + ' ' + next; };
  const aTo = (np) => (/^le /.test(np) ? 'au ' + np.slice(3) : /^les /.test(np) ? 'aux ' + np.slice(4) : 'à ' + np);
  const neFR = (v) => (vow(v) ? "n'" : 'ne ') + v;
  /* Infinitif d'un verbe du vocabulaire, réfléchi accordé au sujet (« se laver les mains ») */
  function verbFR(w) {
    const f = data(w, 'fr') || {};
    let inf = f.inf || f.w || '', r = !!f.refl;
    if (/^s(e |')/.test(inf)) { inf = inf.replace(/^s(e |')/, ''); r = true; }
    const sp = inf.split(' ');
    return { f, inf, r, head: sp[0], rest: sp.slice(1).join(' '), pp: possFix(f.pp || ppOf(sp[0]) + (sp.length > 1 ? ' ' + sp.slice(1).join(' ') : '')) };
  }
  const infFR = (v) => (v.r ? refl(possFix(v.inf)) : possFix(v.inf));
  const ppAgreeN = (v) => {
    let pp = v.f.pf && CX.g === 'f' ? v.f.pf : ppAgree({ pp: v.pp, inv: v.f.inv, pf: v.f.pf }, CX.g);
    if (CX.pl && !v.f.inv) pp = pp.replace(/^(\S+)/, (m) => plur(m));
    return pp;
  };
  /* Groupe verbal conjugué au sujet : présent, passé composé, futur proche */
  function vpFR(v, tense) {
    const pr = CX.pr, rest = v.rest ? ' ' + possFix(v.rest) : '';
    if (tense === 'past') {
      const etre = v.f.etre || v.r;
      const aux = conjFR(etre ? 'être' : 'avoir', pr);
      return (v.r ? refl(aux) : aux) + ' ' + (etre ? ppAgreeN(v) : v.pp);
    }
    if (tense === 'fut') return conjFR('aller', pr) + ' ' + infFR(v);
    const h = conjFR(v.head, pr);
    return (v.r ? refl(h) : h) + rest;
  }
  const isNoun = (w) => NOUNS.includes(w.k);
  function isColor(w) { return !!w && w.k === 'feel' && w.cat === 'colors'; }
  const DIRECT_P = ['voir', 'regard', 'aider', 'attendre', 'chercher', 'ecouter', 'prendre'];
  const TO_P = ['calin', 'bisou', 'parler', 'donner', 'telephoner'];
  /* Complément d'un verbe */
  function compFR(i, verb, neg) {
    const w = i.w, f = FR.withAdj(data(w, 'fr'), i.adj && data(i.adj, 'fr'));
    if (w.k === 'place') return possFix(FR.loc(f));
    if (verb && verb.id === 'jouer' && !neg && w.k === 'animal') return 'avec ' + FR.def(f);
    if (verb && verb.id === 'jouer' && !neg && w.k !== 'person') return aTo(FR.def(f));
    if (w.k === 'person') { const np = FR.direct(f); return verb && DIRECT_P.includes(verb.id) ? np : verb && TO_P.includes(verb.id) ? aTo(np) : 'avec ' + np; }
    return neg ? FR.neg(f) : FR.direct(f);
  }
  /* Regroupe un verbe et ses compléments : [manger, pomme] → { v: manger, objs: [pomme] } */
  function groups(items) {
    const out = [];
    let cur = null;
    items.forEach((i) => {
      if (i.w.k === 'adv') { if (cur) cur.adv = i; return; }
      if (i.w.k === 'verb') { cur = { v: i, objs: [] }; out.push(cur); return; }
      if (cur && (isNoun(i.w) || i.w.k === 'place' || i.w.k === 'person')) { cur.objs.push(i); return; }
      cur = null;
      out.push({ v: null, item: i });
    });
    return out;
  }
  const subjFR = (sub) => (sub ? data(sub, 'fr').w : 'je');
  /* « je » + « aime » → « j'aime » */
  const sv = (s, rest) => (s === 'je' && vow(rest) ? "j'" + rest : s + ' ' + rest);

  function genFR(c, g0) {
    const sp = c.sub ? data(c.sub, 'fr') : { pr: 1 }, nsub = !!(c.sub && c.sub.k === 'person');
    const pr = nsub ? (sp.pl ? 6 : 3) : sp.pr || 1, tense = c.tense === 'now' ? 'pres' : c.tense || 'pres';
    const SN = nsub ? FR.direct(FR.withAdj(sp, c.subAdj && data(c.subAdj, 'fr'))) : null;
    CX = { pr, g: sp.g || (pr === 1 ? g0 || 'm' : 'm'), pl: pr >= 4 };
    try {
      const S = SN || subjFR(c.sub), it = c.items, more = c.more ? ' encore' : '';
      const advFR = (gr) => (gr.adv ? ' ' + data(gr.adv.w, 'fr').w : '');
      const G = groups(it), past = tense === 'past', fut = tense === 'fut';
      const be = (adjs) => (fut ? conjFR('aller', pr) + ' être' : conjFR('être', pr, past ? 'imp' : '')) + ' ' + adjs;
      const have = (x) => (fut ? conjFR('aller', pr) + ' avoir' : conjFR('avoir', pr, past ? 'imp' : '')) + ' ' + x;
      const adjOf = (w) => { const f = data(w, 'fr'); return adjFR(f, CX.g, CX.pl); };
      /* Infinitif + compléments (après « veut », « aime », « peut ») */
      const infG = (gr, neg) => [infFR(verbFR(gr.v.w)) + advFR(gr)].concat(gr.objs.map((o) => compFR(o, gr.v.w, neg))).join(' ');
      const objsMode = (mode, neg) => G.map((gr) => (gr.v ? infG(gr, neg) : objFR(gr.item, mode, CX.g)));
      const modal = (inf, mode, neg) => {
        const h = conjFR(inf, pr, past ? 'imp' : '');
        return G.length ? (neg ? sv(S, neFR(h) + ' pas ') : sv(S, h + more + ' ')) + join(objsMode(mode, neg), neg ? 'ni' : 'et') : sv(S, neg ? neFR(h) + ' pas' : h + more);
      };
      /* Décrire l'état ou l'action, sans début de phrase (ou avec « Je suis ») */
      const describe = (doingForm) => {
        const parts = [], adj = [], av = [], nouns = [];
        G.forEach((gr) => {
          if (gr.v) {
            const v = verbFR(gr.v.w), objs = gr.objs.map((o) => compFR(o, gr.v.w)).join(' ');
            const vp = doingForm ? (fut ? conjFR('aller', pr) + ' ' + infFR(v) : conjFR('être', pr, past ? 'imp' : '') + ' en train ' + de(infFR(v))) : vpFR(v, tense);
            parts.push(sv(S, vp + advFR(gr) + (objs ? ' ' + objs : '')));
            return;
          }
          const w = gr.item.w, f = data(w, 'fr');
          if (w.k === 'feel' && f.se) parts.push(sv(S, refl(conjFR('ennuyer', pr, past ? 'imp' : ''))));
          else if (w.k === 'feel') (f.av ? av : adj).push(f.av ? f.av : adjOf(w));
          else if (isNoun(w)) nouns.push(FR.direct(FR.withAdj(f, gr.item.adj && data(gr.item.adj, 'fr'))));
          else if (w.k === 'place') parts.push(sv(S, (past ? conjFR('être', pr) + ' ' + ppAgreeN({ f: { pp: 'allé' }, pp: 'allé' }) : fut ? conjFR('aller', pr) : conjFR('être', pr)) + ' ' + FR.loc(f)));
          else if (w.k === 'person') parts.push(sv(S, (past ? conjFR('être', pr, 'imp') : fut ? conjFR('aller', pr) + ' être' : conjFR('être', pr)) + ' avec ' + FR.direct(f)));
        });
        if (nouns.length) parts.unshift(sv(S, have(join(nouns, 'et'))));
        if (adj.length) parts.push(sv(S, be(join(adj, 'et')).replace(/^(\S+)/, '$1' + more)));
        if (av.length) parts.push(sv(S, have(join(av, 'et'))));
        return parts.join(' et ');
      };
      switch (c.st) {
        case 'want': return modal('vouloir', 'direct');
        case 'notwant': return modal('vouloir', 'neg', true);
        case 'like': return modal('aimer', 'gen');
        case 'dislike': return modal('aimer', 'gen', true);
        case 'can': return modal('pouvoir', 'can') + ' ?';
        case 'need': {
          const h = have('besoin');
          if (!G.length) return sv(S, h) + " d'aide";
          return sv(S, h.replace(/^(\S+)/, '$1' + more)) + ' ' + join(G.map((gr) => (gr.v ? de(infG(gr)) : objFR(gr.item, 'de', CX.g))), 'et');
        }
        case 'see': {
          const h = past ? conjFR('avoir', pr) + ' vu' : fut ? conjFR('aller', pr) + ' voir' : conjFR('voir', pr);
          return G.length ? sv(S, h) + ' ' + join(objsMode('where'), 'et') : sv(S, h);
        }
        case 'go': {
          if (!G.length) return sv(S, past ? conjFR('être', pr) + ' ' + ppAgreeN({ f: { pp: 'allé' }, pp: 'allé' }) : conjFR('aller', pr) + ' y aller').replace(/^je vais y aller$/, "j'y vais");
          const goes = G.map((gr) => (gr.v ? infG(gr) : gr.item.w.k === 'place' ? FR.loc(data(gr.item.w, 'fr')) : goFR(gr.item, CX.g)));
          const h = past ? conjFR('être', pr) + ' ' + ppAgreeN({ f: { pp: 'allé' }, pp: 'allé' }) : conjFR('aller', pr);
          return sv(S, h) + ' ' + join(goes, 'et');
        }
        case 'did': {
          if (!G.length) return sv(S, conjFR('avoir', pr) + ' fait ça');
          return G.map((gr) => {
            if (gr.v) { const objs = gr.objs.map((o) => compFR(o, gr.v.w)).join(' '); return sv(S, vpFR(verbFR(gr.v.w), 'past') + advFR(gr) + (objs ? ' ' + objs : '')); }
            const w = gr.item.w, f = data(w, 'fr');
            if (w.k === 'place') return sv(S, conjFR('être', pr) + ' ' + ppAgreeN({ f: { pp: 'allé' }, pp: 'allé' }) + ' ' + FR.loc(f));
            if (w.k === 'person') return sv(S, conjFR('avoir', pr) + ' vu ' + FR.direct(f));
            if (w.k === 'feel') return sv(S, f.av ? conjFR('avoir', pr, 'imp') + ' ' + f.av : conjFR('être', pr, 'imp') + ' ' + adjOf(w));
            const n = FR.direct(FR.withAdj(f, gr.item.adj && data(gr.item.adj, 'fr')));
            return sv(S, conjFR('avoir', pr) + (w.k === 'drink' ? ' bu ' : w.k === 'food' ? ' mangé ' : w.k === 'animal' ? ' vu ' : ' pris ') + n);
          }).join(' et ');
        }
        case 'am': return G.length ? describe(true) : sv(S, past ? conjFR('être', pr, 'imp') + ' là' : conjFR('être', pr) + ' là');
        default: return G.length ? describe(false) : (c.sub ? S.charAt(0).toUpperCase() + S.slice(1) : '');
      }
    } finally { CX = { pr: 1, g: 'm', pl: false }; }
  }

  /* Anglais */
  const BE_EN = ['am', 'are', 'is', 'are', 'are', 'are'], BEP_EN = ['was', 'were', 'was', 'were', 'were', 'were'];
  const POSS_EN = { 1: 'my', 2: 'your', 4: 'our', 5: 'your', 6: 'their' };
  const s3 = (v) => { const p = v.split(' '), h = p[0]; p[0] = h === 'have' ? 'has' : h === 'be' ? 'is' : h === 'do' ? 'does' : h === 'go' ? 'goes' : /(s|x|z|ch|sh|o)$/.test(h) ? h + 'es' : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'ies' : h + 's'; return p.join(' '); };
  function genEN(c, lang, g0) {
    const sp = c.sub ? data(c.sub, lang) : { pr: 1 }, spf = c.sub ? data(c.sub, 'fr') : {}, nsub = !!(c.sub && c.sub.k === 'person');
    const pr = nsub ? 3 : sp.pr || 1, tense = c.tense === 'now' ? 'pres' : c.tense || 'pres', past = tense === 'past', fut = tense === 'fut', he = pr === 3;
    const S = nsub ? EN.fixed(sp, (c.subAdj ? data(c.subAdj, lang).w + ' ' : '') + sp.w) : c.sub ? sp.sw || sp.w : 'I';
    const advEN = (gr) => (gr.adv ? ' ' + data(gr.adv.w, lang).w : '');
    const pos = (s) => (pr === 1 ? s : s.replace(/\bmy\b/g, pr === 3 ? (spf.g === 'f' ? 'her' : 'his') : POSS_EN[pr]).replace(/\bme\b/g, pr === 3 ? (spf.g === 'f' ? 'herself' : 'himself') : 'me'));
    const beC = () => (past ? S + ' ' + BEP_EN[pr - 1] : nsub ? S + ' is' : pr === 1 ? "I'm" : S + (pr === 3 ? "'s" : "'re"));
    const pres = (v) => (he ? s3(v) : v);
    const doNot = () => (past ? "didn't" : he ? "doesn't" : "don't");
    const G = groups(c.items), it = c.items, more = c.more;
    const vEN = (w) => data(w, lang);
    const compEN = (i, verb) => {
      const w = i.w, e = data(w, lang);
      if (w.k === 'place') return verb && verb.id === 'aller' ? EN.go(e) : EN.at(e);
      if (verb && verb.id === 'jouer' && w.k !== 'person') return 'with ' + npEN(i, lang, 'the');
      if (w.k === 'person') { const np = EN.fixed(e, e.w); return verb && (DIRECT_P.includes(verb.id) || verb.id === 'calin') ? np : verb && TO_P.includes(verb.id) ? 'to ' + np : 'with ' + np; }
      return npEN(i, lang, 'itis');
    };
    const objs = (gr) => gr.objs.map((o) => pos(compEN(o, gr.v.w))).join(' ');
    const infG = (gr) => pos(vEN(gr.v.w).v) + advEN(gr) + (gr.objs.length ? ' ' + objs(gr) : '');
    const objsMode = (mode) => G.map((gr) => (gr.v ? (mode === 'can' ? infG(gr) : (mode === 'gen' ? 'to ' : 'to ') + infG(gr)) : pos(objEN(gr.item, mode, lang, more))));
    const verbAs = (gr, form) => {
      const e = vEN(gr.v.w), o = gr.objs.length ? ' ' + objs(gr) : '', a = advEN(gr);
      if (form === 'past') return S + ' ' + pos(e.past) + a + o;
      if (form === 'fut') return beC() + ' going to ' + pos(e.v) + a + o;
      return beC() + ' ' + pos(ing(e.v)) + a + o;
    };
    const describe = (doing) => {
      const parts = [], bes = [], nouns = [];
      G.forEach((gr) => {
        if (gr.v) { parts.push(verbAs(gr, past && !doing ? 'past' : fut ? 'fut' : 'prog')); return; }
        const w = gr.item.w, e = data(w, lang);
        if (isNoun(w)) nouns.push(pos(npEN(gr.item, lang, 'some')));
        else if (w.k === 'place') parts.push(past ? S + ' went ' + EN.go(e).replace(/^to home$/, 'home') : fut ? beC() + ' going ' + EN.go(e) : beC() + ' ' + EN.at(e));
        else if (w.k === 'person') parts.push((fut ? beC() + ' going to be' : beC()) + ' with ' + EN.fixed(e, e.w));
        else bes.push(e.w);
      });
      if (nouns.length) parts.unshift(past ? S + ' had ' + join(nouns, 'and') : fut ? beC() + ' going to have ' + join(nouns, 'and') : S + ' ' + pres('have') + ' ' + join(nouns, 'and'));
      if (bes.length) parts.push((fut ? beC() + ' going to be' : beC()) + (more && !past && !fut ? ' still' : '') + ' ' + join(bes, 'and'));
      return parts.join(' and ');
    };
    const modal = (verb, mode, neg) => {
      const h = neg ? doNot() + ' ' + verb : past ? (verb === 'like' ? 'liked' : verb + 'ed') : pres(verb);
      const o = objsMode(mode);
      return S + ' ' + h + (o.length ? ' ' + join(o, neg ? 'or' : 'and') : more && verb === 'want' ? ' more' : '');
    };
    switch (c.st) {
      case 'want': return modal('want', 'some');
      case 'notwant': return modal('want', 'any', true);
      case 'need': return G.length ? modal('need', 'some') : S + ' ' + (past ? 'needed' : pres('need')) + ' help';
      case 'like': return modal('like', 'gen');
      case 'dislike': return modal('like', 'gen', true);
      case 'can': return (past ? 'Could ' : 'Can ') + (c.sub ? S : 'I') + (G.length ? ' ' + join(objsMode('can'), 'and') : '') + '?';
      case 'see': {
        const h = past ? S + ' saw' : fut ? beC() + ' going to see' : S + ' ' + pres('see');
        return G.length ? h + ' ' + join(G.map((gr) => (gr.v ? infG(gr) : gr.item.w.k === 'person' || gr.item.w.k === 'place' ? EN.fixed(data(gr.item.w, lang), data(gr.item.w, lang).w) : npEN(gr.item, lang, 'itis'))), 'and') : h;
      }
      case 'go': {
        if (!G.length) return past ? S + ' went' : beC() + ' going';
        const goes = G.map((gr) => (gr.v ? 'to ' + infG(gr) : gr.item.w.k === 'place' ? EN.go(data(gr.item.w, lang)) : goEN(gr.item, lang)));
        return (past ? S + ' went ' : beC() + ' going ') + join(goes, 'and').replace(/^to home\b/, 'home');
      }
      case 'did': {
        if (!G.length) return S + ' did it';
        return G.map((gr) => {
          if (gr.v) return verbAs(gr, 'past');
          const w = gr.item.w, e = data(w, lang);
          if (w.k === 'place') return S + ' went ' + EN.go(e).replace(/^to home$/, 'home');
          if (w.k === 'person' || w.k === 'animal') return S + ' saw ' + (w.k === 'person' ? EN.fixed(e, e.w) : npEN(gr.item, lang, 'itis'));
          if (w.k === 'feel') return S + ' ' + BEP_EN[pr - 1] + ' ' + e.w;
          return S + (w.k === 'drink' ? ' drank ' : w.k === 'food' ? ' ate ' : ' took ') + npEN(gr.item, lang, 'itis');
        }).join(' and ');
      }
      case 'am': return G.length ? describe(true) : beC() + ' here';
      default: return G.length ? describe(false) : (c.sub ? S.charAt(0).toUpperCase() + S.slice(1) : '');
    }
  }

  /* ---------- L'enfant compose (aide réduite : réglage « Aide pour faire la phrase ») ----------
     help 'none' (niveau 5 conseillé) : les mots sont dits dans l'ordre où l'enfant les a touchés. L'appli ne fait
       qu'accorder (le/la/les, un/une, mon/ma, content/contente, pluriel après « les »), conjuguer au sujet choisi
       (je veux, il veut ; hier → passé composé ; demain → futur proche) et élider (l'eau, j'aime, d'eau, du, au, an apple).
     help 'some' (niveau 4 conseillé) : en plus, elle met le petit mot qui manque devant un nom (« une pomme »,
       « au parc », « some water ») et « je suis » + « faim » devient « j'ai faim ».
     Dans les deux cas, elle n'ajoute ni verbe ni idée : « ça me rend content » se compose mot à mot. */
  const AVOIR = { k: 'verb', fr: { inf: 'avoir', pp: 'eu' } };
  const LIT_ST = { want: 'vouloir', notwant: 'vouloir', am: 'être', need: 'avoir', like: 'aimer', dislike: 'aimer', see: 'voir', can: 'pouvoir', go: 'aller', did: 'faire' };
  const LIT_CTX = { want: 'obj', notwant: 'neg', like: 'gen', dislike: 'gen', need: 'de', see: 'obj', can: 'obj', go: 'go', am: 'am', did: 'obj' };
  const isNounish = (w) => !!w && (isNoun(w) || w.k === 'person' || w.k === 'place');
  const nextW = (T, i) => (T[i + 1] && T[i + 1].w) || null;
  const plurW = (f) => (f.pl ? f.w : f.pw || f.w.replace(/^(\S+)/, (m) => plur(m)));
  function detFR(dt, g, pl, next) {
    const v = vow(next);
    if (dt.d === 'def') return pl ? 'les' : v ? "l'" : g === 'f' ? 'la' : 'le';
    if (dt.d === 'ind') return pl ? 'des' : g === 'f' ? 'une' : 'un';
    if (dt.d === 'part') return pl ? 'des' : v ? "de l'" : g === 'f' ? 'de la' : 'du';
    if (dt.d === 'poss') { const P = dt.p === 't' ? ['ton', 'ta', 'tes'] : ['mon', 'ma', 'mes']; return pl ? P[2] : g === 'f' && !v ? P[1] : P[0]; }
    if (dt.d === 'dem') return pl ? 'ces' : g === 'f' ? 'cette' : v ? 'cet' : 'ce';
    return dt.w;
  }
  const ELI = { je: "j'", me: "m'", te: "t'", se: "s'", le: "l'", la: "l'", ne: "n'", de: "d'", que: "qu'", ce: "c'" };
  function tidyFR(s) {
    const w = s.replace(/' +/g, "'").split(/\s+/).filter(Boolean);
    for (let i = 0; i < w.length - 1; i++) {
      const a = w[i].toLowerCase(), b = w[i + 1];
      if (a === 'de' && b === 'de') { w.splice(i, 1); i--; continue; }
      if (a === 'ça' && /^(est|était)$/.test(b)) { w.splice(i, 2, (w[i][0] === 'Ç' ? 'C' : 'c') + "'" + b); continue; }
      if ((a === 'de' || a === 'à') && (b === 'le' || b === 'les') && (b === 'les' || !vow(w[i + 2]))) { w.splice(i, 2, (a === 'de' ? (b === 'le' ? 'du' : 'des') : b === 'le' ? 'au' : 'aux')); continue; }
      if (ELI[a] && vow(b) && (a !== 'ce' || /^(est|était)$/.test(b))) w.splice(i, 2, ELI[a] + b);
    }
    return w.join(' ');
  }
  function tidyEN(s, some) {
    const w = s.split(/\s+/).filter(Boolean);
    for (let i = 0; i < w.length - 1; i++) if (w[i].toLowerCase() === 'a' && /^[aeiou]/i.test(w[i + 1]) && !/^(uni|eu|one)/i.test(w[i + 1])) w[i] += 'n';
    s = w.join(' ');
    return some ? s.replace(/\b(going|went) to (home|outside)\b/g, '$1 $2') : s;
  }

  function litFR(tokens, g0, some) {
    const T = tokens.map((t) => (t.t === 'st' ? { st: t.id } : t.t === 'more' ? { more: 1 } : { w: t.w, d: data(t.w, 'fr') || {} }));
    const out = [], me = { pr: 1, g: g0 || 'm', pl: false };
    let cand = null, subj = null, fin = false, lastInf = false, tense = 'pres', agr = null, q = false, end = '', ctx = null, neg = false;
    /* « ne … pas » : neU = « ne » qui attend son verbe, neP = « ne pas » dit avant le verbe, neV = verbe qui attend « pas » */
    let neU = null, neP = null, neV = null;
    const push = (x, o) => { const u = Object.assign({ x }, o || {}); out.push(u); return u; };
    const last = () => out[out.length - 1];
    /* « pas » juste après le verbe conjugué ou l'auxiliaire : je ne mange pas, je n'ai pas mangé, je ne vais pas manger,
       je ne me suis pas senti ; devant un infinitif : ne pas manger */
    const placePas = (v) => {
      if (v.inf) { v.ne.x += ' pas'; return; }
      const p = v.u.x.split(' '), at = /^(me|te|se|nous|vous)$/.test(p[0]) && p.length > 1 ? 1 : 0;
      p.splice(at + 1, 0, 'pas'); v.u.x = p.join(' ');
    };
    const setCX = (s) => { CX = { pr: (s && s.pr) || 1, g: (s && s.g) || g0 || 'm', pl: !!(s && s.pl) }; };
    const sgOf = (d) => ({ pr: d.pr, g: d.g || (d.pr === 1 ? g0 || 'm' : 'm'), pl: d.pr >= 4 });
    const conjV = (v, t) => vpFR(v, t === 'past' ? 'past' : t === 'fut' && v.head !== 'aller' ? 'fut' : '');
    try {
      T.forEach((t, i) => {
        const nx = nextW(T, i);
        /* « ne » + verbe sans « pas » derrière : la négation se termine avant le mot suivant */
        if (neV && !(t.w && t.w.id === 'sm_pas')) { placePas(neV); neV = null; neg = true; }
        if (neP && !(t.w && (t.w.k === 'verb' || t.d.r === 'clit'))) neP = null;
        if (t.more) { push('encore'); return; }
        if (t.st) {
          const id = t.st, past = tense === 'past';
          if (id === 'where') { push('où est'); q = true; fin = true; ctx = 'where'; return; }
          if (id === 'youcan') { push('tu peux'); q = true; fin = true; subj = { pr: 2, g: 'm' }; ctx = 'obj'; return; }
          if (id === 'itis') { push(past ? "c'était" : "c'est"); fin = true; agr = { g: 'm', pl: false }; ctx = 'itis'; subj = { pr: 3, g: 'm' }; return; }
          const s = cand && !fin ? cand : me, pr = s.pr;
          if (s === me) push('je');
          setCX(s); subj = s; fin = true; lastInf = false; neg = id === 'notwant' || id === 'dislike'; ctx = LIT_CTX[id];
          if (id === 'did' && nx && nx.k === 'verb') { fin = false; cand = s; tense = 'past'; return; }
          const inf = LIT_ST[id];
          let h;
          if (id === 'go' && past) h = conjFR('être', pr) + ' ' + ppAgreeN({ f: { pp: 'allé' }, pp: 'allé' });
          else if (id === 'did' || (id === 'see' && past)) h = conjFR('avoir', pr) + (id === 'did' ? ' fait' : ' vu');
          else h = conjFR(inf, pr, past && id !== 'go' ? 'imp' : '');
          if (neg) h = neFR(h) + ' pas';
          if (id === 'need') h += ' besoin de';
          const u = push(h, { v: 1 });
          if (id === 'am') { agr = { g: s.g, pl: s.pl }; u.alt = conjFR('avoir', pr, past ? 'imp' : ''); }
          if (id === 'can') q = true;
          return;
        }
        const w = t.w, d = t.d, k = w.k;
        if (k === 'pron') { const s = sgOf(d); push(d.w); cand = s; subj = s; fin = false; agr = null; ctx = null; neg = false; return; }
        if (k === 'verb') {
          const L = last(), afterPrep = !!(L && L.prep), finite = !fin && cand && !afterPrep;
          setCX(finite ? cand : subj || cand || me);
          const v = verbFR(w);
          if (v.r && L && L.clit) out.pop();
          if (finite) {
            subj = cand; fin = true; lastInf = false;
            const u = push(conjV(v, tense), { v: 1 });
            if (neP) { neP.pas.x = ''; neV = { u }; neP = null; }
            else if (neU) { neV = { u }; neU = null; }
            if (d.inf === 'être' && w.cat === 'small') u.alt = conjV(verbFR(AVOIR), tense);
            agr = d.cop === 1 ? { g: cand.g, pl: cand.pl } : d.cop === 2 && L && L.clit ? (L.x === 'me' ? { g: g0 || 'm', pl: false } : { g: 'm', pl: false }) : null;
          } else {
            lastInf = true;
            const u = push((neg || ctx === 'neg') && ctx !== 'gen' ? negDe(infFR(v)) : infFR(v), { v: 1 });
            if (neU) { neV = { u, inf: true, ne: neU }; neU = null; }
            neP = null;
            agr = d.cop === 2 && L && L.clit ? (L.x === 'me' ? { g: g0 || 'm', pl: false } : { g: 'm', pl: false }) : d.cop === 1 ? (subj ? { g: subj.g, pl: subj.pl } : null) : agr;
          }
          ctx = d.gen ? 'gen' : d.cop === 1 ? 'am' : w.cat === 'small' ? 'obj' : { verb: w };
          return;
        }
        if (isNounish(w)) {
          const name = d.a === 'name' || d.a === 'chez' || d.a === 'ville' || d.adv || !d.w;
          let di = out.length - 1;
          while (di >= 0 && out[di].bef) di--;
          const dt = di >= 0 && out[di].det && !name ? out[di].det : null;
          const pl = !!(d.pl || (dt && dt.pl)), g = d.g || 'm';
          let x = d.a === 'chez' ? 'chez ' + d.w : pl && !d.pl ? plurW(d) : d.w || '';
          if (!dt && some && !name) {
            const f = Object.assign({}, d), L = last(), P0 = L && L.prep;
            if (ctx === 'de' || P0 === 'de') x = f.a === 'part' ? (f.pl ? plurW(f) : f.w) : FR.direct(f);
            else if (P0) x = ['avec', 'pour'].includes(P0) && k !== 'place' ? FR.direct(f) : FR.def(f);
            else if (ctx === 'gen') x = FR.generic(f);
            else if (ctx === 'go' || ctx === 'am') x = k === 'place' ? FR.loc(f) : FR.direct(f);
            else if (neg) x = FR.neg(f);
            else if (ctx === 'where') x = FR.def(f);
            else if (ctx && ctx.verb) { setCX(subj || me); x = compFR({ w }, ctx.verb, neg); }
            else x = k === 'place' ? FR.def(f) : FR.direct(f);
          }
          push(x, { n: { g, pl } });
          if (dt) out[di].x = detFR(dt, g, pl, out[di + 1].x);
          if (!fin && !cand) cand = { pr: pl ? 6 : 3, g, pl, thing: k !== 'person' };
          return;
        }
        if (k === 'feel') {
          const L = last();
          if (some && d.av && (!d.m || d.after) && L && L.alt && !(subj && subj.thing)) { L.x = L.alt; L.alt = null; push(d.av); return; }
          if (!d.m) { push(d.av || d.se || ''); return; }
          let a = null;
          if (d.before && nx && isNounish(nx)) {
            const nd = data(nx, 'fr') || {};
            let di = out.length - 1;
            while (di >= 0 && out[di].bef) di--;
            a = { g: nd.g || 'm', pl: !!(nd.pl || (di >= 0 && out[di].det && out[di].det.pl)) };
          } else {
            let j = out.length - 1;
            while (j >= 0 && out[j].adj) j--;
            if (j >= 0 && out[j].n && j < out.length) a = out[j].n;
          }
          /* Couleur seule (sans nom, sans « être ») : c'est un nom, « le bleu » ; au niveau 4, l'appli met « le » */
          const col = isColor(w) && !a && !agr;
          a = a || agr || (col ? { g: 'm', pl: false } : subj ? { g: subj.g, pl: subj.pl } : { g: me.g, pl: false });
          const x = adjFR(d, a.g, a.pl);
          push(col && some && !(L && (L.det || L.prep)) && ['obj', 'gen', 'where'].includes(ctx) ? 'le ' + x : x, { adj: 1, bef: !!(d.before && nx && isNounish(nx)) });
          return;
        }
        if (k === 'social' || k === 'q') {
          let p = (k === 'q' ? d.w || d.p : d.p || d.w) || '';
          const m = p.match(/\s*([!?.])$/);
          if (m) { p = p.slice(0, m.index); if (m[1] === '?') q = true; else if (m[1] === '!') end = '!'; }
          if (k === 'q') q = true;
          push(out.length && !/^.[A-Z]/.test(p) ? p.charAt(0).toLowerCase() + p.slice(1) : p);
          return;
        }
        if (k === 'time') { push(d.w + (!out.length && i < T.length - 1 ? ',' : '')); tense = d.tense === 'now' ? 'pres' : d.tense || 'pres'; return; }
        if (k === 'conj') {
          push(d.w);
          if (w.id === 'et') { if (!lastInf && subj) { fin = false; cand = subj; } }
          else { fin = false; cand = null; subj = null; agr = null; }
          ctx = null; neg = false;
          return;
        }
        if (k === 'small') {
          if (d.r === 'det') { push(d.w, { det: d }); return; }
          if (d.r === 'prep') { push(d.w, { prep: d.w }); return; }
          if (d.r === 'clit') { push(d.w, { clit: 1 }); return; }
          if (d.r === 'neg' && d.w === 'ne') {
            /* « ne » n'a de sens que devant un verbe (ou me, te, pas) : sinon il n'est pas dit (jamais « n'eau ») */
            const n1 = T[i + 1];
            if (n1 && !(n1.w && (n1.w.k === 'verb' || n1.d.r === 'clit' || n1.w.id === 'sm_pas'))) return;
            neU = push('ne'); return;
          }
          if (d.r === 'neg') {
            if (neV) { placePas(neV); neV = null; neg = true; return; }
            const u = push(d.w); neg = true;
            if (neU) { neP = { pas: u }; neU = null; }
            return;
          }
          push(d.w);
          return;
        }
        push(d.w || d.p || '');
      });
    } finally { CX = { pr: 1, g: 'm', pl: false }; }
    /* je, me, te, se ne s'élident que devant un verbe (j'aime, m'aide) : jamais « j'eau » */
    out.forEach((u, j) => {
      if (!/^(je|me|te|se)$/.test(u.x)) return;
      const n = out.slice(j + 1).find((x) => x.x);
      if (n && !n.v && !/^(y|en|ne)\b/.test(n.x)) u.x += '\u2060';
    });
    const s = tidyFR(out.map((u) => u.x).filter(Boolean).join(' ')).replace(/\u2060/g, '').replace(/,$/, '');
    if (!s) return '';
    return cap(s) + (q ? ' ?' : end ? ' ' + end : '.');
  }

  function litEN(tokens, lang, some) {
    const T = tokens.map((t) => (t.t === 'st' ? { st: t.id } : t.t === 'more' ? { more: 1 } : { w: t.w, d: data(t.w, lang) || {}, f: data(t.w, 'fr') || {} }));
    const out = [], me = { pr: 1 };
    let cand = null, subj = null, fin = false, lastInf = false, tense = 'pres', q = false, end = '', ctx = null, toNext = false;
    const push = (x, o) => { const u = Object.assign({ x }, o || {}); out.push(u); return u; };
    const last = () => out[out.length - 1];
    const POS3 = (s) => (s && s.pr === 3 ? (s.g === 'f' ? 'her' : s.g === 'm' ? 'his' : 'its') : POSS_EN[(s && s.pr) || 1]);
    const pos = (x, s) => (!s || s.pr === 1 ? x : x.replace(/\bmy\b/g, POS3(s)));
    const beF = (s, past) => (past ? BEP_EN : BE_EN)[(s.pr || 1) - 1];
    T.forEach((t, i) => {
      const nx = nextW(T, i);
      if (t.more) { push('more'); return; }
      if (t.st) {
        const id = t.st, past = tense === 'past';
        if (id === 'where') { push('where is'); q = true; fin = true; ctx = 'where'; return; }
        if (id === 'youcan') { push('can you'); q = true; fin = true; ctx = 'obj'; toNext = false; return; }
        if (id === 'itis') { push(past ? 'it was' : "it's"); fin = true; ctx = 'itis'; return; }
        const s = cand && !fin ? cand : me, he = s.pr === 3, I = s === me;
        if (I && id !== 'can') push('I');
        subj = s; fin = true; lastInf = false; ctx = LIT_CTX[id]; toNext = ['want', 'need', 'like', 'dislike', 'notwant'].includes(id);
        if (id === 'did' && nx && nx.k === 'verb') { fin = false; cand = s; tense = 'past'; return; }
        const dn = past ? "didn't" : he ? "doesn't" : "don't";
        const pres = (v) => (past ? { want: 'wanted', need: 'needed', like: 'liked', see: 'saw' }[v] : he ? s3(v) : v);
        let h;
        if (id === 'notwant' || id === 'dislike') h = dn + ' ' + (id === 'notwant' ? 'want' : 'like');
        else if (id === 'am') h = I && !past ? "'m" : beF(s, past);
        else if (id === 'can') { h = (past ? 'could' : 'can') + (I ? ' I' : ''); q = true; }
        else if (id === 'go') h = past ? 'went to' : (I ? "'m" : beF(s)) + ' going to';
        else if (id === 'did') h = 'did';
        else h = pres({ want: 'want', need: 'need', like: 'like', see: 'see' }[id]);
        if (/^'/.test(h)) { last().x += h.split(' ')[0]; h = h.split(' ').slice(1).join(' '); }
        if (h) push(h, { v: 1 });
        return;
      }
      const w = t.w, d = t.d, k = w.k;
      if (k === 'pron') { const s = { pr: d.pr, g: t.f.g }; push(d.sw || d.w); cand = s; subj = s; fin = false; ctx = null; toNext = false; return; }
      if (k === 'verb') {
        const L = last(), afterPrep = !!(L && L.prep && L.x !== 'to');
        if (!fin && cand && !afterPrep) {
          const s = cand, past = tense === 'past', he = s.pr === 3;
          subj = s; fin = true; lastInf = false;
          const v = d.v || '', head = v.split(' ')[0];
          const x = past ? (head === 'be' ? beF(s, true) + v.slice(2) : d.past || v) : tense === 'fut' ? 'will ' + v : head === 'be' ? beF(s) + v.slice(2) : d.modal ? v : he ? s3(v) : v;
          push(pos(x, s), { v: 1 });
          toNext = !!d.to;
        } else {
          lastInf = true;
          push((some && toNext && !(L && L.x === 'to') ? 'to ' : '') + pos(d.v || '', subj || cand), { v: 1 });
          toNext = !!d.to;
        }
        ctx = { verb: w };
        return;
      }
      if (isNounish(w)) {
        const L = last(), dt = L && L.det, name = d.t === 'name' || !d.w;
        let x = d.w || '';
        if (dt && !name) { if (dt.d === 'part' && d.t === 'count') x = d.plw || plEN(d.w); if (dt.d === 'dem' && d.t === 'pl') L.x = 'these'; }
        else if (some && !name) {
          const P0 = L && L.prep;
          if (P0) x = k === 'person' || k === 'place' ? EN.fixed(d, d.w) : EN.np(d, 'the');
          else if (ctx === 'go') x = k === 'place' ? EN.go(d).replace(/^to /, '') : EN.np(d, 'the');
          else if (ctx === 'am') x = k === 'place' ? EN.at(d) : EN.np(d, 'itis');
          else if (ctx === 'obj' || ctx === 'de') x = k === 'person' || k === 'place' ? EN.fixed(d, d.w) : EN.np(d, 'some');
          else if (ctx === 'neg') x = k === 'person' || k === 'place' ? EN.fixed(d, d.w) : EN.np(d, 'any');
          else if (ctx === 'gen') x = k === 'person' || k === 'place' ? EN.fixed(d, d.w) : EN.np(d, 'gen');
          else if (ctx === 'where') x = k === 'person' ? EN.fixed(d, d.w) : EN.np(d, 'the');
          else if (ctx && ctx.verb) {
            const vid = ctx.verb.id;
            x = k === 'place' ? (vid === 'aller' ? EN.go(d) : EN.at(d)) : k === 'person' ? EN.fixed(d, d.w) : vid === 'jouer' ? 'with ' + EN.np(d, 'the') : EN.np(d, 'itis');
          } else x = k === 'place' || k === 'person' ? EN.fixed(d, d.w) : EN.np(d, 'itis');
          x = pos(x, subj);
        }
        push(x, { n: 1 });
        if (!fin && !cand) cand = { pr: d.t === 'pl' ? 6 : 3, g: t.f.g };
        return;
      }
      if (k === 'feel') { push(d.w || ''); return; }
      if (k === 'social' || k === 'q') {
        let p = (k === 'q' ? d.w || d.p : d.p || d.w) || '';
        const m = p.match(/\s*([!?.])$/);
        if (m) { p = p.slice(0, m.index); if (m[1] === '?') q = true; else if (m[1] === '!') end = '!'; }
        if (k === 'q') q = true;
        push(out.length && !/^I\b/.test(p) && !/^.[A-Z]/.test(p) ? p.charAt(0).toLowerCase() + p.slice(1) : p);
        return;
      }
      if (k === 'time') { push(d.w + (!out.length && i < T.length - 1 ? ',' : '')); tense = d.tense === 'now' ? 'pres' : d.tense || 'pres'; return; }
      if (k === 'conj') {
        push(d.w);
        if (w.id === 'et') { if (!lastInf && subj) { fin = false; cand = subj; } }
        else { fin = false; cand = null; subj = null; }
        ctx = null;
        return;
      }
      if (k === 'small') {
        if (d.r === 'det') { push(d.w, { det: d }); return; }
        if (d.r === 'prep') { push(d.w, { prep: d.w }); return; }
        if (d.r === 'dont' && T[i + 1] && !(T[i + 1].w && T[i + 1].w.k === 'verb')) return;
        if (d.r === 'dont') { const s = !fin && cand ? cand : subj || me; push(tense === 'past' ? "didn't" : s.pr === 3 ? "doesn't" : "don't"); if (!fin && cand) { fin = true; subj = cand; } toNext = false; ctx = 'neg'; return; }
        if (d.r === 'neg') { push(d.w); ctx = 'neg'; return; }
        push(d.w);
        return;
      }
      push(d.w || d.p || '');
    });
    const s = tidyEN(out.map((u) => u.x).filter(Boolean).join(' '), some).replace(/,$/, '');
    if (!s) return '';
    return cap(s) + (q ? '?' : end || '.');
  }

  /* ---------- Commun ---------- */
  function labelOf(w, lang) {
    const d = data(w, lang);
    if (!d) return w.id;
    if (w.k === 'verb') return d.w || (lang === 'fr' ? d.inf : d.v);
    if (w.k === 'feel') return lang === 'fr' ? d.m || d.av : d.w;
    return d.lw || d.w || d.p;
  }
  function vocName(w, lang) {
    const d = data(w, lang);
    if (lang === 'fr') return cap(d.a === 'name' || !d.a ? d.w : FR.direct(d));
    return cap(EN.fixed(d, d.w));
  }
  const isAdj = (w) => w && w.k === 'feel' && w.fr && (w.fr.before || w.fr.after);

  function fits(st, w) {
    if (st === 'see') return w.k !== 'verb' && (w.k !== 'feel' || isColor(w));
    if (st === 'where' || st === 'youcan') return w.k !== 'feel' || isColor(w);
    return true;
  }
  function clauses(tokens, subj) {
    const out = [];
    let cur = null, voc = [];
    const open = (o) => { cur = Object.assign({ voc, items: [], more: false }, o); voc = []; out.push(cur); };
    tokens.forEach((t, i) => {
      const next = tokens[i + 1];
      if (t.t === 'st') {
        if (cur && !cur.phrase && !cur.st && !cur.items.length && (cur.sub || cur.pend)) { cur.st = t.id; return; }
        return open({ st: t.id });
      }
      if (t.t === 'more') { if (!cur || cur.phrase) open({ st: null }); cur.more = true; return; }
      const w = t.w;
      /* « manger une pomme ET boire de l'eau » : simple liste dans la même phrase */
      if (w.id === 'et' && cur && !cur.phrase && cur.items.length && next && next.t === 'w' && ['verb', 'food', 'drink', 'thing', 'animal', 'place'].includes(next.w.k)) return;
      if (w.k === 'conj') return open({ st: null, conj: w, pend: true });
      if (w.k === 'time') {
        if (cur && !cur.phrase && !cur.timeW) { cur.timeW = w; cur.tense = data(w, 'fr').tense; return; }
        return open({ st: null, timeW: w, tense: data(w, 'fr').tense, pend: true });
      }
      if (w.k === 'pron') {
        if (cur && !cur.phrase && !cur.sub && !cur.st && !cur.items.length && cur.pend) { cur.sub = w; return; }
        return open({ st: null, sub: w });
      }
      /* « Je veux » + « Il pleut » → « Je veux de la pluie » */
      if (w.fr && w.fr.n && cur && !cur.phrase && ['want', 'notwant', 'like', 'dislike'].includes(cur.st) && !cur.items.length) { cur.items.push({ w: Object.assign({}, w, { k: 'thing', fr: w.fr.n, en: w.en.n }) }); return; }
      if ((w.k === 'social' || w.k === 'q') && cur && cur.pend && !cur.phrase && !cur.items.length && !cur.sub && !cur.st) { cur.phrase = w; cur.pend = false; return; }
      if (w.k === 'social' || w.k === 'q') return open({ phrase: w });
      if (w.k === 'person' && subj) {
        const nx = next && next.t === 'w' ? next.w : null, n2 = tokens[i + 2] && tokens[i + 2].t === 'w' ? tokens[i + 2].w : null;
        const verbish = (x) => !!x && (x.k === 'verb' || x.k === 'adv' || (x.k === 'feel' && !isAdj(x)) || (x.k === 'feel' && x.fr && x.fr.after && !(n2 && NOUNS.includes(n2.k))));
        if (verbish(nx) || (isAdj(nx) && nx.fr.before && verbish(n2))) {
          if (cur && cur.pend && !cur.sub && !cur.st && !cur.items.length) { cur.sub = w; return; }
          return open({ st: null, sub: w });
        }
      }
      if (isAdj(w) && cur && cur.sub && cur.sub.k === 'person' && !cur.items.length && !cur.subAdj && !cur.st && w.fr.before) { cur.subAdj = w; return; }
      if (w.k === 'person') {
        if (next && (next.t === 'st' || (next.t === 'w' && next.w.k === 'pron'))) { voc.push(w); return; }
        if (cur && cur.phrase && !cur.addr) { cur.addr = w; return; }
        if (!cur || cur.phrase) { voc.push(w); return; }
      }
      const last = cur && cur.items[cur.items.length - 1];
      if (isAdj(w) && last && NOUNS.includes(last.w.k) && !last.adj && cur.st !== 'am' && cur.st !== 'itis') { last.adj = w; return; }
      if (!cur || cur.phrase || !fits(cur.st, w)) open({ st: null, split: !!(cur && !cur.phrase && cur.st && !fits(cur.st, w)) });
      cur.items.push({ w });
    });
    if (voc.length) open({ st: null });
    return out;
  }

  function defaultStarter(item) {
    const k = item.w.k;
    if (k === 'feel') return 'am';
    if (['food', 'drink', 'thing', 'place', 'verb'].includes(k)) return 'want';
    return null;
  }

  const GEN_ST = [null, 'want', 'notwant', 'need', 'like', 'dislike', 'can', 'am', 'go', 'did', 'see'];
  /* Un verbe suivi de son complément (« manger » + « pomme ») */
  function verbObj(c) {
    let v = false;
    return c.items.some((i) => { if (i.w.k === 'verb') { v = true; return false; } return v && (isNoun(i.w) || i.w.k === 'place' || i.w.k === 'person'); });
  }
  const named = (c) => !!(c.sub && c.sub.k === 'person' && (c.sub.fr || {}).a === 'name');
  const lowerFirst = (s, lang) => (lang !== 'fr' && /^I\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  function compose(tokens, lang, opts) {
    opts = opts || {};
    const fr = lang === 'fr', parts = [];
    /* Aide réduite (ou phrase faite avec les « Petits mots ») : l'enfant compose, l'appli accorde et conjugue */
    if (opts.help === 'some' || opts.help === 'none' || tokens.some((t) => t.t === 'w' && t.w && t.w.cat === 'small')) {
      const some = opts.help !== 'none';
      return fr ? litFR(tokens, opts.g, some) : litEN(tokens, lang, some);
    }
    clauses(tokens, opts.subj).forEach((c) => {
      let s;
      if (c.phrase) {
        const p = data(c.phrase, lang).p;
        if (c.voc.length) s = join(c.voc.map((v) => vocName(v, lang)), fr ? 'et' : 'and') + ', ' + (fr ? p.charAt(0).toLowerCase() + p.slice(1) : p);
        else s = p + (c.addr ? ' ' + vocName(c.addr, lang) : '');
      } else {
        /* « Il » + « C'est » + « content » : « Il est content » */
        if (c.sub && c.st === 'itis' && c.items.length && c.items.every((i) => i.w.k === 'feel')) c.st = 'am';
        const narr = !!(c.sub || c.tense === 'past' || c.tense === 'fut');
        if (c.st === null && c.items.length && (opts.auto || (c.split && c.items[0].w.k === 'feel')) && !narr) c.st = defaultStarter(c.items[0]);
        /* « J'ai besoin » + « aider » : la personne demande de l'aide (« J'ai besoin d'aide »), pas « d'aider » */
        if (c.st === 'need' && c.items.length === 1 && c.items[0].w.id === 'aider') c.items = [];
        const gen = GEN_ST.includes(c.st) && (narr || verbObj(c) || c.items.some((i) => i.w.k === 'adv'));
        if (c.st && c.items.length && c.items.every((i) => i.w.k === 'adv')) { const a = c.items.map((i) => data(i.w, lang).w); c.items = []; const b = (fr ? clauseFR(c, opts.g) : clauseEN(c, lang)).trim(), q = /\?$/.test(b); s = b.replace(/\s*[.!?]$/, '') + ', ' + a.join(' ') + (q ? ' ?' : ' !'); if (!fr) s = s.replace(/ ([!?])$/, '$1'); }
        else if (c.st === null && !c.items.length && !c.more && !c.sub) s = '';
        else if (c.st === null && !c.items.length && !c.sub) s = fr ? 'encore' : 'more';
        else s = gen ? (fr ? genFR(c, opts.g) : genEN(c, lang, opts.g)) : fr ? clauseFR(c, opts.g) : clauseEN(c, lang);
        if (c.voc.length) {
          const names = join(c.voc.map((v) => vocName(v, lang)), fr ? 'et' : 'and');
          s = s ? names + ', ' + (fr || !/^I\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s) : names + ' !';
          if (!fr) s = s.replace(/ !$/, '!');
        }
      }
      s = s.trim();
      const m = s.match(/\s*([.!?…])$/), punct = m ? m[1] : '.';
      if (m) s = s.slice(0, m.index);
      if (c.timeW) {
        const tw = data(c.timeW, lang).w;
        if (!s) s = tw;
        else if (c.timeW.id === 'maintenant') s += ' ' + tw;
        else s = tw + ', ' + (c.voc.length || named(c) ? s : lowerFirst(s, lang));
      }
      if (s || c.conj) parts.push({ s, punct, conj: c.conj, voc: c.voc.length || (named(c) && !c.timeW) });
    });
    /* Mots pour relier : « Je joue » + « parce que » + « je suis content » → une seule phrase */
    const glue = (cw, body, first) => {
      const j = first ? cw.w : cw.j || cw.w;
      if (!body) return j;
      return fr && cw.el && vow(body) ? j.replace(/que$/, "qu'") + body : j + ' ' + body;
    };
    const res = [];
    parts.forEach((p) => {
      const prev = res[res.length - 1], body = p.voc ? p.s : lowerFirst(p.s, lang);
      if (p.conj && prev) {
        prev.s += ' ' + glue(data(p.conj, lang), body, prev.bare);
        prev.bare = !body;
        prev.punct = prev.punct === '?' || p.punct === '?' ? '?' : p.punct;
        prev.when = false;
      } else if (prev && prev.when && !p.conj) {
        prev.s += ', ' + body; prev.punct = p.punct; prev.when = false;
      } else if (p.conj) res.push({ s: glue(data(p.conj, lang), body, true), punct: p.punct, when: p.conj.id === 'quandc', bare: !body });
      else res.push(Object.assign({}, p));
    });
    return res.filter((p) => p.s).map((p) => cap(p.s) + (p.punct === '.' || p.punct === '…' ? p.punct : (fr ? ' ' : '') + p.punct)).join(' ');
  }

  /* Douleur. p : { z zone, lr 'g'|'d' (côté), l intensité (1-3, ou 0-10 si ten), k sensation, s depuis quand } */
  function pain(p, lang) {
    const fr = lang === 'fr', z = p.z && BODY[p.z], ten = !!p.ten;
    const lvl = ten ? 0 : p.l;
    let s;
    if (ten && p.l === 0) s = fr ? "Je n'ai pas mal." : "It doesn't hurt.";
    else if (z) {
      if (fr) {
        const f = z.fr, side = z.lr && p.lr ? ' ' + (p.lr === 'd' ? (f.g === 'f' ? 'droite' : 'droit') : 'gauche') : '';
        const w = f.w + side;
        const loc = f.pl ? 'aux ' + w : vow(w) ? "à l'" + w : (f.g === 'f' ? 'à la ' : 'au ') + w;
        s = "J'ai " + (lvl === 1 ? 'un peu ' : lvl === 3 ? 'très ' : '') + 'mal ' + loc + '.';
      } else {
        const e = z.en, side = z.lr && p.lr ? (p.lr === 'd' ? 'right ' : 'left ') : '';
        s = 'My ' + side + e.w + (e.pl ? ' hurt' : ' hurts') + (lvl === 1 ? ' a little' : lvl === 3 ? ' a lot' : '') + '.';
      }
    } else s = fr ? "J'ai mal." : 'It hurts.';
    if (ten && p.l > 0) s += fr ? ' Ma douleur est à ' + p.l + ' sur 10.' : ' My pain is ' + p.l + ' out of 10.';
    if (p.k) s += ' ' + PAIN_KIND.find((x) => x.id === p.k)[fr ? 'fr' : 'en'] + '.';
    if (p.s) s += ' ' + PAIN_SINCE.find((x) => x.id === p.s)[fr ? 'fr' : 'en'] + '.';
    return s;
  }

  /* Émotion seule, avec intensité (1 un peu, 3 très) */
  function feeling(w, lvl, lang, g) {
    const d = data(w, lang), x = lvl === 1 ? (lang === 'fr' ? 'un peu ' : 'a little ') : lvl === 3 ? (lang === 'fr' ? 'très ' : 'very ') : '';
    if (lang === 'fr') {
      if (d.se) return 'Je ' + d.se + (lvl === 1 ? ' un peu' : lvl === 3 ? ' beaucoup' : '') + '.';
      return d.av ? "J'ai " + x + d.av + '.' : 'Je suis ' + x + adjFR(d, g) + '.';
    }
    return "I'm " + x + d.w + '.';
  }

  /* Libellé d'un ressenti accordé au genre de la personne (« fatiguée ») */
  function agree(w, g) { const d = w.fr; if (d && d.se) return 'Je ' + d.se; if (d && d.av) return d.av; return d && d.m && !d.inv && g === 'f' ? adjFR(d, 'f') : d && (d.m || d.av); }

  /* Formes d'un mot qu'on peut entendre dans une phrase (« va » → aller, « mangé », « goes ») : sert à « Je parle, l'appli montre » */
  /* Futur : radical (« ir » pour aller, « mangera ») ; sert aussi au conditionnel (« voudrais ») */
  const FUT_IRR = { 'être': 'ser', 'avoir': 'aur', 'aller': 'ir', 'faire': 'fer', 'pouvoir': 'pourr', 'vouloir': 'voudr', 'venir': 'viendr', 'voir': 'verr',
    'savoir': 'saur', 'courir': 'courr', 'asseoir': 'assiér', 'envoyer': 'enverr', 'tenir': 'tiendr', 'devoir': 'devr', 'falloir': 'faudr', 'pleuvoir': 'pleuvr', 'mourir': 'mourr' };
  function futStem(inf) {
    if (FUT_IRR[inf]) return FUT_IRR[inf];
    if (/yer$/.test(inf)) return inf.slice(0, -3) + 'ier';
    if (/er$/.test(inf)) return inf.slice(0, -2).replace(/e([^aeiouyéèê])$/, 'è$1') + 'er';
    if (/oir$/.test(inf)) return inf.slice(0, -3) + 'r';
    return /re$/.test(inf) ? inf.slice(0, -1) : inf;
  }
  function edEN(h) { return /e$/.test(h) ? h + 'd' : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + 'ied' : /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(h) ? h + h.slice(-1) + 'ed' : h + 'ed'; }
  function forms(w, lang) {
    const d = data(w, lang) || {}, out = [d.w, d.inf, d.v, d.p, d.m, d.av, d.past, d.pp];
    if (w.k === 'verb' && lang === 'fr' && d.inf) {
      const sp = d.inf.split(' '), h = sp[0], rest = sp.slice(1).join(' '), pp = ppOf(h), fs = futStem(h);
      /* présent, imparfait, futur, conditionnel, participe passé (« bus » n'est pas un pluriel de « bu ») */
      const all = presFR(h).concat([1, 2, 3, 4, 5, 6].map((n) => conjFR(h, n, 'imp')), ['ai', 'as', 'a', 'ons', 'ez', 'ont', 'ais', 'ait', 'ions', 'iez', 'aient'].map((e) => fs + e), [pp, pp + 'e'], pp.length > 2 ? [pp + 's', pp + 'es'] : []);
      all.forEach((f) => out.push(rest ? f + ' ' + rest : f));
    }
    if (w.k === 'verb' && lang !== 'fr' && d.v) {
      const sp = d.v.split(' '), h = sp[0], rest = sp.slice(1).join(' ');
      [h + (/(s|sh|ch|x|o)$/.test(h) ? 'es' : 's'), ing(h), edEN(h)].forEach((f) => out.push(f, rest ? f + ' ' + rest : ''));
    }
    if (lang === 'fr' && w.fr && w.fr.m) out.push(agree(w, 'f'));
    return out.filter(Boolean);
  }
  return { compose, pain, feeling, labelOf, data, vocName, clauses, agree, forms };
})();

if (typeof module !== 'undefined') module.exports = GRAMMAR;
