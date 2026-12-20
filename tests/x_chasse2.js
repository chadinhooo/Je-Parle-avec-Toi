const { chromium } = require('playwright');
const URL = process.env.URL_APPLI || 'http://localhost:8781/ensemble/';
(async () => {
  const b = await chromium.launch(); let bad = 0; const PB = (...a) => { bad++; console.log('PB', ...a.map((x) => JSON.stringify(x).slice(0, 300))); };
  for (const [loc, vp] of [['fr-FR', { width: 390, height: 844 }], ['en-US', { width: 1024, height: 768 }]]) {
    const ctx = await b.newContext({ viewport: vp, locale: loc });
    await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => { window.__spoken = (window.__spoken || []).concat(u.text); setTimeout(() => u.onend && u.onend(), 10); }; });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(250);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Ines'); await p.click('label:has(input[name=lvl][value="5"])');
    await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
    // recherche logique
    const miss = await p.evaluate(() => { const o = []; P().help = 'full'; for (const w of WORDS.filter((x) => x.since)) { const r = findWords(label(w)); if (!r.some((x) => x.id === w.id)) o.push([w.id, label(w), r.length]); } return o; });
    if (miss.length) PB(loc, 'recherche ne trouve pas', miss);
    // recherche UI sur 3 mots + clic resultat
    for (const id of ['croissant', 'pharmacie', 'girafe']) {
      await p.evaluate(() => { U.cat = 'home'; closeLayer && 0; refreshAny(); });
      await p.click('[data-act=search]'); await p.waitForTimeout(200);
      const lab = await p.evaluate((id) => label(word(id)), id);
      await p.fill('#findIn', lab); await p.waitForTimeout(250);
      const n = await p.$$eval('.find-row', (e) => e.length);
      if (!n) PB(loc, 'aucun resultat UI', lab);
      else { await p.click(`.find-row[data-id="${id}"]`).catch(() => p.click('.find-row')); await p.waitForTimeout(900);
        const cell = await p.evaluate((id) => !!document.querySelector(`#main .cell[data-id="${id}"]`), id); if (!cell) PB(loc, 'findPick n’amene pas a la case', id); }
    }
    // dire une phrase
    await p.evaluate(() => { U.cat = 'home'; U.toks = []; U.done = false; refreshAny(); });
    await p.evaluate(() => { tapStarter('want'); tapWord('croissant'); refreshTalk(); });
    const sayBtn = await p.$('button.say');
    if (sayBtn) { await sayBtn.click(); await p.waitForTimeout(300); const sp = await p.evaluate(() => window.__spoken); console.log(loc, 'dit', JSON.stringify(sp)); if (!sp || !sp.length) PB(loc, 'Dire ne parle pas'); } else PB(loc, 'bouton Dire introuvable');
    // masquer / renommer via donnees
    const hid = await p.evaluate(() => { P().hidden['croissant'] = true; writeState(); refreshAny(); U.cat = effCat(word('croissant')); refreshAny(); return findWords(label(word('croissant'))).some((x) => x.id === 'croissant') || !!document.querySelector('#main .cell[data-id=croissant]'); });
    if (hid) PB(loc, 'mot masque encore visible');
    await p.evaluate(() => { delete P().hidden['croissant']; writeState(); });
    if (errs.length) PB(loc, 'erreurs console', errs);
    await ctx.close();
  }
  await b.close(); console.log(bad ? 'TOTAL PB ' + bad : 'RIEN');
})();
