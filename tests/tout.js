/* Lance tous les tests de l'appli : node tests/tout.js [n]
   n = nombre de tests en même temps (3 si rien n'est précisé ; 1 = l'un après l'autre).
   - grammaire (sans navigateur), puis les parcours dans un vrai navigateur (Playwright, Chromium) ;
   - sert le dépôt sur http://localhost:8765 le temps des tests ;
   - s'arrête avec un code d'erreur si un seul test échoue (utilisé par GitHub à chaque envoi). */
const { spawnSync, spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');

const RACINE = path.join(__dirname, '..'), SORTIE = path.join(__dirname, 'sortie');
fs.mkdirSync(SORTIE, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css' };

/* [fichier, arguments, nom lisible] */
const TESTS = [
  ['t_new.js', [], 'Premier lancement et parcours principaux'],
  ['t_pin_bk.js', [], 'Code parent et sauvegarde'],
  ['t_forgot.js', [], 'Code facultatif et « Code oublié ? »'],
  ['t_voice.js', [], 'Voix'],
  ['t_csp.js', [], 'Règle de sécurité de la page'],
  ['t_name.js', [], 'Nom de l’appli (FR / EN)'],
  ['t_store.js', [], 'Double copie des données (appli installée)'],
  ['t410.js', [], 'Ambiances, aide, prononciation, dossiers'],
  ['t_edge.js', [], 'Cas limites'],
  ['t_maint.js', [], 'Mémoire pleine, données abîmées'],
  ['t_levels.js', [path.join(SORTIE, 'etapes')], 'Les 5 étapes d’Apprendre'],
  ['t_labels.js', [], 'Aucun mot coupé dans les cases'],
  ['t412.js', [], 'Retours du 15/12 : noms des dossiers, chez Jacques, tailles, photos, vibration, respiration, image des dossiers'],
  ['t413.js', [], 'Phrases qui ont du sens (C\'est + ressenti, couleurs, y aller), 7 onglets possibles, onglets selon le niveau'],
  ['t414.js', [], 'Aide à la phrase selon le niveau : complète, un peu, mot à mot (Petits mots)'],
  ['t415.js', [], 'Réglages : textes courts, Apparence en aperçu direct (téléphone, tablette, ordinateur)'],
  ['t416.js', [], 'Mot à mot logique : « ne » → verbe → « pas », mots impossibles grisés, étape guidée'],
  ['t417.js', [], 'Je parle, l’appli montre : phrase de l’adulte en images, mot inconnu ajouté'],
  ['t418.js', [], 'Micro : s’arrête tout seul et en quittant l’appli, meilleure version, plus de phrases comprises (FR, EN)'],
  ['t420.js', [], 'Micro sur iPhone : nouvelle dictée = page rechargée, « Je parle » rouvert, phrase de l’enfant gardée'],
  ['t421.js', [], 'Ajouter un mot : type, rubrique, le / la, chez…, prénom remplis tout seuls (FR et EN)'],
  ['t422.js', [], 'Audit lot 1 : Apparence depuis la fiche enfant, fenêtres et bouton Retour, dossier masqué, mot ou dossier supprimé'],
  ['t423.js', [], 'Audit lot 2 : mots essentiels sur 2 rangées, durée des messages, mot grisé, contrastes, onglets 12 px, barre Ajouter un mot collante, puces du Corps, champ Questions'],
  ['t424.js', [], 'Audit lot 3 : lecteur d’écran et clavier (fenêtres, focus, bouton de la phrase, corps, pastilles, lien d’évitement)'],
  ['t425.js', [], '« Tout autoriser » (aide pour faire la phrase) : aucun mot grisé si coché, comme avant sinon'],
  ['t426.js', [], 'Documents légaux (confidentialité, conditions FR/EN, hors ligne), liens À propos, suppression d’une personne, micro de Questions'],
  ['t427.js', [], 'Abonnement (faux store de démo et module d’achat imité) : offre après le 1er lancement, essai, pause sans rien effacer, vérification adulte, hors ligne, restaurer, FR/EN'],
  ['t428.js', [], 'Mots du quotidien (103 mots, chacun son dessin) : ordre gardé pour les anciens mots et ceux de l’adulte, phrases, Ajouter un mot, téléphone/tablette clair/sombre'],
  ['t429.js', [], 'Ne rien perdre : sauvegarde avec photos et voix, retour en arrière, données abîmées, vraie suppression, 2e copie (appli installée)'],
  ['t430.js', [], 'Appli installée : bouton Retour d’Android, voix du téléphone, écrire sans micro, partager le Bilan, sauvegarde piégée'],
  ['t432.js', [], 'Audit, lot 3 : date du téléphone, « Maintenant », Questions rapide, barre du bas retirée, journal des erreurs, deux onglets, horizontal'],
  ['t433.js', [], 'Comme une vraie appli : rien ne se sélectionne ni ne se copie, sauf dans les champs'],
  ['t434.js', [], 'Micro de l’appli installée (module imité) : accord, texte en direct, arrêt, erreurs, Questions, Android et iPhone'],
  ['t_fuzz_ui.js', ['7', '14'], 'Enfant simulé : phrases au hasard, mots grisés jamais ajoutés, jamais bloqué (5 profils)'],
  ['audit_ui.js', [], 'Tailles des boutons et débordements'],
  ['a11y.js', [], 'Contraste des textes'],
  ['monkey.js', ['390', '844', '400', '41', 'fr'], 'Appuis au hasard (téléphone)'],
  ['monkey.js', ['1024', '768', '350', '8', 'en-US'], 'Appuis au hasard (tablette, anglais)'],
  ['monkey.js', ['1440', '900', '300', '5', 'fr'], 'Appuis au hasard (ordinateur)'],
];

/* Un test a échoué si : code de sortie non nul, une ligne « ÉCHEC », des erreurs listées, un problème de taille ou de contraste */
function echec(code, sortie) {
  if (code !== 0) return 'code de sortie ' + code;
  if (/^ÉCHEC/m.test(sortie)) return 'vérification en échec';
  const er = sortie.match(/ERREURS:\s*(.*)/);
  if (er && !/^aucune/.test(er[1].trim())) return 'erreurs : ' + er[1].slice(0, 200);
  const pb = sortie.match(/(\d+) problèmes distincts/);
  if (pb && +pb[1] > 0) return pb[1] + ' problèmes d’affichage';
  if (/^CONTRASTE/im.test(sortie)) return 'contraste insuffisant';
  const mk = sortie.match(/, (\d+) erreurs\s*$/m);
  if (mk && +mk[1] > 0) return mk[1] + ' erreurs pendant les appuis au hasard';
  return '';
}

const serveur = http.createServer((req, res) => {
  let f = path.join(RACINE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(RACINE)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});

serveur.listen(8765, async () => {
  let ko = 0;
  const g = spawnSync(process.execPath, [path.join(RACINE, 'sources-ensemble/test_grammar.js')], { encoding: 'utf8' });
  const gr = (g.stdout || '') + (g.stderr || ''), gOk = g.status === 0 && /(\d+)\/\1 phrases correctes/.test(gr);
  console.log((gOk ? 'OK    ' : 'ÉCHEC ') + 'Grammaire : ' + (gr.trim().split('\n').pop() || ''));
  if (!gOk) { ko++; console.log(gr); }
  /* Mot ajouté : type, genre et façon de le dire devinés tout seuls */
  const q = spawnSync(process.execPath, [path.join(RACINE, 'sources-ensemble/test_guess.js')], { encoding: 'utf8' });
  const qr = (q.stdout || '') + (q.stderr || ''), qOk = q.status === 0 && !/ÉCHEC/.test(qr);
  console.log((qOk ? 'OK    ' : 'ÉCHEC ') + 'Mot ajouté deviné : ' + (qr.trim().split('\n').pop() || ''));
  if (!qOk) { ko++; console.log(qr); }
  /* Phrases au hasard : 3 graines fixes (même résultat à chaque fois) */
  for (const sd of ['1', '2', '3']) {
    const z = spawnSync(process.execPath, [path.join(__dirname, 't_fuzz_grammar.js'), sd, '2000'], { encoding: 'utf8' });
    const zr = (z.stdout || '') + (z.stderr || ''), zOk = z.status === 0 && !/^ÉCHEC/m.test(zr);
    console.log((zOk ? 'OK    ' : 'ÉCHEC ') + 'Phrases au hasard : ' + (zr.trim().split('\n').pop() || '').replace(/^\S+\s+/, ''));
    if (!zOk) { ko++; console.log(zr.split('\n').slice(0, 15).map((l) => '      ' + l).join('\n')); }
  }
  const lance = async ([f, args, nom]) => {
    const t0 = Date.now();
    const { code, out } = await new Promise((ok) => {
      const p = spawn(process.execPath, [path.join(__dirname, f), ...args], { cwd: SORTIE });
      let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
      p.on('close', (code) => ok({ code, out }));
    });
    const pb = echec(code, out), s = ((Date.now() - t0) / 1000).toFixed(0) + ' s';
    console.log((pb ? 'ÉCHEC ' : 'OK    ') + nom + ' (' + s + ')' + (pb ? ' : ' + pb : ''));
    if (pb) {
      ko++;
      const L = out.split('\n'), i = L.findIndex((l) => /problèmes distincts/.test(l));
      /* détail : les lignes de problèmes (audit) ou les lignes en échec */
      console.log((i >= 0 ? L.slice(i + 1).filter((l) => !/^ERREURS: aucune/.test(l)) : L.filter((l) => /ÉCHEC|ERREURS|Error|erreur|CONTRASTE/i.test(l))).slice(0, 15).map((l) => '      ' + l).join('\n'));
    }
  };
  const file = TESTS.slice(), n = Math.max(1, +process.argv[2] || 3);
  await Promise.all(Array.from({ length: n }, async () => { while (file.length) await lance(file.shift()); }));
  console.log(ko ? `\n${ko} test(s) en échec.` : '\nTous les tests sont passés.');
  serveur.close(); process.exit(ko ? 1 : 0);
});
