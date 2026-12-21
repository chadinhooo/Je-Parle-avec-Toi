/* ---------- Abonnement (appli installée depuis Google Play ou l'App Store) ----------
   Comme sur un site : pas d'abonnement = écran d'abonnement, rien d'autre. Essai gratuit géré par le store, puis mensuel.
   - Le site (GitHub Pages) n'est jamais bloqué. Démo avec un faux store : ?abonnement=demo (sortie : ?abonnement=off),
     seulement dans le navigateur : dans l'appli installée, ce réglage est ignoré.
   - Appli de test fabriquée par GitHub (APK, simulateur iPhone) : faux store (ABONNEMENT=demo dans copier.mjs met
     window.JPAT_PAY_DEMO). La version des stores se construit sans ce réglage : vrai store.
   - Règle unique, stricte : l'appli s'ouvre seulement si le store dit « abonnement en cours ». Store injoignable
     (hors ligne) : la dernière réponse « oui » vaut encore 30 jours (iPhone : au moins jusqu'à la fin de la période payée
     + 1 jour), et plus du tout si l'horloge du téléphone a été reculée. Sinon : écran d'abonnement.
   - Pas de code sur l'écran d'abonnement : Google et Apple demandent déjà le mot de passe ou Face ID du compte pour payer.
   - Rien n'est jamais effacé ; l'écran d'abonnement garde « Exporter une sauvegarde ».
   - Aucun serveur : l'état de l'abonnement est lu sur l'appareil auprès du store, rien n'est envoyé à l'éditeur. */
const PAY = { PRODUCT: 'abonnement_mensuel', state: 'unknown', fresh: false, offer: null, err: '', loading: false, busy: false, at: 0, p: null, listening: false, trial: false };
/* Sans Internet, un abonné garde l'appli 30 jours après la dernière vérification : un enfant ne perd pas sa voix en vacances */
const OFFLINE_MS = 30 * 864e5;
const PAY_KEY = 'jpat-sub', PAY_FAKE = 'jpat-fakestore', PAY_DEMO = 'jpat-paydemo';
try {
  if (/[?&]abonnement=demo\b/.test(location.search)) sessionStorage.setItem(PAY_DEMO, '1');
  if (/[?&]abonnement=off\b/.test(location.search)) sessionStorage.removeItem(PAY_DEMO);
} catch (e) { /* stockage bloqué */ }
/* Démo : réglage de fabrication (appli de test) ; l'adresse ?abonnement=demo ne compte que dans le navigateur */
const payDemo = () => { if (window.JPAT_PAY_DEMO === true) return true; if (isNative()) return false; try { return sessionStorage.getItem(PAY_DEMO) === '1'; } catch (e) { return false; } };
/* Version de test SANS abonnement (test fermé du Play Store) : réglage de fabrication ABONNEMENT=off → window.JPAT_PAY_OFF */
const payNeeded = () => window.JPAT_PAY_OFF !== true && (isNative() || payDemo());
const payIOS = () => !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'ios');
function payCache(v) {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(PAY_KEY) || 'null');
    localStorage.setItem(PAY_KEY, JSON.stringify(v));
  } catch (e) { return null; }
  return v;
}

