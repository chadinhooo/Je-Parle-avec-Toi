/* 4.25 : abonnement (essai gratuit géré par le store, puis 3,99 € par mois), testé avec le FAUX store de la démo (?abonnement=demo).
   Le vrai achat (Google Play, App Store) ne peut pas être testé ici : il faut un vrai téléphone et les produits créés dans les consoles.
   - Site sans démo : jamais bloqué, pas de rubrique « Abonnement ».
   - Premier lancement : l'offre s'affiche juste après les réglages ; annuler ne débloque pas ; accepter débloque.
   - Abonnement arrêté : écran « en pause » (rien d'effacé), vérification adulte (code parent ou nombre en lettres) avant l'offre.
   - Hors ligne : dernière réponse du store gardée ; sans aucune réponse, rien n'est bloqué.
   - Restaurer, Gérer (arrêt simulé), Exporter une sauvegarde depuis l'écran bloqué.
   - Téléphone et tablette, clair et sombre, FR et EN : contraste, cibles ≥ 48 px, pas de défilement de côté, aucune erreur. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = process.env.URL_APPLI || 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
const wait = (p, ms = 250) => p.waitForTimeout(ms);

async function open(b, { vp = { width: 390, height: 844 }, cs = 'light', locale = 'fr-FR', demo = true } = {}) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale, acceptDownloads: true });
  await ctx.addInitScript(() => { const o = window.speechSynthesis; if (o) o.speak = (u) => setTimeout(() => u.onend && u.onend(), 10); });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL + (demo ? '?abonnement=demo' : '')); await wait(p);
  return { p, ctx, errs };
}
async function onboard(p, { lang = 'fr', pin = null } = {}) {
  await p.click(`[data-do=lang][data-v="${lang}"]`); await p.click('[data-do=next]');
  await p.fill('input[name=name]', 'Lina'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]');
  if (pin) { await p.fill('input[name=a]', pin); await p.fill('input[name=b]', pin); await p.click('.onb-form button[type=submit]'); } else await p.click('[data-do=nopin]');
  await wait(p, 500);
}
const lockInfo = (p) => p.evaluate(() => {
  const l = document.querySelector('#lock'), on = !!(l && !l.hidden);
  return { on, app: !document.querySelector('#app').hidden, h1: on ? (l.querySelector('h1') || {}).textContent : '', text: on ? l.innerText : '',
    acts: on ? [...l.querySelectorAll('[data-act]')].map((e) => e.dataset.act) : [], state: PAY.state, view: PAY.view };
});
const setFake = (p, o) => p.evaluate((o) => { const f = JSON.parse(localStorage.getItem('jpat-fakestore') || '{}'); localStorage.setItem('jpat-fakestore', JSON.stringify(Object.assign(f, o))); }, o);
/* Contraste, taille des cibles et débordement de l'écran bloqué */
const quality = (p) => p.evaluate(() => {
  const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); const v = m.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return { L: 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2], a: m.length > 3 ? m[3] : 1 }; };
  const bgOf = (e) => { let x = e; while (x) { const b = getComputedStyle(x).backgroundColor; if (lum(b).a > 0.5) return b; x = x.parentElement; } return 'rgb(255,255,255)'; };
  const ratio = (e) => { const a = lum(getComputedStyle(e).color).L, b = lum(bgOf(e)).L; return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  const l = document.querySelector('#lock');
  const texts = [...l.querySelectorAll('h1, p, .btn, label span, b')].filter((e) => e.offsetParent && e.textContent.trim());
  const worst = Math.min(...texts.map(ratio));
  const small = [...l.querySelectorAll('.btn, button, input')].filter((e) => e.offsetParent).map((e) => Math.round(e.getBoundingClientRect().height)).filter((h) => h < 48);
  const over = [...l.querySelectorAll('*')].some((e) => e.getBoundingClientRect().right > innerWidth + 1);
  return { worst: Math.round(worst * 100) / 100, small, over };
});

