# Ensemble sur Android et iPhone (Capacitor)

L'appli mobile reprend telle quelle l'appli du dossier `ensemble/` : rien n'est réécrit.
La voix passe par la synthèse vocale du téléphone (extension `@capacitor-community/text-to-speech`),
plus fiable que celle du navigateur intégré.

## Une seule fois
1. Installer Node.js version 22 ou plus récente (nodejs.org).
2. Android : installer Android Studio, version à jour (il fournit Java et le SDK Android).
   iPhone : un Mac avec Xcode à jour.
3. Dans ce dossier : `npm install`
4. iPhone seulement : `npx cap add ios`

## À chaque nouvelle version
- Android : `npm run android` (copie l'appli puis ouvre Android Studio ; bouton ▶ pour lancer sur le téléphone branché).
- iPhone : `npm run ios` (ouvre Xcode ; choisir l'iPhone puis ▶).
- Fichier APK de test Android : dans Android Studio, menu Build → Build App Bundle(s) / APK(s) → Build APK(s).
  (Sur Mac ou Linux, `npm run apk` fait la même chose → `android/app/build/outputs/apk/debug/app-debug.apk`.)

## Si le téléphone ne parle pas
Réglages du téléphone → Synthèse vocale : choisir le moteur Google (ou Samsung) et télécharger la voix française.

## Pas encore fait
- Connexion avec Google : masquée dans l'appli mobile, car elle demande une extension native
  (`@capacitor-firebase/authentication`). La connexion par e-mail reste proposée, mais n'a pas encore été
  essayée sur un vrai téléphone. Sans compte, tout fonctionne sur l'appareil.
- Règle de sécurité du site (Content-Security-Policy) : retirée dans l'appli mobile par `copier.mjs`,
  à remettre après un essai sur de vrais téléphones Android et iPhone.
- Sauvegarde : dans l'appli, « Exporter une sauvegarde » écrit le fichier puis ouvre le menu de partage
  du téléphone (Drive, Fichiers, e-mail…) grâce à `@capacitor/filesystem` et `@capacitor/share`.
  Testé avec des extensions simulées seulement : à essayer sur un vrai téléphone.

## Nom de l'appli
- Affiché « Je Parle avec Toi » ; sur un téléphone réglé en anglais : « I Talk With You »
  (Android : `res/values/strings.xml` et `res/values-en/strings.xml`).
- iPhone (après `npx cap add ios`) : faire de même avec un fichier `InfoPlist.strings` par langue
  (`CFBundleDisplayName`), puis le nom de la fiche dans chaque langue de l'App Store.
- L'identifiant technique `app.ensemble.aac` et les données enregistrées ne changent pas.

## Essayer l'appli Android sans rien installer sur un ordinateur
À chaque envoi sur GitHub (branche `main` ou branche de travail), GitHub fabrique le fichier d'installation.
1. Sur le téléphone ou la tablette Android, ouvrir la page « Releases » du dépôt GitHub,
   puis « Appli Android de test » et toucher `je-parle-avec-toi-test.apk`.
2. Android demande d'autoriser l'installation depuis le navigateur : accepter (une seule fois).
3. Les versions suivantes s'installent par-dessus, sans effacer les données (clé de test fixe :
   `android/app/test-debug.keystore`, réservée aux essais ; la version vendue aura sa propre clé secrète).