/* Le store : le vrai (module @capgo/native-purchases) ou le faux de la démo et des tests */
function payStore() {
  if (payDemo()) return payFake();
  if (!isNative()) return null;
  const np = window.Capacitor.Plugins && window.Capacitor.Plugins.NativePurchases;
  return np ? payNative(np) : null;
}
function payNative(np) {
  return {
    async products() {
      const r = await np.getProducts({ productIdentifiers: [PAY.PRODUCT], productType: 'subs' });
      return ((r && r.products) || []).map((p) => {
        const ip = p.introductoryPrice, per = ip && ip.subscriptionPeriod;
        const free = !!(ip && +ip.price === 0 && per && p.introEligibility !== 1);
        return { plan: p.identifier, token: p.offerToken, price: p.priceString, base: !ip, trial: free ? { n: (per.numberOfUnits || 1) * Math.max(1, ip.numberOfPeriods || 1), unit: per.unit } : null };
      });
    },
    async buy(o) {
      const opt = { productIdentifier: PAY.PRODUCT, productType: 'subs' };
      if (!payIOS()) { if (o.plan) opt.planIdentifier = o.plan; if (o.token) opt.offerToken = o.token; }
      await np.purchaseProduct(opt);
    },
    /* L'appli n'a qu'un abonnement : tout abonnement en cours de l'appli compte (délai de grâce compris) */
    async owned() {
      const r = await np.getPurchases({ productType: 'subs', onlyCurrentEntitlements: true }), now = Date.now();
      let ok = false, until = 0, trial = false;
      ((r && r.purchases) || []).forEach((x) => {
        let good;
        if (payIOS()) {
          const exp = x.expirationDate ? Date.parse(x.expirationDate) || 0 : 0;
          good = x.isActive === true || exp > now || x.isInGracePeriod === true || ['subscribed', 'inGracePeriod'].includes(x.subscriptionState);
          if (good) until = Math.max(until, exp + 864e5, now + OFFLINE_MS);
        } else {
          good = ['PURCHASED', '1', 1].includes(x.purchaseState) || x.isActive === true;
          if (good) until = Math.max(until, now + OFFLINE_MS);
        }
        if (good) { ok = true; if (x.isTrialPeriod) trial = true; }
      });
      return { ok, until, trial };
    },
    restore: () => np.restorePurchases(),
    manage: () => np.manageSubscriptions(),
    listen(fn) { try { np.addListener('transactionUpdated', fn); } catch (e) { /* module ancien */ } }
  };
}
function payFake() {
  const get = () => { try { return JSON.parse(localStorage.getItem(PAY_FAKE) || '{}') || {}; } catch (e) { return {}; } };
  const put = (o) => { try { localStorage.setItem(PAY_FAKE, JSON.stringify(o)); } catch (e) { /* plein */ } };
  const net = () => { if (get().offline) throw new Error('offline'); };
  const price = () => new Intl.NumberFormat(LANG(), { style: 'currency', currency: 'EUR' }).format(3.99);
  return {
    fake: true,
    async products() {
      net(); const f = get();
      if (f.noProducts) return [];
      const base = { plan: 'mensuel', token: 'base', price: price(), base: true, trial: null };
      return f.trialUsed ? [base] : [Object.assign({}, base, { token: 'essai', base: false, trial: { n: 2, unit: 2 } }), base];
    },
    async buy(o) {
      net();
      if (!(await ask(t('pay_demo_buy'), t('pay_demo_ok')))) throw new Error('User cancelled');
      const f = get(); f.sub = true; if (o.trial) { f.trialUsed = true; f.trial = true; } else f.trial = false; put(f);
    },
    async owned() { net(); const f = get(); return { ok: !!f.sub, until: Date.now() + OFFLINE_MS, trial: !!(f.sub && f.trial) }; },
    async restore() { net(); },
    async manage() {
      if (!(await ask(t('pay_demo_stop'), t('pay_demo_stop_ok')))) return;
      const f = get(); f.sub = false; f.trial = false; put(f); payCheck();
    },
    listen() {}
  };
}