(async () => {
  const b = await chromium.launch();

  /* 1. Site sans démo : jamais bloqué, pas de rubrique Abonnement */
  {
    const { p, ctx, errs } = await open(b, { demo: false });
    await onboard(p);
    let r = await lockInfo(p);
    ok(!r.on && r.app, 'site sans démo : l’appli n’est pas bloquée après le premier lancement', r);
    await p.evaluate(() => localStorage.setItem('jpat-sub', JSON.stringify({ ok: false, until: 0, at: Date.now() })));
    await p.reload(); await wait(p, 400); r = await lockInfo(p);
    ok(!r.on && r.app, 'site sans démo : même avec un ancien « non » en mémoire, rien n’est bloqué', r);
    await p.evaluate(() => openParent()); await wait(p);
    ok(!(await p.$('[data-act=psec][data-k=sub]')), 'site sans démo : pas de rubrique « Abonnement » dans l’espace parents');
    ok(!errs.length, 'site sans démo : aucune erreur', errs);
    await ctx.close();
  }

  /* 2. Démo, avec code parent, téléphone clair */
  {
    const { p, ctx, errs } = await open(b);
    await onboard(p, { pin: '2468' });
    let r = await lockInfo(p);
    ok(r.on && !r.app && r.view === 'adult', 'premier lancement : l’offre s’affiche juste après les réglages, l’appli est cachée', r);
    ok(/Gratuit pendant 2\u00a0mois, puis 3,99\s€ par mois/.test(r.text), 'offre : « Gratuit pendant 2 mois, puis 3,99 € par mois »', r.text.slice(0, 200));
    ok(/Commencer l’essai gratuit/.test(r.text) && /24 h avant la fin/.test(r.text) && /Rien n’est effacé/.test(r.text), 'offre : bouton d’essai, renouvellement expliqué, rien n’est effacé');
    ok(['payBuy', 'payRestore', 'payManage', 'bexport'].every((a) => r.acts.includes(a)) && !r.acts.includes('payBack'), 'offre : Restaurer, Gérer, Exporter présents ; pas de Retour au premier lancement', r.acts);
    ok(await p.$$eval('#lock .legal-links a', (a) => a.map((x) => x.getAttribute('href')).join()) === 'confidentialite.html,conditions.html', 'offre : liens vers la confidentialité et les conditions');
    const q = await quality(p);
    ok(q.worst >= 4.5 && !q.small.length && !q.over, `offre (390 clair) : contraste ≥ 4,5 (pire ${q.worst}), cibles ≥ 48 px, rien ne déborde`, q);
    await p.screenshot({ path: OUT + 't427-offre-390-clair.png', fullPage: true });

    /* annuler dans le store : toujours bloqué, aucun message d'erreur */
    await p.click('[data-act=payBuy]'); await wait(p); await p.click('.dlg [data-r="0"]'); await wait(p, 300);
    r = await lockInfo(p);
    const tt = await p.textContent('#toast');
    ok(r.on && r.state === 'none' && !/abouti/.test(tt), 'achat annulé : l’appli reste bloquée, pas de message d’erreur', { state: r.state, toast: tt });
    /* accepter : débloqué */
    await p.click('[data-act=payBuy]'); await wait(p); await p.click('.dlg [data-r="1"]'); await wait(p, 500);
    r = await lockInfo(p);
    ok(!r.on && r.app && r.state === 'active', 'essai commencé : l’appli est débloquée', r);
    ok(/Merci/.test(await p.textContent('#toast')), 'essai commencé : message de remerciement', await p.textContent('#toast'));
    await p.evaluate(() => openParent()); await wait(p);
    ok(!!(await p.$('[data-act=psec][data-k=sub]')), 'démo : rubrique « Abonnement » dans l’espace parents');
    await p.click('[data-act=psec][data-k=sub]'); await wait(p);
    ok(/Essai gratuit en cours/.test(await p.textContent('.p-body')), 'Abonnement : « Essai gratuit en cours »', (await p.textContent('.p-body')).slice(0, 80));
    await p.click('[data-act=closeLayer]'); await wait(p);

    /* 3. Abonnement arrêté : écran « en pause », rien d'effacé */
    const before = await p.evaluate(() => localStorage.getItem('ensemble-state-v1'));
    await setFake(p, { sub: false, trial: false }); await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(r.on && !r.app && r.view === 'child' && /en pause/.test(r.h1), 'abonnement arrêté : écran « L’appli est en pause », appli cachée', r);
    ok(r.acts.join() === 'payAdult', 'écran en pause : un seul bouton (« Voir l’abonnement »), aucun accès aux réglages', r.acts);
    const after = await p.evaluate(() => localStorage.getItem('ensemble-state-v1'));
    ok(before === after && JSON.parse(after).profiles[0].name === 'Lina', 'abonnement arrêté : profils et réglages intacts (rien d’effacé)');
    let q2 = await quality(p);
    ok(q2.worst >= 4.5 && !q2.small.length && !q2.over, `écran en pause : contraste (pire ${q2.worst}), cibles, débordement`, q2);
    await p.screenshot({ path: OUT + 't427-pause-390-clair.png' });

    /* vérification adulte : code parent */
    await p.click('[data-act=payAdult]'); await wait(p);
    r = await lockInfo(p);
    ok(r.view === 'pin' && (await p.evaluate(() => document.activeElement.name === 'x')), 'Voir l’abonnement : le code parent est demandé (champ prêt à taper)', r.view);
    await p.fill('#lock input[name=x]', '1111'); await p.click('#lock button[type=submit]'); await wait(p);
    r = await lockInfo(p);
    ok(r.view === 'pin' && /pas le bon code/.test(r.text), 'mauvais code : refusé, message clair', r.view);
    await p.fill('#lock input[name=x]', '2468'); await p.click('#lock button[type=submit]'); await wait(p, 400);
    r = await lockInfo(p);
    ok(r.view === 'adult' && /3,99\s€ par mois/.test(r.text) && !/Gratuit pendant/.test(r.text) && /S’abonner/.test(r.text), 'bon code : offre sans essai (déjà utilisé), bouton « S’abonner »', r.text.slice(0, 160));
    ok(r.acts.includes('payBack'), 'offre (après arrêt) : bouton Retour présent');
    await p.click('[data-act=payBack]'); await wait(p);
    ok((await lockInfo(p)).view === 'child', 'Retour : revient à l’écran en pause');

    /* Exporter une sauvegarde depuis l'écran bloqué (code tapé il y a moins de 10 min : pas redemandé) */
    await p.click('[data-act=payAdult]'); await wait(p);
    ok((await lockInfo(p)).view === 'adult', 'code tapé il y a moins de 10 min : l’offre s’ouvre directement');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('#lock [data-act=bexport]')]);
    ok(!!dl && /\.json$/.test(dl.suggestedFilename()), 'écran bloqué : « Exporter une sauvegarde » fonctionne', dl && dl.suggestedFilename());

    /* 4. Hors ligne : la dernière réponse (« non ») est gardée */
    await setFake(p, { offline: true }); await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(r.on && r.view === 'child', 'hors ligne, dernière réponse « non » : reste en pause', r);
    await p.evaluate(() => { U.unlockUntil = Date.now() + 60000; }); await p.click('[data-act=payAdult]'); await wait(p, 400);
    r = await lockInfo(p);
    ok(/ne se charge pas/.test(r.text) && r.acts.includes('payLoad'), 'hors ligne : « L’offre ne se charge pas » + Réessayer (aucun prix inventé)', r.text.slice(0, 160));

    /* 5. Restaurer (abonnement pris sur un autre appareil) */
    await setFake(p, { offline: false, sub: true }); await p.click('[data-act=payRestore]'); await wait(p, 500);
    r = await lockInfo(p);
    ok(!r.on && r.app && r.state === 'active' && /retrouvé/.test(await p.textContent('#toast')), 'Restaurer mes achats : abonnement retrouvé, appli débloquée', r);
    /* hors ligne avec un « oui » en mémoire : pas bloqué */
    await setFake(p, { offline: true, sub: false }); await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(!r.on && r.state === 'active', 'hors ligne, dernière réponse « oui » : pas bloqué', r);
    /* aucune réponse jamais reçue (mémoire vide) et hors ligne : rien n'est bloqué */
    await p.evaluate(() => localStorage.removeItem('jpat-sub')); await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(!r.on && r.state === 'unknown', 'aucune réponse du store : rien n’est bloqué (état inconnu)', r);
    /* le réseau revient, le store dit « non » : pause */
    await setFake(p, { offline: false }); await p.evaluate(() => payCheck()); await wait(p, 300);
    r = await lockInfo(p);
    ok(r.on && r.view === 'child', 'le store répond « non » : pause', r);

    /* 6. Gérer l'abonnement depuis l'espace parents (arrêt simulé) */
    await setFake(p, { sub: true }); await p.evaluate(() => payCheck()); await wait(p, 300);
    ok(!(await lockInfo(p)).on, 'abonnement repris : débloqué');
    await p.evaluate(() => openParent()); await wait(p); await p.click('[data-act=psec][data-k=sub]'); await wait(p);
    ok(/Abonnement actif/.test(await p.textContent('.p-body')), 'Abonnement : « Abonnement actif »');
    await p.click('.p-body [data-act=payManage]'); await wait(p); await p.click('.dlg [data-r="1"]'); await wait(p, 500);
    r = await lockInfo(p);
    ok(r.on && r.view === 'child' && !(await p.evaluate(() => U.layer)), 'arrêt depuis « Gérer l’abonnement » : espace parents fermé, écran en pause', r);
    ok(!errs.length, 'démo avec code : aucune erreur dans la console', errs);
    await ctx.close();
  }

  /* 7. Sans code parent : nombre écrit en lettres ; tablette sombre */
  {
    const { p, ctx, errs } = await open(b, { vp: { width: 1024, height: 768 }, cs: 'dark' });
    await onboard(p);
    let r = await lockInfo(p);
    ok(r.on && r.view === 'adult', 'sans code (tablette) : offre après le premier lancement', r.view);
    let q = await quality(p);
    ok(q.worst >= 4.5 && !q.small.length && !q.over, `offre (1024 sombre) : contraste (pire ${q.worst}), cibles, débordement`, q);
    await p.screenshot({ path: OUT + 't427-offre-1024-sombre.png' });
    await setFake(p, { sub: false }); await p.reload(); await wait(p, 600);
    await p.click('[data-act=payAdult]'); await wait(p);
    r = await lockInfo(p);
    ok(r.view === 'words' && /écrivez ce nombre en chiffres/.test(r.text), 'sans code : vérification par un nombre écrit en lettres', r.view);
    q = await quality(p);
    ok(q.worst >= 4.5 && !q.small.length && !q.over, `vérification adulte (1024 sombre) : contraste (pire ${q.worst}), cibles`, q);
    const n = await p.evaluate(() => PAY.gateN);
    await p.fill('#lock input[name=x]', String(n === 99 ? 98 : n + 1)); await p.click('#lock button[type=submit]'); await wait(p);
    ok((await lockInfo(p)).view === 'words' && /pas le bon nombre/.test((await lockInfo(p)).text), 'mauvais nombre : refusé');
    await p.fill('#lock input[name=x]', String(n)); await p.click('#lock button[type=submit]'); await wait(p, 400);
    ok((await lockInfo(p)).view === 'adult', 'bon nombre : l’offre s’affiche');
    ok(!errs.length, 'sans code : aucune erreur', errs);
    await ctx.close();
  }

  /* 8. Anglais, téléphone sombre */
  {
    const { p, ctx, errs } = await open(b, { cs: 'dark', locale: 'en-US' });
    await onboard(p, { lang: 'en-US' });
    let r = await lockInfo(p);
    ok(r.on && /Free for 2\u00a0months, then €3\.99 a month/.test(r.text) && /Start the free trial/.test(r.text) && /Restore purchases/.test(r.text), 'anglais : « Free for 2 months, then €3.99 a month », boutons traduits', r.text.slice(0, 160));
    ok(await p.$$eval('#lock .legal-links a', (a) => a.map((x) => x.getAttribute('href')).join()) === 'privacy.html,terms.html', 'anglais : liens vers privacy.html et terms.html');
    const q = await quality(p);
    ok(q.worst >= 4.5 && !q.small.length && !q.over, `offre (390 sombre, EN) : contraste (pire ${q.worst}), cibles, débordement`, q);
    await p.screenshot({ path: OUT + 't427-offer-390-dark-en.png', fullPage: true });
    await setFake(p, { sub: false }); await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(/The app is paused/.test(r.h1) && /Nothing has been deleted/.test(r.text), 'anglais : « The app is paused », « Nothing has been deleted »', r.h1);
    ok(!errs.length, 'anglais : aucune erreur', errs);
    await ctx.close();
  }

  /* 9. Petit téléphone (320 px) : l'offre tient sans défilement de côté */
  {
    const { p, ctx, errs } = await open(b, { vp: { width: 320, height: 568 } });
    await onboard(p);
    const q = await quality(p);
    ok(q.worst >= 4.5 && !q.small.length && !q.over && !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), 'offre (320 px) : rien ne déborde, cibles ≥ 48 px', q);
    ok(!errs.length, '320 px : aucune erreur', errs);
    await ctx.close();
  }
  /* 10. Appli de test de GitHub (ABONNEMENT=demo → window.JPAT_PAY_DEMO) : faux store sans ?abonnement=demo */
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { window.JPAT_PAY_DEMO = true; });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await wait(p); await onboard(p);
    const r = await lockInfo(p);
    ok(r.on && r.view === 'adult' && /Démo\s:\sfaux store/.test(r.text), 'appli de test (JPAT_PAY_DEMO) : faux store, marqué « Démo »', r.text.slice(0, 160));
    ok(!errs.length, 'appli de test : aucune erreur', errs);
    await ctx.close();
  }

  /* 11-12. Branchement au vrai module (@capgo/native-purchases) avec des réponses IMITÉES, écrites d'après son code source
     (Android : une entrée par offre, essai = introductoryPrice à 0 ; iOS : isActive, expirationDate, introEligibility). Pas un vrai store. */
  const nativeMock = (platform) => {
    /* état relu à chaque appel (le test le modifie dans sessionStorage) */
    const ld = () => JSON.parse(sessionStorage.getItem('mock') || '{"sub":false}'), upd = (f) => { const x = ld(); f(x); sessionStorage.setItem('mock', JSON.stringify(x)); return x; };
    const noop = async () => ({});
    const prefs = {}; const P = { get: async (o) => ({ value: prefs[o.key] || null }), set: async (o) => { prefs[o.key] = o.value; }, remove: noop };
    const NP = platform === 'android' ? {
      getProducts: async () => ({ products: [
        { identifier: 'mensuel', planIdentifier: 'abonnement_mensuel', priceString: '3,99 €', price: 3.99, offerToken: 'tok-base', introductoryPrice: null, introEligibility: 0 },
        { identifier: 'mensuel', planIdentifier: 'abonnement_mensuel', priceString: '3,99 €', price: 3.99, offerToken: 'tok-essai', offerId: 'essai-2-mois', introEligibility: 0,
          introductoryPrice: { identifier: 'essai-2-mois', price: 0, priceString: 'Gratuit', paymentMode: 0, numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: 2, unit: 2 } } }] }),
      purchaseProduct: async (o) => { upd((x) => { x.buy = o; x.sub = true; }); return { transactionId: 'GPA.1' }; },
      getPurchases: async (o) => { const x = upd((y) => { y.q = o; }); return { purchases: x.sub ? [{ productIdentifier: 'abonnement_mensuel', purchaseState: x.pending ? 'PENDING' : 'PURCHASED', isAcknowledged: true }] : [] }; },
      restorePurchases: noop, manageSubscriptions: async () => { upd((x) => { x.manage = 1; }); }, addListener: () => ({ remove() {} })
    } : {
      getProducts: async () => ({ products: [{ identifier: 'abonnement_mensuel', priceString: '3,99 €', price: 3.99, introEligibility: ld().used ? 1 : 2,
        introductoryPrice: { price: 0, priceString: '0,00 €', paymentMode: 2, numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: 2, unit: 2 } } }] }),
      purchaseProduct: async (o) => { upd((x) => { x.buy = o; x.sub = true; x.used = true; }); return { transactionId: '2000001' }; },
      getPurchases: async () => ({ purchases: ld().sub ? [{ productIdentifier: 'abonnement_mensuel', isActive: true, isTrialPeriod: true, subscriptionState: 'subscribed', expirationDate: new Date(Date.now() + 50 * 864e5).toISOString() }] : [] }),
      restorePurchases: noop, manageSubscriptions: noop, addListener: () => ({ remove() {} })
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => platform,
      Plugins: { Preferences: P, NativePurchases: NP, Haptics: { impact: noop, vibrate: noop, notification: noop, selectionStart: noop, selectionChanged: noop, selectionEnd: noop },
        TextToSpeech: { speak: noop, stop: noop, getSupportedVoices: async () => ({ voices: [] }), isLanguageSupported: async () => ({ supported: true }) } } };
  };
  for (const platform of ['android', 'ios']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(nativeMock, platform);
    const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL); await wait(p); await onboard(p, { pin: '1357' });
    let r = await lockInfo(p);
    const store = platform === 'android' ? 'Google Play' : 'votre compte Apple';
    ok(r.on && r.view === 'adult' && /Gratuit pendant 2\u00a0mois, puis 3,99 € par mois/.test(r.text) && r.text.includes('Paiement par ' + store) && !/Démo/.test(r.text),
      `[${platform}] module imité : offre d’essai lue dans les données du store, « Paiement par ${store} »`, r.text.slice(0, 220));
    await p.click('[data-act=payBuy]'); await wait(p, 500);
    const m = await p.evaluate(() => JSON.parse(sessionStorage.getItem('mock')));
    if (platform === 'android') ok(m.buy && m.buy.productIdentifier === 'abonnement_mensuel' && m.buy.productType === 'subs' && m.buy.planIdentifier === 'mensuel' && m.buy.offerToken === 'tok-essai',
      '[android] achat demandé sur l’offre d’essai (bon produit, bon forfait, jeton de l’offre)', m.buy);
    else ok(m.buy && m.buy.productIdentifier === 'abonnement_mensuel' && m.buy.productType === 'subs' && !m.buy.offerToken && !m.buy.planIdentifier, '[ios] achat demandé sur le bon produit, sans champs Android', m.buy);
    r = await lockInfo(p);
    const c = await p.evaluate(() => JSON.parse(localStorage.getItem('jpat-sub')));
    ok(!r.on && r.state === 'active', `[${platform}] après l’achat : débloqué`, r.state);
    if (platform === 'android') ok(m.q && m.q.productType === 'subs' && m.q.onlyCurrentEntitlements === true && c.until > Date.now() + 2.9 * 864e5 && c.until < Date.now() + 3.1 * 864e5, '[android] lecture des abonnements en cours ; accès gardé 3 jours si Google Play ne répond plus', c);
    else ok(c.trial === true && c.until > Date.now() + 50 * 864e5, '[ios] essai reconnu ; accès gardé jusqu’à la fin de la période (+1 jour)', c);
    /* l'abonnement s'arrête : bloqué une fois la période gardée passée */
    await p.evaluate(() => { const s = JSON.parse(sessionStorage.getItem('mock')); s.sub = false; sessionStorage.setItem('mock', JSON.stringify(s)); });
    await p.evaluate(() => payCheck()); await wait(p);
    ok(!(await lockInfo(p)).on, `[${platform}] store pas encore à jour (« non » dans la période gardée) : pas bloqué`);
    await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('jpat-sub')); c.until = Date.now() - 1000; localStorage.setItem('jpat-sub', JSON.stringify(c)); });
    await p.reload(); await wait(p, 600);
    r = await lockInfo(p);
    ok(r.on && r.view === 'child', `[${platform}] période passée et store « non » : écran en pause`, r);
    if (platform === 'android') {
      /* paiement en attente (ex. espèces en magasin) : pas débloqué tant qu'il n'est pas validé */
      await p.evaluate(() => { const s = JSON.parse(sessionStorage.getItem('mock')); s.sub = true; s.pending = true; sessionStorage.setItem('mock', JSON.stringify(s)); });
      await p.evaluate(() => payCheck()); await wait(p);
      ok((await lockInfo(p)).on, '[android] paiement en attente : reste en pause');
    } else {
      await p.click('[data-act=payAdult]'); await wait(p); await p.fill('#lock input[name=x]', '1357'); await p.click('#lock button[type=submit]'); await wait(p, 400);
      r = await lockInfo(p);
      ok(r.view === 'adult' && /S’abonner/.test(r.text) && !/Gratuit pendant/.test(r.text), '[ios] essai déjà utilisé (introEligibility = 1) : « S’abonner », pas d’essai proposé', r.text.slice(0, 160));
    }
    ok(!errs.length, `[${platform}] module imité : aucune erreur`, errs);
    await ctx.close();
  }
  await b.close();
})();
