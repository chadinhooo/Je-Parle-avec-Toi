/* 4.31 : appli installée (Android, iPhone), avec des modules imités d'après leur code source.
   Bouton Retour d'Android pas à pas, voix du téléphone (choix, en ligne sans Internet, moteur pas prêt, langue absente),
   « J'écris, l'appli montre » sans micro, partage du Bilan, sauvegarde piégée (sans la règle CSP, absente de l'appli installée). */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL_ = 'http://localhost:8765/ensemble/', errs = [];
/* Modules natifs imités. Android : toutes les voix d'une langue portent le même nom ; « speak » refuse tant que le moteur n'est pas prêt. */
const NATIF = (o) => {
  const V = (voiceURI, name, lang, localService) => ({ voiceURI, name, lang, localService, default: false });
  const N = window.__n = { said: [], back: null, min: 0, share: [], pret: 0, essais: 0, horsLigne: false, langues: ['fr', 'en'],
    voix: o.ios ? [V('com.apple.amelie', 'Amélie', 'fr-CA', true), V('com.apple.thomas', 'Thomas', 'fr-FR', true), V('com.apple.sam', 'Samantha', 'en-US', true)]
      : [V('en-us-x-tpf-local', 'anglais États-Unis', 'en-US', true), V('fr-ca-x-caa-local', 'français Canada', 'fr-CA', true), V('fr-fr-x-frc-local', 'français France', 'fr-FR', true), V('fr-fr-x-frc-network', 'français France', 'fr-FR', false), V('fr-fr-x-vlf-local', 'français France', 'fr-FR', true)] };
  const pret = () => { N.essais++; if (N.essais <= N.pret) throw Object.assign(new Error('Not yet initialized or not available on this device.'), { code: 'UNAVAILABLE' }); };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => (o.ios ? 'ios' : 'android'), Plugins: {
    TextToSpeech: {
      speak: async (x) => { pret(); if (!N.langues.includes(x.lang.slice(0, 2))) throw new Error('This language is not supported.'); const v = N.voix[x.voice]; if (v && !v.localService && N.horsLigne) throw new Error('Failed to read text.'); N.said.push([x.text, v ? v.voiceURI : null]); },
      stop: async () => {}, getSupportedVoices: async () => { pret(); return { voices: N.voix }; } },
    NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) },
    App: { addListener: (e, f) => { if (e === 'backButton') N.back = f; return { remove() {} }; }, minimizeApp: async () => { N.min++; } },
    SystemBars: { setStyle: async (x) => { N.barre = x.style; } },
    Share: { share: async (x) => { N.share.push(x); if (N.refus) throw new Error('Share canceled'); if (N.casse) throw new Error('boum'); return {}; } } } };
};
async function page(b, o = {}) {
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, locale: o.loc || 'fr-FR', bypassCSP: !!o.sansCSP, serviceWorkers: 'block' });
  if (o.natif !== false) await ctx.addInitScript(NATIF, { ios: !!o.ios });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errs.push((o.nom || '') + ' ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !o.sansCSP) errs.push((o.nom || '') + ' ' + m.text().slice(0, 200)); });
  await p.goto(URL_); await p.waitForTimeout(250);
  return { ctx, p };
}
const onb = async (p, lvl = 3) => { await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click(`label:has(input[name=lvl][value="${lvl}"])`); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300); };
const ret = async (p) => { const r = await p.evaluate(() => goBack()); await p.waitForTimeout(130); return r; };
const parent = (p, k) => p.evaluate((k) => { U.unlockUntil = Date.now() + 1e7; if (U.layer !== 'parent') openParent(); U.psec = null; renderParent(); if (k) document.querySelector(`[data-act=psec][data-k=${k}]`).click(); }, k);
/* ---------- 1. Bouton Retour ---------- */
async function retour(b) {
  const { p, ctx } = await page(b, { nom: 'android' });
  ok(await p.evaluate(() => typeof window.__n.back === 'function'), 'le bouton Retour d’Android est écouté dès l’ouverture');
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa');
  ok((await ret(p)) === 'accueil' && !!(await p.$('[data-do=next]')) && (await ret(p)) === 'quit' && (await p.evaluate(() => __n.min)) === 1, 'premier lancement : Retour revient à l’étape d’avant, puis met l’appli en arrière-plan');
  await onb(p);
  const etat = () => p.evaluate(() => ({ tab: U.tab, cat: U.cat, layer: U.layer, edit: U.edit, L: !!U.L, min: __n.min, h: history.length }));
  await p.click('[data-act=folder][data-id=food]');
  ok((await ret(p)) === 'dossier' && (await etat()).cat === 'home', 'dossier ouvert : retour à l’accueil des dossiers (l’appli ne se ferme plus)');
  await p.evaluate(() => { U.cat = 'food'; render(); }); await p.click('.cell[data-act=word]'); await ret(p);
  ok(await p.evaluate(() => U.toks.length === 1), 'la phrase en cours est gardée');
  await p.click('[data-act=tab][data-tab=feel]');
  ok((await ret(p)) === 'onglet' && (await etat()).tab === 'talk', 'autre onglet : retour à Parler');
  await p.evaluate(() => { U.tab = 'ask'; render(); }); await p.fill('#askQ', 'Tu veux de l’eau ?'); await p.evaluate(() => askGoNow()); await p.waitForTimeout(100);
  ok((await ret(p)) === 'questions' && await p.evaluate(() => U.tab === 'ask' && U.ask.step === 'home'), 'question en cours : retour à la liste des questions');
  await p.evaluate(() => { U.tab = 'learn'; render(); lStart('see'); }); await p.waitForTimeout(100);
  ok((await ret(p)) === 'exercice' && !(await etat()).L && (await etat()).tab === 'learn', 'exercice : retour à l’accueil d’Apprendre');
  await p.evaluate(() => { ACT.lbook(); }); ok((await ret(p)) === 'exercice', 'livre d’images : retour à l’accueil d’Apprendre');
  await p.evaluate(() => { U.tab = 'talk'; U.edit = true; render(); });
  ok((await ret(p)) === 'modification' && !(await etat()).edit, 'mode modification : terminé');
  await parent(p, 'kids'); await p.click('[data-act=pedit]');
  const suite = [await ret(p), await ret(p), await ret(p)];
  ok(suite.join() === 'fiche,rubrique,fenêtre' && !(await etat()).layer, 'espace parents : fiche → liste → menu → retour enfant', suite);
  await parent(p, 'report'); await p.evaluate(() => { PACT.rclear(); }); await p.waitForTimeout(80);
  ok((await ret(p)) === 'question' && !(await p.$('.dlg')) && (await etat()).layer === 'parent', 'question « Effacer ? » : Retour = Annuler');
  await p.evaluate(() => closeLayer()); await p.waitForTimeout(200);
  /* fenêtre puis Retour plusieurs fois : jamais bloqué, jamais sorti sans prévenir */
  for (let i = 0; i < 3; i++) { await p.click('[data-act=search]'); await p.waitForTimeout(60); await ret(p); }
  ok(!(await etat()).layer && (await etat()).min === 1, 'recherche ouverte et fermée 3 fois avec Retour');
  const un = await ret(p), msg = await p.textContent('#toast'), deux = await ret(p);
  ok(un === 'prévenu' && /Appuyez encore sur Retour/.test(msg) && deux === 'quit' && (await etat()).min === 2, 'à l’accueil : un message, puis l’appli passe en arrière-plan au 2e appui', msg);
  await ret(p); await p.waitForTimeout(3100);
  ok((await ret(p)) === 'prévenu' && (await etat()).min === 2, 'deux appuis éloignés : l’appli ne se ferme pas');
  /* au hasard : 250 pas en arrière et en avant, aucun écran vide */
  const vides = await p.evaluate(async () => { let s = 11, v = 0; const r = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 250; i++) { if (r() < 0.45) goBack(); else { const L = [...document.querySelectorAll('#app [data-act], #layer [data-act]')].filter((e) => !['pdel', 'copyDel', 'langs'].includes(e.dataset.act) && !(U.layer && !e.closest('#layer'))); const e = L[Math.floor(r() * L.length)]; if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); } await new Promise((x) => setTimeout(x, 6)); if (!document.querySelector('#main').children.length) v++; } while (document.querySelector('.dlg')) goBack(); return v; });
  ok(vides === 0, '250 appuis au hasard mélangés à Retour : aucun écran vide', vides);
  await ctx.close();

}
/* ---------- 2. Voix du téléphone ---------- */
async function voix(b) {
  let { p, ctx } = await page(b, { nom: 'voix' }); await onb(p);
  const barres = await p.evaluate(async () => { const o = [__n.barre]; for (const th of ['dark', 'light', 'auto']) { S.theme = th; applyTheme(); await new Promise((r) => setTimeout(r, 5)); o.push(__n.barre); } return o; });
  ok(barres.join() === 'DEFAULT,DARK,LIGHT,DEFAULT', 'heure et batterie du téléphone : couleur accordée à « Clair ou sombre »', barres);
  await parent(p, 'voice'); await p.waitForTimeout(150);
  let opts = await p.$$eval('select[data-pset=voice] option', (l) => l.map((x) => x.textContent));
  ok(opts.length === 5 && opts[0] === 'Automatique' && /^Voix 1 \(France\)$/.test(opts[1]) && /^Voix 3 \(France, avec Internet\)$/.test(opts[3]) && /^Voix 4 \(Canada\)$/.test(opts[4]), 'Android : les voix françaises du téléphone sont proposées, numérotées, avec leur pays', opts);
  await p.evaluate(() => { __n.said = []; }); await p.selectOption('select[data-pset=voice]', { index: 2 }); await p.waitForTimeout(80);
  let r = await p.evaluate(() => ({ v: P().voice, s: __n.said }));
  ok(r.v === 'fr-fr-x-vlf-local' && r.s.length === 1 && r.s[0][1] === 'fr-fr-x-vlf-local', 'voix choisie : retenue et essayée tout de suite', r);
  await p.evaluate(() => { closeLayer(); __n.said = []; say('Je veux de l’eau'); }); await p.waitForTimeout(60);
  ok((await p.evaluate(() => __n.said[0][1])) === 'fr-fr-x-vlf-local', 'les phrases sont dites avec la voix choisie');
  await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => { __n.said = []; say('Bonjour'); }); await p.waitForTimeout(60);
  ok((await p.evaluate(() => __n.said[0][1])) === 'fr-fr-x-vlf-local', 'après réouverture : même voix');
  /* une voix ajoutée au téléphone change les numéros : on garde la bonne */
  r = await p.evaluate(async () => { __n.voix.unshift({ voiceURI: 'aaa', name: 'x', lang: 'de-DE', localService: true }); await loadNativeVoices(); __n.said = []; say('Bonjour'); await new Promise((x) => setTimeout(x, 40)); return __n.said[0][1]; });
  ok(r === 'fr-fr-x-vlf-local', 'voix ajoutée au téléphone : la voix de l’enfant ne change pas', r);
  r = await p.evaluate(async () => { P().voice = 'fr-fr-x-frc-network'; __n.horsLigne = true; __n.said = []; let fini = 0; say('Bonjour', { onEnd: () => { fini++; } }); await new Promise((x) => setTimeout(x, 60)); return { s: __n.said, fini }; });
  ok(r.s.length === 1 && r.s[0][1] === null && r.fini === 1, 'voix en ligne sans Internet : la phrase est dite avec la voix habituelle', r);
  r = await p.evaluate(async () => { P().voice = ''; __n.essais = 0; __n.pret = 3; __n.said = []; say('Bonjour'); await new Promise((x) => setTimeout(x, 1600)); return __n.said; });
  ok(r.length === 1, 'moteur de voix pas encore prêt à l’ouverture : la phrase est dite un peu après, une seule fois', r);
  r = await p.evaluate(async () => { __n.essais = 0; __n.pret = 2; __n.said = []; say('Un'); say('Deux'); await new Promise((x) => setTimeout(x, 1600)); return __n.said.map((x) => x[0]); });
  ok(r.join() === 'Deux', 'deux phrases coup sur coup pendant ce temps : seule la dernière est dite', r);
  r = await p.evaluate(async () => { __n.langues = ['en']; __n.voix = __n.voix.filter((v) => /^en/.test(v.lang)); await loadNativeVoices(); say('Bonjour'); await new Promise((x) => setTimeout(x, 60)); return document.getElementById('toast').textContent; });
  ok(/Aucune voix pour cette langue/.test(r) && /Synthèse vocale/.test(r), 'aucune voix française : l’adulte est prévenu et sait quoi faire', r);
  await ctx.close();
  ({ p, ctx } = await page(b, { nom: 'ios', ios: true })); await onb(p); await parent(p, 'voice'); await p.waitForTimeout(120);
  opts = await p.$$eval('select[data-pset=voice] option', (l) => l.map((x) => x.textContent));
  ok(opts.join() === 'Automatique,Thomas (France),Amélie (Canada)', 'iPhone : vraies voix avec leur prénom', opts); await ctx.close();

}
/* ---------- 3. Sans micro : écrire ; partager le Bilan ---------- */
async function ecrire(b) {
  let { p, ctx } = await page(b, { nom: 'ecrire' }), r; await onb(p);
  ok(await p.evaluate(() => document.querySelector('[data-act=hear]').getAttribute('aria-label') === 'J’écris, l’appli montre'), 'appli installée sans module micro (même si le navigateur intégré en propose un) : le bouton annonce « J’écris, l’appli montre »');
  await p.click('[data-act=hear]'); await p.waitForTimeout(100);
  let txt = await p.evaluate(() => document.querySelector('.sheet-card').innerText);
  ok(/J’écris, l’appli montre/.test(txt) && !/micro|parler|Dites/i.test(txt) && !(await p.$('[data-act=listenMic]')), 'la fenêtre ne parle plus de micro', txt.split('\n').slice(0, 3));
  await p.fill('#listenIn', 'on va manger une pomme'); await p.press('#listenIn', 'Enter'); await p.waitForTimeout(120);
  ok((await p.$$('.lrow .cell')).length >= 2, 'phrase écrite : montrée en images'); await p.evaluate(() => closeLayer()); await p.waitForTimeout(100);
  await p.evaluate(() => { logIt('say', { x: 'Je veux de l’eau' }); logIt('say', { x: 'Je veux de l’eau' }); logIt('feel', { e: 'content' }); logIt('feel', { e: 'inconnu' }); logIt('pain', { z: 'ventre', l: 3, pk: 'brule' }); logIt('pain', { z: 'zzz', l: 99 }); S.log.push({ t: Date.now(), p: 'autre', k: 'say', x: 'SECRET AUTRE' }); });
  await parent(p, 'report');
  ok(!(await p.$('[data-act=rprint]')) && !!(await p.$('[data-act=rshare]')), 'appli installée : « Partager le bilan » à la place d’« Imprimer »');
  await p.click('[data-act=rshare]'); await p.waitForTimeout(80);
  r = await p.evaluate(() => __n.share[0]);
  ok(/Léa/.test(r.text) && /Je veux de l’eau \(2\)/.test(r.text) && /ventre/.test(r.text) && /pas un avis médical/.test(r.text) && !/SECRET|undefined|null|NaN/.test(r.text), 'le Bilan partagé est complet, lisible, et ne contient que cette personne', r.text.split('\n'));
  await p.evaluate(() => { document.getElementById('toast').textContent = ''; __n.refus = 1; }); await p.click('[data-act=rshare]'); await p.waitForTimeout(80);
  ok((await p.textContent('#toast')) === '', 'partage annulé : aucun message d’erreur');
  await p.evaluate(() => { __n.refus = 0; __n.casse = 1; }); await p.click('[data-act=rshare]'); await p.waitForTimeout(80);
  ok(/pas marché/.test(await p.textContent('#toast')), 'partage impossible : message'); await ctx.close();
  ({ p, ctx } = await page(b, { nom: 'web', natif: false })); await onb(p); await parent(p, 'report');
  ok(await p.evaluate(() => canListen()), 'sur le site : le micro est toujours proposé'); ok(!!(await p.$('[data-act=rprint]')) && !(await p.$('[data-act=rshare]')), 'sur le site : « Imprimer le bilan » comme avant'); await ctx.close();
  ({ p, ctx } = await page(b, { nom: 'en', loc: 'en-US' })); await onb(p); await parent(p, 'report'); await p.click('[data-act=rshare]'); await p.waitForTimeout(80);
  ok(/Report · Léa/.test(await p.evaluate(() => __n.share[0].text)) && /not medical advice/.test(await p.evaluate(() => __n.share[0].text)), 'anglais : bilan partagé en anglais');
  await p.evaluate(() => { closeLayer(); }); await p.waitForTimeout(100); await ret(p); ok(/Press Back again/.test(await p.textContent('#toast')), 'anglais : message du bouton Retour'); await ctx.close();

}
/* ---------- 4. Sauvegarde piégée : chaque champ, un groupe à la fois, sans CSP ---------- */
async function piege(b, part, parts) {
  const { p, ctx } = await page(b, { nom: 'piège', sansCSP: true }); await onb(p, 5);
  await p.evaluate(async () => {
    const q = P(), X = '"><img src=x onerror="window.__x=(window.__x||0)+1">';
    q.custom.push({ id: 'u_a', custom: 1, cat: 'food', k: 'food', ic: 'pomme', fr: { w: 'compote', g: 'f', a: 'part' } }, { id: 'u_b', custom: 1, cat: 'f_a', k: 'verb', ic: 'jouer', fr: { inf: 'sauter', w: 'sauter' } });
    q.folders.push({ id: 'f_a', name: 'Foot', ic: 'ballon', col: 'green' }); q.emoCustom.push({ id: 'ue_a', w: 'Zen', say: 'Je suis zen' }); q.emos.push('ue_a'); q.needCustom.push({ id: 'un_a', w: 'Câlin', say: 'Je veux un câlin' }); q.needs.push('un_a');
    q.coreCustom.push({ id: 'cc_a', w: 'Viens', say: 'Viens', ic: 'etoile' }); q.core.push('cc_a', 'w:u_a'); q.askSaved.push({ id: 'q_a', q: 'On sort ?', ids: ['pomme'], set: 'words', ctx: 'want' }); q.favs.push('Je veux jouer'); q.pron.McDo = 'Mac Do'; q.coreSay.oui = 'Oui oui'; q.catName.food = 'Miam'; q.icons.pomme = 'poire'; q.order.food = ['pomme', 'eau']; q.homeOrder = ['food', 'f_a']; q.catHidden = { play: 1 }; q.usage = { eau: 3 }; timerCfg(); q.learn.items['w:eau'] = { n: 3, b: 3, t: Date.now(), due: 0 }; q.learn.sessions.push({ t: Date.now(), dur: 60, n: 4, ok: 3, hint: 1, model: 0, sk: { see: [3, 4] }, lvl: 1, words: ['eau'] });
    q.media.pomme = { photo: 'ph:x' }; q.dayDone = { d: '2026-12-21', ids: [] };
    ['say', 'feel', 'pain'].forEach((k) => logIt(k, { x: 'phrase', e: 'content', z: 'ventre', l: 2, pk: 'brule', ps: 'now' }));
    window.__base = JSON.stringify(S); window.__X = X;
  });
  const groupes = await p.evaluate(() => Object.keys(JSON.parse(window.__base).profiles[0]).map((k) => 'p.' + k).concat(Object.keys(JSON.parse(window.__base)).filter((k) => k !== 'profiles').map((k) => 's.' + k)));
  const total = groupes.length; groupes.splice(0, total, ...groupes.filter((g, i) => i % parts === part));
  const pieges = await p.evaluate(async (groupes) => {
    const X = window.__X, out = { exec: [], casse: [], n: 0 };
    /* tout remplacer dans une valeur : textes, nombres, noms des champs */
    const empoisonne = (v, cles) => (Array.isArray(v) ? v.map((x) => empoisonne(x, cles)).concat([X]) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [cles ? k + X : k, empoisonne(x, cles)])) : typeof v === 'boolean' ? v : X);
    /* seulement les textes libres et les identifiants, structure gardée : le cas le plus réaliste */
    const suffixe = (v) => (Array.isArray(v) ? v.map(suffixe) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, suffixe(x)])) : typeof v === 'string' ? v + X : v);
    const visite = () => {
      closeLayer(true); U.edit = false; U.L = null; U.unlockUntil = Date.now() + 1e9;
      for (const ed of [false, true]) { for (const tb of TABS) { U.tab = tb; U.cat = 'home'; U.edit = ed && tb !== 'learn' && tb !== 'write'; render(); if (tb === 'talk') for (const c of ['food', 'f_a', 'people', 'saved', ...P().folders.map((f) => f.id)]) { U.cat = c; render(); } if (tb === 'feel') for (const s of ['need', 'feel']) { U.feelSeg = s; render(); } } }
      U.edit = false; U.tab = 'learn'; ACT.lbook(); U.L = null; for (const a of LACTS[LLV()]) { lStart(a); U.L = null; } lStats(P()); lCanDo(P()); lReady(P());
      openParent(); for (const [k] of PSEC) { U.psec = k; if (k === 'words') for (const c of ['food', 'f_a', 'core']) { U.pcat = c; renderParent(); } renderParent(); } U.psec = 'kids'; U.editProfile = P().id; renderParent(); U.editProfile = null; reportText();
      const f = [() => appearanceSheet(), () => bankSheet('emo')(), () => bankSheet('need')(), () => corePickSheet(null)()];
      P().custom.forEach((w) => f.push(wordSheet(w.id))); P().emos.forEach((i) => f.push(listSheet('emo', i))); P().needs.forEach((i) => f.push(listSheet('need', i))); P().core.forEach((i) => f.push(coreSheet(i))); P().folders.forEach((i) => f.push(folderSheet(i.id))); P().day.forEach((i) => f.push(daySheet(i.id))); quickList().forEach((q) => f.push(quickSheet(q.id)));
      f.forEach((g) => openSheet(g)); ACT.timer && ACT.timer(); closeLayer(true);
      P().custom.forEach((w) => tapWord(w.id)); U.toks = [];
    };
    for (const g of groupes) for (const [mode, fn] of [['tout', (v) => empoisonne(v, false)], ['noms des champs', (v) => empoisonne(v, true)], ['textes', suffixe]]) {
      const s = JSON.parse(window.__base), o = g[0] === 'p' ? s.profiles[0] : s, k = g.slice(2);
      o[k] = fn(o[k]); window.__x = 0; out.n++;
      const st = cleanState(s); if (!st) { out.casse.push(g + ' ' + mode + ' : refusée'); continue; }
      S = st; try { visite(); } catch (e) { out.casse.push(g + ' ' + mode + ' : ' + e.message); }
      await new Promise((r) => setTimeout(r, 25)); if (window.__x) out.exec.push(g + ' ' + mode);
    }
    S = cleanState(JSON.parse(window.__base)); closeLayer(true); render();
    /* contrôle : le piège marche bien quand on l'écrit tel quel dans la page */
    window.__x = 0; const d = document.createElement('div'); d.innerHTML = '<b title="' + X + '"></b>'; document.body.appendChild(d); await new Promise((r) => setTimeout(r, 60)); out.temoin = window.__x; d.remove();
    return out;
  }, groupes);
  await ctx.close(); return pieges;
}
(async () => {
  const b = await chromium.launch(), N = 3;
  const [L] = await Promise.all([Promise.all(Array.from({ length: N }, (x, i) => piege(b, i, N))), retour(b).then(() => ecrire(b)), voix(b)]);
  const n = L.reduce((s, x) => s + x.n, 0), exec = L.flatMap((x) => x.exec), casse = L.flatMap((x) => x.casse);
  ok(L.every((x) => x.temoin === 1), 'contrôle : le piège s’exécute bien s’il est écrit tel quel dans la page (sans CSP)');
  ok(n > 150 && !exec.length, 'sauvegarde piégée : ' + n + ' variantes, aucun code exécuté sur aucun écran', exec);
  ok(!casse.length, 'et aucun écran ne plante avec ces données', casse.slice(0, 12));
  ok(!errs.length, 'aucune erreur console', errs.slice(0, 6));
  await b.close();
})().catch((e) => { console.log('ÉCHEC exception ' + e.message.split('\n')[0] + ' ' + (e.stack || '').split('\n')[1]); process.exit(1); });
