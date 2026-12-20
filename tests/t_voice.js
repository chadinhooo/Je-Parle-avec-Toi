// Test de la voix avec une fausse synthèse vocale (navigateur) et une fausse extension Capacitor.
const {chromium}=require('playwright');
const MOCK = (native) => {
  window.__log = [];
  const V = (name, lang, local, def) => ({ name, lang, localService: local, default: !!def, voiceURI: name });
  const VOICES = [V('Amélie', 'fr-CA', true, true), V('Google français', 'fr-FR', false), V('Thomas', 'fr-FR', true), V('Samantha', 'en-US', true), V('Daniel', 'en-GB', true)];
  class U { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.volume = 1; } }
  window.SpeechSynthesisUtterance = U;
  const synth = { speaking: false, pending: false, cur: null, onvoiceschanged: null, getVoices: () => VOICES, pause() {}, resume() {},
    speak(u) {
      window.__log.push({ t: 'speak', text: u.text, lang: u.lang, voice: u.voice && u.voice.name });
      this.cur = u; this.speaking = true;
      if (window.__neterr && u.voice && !u.voice.localService) { setTimeout(() => { if (this.cur === u) { this.cur = null; this.speaking = false; } u.onerror && u.onerror({ error: 'network' }); }, 20); return; }
      setTimeout(() => { if (this.cur !== u) return; this.cur = null; this.speaking = false; u.onend && u.onend({}); }, u.text.trim() ? 300 : 5);
    },
    cancel() { window.__log.push({ t: 'cancel' }); const u = this.cur; this.cur = null; this.speaking = false; if (u) setTimeout(() => u.onerror && u.onerror({ error: 'interrupted' }), 0); } };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  if (native) window.Capacitor = { isNativePlatform: () => true, Plugins: { TextToSpeech: {
    speak: (o) => { window.__log.push({ t: 'cap', ...o }); return new Promise((r) => setTimeout(r, 80)); },
    stop: () => { window.__log.push({ t: 'capstop' }); return Promise.resolve(); } }, NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) } } };
};
const ok = (c, m) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m); if (!c) process.exitCode = 1; };
async function setup(b, native) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(MOCK, native);
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', 'Léa'); await p.click('label:has(input[name=lvl][value="1"])'); await p.click('button[type=submit]');
  await p.fill('input[name=a]', '1234'); await p.fill('input[name=b]', '1234'); await p.click('button[type=submit]'); await p.waitForTimeout(600);
  return { p, errs };
}
const run = (p, fn, arg) => p.evaluate(fn, arg);
(async () => {
  const b = await chromium.launch();
  // 1. Navigateur
  let { p, errs } = await setup(b, false);
  let r = await run(p, () => new Promise((res) => { __log.length = 0; say('Bonjour', { onEnd: () => res(__log.filter((x) => x.t === 'speak')) }); setTimeout(() => res('pas de fin'), 3000); }));
  ok(Array.isArray(r) && r[0].voice === 'Thomas' && r[0].lang === 'fr-FR', 'français : voix de France installée (Thomas, fr-FR) plutôt que fr-CA ou en ligne → ' + JSON.stringify(r));
  r = await run(p, () => new Promise((res) => { P().lang = 'en-GB'; __log.length = 0; say('Hello', { onEnd: () => res(__log.filter((x) => x.t === 'speak')) }); setTimeout(() => res('pas de fin'), 3000); }));
  ok(Array.isArray(r) && r[0].voice === 'Daniel' && r[0].lang === 'en-GB', 'anglais UK : voix en-GB → ' + JSON.stringify(r));
  r = await run(p, () => new Promise((res) => { P().lang = 'fr'; __log.length = 0; const ends = []; say('un', { onEnd: () => ends.push('un') }); say('deux', { onEnd: () => ends.push('deux') }); say('trois', { onEnd: () => ends.push('trois') }); setTimeout(() => res({ ends, spoken: __log.filter((x) => x.t === 'speak').map((x) => x.text) }), 1200); }));
  ok(r.ends.join() === 'trois' && r.spoken[r.spoken.length - 1] === 'trois', 'appuis rapides : seule la dernière phrase va au bout, une seule fin signalée → ' + JSON.stringify(r));
  r = await run(p, () => new Promise((res) => { P().voice = 'Google français'; window.__neterr = true; __log.length = 0; let n = 0; say('Je veux de l\'eau', { onEnd: () => n++ }); setTimeout(() => res({ n, spoken: __log.filter((x) => x.t === 'speak').map((x) => x.voice) }), 1200); }));
  ok(r.n === 1 && r.spoken.join() === 'Google français,Thomas', 'voix en ligne en panne : la phrase est redite avec la voix installée → ' + JSON.stringify(r));
  r = await run(p, () => { window.__neterr = false; P().voice = ''; return [!!navigator.serviceWorker.controller || 'sw?', document.querySelector('[data-act=clGoogle]') === null]; });
  ok(errs.length === 0, 'navigateur : aucune erreur console ' + JSON.stringify(errs));
  // 2. Appli native (fausse extension)
  ({ p, errs } = await setup(b, true));
  r = await run(p, () => new Promise((res) => { __log.length = 0; say('Je veux de l\'eau', { onEnd: () => res(__log.slice()) }); setTimeout(() => res('pas de fin'), 3000); }));
  const c = Array.isArray(r) && r.find((x) => x.t === 'cap');
  ok(c && c.lang === 'fr-FR' && c.category === 'playback' && c.queueStrategy === 0 && !r.some((x) => x.t === 'speak'), 'appli : voix du téléphone en fr-FR, même téléphone en silencieux, sans voix du navigateur → ' + JSON.stringify(c));
  r = await run(p, () => new Promise((res) => { __log.length = 0; const ends = []; say('un', { onEnd: () => ends.push('un') }); say('deux', { onEnd: () => ends.push('deux') }); setTimeout(() => res({ ends, log: __log.map((x) => x.t + (x.text ? ':' + x.text : '')) }), 600); }));
  ok(r.ends.join() === 'deux', 'appli, appuis rapides : une seule fin signalée → ' + JSON.stringify(r));
  r = await run(p, async () => { const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : []; return regs.length; });
  ok(r === 0, 'appli : pas de service worker enregistré (' + r + ')');
  r = await run(p, () => { window.ENSEMBLE_CLOUD = { apiKey: 'x', projectId: 'demo' }; return cloudHTML(); });
  ok(!r.includes('clGoogle') && r.includes('data-form="cloud"'), 'appli : bouton Google masqué, connexion par e-mail présente');
  ok(errs.length === 0, 'appli : aucune erreur console ' + JSON.stringify(errs));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
