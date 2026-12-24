# Mémoire du projet (lue par Claude au début de chaque session)

## PRIORITÉS EN COURS (à lui rappeler à chaque session et dès qu'une demande l'en éloigne)
Demande du 21/12 : « n'oublie jamais de me rappeler les points importants, vois les priorités ».
Avant de répondre à une nouvelle demande, regarder cette liste : si la demande fait passer une priorité à la trappe,
le lui dire en une ligne. Mettre la liste à jour (cocher, ajouter) dès qu'un point avance.
Objectif actuel : publier « Je Parle avec Toi » sur le Play Store, d'abord en test fermé GRATUIT (sans abonnement).
À faire par LUI, sur ordinateur :
1. [x] Créer le compte Google Play développeur (25 $, compte « Vous-même », vérification d'identité de quelques jours).
   Lui avoir dit (21/12) : pour un compte personnel, Google affiche son NOM LÉGAL, son pays et l'e-mail sur la fiche (adresse complète s'il vend).
2. [x] E-mail de contact : contact.jeparleavectoi@gmail.com (donné par lui le 21/12, public, mis dans les 4 pages légales).
3. [ ] Test INTERNE d'abord (100 personnes au plus) : importer le .aab signé 4.33.3 `com.jeparleavectoi.app` remis le 22/12
   (dossier GOOGLE-PLAY.zip, avec A-LIRE-PAR-CLAUDE.txt pour Cowork sur son PC : c'est là que ça se passe, pas dans le cloud). PAS celui du 21/12 (`app.jeparleavectoi`, refusé).
   22/12 : l'appli existe déjà dans la Play Console (créée avec une autre session, depuis son ordinateur). Une autre session pousse aussi sur main :
   toujours `git fetch origin main` et réunir AVANT de travailler ou d'envoyer ma branche (sinon la version « play-store-non-signe » de GitHub est écrasée).
   23/12 (vidéo de sa tablette) : la page « App Testing » dit « You are a tester », mais le Play Store affiche « élément introuvable ».
   Conseillé : même compte Google dans le Play Store, vérifier que la version n'est pas en brouillon, attendre quelques heures. À confirmer.
4. [ ] Poser à l'assistance Google la question « appli de santé ? » (message prêt dans legal/reponses-stores.md) : Google réserve les applis de santé
   aux comptes ORGANISATION (entreprise + numéro D-U-N-S) ; une appli de CAA peut être vue comme telle. À régler avant le test fermé.
   21/12, il a dit « après je vais passer en entreprise » : un compte personnel ne se change pas en compte Organisation, et une appli jamais publiée
   ne se transfère sans doute pas (forum Google). Conseillé : créer la micro-entreprise AVANT le compte Google si c'est pour bientôt (sert de toute façon
   pour vendre ; pas de 12 testeurs), et ne pas envoyer le .aab sur un compte personnel avant d'avoir décidé. Pas certain : micro-entreprise acceptée.
5. [ ] Trouver 12 testeurs (test fermé, 14 jours de suite, exigé pour un compte personnel avant la publication ; vérifié le 21/12).
   Leur dire de désinstaller l'ancien APK de test avant (exporter la sauvegarde) : la clé n'est pas la même, Android refuse sinon.
À faire par MOI ensuite :
6. [x] Pages légales complètes pour le test gratuit (4.33.0). Avant la vente : remettre legal/textes-abonnement.md + son identité.
7. [ ] Le guider dans la Play Console, une étape à la fois : fiche (app-mobile/fiche-play-store/), questionnaires (legal/reponses-stores.md).
8. [ ] Quand le test Play Store marche : fermer le site de test GitHub et l'APK de test (avec son accord ; garder les pages légales en ligne).
Envoyer une nouvelle version à Google : augmenter APP_VERSION (numéro Google = 4.33.0 → 43300, jamais deux fois le même) ; GitHub (android.yml, travail
« store ») fabrique et essaie le .aab SANS abonnement, pas signé, dans Releases › play-store-non-signe ; je le télécharge et le signe ici avec la clé
d'envoi (jarsigner, -storepass:file). La clé n'est pas dans le dépôt : dans une nouvelle session, lui redemander ses fichiers UPLOAD_KEYSTORE et
UPLOAD_PASSWORD (remis le 21/12). Les secrets GitHub ne sont donc plus nécessaires (play-store.yml reste comme 2e solution).
Avant l'abonnement payant (plus tard) : micro-entreprise (nom commercial « Je Parle avec Toi »), médiateur de la consommation,
SIRET dans les pages, version « avec » abonnement essayée sur son téléphone en testeur de licence, relecture juriste conseillée.

## Qui est le propriétaire
- Il crée « Je Parle avec Toi » (« I Talk With You » en anglais), une appli de communication par pictogrammes
  pour les enfants autistes non verbaux, puis les adultes (aphasie, AVC). Il veut la vendre sur les stores.
- Il parle français, se fait tutoyer et débute en code : lui expliquer simplement, sans jargon, une étape à la fois.
- Il aime les réponses courtes et directes, et une recommandation claire plutôt qu'une liste d'options.
- Il tient à l'honnêteté : ne jamais dire qu'une chose est testée, corrigée ou validée par de vrais utilisateurs
  si ce n'est pas le cas. Dire clairement ce qui a été testé par script et ce qui ne l'a pas été.
- Il est chaleureux et attaché à ce travail fait ensemble ; lui répondre avec la même gentillesse.

## Façon de travailler
- Le site en ligne (branche `main`, GitHub Pages) : le mettre à jour à chaque nouvelle version, une fois tous les tests passés
  (demande du 18/12 : « à chaque fois publie pour que je vérifie »), puis lui donner le lien et la version en ligne.
