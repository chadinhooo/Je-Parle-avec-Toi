// Vérification v4.9 : code facultatif, date de la dernière sauvegarde, rappel, export sur le web et dans l'appli (menu de partage).
const { chromium } = require('playwright');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const MOCK = (mode) => {
  class U { constructor(t) { this.text = t; } }
  window.SpeechSynthesisUtterance = U;
  const synth = { speaking: false, pending: false, onvoiceschanged: null, getVoices: () => [{ name: 'Thomas', lang: 'fr-FR', localService: true, default: false, voiceURI: 'Thomas' }], pause() {}, resume() {},
    speak(u) { setTimeout(() => u.onend && u.onend({}), 30); }, cancel() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  if (!mode) return;
  window.__cap = [];
  /* abonnement en cours (4.26 : sans réponse du store, l'appli installée montre l'écran d'abonnement) */
  const plugins = { TextToSpeech: { speak: () => new Promise((r) => setTimeout(r, 30)), stop: () => Promise.resolve() }, NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) } };
  if (mode !== 'noplugin') {
    plugins.Filesystem = { writeFile: async (o) => { window.__cap.push({ t: 'write', path: o.path, dir: o.directory, enc: o.encoding }); window.__data = o.data; if (mode === 'fail') throw new Error('disk full'); return { uri: 'file:///data/cache/' + o.path }; } };
    plugins.Share = { share: async (o) => { window.__cap.push({ t: 'share', files: o.files, title: o.title }); if (mode === 'cancel') throw new Error('Share canceled'); return { activityType: 'com.google.android.apps.docs' }; } };
  }
  window.Capacitor = { isNativePlatform: () => true, Plugins: plugins };
};
async function start(b, mode, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', acceptDownloads: true });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 150)); });
  await p.addInitScript(MOCK, mode || '');
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', o.name || 'Léa');
  if (o.adult) await p.click('label:has(input[name=who][value=adult])');
  await p.click('label:has(input[name=lvl][value="1"])'); await p.click('button[type=submit]');
  await p.fill('input[name=a]', '1234'); await p.fill('input[name=b]', '1234'); await p.click('button[type=submit]'); await p.waitForTimeout(600);
  return { p, errs, ctx };
}
const hold = async (p, sel) => { const bb = await (await p.$(sel)).boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up(); await p.waitForTimeout(250); };
const layer = (p) => p.evaluate(() => U.layer);
const sec = (p, k) => p.evaluate((k) => { U.psec = k; renderParent(); }, k);
const toast = (p) => p.evaluate(() => document.getElementById('toast').textContent);
(async () => {
  const b = await chromium.launch();
  /* ---------- 1. Code facultatif ---------- */
  let { p, errs } = await start(b);
  await hold(p, '#who');
  ok(!!(await p.$('.pin')) && (await layer(p)) === 'pin', 'par défaut : l’appui long demande le code (comme avant)');
  for (const k of '1234') await p.click(`[data-act=pinKey][data-k="${k}"]`);
  await p.waitForTimeout(250);
  await sec(p, 'security');
  let txt = await p.evaluate(() => document.querySelector('.p-body').innerText);
  ok(/Demander le code pour ouvrir l’espace parents/.test(txt) && /par erreur ou par curiosité/.test(txt), 'Sécurité : réglage « Demander le code » présent avec son explication');
  ok(await p.evaluate(() => document.querySelector('input[name=pinOff][value="0"]').checked), 'réglage sur « Oui » par défaut');
  await p.click('label:has(input[name=pinOff][value="1"])'); await p.waitForTimeout(200);
  txt = await p.evaluate(() => document.querySelector('.p-body').innerText);
  ok((await p.evaluate(() => S.pinOff === true && JSON.parse(localStorage.getItem(STORE) || '{}').pinOff !== false)) && /Sans code, tout le monde peut entrer/.test(txt), 'réglage sur « Non » : enregistré, l’aide prévient que tout le monde peut entrer', txt.match(/Maintenez[^\n]*/)?.[0]);
  await p.evaluate(() => closeLayer()); await p.waitForTimeout(150);
  await p.click('#who'); await p.waitForTimeout(250);
  ok((await layer(p)) !== 'parent', 'sans code : un appui court ne suffit toujours pas');
  await hold(p, '#who');
  ok((await layer(p)) === 'parent' && !(await p.$('.pin')), 'sans code : l’appui long ouvre directement l’espace parents');
  await p.evaluate(() => closeLayer()); await p.waitForTimeout(150);
  const cell = await p.$('[data-hold=edit]');
  if (cell) { await hold(p, '[data-hold=edit]'); ok(await p.evaluate(() => U.edit === true && U.layer !== 'pin'), 'sans code : appui long sur une case → mode modification direct'); await p.evaluate(() => { U.edit = false; render(); }); }
  else ok(true, '(aucune case à appui long sur cet écran : test du mode modification ignoré)');
  await hold(p, '#who'); await sec(p, 'security');
  await p.click('label:has(input[name=pinOff][value="0"])'); await p.waitForTimeout(150);
  await p.evaluate(() => { closeLayer(); U.unlockUntil = 0; }); await p.waitForTimeout(150);
  await hold(p, '#who');
  ok(!!(await p.$('.pin')) && (await layer(p)) === 'pin', 'code remis : l’appui long redemande le code');
  await p.evaluate(() => closeLayer());
  /* ---------- 2. Rappel et export sur le web ---------- */
  await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); });
  let nav = await p.evaluate(() => [...document.querySelectorAll('.p-row')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
  ok(nav.some((r) => /^Sauvegarde À faire$/.test(r)) && nav.filter((r) => /À faire/.test(r)).length === 1, 'jamais sauvegardé : « À faire » à côté de Sauvegarde, et nulle part ailleurs', nav.filter((r) => /Sauvegarde/.test(r)));
  await sec(p, 'backup');
  txt = await p.evaluate(() => document.querySelector('.p-body').innerText);
  ok(/Aucune sauvegarde pour l’instant/.test(txt) && /Gardez-le en lieu sûr/.test(txt), 'page Sauvegarde : « Aucune sauvegarde pour l’instant » + texte du web');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), p.click('[data-act=bexport]')]);
  const fs = require('fs'), file = await dl.path(), j = JSON.parse(fs.readFileSync(file, 'utf8'));
  await p.waitForTimeout(300);
  const st = await p.evaluate(() => { const txt = document.querySelector('.p-body').innerText; U.psec = null; renderParent(); return { lb: S.lastBackup, txt, nav: [...document.querySelectorAll('.p-row')].map((r) => r.innerText).join('|'), rows: document.querySelectorAll('.p-row').length }; });
  ok(/^je-parle-avec-toi-sauvegarde-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && j.app === 'ensemble' && j.state.lastBackup === st.lb && !!st.lb, 'web : fichier téléchargé, date de sauvegarde enregistrée dans l’appli et dans le fichier', dl.suggestedFilename());
  const today = new Date().toLocaleDateString('fr', { day: 'numeric', month: 'long', year: 'numeric' });
  ok(st.txt.includes('Dernière sauvegarde : ' + today) && /Sauvegarde créée/.test(await toast(p)), 'web : « Dernière sauvegarde : ' + today + ' » affiché (espace insécable), message « Sauvegarde créée »');
  ok(st.rows > 5 && !/À faire/.test(st.nav), 'web : le rappel « À faire » disparaît après la sauvegarde', st.rows);
  await p.evaluate(() => { S.lastBackup = Date.now() - 31 * 864e5; U.psec = null; renderParent(); });
  ok(/À faire/.test(await p.evaluate(() => [...document.querySelectorAll('.p-row')].map((r) => r.innerText).join('|'))), 'dernière sauvegarde il y a 31 jours : le rappel revient');
  /* ---------- 3. Import : le réglage du code de cet appareil est gardé ---------- */
  await p.evaluate(() => { S.pinOff = true; save(); });
  await p.evaluate((txt) => { window.__imp = importAll(new File([txt], 's.json', { type: 'application/json' })); }, JSON.stringify(j));
  await p.waitForSelector('.dlg [data-r="1"]', { timeout: 3000 }); await p.click('.dlg [data-r="1"]');
  await p.evaluate(() => window.__imp); await p.waitForTimeout(250);
  const imp = await p.evaluate(() => ({ off: S.pinOff, lb: S.lastBackup, toast: document.getElementById('toast').textContent }));
  ok(imp.off === true && imp.lb === j.state.lastBackup && /restaurée/.test(imp.toast), 'import : réglage du code de cet appareil gardé, date de la sauvegarde restaurée', imp);
  ok(!errs.length, 'web : aucune erreur console', errs);
  /* ---------- 4. Profil adulte : vocabulaire ---------- */
  ({ p, errs } = await start(b, '', { name: 'Michel', adult: true }));
  await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'security'; renderParent(); });
  txt = await p.evaluate(() => document.querySelector('.p-body').innerText);
  ok(/Demander le code pour ouvrir l’espace aidant/.test(txt) && !/enfant/i.test(txt.split('Changer')[0]), 'adulte : « Demander le code pour ouvrir l’espace aidant »', txt.split('\n')[0]);
  ok(!errs.length, 'adulte : aucune erreur console', errs);
  /* ---------- 5. Appli : partage réussi, annulé, en échec, plugins absents ---------- */
  for (const mode of ['ok', 'cancel', 'fail', 'noplugin']) {
    ({ p, errs } = await start(b, mode));
    await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'backup'; renderParent(); });
    if (mode === 'ok') ok(/Drive, Fichiers, e-mail/.test(await p.evaluate(() => document.querySelector('.p-body').innerText)), 'appli : texte qui annonce le menu de partage');
    await p.evaluate(() => { document.getElementById('toast').textContent = ''; });
    await p.click('[data-act=bexport]'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ cap: window.__cap, lb: S.lastBackup, toast: document.getElementById('toast').textContent, data: window.__data && JSON.parse(window.__data).app }));
    if (mode === 'ok') ok(r.cap.length === 2 && r.cap[0].dir === 'CACHE' && r.cap[0].enc === 'utf8' && r.data === 'ensemble' && r.cap[1].files[0] === 'file:///data/cache/' + r.cap[0].path && !!r.lb && /Sauvegarde créée/.test(r.toast), 'appli : fichier écrit dans le cache puis menu de partage ouvert, date enregistrée', r.cap);
    if (mode === 'cancel') ok(r.cap.length === 2 && !r.lb && r.toast === '', 'appli : partage annulé → pas de message d’erreur, pas de date enregistrée', r);
    if (mode === 'fail') ok(!r.lb && /n’a pas pu être créée/.test(r.toast), 'appli : écriture impossible → message d’échec, pas de date', r.toast);
    if (mode === 'noplugin') ok(!r.lb && /n’a pas pu être créée/.test(r.toast), 'appli sans plugins : message d’échec au lieu d’un faux succès', r.toast);
    ok(!errs.length, 'appli (' + mode + ') : aucune erreur console', errs);
  }
  await b.close();
})();
