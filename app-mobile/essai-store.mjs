/* Essai de la version du Play Store (celle qui sera envoyée, sans abonnement) sur un Android émulé, lancé par GitHub (android.yml, « store »).
   node essai-store.mjs fichier.apk dossier-captures
   Cette version n'a pas de port de débogage : on lit l'écran comme le fait un lecteur d'écran (uiautomator) et on appuie aux mêmes endroits.
   3e mot « interne » : même essai avec la même appli ouverte au débogage (APK de test sans abonnement), pour lire aussi ce qui se passe dedans. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const [apk, dir = 'captures-store', interne] = process.argv.slice(2), PKG = 'com.jeparleavectoi.app';
mkdirSync(dir, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8, timeout: 120000 });
const sh = (c) => { try { return adb('shell', c).trim(); } catch (e) { return 'ERREUR ' + String(e.stderr || e.message).slice(0, 200); } };
const shot = (n) => { try { writeFileSync(`${dir}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8, timeout: 60000 })); } catch (e) { console.log('capture : ' + e.message); } };
const L = []; let bad = 0;
const ok = (c, m, x) => { const l = (c ? 'OK ' : 'ÉCHEC ') + m + (x === undefined ? '' : ' → ' + JSON.stringify(x).slice(0, interne ? 2600 : 700)); console.log(l); L.push(l); if (!c) bad++; };
const ent = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function ecran() {
  sh('uiautomator dump /sdcard/e.xml');
  return [...sh('cat /sdcard/e.xml').matchAll(/<node ([^>]*)>/g)].map((m) => { const g = (k) => ent((m[1].match(new RegExp(`(?:^| )${k}="([^"]*)"`)) || [])[1] || ''); const b = g('bounds').match(/\d+/g); return { t: (g('text') + ' ' + g('content-desc')).trim(), c: g('class'), b: b && b.map(Number) }; });
}
const textes = (l) => l.map((x) => x.t).filter(Boolean);
async function trouve(re, cls, ms = 45000) { const a = Date.now(); while (Date.now() - a < ms) { const n = ecran().filter((x) => x.b && x.b[3] > x.b[1] && (re ? re.test(x.t) : true) && (!cls || cls.test(x.c))).pop(); if (n) return n; await wait(700); } throw new Error('pas trouvé à l’écran : ' + (re || cls) + ' ; vu : ' + textes(ecran()).join(' | ').slice(0, 500)); }
const appuie = async (re, cls) => { const n = await trouve(re, cls); sh(`input tap ${(n.b[0] + n.b[2]) >> 1} ${(n.b[1] + n.b[3]) >> 1}`); await wait(900); return n; };
/* clavier ouvert : la touche Retour le ferme, comme le ferait un adulte */
const clavier = async () => { for (let i = 0; i < 4 && /mInputShown=true/.test(sh('dumpsys input_method | grep mInputShown')); i++) { sh('input keyevent 4'); await wait(900); } };
const PAYE = /subscri|abonnement|3[.,]99|free trial|essai gratuit|demo|démo/i;
/* lire l'intérieur de la page (APK de débogage seulement) */
async function dedans(expression) {
  adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + sh('pidof ' + PKG).split(/\s+/)[0]);
  const pg = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((x) => x.type === 'page' && x.webSocketDebuggerUrl), ws = new WebSocket(pg.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('débogage')); });
  const r = await new Promise((res) => { ws.onmessage = (e) => res(JSON.parse(e.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } })); }); ws.close();
  return r.result.exceptionDetails ? 'ERREUR ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300) : r.result.result.value;
}
const ETAT = `(() => { const g = document.querySelector('#main .grid'), c = g && g.querySelector('.cell'), b = c && c.getBoundingClientRect(); return { classe: g && g.className, hfs: g && g.style.getPropertyValue('--hfs'), veut: b && Math.max(12, Math.min(b.width * 0.11, b.height * 0.18, 20)).toFixed(1) + 'px', textes: g && [...g.querySelectorAll('.lbl')].slice(0, 3).map((l) => l.innerText + ' ' + getComputedStyle(l).fontSize), ecran: innerWidth + 'x' + innerHeight, erreurs: errList(), suivi: window.__suivi }; })()`;
(async () => {
  sh('pm uninstall ' + PKG); adb('install', '-r', apk);
  const info = sh(`dumpsys package ${PKG} | grep -E "versionCode|versionName|targetSdk"`).replace(/\s+/g, ' ');
  ok(/versionCode=\d{5}/.test(info) && /targetSdk=3[6-9]/.test(info), 'version installée', info);
  sh(`am start -W -n ${PKG}/.MainActivity`); await trouve(/^(Start|Commencer)$/); shot('1-accueil');
  ok(!textes(ecran()).some((x) => PAYE.test(x)), 'premier écran : ni abonnement, ni prix, ni mode démo');
  await appuie(/^(Start|Commencer)$/); await appuie(null, /EditText/); sh('input text Lea'); await wait(500); await clavier();
  for (let i = 0; i < 6 && !ecran().some((x) => /^(Continue|Continuer)$/.test(x.t) && x.b && x.b[3] - x.b[1] > 40); i++) { sh('input swipe 540 1600 540 700 300'); await wait(700); }
  shot('2-personne'); await appuie(/^(Continue|Continuer)$/); await clavier();
  if (interne) await dedans(`(() => { const t0 = performance.now(), n = window.__suivi = [], note = (q) => { const g = document.querySelector('#main .grid'); n.length < 40 && n.push([Math.round(performance.now() - t0), q, g && g.className, g && g.style.getPropertyValue('--hfs'), innerHeight, document.querySelector('#main').clientHeight]); }; new MutationObserver(() => note('affichage')).observe(document.getElementById('main'), { childList: true }); addEventListener('resize', () => note('resize')); new ResizeObserver(() => note('zone')).observe(document.getElementById('main')); return 1; })()`);
  await appuie(/Continue without a code|Continuer sans code/); await trouve(/^(Yes|Oui)\b/); await wait(1000); shot('3-parler');
  /* « copie native lente » : simple note quand l'émulateur met plus de 5 s à répondre (cas prévu, l'accueil s'affiche), pas une erreur */
  if (interne) { const x = await dedans(ETAT); ok(/sized/.test(x.classe) && x.hfs === x.veut && !x.erreurs.some((r) => r.m !== 'copie native lente'), 'taille des mots calculée, aucune erreur dans le journal', x); }
  const v = textes(ecran());
  ok(v.some((x) => /^(Yes|Oui)\b/.test(x)) && !v.some((x) => PAYE.test(x)), 'après le premier lancement : l’appli est ouverte, sans rien demander à payer', v.slice(0, 25));
  sh('am force-stop ' + PKG); await wait(800); sh('cmd connectivity airplane-mode enable'); await wait(1500); sh(`am start -W -n ${PKG}/.MainActivity`); await trouve(/^(Yes|Oui)\b/);
  /* le relevé d'écran d'Android rate parfois (« null root node ») : on le refait pendant 20 s ; une vraie perte échoue toujours */
  ok(await trouve(/Lea/, null, 20000).then(() => true, () => false), 'arrêtée puis rouverte en mode avion : la personne est toujours là'); shot('4-rouverte'); if (interne) { const x = await dedans(ETAT); ok(/sized/.test(x.classe) && x.hfs === x.veut, 'rouverte : mêmes tailles', x); } sh('cmd connectivity airplane-mode disable');
  /* seulement les plantages de l'appli : l'outil de lecture d'écran d'Android (UiAutomation) plante parfois tout seul */
  const mort = sh('logcat -d -b crash').split(/(?=FATAL EXCEPTION|\*\*\* \*\*\*)/).filter((x) => x.includes(PKG)).map((x) => x.slice(0, 400)); ok(!mort.length, 'aucun plantage de l’appli', mort.slice(0, 3));
})().catch((e) => { ok(false, 'essai interrompu : ' + e.message); shot('erreur'); }).finally(() => { console.log(`::${bad ? 'error' : 'notice'} title=Version Play Store::${L.join('\n').slice(0, 3800).replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`); process.exit(bad ? 1 : 0); });
