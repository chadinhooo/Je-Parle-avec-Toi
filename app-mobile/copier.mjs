/* Copie l'appli web (dossier ../ensemble) dans www/ pour Capacitor. Marche sur Windows, Mac et Linux.
   - Pas de service worker : dans l'appli, les fichiers sont déjà sur le téléphone.
   - Pas de ligne Content-Security-Policy : selon la version du téléphone, Capacitor ajoute son propre petit
     script dans la page, et cette règle l'empêcherait de marcher (plus de voix). */
import { rmSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
rmSync('www', { recursive: true, force: true });
cpSync('../ensemble', 'www', { recursive: true });
rmSync('www/service-worker.js', { force: true });
const f = 'www/index.html';
let html = readFileSync(f, 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '');
/* Appli de TEST (APK de GitHub, simulateur iPhone) : ABONNEMENT=demo → faux store, marqué « Démo », aucun paiement.
   La version envoyée sur Google Play / l'App Store se construit SANS ce réglage : elle utilise le vrai store. */
if (process.env.ABONNEMENT === 'demo') html = html.replace('<script src="cloud-config.js">', '<script>window.JPAT_PAY_DEMO = true;</script>\n<script src="cloud-config.js">');
writeFileSync(f, html);
console.log('Appli copiée dans www/' + (process.env.ABONNEMENT === 'demo' ? ' (abonnement : faux store de démo)' : ''));
