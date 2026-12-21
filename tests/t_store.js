/* Appli installée : 2e copie des données dans le stockage natif (Preferences), reprise si la copie du navigateur disparaît */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const KEY = 'ensemble-state-v1';
(async () => {
  const b = await chromium.launch(), natif = {}, errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
  let panne = false, lent = 0;
  await ctx.exposeFunction('__prefSet', (k, v) => { if (panne) throw new Error('stockage indisponible'); natif[k] = v; });
  await ctx.exposeFunction('__prefGet', async (k) => { const v = k in natif ? natif[k] : null; if (lent) await new Promise((r) => setTimeout(r, Math.min(lent, 2e4))); return v; });
  await ctx.addInitScript(() => {
    const synth = { getVoices: () => [], speaking: false, pending: false, speak(u) { setTimeout(() => u.onend && u.onend({}), 20); }, cancel() {} };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.Capacitor = { isNativePlatform: () => true, Plugins: {
      TextToSpeech: { speak: () => Promise.resolve(), stop: () => Promise.resolve() },
      NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) },
      Preferences: { set: async (o) => { await window.__prefSet(o.key, o.value); }, get: async (o) => ({ value: await window.__prefGet(o.key) }) } } };
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const onb = async () => { await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="2"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(500); };
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(300);
  await onb();
  await p.evaluate(() => { P().favs.push('Je veux de l’eau'); save(); }); await p.waitForTimeout(400);
  let st = natif[KEY] && JSON.parse(natif[KEY]);
  ok(!!st && st.profiles[0].name === 'Léa' && st.profiles[0].favs.includes('Je veux de l’eau'), 'chaque enregistrement est aussi copié dans le stockage natif');
  /* le navigateur intégré perd ses données : l'appli repart de la copie native */
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !!S && P().name === 'Léa' && P().favs.includes('Je veux de l’eau') && !document.querySelector('.onb')), 'données du navigateur effacées : tout est retrouvé (pas de nouveau départ)');
  ok(await p.evaluate((k) => !!localStorage.getItem(k), KEY), 'la copie du navigateur est reconstituée');
  /* ancienne installation : données seulement dans le navigateur → copiées au démarrage */
  delete natif[KEY]; await p.reload(); await p.waitForTimeout(600);
  ok(!!natif[KEY] && JSON.parse(natif[KEY]).profiles[0].name === 'Léa', 'mise à jour d’une ancienne installation : copie native créée au démarrage');
  /* rien nulle part : premier lancement normal */
  delete natif[KEY]; await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
  ok(!!(await p.$('.onb')), 'aucune donnée : premier lancement proposé');
  /* copie native abîmée : pas de plantage, premier lancement */
  natif[KEY] = '{abîmé'; await p.reload(); await p.waitForTimeout(500);
  ok(!!(await p.$('.onb')), 'copie native illisible : premier lancement, sans plantage');
  /* stockage natif en panne : l'appli continue avec la copie du navigateur */
  panne = true; await onb(); await p.evaluate(() => { P().favs.push('Encore'); save(); }); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!S && P().favs.includes('Encore')), 'stockage natif en panne : rien n’est perdu, l’appli continue');
  /* copie native lente ou muette : l'accueil s'affiche quand même (pas d'écran vide), et la copie est reprise si elle arrive */
  panne = false; natif[KEY] = JSON.stringify(await p.evaluate(() => S)); await p.evaluate(() => localStorage.clear());
  lent = 6500; await p.reload(); await p.waitForTimeout(5400);
  ok(!!(await p.$('.onb [data-do=next]')) && await p.evaluate(() => !S), 'copie native lente : l’accueil s’affiche au bout de 5 s, pas d’écran vide');
  await p.waitForTimeout(1700);
  ok(await p.evaluate(() => !!S && P().name === 'Léa' && P().favs.includes('Encore') && !document.querySelector('.onb') && !document.getElementById('app').hidden), 'la copie arrive ensuite : tout est repris, l’accueil disparaît');
  await p.evaluate(() => localStorage.clear()); lent = 9000; await p.reload(); await p.waitForTimeout(5300); await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Nouveau'); await p.click('label:has(input[name=lvl][value="2"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(4200);
  ok(await p.evaluate(() => P().name === 'Nouveau' && Object.keys(localStorage).some((k) => /-secours-/.test(k) && /Léa/.test(localStorage.getItem(k)))), 'elle arrive après la création d’une personne : rien n’est écrasé à l’écran, l’ancienne copie est mise de côté');
  await p.evaluate(() => { localStorage.clear(); }); lent = 1e9; await p.reload(); await p.waitForTimeout(5400);
  ok(!!(await p.$('.onb [data-do=next]')), 'copie native qui ne répond jamais : l’accueil s’affiche');
  ok(!errs.filter((e) => !/stockage indisponible/.test(e)).length, 'aucune erreur console', errs);
  await b.close();
})();
