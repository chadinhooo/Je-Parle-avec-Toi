/* Module Firebase d'Ensemble : authentification (Google, e-mail) et base Firestore.
   Il est chargé seulement quand un compte est utilisé ; l'appli marche sans lui, hors ligne.
   Construction : voir build_cloud.sh (produit ensemble/cloud-sdk.js). */
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, onAuthStateChanged,
  GoogleAuthProvider, signInWithPopup, signInWithCredential, signInWithRedirect, getRedirectResult, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, signOut, deleteUser
} from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, doc, getDocs, collection, onSnapshot, writeBatch, serverTimestamp } from 'firebase/firestore';

export function start(cfg, cb) {
  const app = initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  auth.languageCode = cfg.lang || 'fr';
  const db = initializeFirestore(app, {});
  if (cfg.emulator) {
    connectAuthEmulator(auth, cfg.emulator.auth, { disableWarnings: true });
    connectFirestoreEmulator(db, cfg.emulator.host, cfg.emulator.port);
  }
  onAuthStateChanged(auth, (u) => cb.onUser(u ? { uid: u.uid, email: u.email || '', name: u.displayName || '', prov: ((u.providerData[0] || {}).providerId) || 'password' } : null));
  getRedirectResult(auth).catch((e) => cb.onError && cb.onError(e));
  const prof = (uid, id) => doc(db, 'users', uid, 'profiles', id);
  return {
    async google(testToken) {
      /* Émulateur seulement : jeton Google de test (sans fenêtre), pour les tests automatiques */
      if (cfg.emulator && testToken) return signInWithCredential(auth, GoogleAuthProvider.credential(testToken));
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      try { await signInWithPopup(auth, p); } catch (e) {
        if (e && ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'].includes(e.code)) return signInWithRedirect(auth, p);
        throw e;
      }
    },
    signIn: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
    signUp: (email, pass) => createUserWithEmailAndPassword(auth, email, pass),
    reset: (email) => sendPasswordResetEmail(auth, email),
    out: () => signOut(auth),
    /* Suit les profils du compte : fn(liste, depuisLeCache) */
    watch: (uid, fn, onErr) => onSnapshot(collection(db, 'users', uid, 'profiles'), { includeMetadataChanges: true },
      (snap) => fn(snap.docs.map((d) => Object.assign({ id: d.id }, d.data())), snap.metadata.fromCache), onErr),
    async write(uid, ops, dev, ver) {
      const b = writeBatch(db);
      /* base : version en ligne sur laquelle ce changement s'appuie (les règles refusent si quelqu'un a écrit entre-temps) */
      ops.forEach((o) => b.set(prof(uid, o.id), o.del ? { v: 1, rev: o.rev, base: o.base, dev, data: '', deleted: true } : { v: 1, rev: o.rev, base: o.base, dev, data: o.data, deleted: false }));
      b.set(doc(db, 'users', uid), { v: 1, app: ver || '', updatedAt: serverTimestamp() }, { merge: true });
      await b.commit();
    },
    /* Supprime toutes les données en ligne puis le compte */
    async wipe(uid) {
      const s = await getDocs(collection(db, 'users', uid, 'profiles'));
      const b = writeBatch(db);
      s.docs.forEach((d) => b.delete(d.ref));
      b.delete(doc(db, 'users', uid));
      await b.commit();
      await deleteUser(auth.currentUser);
    }
  };
}
