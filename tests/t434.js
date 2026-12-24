/* 4.34 : le micro de « Je parle » et de Questions dans l'appli installée (Android, iPhone).
   Le module @capgo/capacitor-speech-recognition est imité d'après son code source (événements, numéros d'écoute, refus).
   Limite : aucun vrai micro ni vrai téléphone ici. */
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL_ = 'http://localhost:8765/ensemble/', errs = [];
const NATIF = (o) => {
  const L = {}, N = window.__m = { L, starts: [], stops: 0, forces: 0, demandes: 0, perm: o.perm || 'granted', reponse: o.reponse || 'granted', sid: 0, etat: 'IDLE', muet: 0, lent: 60 };
  const emit = (n, e) => (L[n] || []).forEach((f) => f(e));
  const fin = (sid, reason, code) => { if (N.etat === 'IDLE' || sid !== N.sid) return; N.etat = 'IDLE'; emit('listeningState', { state: 'stoppingListening', sessionId: sid, reason }); emit('listeningState', { state: 'stopped', status: 'stopped', sessionId: sid, reason, errorCode: code }); };
  N.entend = (m) => emit('partialResults', { matches: m });
  N.fin = (m) => { const s = N.sid; if (m) N.entend(m); setTimeout(() => fin(s, 'results'), 5); };
  N.erreur = (code) => { const s = N.sid; emit('error', { code, message: code, sessionId: s }); setTimeout(() => fin(s, 'error', code), 5); };
  N.vieux = () => emit('listeningState', { state: 'stopped', status: 'stopped', sessionId: N.sid - 1, reason: 'userStop' });
  window.JPAT_PAY_OFF = true; /* comme la version du Play Store pour le test gratuit */
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => (o.ios ? 'ios' : 'android'), Plugins: {
    TextToSpeech: { speak: async () => {}, stop: async () => {}, getSupportedVoices: async () => ({ voices: [] }) },
    App: { addListener: () => ({ remove() {} }), minimizeApp: async () => {} },
    SpeechRecognition: {
      addListener: (n, f) => { (L[n] = L[n] || []).push(f); return { remove() {} }; },
      available: async () => ({ available: !o.absent }),
      checkPermissions: async () => ({ speechRecognition: N.perm }),
      requestPermissions: async () => { N.demandes++; N.perm = N.reponse; return { speechRecognition: N.perm }; },
      start: async (x) => {
        N.starts.push(x);
        if (N.perm !== 'granted') throw new Error('Missing permission');
        if (N.etat !== 'IDLE') { N.refus = (N.refus || 0) + 1; throw new Error('Speech recognition is already running.'); }
        N.etat = 'STARTED'; const s = ++N.sid;
        emit('listeningState', { state: 'startingListening', sessionId: s, reason: 'userStart' });
        if (N.muet > 0) { N.muet--; return new Promise(() => {}); }
        setTimeout(() => { emit('listeningState', { state: 'started', status: 'started', sessionId: s, reason: 'userStart' }); emit('audioLevel', { level: 0.2 }); }, 10);
      },
      stop: async () => { N.stops++; const s = N.sid; setTimeout(() => fin(s, 'userStop'), N.lent); },
      forceStop: async () => { N.forces++; const s = N.sid; setTimeout(() => fin(s, 'forceStop'), 5); }
    } } };
};
const UA = 'Mozilla/5.0 (Linux; Android 15; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const UI_ = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
async function page(b, o = {}) {
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, colorScheme: o.cs || 'light', locale: o.loc || 'fr-FR', userAgent: o.ios ? UI_ : UA, serviceWorkers: 'block' });
  await ctx.addInitScript(NATIF, o);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.goto(URL_); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(400);
  return { p, ctx };
}
const m = (p, f, a) => p.evaluate(([f, a]) => { window.__m[f](a); }, [f, a]);
const w = (p, ms) => p.waitForTimeout(ms);
const ouvrir = async (p) => { await p.click('.home-head [data-act=hear]'); await w(p, 120); };
const appui = async (p, ms = 420) => { await p.click('.listen-mic', { force: true }); await w(p, ms); };
const accord = async (p) => { await p.click('.dlg [data-r="1"]'); await w(p, 420); };
const etat = (p) => p.evaluate(() => ({ on: !!(U.listen && U.listen.on), rec: !!U.rec, old: !!U.recOld, busy: NAT.busy, n: __m.starts.length, natif: __m.etat }));
const libre = (e) => !e.on && !e.rec && !e.busy && e.natif === 'IDLE';
const cases = (p) => p.$$eval('.lrow .cell .lbl', (a) => a.map((x) => x.textContent.trim()));
const msg = (p) => p.evaluate(() => { const t = document.querySelector('#toast'); return t.classList.contains('show') ? t.textContent : ''; });

