/* Configuration des comptes (Firebase). Laisser null tant que le projet Firebase n'est pas créé :
   l'appli marche alors entièrement sur l'appareil, sans rien envoyer sur Internet.
   Pour activer les comptes, suivre COMPTES.md puis remplacer null par l'objet donné par Firebase, par exemple :
   window.ENSEMBLE_CLOUD = { apiKey: 'AIza…', authDomain: 'mon-projet.firebaseapp.com', projectId: 'mon-projet', appId: '1:…:web:…' };
   (Ces valeurs ne sont pas secrètes : la sécurité vient des règles Firestore, voir firebase/firestore.rules.) */
window.ENSEMBLE_CLOUD = null;
