/* Essai de l'APK sur un vrai Android (émulateur, lancé par GitHub : .github/workflows/android.yml, travail « essai »).
   node essai-android.mjs fichier.apk dossier-captures
   Parle à la page de l'appli par le port de débogage (APK de test seulement) et appuie sur les vrais boutons d'Android avec adb.
   Limite : un émulateur n'est pas un téléphone (voix, micro et vitesse peuvent être différents). */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const [apk, dir = 'captures-android'] = process.argv.slice(2), PKG = 'com.jeparleavectoi.app', PORT = 9222;
mkdirSync(dir, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8, timeout: 120000 });
const sh = (c) => { try { return adb('shell', c).trim(); } catch (e) { return 'ERREUR ' + String(e.stderr || e.message).trim().slice(0, 300); } };
const shot = (n) => { try { writeFileSync(`${dir}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8, timeout: 60000 })); } catch (e) { console.log('capture ' + n + ' : ' + e.message); } };
/* Résultats par groupe : GitHub n'affiche que 10 annonces par étape */
let G = [], bad = 0;
const ok = (c, m, x) => { const l = (c ? 'OK ' : 'ÉCHEC ') + m + (x === undefined ? '' : ' → ' + (typeof x === 'string' ? x : JSON.stringify(x))); console.log(l); G.push(l); if (!c) bad++; };
const info = (m) => { console.log('INFO ' + m); G.push('INFO ' + m); };
const flush = (titre) => { const s = G.join('\n').slice(0, 3800).replace(/%/g, '%25').replace(/\r?\n/g, '%0A'); console.log(`::${G.some((l) => l.startsWith('ÉCHEC')) ? 'error' : 'notice'} title=${titre}::${s}`); G = []; };
let ws, n = 0; const att = new Map(), errs = [];
async function connect(max = 90) {
  if (ws) { try { ws.close(); } catch (e) { /* déjà fermé */ } ws = null; }
  for (let i = 0; i < max; i++, await wait(1000)) {
    try {
      if (process.env.CDP_DIRECT !== '1') { const pid = adb('shell', 'pidof ' + PKG).trim().split(/\s+/)[0]; if (!pid) continue; adb('forward', `tcp:${PORT}`, `localabstract:webview_devtools_remote_${pid}`); }
      const pg = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page' && x.webSocketDebuggerUrl); if (!pg) continue;
      const w = new WebSocket(pg.webSocketDebuggerUrl);
      await new Promise((res, rej) => { w.onopen = res; w.onerror = () => rej(new Error('ws')); });
      w.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && att.has(m.id)) { att.get(m.id)(m); att.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errs.push(String((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 200)); };
      ws = w; await cdp('Runtime.enable');
      for (let j = 0; j < 40; j++, await wait(250)) if (await ev('typeof APP_VERSION === "string" && document.readyState === "complete"').catch(() => false)) return;
    } catch (e) { if (i === max - 1) throw e; }
  }
  throw new Error('l’appli ne répond pas');
}
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++n, T = setTimeout(() => { att.delete(id); rej(new Error('pas de réponse : ' + method)); }, 30000); att.set(id, (m) => { clearTimeout(T); m.error ? rej(new Error(m.error.message)) : res(m.result); }); ws.send(JSON.stringify({ id, method, params })); });
async function ev(expression) { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; }
/* accueil ou appli affichés (téléphone émulé : parfois plusieurs secondes) */
const affiche = async () => { const a = Date.now(); while (Date.now() - a < 30000) { if (await ev('!!document.querySelector(".onb [data-do=next]") || (!!S && (!document.querySelector("#app").hidden || !document.querySelector("#lock").hidden))').catch(() => false)) return Date.now() - a; await wait(250); } return -1; };
const start = async () => { sh(`am start -W -n ${PKG}/.MainActivity`); await connect(); await wait(1500); };
const restart = async () => { sh('am force-stop ' + PKG); await wait(800); await start(); };
let appuis = 0; const back = async () => { appuis++; sh('input keyevent 4'); await wait(700); };
/* si Retour rate : savoir si l'appui est arrivé jusqu'à l'appli, et quelle fenêtre était devant (message d'Android « ne répond pas »…) */
const focus = () => sh('dumpsys window | grep -E "mCurrentFocus|mFocusedWindow"').replace(/\s+/g, ' ').slice(0, 300);
const blocages = () => sh('logcat -d -b system,main | grep "ANR in"').split('\n').filter((x) => /ANR in [a-z]/.test(x)).map((x) => x.replace(/.*ANR in/, 'ANR in').slice(0, 120));
const okR = async (c, m, x) => ok(c, m, c ? x : { ...(x && typeof x === 'object' ? x : { vu: x }), appuis, recus: await ev('window.BK').catch(() => '?'), fenetre: focus(), blocages: blocages().slice(-4) });
const front = () => /ResumedActivity[^\n]*com\.jeparleavectoi\.app/.test(sh('dumpsys activity activities | grep ResumedActivity'));
const premier = async () => { await ev(`(async () => { const w = (x) => new Promise((r) => setTimeout(r, x)); const c = (s) => { const e = document.querySelector(s); if (!e) throw new Error('absent : ' + s); e.click(); }; c('[data-do=next]'); await w(200); document.querySelector('input[name=name]').value = 'Léa'; c('input[name=lvl][value="3"]'); c('button[type=submit]'); await w(300); c('[data-do=nopin]'); await w(800); })()`); await abonne(); };
/* Écran d'abonnement de la démo : acheter, confirmer, attendre que l'appli s'affiche vraiment */
const abonne = () => ev(`(async () => { const w = (x) => new Promise((r) => setTimeout(r, x)), app = document.querySelector('#app'); for (let i = 0; i < 40 && app.hidden; i++) { const d = document.querySelector('.dlg [data-r="1"]'), b = document.querySelector('[data-act=payBuy]:not([disabled])'); if (d) d.click(); else if (b) b.click(); await w(250); } return !app.hidden; })()`);

/* téléphone à peine démarré : attendre que son écran d'accueil soit vraiment là. Vu sur GitHub le 22/12 : l'écran d'accueil d'Android plante
   au démarrage et son message « ne répond pas » avale les appuis sur Retour ; on le relance alors (rien à voir avec l'appli) */
const pret = async () => { const a = Date.now(); let f = '', relances = 0; sh('input keyevent 3'); for (;;) { f = focus(); if (/launcher/i.test(f) && !/Not Responding/.test(f)) break; if (Date.now() - a > 90000) break; if (/Not Responding/.test(f)) { relances++; sh('am force-stop com.google.android.apps.nexuslauncher; input keyevent 3'); } await wait(1500); } info('téléphone prêt en ' + (Date.now() - a) + ' ms, écran d’accueil relancé ' + relances + ' fois : ' + f); };

async function essai() {
  sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put global animator_duration_scale 0; settings put global hide_error_dialogs 1');
  await pret();
  if (apk) adb('install', '-r', '-g', apk);
  await start();
  info('Android ' + sh('getprop ro.build.version.release') + ', moteur ' + (await ev('(navigator.userAgent.match(/Chrome\\/[\\d.]+/)||[""])[0]')) + ', appli ' + (await ev('APP_VERSION')));
  const pl = await ev('["App","Filesystem","Haptics","NativePurchases","Preferences","Share","SpeechRecognition","SystemBars","TextToSpeech"].filter((x) => !window.Capacitor.isPluginAvailable(x))');
  ok(!pl.length, 'tous les modules de l’appli sont là', pl);
  const attente = await affiche(); info('accueil affiché ' + attente + ' ms après l’ouverture de la page'); shot('1-accueil'); await premier();
  ok(await ev('!!S && P().name === "Léa" && !document.querySelector("#app").hidden'), 'premier lancement terminé, appli ouverte (abonnement de démonstration)');
  shot('2-parler');
  const zones = await ev('(() => { const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; }; const cs = getComputedStyle(document.querySelector(".top")); return { h: innerHeight, w: innerWidth, haut: r(".top"), bas: r("#tabs"), margeHaut: cs.paddingTop, vh: document.documentElement.scrollHeight }; })()');
  ok(zones.haut[1] > 20 && zones.bas[1] - zones.bas[0] > 40 && zones.bas[1] <= zones.h + 1 && zones.vh <= zones.h + 1, 'l’écran tient entièrement (rien sous la barre du bas)', zones);
  flush('Ouverture');

  await ev('window.BK = 0; window.Capacitor.Plugins.App.addListener("backButton", () => { window.BK++; }); 1'); await wait(300); appuis = 0;
  await ev('document.querySelector("[data-act=folder][data-id=food]").click()'); await back();
  await okR(front() && await ev('U.cat === "home"'), 'bouton Retour d’Android : du dossier à l’accueil');
  await ev('document.querySelector("[data-act=search]").click()'); await wait(2000); await back(); for (let i = 0; i < 10 && /mInputShown=true/.test(sh('dumpsys input_method | grep mInputShown')); i++) await wait(300); if (await ev('U.layer')) await back(); /* le 1er appui ferme d’abord le clavier */
  await okR(front() && !(await ev('U.layer')), 'Retour ferme la recherche');
  await ev('U.unlockUntil = Date.now() + 1e7; openParent(); document.querySelector("[data-act=psec][data-k=voice]").click()'); await wait(500); shot('3-voix'); await back();
  const rub = await ev('({ l: U.layer, s: U.psec })'); await back(); if (await ev('U.layer')) await back();
  await okR(front() && !(await ev('U.layer')), 'Retour dans l’espace parents : rubrique, menu, appli', rub);
  await back(); const msg = await ev('document.querySelector("#toast").textContent'); await okR(front() && /Retour|Back/.test(msg), 'à l’accueil : prévenu avant de quitter', msg);
  const parti = async () => { for (let i = 0; i < 12; i++) { if (!front() || (await ev('document.visibilityState').catch(() => '?')) === 'hidden') return true; await wait(500); } return false; };
  const devant = () => sh('dumpsys activity activities | grep -E "ResumedActivity|mFocusedApp"').replace(/\s+/g, ' ').slice(0, 500);
  await ev('window.RET = []; { const g = goBack; goBack = () => { const r = g(); RET.push(r); return r; }; }');
  appuis += 2; sh('input keyevent 4; sleep 1; input keyevent 4'); const vu = await parti(); /* deux appuis à 1 s d’écart, comme un doigt */
  await okR(vu, '2e appui : l’appli passe en arrière-plan', vu ? undefined : { devant: devant(), page: await ev('({ v: document.visibilityState, msg: document.querySelector("#toast").textContent })') });
  if (!vu) { info('demande directe : ' + (await ev('window.Capacitor.Plugins.App.minimizeApp().then(() => "acceptée", (e) => "refusée : " + e.message)')) + ' ; arrière-plan : ' + (await parti()) + ' ; ' + devant()); sh('input keyevent 3'); info('et le bouton Accueil d’Android : ' + ((await parti()) ? 'quitte l’appli' : 'ne la quitte pas non plus (émulateur)')); }
  await start(); ok(front() && await ev('P().name === "Léa"'), 'rouverte au même endroit');
  await ev('location.href = document.documentElement.lang === "fr" ? "confidentialite.html" : "privacy.html"'); await wait(2500); await back(); await wait(1500); await connect();
  ok(front() && await ev('!!S && P().name === "Léa"'), 'page légale : Retour revient dans l’appli'); flush('Bouton Retour');

  const v = await ev('(async () => { let l = []; for (let i = 0; i < 20 && !l.length; i++) { l = await window.Capacitor.Plugins.TextToSpeech.getSupportedVoices().then((r) => r.voices, () => []); if (!l.length) await new Promise((r) => setTimeout(r, 500)); } return { n: l.length, fr: l.filter((x) => /^fr/i.test(x.lang)).map((x) => x.voiceURI), en: l.filter((x) => /^en/i.test(x.lang)).length }; })()');
  info(`voix du téléphone : ${v.n}, dont ${v.fr.length} en français ${JSON.stringify(v.fr.slice(0, 6))} et ${v.en} en anglais`);
  const dit = async (lang) => ev(`window.Capacitor.Plugins.TextToSpeech.speak({ text: 'Bonjour', lang: '${lang}', rate: 1, pitch: 1, volume: 1 }).then(() => 'dite', (e) => 'refusée : ' + e.message)`).catch((e) => String(e.message));
  info('phrase en français : ' + (await dit('fr-FR')) + ' ; en anglais : ' + (await dit('en-US')));
  const opts = await ev('(async () => { await loadNativeVoices(); openParent(); document.querySelector("[data-act=psec][data-k=voice]").click(); await new Promise((r) => setTimeout(r, 500)); const o = [...document.querySelectorAll("select[data-pset=voice] option")].map((x) => x.textContent); closeLayer(); return o; })()');
  info('liste proposée à l’adulte : ' + JSON.stringify(opts.slice(0, 8))); flush('Voix');

  /* Micro de « Je parle » : l'émulateur n'entend rien ; on vérifie qu'il s'allume et s'éteint deux fois de suite sans rester bloqué */
  info('reconnaissance vocale sur ce téléphone : ' + (await ev('window.Capacitor.Plugins.SpeechRecognition.available().then((r) => String(r.available), (e) => "refusée : " + e.message)')));
  if (await ev('canListen()')) {
    const mic = await ev('(async () => { const w = (x) => new Promise((r) => setTimeout(r, x)), o = []; S.dictOk = 1; ACT.hear(); await w(500); for (let i = 0; i < 2; i++) { ACT.listenMic(); await w(2500); const on = !!U.listen.on; if (on) ACT.listenMic(); for (let k = 0; k < 40 && (NAT.busy || U.recOld); k++) await w(100); o.push({ on, libre: !NAT.busy && !U.rec && !U.recOld }); await w(300); } closeLayer(); return { o, journal: MLOG.slice(-14) }; })()');
    info('journal du micro : ' + JSON.stringify(mic.journal)); ok(front() && mic.o.every((x) => x.libre), 'micro allumé puis éteint deux fois : jamais bloqué, l’appli continue', mic.o);
  } else ok(await ev('document.querySelector("[data-act=hear]").getAttribute("aria-label") === t("hear_w")'), 'pas de reconnaissance vocale ici : l’appli propose d’écrire la phrase');
  flush('Micro');

  const photo = await ev(`(async () => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').fillRect(0, 0, 40, 40); const b = await new Promise((r) => c.toBlob(r, 'image/png')); await setMedia('pomme', 'photo', b); P().favs.push('Essai de sauvegarde'); save(); await new Promise((r) => setTimeout(r, 1200)); return { k: P().media.pomme.photo, f: await MFILES.keys(), t: b.size }; })()`);
  ok(photo.f.includes(photo.k), 'une photo a bien deux copies', photo);
  const lu = `(async () => { const b = await IDB.get(P().media.pomme.photo); return { nom: P().name, fav: P().favs.includes('Essai de sauvegarde'), photo: b ? b.size : 0 }; })()`;
  await restart(); let r = await ev(lu); ok(r.nom === 'Léa' && r.fav && r.photo === photo.t, 'appli arrêtée de force puis rouverte : tout est là', r);
  await ev('(async () => { clearTimeout(saveT); localStorage.clear(); await new Promise((r) => { const q = indexedDB.open("ensemble-media", 1); q.onsuccess = () => { const x = q.result.transaction("m", "readwrite"); x.objectStore("m").clear(); x.oncomplete = r; }; }); })()'); await wait(300);
  await ev('location.reload()'); await wait(3000); await connect(); r = await ev(`(async () => ({ vide: false, ...(await ${lu}) }))()`);
  ok(r.nom === 'Léa' && r.fav && r.photo === photo.t, 'mémoire du navigateur vidée par le système : mots et photo repris de la 2e copie', r);
  sh('cmd connectivity airplane-mode enable'); await wait(2000); await restart(); await abonne();
  r = await ev(`(async () => ({ net: navigator.onLine, ...(await ${lu}), visible: !document.querySelector('#app').hidden, cases: document.querySelectorAll('.cell').length, images: [...document.querySelectorAll('.cell svg, .cell img')].filter((x) => x.getBoundingClientRect().width > 10).length }))()`);
  ok(r.nom === 'Léa' && r.visible && r.cases > 3 && r.images > 3, 'mode avion : l’appli s’ouvre et montre ses images', r); sh('cmd connectivity airplane-mode disable'); flush('Données et hors ligne');

  await ev('S.theme = "dark"; save(); applyTheme(); render()'); await wait(700); shot('4-sombre');
  sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); await wait(2500); shot('5-horizontal');
  const hz = await ev('({ w: innerWidth, h: innerHeight, vh: document.documentElement.scrollHeight, visible: !document.querySelector("#app").hidden })'); ok(hz.visible && hz.w > hz.h && hz.vh <= hz.h + 1, 'téléphone tourné : l’écran tient', hz); sh('settings put system user_rotation 0'); await wait(1500);
  await ev('S.theme = "auto"; save(); applyTheme(); render()');
  const t = await ev('(async () => { const m = async (f) => { const a = performance.now(); f(); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); return Math.round(performance.now() - a); }; const o = {}; for (let k = 0; k < 3; k++) for (const x of P().tabs) (o[x] = o[x] || []).push(await m(() => { U.tab = x; U.cat = "home"; render(); })); U.tab = P().tabs[0]; render(); return o; })()');
  info('temps d’affichage de chaque onglet (ms, émulateur) : ' + JSON.stringify(t) + ' ; ouverture : ' + (sh(`am force-stop ${PKG}; am start -W -n ${PKG}/.MainActivity`).match(/TotalTime: (\d+)/) || [])[1] + ' ms'); await connect(); flush('Écran');

  /* Sauvegarde Google : seulement si elle est chiffrée (faux service de sauvegarde d'Android, sans compte) */
  const sauve = async (chiffre) => { sh(`settings put secure backup_local_transport_parameters is_encrypted=${chiffre}`); sh('bmgr wipe com.android.localtransport/.LocalTransport ' + PKG); await wait(500); return sh('bmgr backupnow ' + PKG).split('\n').filter((l) => (l.includes(PKG) || /Backup finished/.test(l))).join(' | '); };
  const remet = async () => { adb('uninstall', PKG); adb('install', '-g', apk); const x = sh('bmgr restore 1 ' + PKG); await wait(1500); await start(); await affiche(); return { recu: /restoreFinished: 0/.test(x), nom: await ev('S ? P().name : null') }; };
  info('service de sauvegarde : ' + sh('bmgr enable true') + ' ' + sh('bmgr transport com.android.localtransport/.LocalTransport'));
  const s1 = await sauve(false), a1 = await remet(); ok(a1.nom === null, 'sauvegarde Google non chiffrée : rien n’est envoyé', { s1, a1 });
  await premier(); await wait(1500); sh('input keyevent 3'); await wait(1500); /* bouton Accueil : une appli arrêtée de force n'est jamais sauvegardée */ const s2 = await sauve(true), a2 = await remet(); ok(a2.nom === 'Léa', 'sauvegarde Google chiffrée : données retrouvées sur un appareil neuf', { s2, a2 });
  { const b = blocages(); ok(!b.some((x) => x.includes(PKG)), 'l’appli n’a jamais été bloquée', b.slice(-4)); }
  ok(!errs.length, 'aucune erreur dans l’appli', errs.slice(0, 5)); flush('Sauvegarde du téléphone');
}
/* node essai-android.mjs <apk> <dossier> retour : le bouton Retour répété sur plusieurs premiers lancements, avec et sans clavier ;
   dit pour chaque appui si l'appli l'a reçu, et sinon ce qu'Android en a fait */
async function serie(tours = 3) {
  sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put global animator_duration_scale 0; settings put global hide_error_dialogs 1');
  await pret(); adb('install', '-r', '-g', apk); const ime = () => /mInputShown=true/.test(sh('dumpsys input_method | grep mInputShown')); let perdus = 0;
  for (let i = 1; i <= tours; i++) {
    sh('pm clear ' + PKG); sh('logcat -c'); await start(); await affiche(); await premier(); await ev('window.BK = 0; window.Capacitor.Plugins.App.addListener("backButton", () => { window.BK++; }); 1'); await wait(500);
    const R = [], appui = async (nom, ms) => { const a = await ev('window.BK'), c = ime(), t = Date.now(); await back(); while (Date.now() - t < ms && (await ev('window.BK')) === a) await wait(150); const recu = (await ev('window.BK')) - a; R.push({ nom, clavier: c, recu, ms: Date.now() - t, apres: await ev('({ c: U.cat, l: U.layer || "" })') }); return recu; };
    R.push({ nom: 'départ', clavier: ime() });
    for (let k = 0; k < 2; k++) { await ev('document.querySelector("[data-act=folder][data-id=food]").click()'); await wait(300); if (!(await appui('dossier', 4000))) { perdus++; await ev('U.cat = "home"; render()'); } }
    await ev('document.querySelector("[data-act=search]").click()'); await wait(2000);
    const c = ime(), a = await appui('recherche 1', c ? 1500 : 4000); let b = a; for (let k = 2; k < 5 && (await ev('U.layer')); k++) { b = await appui('recherche ' + k, 4000); if (!b) perdus++; }
    if (await ev('U.layer')) await ev('closeLayer()');
    info('tour ' + i + ' : ' + JSON.stringify(R)); if (R.some((x, k) => k && !x.recu && !x.clavier)) info('journal d’Android : ' + sh('logcat -d -v time | grep -E "CoreBackPreview|BackInvoked|BackDispatcher|BackCallback" | tail -30').split('\n').map((x) => x.slice(6, 330)).join('\n   '));
  }
  ok(!perdus, 'bouton Retour répété : aucun appui perdu', { tours, perdus }); flush('Bouton Retour répété');
}
(process.argv[4] === 'retour' ? serie() : essai()).catch((e) => { ok(false, 'essai interrompu : ' + String(e.stack || e.message).slice(0, 600)); shot('erreur'); }).finally(() => { flush('Fin'); process.exit(bad ? 1 : 0); });
