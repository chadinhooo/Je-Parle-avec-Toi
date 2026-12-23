# Je Parle avec Toi

Application de communication par pictogrammes (CAA) pour enfants autistes non verbaux, puis adultes (aphasie, AVC).
Français et anglais (« I Talk With You »). Marche hors ligne, sans compte et sans rien envoyer.

## Où est l'appli

| Quoi | Adresse |
|---|---|
| **L'appli actuelle** | https://chadinhooo.github.io/Je-Parle-avec-Toi/ensemble/ |
| Politique de confidentialité, conditions | `ensemble/confidentialite.html`, `privacy.html`, `conditions.html`, `terms.html` |
| Appli Android de test (APK) | onglet Releases › « Appli Android de test » |
| Anciennes versions (figées) | racine du site (v6), `test/` (v9.3), `versions/v6` à `versions/v9.3` |

Le numéro de version est dans `sources-ensemble/app.js` (`APP_VERSION`) et `ensemble/service-worker.js` (`VERSION`).
L'historique des versions est dans `CLAUDE.md`.

## Organisation des dossiers

- `sources-ensemble/` : les sources. `python3 sources-ensemble/build.py` fabrique `ensemble/index.html`.
- `ensemble/` : l'appli prête à servir (page unique, polices, icônes, pages légales, mode hors ligne).
- `app-mobile/` : projet Android et iPhone (Capacitor), voir `app-mobile/LISEZ-MOI.md`.
- `tests/` : tous les tests. `cd tests && npm ci && node tout.js` (GitHub les lance à chaque envoi).
- `video-presentation/` : le film de présentation (Remotion), voir `video-presentation/LISEZ-MOI.md`.
- `legal/` : guides internes (mise en règle, réponses pour les stores, abonnement). `COMPTES.md` et `firebase/` : comptes en ligne, éteints.
- Racine (`index.html`, `service-worker.js`…), `test/`, `versions/` : anciennes versions, plus modifiées.

## Crédits

Appli actuelle : pictogrammes dessinés pour l'appli (utilisables dans une version payante), police Atkinson Hyperlegible (SIL OFL).
Anciennes versions seulement : pictogrammes ARASAAC (Sergio Palao, Gouvernement d'Aragon), licence CC BY-NC-SA, usage non commercial.
