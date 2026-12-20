/* 4.18 : le micro de « Je parle, l'appli montre » s'arrête tout seul, s'arrête quand on quitte l'appli,
   prend toute la phrase et la meilleure version entendue ; l'appli comprend plus de phrases (FR, EN).
   Un vrai micro ne peut pas être testé ici : on remplace la reconnaissance vocale du navigateur par un faux micro
   qui « entend » ce que le test lui dicte. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
const FAKE = () => {
  /* Faux micro réaliste : il met un peu de temps à s'éteindre (__endDelay) ; tant qu'un micro est allumé, un autre ne peut pas
     démarrer (__busy, comme sur téléphone) ; il peut rater son démarrage (__failNext) ou rester bloqué (__noStart) */
  window.__recs = []; window.__endDelay = 0; window.__busy = false; window.__failNext = 0; window.__noStart = 0; window.__cancels = 0;
  const live = () => window.__recs.filter((r) => r.started && !r.ended);
  class FakeRec {
    constructor() { this.started = this.stopped = this.aborted = this.ended = false; window.__recs.push(this); }
    start() {
      if (this.started) throw new Error('already started');
      if (window.__noStart > 0) { window.__noStart--; this.started = true; this.dead = true; return; }
      const busy = window.__busy && live().length > 0;
      this.started = true;
      if (busy || window.__failNext > 0) {
        if (!busy) window.__failNext--;
        this.failed = busy ? 'audio-capture' : 'aborted';
        setTimeout(() => { if (this.onerror) this.onerror({ error: this.failed }); this.finish(); }, 20);
        return;
      }
      setTimeout(() => { if (this.onstart) this.onstart(); if (this.onaudiostart) this.onaudiostart(); }, 10);
    }
    finish() { if (this.ended) return; this.ended = true; if (this.onend) this.onend(); }
    stop() { this.stopped = true; setTimeout(() => this.finish(), window.__endDelay); }
    abort() { this.aborted = true; setTimeout(() => this.finish(), window.__endDelay); }
    emit(list) {
      const results = list.map((r) => { const a = r.alts.map((t) => ({ transcript: t, confidence: 0.9 })); a.isFinal = !!r.fin; return a; });
      if (this.onresult) this.onresult({ results, resultIndex: 0 });
    }
    err(e) { if (this.onerror) this.onerror({ error: e }); }
  }
  window.SpeechRecognition = FakeRec; window.webkitSpeechRecognition = FakeRec;
  if (window.speechSynthesis) { const c = speechSynthesis.cancel.bind(speechSynthesis); speechSynthesis.cancel = () => { window.__cancels++; c(); }; }
};
async function start(b, vp, cs, lang, plugin) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: cs, locale: 'fr-FR' });
  await ctx.addInitScript(FAKE);
  if (plugin) await ctx.addInitScript(() => {
    window.__pl = { calls: [], stops: 0, resolve: null };
    window.Capacitor = { Plugins: { SpeechRecognition: {
      requestPermissions: () => Promise.resolve({ speechRecognition: 'granted' }),
      start: (o) => { window.__pl.calls.push(o); return new Promise((res) => { window.__pl.resolve = res; }); },
      stop: () => { window.__pl.stops++; return Promise.resolve(); }
    } } };
  });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  if (lang) await p.evaluate((l) => { P().lang = l; U.lidx = null; render(); }, lang);
  return { p, errs };
}
const parse = (p, s) => p.evaluate((x) => listenParse(x).map((r) => (r.unk ? '?' + r.unk : r.id)).join(' '), s);
const openHear = async (p) => { await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150); };
/* force : le bouton « J’écoute… » pulse, Playwright attendrait qu’il soit immobile */
const tapMic = async (p) => { await p.click('.listen-mic', { force: true }); await p.waitForTimeout(80); };
const last = (p) => p.evaluate(() => { const r = window.__recs[window.__recs.length - 1]; return r && { started: r.started, off: r.aborted || r.stopped, cont: r.continuous, interim: r.interimResults, alts: r.maxAlternatives, lang: r.lang }; });
const nRecs = (p) => p.evaluate(() => window.__recs.length);
const emit = (p, list) => p.evaluate((l) => window.__recs[window.__recs.length - 1].emit(l), list);
const micOn = (p) => p.evaluate(() => !!(U.rec || U.recPl) || !!(U.listen && U.listen.on));
const btnOn = (p) => p.evaluate(() => { const b = document.querySelector('.listen-mic'); return !!b && b.classList.contains('on'); });
const tiles = (p) => p.$$eval('.lrow .cell .lbl', (a) => a.map((x) => x.textContent.trim()));
const toastTxt = (p) => p.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('show') ? t.textContent : ''; });
const hide = (p) => p.evaluate(() => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange'));
  delete document.hidden;
});

