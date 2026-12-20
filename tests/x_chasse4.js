const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.URL_APPLI || 'http://localhost:8781/ensemble/';
let bad = 0; const PB = (...a) => { bad++; console.log('PB', ...a.map((x) => typeof x === 'string' ? x : JSON.stringify(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch();
  for (const [vp, cs, loc, tag] of [[{ width: 390, height: 844 }, 'light', 'fr-FR', 'tel-fr'], [{ width: 1024, height: 768 }, 'dark', 'en-US', 'tab-en']]) {
    const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: loc, acceptDownloads: true });
    await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(250);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Ines'); await p.click('label:has(input[name=lvl][value="5"])');
    await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
    await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); });
    await p.waitForTimeout(300);
    const secs = await p.evaluate(() => PSEC.map((x) => x[0]));
    for (const k of secs) {
      await p.evaluate((k) => { U.psec = k; renderParent(); }, k); await p.waitForTimeout(120);
      const r = await p.evaluate(() => { const o = []; const L = document.querySelector('#layer'); const t = L.innerText; const m = t.match(/\b[a-z]{2,}_[a-z0-9_]{2,}\b/g); if (m) o.push(['cle?', [...new Set(m)]]); if (/undefined|\[object|NaN/.test(t)) o.push('undefined/NaN'); L.querySelectorAll('button,a,input,select').forEach((e) => { const rc = e.getBoundingClientRect(); if (rc.width && (rc.right > innerWidth + 1 || rc.left < -1) && !e.classList.contains('skip-link')) o.push(['horsX', e.className, e.textContent.slice(0, 20)]); }); if (L.scrollWidth > L.clientWidth + 1) o.push('scrollX layer'); return o; });
      if (r.length) PB(tag, 'section', k, r);
    }
    // masquer un mot via UI (since) dans section words
    await p.evaluate(() => { U.psec = 'words'; U.pcat = 'food'; renderParent(); }); await p.waitForTimeout(150);
    const hb = await p.$('[data-act=whide][data-id=tomate]');
    if (!hb) PB(tag, 'bouton masquer tomate introuvable (food)'); else {
      await hb.click(); await p.waitForTimeout(150);
      const h = await p.evaluate(() => !!P().hidden.tomate); if (!h) PB(tag, 'masquer sans effet');
      await p.evaluate(() => { closeLayer(); U.cat = 'food'; U.page.food = 0; refreshAny(); });
      const seen = await p.evaluate(() => !!document.querySelector('#main .cell[data-id=tomate]')); // pas forcément page 0
      const ids = await p.evaluate(() => { const o = []; for (let i = 0; i < 12; i++) { U.page.food = i; refreshAny(); document.querySelectorAll('#main .cell').forEach((c) => o.push(c.dataset.id)); } return o; });
      if (ids.includes('tomate')) PB(tag, 'tomate masquee visible dans la grille enfant');
      await p.evaluate(() => { delete P().hidden.tomate; save(); });
    }
    // export / import
    await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'backup'; renderParent(); }); await p.waitForTimeout(200);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.evaluate(() => { ACT.bexport && 0; exportAll(); })]);
    if (!dl) PB(tag, 'export : pas de telechargement'); else {
      const path = '/tmp/claude-0/x/bk-' + tag + '.json'; await dl.saveAs(path); const j = JSON.parse(fs.readFileSync(path, 'utf8'));
      if (j.app !== 'ensemble' || !j.state || !j.state.profiles.length) PB(tag, 'export invalide');
      // modif puis import
      await p.evaluate(() => { P().name = 'Modifie'; P().hidden.pomme = 1; save(); });
      p.evaluate((t) => { window.__imp = importAll(new File([t], 's.json', { type: 'application/json' })); }, fs.readFileSync(path, 'utf8'));
      await p.waitForSelector('.dlg [data-r="1"]', { timeout: 3000 }).then((e) => p.click('.dlg [data-r="1"]')).catch(() => PB(tag, 'import: pas de confirmation')); await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ n: P().name, h: !!P().hidden.pomme, cnt: S.profiles.length }));
      if (r.n !== 'Ines' || r.h) PB(tag, 'import ne restaure pas', r);
    }
    // ajout d'une personne + suppression
    await p.evaluate(() => { U.layer !== 'parent' && openParent(); U.psec = 'kids'; renderParent(); });
    const n0 = await p.evaluate(() => S.profiles.length);
    await p.evaluate(() => { const q = newProfile({ name: 'Tom', lang: 'fr', lvl: 2 }); S.profiles.push(q); S.cur = q.id; save(); });
    await p.evaluate(() => { U.psec = 'kids'; renderParent(); });
    await p.evaluate(() => { const q = P(); window.__id = q.id; });
    const del = await p.evaluate(() => { const q = P(); return !!q; });
    await p.click(`[data-act=pedit][data-id="${await p.evaluate(() => P().id)}"]`).catch(() => PB(tag, 'bouton modifier introuvable')); await p.waitForTimeout(200);
    await p.click('[data-act=pdel]').catch(() => PB(tag, 'bouton supprimer introuvable'));
    await p.waitForSelector('.dlg [data-r="1"]', { timeout: 2000 }).then(() => p.click('.dlg [data-r="1"]')).catch(() => PB(tag, 'suppression : pas de confirmation')); await p.waitForTimeout(500);
    const n1 = await p.evaluate(() => ({ n: S.profiles.length, cur: S.cur, ok: !!P(), e: window.__e }));
    if (n1.n !== n0 || !n1.ok) PB(tag, 'suppression personne', [n0, n1]);
    // langue en direct
    await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; U.layer !== 'parent' && openParent(); U.psec = 'lang'; renderParent(); }); await p.waitForTimeout(150);
    for (const lg of ['en-GB', 'fr', 'en-US']) {
      await p.evaluate((lg) => { const el = document.querySelector(`input[name=plang][value="${lg}"]`); el.click(); }, lg).catch((e) => PB(tag, 'radio langue', lg)); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const L = document.querySelector('#layer').innerText; return { lang: P().lang, bad: (L.match(/\b[a-z]{2,}_[a-z0-9_]{2,}\b/g) || []), ui: document.documentElement.lang }; });
      if (r.bad.length) PB(tag, 'langue', lg, r);
      await p.evaluate(() => { closeLayer(); refreshAny(); }); await p.waitForTimeout(150);
      const cc = await p.evaluate(() => [...document.querySelectorAll('#main .cell, #main .core-btn')].slice(0, 12).map((c) => c.textContent.trim()));
      console.log(tag, lg, JSON.stringify(cc).slice(0, 120));
      await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'lang'; renderParent(); });
    }
    if (errs.length) PB(tag, 'console', errs);
    await ctx.close();
  }
  await b.close(); console.log(bad ? 'TOTAL PB ' + bad : 'RIEN');
})();
