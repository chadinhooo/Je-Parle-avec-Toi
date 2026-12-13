/* ---------- Comptes et synchronisation ----------
   L'appli reste « hors ligne d'abord » : tout est enregistré sur l'appareil (localStorage).
   Avec un compte (Google ou e-mail), les profils sont aussi copiés dans Firebase (Firestore) et
   suivis en direct : un changement fait sur une tablette arrive sur le téléphone en quelques secondes.
   - Le compte appartient à l'adulte. L'enfant ne se connecte jamais (l'écran est derrière le code parent).
   - Ce qui est synchronisé : les profils (réglages, mots, journée, progrès d'Apprendre).
     Ce qui reste sur l'appareil : photos, enregistrements de voix, historique du Bilan (données de santé), code parent.
   - Conflit : réglages du dernier appareil modifié ; progrès d'Apprendre fusionnés (rien n'est perdu).
   La configuration Firebase vient de ensemble/cloud-config.js (voir COMPTES.md). Sans elle, rien ne part sur Internet. */

const CLOUD = { user: null, st: 'idle', err: '', last: 0, sdk: null, unsub: null, pushT: 0, pushing: false, again: false, first: true, form: 'in' };
const cloudCfg = () => (typeof window !== 'undefined' && window.ENSEMBLE_CLOUD) || null;
function devId() {
  try { let d = localStorage.getItem('ensemble-device'); if (!d) { d = uid('dev'); localStorage.setItem('ensemble-device', d); } return d; } catch (e) { return 'dev'; }
}
/* Empreinte rapide d'un texte (FNV-1a) pour savoir si un profil a changé depuis le dernier envoi */
function hash(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + ':' + str.length; }
const profJSON = (p) => JSON.stringify(p);
function cloudSaveLocal() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* plein */ } }

async function cloudLoad() {
  if (CLOUD.sdk) return CLOUD.sdk;
  const cfg = cloudCfg();
  if (!cfg) throw new Error('not-configured');
  CLOUD.st = 'loading';
  const m = await import('./cloud-sdk.js');
  CLOUD.sdk = m.start(Object.assign({ lang: UIL() }, cfg), { onUser: cloudUser, onError: (e) => { CLOUD.err = cloudErr(e); cloudUI(); } });
  if (CLOUD.st === 'loading') CLOUD.st = 'out';
  /* Retour du réseau : on envoie ce qui a été fait hors ligne */
  window.addEventListener('online', () => { cloudUI(); setTimeout(cloudPush, 1500); });
  window.addEventListener('offline', () => { CLOUD.fresh = false; cloudUI(); });
  return CLOUD.sdk;
}
/* Au démarrage : si un compte a déjà été utilisé sur cet appareil, on reprend la synchro en silence */
function cloudBoot() {
  if (!S || !S.cloud || !cloudCfg()) return;
  cloudLoad().catch((e) => { CLOUD.st = 'idle'; CLOUD.err = cloudErr(e); });
}
function cloudUser(u) {
  /* Un autre compte que celui utilisé avant sur cet appareil : on demande avant d'y copier les profils */
  const prev = (S.cloud && S.cloud.uid) || S.cloudLast;
  if (u && prev && prev !== u.uid) { cloudOther(u); return; }
  /* Changement de compte ou déconnexion : un envoi resté en route pour l'ancien compte ne doit plus tout bloquer */
  if (!u || !CLOUD.user || CLOUD.user.uid !== u.uid) { CLOUD.run = (CLOUD.run || 0) + 1; CLOUD.pushing = false; CLOUD.again = false; clearTimeout(CLOUD.pushT); }
  CLOUD.user = u;
  CLOUD.st = u ? 'in' : 'out';
  if (u) {
    if (!S.cloud || S.cloud.uid !== u.uid) { S.sync = {}; S.cloudDel = []; }
    S.cloud = { uid: u.uid, email: u.email };
    cloudSaveLocal();
    cloudWatch();
  } else {
    if (CLOUD.unsub) { CLOUD.unsub(); CLOUD.unsub = null; }
  }
  cloudUI();
}
async function cloudOther(u) {
  CLOUD.user = null; CLOUD.st = 'out'; cloudUI();
  if (await ask(t('cl_other_q', { b: S.profiles.map((p) => p.name).join(', ') }), t('cl_other_ok'))) { S.cloud = null; S.cloudLast = null; cloudUser(u); return; }
  try { await (CLOUD.sdk || (await cloudLoad())).out(); } catch (e) { /* déjà déconnecté */ }
  toast(t('cl_other_no')); cloudUI();
}
function cloudWatch() {
  if (CLOUD.unsub) CLOUD.unsub();
  CLOUD.first = true;
  CLOUD.fresh = false;
  CLOUD.unsub = CLOUD.sdk.watch(CLOUD.user.uid, (docs, cache) => { CLOUD.fresh = !cache; cloudApply(docs, cache).catch((e) => { CLOUD.err = cloudErr(e); cloudUI(); }); }, (e) => { CLOUD.err = cloudErr(e); cloudUI(); });
}