/* Phrases au hasard : mots du vocabulaire mêlés de petits mots. Chaque mot connu doit être reconnu (aucune case « mot inconnu »).
   node tests/t418.js [graine] : tests/repete.js donne une nouvelle graine à chaque tour. */
const SEED = +(process.argv[2] || 7);
async function auHasard(p, lang) {
  const bad = await p.evaluate((seed) => {
    let s = seed >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const ws = WORDS.filter((w) => w.cat !== 'small' && wordOk(w) && label(w)), fill = LSKIP[UIL()].split(' '), out = [];
    for (let n = 0; n < 400; n++) {
      const parts = [];
      for (let i = 0, k = 1 + Math.floor(rnd() * 5); i < k; i++) { if (rnd() < 0.4) parts.push(fill[Math.floor(rnd() * fill.length)]); parts.push(label(ws[Math.floor(rnd() * ws.length)])); }
      const txt = parts.join(' ');
      let r; try { r = listenParse(txt); } catch (e) { out.push(txt + ' : ' + e.message); continue; }
      if (r.some((x) => x.unk) || r.some((x) => x.id && !x.id.startsWith('core:') && !word(x.id))) out.push(txt + ' → ' + r.map((x) => (x.unk ? '?' + x.unk : x.id)).join(' '));
    }
    return out;
  }, SEED);
  ok(!bad.length, lang + ' : 400 phrases au hasard (graine ' + SEED + '), chaque mot connu reconnu', bad.slice(0, 6));
}

