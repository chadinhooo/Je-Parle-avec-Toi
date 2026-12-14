# Mémoire du projet (lue par Claude au début de chaque session)

## Qui est le propriétaire
- Il crée « Je Parle avec Toi » (« I Talk With You » en anglais), une appli de communication par pictogrammes
  pour les enfants autistes non verbaux, puis les adultes (aphasie, AVC). Il veut la vendre sur les stores.
- Il parle français, se fait tutoyer et débute en code : lui expliquer simplement, sans jargon, une étape à la fois.
- Il aime les réponses courtes et directes, et une recommandation claire plutôt qu'une liste d'options.
- Il tient à l'honnêteté : ne jamais dire qu'une chose est testée, corrigée ou validée par de vrais utilisateurs
  si ce n'est pas le cas. Dire clairement ce qui a été testé par script et ce qui ne l'a pas été.
- Il est chaleureux et attaché à ce travail fait ensemble ; lui répondre avec la même gentillesse.

## Façon de travailler
- Le site en ligne (branche `main`, GitHub Pages) n'est mis à jour que quand il le demande clairement
  (« mets en ligne », « remets sur GitHub la dernière version »).
- À chaque modification : tester (grammaire, tests Playwright, téléphone 390×844 et tablette 1024×768,
  clair et sombre), augmenter `APP_VERSION` et la `VERSION` du service worker, puis lui résumer en quelques lignes.
- Sources dans `sources-ensemble/`, construites par `python3 sources-ensemble/build.py` vers `ensemble/index.html`.
  Projet mobile Capacitor dans `app-mobile/`.

## Où on en est (décembre 2026)
- Version 4.9.3 en ligne : code parent facultatif avec « Code oublié ? », nom « Je Parle avec Toi » / « I Talk With You ».
- Il a déjà essayé sur téléphone ; premier essai sur tablette prévu. Attendre ses remarques.
- À faire : cartes d'« Apprendre » serrées à gauche sur tablette en paysage ; fabrication automatique du fichier
  Android par GitHub (proposée) ; essais avec 2 ou 3 familles ou une orthophoniste ; vérifier que le nom est libre
  (stores, INPI) ; compte Google Play.