/* ---------- Envoi ---------- */
function cloudDirty() { if (!CLOUD.user) return; clearTimeout(CLOUD.pushT); CLOUD.pushT = setTimeout(cloudPush, 4000); }
async function cloudPush() {
  /* On n'envoie qu'après avoir reçu l'état en ligne (sinon on risquerait d'écraser un autre appareil) */
  if (!CLOUD.user || !CLOUD.sdk || CLOUD.first || !CLOUD.fresh) return;
  if (!navigator.onLine) { cloudUI(); return; }
  if (CLOUD.pushing) { CLOUD.again = true; return; }
  /* Numéro d'envoi : si le compte change pendant l'envoi, la réponse de l'ancien compte est ignorée */
  const run = (CLOUD.run = (CLOUD.run || 0) + 1), uid = CLOUD.user.uid;
  CLOUD.pushing = true;
  const sync = S.sync || (S.sync = {}), ops = [], marks = [];
  S.profiles.forEach((p) => { const j = profJSON(p), h = hash(j); if (!sync[p.id] || sync[p.id].h !== h) { const rev = Date.now(); ops.push({ id: p.id, rev, base: sync[p.id] ? sync[p.id].rev : 0, data: j }); marks.push([p.id, h, rev]); } });
  (S.cloudDel || []).forEach((id) => ops.push({ id, del: true, rev: Date.now(), base: sync[id] ? sync[id].rev : 0 }));
  try {
    if (ops.length) {
      CLOUD.st = 'sending'; cloudUI();
      await CLOUD.sdk.write(uid, ops, devId(), APP_VERSION);
      if (run !== CLOUD.run) return;
      marks.forEach(([id, h, rev]) => { sync[id] = { h, rev }; });
      S.cloudDel = [];
      cloudSaveLocal();
    }
    CLOUD.last = Date.now(); CLOUD.err = ''; CLOUD.st = 'in';
  } catch (e) {
    if (run !== CLOUD.run) return;
    CLOUD.st = 'in';
    /* Un autre appareil a écrit avant nous : on attend sa version, on fusionne, puis on renvoie */
    if (String(e && (e.code || e.message)).includes('permission-denied')) setTimeout(cloudPush, 2500); else CLOUD.err = cloudErr(e);
  } finally {
    if (run === CLOUD.run) {
      CLOUD.pushing = false;
      if (CLOUD.again) { CLOUD.again = false; setTimeout(cloudPush, 600); }
      cloudUI();
    }
  }
}

