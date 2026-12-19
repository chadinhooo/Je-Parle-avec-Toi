/* 4.20 : sur iPhone (Safari, écran d'accueil), le micro marche la 1re fois puis n'entend plus rien (bug connu de Safari :
   il s'allume, « audiostart », puis plus rien ; seul un rechargement de la page le répare).
   L'appli recharge donc la page avant chaque nouvelle dictée et rouvre « Je parle » (ou Questions) avec le micro prêt.
   Ici, faux micro qui reproduit ce bug ; un vrai iPhone n'a pas été utilisé. */
const { chromium, devices } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL = 'http://localhost:8765/ensemble/';
const OUT = __dirname + '/sortie/';
const FAKE = () => {
  window.__recs = [];
  /* Bug de Safari reproduit : dans une même page, seul le 1er micro entend ; les suivants s'allument puis plus rien */
  class FakeRec {
    constructor() { this.started = this.ended = false; window.__recs.push(this); }
    start() {
      if (sessionStorage.getItem('__needGesture') && !(navigator.userActivation && navigator.userActivation.isActive)) throw new DOMException('pas d’appui', 'NotAllowedError');
      if (this.started) throw new Error('already started');
      this.hung = window.__recs.some((r) => r !== this && r.started);
      this.started = true;
      setTimeout(() => { if (this.onstart) this.onstart(); if (this.onaudiostart) this.onaudiostart(); }, 10);
    }
    finish() { if (this.ended) return; this.ended = true; if (this.onend) this.onend(); }
    stop() { this.stopped = true; setTimeout(() => this.finish(), 30); }
    abort() { this.aborted = true; setTimeout(() => this.finish(), 30); }
    emit(list) {
      if (this.hung) return; /* le micro bloqué n'entend rien */
      const results = list.map((r) => { const a = r.alts.map((t) => ({ transcript: t, confidence: 0.9 })); a.isFinal = !!r.fin; return a; });
      if (this.onresult) this.onresult({ results, resultIndex: 0 });
    }
  }
  window.SpeechRecognition = FakeRec; window.webkitSpeechRecognition = FakeRec;
};
async function start(b, dev, cs) {
  const ctx = await b.newContext(Object.assign({}, dev, { colorScheme: cs, locale: 'fr-FR' }));
  await ctx.addInitScript(FAKE);
  const p = await ctx.newPage(), errs = [];
  let loads = 0;
  p.on('load', () => { loads++; });
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(300);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Souhail'); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(450);
  return { p, errs, loads: () => loads };
}
const tapMic = async (p) => { await p.click('.listen-mic', { force: true }); await p.waitForTimeout(900); };
const emit = (p, list) => p.evaluate((l) => window.__recs[window.__recs.length - 1].emit(l), list);
const tiles = (p) => p.$$eval('.lrow .cell .lbl', (a) => a.map((x) => x.textContent.trim()));
const micOn = (p) => p.evaluate(() => !!U.rec || !!(U.listen && U.listen.on));
const toastTxt = (p) => p.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('show') ? t.textContent : ''; });
const recs = (p) => p.evaluate(() => window.__recs.map((r) => ({ started: r.started, hung: !!r.hung })));

