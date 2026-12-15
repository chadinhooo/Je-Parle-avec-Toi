const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  for (const [lang, name, file] of [['fr', 'Je Parle avec Toi', /^je-parle-avec-toi-sauvegarde-\d{4}-\d\d-\d\d\.json$/], ['en-US', 'I Talk With You', /^i-talk-with-you-backup-/], ['en-GB', 'I Talk With You', /^i-talk-with-you-backup-/]]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'fr' ? 'fr-FR' : lang, acceptDownloads: true }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
    if (lang !== 'fr') await p.click(`[data-do=lang][data-v="${lang}"]`);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Sam'); await p.click('label:has(input[name=lvl][value="2"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(400);
    ok((await p.title()) === name, lang + ' : titre de la page', await p.title());
    await p.evaluate(() => { openParent(); U.psec = 'about'; renderParent(); }); await p.waitForTimeout(150);
    ok((await p.evaluate(() => document.querySelector('.about h3').textContent)) === name, lang + ' : rubrique À propos');
    await p.evaluate(() => { U.psec = 'backup'; renderParent(); });
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=bexport]')]);
    ok(file.test(d.suggestedFilename()), lang + ' : nom du fichier de sauvegarde', d.suggestedFilename());
    const j = JSON.parse(require('fs').readFileSync(await d.path(), 'utf8'));
    ok(j.app === 'ensemble', lang + ' : marque interne inchangée (anciennes sauvegardes compatibles)');
    ok(!errs.length, lang + ' : aucune erreur console', errs);
  }
  const m = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../ensemble/manifest.webmanifest'), 'utf8'));
  ok(m.name === 'Je Parle avec Toi' && m.short_name === 'Je Parle avec Toi', 'manifeste web');
  await b.close();
})();
