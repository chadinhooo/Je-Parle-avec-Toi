/* 4.32 (audit, lot 3) : date du téléphone, « Maintenant » selon l'heure, Questions rapide avec un gros historique,
   Oui / Non / Stop / Aide sur tous les onglets, rubrique des comptes cachée, journal des erreurs, deux onglets ouverts,
   Émotions à l'horizontale, ancien site qui n'efface plus la mémoire hors ligne.
   Les parties sont indépendantes et se lancent en même temps. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL_ = process.env.JPAT_URL || 'http://localhost:8765/ensemble/', KEY = 'ensemble-state-v1';
const errs = [];
const wait = (p, ms) => p.waitForTimeout(ms);
async function page(b, o = {}) {
  const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', serviceWorkers: 'block' }, o.ctx));
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  if (o.heure) await p.clock.install({ time: new Date(o.heure) });
  p.on('pageerror', (e) => { if (!/essai du journal/.test(e.message)) errs.push(e.message); }); p.on('console', (m) => { if (m.type() === 'error' && !/essai du journal/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto(URL_); await p.waitForFunction(() => document.querySelector('.onb') || (typeof S !== 'undefined' && S)); await p.waitForTimeout(150);
  return { ctx, p };
}
const onb = async (p, name = 'Léa', lvl = 3) => { await p.click('[data-do=next]'); await p.fill('input[name=name]', name); await p.click(`label:has(input[name=lvl][value="${lvl}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await wait(p, 250); };
/* la synthèse vocale du navigateur de test ne parle pas : on note ce qui serait dit */
const ecoute = (p) => p.evaluate(() => { window.DIT = []; const f = sayOut; sayOut = (x, ...r) => { DIT.push(x); return f(x, ...r); }; });
const secu = (p, k) => p.evaluate((k) => { U.unlockUntil = Date.now() + 1e7; if (U.layer !== 'parent') openParent(); U.psec = k; renderParent(); }, k);

