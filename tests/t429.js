/* 4.30 : ne plus jamais perdre de données.
   Sauvegarde restaurée avec ses photos et ses voix (autre appareil, premier lancement, retour en arrière), données abîmées
   (copie du jour, copie native, jamais de page blanche), vraie suppression (mot, personne, historique, anciennes copies),
   2e copie des photos dans l'appli installée. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ok = (c, m, x) => { console.log((c ? 'OK   ' : 'ÉCHEC ') + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); if (!c) process.exitCode = 1; };
const URL_ = 'http://localhost:8765/ensemble/', KEY = 'ensemble-state-v1';
const SORTIE = path.join(__dirname, 'sortie'); fs.mkdirSync(SORTIE, { recursive: true });
const errs = [];
async function page(b, o = {}) {
  const ctx = await b.newContext({ viewport: o.vp || { width: 390, height: 844 }, locale: o.loc || 'fr-FR', acceptDownloads: true, serviceWorkers: 'block' });
  if (o.natif) {
    await ctx.exposeFunction('__nat', (op, a, v) => {
      const N = o.natif;
      if (op === 'prefSet') { N.prefs[a] = v; return null; }
      if (op === 'prefGet') return a in N.prefs ? N.prefs[a] : null;
      if (op === 'write') { N.files[a] = v; return 'file:///' + a; }
      if (op === 'read') { if (!(a in N.files)) throw new Error('File does not exist'); return N.files[a]; }
      if (op === 'del') { if (!(a in N.files)) throw new Error('File does not exist'); delete N.files[a]; return null; }
      if (op === 'dir') return Object.keys(N.files).filter((k) => k.startsWith(a)).map((k) => k.slice(a.length).replace(/^\//, ''));
      return null;
    });
    await ctx.addInitScript(() => {
      const p = (x) => x.directory + '/' + x.path;
      window.Capacitor = { isNativePlatform: () => true, Plugins: {
        TextToSpeech: { speak: () => Promise.resolve(), stop: () => Promise.resolve() },
        NativePurchases: { getPurchases: async () => ({ purchases: [{ productIdentifier: 'abonnement_mensuel', purchaseState: 'PURCHASED' }] }), getProducts: async () => ({ products: [] }), addListener: () => ({ remove() {} }) },
        Preferences: { set: async (x) => { await window.__nat('prefSet', x.key, x.value); }, get: async (x) => ({ value: await window.__nat('prefGet', x.key) }) },
        Filesystem: { writeFile: async (x) => ({ uri: await window.__nat('write', p(x), x.data) }), readFile: async (x) => ({ data: await window.__nat('read', p(x)) }), deleteFile: async (x) => { await window.__nat('del', p(x)); },
          readdir: async (x) => ({ files: (await window.__nat('dir', p(x))).filter((n) => !n.includes('/')).map((name) => ({ name, type: 'file' })) }) },
        Share: { share: async () => ({}) } } };
    });
  }
  /* Chrome 153 enlève « ;codecs=opus » du type quand il relit une voix (Chrome 158 le garde) : on teste le cas le plus dur */
  await ctx.addInitScript(() => { const f = window.fetch; window.fetch = async (u, o) => { const r = await f(u, o); if (typeof u !== 'string' || !u.startsWith('data:')) return r; const b = await r.blob(); return { blob: async () => b.slice(0, b.size, b.type.split(';')[0]) }; }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errs.push((o.nom || '') + ' ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push((o.nom || '') + ' ' + m.text().slice(0, 200)); });
  await p.goto(URL_); await p.waitForTimeout(250);
  return { ctx, p };
}
const onb = async (p, name = 'Léa') => { await p.click('[data-do=next]'); await p.fill('input[name=name]', name); await p.click('label:has(input[name=lvl][value="3"])'); await p.click('button[type=submit]'); await p.click('[data-do=nopin]'); await p.waitForTimeout(300); };
/* une vraie photo et une vraie « voix » (petits fichiers) */
const remplir = (p) => p.evaluate(async () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 40; const c = cv.getContext('2d'); c.fillStyle = '#c33'; c.fillRect(0, 0, 40, 40);
  const photo = await new Promise((r) => cv.toBlob(r, 'image/jpeg')), voix = new Blob([new Uint8Array(400).fill(7)], { type: 'audio/webm;codecs=opus' }), q = P();
  q.custom.push({ id: 'u_nino', custom: 1, cat: 'people', k: 'person', ic: 'etoile', fr: { w: 'Nino', g: 'm', a: 'name' } });
  q.core.push('w:u_nino'); q.folders.push({ id: 'f_foot', name: 'Foot', ic: 'ballon', col: 'green' });
  q.emoCustom.push({ id: 'ue_zen', w: 'Zen', say: 'Je suis zen' }); q.emos.push('ue_zen');
  await setMedia('u_nino', 'photo', photo); await setMedia('u_nino', 'voice', voix); await setMedia('core:w:u_nino', 'voice', voix);
  await setMedia('cat:f_foot', 'photo', photo); await setMedia('emo:ue_zen', 'photo', photo); await setMedia('avatar', 'photo', photo); await setMedia('pomme', 'photo', photo);
  q.icons.u_nino = 'coeur'; logIt('say', { x: 'Je veux Nino' }); save(); render();
});
const etat = (p) => p.evaluate(async () => { const ks = mAll(S), l = []; for (const k of ks) { const b = await IDB.get(k); l.push(b ? b.type + ':' + b.size : 'ABSENT'); } return { n: ks.length, l: l.sort(), noms: S.profiles.map((x) => x.name), idb: (await IDB.keys()).length, url: ks.filter((k) => URLS[k]).length }; });
const secu = (p, k) => p.evaluate((k) => { U.unlockUntil = Date.now() + 1e7; if (U.layer !== 'parent') openParent(); U.psec = k; renderParent(); }, k);
const toast = (p) => p.evaluate(() => document.getElementById('toast').textContent);
(async () => {
  const b = await chromium.launch();
  const bk = path.join(SORTIE, 't429-sauvegarde.json');
  /* ---------- 1. Sauvegarde faite sur l'appareil A ---------- */
  const A = await page(b, { nom: 'A' }); await onb(A.p); await remplir(A.p);
  const eA = await etat(A.p);
  ok(eA.n === 7 && !eA.l.includes('ABSENT'), 'appareil A : 7 photos et voix enregistrées', eA);
  await secu(A.p, 'backup');
  const [dl] = await Promise.all([A.p.waitForEvent('download'), A.p.click('[data-act=bexport]')]); await dl.saveAs(bk);
  const j = JSON.parse(fs.readFileSync(bk, 'utf8'));
  ok(Object.keys(j.media).length === 7, 'le fichier contient les 7 photos et voix', Object.keys(j.media).length);

  /* ---------- 2. Appareil B neuf : restaurer dès le premier lancement ---------- */
  const B = await page(b, { nom: 'B' });
  ok(await B.p.evaluate(() => /J’ai déjà une sauvegarde/.test(document.querySelector('.onb').innerText)), 'premier lancement : bouton « J’ai déjà une sauvegarde »');
  await B.p.setInputFiles('.onb input[data-import]', bk); await B.p.waitForTimeout(700);
  const eB = await etat(B.p);
  ok(JSON.stringify(eB.l) === JSON.stringify(eA.l) && eB.url === 7 && !(await B.p.$('.onb')) && (await B.p.evaluate(() => !document.getElementById('app').hidden)), 'appareil B neuf : tout est restauré, photos et voix comprises', eB);
  ok(/^Sauvegarde restaurée$/.test(await toast(B.p)), 'message « Sauvegarde restaurée »', await toast(B.p));
  await B.p.reload(); await B.p.waitForTimeout(500);
  ok((await etat(B.p)).url === 7 && await B.p.evaluate(() => { U.tab = 'talk'; U.cat = 'people'; U.page.people = 99; render(); return !!document.querySelector('[data-id=u_nino] img'); }), 'après fermeture et réouverture : la photo de Nino s’affiche');
  ok(await B.p.evaluate(() => S.pinOff === true && !localStorage.getItem(STORE + '-avant-import')), 'premier lancement : pas de copie « avant » inutile, code comme dans le fichier');
  /* code dans le fichier : il est repris au premier lancement */
  const jp = JSON.parse(JSON.stringify(j)); jp.state.pin = await B.p.evaluate(() => hashPin('4321')); jp.state.pinOff = false; const bkp = path.join(SORTIE, 't429-code.json'); fs.writeFileSync(bkp, JSON.stringify(jp));
  const B2 = await page(b, { nom: 'B2' }); await B2.p.setInputFiles('.onb input[data-import]', bkp); await B2.p.waitForTimeout(500);
  ok(await B2.p.evaluate(() => S.pin === hashPin('4321') && !S.pinOff), 'premier lancement : le code parent du fichier est repris'); await B2.ctx.close();
  /* fichier qui n'est pas une sauvegarde */
  const B3 = await page(b, { nom: 'B3' }), faux = path.join(SORTIE, 't429-faux.json');
  for (const [txt, nom] of [['{"app":"autre"}', 'autre fichier'], ['pas du json', 'texte'], ['{"app":"ensemble","state":{"profiles":[]}}', 'aucune personne'], ['{"app":"ensemble","state":{"profiles":[null]}}', 'personne vide'], ['{"app":"ensemble"}', 'sans données']]) {
    fs.writeFileSync(faux, txt); await B3.p.setInputFiles('.onb input[data-import]', faux); await B3.p.waitForTimeout(200);
    ok(/n’est pas une sauvegarde/.test(await toast(B3.p)) && !!(await B3.p.$('.onb')), 'premier lancement, ' + nom + ' : refusé avec un message, on reste à l’accueil');
    await B3.p.evaluate(() => { document.getElementById('toast').textContent = ''; });
  }
  await B3.ctx.close();

  /* ---------- 3. Appareil C déjà utilisé : restauration puis retour en arrière ---------- */
  const C = await page(b, { nom: 'C' }); await onb(C.p, 'Tom');
  await C.p.evaluate(async () => { S.pin = hashPin('1111'); S.pinOff = false; await setMedia('pomme', 'photo', new Blob([new Uint8Array(99)], { type: 'image/png' })); save(); });
  const eC = await etat(C.p);
  await secu(C.p, 'backup'); await C.p.setInputFiles('.p-body input[data-import]', bkp); await C.p.click('.dlg [data-r="1"]'); await C.p.waitForTimeout(700);
  let e = await etat(C.p);
  ok(e.noms[0] === 'Léa' && e.url === 7 && !e.l.includes('ABSENT'), 'appareil déjà utilisé : la sauvegarde remplace tout, photos comprises', e);
  ok(await C.p.evaluate(() => S.pin === hashPin('1111')), 'le code de CET appareil est gardé (pas celui du fichier)');
  let txt = await C.p.evaluate(() => document.querySelector('.p-body').innerText);
  ok(/Avant la restauration/.test(txt) && /gardées jusqu’au \d+ \S+ \d{4}/.test(txt), 'page Sauvegarde : « Avant la restauration », avec la date d’effacement', txt.match(/Les données d’avant[^\n]*/)?.[0]);
  await C.p.reload(); await C.p.waitForTimeout(3200); /* ménage du démarrage */
  ok((await etat(C.p)).idb === 8, 'le ménage garde la photo d’avant tant que le retour est possible', (await etat(C.p)).idb);
  await secu(C.p, 'backup'); await C.p.click('[data-act=copyUse]'); await C.p.click('.dlg [data-r="1"]'); await C.p.waitForTimeout(500);
  e = await etat(C.p);
  ok(e.noms[0] === 'Tom' && JSON.stringify(e.l) === JSON.stringify(eC.l), 'retour en arrière : Tom et sa photo sont revenus', e);
  await C.p.click('[data-act=copyUse]'); await C.p.click('.dlg [data-r="1"]'); await C.p.waitForTimeout(500);
  ok((await etat(C.p)).noms[0] === 'Léa' && (await etat(C.p)).url === 7, 'on peut encore changer d’avis (retour à la sauvegarde)');
  await C.p.click('[data-act=copyDel]'); await C.p.click('.dlg [data-r="1"]'); await C.p.waitForTimeout(500);
  ok(await C.p.evaluate(() => !localStorage.getItem(STORE + '-avant-import') && !document.querySelector('[data-act=copyUse]')) && (await etat(C.p)).idb === 7, '« Effacer cette copie » : copie et photo d’avant effacées', (await etat(C.p)).idb);
  /* restaurer deux fois le même fichier : pas de photo en double */
  await C.p.setInputFiles('.p-body input[data-import]', bkp); await C.p.click('.dlg [data-r="1"]'); await C.p.waitForTimeout(600);
  ok((await etat(C.p)).idb === 7 && (await etat(C.p)).url === 7, 'même fichier restauré deux fois : aucune photo en double', (await etat(C.p)).idb);
  /* copie « avant » trop ancienne : effacée au démarrage */
  await C.p.evaluate(() => { const k = STORE + '-avant-import'; localStorage.setItem(k, localStorage.getItem(k).replace(/^\{"at":\d+/, '{"at":' + (Date.now() - 8 * 864e5))); });
  await C.p.reload(); await C.p.waitForTimeout(3000);
  ok(await C.p.evaluate(() => !localStorage.getItem(STORE + '-avant-import')), 'après 7 jours : la copie d’avant est effacée toute seule');
  await C.p.evaluate(() => localStorage.setItem(STORE + '-avant-import', JSON.stringify(S))); await C.p.reload(); await C.p.waitForTimeout(3000);
  ok(await C.p.evaluate(() => /^\{"at":\d+,"state":\{/.test(localStorage.getItem(STORE + '-avant-import')) && !!copyRead(CP_UNDO)), 'copie faite par une ancienne version : datée, elle partira aussi dans 7 jours');
  /* fichier dont il manque des photos */
  const jm = JSON.parse(JSON.stringify(j)); const km = Object.keys(jm.media); delete jm.media[km[0]]; jm.media[km[1]] = 'data:text/html;base64,PGI+'; const bkm = path.join(SORTIE, 't429-manque.json'); fs.writeFileSync(bkm, JSON.stringify(jm));
  const D = await page(b, { nom: 'D' }); await D.p.setInputFiles('.onb input[data-import]', bkm); await D.p.waitForTimeout(600);
  ok(/2 photos ou voix manquaient/.test(await toast(D.p)) && (await etat(D.p)).n === 5, 'photos absentes ou refusées dans le fichier : l’adulte est prévenu', await toast(D.p)); await D.ctx.close();

  /* ---------- 4. Vraie suppression ---------- */
  const p = A.p; await p.evaluate(() => { U.psec = 'words'; U.pcat = 'people'; renderParent(); });
  await p.click('[data-act=wdel][data-id=u_nino]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(400);
  let r = await p.evaluate(async () => ({ core: P().core.includes('w:u_nino'), med: Object.keys(P().media), ic: P().icons.u_nino, idb: (await IDB.keys()).length }));
  ok(!r.core && !r.med.some((k) => /u_nino/.test(k)) && !r.ic && r.idb === 4, 'mot supprimé depuis Mots : sa photo, ses voix et sa place dans les mots essentiels partent aussi', r);
  await p.evaluate(() => { closeLayer(); U.tab = 'feel'; U.edit = true; render(); openSheet(listSheet('emo', 'ue_zen')); });
  await p.waitForTimeout(150);
  ok(await p.evaluate(() => /Retirer de l'écran/.test(document.querySelector('.sheet-card').innerText) && !!document.querySelector('[data-act=eDelItem]')), 'émotion créée par l’adulte : « Retirer de l’écran » et « Supprimer »');
  await p.click('[data-act=eRemove]'); await p.waitForTimeout(150); await p.evaluate(() => openSheet(bankSheet('emo'))); await p.waitForTimeout(100);
  ok(!!(await p.$('.sheet-card [data-act=eAdd][data-id=ue_zen] img')), 'émotion retirée de l’écran : on la retrouve, avec sa photo, dans « Ajouter »');
  await p.click('.sheet-card [data-act=eAdd][data-id=ue_zen]'); await p.evaluate(() => { closeLayer(); }); await p.waitForTimeout(100); await p.evaluate(() => openSheet(listSheet('emo', 'ue_zen'))); await p.waitForTimeout(100);
  await p.click('[data-act=eDelItem]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(300);
  r = await p.evaluate(async () => ({ e: P().emos.includes('ue_zen') || P().emoCustom.length, idb: (await IDB.keys()).length }));
  ok(!r.e && r.idb === 3, 'émotion supprimée : sa photo aussi', r);
  /* mot essentiel créé */
  await p.evaluate(async () => { const q = P(); q.coreCustom.push({ id: 'cc_viens', w: 'Viens', say: 'Viens avec moi', ic: 'etoile' }); q.core.push('cc_viens'); await setMedia('core:cc_viens', 'voice', new Blob(['x'], { type: 'audio/webm' })); U.tab = 'talk'; render(); openSheet(coreSheet('cc_viens')); }); await p.waitForTimeout(100);
  await p.click('[data-act=coreRemove]'); await p.waitForTimeout(100); await p.evaluate(() => openSheet(corePickSheet(null))); await p.waitForTimeout(100);
  ok(!!(await p.$('.sheet-card [data-act=coreSet][data-id=cc_viens]')), 'mot essentiel créé puis retiré : proposé à nouveau');
  await p.click('.sheet-card [data-act=coreSet][data-id=cc_viens]'); await p.waitForTimeout(100); await p.evaluate(() => openSheet(coreSheet('cc_viens'))); await p.waitForTimeout(100);
  await p.click('[data-act=coreDel]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(async () => !P().coreCustom.length && !P().core.includes('cc_viens') && (await IDB.keys()).length === 3), 'mot essentiel créé puis supprimé : sa voix aussi');
  /* dossier */
  await p.evaluate(() => { U.edit = true; render(); openSheet(folderSheet('f_foot')); }); await p.waitForTimeout(100); await p.click('[data-act=folderDel]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(async () => !P().folders.length && (await IDB.keys()).length === 2), 'dossier supprimé : sa photo aussi');
  /* photo remplacée : l'ancienne est effacée */
  await p.evaluate(async () => { U.edit = false; await setMedia('pomme', 'photo', new Blob([new Uint8Array(55)], { type: 'image/png' })); });
  ok(await p.evaluate(async () => (await IDB.keys()).length === 2 && (await IDB.get(P().media.pomme.photo)).size === 55), 'photo remplacée : l’ancienne est effacée');
  /* restes d'une ancienne version : nettoyés au démarrage, le reste n'est pas touché */
  await p.evaluate(async () => { await IDB.put('ph:vieux:u_x', new Blob(['x'], { type: 'image/png' })); await IDB.put('ph:p:u_parti', new Blob(['x'], { type: 'image/png' })); P().media.u_parti = { photo: 'ph:p:u_parti' }; save(); }); await p.waitForTimeout(250);
  await p.reload(); await p.waitForTimeout(3300);
  ok(await p.evaluate(async () => (await IDB.keys()).length === 2 && !P().media.u_parti && !!P().media.pomme.photo && !!P().media.avatar.photo), 'démarrage : restes d’anciennes suppressions effacés, photos utiles gardées');
  /* personne et historique : plus rien dans les copies non plus */
  await p.evaluate(() => { const q = newProfile({ name: 'Zoé-Secret', lang: 'fr', lvl: 2 }); S.profiles.push(q); S.log.push({ t: Date.now(), p: q.id, k: 'say', x: 'phrase de Zoé' }); save(); }); await p.waitForTimeout(250);
  await p.evaluate(() => { dayCopy(true); localStorage.setItem(STORE + '-avant-import', copyWrap(JSON.stringify(S))); localStorage.setItem(STORE + '-secours-123', JSON.stringify(S)); U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'kids'; U.editProfile = S.profiles[1].id; renderParent(); });
  await p.click('[data-act=pdel]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(400);
  r = await p.evaluate(() => Object.keys(localStorage).filter((k) => /Zoé/.test(localStorage.getItem(k))));
  ok(!r.length, 'personne supprimée : son nom et ses phrases ne sont plus nulle part dans l’appareil', r);
  await p.evaluate(() => { logIt('pain', { z: 'ventre', l: 2 }); logIt('say', { x: 'douleur secrète' }); dayCopy(true); U.psec = 'report'; renderParent(); }); await p.waitForTimeout(250);
  await p.click('[data-act=rclear]'); await p.click('.dlg [data-r="1"]'); await p.waitForTimeout(300);
  r = await p.evaluate(() => Object.keys(localStorage).filter((k) => /douleur secrète/.test(localStorage.getItem(k))));
  ok(!r.length && await p.evaluate(() => S.log.length === 0 && !!localStorage.getItem(STORE + '-jour')), 'historique effacé : aussi dans la copie du jour', r);

  /* ---------- 5. Données abîmées : jamais de page blanche ---------- */
  const vue = (q) => q.evaluate(() => ({ onb: !!document.querySelector('.onb'), nom: S && P().name, vide: !document.querySelector('#main').children.length && !document.querySelector('.onb'), toast: document.getElementById('toast').textContent, sec: Object.keys(localStorage).filter((k) => /-secours-/.test(k)).length }));
  const casse = async (q, v) => { await q.evaluate(([k, v]) => { clearTimeout(saveT); saveT = 0; localStorage.setItem(k, v); }, [KEY, v]); await q.reload(); await q.waitForTimeout(600); return vue(q); };
  await p.reload(); await p.waitForTimeout(3000);
  let v = await casse(p, '{abîmé');
  ok(v.nom === 'Léa' && !v.onb && v.sec === 1 && /copie du \d+ \S+ \d{4} a été reprise/.test(v.toast), 'données illisibles : la copie du jour est reprise, avec un message, l’original est mis de côté', v);
  ok((await etat(p)).url === 2, 'les photos sont toujours là');
  const bon = await p.evaluate((k) => localStorage.getItem(k), KEY);
  const abime = (fn) => { const s = JSON.parse(bon); fn(s, s.profiles[0]); return JSON.stringify(s); };
  const CAS = { 'onglets en texte': (s, q) => { q.tabs = 'talk'; }, 'mots ajoutés = nombre': (s, q) => { q.custom = 5; }, 'mot vide dans la liste': (s, q) => { q.custom = [null, 3, { id: 'u_1' }]; }, 'historique en texte': (s) => { s.log = 'x'; }, 'historique abîmé': (s) => { s.log = [null, 'x', { p: 1 }]; },
    'journée vide de sens': (s, q) => { q.day = [null, { a: 4 }, {}]; }, 'mots essentiels = objet': (s, q) => { q.core = {}; }, 'vitesse de voix en texte': (s, q) => { q.rate = 'vite'; }, 'grille impossible': (s, q) => { q.grid = 7; }, 'personne nulle dans la liste': (s) => { s.profiles.unshift(null); }, 'personne actuelle inconnue': (s) => { s.cur = 'personne'; },
    'photos = liste': (s, q) => { q.media = [1]; }, 'progrès en texte': (s, q) => { q.learn = 'x'; }, 'progrès abîmés': (s, q) => { q.learn = { items: 3, skills: [], sessions: {}, set: 'z' }; }, 'progrès pleins de trous': (s, q) => { q.learn = { items: { 'w:eau': null, 'w:pomme': 4 }, skills: { see: 'x' }, sessions: [null, 4], set: { off: 3, focus: 'x' } }; }, 'langue inconnue': (s, q) => { q.lang = 'xx'; }, 'dossiers sans nom': (s, q) => { q.folders = [{ id: 'f_1' }]; }, 'réglages nuls': (s, q) => { Object.keys(q).forEach((k) => { if (!['id', 'name'].includes(k)) q[k] = null; }); } };
  for (const [nom, fn] of Object.entries(CAS)) {
    const n0 = errs.length; v = await casse(p, abime(fn));
    /* tous les écrans s'ouvrent encore */
    const ecrans = await p.evaluate(() => { const ko = []; if (!S) return ['pas de données']; for (const tb of TABS) { try { U.tab = tb; U.cat = 'home'; render(); if (!document.querySelector('#main').children.length) ko.push(tb + ' vide'); } catch (x) { ko.push(tb + ' ' + x.message); } } U.unlockUntil = Date.now() + 1e7; try { openParent(); for (const [k] of PSEC) { U.psec = k; renderParent(); } } catch (x) { ko.push('parents ' + U.psec + ' ' + x.message); } return ko; });
    ok(v.nom === 'Léa' && !v.vide && !v.onb && !ecrans.length && errs.length === n0, 'données abîmées (' + nom + ') : l’appli s’ouvre, Léa est là, tous les écrans marchent', ecrans.length || v.nom !== 'Léa' ? { v, ecrans } : undefined);
  }
  /* aucune copie lisible : accueil avec explication, l'original gardé, une seule copie même après plusieurs ouvertures */
  await p.evaluate(() => { localStorage.setItem(STORE + '-jour', 'x'); }); v = await casse(p, '{illisible2'); await p.reload(); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(400); v = await vue(p);
  ok(v.onb && v.sec === 1 && await p.evaluate(() => /ne s’ouvrent plus/.test(document.querySelector('.onb').innerText)), 'aucune copie lisible : accueil avec une explication et le bouton de restauration, une seule copie de côté', v);
  await p.screenshot({ path: path.join(SORTIE, 't429-accueil-donnees-abimees.png') });
  await p.setInputFiles('.onb input[data-import]', bk); await p.waitForTimeout(600);
  ok((await etat(p)).url === 7, 'et la sauvegarde remet tout, photos comprises');
  /* données mises de côté mais lisibles par une version plus récente */
  await p.evaluate((s) => { secKeys().forEach(ls.del); localStorage.setItem(STORE + '-secours-' + Date.now(), s); U.unlockUntil = Date.now() + 1e7; openParent(); U.psec = 'backup'; renderParent(); }, bon);
  ok(/Données retrouvées/.test(await p.evaluate(() => document.querySelector('.p-body').innerText)), 'données mises de côté devenues lisibles : proposées dans Sauvegarde');
  await p.evaluate(() => { secKeys().forEach(ls.del); localStorage.setItem(STORE + '-secours-' + (Date.now() - 31 * 864e5), '{x'); }); await p.reload(); await p.waitForTimeout(3000);
  ok(await p.evaluate(() => !secKeys().length), 'après 30 jours : les données mises de côté sont effacées');
  /* mémoire pleine : les copies cèdent leur place aux vraies données */
  v = await p.evaluate(() => { dayCopy(true); const f = Storage.prototype.setItem; let plein = true; Storage.prototype.setItem = function (k, x) { if (plein && localStorage.getItem(STORE + '-jour') !== null) throw new Error('QuotaExceeded'); return f.call(this, k, x); }; P().favs.push('Phrase gardée'); const r = writeState(); Storage.prototype.setItem = f; return { r, ok: /Phrase gardée/.test(localStorage.getItem(STORE)), jour: !!localStorage.getItem(STORE + '-jour') }; });
  ok(v.r && v.ok && !v.jour, 'mémoire pleine : une copie est effacée pour enregistrer les vraies données', v);

  /* ---------- 6. Appli installée ---------- */
  const N = { prefs: {}, files: {} }, I = await page(b, { natif: N, nom: 'appli' }), q = I.p; await onb(q); await remplir(q); await q.waitForTimeout(300);
  const med = () => Object.keys(N.files).filter((k) => /^LIBRARY\/media\//.test(k));
  ok(med().length === 7 && /^data:image\/jpeg;base64,/.test(N.files[med().find((k) => /ph\.p.*pomme/.test(k))]), 'appli installée : chaque photo et chaque voix a une 2e copie dans les fichiers de l’appli', med().length);
  await q.evaluate(async () => { for (const k of await IDB.keys()) await new Promise((r) => { const o = indexedDB.open('ensemble-media'); o.onsuccess = () => { const x = o.result.transaction('m', 'readwrite'); x.objectStore('m').clear(); x.oncomplete = () => { o.result.close(); r(); }; }; }); });
  await q.reload(); await q.waitForTimeout(700); e = await etat(q);
  ok(e.url === 7 && JSON.stringify(e.l) === JSON.stringify(eA.l), 'photos vidées par le téléphone : reprises depuis la 2e copie', e);
  /* installation d'avant 4.30 : la 2e copie est faite au démarrage ; export resté dans le cache effacé */
  N.files = { 'CACHE/je-parle-avec-toi-sauvegarde-2026-12-20.json': '{}', 'CACHE/autre.txt': 'x' }; await q.reload(); await q.waitForTimeout(3600);
  ok(med().length === 7, 'mise à jour d’une ancienne installation : 2e copie créée au démarrage', med().length);
  ok(!('CACHE/je-parle-avec-toi-sauvegarde-2026-12-20.json' in N.files) && 'CACHE/autre.txt' in N.files, 'ancien fichier d’export laissé dans l’appli : effacé (et rien d’autre)');
  await q.evaluate(async () => { purgeWords(['u_nino']); P().custom = []; save(); }); await q.waitForTimeout(300);
  ok(med().length === 4, 'mot supprimé : la 2e copie de ses photos et voix aussi', med().length);
  /* les deux copies des données sont abîmées : la copie du jour, sinon l'accueil, jamais une page blanche */
  await q.waitForTimeout(300); await q.evaluate(() => { clearTimeout(saveT); saveT = 0; localStorage.setItem(STORE, '{"profiles":[{"id":"p1","tabs":7}],"log":4}'); });
  await q.reload(); await q.waitForTimeout(500); v = await vue(q);
  ok(!v.vide && !!v.nom !== undefined && !v.onb, 'appli installée, données incomplètes : ouverte quand même', v);
  await q.evaluate(() => { clearTimeout(saveT); saveT = 0; localStorage.setItem(STORE, '{x'); localStorage.removeItem(STORE + '-jour'); }); N.prefs[KEY] = '{"profiles":"non"}';
  await q.reload(); await q.waitForTimeout(600); v = await vue(q);
  ok(v.onb && !v.vide, 'appli installée, deux copies abîmées : accueil, pas de page blanche', v);
  await I.ctx.close();

  /* ---------- 7. Anglais et tablette ---------- */
  const E = await page(b, { nom: 'EN', loc: 'en-US', vp: { width: 1024, height: 768 } });
  ok(await E.p.evaluate(() => /I already have a backup/.test(document.querySelector('.onb').innerText)), 'anglais : « I already have a backup »');
  const sz = await E.p.evaluate(() => { const r = document.querySelector('.onb-bk').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), document.documentElement.scrollWidth <= innerWidth]; });
  ok(sz[1] >= 44 && sz[2], 'bouton assez grand, rien ne dépasse', sz);
  await E.p.screenshot({ path: path.join(SORTIE, 't429-accueil-en.png') });
  ok(!errs.length, 'aucune erreur console', errs);
  await b.close();
})().catch((e) => { console.log('ÉCHEC exception ' + e.message.split('\n')[0] + ' ' + (e.stack || '').split('\n')[1]); process.exit(1); });
