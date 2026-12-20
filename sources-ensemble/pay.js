/* ---------- Abonnement (appli installée depuis Google Play ou l'App Store) ----------
   Essai gratuit géré par le store (moyen de paiement demandé par le store), puis abonnement mensuel.
   - Le site (GitHub Pages) n'est jamais bloqué. Démo avec un faux store : ?abonnement=demo (sortie : ?abonnement=off).
   - Appli de test fabriquée par GitHub (APK, simulateur iPhone) : faux store aussi (ABONNEMENT=demo dans copier.mjs met
     window.JPAT_PAY_DEMO). Seule l'appli construite sans ce réglage (version des stores) utilise le vrai store.
   - L'appli se bloque seulement si le store répond clairement « pas d'abonnement »,
     ou, sans réponse du store, si sa dernière réponse était « non ». Sans aucune réponse : rien n'est bloqué.
   - Rien n'est jamais effacé. L'écran d'abonnement garde « Exporter une sauvegarde ».
   - Achat, restauration et gestion derrière une vérification d'adulte (code parent, sinon nombre écrit en lettres).
   - Aucun serveur : l'état de l'abonnement est lu sur l'appareil auprès du store, rien n'est envoyé à l'éditeur. */
const PAY = { PRODUCT: 'abonnement_mensuel', state: 'unknown', view: 'child', fresh: false, offer: null, err: '', loading: false, busy: false, at: 0, p: null, listening: false, trial: false, gateN: 0, msg: '' };
const PAY_KEY = 'jpat-sub', PAY_FAKE = 'jpat-fakestore', PAY_DEMO = 'jpat-paydemo';
try {
  if (/[?&]abonnement=demo\b/.test(location.search)) sessionStorage.setItem(PAY_DEMO, '1');
  if (/[?&]abonnement=off\b/.test(location.search)) sessionStorage.removeItem(PAY_DEMO);
} catch (e) { /* stockage bloqué */ }
const payDemo = () => { if (window.JPAT_PAY_DEMO === true) return true; try { return sessionStorage.getItem(PAY_DEMO) === '1'; } catch (e) { return false; } };
const payNeeded = () => isNative() || payDemo();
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
          if (good) until = Math.max(until, Math.max(exp, now) + 864e5);
        } else {
          good = ['PURCHASED', '1', 1].includes(x.purchaseState) || x.isActive === true;
          if (good) until = Math.max(until, now + 3 * 864e5);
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
    async owned() { net(); const f = get(); return { ok: !!f.sub, until: Date.now(), trial: !!(f.sub && f.trial) }; },
    async restore() { net(); },
    async manage() {
      if (!(await ask(t('pay_demo_stop'), t('pay_demo_stop_ok')))) return;
      const f = get(); f.sub = false; f.trial = false; put(f); payCheck();
    },
    listen() {}
  };
}

/* ---------- État de l'abonnement ---------- */
function payCheck() {
  if (PAY.p) return PAY.p;
  const st = payStore();
  if (!st) return Promise.resolve();
  PAY.at = Date.now();
  PAY.p = (async () => {
    const c = payCache(), now = Date.now();
    let r = null;
    try { r = await st.owned(); } catch (e) { r = null; }
    if (r && r.ok) { PAY.trial = !!r.trial; payCache({ ok: true, until: r.until, at: now, trial: PAY.trial }); PAY.state = 'active'; }
    else if (r) {
      /* « non » du store alors que le dernier « oui » vaut encore (store pas à jour) : on garde l'accès jusque-là */
      if (c && c.ok && c.until > now) PAY.state = 'active';
      else { payCache({ ok: false, until: 0, at: now }); PAY.state = 'none'; }
    } else {
      PAY.state = c ? (c.ok ? 'active' : 'none') : 'unknown';
      PAY.trial = !!(c && c.ok && c.trial);
    }
    payApply();
  })().finally(() => { PAY.p = null; });
  return PAY.p;
}
function payApply() {
  if (!S) return;
  if (payNeeded() && PAY.state === 'none') payLock(); else payUnlock();
  if (U.layer === 'parent' && U.psec === 'sub') renderParent();
}
/* Démarrage de l'appli (start) */
function payBoot() {
  if (!payNeeded()) return;
  const c = payCache();
  if (c) { PAY.state = c.ok ? 'active' : 'none'; PAY.trial = !!(c.ok && c.trial); if (!c.ok) payApply(); }
  const st = payStore();
  if (st && !PAY.listening) { PAY.listening = true; st.listen(() => payCheck()); }
  payCheck();
}
/* Juste après le premier lancement : l'adulte vient de tout régler, l'offre s'affiche directement */
function payFresh() {
  if (!payNeeded()) return;
  PAY.fresh = true;
  payBoot();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && S && payNeeded() && Date.now() - PAY.at > 30000) payCheck();
});

