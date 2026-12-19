/* Captures d'écran pour les audits (designer, expert accessibilité) — ne modifie rien dans l'appli.
   1. Lancer le serveur depuis la racine du dépôt : python3 -m http.server 8765
   2. node tests/captures.js [dossier de sortie] [fr|en-US|en-GB]   (par défaut : /tmp/captures, fr)
   Capture les écrans principaux en téléphone 390×844 et tablette 1024×768, clair et sombre (deviceScaleFactor 1),
   et affiche les erreurs de la console. Option : ECRANS=parler-accueil,questions pour n'en capturer que certains. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || '/tmp/captures', LANG = process.argv[3] || 'fr';
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const ECRANS = [
  ['parler-accueil', () => { U.tab = 'talk'; U.cat = 'home'; render(); }],
  ['parler-dossier', () => { U.tab = 'talk'; U.cat = 'food'; render(); }],
  ['apprendre', () => { U.tab = 'learn'; render(); }],
  ['corps', () => { U.tab = 'body'; render(); }],
  ['emotions', () => { U.tab = 'feel'; render(); }],
  ['journee', () => { U.tab = 'day'; render(); }],
  ['questions', () => { U.tab = 'ask'; render(); }],
  ['parents', () => { openParent(); }],
  ['parents-mots', () => { openParent(); U.psec = 'words'; renderParent(); }],
  ['ajouter-un-mot', () => { U.tab = 'talk'; U.cat = 'home'; render(); U.pcat = 'mine'; U.editWord = 'new'; openSheet(() => wordForm()); }]
].filter(([n]) => !process.env.ECRANS || process.env.ECRANS.split(',').includes(n));
const APPAREILS = [['telephone', 390, 844], ['tablette', 1024, 768]];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  let n = 0;
  for (const [app, w, h] of APPAREILS) for (const theme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: theme, locale: LANG === 'fr' ? 'fr-FR' : LANG });
    await ctx.addInitScript(() => { const s = window.speechSynthesis; if (s) s.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(300);
    /* Premier lancement : profil de test « Lina », étape 3, sans code parent */
    if (LANG !== 'fr') await p.click(`[data-do=lang][data-v="${LANG}"]`);
    await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])');
    await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300);
    /* le message de bienvenue (« Tout est prêt… ») disparaît avant les captures */
    await p.waitForFunction(() => !document.querySelector('#toast.show'), null, { timeout: 5000 }).catch(() => {});
    for (const [nom, fn] of ECRANS) {
      if (await p.evaluate(() => !!U.layer)) { await p.evaluate(() => closeLayer()); await p.waitForTimeout(250); }
      await p.evaluate(fn); await p.waitForTimeout(250);
      const f = path.join(OUT, `${nom}-${app}-${theme === 'light' ? 'clair' : 'sombre'}.png`);
      await p.screenshot({ path: f }); n++;
    }
    console.log(`${app} ${theme === 'light' ? 'clair' : 'sombre'} : ${errs.length ? 'ERREURS ' + JSON.stringify(errs) : 'aucune erreur dans la console'}`);
    await ctx.close();
  }
  await b.close();
  console.log(`${n} captures dans ${OUT}`);
})();
