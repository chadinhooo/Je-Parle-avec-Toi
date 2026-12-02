/* Règles de sécurité Firestore testées sur l'émulateur : chacun ne voit que ses données, pas d'écrasement. */
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, getDocs, collection } from 'firebase/firestore';
const res = [];
const ok = (c, l) => res.push((c ? 'OK   ' : 'ÉCHEC ') + l);
async function client(name) {
  const app = initializeApp({ apiKey: 'demo-key', projectId: 'demo-ensemble', appId: 'x' }, name);
  const auth = getAuth(app); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getFirestore(app); connectFirestoreEmulator(db, '127.0.0.1', 8085);
  return { app, auth, db };
}
const denied = (p) => p.then(() => false, (e) => String(e.code).includes('permission-denied'));
const allowed = (p) => p.then(() => true, (e) => { res.push('     erreur: ' + e.code); return false; });
const A = await client('a'), B = await client('b'), N = await client('n');
const ua = (await createUserWithEmailAndPassword(A.auth, 'a' + Date.now() + '@ex.fr', 'motdepasse1')).user.uid;
const ub = (await createUserWithEmailAndPassword(B.auth, 'b' + Date.now() + '@ex.fr', 'motdepasse1')).user.uid;
const P = (c, uid, id) => doc(c.db, 'users', uid, 'profiles', id);
const good = (rev, base) => ({ v: 1, rev, base, dev: 'devA', data: '{"name":"Léa"}', deleted: false });
ok(await allowed(setDoc(P(A, ua, 'p1'), good(100, 0))), 'le parent crée son profil');
ok(await allowed(getDoc(P(A, ua, 'p1'))), 'le parent lit son profil');
ok(await allowed(setDoc(P(A, ua, 'p1'), good(200, 100))), 'mise à jour basée sur la dernière version : acceptée');
ok(await denied(setDoc(P(A, ua, 'p1'), good(300, 100))), 'mise à jour basée sur une vieille version : refusée (pas d’écrasement)');
ok(await denied(setDoc(P(A, ua, 'p1'), Object.assign(good(300, 200), { espion: 'x' }))), 'champ inconnu : refusé');
ok(await denied(setDoc(P(A, ua, 'p2'), Object.assign(good(1, 0), { data: 'x'.repeat(950000) }))), 'profil trop gros : refusé');
ok(await denied(getDoc(P(B, ua, 'p1'))), 'un autre compte ne peut PAS lire ce profil');
ok(await denied(getDocs(collection(B.db, 'users', ua, 'profiles'))), 'un autre compte ne peut PAS lister ces profils');
ok(await denied(setDoc(P(B, ua, 'p9'), good(1, 0))), 'un autre compte ne peut PAS écrire chez ce parent');
ok(await denied(getDoc(P(N, ua, 'p1'))), 'sans compte : lecture refusée');
ok(await denied(getDocs(collection(N.db, 'users'))), 'sans compte : liste des comptes refusée');
ok(await allowed(setDoc(doc(A.db, 'users', ua), { v: 1, app: '4.0.0', updatedAt: new Date() })), 'fiche du compte : écriture permise');
ok(await denied(setDoc(doc(A.db, 'users', ua), { v: 1, app: '4.0.0', role: 'admin' })), 'fiche du compte : champ « role » refusé');
console.log(res.join('\n'));
await Promise.all([A, B, N].map((c) => deleteApp(c.app)));
process.exit(0);
