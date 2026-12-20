/* 4.27 : mots du quotidien (103 mots, chacun avec son pictogramme).
   - chaque nouveau mot a son propre dessin (jamais l'étoile par défaut), visible dans son dossier ;
   - un mot nouveau vient toujours APRÈS les mots déjà là : aucun mot connu de l'enfant ne change de place,
     y compris les mots ajoutés par l'adulte avant la mise à jour (ordre figé une fois, champ wv) ;
   - phrases faites en touchant les cases ; « Ajouter un mot » reconnaît les nouveaux mots ;
   - téléphone 390×844 et tablette 1024×768, clair et sombre, sans erreur. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
require('fs').mkdirSync(OUT, { recursive: true });
async function start(b, vp, cs = 'light', locale = 'fr-FR', lvl = 3) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Inès'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`);
  await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs, ctx };
}
const show = (p, id) => p.evaluate((id) => { const w = word(id), c = effCat(w), ids = catIds(c), n = gridSide() * gridSide(); U.cat = c; U.page[c] = Math.max(0, Math.floor(ids.indexOf(id) / n)); refreshAny(); }, id).then(() => p.waitForTimeout(120));
const sent = (p) => p.evaluate(() => document.getElementById('sent').textContent.trim());
const STAR = (p) => p.evaluate(() => PICTO('etoile'));

(async () => {
  const b = await chromium.launch();
  /* 1. Les mots et leurs dessins */
  { const { p, errs, ctx } = await start(b, { width: 390, height: 844 }, 'light', 'fr-FR', 5);
    const r = await p.evaluate(() => {
      const nw = WORDS.filter((w) => w.since);
      const star = PICTO('etoile');
      const noPic = nw.filter((w) => !PICTO.has(w.ic) || PICTO(w.ic) === star).map((w) => w.id);
      const noTxt = nw.filter((w) => !(w.fr && (w.fr.w || w.fr.inf || w.fr.p)) || !(w.en && (w.en.w || w.en.v || w.en.p))).map((w) => w.id);
      const dupId = nw.filter((w) => WORDS.filter((x) => x.id === w.id).length > 1).map((w) => w.id);
      const ics = {}; nw.forEach((w) => { ics[w.ic] = (ics[w.ic] || 0) + 1; });
      return { n: nw.length, noPic, noTxt, dupId, shared: Object.keys(ics).filter((k) => ics[k] > 1) };
    });
    ok(r.n >= 100, 'au moins 100 mots du quotidien ajoutés', r.n);
    ok(!r.noPic.length, 'chaque nouveau mot a son propre dessin (jamais l’étoile)', r.noPic);
    ok(!r.noTxt.length, 'chaque nouveau mot a son texte en français et en anglais', r.noTxt);
    ok(!r.dupId.length, 'aucun identifiant en double', r.dupId);
    ok(!r.shared.length, 'deux nouveaux mots n’ont jamais le même dessin', r.shared);
    /* Ordre : dans chaque dossier, tous les anciens mots d'abord, puis les nouveaux */
    const ord = await p.evaluate(() => {
      const bad = [];
      new Set(WORDS.filter((w) => w.since).map((w) => w.cat)).forEach((c) => {
        const ids = catIds(c, true), firstNew = ids.findIndex((id) => (word(id) || {}).since);
        if (ids.slice(firstNew).some((id) => !(word(id) || {}).since && !String(id).startsWith('u_'))) bad.push(c);
      });
      return bad;
    });
    ok(!ord.length, 'dans chaque dossier, les nouveaux mots viennent après tous les anciens', ord);
    /* Les cases s'affichent avec leur dessin */
    const star = await STAR(p);
    for (const id of ['tomate', 'fourchette', 'pharmacie', 'elephant', 'infirmiere', 'croissant', 'couverture']) {
      await show(p, id);
      const c = await p.evaluate(([id, star]) => { const el = document.querySelector(`#main .grid .cell[data-id="${id}"]`); return el ? { svg: !!el.querySelector('svg'), star: el.innerHTML.includes(star), txt: el.textContent.trim() } : null; }, [id, star]);
      ok(c && c.svg && !c.star && c.txt, `case « ${id} » affichée avec son dessin et son nom`, c);
    }
    /* Phrases en touchant les cases */
    const phr = await p.evaluate(() => {
      const outs = []; P().help = 'full';
      for (const [st, id] of [['want', 'glace'], ['notwant', 'viande'], ['go', 'pharmacie'], ['where', 'cle'], ['notwant', 'balancoire'], ['need', 'pansement']]) {
        U.toks = []; U.done = false; tapStarter(st); tapWord(id); outs.push(sentence());
      }
      U.toks = []; tapWord('neige'); outs.push(sentence());
      U.toks = []; U.done = false; refreshTalk();
      return outs;
    });
    ok(JSON.stringify(phr) === JSON.stringify(['Je veux une glace.', 'Je ne veux pas de viande.', 'Je vais à la pharmacie.', 'Où sont les clés ?', 'Je ne veux pas faire de balançoire.', "J'ai besoin d'un pansement.", 'Il neige.']), 'phrases justes avec les nouveaux mots', phr);
    /* Niveau 1 : rien ne change pour les plus petits */
    const l1 = await p.evaluate(() => WORDS.filter((w) => w.since && w.lvl === 1).length);
    ok(l1 === 0, 'niveau 1 (premiers mots) : aucun mot ajouté, la grille des plus petits ne change pas', l1);
    /* Ajouter un mot : un nouveau mot est reconnu, un dessin sans mot est proposé */
    await p.evaluate(() => { U.cat = 'food'; ACT.addWord(); }); await p.waitForTimeout(350);
    const form = await p.$('form[data-form=word]');
    if (form) {
      await p.fill('form[data-form=word] input[name=w]', 'fourchette'); await p.waitForTimeout(300);
      const h1 = await p.evaluate(() => (document.querySelector('#wGuess') || {}).textContent || '');
      ok(/existe déjà/.test(h1), '« fourchette » tapé : « existe déjà » (pas de doublon)', h1);
      await p.fill('form[data-form=word] input[name=w]', 'arbre'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => document.querySelector('form[data-form=word] input[name=ic]').value) === 'arbre', '« arbre » tapé : le dessin de l’arbre est choisi tout seul');
    } else ok(false, 'fiche « Ajouter un mot » ouverte');
    await p.evaluate(() => closeLayer()); await p.waitForTimeout(200);
    ok(!errs.length, 'aucune erreur dans la console', errs);
    await ctx.close();
  }

  /* 2. Données d'avant la mise à jour : les mots de l'adulte ne bougent pas */
  { const { p, errs, ctx } = await start(b, { width: 390, height: 844 }, 'light', 'fr-FR', 3);
    const before = await p.evaluate(() => {
      const pr = P();
      pr.custom.push({ id: 'u_patisserie', custom: 1, cat: 'food', k: 'food', ic: 'gateau', fr: { w: 'pâtisserie', g: 'f', a: 'ind' } });
      pr.custom.push({ id: 'u_lapinou', custom: 1, cat: 'animals', k: 'animal', ic: 'lapin', fr: { w: 'Lapinou', a: 'name' } });
      delete pr.wv; pr.order = {};
      writeState();
      /* ordre vu avant 4.27 : sans les nouveaux mots */
      const old = (c) => catIds(c, true).filter((id) => !(word(id) || {}).since);
      return { food: old('food'), animals: old('animals'), things: old('things') };
    });
    await p.reload(); await p.waitForTimeout(500);
    const after = await p.evaluate(() => ({ wv: P().wv, food: catIds('food', true), animals: catIds('animals', true), things: catIds('things', true), saved: JSON.parse(localStorage.getItem(STORE)).profiles[0].wv }));
    const prefix = (a, b) => b.every((id, i) => a[i] === id);
    ok(after.wv === 428, 'mise à jour appliquée une seule fois (wv = 428)', after.wv);
    ok(prefix(after.food, before.food), 'Nourriture : les anciens mots ET « pâtisserie » de l’adulte gardent leur place', { avant: before.food.slice(-3), apres: after.food.slice(before.food.length - 3, before.food.length + 2) });
    ok(after.food.indexOf('u_patisserie') < after.food.indexOf('tomate'), '« pâtisserie » (adulte) reste avant les nouveaux mots');
    ok(prefix(after.animals, before.animals) && after.animals.indexOf('u_lapinou') < after.animals.indexOf('poule'), 'Animaux : « Lapinou » garde sa place, les nouveaux animaux viennent après');
    ok(prefix(after.things, before.things), 'Objets (sans mot de l’adulte) : les anciens mots gardent leur place');
    /* Un mot ajouté par l'adulte APRÈS la mise à jour va à la fin, comme avant */
    const late = await p.evaluate(() => { P().custom.push({ id: 'u_brioche', custom: 1, cat: 'food', k: 'food', ic: 'pain', fr: { w: 'brioche', g: 'f', a: 'part' } }); const ids = catIds('food', true); return ids[ids.length - 1]; });
    ok(late === 'u_brioche', 'mot ajouté ensuite par l’adulte : à la fin du dossier', late);
    await p.reload(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => P().wv === 428 && catIds('food', true).indexOf('u_patisserie') < catIds('food', true).indexOf('tomate')), 'rechargement : rien ne bouge (la mise à jour ne se refait pas)');
    /* Profil déjà en 4.27 (wv = 427) avec un mot de l'adulte dans Objets : les mots de 4.28 viennent après lui */
    await p.evaluate(() => { const pr = P(); pr.wv = 427; pr.order = {}; pr.custom.push({ id: 'u_gobelet', custom: 1, cat: 'things', k: 'thing', ic: 'verre', fr: { w: 'gobelet', g: 'm', a: 'poss' } }); writeState(); });
    await p.reload(); await p.waitForTimeout(400);
    const t28 = await p.evaluate(() => { const ids = catIds('things', true); return { wv: P().wv, u: ids.indexOf('u_gobelet'), n: ids.indexOf('valise'), old: ids.indexOf('verre') }; });
    ok(t28.wv === 428 && t28.u > t28.old && t28.u < t28.n, 'profil de 4.27 : « gobelet » (adulte) reste avant les mots de 4.28 (valise…)', t28);
    ok(!errs.length, 'aucune erreur dans la console', errs);
    await ctx.close();
  }

  /* 3. Captures téléphone et tablette, clair et sombre ; anglais */
  for (const [vp, cs, loc, tag] of [[{ width: 390, height: 844 }, 'light', 'fr-FR', '390-clair'], [{ width: 390, height: 844 }, 'dark', 'fr-FR', '390-sombre'], [{ width: 1024, height: 768 }, 'light', 'fr-FR', '1024-clair'], [{ width: 1024, height: 768 }, 'dark', 'en-US', '1024-sombre-en']]) {
    const { p, errs, ctx } = await start(b, vp, cs, loc, 5);
    for (const id of ['tomate', 'verre', 'girafe']) { await show(p, id); await p.screenshot({ path: OUT + `t428-${id}-${tag}.png` }); }
    if (loc === 'en-US') {
      const s = await p.evaluate(() => { P().help = 'full'; U.toks = []; tapStarter('want'); tapWord('foot'); const a = sentence(); U.toks = []; tapStarter('like'); tapWord('souris'); return [a, sentence()]; });
      ok(s[0] === 'I want to play soccer.' && s[1] === 'I like mice.', 'anglais : phrases justes', s);
    }
    const over = await p.evaluate(() => [...document.querySelectorAll('#main .grid .cell')].filter((c) => c.scrollWidth > c.clientWidth + 2).map((c) => c.dataset.id));
    ok(!over.length, `${tag} : aucun nom de case ne déborde`, over);
    ok(!errs.length, `${tag} : aucune erreur`, errs);
    await ctx.close();
  }
  await b.close();
})();
