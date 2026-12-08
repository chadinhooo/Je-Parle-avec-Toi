# Ensemble sur Android et iPhone (Capacitor)

L'appli mobile reprend telle quelle l'appli du dossier `ensemble/` : rien n'est réécrit.

## Une seule fois
1. Installer Node.js (nodejs.org).
2. Android : installer Android Studio. iPhone : un Mac avec Xcode.
3. Dans ce dossier : `npm install`
4. iPhone seulement : `npx cap add ios`

## À chaque nouvelle version
- Android : `npm run android` (copie l'appli puis ouvre Android Studio ; bouton ▶ pour lancer sur le téléphone branché).
- iPhone : `npm run ios` (ouvre Xcode ; choisir l'iPhone puis ▶).
- Fichier APK de test Android : `npm run apk` → `android/app/build/outputs/apk/debug/app-debug.apk`.