/* ---------- Réception ---------- */
function mergeLearn(a, b) {
  const A = learnFill(a), B = learnFill(b), items = Object.assign({}, A.items);
  Object.keys(B.items).forEach((k) => { const x = items[k], y = B.items[k]; if (!x || y.n > x.n || (y.n === x.n && y.t > x.t)) items[k] = y; });
  const skills = Object.assign({}, A.skills);
  Object.keys(B.skills).forEach((k) => { if (!skills[k] || B.skills[k].last > skills[k].last) skills[k] = B.skills[k]; });
  const seen = new Set(), sessions = A.sessions.concat(B.sessions).filter((s) => !seen.has(s.t) && seen.add(s.t)).sort((x, y) => x.t - y.t).slice(-150);
  return { items, skills, sessions, set: B.set };
}
/* Les deux appareils ont changé le même profil : réglages de l'autre appareil, progrès et mots fusionnés */
function mergeProfile(local, remote) {
  const m = Object.assign({}, remote);
  m.learn = mergeLearn(local, remote);
  const ids = new Set(remote.custom.map((c) => c.id));
  m.custom = remote.custom.concat(local.custom.filter((c) => !ids.has(c.id)));
  m.favs = Array.from(new Set(remote.favs.concat(local.favs)));
  return fillProfile(m);
}
async function cloudApply(docs, fromCache) {
  const sync = S.sync || (S.sync = {});
  if (CLOUD.first) {
    if (fromCache && !docs.length) return;
    CLOUD.first = false;
    const live = docs.filter((d) => !d.deleted && d.data);
    const fresh = !Object.keys(sync).length;
    if (fresh && live.length && S.profiles.length) {
      const names = live.map((d) => { try { return JSON.parse(d.data).name; } catch (e) { return '?'; } }).join(', ');
      const replace = await ask(t('cl_first_q', { a: names, b: S.profiles.map((p) => p.name).join(', ') }), t('cl_first_replace'));
      if (replace) { S.profiles = []; }
    }
  }
  let changed = false;
  docs.forEach((d) => {
    const s = sync[d.id], i = S.profiles.findIndex((p) => p.id === d.id), local = S.profiles[i];
    if (s && s.rev >= d.rev) return;
    if (d.deleted) {
      if (local && S.profiles.length > 1) { S.profiles.splice(i, 1); if (S.cur === d.id) S.cur = S.profiles[0].id; changed = true; }
      delete sync[d.id];
      return;
    }
    let remote;
    try { remote = fillProfile(JSON.parse(d.data)); } catch (e) { return; }
    const dirty = local && (!s || s.h !== hash(profJSON(local)));
    const next = dirty ? mergeProfile(local, remote) : remote;
    if (i >= 0) S.profiles[i] = next; else S.profiles.push(next);
    sync[d.id] = { h: dirty ? 'merge' : hash(profJSON(next)), rev: d.rev };
    changed = true;
  });
  if (!S.profiles.find((p) => p.id === S.cur) && S.profiles.length) S.cur = S.profiles[0].id;
  if (!S.profiles.length) { S.profiles.push(newProfile({ name: t('cl_child'), lang: LANG() })); S.cur = S.profiles[0].id; }
  if (!fromCache) CLOUD.last = Date.now();
  cloudSaveLocal();
  if (changed) { if (U.L && U.L.pid && !S.profiles.find((p) => p.id === U.L.pid)) U.L = null; if (U.layer === 'parent') renderParent(); else if (!U.layer) render(); }
  cloudUI();
  if (!fromCache) cloudPush();
}

/* ---------- Erreurs lisibles ---------- */
function cloudErr(e) {
  const c = (e && (e.code || e.message)) || '';
  const map = {
    'auth/invalid-email': 'cl_e_email', 'auth/missing-email': 'cl_e_email', 'auth/user-not-found': 'cl_e_cred', 'auth/wrong-password': 'cl_e_cred', 'auth/invalid-credential': 'cl_e_cred',
    'auth/invalid-login-credentials': 'cl_e_cred', 'auth/email-already-in-use': 'cl_e_used', 'auth/weak-password': 'cl_e_weak', 'auth/missing-password': 'cl_e_weak',
    'auth/popup-closed-by-user': 'cl_e_closed', 'auth/cancelled-popup-request': 'cl_e_closed', 'auth/network-request-failed': 'cl_e_net', 'auth/too-many-requests': 'cl_e_many',
    'auth/requires-recent-login': 'cl_e_recent', 'auth/unauthorized-domain': 'cl_e_domain', 'auth/operation-not-allowed': 'cl_e_method', 'permission-denied': 'cl_e_perm',
    unavailable: 'cl_e_net', 'not-configured': 'cl_off_t'
  };
  const k = Object.keys(map).find((x) => c.includes(x));
  return k ? t(map[k]) : t('cl_e_other');
}