async function parler(b, o, nom) {
  const { p, ctx } = await page(b, { ...o, perm: 'prompt' });
  ok(await p.evaluate(() => canListen() && document.querySelector('[data-act=hear]').getAttribute('aria-label') === t('hear')), nom + ' : le bouton micro est proposé');
  await ouvrir(p); await appui(p, 100);
  const d = await p.textContent('.dlg p').catch(() => '');
  ok(/Google/.test(d) && /Apple/.test(d) && /Internet|internet/.test(d) && (await etat(p)).n === 0, nom + ' : avant la 1re fois, l’appli explique ce que devient la voix, micro éteint', d);
  await p.screenshot({ path: __dirname + '/sortie/t434-accord-' + nom + '.png' });
  await p.click('.dlg [data-r="0"]'); await w(p, 100);
  ok((await etat(p)).n === 0 && await p.evaluate(() => __m.demandes === 0 && !S.dictOk), nom + ' : « Annuler » = rien n’est demandé ni écouté');
  await appui(p, 100); await accord(p);
  let e = await etat(p), s = await p.evaluate(() => __m.starts[0]);
  ok(e.on && e.n === 1 && await p.evaluate(() => __m.demandes === 1) && s.partialResults === true && s.popup === false && s.maxResults === 5 && s.language === (o.loc ? 'en-US' : 'fr-FR'), nom + ' : après l’accord et l’autorisation, le micro écoute, dans la bonne langue', s);
  const [x, y, z] = o.loc ? [['we are'], ['we are going to the pork', 'we are going to the park'], 'park'] : [['on va'], ['on va au part', 'on va au parc'], 'parc'];
  await m(p, 'entend', x); await w(p, 60);
  ok(await p.inputValue('#listenIn') === x[0] && (await etat(p)).on, nom + ' : le texte s’écrit pendant qu’on parle');
  await m(p, 'fin', y); await w(p, 150);
  ok((await cases(p)).some((c) => c.toLowerCase() === z) && libre(await etat(p)), nom + ' : la phrase s’affiche en images, meilleure version gardée, micro éteint', await cases(p));
  await p.screenshot({ path: __dirname + '/sortie/t434-images-' + nom + '.png' });
  for (let i = 0; i < 3; i++) { await appui(p); e = await etat(p); if (!e.on) break; await m(p, 'fin', o.loc ? ['i want an apple'] : ['je veux une pomme']); await w(p, 150); }
  ok(e.on && e.n === 5 - 1 && !(await p.$('.dlg')) && (await cases(p)).length >= 2 && libre(await etat(p)), nom + ' : trois autres phrases de suite, sans redemander l’accord', await etat(p));
  await ctx.close();
}
async function limites(b) {
  let { p, ctx } = await page(b); await p.evaluate(() => { S.dictOk = 1; }); await ouvrir(p);
  /* silence après la phrase (iPhone : le module ne s'arrête pas tout seul) */
  await appui(p); await m(p, 'entend', ['je veux manger']); await w(p, 1900);
  ok((await cases(p)).length >= 1 && libre(await etat(p)) && await p.evaluate(() => __m.stops >= 1), 'silence après la phrase : le micro s’arrête tout seul', await etat(p));
  await appui(p); await m(p, 'entend', ['on va au parc']); await appui(p, 200);
  ok((await cases(p)).length >= 1 && libre(await etat(p)), 'appui pour arrêter : la phrase déjà entendue est gardée');
  /* réappui pendant que le téléphone éteint encore le micro */
  await p.evaluate(() => { __m.lent = 700; }); await appui(p); await appui(p, 30); await appui(p, 1500);
  let e = await etat(p); ok(e.on && e.natif === 'STARTED' && !(await p.evaluate(() => __m.refus)), 'réappui trop rapide : on attend que l’ancien micro soit éteint, aucun refus', e);
  await m(p, 'vieux'); await w(p, 50); ok((await etat(p)).on, 'une nouvelle en retard de l’ancienne écoute ne coupe pas la nouvelle');
  await p.evaluate(() => { __m.lent = 60; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await w(p, 200);
  ok(libre(await etat(p)), 'appli quittée : micro coupé', await etat(p));
  await appui(p); await p.evaluate(() => closeLayer()); await w(p, 200); ok(libre(await etat(p)), 'fenêtre fermée : micro coupé'); await ouvrir(p);
  await p.evaluate(() => { __m.muet = 1; }); await appui(p, 3600); e = await etat(p);
  ok(e.on && e.natif === 'STARTED', 'micro bloqué au démarrage : un nouvel essai automatique', e); await m(p, 'fin', ['je veux une pomme']); await w(p, 150);
  for (const [code, re] of [['NETWORK', /internet/i], ['SERVER_DISCONNECTED', /server_disconnected/], ['UNKNOWN_13', /language-not-supported/], ['INSUFFICIENT_PERMISSIONS', /réglages/]]) {
    await appui(p); await m(p, 'erreur', code); await w(p, 100); const t = await msg(p); ok(re.test(t) && libre(await etat(p)), 'erreur ' + code + ' : message utile, micro libre', t);
  }
  await appui(p); await m(p, 'entend', ['je veux manger']); await m(p, 'erreur', 'NO_MATCH'); await w(p, 120);
  ok((await cases(p)).length >= 1 && libre(await etat(p)), 'erreur après une phrase entendue : la phrase est montrée quand même');
  await p.evaluate(() => { P().listen = false; closeLayer(); render(); }); await w(p, 80); ok(!(await p.$('[data-act=hear]')), 'réglage « Bouton micro » décoché : plus de bouton'); await ctx.close();

  ({ p, ctx } = await page(b, { perm: 'prompt', reponse: 'denied' })); await ouvrir(p); await appui(p, 100); await accord(p);
  ok(/refusé/.test(await msg(p)) && (await etat(p)).n === 0, 'micro refusé au téléphone : message, rien n’est lancé', await msg(p));
  await p.fill('#listenIn', 'je veux une pomme'); await p.press('#listenIn', 'Enter'); await w(p, 120); ok((await cases(p)).length >= 2, 'micro refusé : écrire la phrase marche toujours'); await ctx.close();

  ({ p, ctx } = await page(b, { absent: true })); ok(await p.evaluate(() => !canListen() && document.querySelector('[data-act=hear]').getAttribute('aria-label') === t('hear_w')), 'téléphone sans reconnaissance vocale : « J’écris, l’appli montre »'); await ctx.close();
}
async function questions(b) {
  const { p, ctx } = await page(b, { vp: { width: 1024, height: 768 }, cs: 'dark' });
  await p.evaluate(() => { U.tab = 'ask'; render(); }); await p.click('.mic'); await w(p, 100); await accord(p);
  for (const q of ['tu veux de l’eau', 'tu as mal']) {
    if (!(await p.evaluate(() => U.listening))) { await p.click('.mic'); await w(p, 420); }
    await m(p, 'entend', [q]); await w(p, 60); const avant = await p.inputValue('#askQ'); await w(p, 1700);
    ok(avant !== q && await p.inputValue('#askQ') === q && await p.evaluate(() => !U.listening && !NAT.busy), 'Questions : la question dictée s’écrit à la fin, micro éteint', q);
  }
  await p.click('.mic'); await w(p, 420); await m(p, 'erreur', 'INSUFFICIENT_PERMISSIONS'); await w(p, 80); ok(/bloqué/.test(await msg(p)), 'Questions : micro bloqué, message'); await ctx.close();
}
(async () => {
  const b = await chromium.launch();
  await Promise.all([parler(b, {}, 'Android'), parler(b, { ios: true, loc: 'en-US' }, 'iPhone-anglais'), limites(b), questions(b)]);
  ok(!errs.length, 'aucune erreur dans la console', errs);
  await b.close();
})();