/* ---------- Écran bloqué ---------- */
const payOn = () => { const l = $('#lock'); return !!(l && !l.hidden); };
function payLock() {
  const l = $('#lock');
  if (!l) return;
  if (payOn()) return payRender();
  if (U.layer) closeLayer(true);
  if (typeof micOff === 'function') micOff();
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* rien */ }
  PAY.view = PAY.fresh ? 'adult' : 'child'; PAY.msg = '';
  $('#app').hidden = true;
  l.hidden = false;
  document.body.classList.add('locked');
  payRender(true);
  if (PAY.view === 'adult') payLoad();
}
function payUnlock() {
  if (!payOn()) return;
  const l = $('#lock');
  l.hidden = true; l.innerHTML = '';
  document.body.classList.remove('locked');
  $('#app').hidden = false;
  PAY.fresh = false; PAY.view = 'child';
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
    <button class="btn primary pay-buy" data-act="payBuy"${PAY.busy ? ' disabled' : ''}>${UI('check')}<span>${t(o.trial ? 'pay_start' : 'pay_sub')}</span></button>
    <p class="pay-small">${t('pay_auto', { s: t('pay_s_' + payWhere()) })}</p>`;
}
function payHTML() {
  const v = PAY.view, fr = UIL() === 'fr';
  if (v === 'child') {
    return `<div class="lock-in" role="dialog" aria-modal="true" aria-labelledby="lockT"><span class="lock-ic">${UI('lock')}</span>
      <h1 id="lockT" tabindex="-1">${t('pay_lock_t')}</h1><p>${t('pay_lock_p')}</p>
      <button class="btn primary" data-act="payAdult">${UI('star')}<span>${t('pay_lock_go')}</span></button>
      <p class="muted">${t('pay_lock_who')}</p></div>`;
  }
  if (v === 'pin' || v === 'words') {
    const err = PAY.msg ? `<p class="pay-err" role="alert">${esc(PAY.msg)}</p>` : '';
    const form = v === 'pin'
      ? `<form class="form pin-form" data-form="payPin"><label class="field"><span>${t('pin_enter')}</span><input name="x" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
        <button class="btn primary" type="submit">${t('ok')}</button></form><button class="btn ghost" data-act="payWords">${t('pin_forgot')}</button>`
      : `<p class="muted">${t('pin_gate', { n: `<b>${numWords(PAY.gateN, fr)}</b>` })}</p>
        <form class="form pin-form" data-form="payGate"><label class="field"><span>${t('pin_gate_l')}</span><input name="x" inputmode="numeric" pattern="[0-9]*" maxlength="2" required autocomplete="off"></label>
        <button class="btn primary" type="submit">${t('ok')}</button></form>`;
    return `<div class="lock-in" role="dialog" aria-modal="true" aria-labelledby="lockT"><span class="lock-ic">${UI('lock')}</span>
      <h1 id="lockT" tabindex="-1">${t('pay_gate_t')}</h1>${err}${form}
      <button class="btn ghost" data-act="payBack">${UI('left')}<span>${t('back')}</span></button></div>`;
  }
  return `<div class="lock-in pay" role="dialog" aria-modal="true" aria-labelledby="lockT">
    <h1 id="lockT" tabindex="-1">${t('pay_t')}</h1><p>${t('pay_all')}</p>
    ${payDemo() ? `<p class="pay-demo">${t('pay_demo')}</p>` : ''}
    <div class="card pay-offer">${payOfferHTML()}</div>
    <div class="pay-more"><button class="btn" data-act="payRestore"${PAY.busy ? ' disabled' : ''}>${UI('repeat')}<span>${t('pay_restore')}</span></button>
    <button class="btn" data-act="payManage">${UI('star')}<span>${t('pay_manage')}</span></button></div>
    <p class="muted">${t('pay_keep')}</p>
    <button class="btn ghost" data-act="bexport">${UI('save')}<span>${t('export')}</span></button>
    <div class="legal-links"><a class="btn ghost" href="${fr ? 'confidentialite' : 'privacy'}.html">${UI('shield')}<span>${t('privacy_page')}</span></a><a class="btn ghost" href="${fr ? 'conditions' : 'terms'}.html">${UI('info')}<span>${t('terms_page')}</span></a></div>
    ${PAY.fresh ? '' : `<button class="btn ghost" data-act="payBack">${UI('left')}<span>${t('back')}</span></button>`}</div>`;
}
function payRender(focus) {
  const l = $('#lock');
  if (!l || l.hidden) return;
  const had = l.contains(document.activeElement) ? (document.activeElement.dataset && document.activeElement.dataset.act) : null;
  l.innerHTML = payHTML();
  const back = had && l.querySelector(`[data-act="${had}"]`);
  if (focus || !had) { const i = l.querySelector('input'); (i || l.querySelector('h1')).focus({ preventScroll: true }); }
  else if (back) back.focus({ preventScroll: true });
}
async function payLoad() {
  const st = payStore();
  if (!st || PAY.loading) return;
  PAY.loading = true; PAY.err = ''; payRender();
  try {
    const list = await st.products();
    PAY.offer = list.find((o) => o.trial) || list.find((o) => o.base) || list[0] || null;
    if (!PAY.offer) PAY.err = 'none';
  } catch (e) { PAY.offer = null; PAY.err = 'net'; }
  PAY.loading = false; payRender();
}
const payErr = (e) => String((e && (e.message || e.code)) || e || '').slice(0, 80);
function payToView(v) { PAY.view = v; PAY.msg = ''; if (v === 'words') PAY.gateN = 21 + Math.floor(Math.random() * 79); payRender(true); if (v === 'adult') payLoad(); }

Object.assign(window.PACT, {
  /* Vérification d'adulte avant l'offre (code parent, sinon nombre en lettres) ; code tapé il y a moins de 10 min : direct */
  payAdult: () => payToView(Date.now() < (U.unlockUntil || 0) ? 'adult' : S.pin && !S.pinOff ? 'pin' : 'words'),
  payWords: () => payToView('words'),
  /* Retour : vers l'appli si elle n'est pas bloquée (offre ouverte depuis l'espace parents), sinon vers l'écran de pause */
  payBack: () => (PAY.state === 'none' ? payToView('child') : payUnlock()),
  payLoad: () => payLoad(),
  /* Depuis l'espace parents (déjà vérifié) */
  payOffer: () => { if (U.layer) closeLayer(true); const l = $('#lock'); $('#app').hidden = true; l.hidden = false; document.body.classList.add('locked'); payToView('adult'); },
  payRecheck: () => payCheck().then(() => toast(t(PAY.state === 'active' ? 'pay_st_active' : PAY.state === 'none' ? 'pay_st_none' : 'pay_st_unknown'))),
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
    if (PAY.state === 'active') { payUnlock(); toast(t('pay_ok'), true); } else { payRender(); toast(t('pay_pending'), true); }
  },
  async payRestore() {
    const st = payStore();
    if (!st || PAY.busy) return;
    PAY.busy = true; if (payOn()) payRender();
    try { await st.restore(); } catch (e) { /* la lecture ci-dessous dira ce qu'il en est */ }
    await payCheck(); PAY.busy = false;
    if (PAY.state === 'active') { payUnlock(); toast(t('pay_restored'), true); } else { if (payOn()) payRender(); toast(t('pay_restore_none'), true); }
  },
  async payManage() {
    const st = payStore();
    if (!st) return;
    try { await st.manage(); } catch (e) { toast(t('pay_fail', { e: payErr(e) }), true); }
  }
});
Object.assign(window.PFORM, {
  payPin(f) {
    if (Date.now() < pinLockUntil) { PAY.msg = t('pin_wait'); return payRender(true); }
    if (hashPin(String(new FormData(f).get('x'))) === S.pin) { pinFails = 0; U.unlockUntil = Date.now() + 10 * 60000; return payToView('adult'); }
    if (++pinFails >= 5) { pinFails = 0; pinLockUntil = Date.now() + 30000; }
    buzz([60, 40, 60]); PAY.msg = t('pay_pin_bad'); payRender(true);
  },
  payGate(f) {
    if (Date.now() < pinLockUntil) { PAY.msg = t('pin_wait'); return payRender(true); }
    if (+new FormData(f).get('x') === PAY.gateN) { gateFails = 0; U.unlockUntil = Date.now() + 10 * 60000; return payToView('adult'); }
    if (++gateFails >= 3) { gateFails = 0; pinLockUntil = Date.now() + 30000; }
    buzz([60, 40, 60]); PAY.msg = t('pin_gate_bad'); payRender(true);
  }
});

/* ---------- Espace parents › Abonnement (seulement dans l'appli des stores, ou en démo) ---------- */
PVIEW.sub = () => {
  const s = PAY.state === 'active' && PAY.trial ? 'trial' : PAY.state;
  return `<div class="card"><h3>${t('ps_sub')}</h3><p class="pay-st"><b>${t('pay_st_' + s)}</b></p>
    ${payDemo() ? `<p class="pay-demo">${t('pay_demo')}</p>` : ''}
    <div class="pay-more">${PAY.state !== 'active' ? `<button class="btn primary" data-act="payOffer">${UI('star')}<span>${t('pay_see')}</span></button>` : ''}
    <button class="btn" data-act="payManage">${UI('star')}<span>${t('pay_manage')}</span></button>
    <button class="btn" data-act="payRestore">${UI('repeat')}<span>${t('pay_restore')}</span></button>
    <button class="btn ghost" data-act="payRecheck">${UI('check')}<span>${t('pay_recheck')}</span></button></div>
    <p class="muted">${t('pay_keep')}</p></div>`;
};
