# Je Parle avec Toi

Application de communication par pictogrammes (CAA) pour enfants et adultes non verbaux.

## Où trouver chaque version

| Version | Adresse | Rôle |
|---|---|---|
| Appli principale (v6) | https://chadinhooo.github.io/Je-Parle-avec-Toi/ | Version utilisée au quotidien. Ne change que sur demande. |
| Test (dernière version, v9.2) | https://chadinhooo.github.io/Je-Parle-avec-Toi/test/ | Nouvelle version à essayer avant de remplacer l'appli principale. |
| Archive v6 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v6/ | Copie de l'appli d'origine. |
| Archive v7 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v7/ | Étape 2 enrichie, réglages par usager, échelle de douleur, code parent. |
| Archive v8 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v8/ | Sauvegarde, mes phrases, journée, voix d'un proche, mode montrer, hors ligne, clavier, défilement, anglais. |
| Archive v9 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v9/ | Écran sans défilement, pages à l'étape 3, en-tête compact, réglages en onglets, « Montrer à l'enfant » côté parent. |
| Archive v9.1 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v9.1/ | Rubriques des réglages en menus déroulants, texte lisible en mode sombre. |
| Archive v9.2 | https://chadinhooo.github.io/Je-Parle-avec-Toi/versions/v9.2/ | Écriture intelligente : mot suivant et phrases proposées, qui apprennent des phrases de l'enfant. |
| Ensemble (nouvelle appli) | https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/ | Appli repensée de zéro (v4.0) : 5 étapes de langage (premiers mots → raconter), onglet **Apprendre** (6 activités adaptatives : montre-moi, trouve dans ton tableau, range, fais la phrase, écoute bien, dans l'ordre ; aide graduée, révisions espacées, progrès pour l'adulte), grammaire avec il/elle/nous, hier/demain, et/parce que/mais, **comptes Google ou e-mail et synchronisation entre appareils** (Firebase, à activer : voir COMPTES.md), Parler en dossiers, corps, émotions, journée, Questions, accès moteur, pictogrammes maison. |

## Organisation des dossiers

- `index.html`, `manifest.webmanifest`, `service-worker.js`, icônes : appli principale.
- `test/` : toujours la version la plus récente, à tester.
- `versions/v6` à `versions/v9.2` : une copie figée de chaque version. Rien n'est jamais effacé.
- `ensemble/` : la nouvelle appli Ensemble, prête à installer (un seul `index.html`, polices et icônes à côté ; `cloud-sdk.js` et `cloud-config.js` pour les comptes).
- `firebase/` : règles de sécurité de la base (`firestore.rules`). Mode d'emploi des comptes : `COMPTES.md`.
- `sources-ensemble/` : ses sources (`learn.js` = Apprendre, `cloud.js` = comptes, `cloud-sdk/` = module Firebase). Après une modification : `python3 sources-ensemble/build.py`, puis `node sources-ensemble/test_grammar.js` pour vérifier la grammaire (190 phrases).

## Données

Chaque version a sa propre mémoire sur le téléphone. Les versions test et archives reprennent au départ les profils et mots de l'appli principale, mais n'écrivent jamais dedans.

## Crédits

Pictogrammes : ARASAAC (Sergio Palao, Gouvernement d'Aragon), licence CC BY-NC-SA.
Ensemble : pictogrammes dessinés pour l'appli (utilisables dans une version payante), police Atkinson Hyperlegible (SIL OFL).
