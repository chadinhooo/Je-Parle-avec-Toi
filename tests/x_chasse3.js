const { chromium } = require('playwright');
const URL = process.env.URL_APPLI || 'http://localhost:8781/ensemble/';
let bad = 0; const PB = (...a) => { bad++; console.log('PB', ...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x).slice(0, 350))); };
(async () => {
  const b = await chromium.launch();
  // 0. couverture I18N
  { const ctx = await b.newContext(); const p = await ctx.newPage(); await p.goto(URL); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const o = {}; try { const I = typeof I18N !== 'undefined' ? I18N : null; if (!I) return 'noI18N'; const ks = Object.keys(I); o.langs = ks; const f = I.fr || I[ks[0]], e = I.en || I[ks[1]]; o.missEn = Object.keys(f).filter((k) => !(k in e)).slice(0, 20); o.missFr = Object.keys(e).filter((k) => !(k in f)).slice(0, 20); } catch (x) { o.err = x.message; } return o; });
    console.log('I18N', JSON.stringify(r)); if (r.missEn && (r.missEn.length || r.missFr.length)) PB('cles I18N manquantes', r); await ctx.close(); }
  for (const [vp, cs, loc, tag] of [[{ width: 390, height: 844 }, 'light', 'fr-FR', 'tel-fr'], [{ width: 1024, height: 768 }, 'dark', 'en-US', 'tab-en'], [{ width: 844, height: 390 }, 'light', 'fr-FR', 'tel-paysage']]) {
   for (const lvl of [1, 2, 3, 4, 5]) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: loc });
    await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(250);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Ines'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`);
    await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
    for (const help of lvl >= 4 ? ['full', 'some', 'word'] : ['full']) {
      await p.evaluate((h) => { P().help = h; writeState(); }, help);
      const cats = await p.evaluate(() => CATS.map((f) => f.id).concat(['start']));
      for (const c of cats) {
        const np = await p.evaluate((c) => { U.cat = c; U.page[c] = 0; refreshAny(); return Math.max(1, Math.ceil(catIds(c).length / (gridSide() * gridSide()))); }, c);
        for (let pg = 0; pg < np; pg++) {
          await p.evaluate(([c, pg]) => { U.cat = c; U.page[c] = pg; refreshAny(); }, [c, pg]);
          const r = await p.evaluate(() => {
            const o = []; const vw = innerWidth, vh = innerHeight;
            document.querySelectorAll('#main .cell, #main .core-btn, #main button').forEach((e) => { const rc = e.getBoundingClientRect(); if (!rc.width) return; if (rc.width < 44 || rc.height < 44) o.push(['petit', e.dataset.id || e.className, Math.round(rc.width), Math.round(rc.height)]); if ((rc.right > vw + 1 || rc.left < -1) && !e.classList.contains('skip-link')) o.push(['horsX', e.dataset.id || e.className]); });
            if (document.documentElement.scrollWidth > vw + 1) o.push(['scrollX', document.documentElement.scrollWidth]);
            const txt = document.body.innerText; const m = txt.match(/\b[a-z]{2,}_[a-z0-9_]{2,}\b/g); if (m) o.push(['cle?', [...new Set(m)].slice(0, 5)]);
            return o; });
          if (r.length) PB(tag, 'niv' + lvl, help, c, 'p' + pg, r.slice(0, 5));
        }
      }
    }
    // onglets
    for (const tb of await p.evaluate(() => [...document.querySelectorAll('[data-act=tab]')].map((e) => e.dataset.tab))) {
      await p.evaluate((t) => { document.querySelector(`[data-act=tab][data-tab="${t}"]`).click(); }, tb); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const o = []; const t = document.body.innerText; const m = t.match(/\b[a-z]{2,}_[a-z0-9_]{2,}\b/g); if (m) o.push(['cle?', [...new Set(m)]]); if (document.documentElement.scrollWidth > innerWidth + 1) o.push('scrollX'); return o; });
      if (r.length) PB(tag, 'niv' + lvl, 'onglet', tb, r);
    }
    if (errs.length) PB(tag, 'niv' + lvl, 'console', errs);
    await ctx.close();
   }
  }
  await b.close(); console.log(bad ? 'TOTAL PB ' + bad : 'RIEN');
})();