/* ---------- État de l'abonnement ---------- */
/* Dernier « oui » encore valable : avant sa date limite, et horloge pas reculée (marge d'une heure) */
function payCacheOk() {
  const c = payCache(), now = Date.now();
  return !!(c && c.ok && now < c.until && now > (c.at || 0) - 36e5);
}
function payCheck() {
  if (window.JPAT_PAY_OFF === true) return Promise.resolve();
  if (PAY.p) return PAY.p;
  const st = payStore();
  PAY.at = Date.now();
  PAY.p = (async () => {
    let r = null;
    try { if (st) r = await st.owned(); } catch (e) { r = null; }
    if (r && r.ok) { PAY.trial = !!r.trial; payCache({ ok: true, until: r.until, at: Date.now(), trial: PAY.trial }); PAY.state = 'active'; }
    else if (r) { try { localStorage.removeItem(PAY_KEY); } catch (e) { /* rien */ } PAY.state = 'none'; PAY.trial = false; }
    else { PAY.state = payCacheOk() ? 'active' : 'none'; PAY.trial = PAY.state === 'active' && !!(payCache() || {}).trial; }
    payApply();
  })().finally(() => { PAY.p = null; });
  return PAY.p;
}
function payApply() {
  if (!S) return;
  if (payNeeded() && PAY.state !== 'active') payLock(); else payUnlock();
  if (U.layer === 'parent' && U.psec === 'sub') renderParent();
}
/* Démarrage de l'appli (start) : sans « oui » valable en mémoire, l'écran d'abonnement s'affiche tout de suite */
function payBoot() {
  if (!payNeeded()) return;
  if (payCacheOk()) { PAY.state = 'active'; PAY.trial = !!payCache().trial; } else { PAY.state = 'none'; payApply(); }
  const st = payStore();
  if (st && !PAY.listening) { PAY.listening = true; st.listen(() => payCheck()); }
  payCheck();
}
/* Juste après le premier lancement */
function payFresh() {
  if (!payNeeded()) return;
  PAY.fresh = true;
  payBoot();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && S && payNeeded() && Date.now() - PAY.at > 30000) payCheck();
});

/* ---------- Écran d'abonnement (le seul écran tant qu'il n'y a pas d'abonnement) ---------- */
const payOn = () => { const l = $('#lock'); return !!(l && !l.hidden); };
function payLock() {
  const l = $('#lock');
  if (!l) return;
  if (payOn()) return payRender();
  if (U.layer) closeLayer(true);
  if (typeof micOff === 'function') micOff();
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* rien */ }
  $('#app').hidden = true;
  l.hidden = false;
  document.body.classList.add('locked');
  payRender(true);
  payLoad();
}
function payUnlock() {
  if (!payOn()) return;
  const l = $('#lock');
  l.hidden = true; l.innerHTML = '';
  document.body.classList.remove('locked');
  $('#app').hidden = false;
  PAY.fresh = false;
  render();
}
const payWhere = () => (payDemo() ? 'demo' : payIOS() ? 'ios' : 'android');
function payDur(tr) {
  const w = t('pay_u' + (tr.unit >= 0 && tr.unit <= 3 ? tr.unit : 2)).split('|');
  return tr.n + '\u00a0' + (tr.n > 1 ? w[1] : w[0]);
}
function payOfferHTML() {
  if (PAY.loading || (!PAY.offer && !PAY.err)) return `<p class="muted" role="status">${t('pay_loading')}</p>`;
  if (PAY.err || !PAY.offer) return `<p class="pay-err" role="alert">${t('pay_noload')}</p><button class="btn" data-act="payLoad">${UI('repeat')}<span>${t('pay_retry')}</span></button>`;
  const o = PAY.offer, p = esc(o.price || '');
  return `<p class="pay-price">${o.trial ? t('pay_trial', { d: payDur(o.trial), p }) : t('pay_price', { p })}</p>
    <button class="btn primary pay-buy" data-act="payBuy"${PAY.busy ? ' disabled' : ''}><span>${t(o.trial ? 'pay_start' : 'pay_sub')}</span></button>
    <p class="pay-small">${t('pay_auto', { s: t('pay_s_' + payWhere()) })}</p>`;
}
function payHTML() {
  const fr = UIL() === 'fr';
  return `<div class="lock-in pay" role="dialog" aria-modal="true" aria-labelledby="lockT">
    <h1 id="lockT" tabindex="-1">${t('pay_t')}</h1><p>${t('pay_all')}</p>
    ${payDemo() ? `<p class="pay-demo">${t('pay_demo')}</p>` : ''}
    <div class="card pay-offer">${payOfferHTML()}</div>
    ${PAY.fresh ? '' : `<p class="muted">${t('pay_keep')}</p>`}
    <nav class="pay-links" aria-label="${t('pay_t')}"><button class="lnk" data-act="payRestore"${PAY.busy ? ' disabled' : ''}>${t('pay_restore')}</button>
    <button class="lnk" data-act="bexport">${t('export')}</button>
    <a class="lnk" href="${fr ? 'confidentialite' : 'privacy'}.html">${t('privacy_page')}</a>
    <a class="lnk" href="${fr ? 'conditions' : 'terms'}.html">${t('terms_page')}</a></nav></div>`;
}
function payRender(focus) {
  const l = $('#lock');
  if (!l || l.hidden) return;
  const had = l.contains(document.activeElement) ? (document.activeElement.dataset && document.activeElement.dataset.act) : null;
  l.innerHTML = payHTML();
  const back = had && l.querySelector(`[data-act="${had}"]`);
  if (back && !back.disabled) back.focus({ preventScroll: true });
  else if (focus || !had) l.querySelector('h1').focus({ preventScroll: true });
}
async function payLoad() {
  const st = payStore();
  if (PAY.loading) return;
  if (!st) { PAY.err = 'none'; return payRender(); }
  PAY.loading = true; PAY.err = ''; payRender();
  try {
    const list = await st.products();
    PAY.offer = list.find((o) => o.trial) || list.find((o) => o.base) || list[0] || null;
    if (!PAY.offer) PAY.err = 'none';
  } catch (e) { PAY.offer = null; PAY.err = 'net'; }
  PAY.loading = false; payRender();
}
const payErr = (e) => String((e && (e.message || e.code)) || e || '').slice(0, 80);