/* ---------- Écran de l'espace parents ---------- */
function cloudUI() { if (U.layer === 'parent' && U.psec === 'account') renderParent(); }
const ago = (ms) => { const s = Math.round((Date.now() - ms) / 1000); return s < 60 ? t('cl_now') : s < 3600 ? t('cl_min', { n: Math.round(s / 60) }) : t('cl_hour', { n: Math.round(s / 3600) }); };
function cloudHTML() {
  const cfg = cloudCfg(), u = CLOUD.user;
  const privacy = `<details class="card cl-priv"><summary>${UI('shield')}<span>${t('cl_priv_t')}</span></summary><ul>${['cl_priv_1', 'cl_priv_2', 'cl_priv_3', 'cl_priv_4', 'cl_priv_5'].map((k) => `<li>${t(k)}</li>`).join('')}</ul></details>`;
  if (!cfg) return `<div class="card cl-off"><span class="cl-big">${UI('cloud')}</span><div><b>${t('cl_off_t')}</b><p class="muted">${t('cl_off_s')}</p></div></div>${privacy}`;
  if (!CLOUD.sdk && !CLOUD.err && CLOUD.st !== 'loading') setTimeout(() => cloudLoad().then(cloudUI, (e) => { CLOUD.err = cloudErr(e); CLOUD.st = 'idle'; cloudUI(); }), 0);
  if (CLOUD.st === 'loading' || (S.cloud && !CLOUD.sdk && !CLOUD.err)) return `<div class="card cl-off"><span class="cl-big spin">${UI('cloud')}</span><b>${t('cl_loading')}</b></div>`;
  const err = CLOUD.err ? `<p class="cl-err" role="alert">${esc(CLOUD.err)}</p>` : '';
  if (!u) {
    const f = CLOUD.form;
    return `<div class="cl"><p class="muted">${t('cl_intro')}</p>
      <ul class="cl-why">${['cl_why_1', 'cl_why_2', 'cl_why_3'].map((k) => `<li>${UI('check')}<span>${t(k)}</span></li>`).join('')}</ul>
      ${err}
      ${isNative() ? '' : `<button class="btn big cl-google" data-act="clGoogle"><span class="g-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg></span><span>${t('cl_google')}</span></button>
      <div class="cl-or"><span>${t('cl_or')}</span></div>`}
      <div class="seg wide"><button class="${f === 'in' ? 'on' : ''}" data-act="clForm" data-v="in">${t('cl_have')}</button><button class="${f === 'up' ? 'on' : ''}" data-act="clForm" data-v="up">${t('cl_new')}</button></div>
      <form class="card form" data-form="cloud" autocomplete="on">
        <label class="field"><span>${t('cl_email')}</span><input name="email" type="email" required autocomplete="email" inputmode="email" maxlength="120" value="${esc(CLOUD.em || '')}"></label>
        <label class="field"><span>${t('cl_pass')}</span><input name="pass" type="password" required minlength="8" autocomplete="${f === 'up' ? 'new-password' : 'current-password'}" maxlength="120"><small>${f === 'up' ? t('cl_pass_help') : ''}</small></label>
        ${f === 'up' ? `<label class="chk"><input type="checkbox" name="adult" required><span>${t('cl_adult')}</span></label>` : ''}
        <button class="btn primary big" type="submit">${t(f === 'up' ? 'cl_create' : 'cl_signin')}</button>
        ${f === 'in' ? `<button type="button" class="btn ghost" data-act="clReset">${t('cl_forgot')}</button>` : ''}
      </form>${privacy}</div>`;
  }
  const off = !navigator.onLine, n = S.profiles.length;
  const state = off ? t('cl_offline') : CLOUD.st === 'sending' ? t('cl_sending') : CLOUD.last ? t('cl_synced', { t: ago(CLOUD.last) }) : t('cl_waiting');
  return `<div class="cl">
    <div class="card cl-me"><span class="ava big" style="${avaStyle(P().color)}">${esc((u.name || u.email || '?').charAt(0).toUpperCase())}</span><div class="grow"><b>${esc(u.name || u.email)}</b><small>${esc(u.email)} · ${u.prov === 'google.com' ? 'Google' : t('cl_email')}</small></div></div>
    <div class="card cl-state ${off ? 'off' : CLOUD.err ? 'bad' : 'ok'}"><span class="cl-dot"></span><div class="grow"><b>${state}</b><small>${t('cl_what', { n })}</small></div><button class="btn sm" data-act="clSync" ${off ? 'disabled' : ''}>${UI('flip')}<span>${t('cl_sync_now')}</span></button></div>
    ${err}
    <div class="card"><b>${t('cl_profiles')}</b><div class="l-chips">${S.profiles.map((p) => `<span class="l-chip sm">${avatarHTML(p)}<span>${esc(p.name)}</span></span>`).join('')}</div><small class="muted">${t('cl_local_only')}</small></div>
    <div class="row wrap"><button class="btn" data-act="clOut">${t('cl_out')}</button><button class="btn danger" data-act="clDelete">${UI('trash')}<span>${t('cl_delete')}</span></button></div>
    ${privacy}</div>`;
}
const clRun = async (fn) => {
  CLOUD.err = '';
  try { await cloudLoad(); await fn(CLOUD.sdk); } catch (e) { CLOUD.err = cloudErr(e); }
  cloudUI();
};
Object.assign(ACT, {
  /* Appel direct dans le geste de l'utilisateur, sinon le navigateur bloque la fenêtre Google */
  clGoogle: () => { if (!CLOUD.sdk) return clRun((sdk) => sdk.google()); CLOUD.err = ''; CLOUD.sdk.google().catch((e) => { CLOUD.err = cloudErr(e); cloudUI(); }); },
  clForm: (el) => { const f = $('form[data-form=cloud]'); if (f) CLOUD.em = f.email.value.trim(); CLOUD.form = el.dataset.v; CLOUD.err = ''; cloudUI(); },
  clReset: () => { const f = $('form[data-form=cloud]'), em = f && f.email.value.trim(); if (!em) { CLOUD.err = t('cl_e_email'); return cloudUI(); } clRun(async (sdk) => { await sdk.reset(em); toast(t('cl_reset_sent')); }); },
  clSync: () => { if (CLOUD.user) { S.sync = S.sync || {}; Object.keys(S.sync).forEach((k) => { S.sync[k].h = 'force'; }); cloudPush(); } },
  clOut: async () => {
    if (!(await ask(t('cl_out_q'), t('cl_out')))) return;
    await clRun((sdk) => sdk.out());
    S.cloudLast = S.cloud ? S.cloud.uid : S.cloudLast; S.cloud = null; S.sync = {}; S.cloudDel = []; cloudSaveLocal(); cloudUI();
  },
  clDelete: async () => {
    if (!(await ask(t('cl_delete_q'), t('cl_delete')))) return;
    const id = CLOUD.user && CLOUD.user.uid;
    await clRun(async (sdk) => { if (CLOUD.unsub) { CLOUD.unsub(); CLOUD.unsub = null; } await sdk.wipe(id); S.cloudLast = id; S.cloud = null; S.sync = {}; S.cloudDel = []; cloudSaveLocal(); toast(t('cl_deleted')); });
  }
});
Object.assign(PFORM, {
  cloud: (form) => {
    const em = form.email.value.trim(), pw = form.pass.value;
    CLOUD.em = em;
    clRun((sdk) => (CLOUD.form === 'up' ? sdk.signUp(em, pw) : sdk.signIn(em, pw)));
  }
});