(async () => {
  const b = await chromium.launch();
  let { p, errs, loads } = await start(b, devices['iPhone 13'], 'light');
  ok(await p.evaluate(() => iosWeb()), 'iPhone reconnu');
  await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150);

  /* l'enfant a commencé une phrase et est dans un dossier : on doit les retrouver après le rechargement */
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.evaluate(() => { tapWord('eau'); U.cat = 'food'; refreshTalk(); U.listen = { text: '', on: false }; openSheet(listenSheet); });
  await p.waitForTimeout(150);
  const avant = await p.evaluate(() => ({ toks: U.toks.map((x) => x.w ? x.w.id : x.t), cat: U.cat }));
  /* 1re phrase : comme d'habitude */
  await tapMic(p);
  await emit(p, [{ fin: true, alts: ['On va au parc'] }]); await p.waitForTimeout(80);
  ok((await tiles(p)).includes('parc') && !(await micOn(p)), '1re phrase au micro : images montrées, micro éteint', await tiles(p));

  /* 2e, 3e, 4e phrase : la page se recharge, « Je parle » se rouvre, le micro écoute tout seul */
  const PH = [['Maman arrive bientôt', 'Maman'], ['Tu veux de l’eau ?', 'eau'], ['On va manger des pâtes', 'pâtes']];
  for (let k = 0; k < PH.length; k++) {
    const l0 = loads();
    await tapMic(p);
    const st = await p.evaluate(() => ({ sheet: !!document.querySelector('[data-form=listen]'), on: !!(U.listen && U.listen.on), n: window.__recs.length }));
    ok(loads() === l0 + 1 && st.sheet && st.on && st.n === 1, 'phrase ' + (k + 2) + ' : page rechargée, « Je parle » rouvert, micro allumé tout seul', st);
    const r = await recs(p);
    ok(r.length === 1 && r[0].started && !r[0].hung, 'phrase ' + (k + 2) + ' : micro neuf, pas bloqué', r);
    await emit(p, [{ fin: true, alts: [PH[k][0]] }]); await p.waitForTimeout(80);
    const tl = await tiles(p);
    ok(tl.some((x) => x.includes(PH[k][1])) && !(await micOn(p)), 'phrase ' + (k + 2) + ' : « ' + PH[k][0] + ' » en images', tl);
  }
  ok(!/entendu|répond|refusé/.test(await toastTxt(p)), 'aucun message d’erreur', await toastTxt(p));
  /* bouton retour : un seul appui ferme la fenêtre, même après plusieurs rechargements */
  const hl = await p.evaluate(() => history.length);
  await p.goBack({ waitUntil: 'commit' }).catch(() => {}); await p.waitForTimeout(200);
  const after = await p.evaluate(() => ({ layer: U.layer, st: history.state }));
  ok(!after.layer && !(after.st && after.st.layer), 'retour : la fenêtre se ferme, pas d’étape en trop dans l’historique', { hl, after });
  await p.goForward({ waitUntil: 'commit' }).catch(() => {}); await p.waitForTimeout(200);
  await p.evaluate(() => { if (!U.layer) { U.listen = U.listen || { text: '', on: false }; openSheet(listenSheet); } });
  await p.waitForTimeout(100);
  const apres = await p.evaluate(() => ({ toks: U.toks.map((x) => x.w ? x.w.id : x.t), cat: U.cat, bar: (document.querySelector('.talk, .sentence, #bar') || document.body).textContent.includes('eau') }));
  ok(JSON.stringify(apres.toks) === JSON.stringify(avant.toks) && apres.cat === avant.cat && avant.toks.length > 0, 'après les rechargements : la phrase de l’enfant et son dossier sont gardés', { avant, apres });

  /* Preuve que le faux micro reproduit le bug : sans rechargement, le 2e micro de la page n'entend rien */
  const hungShown = await p.evaluate(async () => {
    MIC.quiet = 400; listenStart(true); await new Promise((r) => setTimeout(r, 100));
    window.__recs[window.__recs.length - 1].emit([{ fin: true, alts: ['un gâteau'] }]);
    await new Promise((r) => setTimeout(r, 600)); MIC.quiet = 8000;
    return { hung: window.__recs[window.__recs.length - 1].hung, on: !!(U.listen && U.listen.on) };
  });
  ok(hungShown.hung && !hungShown.on, 'sans rechargement, le 2e micro de la page reste sourd (le bug est bien reproduit)', hungShown);

  /* Journal du micro, pour comprendre sur un vrai téléphone */
  await p.click('.mic-log summary'); await p.waitForTimeout(100);
  const log = await p.$eval('.mic-log pre', (x) => x.textContent);
  ok(/iPhone OS/.test(log) && /recharge la page/.test(log) && /page rechargée/.test(log) && /audiostart/.test(log), 'détails techniques : téléphone, rechargement, événements du micro', log.split('\n').slice(0, 4));
  await p.screenshot({ path: OUT + 't420-iphone-clair.png' });

  /* Si le téléphone refuse d'allumer le micro sans appui : pas de message d'erreur, « appuyez et parlez », puis ça marche */
  await p.evaluate(() => sessionStorage.setItem('__needGesture', '1'));
  let l0 = loads();
  await tapMic(p);
  ok(loads() === l0 + 1 && !(await micOn(p)) && /appuyez et parlez/.test(await toastTxt(p)), 'micro pas allumé tout seul : « Micro prêt : appuyez et parlez », sans erreur', await toastTxt(p));
  await tapMic(p);
  ok(await micOn(p) && (await recs(p)).filter((r) => r.started).length === 1, 'un appui : le micro écoute (1re dictée de la page)', await recs(p));
  await emit(p, [{ fin: true, alts: ['le chat'] }]); await p.waitForTimeout(80);
  ok((await tiles(p)).includes('chat'), 'et la phrase s’affiche', await tiles(p));
  await p.evaluate(() => sessionStorage.removeItem('__needGesture'));

  /* Micro de Questions : même chose */
  await p.click('.sheet-head [data-act=closeLayer]'); await p.waitForTimeout(100);
  await p.evaluate(() => { P().tabs = ['talk', 'learn', 'body', 'feel', 'ask']; render(); });
  await p.click('[data-act=tab][data-tab=ask]'); await p.waitForTimeout(150);
  for (const q of ['Tu as faim ?', 'Tu veux jouer ?']) {
    l0 = loads();
    await p.click('.mic[data-act=listen]', { force: true }); await p.waitForTimeout(900);
    const st = await p.evaluate(() => ({ tab: U.tab, on: !!U.listening, n: window.__recs.length }));
    ok(st.tab === 'ask' && st.on && st.n === 1, 'Questions « ' + q + ' » : micro neuf' + (loads() > l0 ? ' (page rechargée, Questions rouvert)' : ''), st);
    await emit(p, [{ fin: true, alts: [q] }]); await p.waitForTimeout(100);
    ok(await p.evaluate(() => U.ask.q) === q && !(await p.evaluate(() => U.listening)), 'Questions : « ' + q + ' » reprise, micro éteint', await p.evaluate(() => U.ask.q));
  }
  ok(!errs.length, 'aucune erreur (iPhone)', errs);
  await p.context().close();

  /* iPad, sombre : même chose, et capture du journal */
  ({ p, errs, loads } = await start(b, devices['iPad Mini'], 'dark'));
  await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150);
  await tapMic(p); await emit(p, [{ fin: true, alts: ['On va à la piscine'] }]); await p.waitForTimeout(80);
  l0 = loads(); await tapMic(p);
  ok(loads() === l0 + 1 && await micOn(p), 'iPad : 2e dictée = page rechargée, micro allumé');
  await emit(p, [{ fin: true, alts: ['Papa arrive'] }]); await p.waitForTimeout(80);
  ok((await tiles(p)).includes('Papa'), 'iPad : 2e phrase en images', await tiles(p));
  await p.click('.mic-log summary'); await p.waitForTimeout(100);
  await p.screenshot({ path: OUT + 't420-ipad-sombre.png' });
  ok(!errs.length, 'aucune erreur (iPad, sombre)', errs);
  await p.context().close();

  /* Android : pas de rechargement, plusieurs phrases de suite */
  ({ p, errs, loads } = await start(b, devices['Pixel 7'], 'light'));
  await p.evaluate(() => { window.__recs.forEach((r) => { r.started = false; }); });
  await p.click('.home-head [data-act=hear]'); await p.waitForTimeout(150);
  l0 = loads();
  for (const [s, w] of [['On va au parc', 'parc'], ['Maman arrive', 'Maman']]) {
    await p.evaluate(() => { window.__recs.forEach((r) => { r.started = false; }); }); /* sur Android, pas de bug « 2e micro sourd » */
    await tapMic(p); await emit(p, [{ fin: true, alts: [s] }]); await p.waitForTimeout(80);
    ok((await tiles(p)).includes(w), 'Android : « ' + s + ' » en images', await tiles(p));
  }
  ok(loads() === l0, 'Android : aucune page rechargée');
  ok(!errs.length, 'aucune erreur (Android)', errs);
  await b.close();
})();