(async () => {
  const b = await chromium.launch();
  let { p, errs } = await start(b, { width: 390, height: 844 }, 'light');

  /* 1. Réglages du micro */
  await openHear(p); await tapMic(p);
  let r = await last(p);
  ok(r && r.started && r.cont === false && r.interim === true && r.alts === 5 && r.lang === 'fr-FR', 'micro : une phrase (pas continu), texte en direct, 5 versions, français', r);
  ok(await btnOn(p), 'bouton « J’écoute… » allumé');

  /* 2. Texte en direct, puis fin de phrase : le micro s'arrête tout seul et la meilleure version est gardée */
  await emit(p, [{ fin: false, alts: ['on va au'] }]);
  ok(await p.inputValue('#listenIn') === 'on va au', 'ce qui est entendu s’écrit pendant qu’on parle', await p.inputValue('#listenIn'));
  ok(await micOn(p), 'pendant la phrase, le micro écoute encore');
  await emit(p, [{ fin: true, alts: ['on va au part après le goûté', 'on va au parc après le goûter'] }]);
  await p.waitForTimeout(80);
  r = await last(p);
  ok(r.off && !(await micOn(p)) && !(await btnOn(p)), 'phrase finie : le micro s’arrête tout seul, le bouton s’éteint', r);
  let tl = await tiles(p);
  ok(tl.join(' ') === 'on aller parc après goûter', 'la version la mieux comprise est gardée (parc, goûter)', tl);
  await p.screenshot({ path: OUT + 't418-tel-clair.png' });

  /* 2b. Refaire une phrase, plusieurs fois de suite (retour du 18/12 : « la 2e phrase n'y arrive pas »).
     Faux micro comme sur téléphone : lent à s'éteindre, et un nouveau micro ne démarre pas tant que l'ancien est allumé. */
  await p.evaluate(() => { window.__endDelay = 400; window.__busy = true; });
  const PH = [['On va au parc', 'parc'], ['Maman arrive bientôt', 'Maman'], ['Tu veux de l’eau ?', 'eau'], ['On va manger des pâtes', 'pâtes']];
  for (let k = 0; k < PH.length; k++) {
    await tapMic(p);
    await p.waitForTimeout(k ? 600 : 50); /* le temps que l'ancien micro s'éteigne et que le nouveau démarre */
    const n0 = await nRecs(p);
    await emit(p, [{ fin: true, alts: [PH[k][0]] }]); await p.waitForTimeout(60);
    tl = await tiles(p);
    ok(tl.some((x) => x.includes(PH[k][1])) && !(await micOn(p)), 'phrase ' + (k + 1) + ' de suite au micro : « ' + PH[k][0] + ' »', tl);
    const fails = await p.evaluate(() => window.__recs.filter((r) => r.failed).length);
    ok(!fails && !/entendu|répond|micro|internet/.test(await toastTxt(p)), 'phrase ' + (k + 1) + ' : aucun micro raté, aucun message d’erreur', { fails, n0, toast: await toastTxt(p) });
  }
  /* Toucher le micro aussitôt après une phrase (l'ancien n'est pas encore éteint) : on attend, puis il démarre */
  await tapMic(p); await p.waitForTimeout(600); await emit(p, [{ fin: true, alts: ['on va au parc'] }]);
  await tapMic(p);
  ok(await btnOn(p), 'micro retouché tout de suite : il attend que l’ancien soit éteint, bouton allumé');
  await p.waitForTimeout(600);
  r = await last(p);
  ok(r.started && !r.off && !(await p.evaluate(() => window.__recs[window.__recs.length - 1].failed)), 'puis il démarre bien', r);
  await emit(p, [{ fin: true, alts: ['les chaussures'] }]); await p.waitForTimeout(60);
  ok((await tiles(p)).includes('chaussures'), 'et la nouvelle phrase s’affiche', await tiles(p));
  /* Après que l'appli a parlé (bouton « Dire ») : la voix est coupée avant d'écouter */
  const c0 = await p.evaluate(() => window.__cancels);
  await p.click('[data-act=listenSay]'); await p.waitForTimeout(100);
  await tapMic(p); await p.waitForTimeout(600);
  ok(await p.evaluate(() => window.__cancels) > c0 && (await last(p)).started, 'après « Dire » : la voix est coupée, le micro démarre');
  await emit(p, [{ fin: true, alts: ['un gâteau'] }]); await p.waitForTimeout(60);
  ok((await tiles(p)).some((x) => /gâteau/.test(x)), 'et la phrase s’affiche', await tiles(p));
  /* Le micro rate son démarrage une fois : l'appli réessaie toute seule */
  await p.evaluate(() => { window.__endDelay = 0; window.__busy = false; window.__failNext = 1; });
  await p.waitForTimeout(500); /* l'ancien micro (lent) finit de s'éteindre */
  let n0 = await nRecs(p);
  await tapMic(p); await p.waitForTimeout(200);
  ok(await nRecs(p) === n0 + 2 && (await last(p)).started && await micOn(p), 'micro raté une fois : nouvel essai automatique', { avant: n0, apres: await nRecs(p) });
  await emit(p, [{ fin: true, alts: ['le chat'] }]); await p.waitForTimeout(60);
  ok((await tiles(p)).includes('chat') && !/entendu|répond|micro/.test(await toastTxt(p)), 'et la phrase s’affiche, sans message d’erreur', await tiles(p));
  /* Il rate deux fois : arrêt et message avec le code de l'erreur (pour comprendre sur un téléphone précis) */
  await p.evaluate(() => { window.__failNext = 2; });
  await tapMic(p); await p.waitForTimeout(250);
  ok(!(await micOn(p)) && /\(aborted\)/.test(await toastTxt(p)), 'raté deux fois : micro arrêté, message avec le code', await toastTxt(p));
  /* Il ne donne aucun signe de vie : nouvel essai, puis message « le micro ne répond pas » */
  await p.evaluate(() => { MIC.quick = 200; window.__noStart = 2; });
  await tapMic(p); await p.waitForTimeout(1800);
  ok(!(await micOn(p)) && /ne répond pas/.test(await toastTxt(p)), 'micro bloqué : arrêt et message « Le micro ne répond pas »', await toastTxt(p));
  await p.evaluate(() => { MIC.quick = 2000; window.__noStart = 0; });
  await p.waitForTimeout(2100);
  /* Quitter l'appli pendant que le micro attend l'ancien : il ne se rallume pas en arrière-plan */
  await p.evaluate(() => { window.__endDelay = 500; window.__busy = true; });
  await tapMic(p); await p.waitForTimeout(100); await emit(p, [{ fin: true, alts: ['on va au parc'] }]);
  await tapMic(p); n0 = await nRecs(p);
  await hide(p); await p.waitForTimeout(700);
  ok(await nRecs(p) === n0 && !(await micOn(p)) && !(await btnOn(p)), 'appli quittée pendant l’attente : le micro ne se rallume pas', { avant: n0, apres: await nRecs(p) });
  await p.evaluate(() => { window.__endDelay = 0; window.__busy = false; });
  await p.waitForTimeout(100);

  /* 3. Toute la phrase, même en plusieurs morceaux (avant : seulement le premier morceau) */
  await tapMic(p);
  await emit(p, [{ fin: true, alts: ['Ce soir on mangera'] }, { fin: true, alts: ['des pâtes chez mamie'] }]);
  await p.waitForTimeout(80);
  tl = await tiles(p);
  ok(tl.length >= 4 && tl.includes('Mamie') && tl.some((x) => /pâtes/.test(x)), 'phrase en deux morceaux : tout est montré', tl);

  /* 4. Silence après quelques mots (iPhone : pas de « fin de phrase ») : arrêt après une courte pause */
  await p.evaluate(() => { MIC.pause = 300; });
  await tapMic(p);
  await emit(p, [{ fin: false, alts: ['tu veux de l’eau'] }]);
  await p.waitForTimeout(500);
  ok(!(await micOn(p)) && (await last(p)).off, 'silence après la phrase : le micro s’arrête', await last(p));
  tl = await tiles(p);
  ok(tl.some((x) => /eau/.test(x)), 'et la phrase entendue est montrée', tl);

  /* 5. Personne ne parle : arrêt et message */
  await p.evaluate(() => { MIC.quiet = 300; });
  await tapMic(p); await p.waitForTimeout(450);
  ok(!(await micOn(p)) && (await last(p)).off, 'personne ne parle : le micro s’arrête', await last(p));
  ok(/Je n’ai pas entendu/.test(await toastTxt(p)), 'message « Je n’ai pas entendu »', await toastTxt(p));

  /* 6. Durée maximum, même si on parle sans s'arrêter */
  await p.evaluate(() => { MIC.max = 600; MIC.pause = 5000; MIC.quiet = 5000; });
  await tapMic(p);
  for (let i = 0; i < 9; i++) { await emit(p, [{ fin: false, alts: ['on va au parc ' + 'et '.repeat(i)] }]); await p.waitForTimeout(100); }
  await p.waitForTimeout(100);
  ok(!(await micOn(p)) && (await last(p)).off, 'au bout de la durée maximum, le micro s’arrête', await last(p));
  await p.evaluate(() => { MIC.max = 20000; MIC.pause = 1500; MIC.quiet = 8000; });

  /* 7. Toucher le bouton pendant l'écoute : arrêt, et ce qui a été entendu est montré */
  await tapMic(p);
  await emit(p, [{ fin: false, alts: ['on va à la piscine'] }]);
  await tapMic(p);
  ok(!(await micOn(p)) && (await last(p)).off, 'toucher « J’écoute… » arrête le micro', [await micOn(p), await last(p), await p.evaluate(() => window.__recs.length)]);
  tl = await tiles(p);
  ok(tl.includes('piscine'), 'et montre ce qui a été entendu', tl);

  /* 8. Quitter l'appli (écran éteint, autre appli) : le micro s'arrête */
  await tapMic(p);
  ok(await micOn(p), 'micro rallumé');
  await hide(p); await p.waitForTimeout(50);
  ok(!(await micOn(p)) && (await last(p)).off && !(await btnOn(p)), 'appli quittée : le micro s’arrête, le bouton s’éteint', await last(p));
  await tapMic(p);
  await p.evaluate(() => dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(50);
  ok(!(await micOn(p)) && (await last(p)).off, 'page fermée : le micro s’arrête');
  await tapMic(p);
  await p.evaluate(() => document.dispatchEvent(new Event('pause'))); await p.waitForTimeout(50);
  ok(!(await micOn(p)) && (await last(p)).off, 'appli installée mise en arrière-plan : le micro s’arrête');

  /* 9. Fermer la fenêtre « Je parle » : le micro s'arrête */
  await tapMic(p);
  await p.click('.sheet-head [data-act=closeLayer]'); await p.waitForTimeout(100);
  ok(!(await micOn(p)) && (await last(p)).off, 'fenêtre fermée : le micro s’arrête');

  /* 10. Erreurs : pas d'internet, micro refusé */
  await openHear(p); await tapMic(p);
  await p.evaluate(() => window.__recs[window.__recs.length - 1].err('network')); await p.waitForTimeout(50);
  ok(/internet/.test(await toastTxt(p)) && !(await micOn(p)), 'pas de connexion : message clair, micro arrêté', await toastTxt(p));
  await tapMic(p);
  await p.evaluate(() => window.__recs[window.__recs.length - 1].err('not-allowed')); await p.waitForTimeout(50);
  ok(/refusé/.test(await toastTxt(p)) && !(await micOn(p)), 'micro refusé : message, micro arrêté', await toastTxt(p));

  /* 11. Écrire la phrase pendant que le micro écoute : le micro s'arrête */
  await tapMic(p);
  await p.fill('#listenIn', 'Maman arrive'); await p.click('[data-form=listen] button[type=submit]'); await p.waitForTimeout(80);
  ok(!(await micOn(p)) && (await last(p)).off, 'phrase écrite et montrée : le micro s’arrête');
  ok(!errs.length, 'aucune erreur (téléphone, clair)', errs);

  /* 12. Micro de « Questions » : il s'arrête après la question et quand on quitte l'appli */
  await p.click('.sheet-head [data-act=closeLayer]'); await p.waitForTimeout(80);
  await p.evaluate(() => { P().tabs = ['talk', 'learn', 'body', 'feel', 'ask']; render(); });
  await p.click('[data-act=tab][data-tab=ask]'); await p.waitForTimeout(150);
  if (await p.$('.mic[data-act=listen]')) {
    await p.click('.mic[data-act=listen]'); await p.waitForTimeout(50);
    r = await last(p);
    ok(r.started && r.cont === false, 'Questions : micro allumé, une seule question', r);
    await emit(p, [{ fin: true, alts: ['Tu veux de l’eau ou du jus ?'] }]); await p.waitForTimeout(80);
    ok((await last(p)).off && !(await p.evaluate(() => U.listening)), 'Questions : après la question, le micro s’arrête');
    ok(await p.evaluate(() => U.ask.q) === 'Tu veux de l’eau ou du jus ?', 'Questions : la question est reprise', await p.evaluate(() => U.ask.q));
    await p.click('.mic[data-act=listen]'); await p.waitForTimeout(50);
    await hide(p); await p.waitForTimeout(50);
    ok((await last(p)).off && !(await p.evaluate(() => U.listening)), 'Questions : appli quittée, le micro s’arrête');
    await p.evaluate(() => { window.__endDelay = 400; window.__busy = true; });
    const f0 = await p.evaluate(() => window.__recs.filter((x) => x.failed).length);
    for (const qq of ['Tu as faim ?', 'Tu veux jouer ?']) {
      await p.click('.mic[data-act=listen]', { force: true }); await p.waitForTimeout(600);
      await emit(p, [{ fin: true, alts: [qq] }]); await p.waitForTimeout(80);
      ok(await p.evaluate(() => U.ask.q) === qq && (await p.evaluate(() => window.__recs.filter((x) => x.failed).length)) === f0, 'Questions : « ' + qq + ' » au micro, l’une après l’autre', await p.evaluate(() => U.ask.q));
    }
    await p.evaluate(() => { window.__endDelay = 0; window.__busy = false; });
  } else ok(false, 'Questions : bouton micro trouvé');
  ok(!errs.length, 'aucune erreur (Questions)', errs);
  await p.context().close();

  /* 13. Phrases : plus de formes comprises (futur, imparfait, conditionnel), petits mots passés, synonymes */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light'));
  const FR = [
    ['Ce soir on mangera des pâtes', 'aujourdhui on manger pates'],
    ['Demain on ira chez mamie', 'demain on aller mamie'],
    ['On allait au parc mais il pleut', 'on aller parc mais pluie'],
    ['Nous mangions des frites', 'nous manger frites'],
    ['Je voudrais un gâteau', 'je sm_vouloir gateau'],
    ["C'est l'heure d'aller au lit", 'coucher'],
    ['Il lit un livre', 'il lire livre'],
    ['Est-ce que tu as mal quelque part ?', 'tu core:mal'],
    ['Tu veux jouer avec moi ?', 'tu sm_vouloir jouer'],
    ['Range tes jouets s’il te plaît', 'ranger jouer svp'],
    ['Brosse-toi les dents', 'brosser'],
    ['Il faut te laver les mains', 'mains'],
    ['On va prendre le bain', 'on bain'],
    ['Tu veux du jus ou du lait ?', 'tu sm_vouloir jus lait'],
    ['Où est ton doudou ?', 'ou doudou'],
    ["Je n'ai plus faim", 'je sm_pas faim'],
    ['Je suis fier de toi', 'je fier'],
    ['Je t’aime mon chéri', 'jetaime'],
    ['Le bus arrive', 'bus ?arrive'], /* « bus » est un mot de l'appli depuis 4.27 */
    ['On va au parc après le goûter', 'on aller parc apres gouter'],
  ];
  for (const [s, want] of FR) { const got = await parse(p, s); ok(got === want, '« ' + s + ' »', got); }
  await auHasard(p, 'fr');
  await openHear(p); await tapMic(p);
  ok((await last(p)).lang === 'fr-FR', 'profil français : le micro écoute en français');
  await p.context().close();

  ({ p, errs } = await start(b, { width: 1024, height: 768 }, 'dark', 'en-US'));
  const EN = [
    ['Wash your hands before eating', 'mains ?before manger'],
    ['Brush your teeth', 'brosser'],
    ['Tonight we\'ll have pasta', 'aujourdhui on sm_avoir pates'],
    ['She played with the ball', 'elle jouer ballon'],
    ['Does it hurt anywhere?', 'core:mal'],
    ["It's time to go to bed", 'coucher'],
    ['Daddy is coming soon', 'papa ?coming apres'],
    ['Please tidy up your toys', 'svp ranger jouer'],
    ["We're gonna eat", 'on manger'],
    ['I wanna play', 'je sm_vouloir jouer'],
    ['Do you want juice or milk?', 'tu sm_vouloir jus lait'],
    ["I can't find it", 'je sm_pas ?find'],
    ["We're going to the park after snack", 'on aller parc apres gouter'],
  ];
  for (const [s, want] of EN) { const got = await parse(p, s); ok(got === want, 'anglais « ' + s + ' »', got); }
  await auHasard(p, 'en-US');
  await openHear(p); await tapMic(p);
  ok((await last(p)).lang === 'en-US', 'profil anglais : le micro écoute en anglais (en-US)');
  await emit(p, [{ fin: false, alts: ['Do you want'] }]);
  await p.screenshot({ path: OUT + 't418-tablette-sombre-ecoute.png' });
  await emit(p, [{ fin: true, alts: ['Do you want some water', 'Do you want some daughter'] }]); await p.waitForTimeout(80);
  tl = await tiles(p);
  ok(tl.length === 3 && tl.includes('water') && !(await micOn(p)), 'anglais : phrase montrée, micro arrêté', tl);
  await p.screenshot({ path: OUT + 't418-tablette-sombre.png' });
  ok(!errs.length, 'aucune erreur (tablette, sombre, anglais)', errs);
  await p.context().close();

  /* 14. Appli installée : module de reconnaissance (simulé), 5 versions, arrêt en quittant l'appli */
  ({ p, errs } = await start(b, { width: 390, height: 844 }, 'light', 'en-GB', true));
  await openHear(p); await tapMic(p); await p.waitForTimeout(50);
  const call = await p.evaluate(() => window.__pl.calls[0]);
  ok(call && call.maxResults === 5 && call.language === 'en-GB', 'appli installée : 5 versions, anglais (UK)', call);
  await p.evaluate(() => window.__pl.resolve({ matches: ['we are going to the pork', 'we are going to the park'] })); await p.waitForTimeout(80);
  tl = await tiles(p);
  ok(tl.includes('park') && !(await micOn(p)), 'appli installée : meilleure version gardée, micro arrêté', tl);
  await tapMic(p); await p.waitForTimeout(50);
  await hide(p); await p.waitForTimeout(50);
  ok(await p.evaluate(() => window.__pl.stops) >= 1 && !(await micOn(p)), 'appli installée quittée : le module micro est arrêté', await p.evaluate(() => window.__pl.stops));
  await p.evaluate(() => window.__pl.resolve({ matches: ['too late'] })); await p.waitForTimeout(50);
  ok(!(await tiles(p)).includes('late') && !(await p.inputValue('#listenIn')).includes('too late'), 'un résultat qui arrive après l’arrêt est ignoré');
  ok(!errs.length, 'aucune erreur (appli installée simulée)', errs);
  await b.close();
})();
