/* ---------- Grammaire ----------
   compose(tokens, lang, opts) → phrase écrite.
   tokens : { t:'st', id } (début de phrase), { t:'w', w } (mot), { t:'more' } (encore).
   lang : 'fr' | 'en-US' | 'en-GB'. opts : { g:'f'|'m' (genre de l'enfant), auto (phrase complète en un appui) }.
   Une phrase est découpée en propositions : chaque début de phrase en ouvre une. */

const GRAMMAR = (() => {
  const NOUNS = ['food', 'drink', 'thing', 'body'];
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const join = (a, and) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + and + ' ' + a[a.length - 1]);
  const data = (w, lang) => {
    const base = lang === 'fr' ? w.fr : w.en;
    if (!base) return null;
    return lang === 'en-GB' && base.gb ? Object.assign({}, base, base.gb) : base;
  };

  /* ---------- Français ---------- */
  const vow = (s) => /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(s || '');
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
    poss(f) { return (f.pl ? 'mes ' : f.g === 'f' && !vow(f.w) ? 'ma ' : 'mon ') + f.w; },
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
      if (f.a === 'ind' && !f.pl) return 'les ' + plur(f.w);
      if (f.a === 'part' || f.a === 'ind') return FR.def(f);
      return FR.direct(f);
    },
    loc(f) {
      if (f.loc) return f.loc;
      if (f.adv) return f.w;
      if (f.a === 'poss') return a2(FR.poss(f));
      if (f.pl) return 'aux ' + f.w;
      if (vow(f.w)) return "à l'" + f.w;
      return (f.g === 'f' ? 'à la ' : 'au ') + f.w;
    },
    vp(f) {
      const t = f.inf;
      return f.refl ? (vow(t) ? "m'" + t : 'me ' + t) : t;
    }
  };

  function objFR(item, mode, g) {
    const w = item.w, k = w.k;
    let f = data(w, 'fr');
    if (k === 'verb') {
      const v = FR.vp(f);
      return mode === 'de' ? de(v) : v;
    }
    if (k === 'feel') {
      if (f.av) return mode === 'de' ? de('avoir ' + f.av) : 'avoir ' + f.av;
      const adj = adjFR(f, g);
      return mode === 'itis' ? f.m : mode === 'de' ? "d'être " + adj : 'être ' + adj;
    }
    f = FR.withAdj(f, item.adj && data(item.adj, 'fr'));
    if (k === 'place') {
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

  const ppAgree = (f, g) => (g === 'f' && !f.inv ? f.pf || (/[éi]$/.test(f.pp) ? f.pp + 'e' : f.pp) : f.pp);
  function pastFR(i, g) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return f.refl ? 'je me suis ' + ppAgree(f, g) : f.etre ? 'je suis ' + ppAgree(f, g) : "j'ai " + f.pp;
    if (k === 'place') return 'je suis ' + (g === 'f' ? 'allée ' : 'allé ') + FR.loc(f);
    if (k === 'person') return "j'ai vu " + FR.direct(f);
    if (k === 'feel') return f.se ? 'je me suis ' + adjFR(f, g) : f.av ? "j'avais " + f.av : "j'étais " + adjFR(f, g);
    const n = FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
    return k === 'drink' ? "j'ai bu " + n : k === 'food' ? "j'ai mangé " + n : "j'ai pris " + n;
  }
  function goFR(i, g) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return FR.vp(f);
    if (k === 'place') return FR.loc(f);
    if (k === 'person') return 'voir ' + FR.direct(f);
    if (k === 'feel') return f.av ? 'avoir ' + f.av : f.se ? "m'ennuyer" : 'être ' + adjFR(f, g);
    const n = FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
    return (k === 'drink' ? 'boire ' : k === 'food' ? 'manger ' : 'prendre ') + n;
  }
  function youFR(i) {
    const w = i.w, k = w.k, f = data(w, 'fr');
    if (k === 'verb') return f.you || (f.refl ? "m'aider à " + FR.vp(f) : f.inf);
    if (k === 'place') return "m'emmener " + FR.loc(f);
    if (k === 'person') return 'appeler ' + FR.direct(f);
    if (k === 'feel') return "m'aider";
    return 'me donner ' + FR.direct(FR.withAdj(f, i.adj && data(i.adj, 'fr')));
  }

  function clauseFR(c, g) {
    const it = c.items, more = c.more ? ' encore' : '', o = (m) => it.map((i) => objFR(i, m, g));
    switch (c.st) {
      case 'did': return it.length ? it.map((i) => pastFR(i, g)).join(' et ') : "j'ai fait ça";
      case 'go': return it.length ? 'je vais ' + join(it.map((i) => goFR(i, g)), 'et') : "j'y vais";
      case 'youcan': return (it.length ? 'tu peux ' + join(it.map(youFR), 'et') : "tu peux m'aider") + ' ?';
      case 'see': return it.length ? 'je vois ' + join(o('where'), 'et') : 'je vois';
      case 'want': return it.length ? 'je veux' + more + ' ' + join(o('direct'), 'et') : 'je veux' + more;
      case 'notwant': return it.length ? 'je ne veux pas ' + join(o('neg'), 'ni') : 'je ne veux pas';
      case 'need': return it.length ? "j'ai" + more + ' besoin ' + join(o('de'), 'et') : "j'ai besoin d'aide";
      case 'like': return it.length ? "j'aime" + more + ' ' + join(o('gen'), 'et') : "j'aime ça";
      case 'dislike': return it.length ? "je n'aime pas " + join(o('gen'), 'ni') : "je n'aime pas ça";
      case 'can': return (it.length ? 'je peux' + more + ' ' + join(o('can'), 'et') : 'je peux') + ' ?';
      case 'itis': {
        if (!it.length) return "c'est ça";
        if (it.every((i) => i.w.k === 'verb')) return "c'est l'heure " + de(join(it.map((i) => FR.vp(data(i.w, 'fr'))), 'et'));
        const pl = it.length > 1 || (data(it[0].w, 'fr').pl && it[0].w.k !== 'feel');
        return (pl ? 'ce sont ' : "c'est ") + join(o('itis'), 'et');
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
          else if (i.w.k === 'verb') doing.push(FR.vp(f));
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
        case 'gen': return e.t === 'count' ? (adj ? adj + ' ' : '') + plEN(e.w) : e.t === 'mass' || e.t === 'pl' ? w : EN.fixed(e, w);
        case 'the': return e.t === 'mass' || e.t === 'pl' || e.t === 'count' ? 'the ' + w : EN.fixed(e, w);
        case 'itis': return e.t === 'count' ? an(w) : e.t === 'mass' || e.t === 'pl' ? w : EN.fixed(e, w);
      }
      return w;
    },
    fixed(e, w) { return e.t === 'the' ? 'the ' + w : e.t === 'my' ? 'my ' + w : w; },
    go(e) { return e.go || (e.t === 'none' ? 'to ' + e.w : 'to ' + EN.fixed(e, e.w)); },
    at(e) { return e.at || (e.t === 'none' ? 'at ' + e.w : 'at ' + EN.fixed(e, e.w)); }
  };

  function objEN(item, mode, lang, more) {
    const w = item.w, k = w.k, e = data(w, lang);
    if (k === 'verb') {
      const v = e.v + (more ? ' again' : '');
      return mode === 'can' ? v : 'to ' + v;
    }
    if (k === 'feel') return mode === 'itis' || mode === 'am' ? e.w : mode === 'can' ? 'be ' + e.w : 'to be ' + e.w;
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
    if (k === 'feel') return 'to be ' + e.w;
    return (k === 'drink' ? 'to drink ' : k === 'food' ? 'to eat ' : 'to get ') + npEN(i, lang, 'some');
  }
  function youEN(i, lang) {
    const w = i.w, k = w.k, e = data(w, lang);
    if (k === 'verb') return e.you || (w.fr && w.fr.refl ? 'help me ' + e.v.replace(/\bmy\b/, 'my') : e.v);
    if (k === 'place') return 'take me ' + EN.go(e);
    if (k === 'person') return 'call ' + EN.fixed(e, e.w);
    if (k === 'feel') return 'help me';
    return 'give me ' + npEN(i, lang, 'some');
  }

  function clauseEN(c, lang) {
    const it = c.items, m = c.more, o = (mode) => it.map((i) => objEN(i, mode, lang, m));
    if (c.st === 'did') return it.length ? it.map((i) => pastEN(i, lang)).join(' and ') : 'I did it';
    if (c.st === 'go') return it.length ? "I'm going " + join(it.map((i) => goEN(i, lang)), 'and') : "I'm going";
    if (c.st === 'see') return it.length ? 'I see ' + join(it.map((i) => (i.w.k === 'person' || i.w.k === 'place' ? EN.fixed(data(i.w, lang), data(i.w, lang).w) : npEN(i, lang, 'itis'))), 'and') : 'I see';
    if (c.st === 'youcan') return it.length ? 'Can you ' + join(it.map((i) => youEN(i, lang)), 'and') + '?' : 'Can you help me?';
    const isPl = () => it.length > 1 || (data(it[0].w, lang).pl || data(it[0].w, lang).t === 'pl');
    switch (c.st) {
      case 'want': return it.length ? 'I want ' + join(o('some'), 'and') : m ? 'I want more' : 'I want';
      case 'notwant': return it.length ? "I don't want " + join(o('any'), 'or') : "I don't want";
      case 'need': return it.length ? 'I need ' + join(o('some'), 'and') : 'I need help';
      case 'like': return it.length ? 'I like ' + join(o('gen'), 'and') : 'I like it';
      case 'dislike': return it.length ? "I don't like " + join(o('gen'), 'or') : "I don't like it";
      case 'can': return it.length ? 'Can I ' + join(o('can'), 'and') + '?' : 'Can I?';
      case 'itis':
        if (it.length && it.every((i) => i.w.k === 'verb')) return "It's time to " + join(it.map((i) => data(i.w, lang).v), 'and');
        return it.length ? (isPl() && it[0].w.k !== 'feel' ? "They're " : "It's ") + join(o('itis'), 'and') : "It's this";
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

  /* ---------- Commun ---------- */
  function labelOf(w, lang) {
    const d = data(w, lang);
    if (!d) return w.id;
    if (w.k === 'verb') return d.w || (lang === 'fr' ? d.inf : d.v);
    if (w.k === 'feel') return lang === 'fr' ? d.m || d.av : d.w;
    return d.w || d.p;
  }
  function vocName(w, lang) {
    const d = data(w, lang);
    if (lang === 'fr') return cap(d.a === 'name' || !d.a ? d.w : FR.direct(d));
    return cap(EN.fixed(d, d.w));
  }
  const isAdj = (w) => w && w.k === 'feel' && w.fr && (w.fr.before || w.fr.after);

  function fits(st, w) {
    if (st === 'see') return w.k !== 'verb' && w.k !== 'feel';
    if (st === 'where' || st === 'youcan') return w.k !== 'feel';
    return true;
  }
  function clauses(tokens) {
    const out = [];
    let cur = null, voc = [];
    const open = (o) => { cur = Object.assign({ voc, items: [], more: false }, o); voc = []; out.push(cur); };
    tokens.forEach((t, i) => {
      const next = tokens[i + 1];
      if (t.t === 'st') return open({ st: t.id });
      if (t.t === 'more') { if (!cur || cur.phrase) open({ st: null }); cur.more = true; return; }
      const w = t.w;
      if (w.k === 'social' || w.k === 'q') return open({ phrase: w });
      if (w.k === 'person') {
        if (next && next.t === 'st') { voc.push(w); return; }
        if (cur && cur.phrase && !cur.addr) { cur.addr = w; return; }
        if (!cur || cur.phrase) { voc.push(w); return; }
      }
      const last = cur && cur.items[cur.items.length - 1];
      if (isAdj(w) && last && NOUNS.includes(last.w.k) && !last.adj && cur.st !== 'am' && cur.st !== 'itis') { last.adj = w; return; }
      if (!cur || cur.phrase || !fits(cur.st, w)) open({ st: null });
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

  function compose(tokens, lang, opts) {
    opts = opts || {};
    const fr = lang === 'fr';
    return clauses(tokens).map((c) => {
      let s;
      if (c.phrase) {
        const p = data(c.phrase, lang).p;
        if (c.voc.length) s = join(c.voc.map((v) => vocName(v, lang)), fr ? 'et' : 'and') + ', ' + (fr ? p.charAt(0).toLowerCase() + p.slice(1) : p);
        else s = p + (c.addr ? ' ' + vocName(c.addr, lang) : '');
      } else {
        if (c.st === null && c.items.length && opts.auto) c.st = defaultStarter(c.items[0]);
        if (c.st === null && !c.items.length && !c.more) s = '';
        else if (c.st === null && !c.items.length) s = fr ? 'encore' : 'more';
        else s = fr ? clauseFR(c, opts.g) : clauseEN(c, lang);
        if (c.voc.length) {
          const names = join(c.voc.map((v) => vocName(v, lang)), fr ? 'et' : 'and');
          s = s ? names + ', ' + (fr || !/^I\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s) : names + ' !';
          if (!fr) s = s.replace(/ !$/, '!');
        }
      }
      s = cap(s.trim());
      if (s && !/[.!?…]$/.test(s)) s += '.';
      return s;
    }).filter(Boolean).join(' ');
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

  return { compose, pain, feeling, labelOf, data, vocName, clauses, agree };
})();

if (typeof module !== 'undefined') module.exports = GRAMMAR;
