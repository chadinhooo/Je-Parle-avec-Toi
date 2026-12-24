/* 4.33.4 (essai sur tablette, 24/12) : on pouvait sélectionner et copier le texte comme sur un site.
   Rien ne se sélectionne, l'appui long n'ouvre pas de menu ; les champs où l'on écrit marchent toujours. */
const { chromium } = require('playwright');
const URL_ = process.env.JPAT_URL || 'http://localhost:8765/ensemble/';
const errs = [];
let ko = 0;
const ok = (c, nom, d) => { if (!c) ko++; console.log((c ? 'OK    ' : 'ÉCHEC ') + nom + (c || d === undefined ? '' : ' : ' + JSON.stringify(d))); };

/* Textes affichés qui restent sélectionnables, hors champs */
const reste = (p) => p.evaluate(() => {
  const l = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const e = w.currentNode.parentElement;
    if (!w.currentNode.data.trim() || e.closest('script, style, input, textarea, select, svg') || !e.getClientRects().length) continue;
    if (getComputedStyle(e).userSelect !== 'none') l.push(w.currentNode.data.trim().slice(0, 40));
  }
  return l;
});
const toutSelectionner = (p) => p.evaluate(() => { document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges(); document.execCommand('selectAll'); const s = getSelection().toString().trim(); getSelection().removeAllRanges(); return s.slice(0, 80); });
const menuBloque = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); return !e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); }, sel);

(async () => {
  const b = await chromium.launch();
  for (const [nom, w, h, scheme] of [['téléphone', 390, 844, 'light'], ['tablette', 1024, 768, 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'fr-FR', hasTouch: true, colorScheme: scheme, serviceWorkers: 'block' });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    await p.goto(URL_); await p.waitForSelector('.onb'); await p.waitForTimeout(150);
    ok(!(await reste(p)).length, nom + ' : accueil, rien à sélectionner', await reste(p));
    await p.click('[data-do=next]');
    await p.fill('input[name=name]', 'Léa');
    const champ = await p.evaluate(() => { const i = document.querySelector('input[name=name]'); i.focus(); i.select(); return [getComputedStyle(i).userSelect, i.value.slice(i.selectionStart, i.selectionEnd)]; });
    ok(champ[0] === 'text' && champ[1] === 'Léa', nom + ' : dans un champ, on peut toujours écrire et sélectionner', champ);
    ok(!(await menuBloque(p, 'input[name=name]')), nom + ' : dans un champ, le menu « Coller » reste permis');
    await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(250);
    const onglets = await p.evaluate(() => [...document.querySelectorAll('[data-tab]')].map((x) => x.dataset.tab).filter((x, i, l) => l.indexOf(x) === i));
    for (const o of onglets) {
      await p.evaluate((o) => { U.tab = o; render(); }, o); await p.waitForTimeout(80);
      const r = await reste(p), s = await toutSelectionner(p);
      ok(!r.length && !s, `${nom} : onglet ${o}, rien à sélectionner ni à copier`, [r.slice(0, 5), s]);
    }
    ok(onglets.length > 0, nom + ' : les onglets ont bien été parcourus', onglets);
    ok(await menuBloque(p, '#app'), nom + ' : l’appui long n’ouvre pas de menu');
    await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); }); await p.waitForTimeout(150);
    ok(!(await reste(p)).length, nom + ' : espace parents, rien à sélectionner', (await reste(p)).slice(0, 5));
    await ctx.close();
  }
  await b.close();
  console.log('ERREURS: ' + (errs.length ? errs.join(' | ') : 'aucune'));
  process.exit(ko || errs.length ? 1 : 0);
})();