Object.assign(window.PACT, {
  payLoad: () => { payLoad(); payCheck(); },
  async payBuy() {
    const st = payStore();
    if (!st || PAY.busy || !PAY.offer) return;
    PAY.busy = true; payRender();
    try { await st.buy(PAY.offer); } catch (e) {
      PAY.busy = false; payRender();
      if (!/cancel/i.test(payErr(e))) toast(t('pay_fail', { e: payErr(e) }), true);
      return;
    }
    await payCheck(); PAY.busy = false;
    if (PAY.state === 'active') toast(t('pay_ok'), true); else { payRender(); toast(t('pay_pending'), true); }
  },
  /* Obligatoire chez Apple : retrouver un abonnement déjà payé (nouveau téléphone, appli réinstallée) */
  async payRestore() {
    const st = payStore();
    if (!st || PAY.busy) return;
    PAY.busy = true; payRender();
    try { await st.restore(); } catch (e) { /* la lecture ci-dessous dira ce qu'il en est */ }
    await payCheck(); PAY.busy = false;
    if (PAY.state === 'active') toast(t('pay_restored'), true); else { payRender(); toast(t('pay_restore_none'), true); }
  },
  async payManage() {
    const st = payStore();
    if (!st) return;
    try { await st.manage(); } catch (e) { toast(t('pay_fail', { e: payErr(e) }), true); }
  }
});

/* ---------- Espace parents › Abonnement : l'état et « Gérer l'abonnement » (arrêter, changer de moyen de paiement) ---------- */
PVIEW.sub = () => {
  const s = PAY.state === 'active' && PAY.trial ? 'trial' : PAY.state === 'active' ? 'active' : 'none';
  return `<div class="card"><h3>${t('ps_sub')}</h3><p class="pay-st"><b>${t('pay_st_' + s)}</b></p>
    ${payDemo() ? `<p class="pay-demo">${t('pay_demo')}</p>` : ''}
    <button class="btn" data-act="payManage">${UI('star')}<span>${t('pay_manage')}</span></button>
    <p class="muted">${t('pay_manage_d')}</p></div>`;
};