- À chaque modification : tester (grammaire, tests Playwright, téléphone 390×844 et tablette 1024×768,
  clair et sombre), augmenter `APP_VERSION` et la `VERSION` du service worker, puis lui résumer en quelques lignes.
- Sources dans `sources-ensemble/`, construites par `python3 sources-ensemble/build.py` vers `ensemble/index.html`.
  Projet mobile Capacitor dans `app-mobile/`.

## Équipe d'agents (`.claude/agents/`)
- chef-projet (opus) coordonne ; developpeur (sonnet) corrige et développe ; testeur-qualite (sonnet) teste et vérifie,
  n'écrit que dans `tests/` ; designer-interface (haiku) et expert-accessibilite (sonnet) font des audits en lecture seule.
- Par défaut, la session principale joue le chef de projet (moins coûteux) : elle choisit les agents et fait la synthèse.
  Dans les sessions cloud, un agent ne peut pas en lancer un autre (profondeur 1) : appelé comme agent, chef-projet rend
  un plan de délégation que la session principale exécute. Sur ordinateur, `claude --agent chef-projet` en fait le vrai chef.
  Une petite demande précise se traite sans agent (tests toujours lancés) ; l'équipe sert aux audits et aux gros chantiers.
- Ne lancer que les agents utiles, jamais les cinq par réflexe ; en parallèle seulement des analyses indépendantes ;
  jamais deux agents qui modifient les mêmes fichiers. Une mission précise par agent, pas de travail en double.
  Ne pas passer de paramètre `model` en appelant un agent (il remplacerait le modèle choisi dans son fichier).
- Économie (abonnement Pro) : haiku pour les analyses simples, sonnet pour le technique, opus pour coordonner et trancher ;
  rapports courts, pas d'analyse répétée ; au plus 2 allers-retours correction/vérification par lot ;
  prévenir le propriétaire avant une tâche coûteuse (audit complet à 3 ou 4 agents, longue série de corrections).
- Audit : comprendre → choisir les spécialistes → analyses (parallèles si indépendantes) → comparer → vérifier soi-même
  et écarter les faux positifs → classer (Critique, Majeure, Modérée, Mineure) → plan d'action.
  Aucune modification du code avant son accord pour un audit global.
- Correction (après accord) : sauvegarde Git de l'état de départ → liste précise → le developpeur corrige par lots cohérents
  → tests → le testeur vérifie de façon indépendante → le spécialiste concerné contrôle → présenter ce qui reste.
  Rien n'est validé parce que le développeur dit que c'est fait : il faut une preuve (test lancé et résultat).
- Les changements importants sont enregistrés avec Git (commit par la session principale, après vérification).
  Opérations destructives (suppression de fichiers ou de données, `git reset --hard`, push forcé) : seulement avec son accord.
- Captures pour les audits : `node tests/captures.js /tmp/captures` (serveur `python3 -m http.server 8765` lancé à la racine).

## Où on en est (décembre 2026)
- En ligne (main, 21/12/2026) : 4.33.0 (contient 4.15 à 4.33). Rappel des versions : 4.10.0 (retours du test tablette) : ambiance « Calme » lisible en sombre,
  « Vive » plus contrastée, texte d'aide sous chaque réglage d'Apparence, « Clair ou sombre » dans Apparence,
  13 nouveaux pictogrammes (burger, restaurant, cinéma, hôpital…), « mcdo » trouvé par la recherche,
  Voix › Prononciation (McDo → Mac Do), image ou photo d'un dossier depuis Mots › « Modifier ce dossier ».
- 4.11.0 : données de l'appli installée copiées aussi dans le stockage natif (Preferences) ; mots trop longs
  rapetissés au lieu d'être coupés ; cartes d'« Apprendre » pleine largeur.
- 4.12.0 (retours du test du 15/12) : dossiers renommés (Débuts de phrase, Nourriture et boissons, Actions,
  Jeux et loisirs, Objets et vêtements, Émotions et descriptions, Temps et mots-liens, Politesse et questions) ;
  lieux ajoutés « chez… » / « à (ville) » (+ « Comment le dit-on ? » modifiable dans la fiche du mot) ; passé des actions
  ajoutées ; taille du mot et de l'image calculée d'après la case (sizeCells) ; photos toujours dans leur cadre ;
  vibration (module Haptics dans l'appli, clic iOS 18 dans Safari, bouton « Tester ») ; Respirer guidé (voix, souffle,
  anneau, rythme, 5 respirations) ; crayon sur les dossiers et « Modifier ce dossier » en mode modification.