const PARTIES = {
  /* ---------- 1. Date et « Maintenant » ---------- */
  async dates(b, ok) {
    /* 23 h 30 à Paris l'été = 21 h 30 à Londres ; 1 h du matin à Paris = la veille à Londres ; Montréal le soir = le lendemain à Londres */
    for (const [tz, h, veut] of [['Europe/Paris', '2026-07-10T23:30:00Z', '2026-07-11'], ['America/Montreal', '2026-07-11T01:30:00Z', '2026-07-10'], ['Pacific/Auckland', '2026-07-10T20:00:00Z', '2026-07-11'], ['Europe/Paris', '2026-12-31T23:30:00Z', '2027-01-01']]) {
      const { ctx, p } = await page(b, { heure: h, ctx: { timezoneId: tz } });
      const r = await p.evaluate(() => today());
      ok(r === veut, `${tz}, ${h} : la date est celle du téléphone`, r); await ctx.close();
    }
    /* Montréal, 19 h 50 puis 20 h 10 (minuit à Londres) : les coches de la journée restent */
    const { ctx, p } = await page(b, { heure: '2026-07-10T23:50:00Z', ctx: { timezoneId: 'America/Montreal' } });
    await onb(p);
    await p.evaluate(() => { const l = dayItems(weekday()); P().dayDone = { d: today(), ids: l.slice(0, 2).map((x) => x.id) }; U.tab = 'day'; render(); });
    const a = await p.evaluate(() => P().dayDone.ids.length); await p.clock.setFixedTime(new Date('2026-07-11T00:10:00Z')); await p.evaluate(() => render());
    ok(a === 2 && await p.evaluate(() => P().dayDone.ids.length) === 2, 'Journée : les coches ne s’effacent plus en pleine soirée (20 h à Montréal = minuit à Londres)');
    await p.clock.setFixedTime(new Date('2026-07-11T12:00:00Z')); await p.evaluate(() => render());
    ok(await p.evaluate(() => P().dayDone.ids.length) === 0, 'Journée : remise à zéro le lendemain');
    /* « Maintenant » suit l'heure même si rien n'a été coché */
    const etat = () => p.evaluate(() => { render(); const s = dayState(), l = s.items; return { cur: s.cur < 0 ? null : l[s.cur].t, nxt: s.nxt && s.nxt.t, t: l.map((x) => x.t), miss: document.querySelectorAll('.tl-it.miss').length, curs: document.querySelectorAll('.tl-it.cur').length }; });
    await p.evaluate(() => { P().dayDone = { d: today(), ids: [] }; });
    const H = async (h) => { await p.clock.setFixedTime(new Date(`2026-07-11T${h}:00-04:00`)); return etat(); };
    const tot = await H('05:00'), mat = await H('10:00'), soir = await H('18:15'), nuit = await H('23:50');
    ok(tot.cur === tot.t[0], 'tôt le matin : la première activité', [tot.cur, tot.t]);
    const att = (h) => { const m = (x) => +x.split(':')[0] * 60 + +x.split(':')[1]; const l = mat.t.filter(Boolean); return l.filter((x) => m(x) <= m(h) - 30).pop() || l[0]; };
    ok(mat.cur === att('10:00') && mat.miss > 0 && mat.curs === 1, '10 h, rien de coché : « Maintenant » = l’activité de cette heure-là', mat);
    ok(soir.cur === att('18:15') && soir.cur !== soir.t[0], '18 h 15, rien de coché : « Maintenant » n’est plus « Se réveiller »', [soir.cur, soir.nxt]);
    ok(nuit.cur === nuit.t.filter(Boolean).pop(), 'tard le soir : la dernière activité', nuit.cur);
    await H('18:15'); const av = await p.evaluate(() => dayState().cur); await p.evaluate(() => ACT.dayDone()); const ap = await p.evaluate((av) => ({ cur: dayState().cur, fait: P().dayDone.ids.length, ok: P().dayDone.ids[0] === dayItems(weekday())[av].id }), av);
    ok(ap.fait === 1 && ap.ok && ap.cur !== av, '« Fini ! » coche l’activité affichée, puis montre la suivante', ap);
    await p.evaluate(() => { const q = P(); q.dayDone.ids = dayItems(weekday()).map((x) => x.id); render(); });
    ok(await p.evaluate(() => dayState().cur) === -1, 'tout est coché : journée finie');
    /* activités sans heure : l'ordre de la liste, comme avant */
    const sans = await p.evaluate(() => { P().dayDone.ids = []; dayItems(weekday()).forEach((x) => { x.t = ''; }); const l = dayItems(weekday()); return l.every((x) => !x.t) ? dayState().cur : 'heures gardées'; });
    ok(sans === 0, 'activités sans heure : la première pas encore cochée', sans);
    await ctx.close();
  },

  /* ---------- 2. Vitesse avec un gros historique ---------- */
  async vitesse(b, ok) {
    const { ctx, p } = await page(b); await onb(p);
    const r = await p.evaluate(() => {
      const w = WORDS.filter((x) => ['food', 'drink', 'thing', 'verb', 'place'].includes(x.k)), rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(432), pid = P().id, t0 = Date.now() - 4000 * 6e4;
      S.log = Array.from({ length: 4000 }, (_, i) => ({ t: t0 + i * 6e4, p: rnd() < .9 ? pid : 'autre', k: rnd() < .8 ? 'say' : 'write', x: 'Je veux ' + label(w[Math.floor(rnd() * rnd() * w.length)]).toLowerCase() + (rnd() < .3 ? ' avec ' + label(w[Math.floor(rnd() * w.length)]).toLowerCase() : '') + '.' }));
      /* l'ancien calcul (4.31), pour vérifier que le résultat est le même */
      const vieux = () => { const n = {}; S.log.forEach((l) => { if (l.p === pid && l.k === 'say' && l.x) WORDS.forEach((x) => { if (['food', 'drink', 'thing', 'verb', 'place'].includes(x.k) && norm(l.x).includes(norm(label(x)))) n[x.id] = (n[x.id] || 0) + 1; }); }); const top = Object.keys(n).sort((a, c) => n[c] - n[a]).filter((i) => !P().hidden[i]).slice(0, 6); ['eau', 'gouter', 'jouer', 'tablette', 'calin', 'dehors'].forEach((d) => { if (top.length < 6 && !top.includes(d)) top.push(d); }); return { top, n }; };
      const T = (f) => { const a = performance.now(); const x = f(); return [Math.round(performance.now() - a), x]; };
      const [ta, old] = T(vieux), [tn, neuf] = T(frequentWants), [tc] = T(frequentWants), cpt = JSON.stringify(Object.entries(old.n).sort()) === JSON.stringify(Object.entries(wantCounts()).sort());
      const [t1] = T(() => predict('je veux ')), [t2] = T(() => predict('je veux p'));
      const avant = frequentWants().join(); for (let i = 0; i < 60; i++) logIt('say', { x: 'Je veux nager.' }); const apres = frequentWants();
      return { ta, tn, tc, t1, t2, memes: JSON.stringify(old.top) === JSON.stringify(neuf), cpt, bouge: apres.join() !== avant && apres.includes(WORDS.find((x) => label(x).toLowerCase() === 'nager').id), ctor: Object.values(predict('constructor ')).every(Array.isArray) && Object.values(predict('je veux constructor')).every(Array.isArray), top: neuf };
    });
    ok(r.memes && r.cpt, 'Questions : mêmes propositions qu’avant, avec 4 000 phrases', r.top);
    ok(r.tn * 4 < r.ta && r.tc <= 5, `Questions : plus rapide (avant ${r.ta} ms, maintenant ${r.tn} ms, puis ${r.tc} ms)`);
    ok(r.t2 <= 30, `Écrire : proposition de mot en ${r.t1} ms, puis ${r.t2} ms par lettre`);
    ok(r.bouge, 'les propositions suivent toujours les nouvelles phrases'); ok(r.ctor, 'Écrire : le mot « constructor » ne casse rien');
    await ctx.close();
  },

  /* ---------- 3. Oui / Non / Stop / Aide partout ---------- */
  async rapide(b, ok) {
    const { ctx, p } = await page(b); await onb(p); await ecoute(p);
    await p.evaluate(() => { P().tabs = ['talk', 'learn', 'body', 'feel', 'day', 'ask', 'write'].filter((x) => TABS_OK(x)); }).catch(() => {});
    const tabs = await p.evaluate(() => { const T = [...new Set([...P().tabs, 'learn', 'body', 'feel', 'day', 'ask', 'write'])]; P().tabs = T; render(); return T; });
    const quatre = await p.evaluate(() => P().core.slice(0, 4)); const pb = [], pos = {};
    for (const [w, h] of [[390, 844], [320, 568], [360, 640], [844, 390], [640, 360], [1024, 768], [768, 1024], [1440, 900]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const t of tabs) {
        const r = await p.evaluate((t) => { U.tab = t; U.cat = 'home'; U.L = null; render(); const q = document.getElementById('quick'), bs = [...q.querySelectorAll('.core')], B = (e) => e.getBoundingClientRect(), tb = B(document.getElementById('tabs')); return { vu: !q.hidden && B(q).height > 0, ids: bs.map((x) => x.dataset.id), pos: bs.map((x) => { const z = B(x); return [z.left, z.top].map(Math.round).join(); }).join(' '), petit: bs.filter((x) => B(x).height < 44 || B(x).width < 44).length, coupe: bs.filter((x) => { const l = x.querySelector('.lbl'); return l.scrollWidth > l.clientWidth + 1 || B(x).right > innerWidth + 1; }).map((x) => x.innerText), onglets: tb.bottom <= innerHeight + 1 && tb.right <= innerWidth + 1, bas: bs.every((x) => B(x).bottom <= innerHeight + 1), rail: document.querySelectorAll('.core-rail .core').length }; }, t);
        if (t === 'talk') { if (r.vu || r.rail < 8) pb.push([w, h, t, 'barre en double']); continue; }
        if (!r.vu || r.ids.join() !== quatre.join() || r.petit || r.coupe.length || !r.onglets || !r.bas) pb.push([w, h, t, r]);
        pos[w + 'x' + h] = pos[w + 'x' + h] || r.pos; if (pos[w + 'x' + h] !== r.pos) pb.push([w, h, t, 'place différente', r.pos, pos[w + 'x' + h]]);
      }
    }
    ok(!pb.length, `Oui, Non, Stop, Aide : visibles, entiers, 44 px au moins, toujours à la même place (${tabs.length - 1} onglets, 8 tailles d’écran)`, pb.slice(0, 3));
    await p.setViewportSize({ width: 390, height: 844 });
    /* un appui parle, sans changer d'écran ni toucher à la phrase en cours */
    await p.evaluate(() => { U.toks = [{ id: 'jeveux' }].filter(() => false); U.tab = 'day'; render(); DIT.length = 0; });
    await p.click('#quick [data-id=stop]'); let r = await p.evaluate(() => ({ d: DIT.slice(), t: U.tab, n: U.toks.length, dit: !!document.querySelector('#quick .said') }));
    ok(/^Stop/i.test(r.d[0]) && r.d.length === 1 && r.t === 'day' && r.n === 0 && r.dit, 'Journée : « Stop » est dit tout de suite, on reste sur l’écran', r);
    await p.evaluate(() => { U.tab = 'feel'; render(); DIT.length = 0; }); await p.click('#quick [data-id=aide]'); r = await p.evaluate(() => ({ d: DIT.slice(), t: U.tab, n: U.toks.length }));
    ok(/aide/i.test(r.d[0]) && r.t === 'feel' && r.n === 0, 'Émotions : « Aide » est dit, rien n’est ajouté à la phrase', r);
    await p.click('#quick [data-id=oui]'); await p.click('#quick [data-id=non]'); r = await p.evaluate(() => DIT.slice(-2)); ok(/^Oui/i.test(r[0]) && /^Non/i.test(r[1]), '« Oui » puis « Non »', r);
    /* une question qui attend Oui ou Non */
    r = await p.evaluate(() => { U.tab = 'ask'; U.ask = Object.assign(U.ask, { step: 'answer', set: 'yesno', q: 'Tu as faim ?' }); try { render(); } catch (e) { return String(e); } return askChoices(); });
    const oui = Array.isArray(r) && r.includes('core:oui');
    if (oui) { await p.evaluate(() => { DIT.length = 0; }); await p.click('#quick [data-id=oui]'); r = await p.evaluate(() => ({ step: U.ask.step, d: DIT.slice() })); }
    ok(oui && r.step !== 'answer' && r.d.length === 1, 'Questions : « Oui » en bas répond à la question', r);
    /* mode modification, réglage */
    await p.evaluate(() => { U.tab = 'feel'; U.edit = true; render(); }); ok(await p.evaluate(() => document.getElementById('quick').hidden), 'mode modification : la barre se cache'); await p.evaluate(() => { U.edit = false; render(); });
    await secu(p, 'people'); await p.evaluate(() => { U.editProfile = P().id; renderParent(); }); ok(await p.evaluate(() => { const i = document.querySelector('input[name=quick]'); return i && i.checked && /Oui, Non, Stop, Aide/.test(i.closest('label').innerText); }), 'fiche de la personne : réglage coché d’office, avec les 4 mots');
    await p.evaluate(() => { document.querySelector('input[name=quick]').click(); const f = document.querySelector('input[name=quick]').form; f.requestSubmit(); }); await wait(p, 250); await p.evaluate(() => { closeLayer(); U.tab = 'feel'; render(); });
    ok(await p.evaluate(() => P().quick === false && document.getElementById('quick').hidden), 'réglage décoché : la barre disparaît');
    /* anciennes données (sans le réglage) : la barre est là ; anglais ; mots essentiels changés */
    await p.evaluate(() => { delete P().quick; S.uiLang = undefined; writeState(); }); await p.reload(); await wait(p, 300); await p.evaluate(() => { U.tab = 'feel'; render(); });
    ok(await p.evaluate(() => P().quick === true && document.querySelectorAll('#quick .core').length === 4), 'données d’une version d’avant : la barre s’affiche');
    r = await p.evaluate(() => { P().lang = 'en-US'; const c = P().core; [c[0], c[4]] = [c[4], c[0]]; render(); return [...document.querySelectorAll('#quick .core')].map((x) => [x.dataset.id, x.innerText.trim()]); });
    ok(r[0][0] !== 'oui' && r[1][1] === 'No', 'elle suit les mots choisis par l’adulte, et la langue', r);
    /* n'importe quel mot essentiel choisi par l'adulte tient dans la barre */
    const cut = [];
    for (const lang of ['fr', 'en-US', 'en-GB']) for (const w of [390, 320, 1024]) {
      await p.setViewportSize({ width: w, height: 800 });
      cut.push(...await p.evaluate(([lang, w]) => {
        P().lang = lang; const o = [], ids = CORE.map((c) => c.id);
        for (let i = 0; i < ids.length; i += 4) { P().core = ids.slice(i, i + 4); render(); document.querySelectorAll('#quick .lbl').forEach((l) => { const fs = parseFloat(getComputedStyle(l).fontSize); if (l.scrollWidth > l.clientWidth + 1 || l.scrollHeight > l.clientHeight + 2 || fs < 11) o.push([lang, w, l.innerText, fs]); }); }
        return o;
      }, [lang, w]));
    }
    ok(!cut.length, 'tous les mots essentiels possibles tiennent entiers dans la barre, 11 px au moins (FR, EN)', cut);
    await p.setViewportSize({ width: 390, height: 844 });
    /* vide (mots essentiels retirés) : pas de barre vide */
    ok(await p.evaluate(() => { P().core = []; render(); return document.getElementById('quick').hidden; }), 'aucun mot essentiel : pas de barre vide');
    await ctx.close();
  },

  /* ---------- 4. Rubrique des comptes, journal des erreurs ---------- */
  async journal(b, ok) {
    const { ctx, p } = await page(b, { ctx: { permissions: ['clipboard-read', 'clipboard-write'] } }); await onb(p, 'Prénom-Secret');
    await secu(p, null); ok(await p.evaluate(() => !document.querySelector('[data-act=psec][data-k=account]') && !!document.querySelector('[data-act=psec][data-k=backup]')), 'comptes en ligne pas activés : la rubrique est cachée');
    await p.evaluate(() => { window.ENSEMBLE_CLOUD = { apiKey: 'x', authDomain: 'x', projectId: 'x', appId: 'x' }; renderParent(); }); ok(!!(await p.$('[data-act=psec][data-k=account]')), 'elle revient si les comptes sont activés'); await p.evaluate(() => { window.ENSEMBLE_CLOUD = null; });
    await secu(p, 'about'); ok(!(await p.$('.err-log')), 'aucune erreur : rien dans À propos');
    await p.evaluate(() => { logIt('say', { x: 'Phrase-Secrete' }); for (let i = 0; i < 3; i++) setTimeout(() => { throw new Error('essai du journal'); }, 0); Promise.reject(new Error('essai du journal 2')); setTimeout(() => { throw new Error('ResizeObserver loop limit exceeded'); }, 0); }).catch(() => {});
    await wait(p, 200); errs.splice(0, errs.length, ...errs.filter((x) => !/ResizeObserver/.test(x)));
    await p.evaluate(() => renderParent()); let l = await p.evaluate(() => errList());
    ok(l.length === 2 && l[0].n === 3 && l[1].w === 'promesse' && l[0].v === (await p.evaluate(() => APP_VERSION)), 'erreurs notées une seule fois chacune, avec leur nombre et la version', l);
    await p.click('.err-log summary'); const h = await p.evaluate(() => document.querySelector('.err-log summary').getBoundingClientRect().height); await p.click('[data-act=errShare]'); await wait(p, 200);
    const cp = await p.evaluate(() => navigator.clipboard.readText()); ok(/essai du journal \(×3\)/.test(cp) && h >= 44, 'À propos : le journal s’ouvre et se copie', cp.slice(0, 200));
    ok(!/Secret/.test(cp) && !/Secret/.test(await p.evaluate(() => localStorage.getItem('jpat-errors'))), 'ni prénom, ni phrase dans le journal');
    await p.evaluate(() => { for (let i = 0; i < 40; i++) logErr(new Error('n' + i)); }); ok(await p.evaluate(() => errList().length) === 20, 'au plus 20 erreurs gardées');
    await p.evaluate(() => { localStorage.setItem('jpat-errors', '{"x":'); renderParent(); localStorage.setItem('jpat-errors', '[null,3,{"m":4},{"m":"<img src=x onerror=PIEGE=1>","t":"x","v":null}]'); renderParent(); }); await wait(p, 150);
    ok(await p.evaluate(() => typeof PIEGE === 'undefined' && !document.querySelector('.err-log img')), 'journal abîmé ou piégé : affiché comme du texte, sans danger');
    await p.evaluate(() => { document.querySelector('.err-log').open = true; }); await p.click('[data-act=errDel]'); ok(await p.evaluate(() => !localStorage.getItem('jpat-errors') && !document.querySelector('.err-log')), 'journal effacé');
    await ctx.close();
  },

  /* ---------- 5. Deux onglets ouverts en même temps ---------- */
  async onglets(b, ok) {
    const { ctx, p: a } = await page(b); await onb(a); await wait(a, 300);
    const c = await ctx.newPage(); c.on('pageerror', (e) => errs.push(e.message)); await c.goto(URL_); await wait(c, 400);
    await a.evaluate(() => { P().favs.push('Phrase A'); save(); }); await wait(a, 400); await wait(c, 200);
    ok(await c.evaluate(() => P().favs.includes('Phrase A')), 'ce qui est ajouté dans un onglet arrive dans l’autre');
    await c.evaluate(() => { P().favs.push('Phrase C'); save(); }); await wait(c, 400);
    const d = await a.evaluate((k) => ({ disque: JSON.parse(localStorage.getItem(k)).profiles[0].favs, ici: P().favs }), KEY);
    ok(['Phrase A', 'Phrase C'].every((x) => d.disque.includes(x) && d.ici.includes(x)), 'les deux ajouts sont gardés (avant : le 2e onglet effaçait le 1er)', d);
    /* chaque onglet garde sa phrase en cours, sa personne, et une fenêtre ouverte n'est pas fermée */
    await a.evaluate(() => { const q = JSON.parse(JSON.stringify(P())); q.id = 'p_tom'; q.name = 'Tom'; S.profiles.push(q); save(); }); await wait(a, 400);
    await c.evaluate(() => { S.cur = 'p_tom'; render(); document.querySelector('[data-act=search]').click(); }); await wait(c, 200);
    await a.evaluate(() => { P().favs.push('Phrase A2'); save(); }); await wait(a, 400); await wait(c, 200);
    const e = await c.evaluate(() => ({ cur: P().name, l: U.layer, favs: S.profiles[0].favs.length })); ok(e.cur === 'Tom' && e.l && e.favs === 3, 'l’autre onglet garde sa personne et sa fenêtre ouverte', e);
    /* pas d'aller-retour sans fin entre les deux */
    const n = await a.evaluate(async (k) => { let n = 0; window.addEventListener('storage', (x) => { if (x.key === k) n++; }); await new Promise((r) => setTimeout(r, 1200)); return n; }, KEY); ok(n === 0, 'les deux onglets ne se répondent pas sans fin', n);
    /* données illisibles écrites par l'autre : ignorées */
    await c.evaluate((k) => localStorage.setItem(k, '{abîmé'), KEY); await wait(a, 200); ok(await a.evaluate(() => P().favs.includes('Phrase A')), 'données illisibles dans l’autre onglet : ignorées');
    await ctx.close();
  },

  /* ---------- 6. Émotions et Besoins à l'horizontale, bouton de Questions ---------- */
  async horizontal(b, ok) {
    const { ctx, p } = await page(b); await onb(p); const pb = [];
    for (const [w, h] of [[844, 390], [640, 360], [932, 430], [667, 375], [568, 320]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const seg of ['emo', 'need']) for (const lang of ['fr', 'en-US']) {
        const r = await p.evaluate(([seg, lang]) => { P().lang = lang; U.tab = 'feel'; U.feelSeg = seg; render(); const B = (e) => e.getBoundingClientRect(), z = document.querySelector('.scr-feel'), it = [...z.querySelectorAll('.emo, .needs .cell, .seg button, .intens button, .said')].filter((e) => B(e).width), o = [];
          it.forEach((x, i) => it.slice(i + 1).forEach((y) => { if (x.contains(y) || y.contains(x)) return; const m = B(x), n = B(y); if (Math.min(m.right, n.right) - Math.max(m.left, n.left) > 1 && Math.min(m.bottom, n.bottom) - Math.max(m.top, n.top) > 1) o.push([x.innerText, y.innerText]); }));
          const im = [...z.querySelectorAll('.emo .pic, .needs .cell .pic')].filter((e) => B(e).width).map((e) => Math.min(B(e).width, B(e).height));
          return { o: o.slice(0, 2), im: Math.round(Math.min(...im)), n: im.length, larg: z.scrollWidth - z.clientWidth, coupe: [...z.querySelectorAll('.emo .lbl, .needs .lbl')].filter((l) => l.scrollWidth > l.clientWidth + 1).map((l) => l.innerText) }; }, [seg, lang]);
        if (r.o.length || (r.n && r.im < 40) || r.larg > 1 || r.coupe.length) pb.push([w, h, seg, lang, r]);
      }
    }
    ok(!pb.length, 'Émotions et Besoins à l’horizontale : rien ne se chevauche, images de 40 px au moins, aucun mot coupé (5 tailles, FR et EN)', pb.slice(0, 3));
    await p.setViewportSize({ width: 390, height: 844 });
    const r = await p.evaluate(() => { P().lang = 'fr'; U.tab = 'ask'; U.ask.step = 'home'; render(); return [...document.querySelectorAll('.btn.grow')].filter((x) => x.querySelector('svg')).map((x) => { const a = x.querySelector('svg').getBoundingClientRect(), c = x.querySelector('span').getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) < 6; }); });
    ok(r.length > 0 && r.every(Boolean), 'Questions : image et texte du bouton sur la même ligne', r);
    await ctx.close();
  },

  /* ---------- 8. Fenêtres ouvertes et fermées très vite : l'appli ne se quitte jamais toute seule ---------- */
  async fenetres(b, ok) {
    const r = await Promise.all([1, 4, 16].map(async (rate) => {
      const { ctx, p } = await page(b); await onb(p); const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate });
      const x = await p.evaluate(async (g) => {
        let s = g; const r = () => (s = (s * 48271) % 2147483647) / 2147483647, w = (ms) => new Promise((x) => setTimeout(x, ms)), H = () => (history.state && history.state.layer) || null;
        for (let i = 0; i < 150; i++) { if (U.layer) closeLayer(); else openSheet(listenSheet); await w(Math.floor(r() * 7)); }
        closeLayer(); await w(2000); const ferme = H(); openSheet(listenSheet); await w(200); const ouvert = H(); history.back(); await w(300);
        return { ferme, ouvert, apres: U.layer, ici: !document.getElementById('app').hidden };
      }, 40 + rate).catch((e) => String(e.message).slice(0, 100));
      await ctx.close(); return x;
    }));
    ok(r.every((x) => x.ferme === null && x.ouvert === 'sheet' && x.apres === null && x.ici), '150 fenêtres ouvertes et fermées très vite (processeur normal, 4 et 16 fois plus lent) : on reste dans l’appli, Retour ferme bien la fenêtre', r);
  },

  /* ---------- 7. Ancien site (adresse courte) : n'efface plus la mémoire hors ligne de la nouvelle appli ---------- */
  async ancien(b, ok) {
    const RAC = URL_.replace(/ensemble\/$/, ''), ctx = await b.newContext({ serviceWorkers: 'allow', locale: 'fr-FR' }), p = await ctx.newPage(); await p.goto(URL_);
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await caches.keys()).some((k) => k.startsWith('ensemble-')), null, { timeout: 15000 }); await wait(p, 800);
    await p.evaluate(async () => { await caches.open('jpat-v5'); });
    await p.evaluate(async (r) => { const g = await navigator.serviceWorker.register(r + 'service-worker.js', { scope: r }); const w = g.installing || g.waiting || g.active; if (w.state !== 'activated') await new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated') ok(); })); }, RAC); await wait(p, 500);
    const k = await p.evaluate(() => caches.keys()); ok(k.some((x) => x.startsWith('ensemble-')) && !k.includes('jpat-v5') && k.includes('jpat-v6'), 'ancien site ouvert : la mémoire hors ligne de l’appli reste, seule son ancienne version part', k);
    await ctx.setOffline(true); await p.goto(URL_); ok(await p.evaluate(() => !!document.querySelector('.onb')), 'puis hors ligne : l’appli s’ouvre toujours'); await ctx.close();
  }
};

(async () => {
  const b = await chromium.launch(), lignes = {}; let mal = 0;
  await Promise.all(Object.entries(PARTIES).map(async ([nom, f]) => {
    const L = lignes[nom] = [], ok = (c, m, x) => { L.push((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) mal++; };
    try { await f(b, ok); } catch (e) { ok(false, 'partie « ' + nom + ' » interrompue', String(e.stack || e).slice(0, 500)); }
  }));
  Object.values(lignes).forEach((l) => l.forEach((x) => console.log(x)));
  console.log((errs.length ? 'ÉCHEC ' : 'OK   ') + 'aucune erreur console → ' + JSON.stringify(errs.slice(0, 5))); if (errs.length) mal++;
  await b.close(); process.exit(mal ? 1 : 0);
})();
