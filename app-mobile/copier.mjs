/* Copie l'appli web (dossier ../ensemble) dans www/ pour Capacitor. Marche sur Windows, Mac et Linux.
   - Pas de service worker : dans l'appli, les fichiers sont déjà sur le téléphone.
   - Pas de ligne Content-Security-Policy : selon la version du téléphone, Capacitor ajoute son propre petit
     script dans la page, et cette règle l'empêcherait de marcher (plus de voix). */
import { rmSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
rmSync('www', { recursive: true, force: true });
cpSync('../ensemble', 'www', { recursive: true });
rmSync('www/service-worker.js', { force: true });
/* Comptes éteints (cloud-config.js = null) : leur module (360 Ko) n'est pas mis dans l'appli */
if (/ENSEMBLE_CLOUD = null;/.test(readFileSync('www/cloud-config.js', 'utf8'))) rmSync('www/cloud-sdk.js', { force: true });
const f = 'www/index.html';
let html = readFileSync(f, 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '');
/* Appli de TEST (APK de GitHub, simulateur iPhone) : ABONNEMENT=demo → faux store, marqué « Démo », aucun paiement.
   La version envoyée sur Google Play / l'App Store se construit SANS ce réglage : elle utilise le vrai store. */
if (process.env.ABONNEMENT === 'demo') html = html.replace('<script src="cloud-config.js">', '<script>window.JPAT_PAY_DEMO = true;</script>\n<script src="cloud-config.js">');
/* Version de test pour le Play Store SANS abonnement (ABONNEMENT=off) : l'appli s'ouvre sans rien demander à Google Play. */
if (process.env.ABONNEMENT === 'off') html = html.replace('<script src="cloud-config.js">', '<script>window.JPAT_PAY_OFF = true;</script>\n<script src="cloud-config.js">');
if (process.env.ABONNEMENT && !/JPAT_PAY_(DEMO|OFF) = true/.test(html)) throw new Error('Réglage ABONNEMENT non appliqué');
writeFileSync(f, html);
console.log('Appli copiée dans www/' + ({ demo: ' (abonnement : faux store de démo)', off: ' (SANS abonnement : version de test)' }[process.env.ABONNEMENT] || ''));