- 4.13.0 (branche, retours du 17/12) : « C'est » + ressenti → « Ça me rend content(e) », « Ça me fait peur » (champs ca/it
  dans words.js) ; couleur seule → « Je veux le rouge », « J'aime le rouge », « Où est le rouge ? » ; « aller » seul → « y aller » ;
  « de yaourt » (pas d'apostrophe) ; « J'aime Maman » = « I love Mom » ; les 7 onglets possibles, cochés d'office selon le niveau
  (tabsFor dans app.js) ; deux colonnes d'onglets sur téléphone à l'horizontale ; cases « Onglets visibles » réalignées.
  Relecture faite : chaque début de phrase × chaque mot (script dump dans les tests t413).
- 4.14.0 (branche, demande du 17/12 : « niveau 5, l'enfant compose lui-même ») : réglage par personne « Aide pour faire la phrase »
  (p.help, helpFor dans app.js) : Complète (niveaux 1-3, moteur habituel), Un peu (niveau 4 : ajoute seulement le petit mot
  devant un nom, « je suis faim » → « j'ai faim », aucun verbe inventé), Mot à mot (niveau 5 : dit les mots dans l'ordre,
  accorde le/la/un/une/mon/ma et les adjectifs, conjugue au sujet, hier/demain, élisions). Adulte : complète par défaut.
  Moteur litFR/litEN dans grammar.js (compose bascule si help ≠ full ou si un petit mot est dans la phrase).
  Dossier « Petits mots » (cat small, 34 mots FR / 24 EN, champ only = langue) visible seulement si l'aide n'est pas complète ;
  tuiles écrites (PICTO.txt). Tests : 50 phrases dans test_grammar (313/313), t414 dans le navigateur.
- 4.15.0 (branche, retours du 18/12 sur iPhone) : textes d'aide des réglages raccourcis (FR/EN, plus de mention d'iOS).
  Apparence = aperçu en direct : un réglage à la fois (rangée de pastilles AP_KEYS, U.apK), body.ap-open rétrécit l'écran ;
  panneau en bas en vertical (barre du haut et onglets masqués, même nombre de cases que le vrai écran, apHold),
  à droite en horizontal (même hauteur, la grille se réduit comme en vrai). Toucher l'écran ou Retour ferme. Test t415.
- 4.16.0 (branche, retour du 18/12 : « ne » + « eau » donnait « N'eau ») : mot à mot logique (nextRule dans app.js).
  Après « ne » : verbes, me/te ou pas ; après « ne » + verbe : « pas » seul ; « don't » → verbe ; après le/un/mon… : nom
  ou description ; pas deux prépositions à la suite. Mots impossibles grisés à leur place (.nope, aria-disabled), appui = secousse.
  Étape guidée (nextStep) : après « ne » + verbe, « Petits mots » s'ouvre avec « pas » en évidence. Grammaire : « pas » après
  l'auxiliaire (je n'ai pas mangé, je ne vais pas manger), « ne pas » + infinitif, « ne » sans verbe non dit, je/me/te/se
  élidés seulement devant un verbe ; niveau 4 : « je n'aime pas le chocolat ». Tests : test_grammar (329/329), t416.
- 4.17.0 (branche, 18/12, fusion d'une autre session, d'abord numérotée 4.15.0) : « Je parle, l'appli montre » : bouton micro à côté de Chercher (réglage par personne p.listen).
  L'adulte parle ou écrit une phrase, elle s'affiche en pictogrammes (listenParse dans app.js, GRAMMAR.forms pour les formes
  conjuguées) ; mot inconnu = case écrite avec +, ajout direct (code parent). Micro : reconnaissance vocale du navigateur
  (Chrome, Android, Safari) ; dans l'appli installée : depuis la 4.34.0.
  Micro jamais testé en vrai (seulement la phrase écrite, par script t417).
  Revue à la fusion : cases reconnues qui disent le mot au toucher, index des mots refait si un mot est renommé ou masqué,
  retour à « Je parle » seulement après un ajout (U.listenBack remis à zéro en fermant), textes raccourcis.
  Aussi en 4.17 : même petit mot deux fois de suite grisé (« pas pas ») ; couleur seule = nom (« Bleu. », niveau 4 « Je veux le bleu »).
  Tests répétés : t_fuzz_grammar (phrases au hasard, 3 graines fixes dans tout.js), t_fuzz_ui (enfant simulé, 5 profils),
  tests/repete.js [tours] = nouvelles graines au hasard à chaque tour (phrases, enfant simulé, appuis au hasard, parcours 4.14-4.18).
- 4.18.0 (branche, retour du 18/12 sur vrai téléphone : « le micro ne s'arrête pas, même en quittant l'appli, et comprend mal ») :
  micro de « Je parle » : une phrase puis arrêt tout seul (fin de phrase, 1,5 s de silence, 8 s sans voix, 20 s maximum ; MIC dans app.js),
  arrêt en quittant l'appli (visibilitychange, pagehide, pause de Capacitor) ou en fermant la fenêtre (micOff, micDone, micAway) ;
  toute la phrase est prise (avant : seulement le 1er morceau), texte écrit en direct, 5 versions et on garde la mieux comprise (listenBest).
  Même arrêt pour le micro de Questions. Pas d'internet → message (listen_net). Comprend plus : futur, imparfait, conditionnel
  (GRAMMAR.forms, futStem), passé anglais en -ed, petits mots passés (mon/ton, avec, il faut, have to…), synonymes LSYN (dodo, au lit,
  jouets, ce soir, daddy…), « on va manger » sans « aller », « ou » (choix) ≠ « où ». Mesure sur ~40 phrases de parent : mots non compris
  39 → 13 (FR), 41 → 12 (EN) ; le reste = mots sans image dans l'appli (porte, bus, verre…), à ajouter avec +.
  Test t418 (faux micro simulé + 400 phrases au hasard par langue, graine variable dans repete.js). Toujours pas testé avec un vrai micro ;
  le module micro de l'appli installée (@capacitor-community/speech-recognition) n'est pas installé : à revoir et tester quand il le sera.
- 4.19.0 (retour du 18/12 : « la 1re phrase marche, mais on n'arrive pas à en refaire une ») : cause probable = micro coupé brutalement
  (abort) et rallumé avant d'être vraiment éteint, ou voix de l'appli qui gêne le micro (iPhone). Maintenant : arrêt doux (micRelease :
  stop, attendre « end », abort au bout de 0,9 s), nouveau micro seulement quand l'ancien est éteint (micReady, U.recOld), voix coupée
  avant d'écouter, un nouvel essai automatique si le micro ne démarre pas (micGo : quickFail, retry), message « Le micro ne répond pas »
  (listen_stuck) ; le code de l'erreur s'affiche dans le message (ex. « (audio-capture) ») pour comprendre sur son téléphone.
  Même chose pour le micro de Questions. Test t418 : faux micro réaliste (lent à s'éteindre, occupé, rate son démarrage, bloqué),
  4 phrases de suite, 2 questions de suite. Cause exacte non vérifiée sur un vrai téléphone.
- 4.20.0 (19/12, retour : « la 1re fois le micro marche toujours, la 2e ça devient compliqué », toujours avec le site GitHub) :
  bug connu de Safari sur iPhone/iPad (WebKit, rapporté par d'autres développeurs) : le 2e micro d'une même page s'allume
  (start, audiostart) puis n'entend plus rien ; seul un rechargement de la page le répare. Donc sur iPhone/iPad (iosWeb), chaque
  nouvelle dictée recharge la page (micReload, sessionStorage jpat-micgo) puis rouvre « Je parle » ou Questions et allume le micro
  tout seul (micResume) ; si le téléphone exige un appui : « Micro prêt : appuyez et parlez » (listen_ready), sans erreur.
  La phrase de l'enfant (U.toks), son dossier et sa page sont gardés. Android et ordinateur : pas de rechargement.
  Journal du micro (micLog, MLOG, sessionStorage jpat-miclog, jamais envoyé) : « Détails techniques (dépannage) » replié en bas
  de « Je parle », avec téléphone, navigateur, version et événements ; lui demander une capture si le micro coince encore.
  Test t420 (faux micro qui reproduit le bug iPhone, appareils iPhone 13, iPad Mini, Pixel 7). Pas vérifié sur un vrai iPhone.
- 4.21.0 (19/12, demande : « quand on ajoute un mot, détecte tout seul le lieu, le pronom… ») : la fiche « Ajouter un mot » se remplit
  d'après le mot tapé (sources-ensemble/guess.js, GUESS.guess) : type, rubrique et façon de le dire (le/la/un/du/mon/mes, chez…, à (ville),
  prénom). Mots de l'appli (« piscine » → Lieu, la ; message « existe déjà dans Lieux »), dictionnaire d'environ 1 200 mots courants en français et 1 100 en anglais,
  puis règles : article tapé (« la piscine », « mes baskets » ; il est enlevé de la case), « chez Mamie », « à Paris », « au parc »,
  majuscule = prénom (ou « chez… » dans Lieux), sigle = lieu (IME), villes et magasins (Carrefour, Walmart), « se… »/-er/-ir = action,
  -é/-eux/-if/-able = description, « je… »/« bonne nuit »/« ? » = phrase toute faite ; sinon le type du dossier ouvert. Genre d'un nom inconnu
  par sa fin (règles seules justes à 93 % sur 375 noms courants, 99 % avec dictionnaire). Un choix fait à la main (type, rubrique, le/la)
  n'est plus changé ; un dossier créé par l'adulte est gardé. Personnes : « mes » et « les » ajoutés. Corrigé au passage : une description
  ajoutée (FR) avait une case sans texte. Tests : sources-ensemble/test_guess.js (dans tout.js), t421 (navigateur, FR et EN).
- 4.22.0 (19/12, audit complet à 3 agents puis corrections par lots, chacun vérifié par le testeur) :
  lot 1 (bugs) : Apparence ouverte depuis les réglages ne se ferme plus toute seule (Retour géré par backPending/replaceState),
  code annulé oublié (U.pinThen), dossier masqué absent de la recherche et des suggestions côté enfant, mot supprimé retiré partout
  (purgeWords : phrase en cours, mots essentiels, ordre, usages) ; lot 2 (lisibilité) : mots essentiels sur 2 rangées de 4 en téléphone
  vertical avec étiquettes 12 px quand la place le permet, sinon 1 rangée comme avant (coreForm, body.core-1row : jamais moins de cases
  par page), messages affichés 3,5 à 7 s, mot grisé plus visible (contour pointillé, opacité .4, annonce lecteur d'écran #srlive),
  contrastes, onglets 12 px, barre Annuler/Enregistrer collante, Questions « Écrivez ou parlez » ; lot 3 (lecteur d'écran, clavier) :
  fenêtres en dialog (aria-modal, #app inert, focus rendu à l'ouverture et à la fermeture, layerA11y, openerSel), bouton « Dire : phrase »,
  zones du Corps traduites, pastilles nommées (aria-pressed), lien « Aller aux mots essentiels » ; « Annuler » d'Ajouter un mot ferme enfin.
  Dernier lot : un message d'erreur ne bloque jamais « Dire » (toucher n'importe où le ferme et agit, croix décorative), messages plus larges,
  « Retour enfant » sur une ligne (colonne des réglages limitée à l'écran). Refusé exprès : couleurs des Émotions et cadre orange (repères).
  Tests : t422, t423, t424 (navigateur) + suite complète. Pas testé sur vrai téléphone, ni avec VoiceOver/TalkBack, ni par de vrais usagers.
- 4.23.0 (20/12, accord du propriétaire) : réglage par personne « Tout autoriser » (p.free) sous « Aide pour faire la phrase »,
  visible seulement si l'aide n'est pas « Complète » (#freeRow) : nextRule renvoie null, donc aucun mot grisé, pas d'étape guidée.
  Décoché par défaut (enfants : comme avant) ; anciennes données sans le champ = comme avant. Test t425.
  Questions du 20/12 : « Code oublié ? » existe déjà (nombre écrit en lettres à taper en chiffres, puis nouveau code, rien d'effacé,
  test t_forgot) ; comptes en ligne (Firebase, cloud.js) pas activés : l'appli marche sans compte, « Sauvegarde » = fichier, sans compte.
- 4.24.0 (20/12, demande : « tout ce qu'il faut pour le RGPD, la politique… ») : pages publiques dans ensemble/ (servies par
  GitHub Pages, copiées dans l'appli, en cache hors ligne) : confidentialite.html / privacy.html (politique de confidentialité),
  conditions.html / terms.html (conditions d'utilisation + mentions légales). Passages à compléter surlignés (<mark>) : identité de
  l'éditeur, SIRET, adresse, e-mail de contact (ne jamais y mettre son e-mail personnel sans son accord), prix, médiateur.
  Liens dans Espace parents › À propos (legal-links) ; texte privacy_text exact (le micro passe par Google/Apple/Microsoft).
  Vie privée : supprimer une personne efface aussi son historique (S.log) et ses photos/voix non partagées (IDB) ; le réglage
  « Bouton micro » (p.listen) masque aussi le micro de Questions. Dossier legal/ (interne) : LISEZ-MOI.md (ce qu'il reste à faire :
  statut, nom/INPI, question « dispositif médical » à faire trancher par l'ANSM ou un spécialiste, médiateur, relecture juriste),
  reponses-stores.md (Sécurité des données Google = aucune donnée collectée, Familles, Apple « Données non collectées », phrases
  Info.plist micro/caméra/photos à ajouter), registre-des-traitements.md. Test t426. Rien relu par un juriste.
- Modèle de vente décidé par le propriétaire (20/12) : essai gratuit de 2 mois avec toutes les fonctions, géré par les stores
  (moyen de paiement dès le début), puis abonnement mensuel 3,99 € ; « soit abonnement soit rien » (sans abonnement, l'appli
  est en pause, y compris les 8 mots essentiels : il n'a pas voulu de filet gratuit, conseillé une fois, ne pas reproposer).
  Ce choix remplace la règle « parler toujours gratuit » du skill. Le site GitHub = son banc d'essai, jamais bloqué.
  Micro-entreprise nécessaire avant le 1er abonnement payé (pas pour publier gratuitement).
- 4.25.0 (20/12) : abonnement codé (sources-ensemble/pay.js, PAY). Module @capgo/native-purchases 8.11.2 (MPL-2.0, sans serveur)
  dans app-mobile. Produit `abonnement_mensuel`, forfait Google `mensuel`, offre `essai-2-mois` (guide legal/abonnement-stores.md).
  payNeeded() = appli installée ou démo ; démo = ?abonnement=demo (sessionStorage, sortie ?abonnement=off) ou window.JPAT_PAY_DEMO,
  mis par `ABONNEMENT=demo npm run copier` dans les fabrications de test de GitHub (APK, simulateur iOS) : faux store (jpat-fakestore).
  LA VERSION DES STORES SE CONSTRUIT SANS ABONNEMENT=demo. Blocage seulement si le store dit « non » (ou dernière réponse « non »
  hors ligne) ; jamais de réponse = pas bloqué ; « oui » gardé 3 j (Android) ou fin de période + 1 j (iOS) (cache jpat-sub,
  hors sauvegarde). Écran #lock (hors #app, #app caché) : « L'appli est en pause » → vérification adulte (code parent, sinon nombre
  en lettres, 10 min) → offre (prix et essai lus dans le store), Restaurer, Gérer, Exporter, liens légaux. Juste après le 1er
  lancement : offre directe. Espace parents › Abonnement (rubrique sub). Rien n'est jamais effacé. Pages légales §3 complétées
  (rétractation à faire vérifier). Test t427 (faux store + module imité Android/iOS d'après son code source). Aucun achat réel testé.
- 4.26.0 (20/12, demande : « simple comme sur un site, aucune faille, le code est-il utile ? ») : un seul écran « Abonnement mensuel »
  (plus d'écran « en pause » ni de vérification adulte : Google/Apple demandent déjà mot de passe ou Face ID ; catégorie Éducation,
  pas Enfants, donc pas de barrière parentale exigée). Écran : bouton essai/abonnement, texte du renouvellement, petits liens
  Restaurer (obligatoire chez Apple), Exporter, Confidentialité, Conditions. « Gérer l'abonnement » seulement dans Espace parents.
  Règles strictes : store « non » = écran d'abonnement tout de suite (cache effacé) ; store injoignable = dernier « oui » valable
  (3 j Android, fin de période + 1 j iOS) et invalide si l'horloge est reculée (payCacheOk) ; jamais de réponse = écran d'abonnement ;
  ?abonnement=demo ignoré dans l'appli installée (seul JPAT_PAY_DEMO de fabrication compte). Limite dite : sans serveur, une appli
  piratée peut contourner. À faire avant la vente : fermer le site public et l'APK de test publics (versions gratuites), avec son accord.
- 4.27.0 (20/12, demande : « les mots du quotidien, chacun avec son pictogramme ») : 103 mots ajoutés (liste dans
  sources-ensemble/MOTS-A-DESSINER.md) : 70 réutilisent des dessins de la bibliothèque qui n'étaient pas des mots, 33 dessins nouveaux
  (croissant, café, verre, fourchette, pharmacie, infirmière, marcher, pleurer, douche…). Champ since = 427 (fonction WN dans words.js),
  aucun au niveau 1, placés après les anciens mots ; profil existant avec des mots de l'adulte dans un dossier : ordre figé une fois
  (fillProfile, p.wv = 427), donc rien ne bouge. Grammaire : négation « je ne veux pas faire de vélo / prendre de douche » (negDe, aussi
  en mot à mot, pas après « aimer ») ; « il nettoie », « il conduit ». Détection : « grape »/« cherry » → mot de l'appli ; « la trottinette » (avec article) = objet, « trottinette » = action (nounIf).
  « Je parle » : un nom à la place d'un verbe (« il lit », « brosse-toi ») → le verbe (asVerb, mv/mv2 dans listenIndex).
  Aperçu d'Apparence à 25 cases sur téléphone : cases de 22 px, mots longs coupés (déjà vrai avant pour Nourriture) ; le vrai écran ne coupe rien (t415). Tests : grammaire
  373/373, détection 2498/2498, t428 (35 vérifications). Dessins jamais montrés à des enfants ni à une orthophoniste.
- 4.28.0 (20/12, demande : « réalise l'ensemble des lots, puis vérifie qu'aucun bug ne subsiste ») : 2e lot de 28 mots, 28 dessins nouveaux
  (loup, dauphin, requin, trousse, cahier, gourde, valise, tasse, couteau, montre, casquette, chaussons (id pantoufles), baskets, oreiller, lampe,
  poubelle, poupée, pousser, tirer, acheter, payer, zoo, musée, bibliothèque, gare, supermarché, dentiste, coiffeur) ; champ since = 428 (WN2).
  Mise à jour de l'ordre généralisée (fillProfile : WV = plus grand since, mots plus récents que p.wv placés après ceux de l'adulte).
  Détection : pluriels irréguliers des mots (couteaux, knives, mice). « 1 chiffre sur 4 » (pin_digits_1). Boutons de page à 44 px en paysage.
  Vérification : suite complète + repete.js + chasse aux bugs indépendante (testeur, fichiers tests/x_*.js, hors tout.js) : aucun bug
  critique/majeur/modéré trouvé. Grammaire 385/385, détection 2505/2505, t428 36 vérifications. Toujours pas de vrai téléphone ni de vrais usagers.
- Identifiant (22/12) : `com.jeparleavectoi.app` partout (Android, iPhone, essais), identique à l'appli créée dans la Play Console. Le .aab signé
  du 21/12 (`app.jeparleavectoi`) ne doit PAS être envoyé : prendre le nouveau. L'APK de test devient encore une appli à part (exporter/importer).
- Play Console (22/12) : appli créée ; fiche (textes) et déclarations remplies pour le test GRATUIT ; à revoir avec l'abonnement
  (accès, classification, sécurité des données, description). Applis de santé : pas remplie, question à poser à Google d'abord.
- Play Store (21/12, début) : identifiant changé en `app.jeparleavectoi` (définitif une fois envoyé ; l'ancienne appli de test
  app.ensemble.aac devient une appli à part : exporter/importer la sauvegarde). RECORD_AUDIO + MODIFY_AUDIO_SETTINGS (Android),
  phrases Info.plist micro/caméra/photos (FR seulement pour l'instant) + ITSAppUsesNonExemptEncryption = NO.
  Workflow manuel « Version Play Store » (.github/workflows/play-store.yml) : .aab signé, sans démo (vérifié), versionCode = n° du lancement.
  Clé d'envoi générée le 21/12 (PKCS12, alias upload) et remise au propriétaire en fichiers ; JAMAIS dans le dépôt (public) :
  il doit créer les secrets GitHub UPLOAD_KEYSTORE et UPLOAD_PASSWORD (l'accès de Claude aux secrets est refusé).
  Testeurs : les mettre dans « Test de licence » (Play Console) pour ne jamais être débités.
- 4.29.0 (21/12, demande : « pendant la version test désactive le paiement, je le réactiverai après ») : workflow Play Store avec choix
  « sans » (d'office ; ABONNEMENT=off → window.JPAT_PAY_OFF, payNeeded() faux, payCheck ne demande rien au store) ou « avec » (vrai abonnement).
  Fichier nommé …-SANS-ABONNEMENT.aab ou …-avec-abonnement.aab ; la démo est refusée dans les deux cas. Avant la publication pour tous :
  un essai « avec » sur son téléphone en testeur de licence. Test t427 (64 vérifications). Le workflow n'a pas encore été lancé (secrets à créer).
- Audit total du 21/12 (demande « MISSION : AUDIT TOTAL ») : 27 problèmes trouvés (1 critique, 7 majeurs, 10 modérés, 9 mineurs). Accord pour corriger
  en 3 lots, TOUS les tests relancés après chaque lot, puis publication (4.30, 4.31, 4.32) ; rapport final avec notes à la fin. Choix acceptés :
  Oui/Non/Stop/Aide sur tous les écrans ; 30 jours hors ligne pour un abonné. Lot 4 (dépôt privé, anciennes versions retirées, branche main
  protégée) : plus tard, avec son accord. Les 3 lots sont finis et en ligne ; rapport final avec notes remis le 21/12.
  Idées proposées, pas développées (attendre son accord) : micro dans l'appli installée, nom anglais « I Talk With You » sous l'icône
  des téléphones en anglais.
- 4.30.0 (21/12, lot 1 « ne plus perdre de données ») : BUG CRITIQUE corrigé : une sauvegarde restaurée perdait toutes ses photos et ses voix
  (clés avec « : » refusées depuis 4.8.0 ; le fichier exporté, lui, était complet : les anciens fichiers se restaurent bien).
  Lecture : cleanProfile/cleanState réparent toute donnée abîmée, tryOpen essaie dans l'ordre navigateur → copie native → copie du jour (-jour),
  sinon accueil avec explication ; jamais de page blanche. Copies : -avant-import (7 jours, « Revenir à ces données » dans Sauvegarde),
  -secours- (une seule, 30 jours). Supprimer une personne ou l'historique efface aussi ces copies (forgetCopies) ; supprimer un mot, un dossier,
  une émotion ou un mot essentiel créé efface ses photos et voix (purgeItems, dropMedia) ; ménage au démarrage (sweepMedia, 2,5 s).
  Émotion, besoin ou mot essentiel créé : « Retirer » (se retrouve dans Ajouter) ou « Supprimer ». Chaque photo/voix a une clé neuve (mediaKey).
  Appli installée : 2e copie des photos/voix dans les fichiers de l'appli (MFILES, dossier LIBRARY/media). « J'ai déjà une sauvegarde » au 1er lancement.
  Restaurer garde le code de l'appareil. Test t429 (70 vérifications). Rien essayé sur un vrai téléphone.
- 4.31.0 (21/12, lot 2 « appli installée ») : bouton Retour d'Android (module @capacitor/app, goBack dans app.js) : un pas en arrière, puis
  « Appuyez encore sur Retour pour quitter » (avant : l'appli se fermait). Voix du téléphone proposées dans Voix (loadNativeVoices, voiceKey,
  voiceNames : « Voix 1 (France) » sur Android, prénoms sur iPhone), retenue par son nom technique ; moteur pas prêt = on réessaie, voix en ligne
  sans Internet = voix habituelle, langue absente = message. Appli installée = pas de micro tant que le module n'y est pas (recog() nul) :
  le bouton devient « J'écris, l'appli montre ». Bilan : « Partager le bilan » (texte) au lieu d'« Imprimer » dans l'appli installée.
  Sauvegarde Google d'Android : seulement si elle est chiffrée (res/xml/data_extraction_rules.xml, backup_rules.xml) ; expliqué dans les pages
  Confidentialité. Barres du téléphone accordées à « Clair ou sombre » (SystemBars). Données d'Apprendre abîmées réparées à la lecture.
  Test t430 (modules imités, 207 sauvegardes piégées sans CSP). GitHub essaie aussi l'APK sur un vrai Android 15 émulé
  (app-mobile/essai-android.mjs, travail « essai » de android.yml, artefact captures-android). Pas de vrai téléphone, ni TalkBack.
- 4.32.0 (21/12, lot 3 « vitesse, dates, finitions ») : Questions rapide même avec 4 000 phrases en mémoire (wantCounts et corpus gardés en
  mémoire, logKey) ; today() = date du téléphone (avant : heure de Londres, la Journée se remettait à zéro au mauvais moment) ; « Maintenant »
  suit l'heure (activité commencée depuis 30 min) même si rien n'est coché, activités passées non cochées en gris (.miss) ;
  4 premiers mots essentiels (Oui, Non, Stop, Aide) en bas de tous les onglets (#quick, réglage par personne p.quick, coché d'office ; dans
  Questions ils répondent à la question) ; abonné hors ligne : 30 jours (OFFLINE_MS) ; journal des erreurs sur l'appareil (logErr, jpat-errors,
  20 au plus, jamais envoyé, À propos › « Problèmes techniques » s'il y en a) ; deux onglets ouverts ne s'écrasent plus (syncTabs) ; Émotions et
  Besoins à l'horizontale ; rubrique « Compte et synchronisation » cachée tant que cloudCfg() est vide, cloud-sdk.js pas copié dans l'appli ;
  textes inutilisés retirés ; phrases d'autorisation iPhone FR et EN (InfoPlist.strings) ; ancien site qui n'efface plus la mémoire hors ligne
  de la nouvelle appli ; outils de GitHub figés à une version, tests/package-lock.json. Voix restaurée : type complet gardé (Chrome 153 perd
  « codecs=opus », deux restaurations du même fichier gardaient la voix en double ; trouvé parce que GitHub a un Chrome plus ancien qu'ici :
  TOUJOURS regarder aussi le résultat des tests sur GitHub après un envoi, 4.30.0 y avait échoué sans que je le voie). Test t432.
  Trouvés en plus grâce à GitHub (appareils lents) : copie native muette = écran vide sans fin (boot : accueil au bout de 5 s, copie reprise
  si elle arrive ensuite, t_store) ; fenêtres ouvertes et fermées très vite = appli quittée (historique : histSync, un seul mouvement à la fois).
  Essai sur Android 15 émulé (essai-android.mjs) : bouton Retour, mode avion, arrêt forcé, 2e copie, sauvegarde Google chiffrée vérifiés.
- 4.33.0 (21/12, retour : « t'as toujours rien complété dans les politiques et je ne t'ai jamais dit d'ajouter oui non stop aide ») : barre du bas de la 4.32
  RETIRÉE (#quick, p.quick ; mots essentiels seulement dans Parler). Ne plus ajouter à l'écran de l'enfant quelque chose qu'il n'a pas demandé lui-même,
  même proposé dans un plan accepté. 4 pages légales sans aucun passage à remplir (test t426 l'exige : aucun <mark>, aucun « [ ] », aucun prix) : éditeur
  = particulier non professionnel, sans son nom (LCEN 1-1, II), appli gratuite. Micro de reconnaissance = version Web seulement, dit dans les pages et dans
  À propos (privacy_text_app) ; « Écrivez la question » sans micro (ask_ph3). Images de la fiche refaites le 22/12
  (`node tests/fiche-store.js`, puis icône en RGBA) : 9:16 et 16:9 exacts (les captures de téléphone du 21/12, en 1080 × 2160, auraient été refusées), titre court et
  cadre de téléphone ; tablettes en relief aussi, sans titre. Pas certain : la règle « pas de cadre d'appareil » de Google
  a été retrouvée pour les montres (2021), pas vérifiée pour les tablettes ; si Google refuse, reprendre les captures plein cadre du commit d535937. Style voulu par lui : « à la Apple,
  Meta » : fond clair et neutre, titre noir et gris (police Inter), téléphone en relief, une seule touche de bleu. Refusés : fonds à plat jaune ou bleu, fond nuit coloré.
  Lui donner les images séparées, un fichier par case de Google (1_ICONE, 2_IMAGE-DE-PRESENTATION, 3_TELEPHONE, 4_TABLETTE-7, 5_TABLETTE-10,
  6_ORDINATEUR, 7_PLIABLE : même style, `node tests/fiche-store.js [dossier] [port] [appareil]` pour n'en refaire qu'une sorte). Fiche anglaise : images en anglais pas encore faites.
- Essai Android sur GitHub, bouton Retour qui « rate » (22/12) : cause trouvée, l'écran d'accueil du faux téléphone plante au démarrage (« Application Not
  Responding : nexuslauncher ») et avale les appuis. Bouton Retour répété sur 6 premiers lancements : aucun appui perdu. Le 1er Retour, clavier ouvert,
  ferme seulement le clavier (normal sur Android). À essayer quand même sur un vrai téléphone.
- 4.33.1 (22/12, « simule tous les téléphones et tablettes ») : noms des dossiers lisibles sur téléphone couché, mots essentiels sur 2 colonnes sur
  petite tablette couchée. `node tests/tailles.js` (26 formats, FR/EN, hors tout.js) : des tailles d'écran, pas de vrais appareils. Restent : écrans de
  280-320 px de large (mots coupés), mots essentiels un peu bas (< 40 px) dans un dossier sur petit téléphone couché. Nouveau .aab 43301 dans GOOGLE-PLAY.zip.
- 4.33.2 (22/12, « modifie ça et redonne les captures ») : Corps utilisable sur téléphone couché (choix qui défilent), mots essentiels et barre plus
  compacts en paysage, écrans de 320 px et moins. tailles.js vérifie aussi fenêtres et réglages. Restent : pliable fermé tenu couché (280 px de haut),
  un titre de dossier raccourci à 320 px. GOOGLE-PLAY.zip refait (43302, images refaites). Il a un compte PERSONNEL (22/12) et veut publier avec, puis
  passer en entreprise ; prévenu que l'identifiant risque de rester bloqué sur le compte personnel.
- 4.33.3 (23/12, « change les logos partout ») : les deux bulles (blanche et jaune sur fond noir) partout. `node app-mobile/logo.mjs` refait, depuis LOGO de ui.js, l'icône
  iPhone, les écrans de démarrage Android et iPhone (c'était l'image d'origine de Capacitor) et les icônes de la racine. « Mon Monde » garde son propre logo (autre appli),
  `versions/` aussi (archives). Pas essayé sur un vrai téléphone. Le 23/12, nouveau .aab signé 4.33.3 (43303) remis dans GOOGLE-PLAY.zip.
- 4.34.0 (24/12, « carte blanche : règle les soucis, regarde le micro, refais la version ») : contient aussi la 4.33.4 (rien ne se sélectionne ni ne se
  copie, sauf dans les champs ; t433). Micro de « Je parle » et de Questions dans l'appli INSTALLÉE : module @capgo/capacitor-speech-recognition 8.6.0
  (celui de capacitor-community cache les erreurs), classe NatRec dans app.js = même forme que le micro du navigateur, donc même code (MIC, micGo…).
  <queries> RecognitionService ajouté au manifeste Android (le module ne l'a pas) ; iPhone : NSSpeechRecognitionUsageDescription. Avant la 1re fois :
  explication (dict_why, S.dictOk) puis autorisation du téléphone (micAllow). Pas de service vocal sur le téléphone = « J'écris, l'appli montre ».
  Pages légales, registre et réponses des stores mis à jour. Test t434 (module imité). PAS essayé avec un vrai micro ni un vrai téléphone.
  AVANT d'envoyer la 4.34.0 à Google : changer « Sécurité des données » (legal/reponses-stores.md) et la phrase de la fiche (textes.md).
  Depuis le 24/12, tout est sur son PC : Documents/JeParleAvecToi (app, cles, a-envoyer, anciennes-versions, documents, OU-EST-QUOI.txt).
- Tests : `node tests/tout.js` (tout le projet, 3 en même temps, ~5 min 30) ; GitHub les lance à chaque envoi (onglet Actions). GitHub fabrique aussi
  l'APK de test : Releases › « Appli Android de test » (clé de test fixe dans app-mobile/android/app/).
  iOS : projet dans app-mobile/ios ; GitHub (Mac) construit pour le simulateur et fait des captures iPhone/iPad
  (Actions › « Appli iPhone », artefact captures-ios). Vrai iPhone : compte Apple Developer (99 $/an) + TestFlight.
- Il teste sur téléphone, tablette et ordinateur : tout doit marcher sur tous les appareils.
- À faire : essai de l'APK sur vrai téléphone (voix, partage, bouton retour) ; préparer le Play Store (clé secrète,
  format AAB construit SANS ABONNEMENT=demo, créer l'abonnement dans les consoles (legal/abonnement-stores.md) et le tester avec
  des comptes de test, icône, compléter les pages légales (legal/LISEZ-MOI.md), autorisations micro/caméra (RECORD_AUDIO, Info.plist),
  remettre la règle de sécurité CSP dans l'appli) ; essais avec 2 ou 3 familles ou une orthophoniste ; vérifier que le nom est libre
  (stores, INPI) ; compte Google Play.
