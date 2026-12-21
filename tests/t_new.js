// Vérification v4.8 : 6 phrases de référence par l'écran, code parent, profil adulte, import, réglages, Apprendre.
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m); if (!c) process.exitCode = 1; };
const MOCK = () => {
  window.__said = [];
  const V = (name, lang, local) => ({ name, lang, localService: local, default: false, voiceURI: name });
  const VOICES = [V('Thomas', 'fr-FR', true), V('Samantha', 'en-US', true)];
  class U { constructor(t) { this.text = t; } }
  window.SpeechSynthesisUtterance = U;
  const synth = { speaking: false, pending: false, onvoiceschanged: null, getVoices: () => VOICES, pause() {}, resume() {},
    speak(u) { if (u.text.trim()) window.__said.push(u.text); setTimeout(() => u.onend && u.onend({}), 30); }, cancel() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
};
async function start(b, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'fr-FR' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 150)); });
  await p.addInitScript(MOCK);
  await p.goto('http://localhost:8765/ensemble/'); await p.waitForTimeout(250);
  await p.click('[data-do=next]'); await p.fill('input[name=name]', o.name);
  if (o.g === 'm') await p.click('label:has(input[name=g][value=m])');
  if (o.adult) await p.click('label:has(input[name=who][value=adult])');
  await p.click(`label:has(input[name=lvl][value="${o.lvl}"])`); await p.click('button[type=submit]');
  await p.fill('input[name=a]', '1234'); await p.fill('input[name=b]', '1234'); await p.click('button[type=submit]'); await p.waitForTimeout(700);
  return { p, errs, ctx };
}
const last = (p) => p.evaluate(() => __said[__said.length - 1]);
async function tapWord(p, id) {
  const sel = `.grid [data-act=word][data-id="${id}"]`;
  if (!(await p.$(sel))) { await p.evaluate(() => { U.cat = 'home'; render(); }); const f = await p.evaluate((i) => effCat(word(i)), id); await p.click(`[data-act=folder][data-id="${f}"]`); await p.waitForTimeout(120); }
  for (let i = 0; i < 6 && !(await p.$(sel)); i++) { const nx = await p.$('[data-act=page][data-d="1"]:not([disabled])'); if (!nx) break; await nx.click(); await p.waitForTimeout(120); }
  await p.click(sel); await p.waitForTimeout(120);
}
async function starter(p, id) {
  if (!(await p.$(`[data-act=starter][data-id=${id}]`))) { await p.evaluate(() => { U.cat = 'home'; render(); }); await p.click('[data-act=folder][data-id=start]'); await p.waitForTimeout(120); }
  await p.click(`[data-act=starter][data-id=${id}]`); await p.waitForTimeout(120);
}
const clearBar = (p) => p.evaluate(() => { U.toks = []; U.done = false; U.flash = ''; U.cat = 'home'; U.tab = 'talk'; render(); });
const speak = async (p) => { await p.click('[data-act=speak]'); await p.waitForTimeout(150); return last(p); };
(async () => {
  const b = await chromium.launch();
  /* ---------- 1. Enfant, fille : les 6 phrases ---------- */
  let { p, errs } = await start(b, { name: 'Léa', lvl: 3 });
  await clearBar(p); await starter(p, 'want'); await tapWord(p, 'eau');
  ok((await speak(p)) === "Je veux de l'eau.", "« Je veux de l'eau » → " + (await last(p)));
  await clearBar(p); await p.evaluate(() => { U.tab = 'body'; render(); }); await p.click('[data-act=zone][data-zone=ventre]'); await p.click('[data-act=sayPain]'); await p.waitForTimeout(150);
  ok((await last(p)) === "J'ai mal au ventre.", "« J'ai mal au ventre » (Corps) → " + (await last(p)));
  await clearBar(p); await starter(p, 'am'); await tapWord(p, 'content');
  ok((await speak(p)) === 'Je suis contente.', '« Je suis contente » (fille) → ' + (await last(p)));
  await clearBar(p); await starter(p, 'notwant'); await tapWord(p, 'soupe');
  ok((await speak(p)) === 'Je ne veux pas de soupe.', '« Je ne veux pas de soupe » → ' + (await last(p)));
  await clearBar(p); await tapWord(p, 'maman'); await starter(p, 'need'); await p.click('[data-act=core][data-id=aide]'); await p.waitForTimeout(120);
  ok((await speak(p)) === "Maman, j'ai besoin d'aide.", "« Maman, j'ai besoin d'aide » (mot essentiel Aide) → " + (await last(p)));
  await p.evaluate(() => { P().lang = 'en-US'; save(); }); await clearBar(p); await starter(p, 'want'); await tapWord(p, 'eau');
  ok((await speak(p)) === 'I want some water.', '« I want some water » (anglais US) → ' + (await last(p)));
  await p.evaluate(() => { P().lang = 'fr'; save(); render(); });
  /* ---------- 2. Code parent ---------- */
  await p.click('#who'); await p.waitForTimeout(200);
  ok(!(await p.evaluate(() => U.layer === 'parent')), 'appui court sur le prénom : pas d’accès aux réglages');
  const w = await p.$('#who'), bb = await w.boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(1800); await p.mouse.up(); await p.waitForTimeout(200);
  ok(!!(await p.$('.pin')) && !(await p.$('.parent')), 'appui long : clavier du code, réglages encore cachés');
  for (const k of '1111') await p.click(`[data-act=pinKey][data-k="${k}"]`);
  await p.waitForTimeout(300);
  ok(!(await p.evaluate(() => U.layer === 'parent')), 'mauvais code : refusé');
  const pinShown = await p.evaluate(() => document.body.innerText.includes('1234'));
  for (const k of '1234') await p.click(`[data-act=pinKey][data-k="${k}"]`);
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => U.layer === 'parent'), 'bon code : espace parents ouvert');
  ok(!pinShown, 'le code n’est jamais affiché');
  const hd = await p.evaluate(() => document.querySelector('.p-head').innerText);
  ok(/Espace parents/.test(hd) && /Retour enfant/.test(hd), 'profil enfant : « Espace parents », « Retour enfant »');
  /* ---------- 3. Apprendre : prêt pour l'étape suivante malgré une activité coupée ---------- */
  const rd = await p.evaluate(() => { const L = learnFill(P()); L.set.lvl = 2; LACTS[2].forEach((a) => { L.skills[a] = { h: [1, 1, 1, 1, 1, 1, 1, 1], d: 2, last: Date.now() }; }); const off = LACTS[2][0]; L.set.off[off] = 1; L.skills[off] = { h: [], d: 1 }; return lReady(P()); });
  ok(rd === 100, 'progression : une activité coupée par le parent ne bloque plus le passage (' + rd + ' %)');
  await p.evaluate(() => { const L = LP(); L.set.off = {}; L.set.lvl = 0; closeLayer && closeLayer(); });
  /* ---------- 4. Séance interrompue puis finie : une seule entrée ---------- */
  const s = await p.evaluate(async () => {
    U.layer = null; U.tab = 'learn'; U.L = null; render(); lStart('see'); render();
    const n0 = LP().sessions.length, it = lCur();
    lGood(null, it, it.ans || 'ok');
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    const n1 = LP().sessions.length, stored = JSON.parse(localStorage.getItem(STORE)).profiles[0].learn.sessions.length;
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    lFinish();
    const html = document.querySelector('.l-end') ? document.querySelector('.l-end').innerText : '';
    return { n0, n1, stored, n2: LP().sessions.length, html };
  });
  ok(s.n1 === s.n0 + 1 && s.stored === s.n1, 'séance interrompue : enregistrée tout de suite (' + s.n0 + ' → ' + s.n1 + ', en mémoire ' + s.stored + ')');
  ok(s.n2 === s.n1, 'séance finie ensuite : pas de doublon (' + s.n2 + ')');
  ok(/Activités/.test(s.html) && /Montre-moi/.test(s.html), 'écran de fin : activités faites affichées');
  /* ---------- 5. Réglages vibration et animations ---------- */
  const r5 = await p.evaluate(() => {
    let n = 0; navigator.vibrate = () => { n++; return true; };
    P().haptics = false; buzz(10); const off = n; P().haptics = true; buzz(10); const on = n;
    P().motion = 'calm'; render(); const c1 = calm() && document.body.dataset.motion === 'calm';
    P().motion = 'auto'; render(); const c2 = !calm();
    return { off, on, c1, c2 };
  });
  ok(r5.off === 0 && r5.on === 1, 'vibration coupée : aucune vibration ; rallumée : vibre');
  ok(r5.c1 && r5.c2, 'animations réduites : réglage appliqué, puis retour à automatique');
  /* ---------- 6. Import de sauvegarde ---------- */
  const imp = async (obj, accept) => {
    await p.evaluate((txt) => { window.__imp = importAll(new File([txt], 's.json', { type: 'application/json' })); }, typeof obj === 'string' ? obj : JSON.stringify(obj));
    if (accept !== undefined) { await p.waitForSelector('.dlg [data-r="1"]', { timeout: 3000 }).catch(() => {}); const bt = await p.$(`.dlg [data-r="${accept ? 1 : 0}"]`); if (bt) await bt.click(); }
    await p.evaluate(() => window.__imp); await p.waitForTimeout(250);
    return p.evaluate(() => ({ n: S.profiles.length, names: S.profiles.map((x) => x.name), toast: document.getElementById('toast').textContent }));
  };
  await p.evaluate(() => { U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'backup'; renderParent(); S.cloudLast = 'uid-avant'; });
  let r = await imp('{ pas du json');
  ok(r.names.join() === 'Léa' && /pas une sauvegarde/.test(r.toast), 'fichier abîmé : refusé, rien ne change');
  r = await imp({ app: 'ensemble', state: { profiles: [{ name: 'Sans id' }] } });
  ok(r.names.join() === 'Léa' && /pas une sauvegarde/.test(r.toast), 'profil sans identifiant : refusé');
  const evil = { app: 'ensemble', v: '4.7.0', state: { pin: '', cur: 'zz', profiles: [{ id: 'p1', name: 'Tom', color: 'red" onmouseover="window.__x=1', lang: 'fr', g: 'm', lvl: 2, folders: [{ id: 'f1', name: 'Jeux', col: 'red" x="1', ic: 'jouer' }], media: { eau: { photo: 'ok-1' }, pomme: { photo: 'mauvais' }, lait: { photo: 'html' }, pain: { photo: '../x' } } }] },
    media: { 'ok-1': 'data:image/png;base64,iVBORw0KGgo=', 'mauvais': 'https://exemple.invalide/x.png', 'html': 'data:text/html;base64,PHNjcmlwdD4=', '../x': 'data:image/png;base64,AA==', 'orpheline': 'data:image/png;base64,iVBORw0KGgo=' } };
  r = await imp(evil, true);
  const after = await p.evaluate(async () => {
    const keys = await new Promise((res) => { const rq = indexedDB.open('ensemble-media'); rq.onsuccess = () => { try { const db = rq.result, st = db.transaction(db.objectStoreNames[0]).objectStore(db.objectStoreNames[0]), k = st.getAllKeys(); k.onsuccess = () => res(k.result); k.onerror = () => res(['?']); } catch (e) { res(['err ' + e.message]); } }; rq.onerror = () => res(['?']); });
    U.layer = null; render(); const ava = document.querySelector('#who .ava');
    return { cur: S.cur, cloudLast: S.cloudLast, backup: !!localStorage.getItem(STORE + '-avant-import'), pin: !!S.pin, style: ava && ava.getAttribute('style'), onm: ava && ava.hasAttribute('onmouseover'), keys, med: P().media, fcol: folder('f1') && folder('f1').col };
  });
  ok(r.names.join() === 'Tom' && after.cur === 'p1', 'sauvegarde valide : restaurée (profil courant corrigé)');
  ok(after.backup, 'copie de secours des anciennes données gardée');
  ok(after.cloudLast === 'uid-avant' && after.pin, 'compte et code parent conservés');
  ok(!after.onm && /^background:#3D7FE0;color:/.test(after.style || ''), 'couleur piégée neutralisée → ' + after.style);
  ok(after.fcol === 'neutral', 'couleur de dossier piégée neutralisée');
  ok(after.keys.join() === 'ok-1' && JSON.stringify(after.med) === '{"eau":{"photo":"ok-1"}}', 'médias : seules les vraies images intégrées et utilisées sont gardées ' + JSON.stringify([after.keys, after.med]));
  ok(errs.length === 0, 'enfant : aucune erreur console ' + JSON.stringify(errs.slice(0, 3)));
  await p.context().close();
  /* ---------- 7. Adulte en français ---------- */
  ({ p, errs } = await start(b, { name: 'Michel', g: 'm', lvl: 4, adult: true }));
  const a = await p.evaluate(() => ({ vous: P().vous, tabs: P().tabs.join(), hid: ['doudou', 'bulles', 'cachecache', 'petitevoiture', 'cubes', 'maitresse'].every((k) => P().hidden[k]), bar: document.querySelector('.bar') ? document.querySelector('.bar').innerText : '', tabsShown: document.querySelectorAll('#tabs [data-tab], #tabs button').length }));
  /* 4.13 : onglets conseillés selon le niveau ; adulte niveau 4 : les 7, dont Écrire et Questions */
  ok(a.vous === true && a.tabs === 'talk,learn,body,feel,day,ask,write' && a.tabsShown === 7, 'adulte niveau 4 : « vous », 7 onglets (' + a.tabs + ')');
  ok(a.hid, 'adulte : mots de la petite enfance cachés au départ (doudou, bulles…)');
  ok(/Touchez des images/.test(a.bar), 'adulte : « Touchez des images pour faire une phrase »');
  await p.evaluate(() => { U.tab = 'body'; render(); });
  const body = await p.evaluate(() => document.querySelector('#main').innerText);
  ok(/Où avez-vous mal/.test(body) && !/as-tu/.test(body), 'adulte, Corps : « Où avez-vous mal ? »');
  await p.evaluate(() => { U.tab = 'ask'; render(); });
  const quick = await p.evaluate(() => quickList().map((q) => q.q).slice(0, 3).join(' | '));
  ok(/Vous voulez quoi/.test(quick), 'adulte, questions rapides au « vous » : ' + quick);
  const texts = [];
  for (const sec of ['kids', 'learn', 'words', 'day', 'voice', 'report', 'security', 'lang', 'account', 'backup', 'about']) {
    texts.push(await p.evaluate((k) => { U.unlockUntil = Date.now() + 1e7; if (U.layer !== 'parent') openParent(); U.psec = k; renderParent(); return document.querySelector('#layer').innerText; }, sec));
  }
  const all = texts.join('\n');
  const enf = all.split('\n').filter((l) => /enfant/i.test(l) && !/les enfants et les adultes/.test(l)); /* la présentation de l'appli parle de son public, c'est voulu */
  ok(enf.length === 0, 'adulte : le mot « enfant » n’apparaît nulle part dans les réglages ' + JSON.stringify(enf.slice(0, 4)));
  ok(/Espace aidant/.test(all) && /code d’accès/.test(all), 'adulte : « Espace aidant », « code d’accès »');
  ok(/Aucune publicité, aucun compte, aucun traceur/.test(texts[10]), 'confidentialité sans comptes : texte d’origine');
  const pc = await p.evaluate(() => { window.ENSEMBLE_CLOUD = { apiKey: 'x', projectId: 'demo' }; U.psec = 'about'; renderParent(); const t2 = document.querySelector('#layer').innerText; window.ENSEMBLE_CLOUD = null; return t2; });
  ok(/Avec un compte \(facultatif/.test(pc), 'confidentialité avec comptes activés : texte exact (profils en ligne, santé et photos sur l’appareil)');
  /* fiche : repasser en « tu » */
  await p.evaluate(() => { U.psec = 'kids'; U.editProfile = P().id; renderParent(); });
  await p.click('label:has(input[name=vous][value="0"])'); await p.click('form[data-form=profile] button[type=submit]'); await p.waitForTimeout(200);
  const tu = await p.evaluate(() => { U.layer = null; document.querySelector('#layer').hidden = true; U.tab = 'talk'; U.toks = []; render(); return { vous: P().vous, bar: document.querySelector('.bar').innerText }; });
  ok(tu.vous === false && /Touche des images/.test(tu.bar), 'fiche : choix « tu » respecté');
  ok(errs.length === 0, 'adulte : aucune erreur console ' + JSON.stringify(errs.slice(0, 3)));
  await p.context().close();
  /* ---------- 8. Adulte en anglais ---------- */
  ({ p, errs } = await start(b, { name: 'Sam', lvl: 4, adult: true }));
  const en = [];
  await p.evaluate(() => { P().lang = 'en-GB'; save(); });
  for (const sec of ['kids', 'learn', 'day', 'security', 'about']) en.push(await p.evaluate((k) => { U.unlockUntil = Date.now() + 1e7; if (U.layer !== 'parent') openParent(); U.psec = k; renderParent(); return document.querySelector('#layer').innerText; }, sec));
  const ej = en.join('\n');
  ok(!/\bthe child\b|\ba child\b/i.test(ej) && /Caregiver area/.test(ej), 'adulte en anglais : « the person », « Caregiver area » ' + JSON.stringify(ej.split('\n').filter((l) => /child/i.test(l)).slice(0, 3)));
  ok(errs.length === 0, 'anglais : aucune erreur console ' + JSON.stringify(errs.slice(0, 3)));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
