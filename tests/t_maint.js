const { chromium } = require('playwright');
const X = `"><img src=x onerror="window.__x=(window.__x||0)+1">`;
(async () => {
  const b = await chromium.launch(), res = [], errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
  const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
  pg.on('pageerror', (e) => errs.push(e.message));
  const onboard = async (name) => {
    await pg.click('[data-do=next]'); await pg.fill('input[name=name]', name); await pg.click('label:has(input[name=lvl][value="5"])'); await pg.click('button[type=submit]');
    await pg.fill('input[name=a]', '1234'); await pg.fill('input[name=b]', '1234'); await pg.click('button[type=submit]'); await pg.waitForTimeout(2900);
  };
  await pg.goto('http://localhost:8765/ensemble/'); await pg.waitForTimeout(300);
  await onboard('Léa' + X);
  /* 1. Textes piégés partout */
  await pg.evaluate((X) => {
    const p = P();
    ['thing', 'food', 'verb', 'feel', 'social', 'person', 'animal'].forEach((k, i) => p.custom.push({ id: 'u_x' + i, custom: 1, cat: k === 'verb' ? 'do' : k === 'food' ? 'food' : 'things', k, ic: 'etoile', fr: k === 'verb' ? { inf: 'x' + X, w: 'x' + X } : k === 'feel' ? { m: 'x' + X } : k === 'social' ? { p: 'x' + X, w: 'x' + X } : { w: 'x' + X, g: 'm', a: 'ind' } }));
    p.folders.push({ id: 'f_x', name: 'D' + X, ic: 'etoile', col: 'neutral' });
    p.custom.push({ id: 'u_y', custom: 1, cat: 'f_x', k: 'thing', ic: 'etoile', fr: { w: 'y' + X, g: 'm', a: 'ind' } });
    save(); render();
  }, X);
  const visit = async (name, fn) => { try { await pg.evaluate(fn); await pg.waitForTimeout(150); } catch (e) { errs.push(name + ': ' + e.message.split('\n')[0]); } };
  await visit('parler', () => { U.tab = 'talk'; U.cat = 'home'; render(); });
  await visit('dossier', () => { U.cat = 'f_x'; render(); });
  await visit('mots', () => { U.cat = 'things'; render(); tapWord('u_x0'); tapWord('u_x3'); tapWord('u_x4'); });
  await visit('recherche', () => { ACT.search && ACT.search(); });
  for (const tb of ['learn', 'body', 'feel', 'day', 'ask', 'write']) await visit(tb, new Function(`U.layer=null;U.tab='${tb}';render();`));
  for (const sk of ['see', 'pairs', 'find', 'basket', 'link']) await visit('learn-' + sk, new Function(`learnFill(P());P().learn.set.lvl=1;U.tab='learn';U.L=null;render();lStart('${sk}');`));
  await visit('livre', () => { U.L = { book: true }; render(); });
  await visit('parent', () => { U.L = null; openParent ? openParent() : null; });
  for (const s of ['kids', 'learn', 'words', 'day', 'voice', 'report', 'security', 'lang', 'account', 'backup', 'about']) await visit('p-' + s, new Function(`U.psec='${s}';renderParent();`));
  console.log('1. textes piégés exécutés : ' + (await pg.evaluate(() => window.__x || 0)));
  /* 2. Fermeture juste après une réponse */
  await pg.evaluate(() => { closeLayer && closeLayer(); learnFill(P()); P().learn.set.lvl = 1; U.tab = 'learn'; U.L = null; render(); lStart('see'); });
  await pg.waitForTimeout(200);
  const before = await pg.evaluate(() => { const it = lCur(); document.querySelector(`[data-act=lpick][data-v="${CSS.escape(it.id)}"]`).click(); return Object.keys(LP().items).length; });
  await pg.reload(); await pg.waitForTimeout(600);
  console.log('2. progression gardée après fermeture immédiate : ' + ((await pg.evaluate(() => Object.keys(P().learn.items).length)) >= before));
  /* 3. Hors ligne */
  await pg.waitForTimeout(1500); await ctx.setOffline(true); await pg.reload().catch((e) => errs.push('offline reload ' + e.message)); await pg.waitForTimeout(800);
  console.log('3. hors ligne : appli affichée = ' + (await pg.evaluate(() => !!document.querySelector('.tabs, nav') && !!S)));
  await ctx.setOffline(false);
  /* 4. Mémoire pleine */
  await pg.evaluate(() => { Storage.prototype._s = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('QuotaExceeded'); }; tapWord('pomme'); save(); });
  await pg.waitForTimeout(400);
  console.log('4. mémoire pleine : message = ' + JSON.stringify(await pg.evaluate(() => document.querySelector('#toast').textContent)));
  await pg.evaluate(() => { Storage.prototype.setItem = Storage.prototype._s; });
  /* 5. Données abîmées */
  await pg.evaluate(() => { saveNow(); localStorage.setItem(STORE, '{abîmé'); });
  await pg.reload(); await pg.waitForTimeout(500);
  console.log('5. données abîmées : copie de secours = ' + (await pg.evaluate(() => Object.keys(localStorage).some((k) => k.includes('-secours-')))) + ', accueil affiché = ' + (await pg.evaluate(() => !!document.querySelector('[data-do=next]'))));
  console.log(res.join('\n')); console.log('ERREURS: ' + (errs.length ? errs.join(' | ') : 'aucune'));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exit(0); });
