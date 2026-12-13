# Comptes et synchronisation d'Ensemble (Firebase)

Ensemble marche entièrement **sans compte et sans Internet** : tout est gardé sur l'appareil.
Les comptes servent à retrouver les profils et les progrès sur plusieurs appareils (tablette, téléphone, ordinateur).
Ils utilisent **Firebase** (Google) : connexion Google ou e-mail, et base de données Firestore en temps réel.

Le code est prêt et testé (voir plus bas). Pour l'activer, il faut un projet Firebase à votre nom. Comptez environ 15 minutes.

## 1. Créer le projet (gratuit)
1. Allez sur https://console.firebase.google.com et connectez-vous avec votre compte Google.
2. Cliquez sur **Créer un projet**, puis nommez-le, par exemple `ensemble-app`. Vous pouvez désactiver Google Analytics (inutile ici).
3. Dans le projet, cliquez sur l'icône **Web** (`</>`) pour ajouter une application Web. Donnez-lui le nom « Ensemble ». N'activez pas Hosting.
4. Firebase affiche un bloc `firebaseConfig`. Gardez-le de côté : il contient `apiKey`, `authDomain`, `projectId` et `appId`.

## 2. Activer la connexion
1. Menu **Authentication** → **Commencer**.
2. Onglet **Méthode de connexion** :
   - activez **Adresse e-mail/Mot de passe** ;
   - activez **Google** (choisissez l'adresse e-mail d'assistance).
3. Onglet **Paramètres** → **Domaines autorisés** : ajoutez `chadinhooo.github.io`, l'adresse du site GitHub Pages.

## 3. Créer la base de données (en Europe)
1. Menu **Firestore Database** → **Créer une base de données**.
2. Emplacement : **eur3 (Europe)** ou `europe-west1`. Les données restent alors dans l'Union européenne, ce qui compte pour le RGPD. Ce choix est définitif.
3. Choisissez le **mode production**.
4. Onglet **Règles** : remplacez tout par le contenu du fichier `firebase/firestore.rules` de ce dépôt, puis cliquez sur **Publier**.
   Ces règles font que chaque compte ne peut lire et écrire que ses propres données. Elles empêchent aussi qu'un appareil efface les changements d'un autre.

## 4. Brancher l'appli
Ouvrez `ensemble/cloud-config.js` et remplacez `null` par vos valeurs, par exemple :
```js
window.ENSEMBLE_CLOUD = {
  apiKey: 'AIza…',
  authDomain: 'ensemble-app.firebaseapp.com',
  projectId: 'ensemble-app',
  appId: '1:123…:web:abc…'
};
```
Ces valeurs ne sont pas secrètes. La sécurité vient des règles de l'étape 3.

Ensuite, publiez le dossier `ensemble/` sur GitHub Pages. Les comptes apparaissent dans **Espace parents → Compte et synchronisation**.

**Règle de sécurité de la page (CSP).** `ensemble/index.html` n'autorise que ses propres fichiers et les adresses
Google utiles aux comptes : `*.googleapis.com`, `apis.google.com`, `*.firebaseapp.com`, `*.web.app` et `accounts.google.com`.
Si votre `authDomain` est un autre domaine (domaine personnalisé), ajoutez-le dans la ligne `frame-src` de
`sources-ensemble/build.py`, puis relancez `python3 sources-ensemble/build.py`.

## Ce qui est synchronisé, et ce qui ne l'est pas
- **Synchronisé** : les profils, c'est-à-dire prénom, réglages, mots ajoutés, dossiers, journée et progrès d'Apprendre.
- **Gardé seulement sur l'appareil** :
  - les photos et les voix enregistrées (Cloud Storage serait payant) ;
  - l'**historique du Bilan**, qui contient des données de santé ;
  - le code parent.
- **Conflit**, quand deux appareils changent le même profil en même temps : on garde les réglages de l'autre appareil, et on fusionne les progrès d'Apprendre sans rien perdre. Les règles refusent une écriture faite sur une version dépassée. L'appli récupère alors la dernière version, fusionne, puis renvoie.

## Coûts et limites (plan gratuit « Spark »)
- Firestore gratuit, par jour : **50 000 lectures** et **20 000 écritures**, avec **1 Go** stocké.
- Les changements d'un même appareil sont regroupés toutes les 4 secondes environ. Un enfant qui utilise l'appli toute la journée représente donc à peu près 100 à 300 écritures par jour.
- Le gratuit suffit pour une centaine de familles actives par jour, pour les tests et le lancement.
- Au-delà, il faut le plan **Blaze** (paiement à l'usage, quelques centimes par 100 000 écritures). Tarifs à jour : https://firebase.google.com/pricing
- Si le quota gratuit est dépassé, la synchronisation s'arrête jusqu'au lendemain. L'appli continue de marcher, et tout repart ensuite.

## Avant une sortie sur les stores
1. **Politique de confidentialité** à rédiger et à publier, obligatoire pour une appli destinée aux enfants. Elle doit dire :
   - qui est responsable ;
   - quelles données partent (les profils), où elles vont (Firebase, dans l'UE) ;
   - combien de temps elles sont gardées (jusqu'à la suppression du compte) ;
   - comment les droits s'exercent : l'export se fait depuis Sauvegarde, la suppression depuis le bouton dans l'appli.
2. **RGPD et enfants** :
   - le compte est créé par l'adulte (une case le confirme) ;
   - l'enfant ne se connecte jamais, car l'écran est derrière le code parent ;
   - il n'y a ni publicité, ni statistiques, ni revente.
3. **Google Play (programme Familles)** : Firebase Auth et Firestore sont acceptés. N'ajoutez pas Analytics ni de publicité.
4. **App Store (iPhone)** : Apple exige **« Se connecter avec Apple »** dès qu'une appli propose la connexion Google (règle 4.8). Il faudra l'ajouter (Firebase le gère) avant la version iPhone.

## Pour les développeurs : refaire les tests
Les tests utilisent les émulateurs Firebase, sans rien envoyer sur Internet :
```bash
cd sources-ensemble/cloud-sdk && ./build_cloud.sh   # reconstruit ensemble/cloud-sdk.js si besoin
cd ../../firebase && npx firebase-tools emulators:exec --project demo-ensemble "node ../sources-ensemble/cloud-sdk/test-rules.mjs"
```
Les tests du navigateur passent outre la règle CSP (option `bypassCSP` de Playwright), car les émulateurs tournent sur
`localhost`. Avec un vrai projet Firebase, vérifier une fois la connexion Google et la synchronisation sur le site publié.

Ce qui a été vérifié :
- les règles de sécurité : 13 cas, dont l'accès refusé aux autres comptes et le refus des écritures périmées ;
- la synchronisation, sur 3 navigateurs : création du compte, mauvais mot de passe, récupération des profils, temps réel, hors ligne puis retour du réseau, conflit fusionné, ajout et suppression de profil, rechargement, compte Google, suppression du compte.
