/* ---------- Espace parents, code, premier lancement ---------- */

function hashPin(pin) {
  let h = 2166136261;
  for (const ch of 'ensemble:' + pin) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

/* ---------- Fenêtre de confirmation (remplace confirm, bloqué dans certaines vues) ---------- */
function ask(msg, okLabel) {
  return new Promise((res) => {
    const d = document.createElement('div');
    d.className = 'dlg';
    d.innerHTML = `<div class="dlg-box" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><div class="row"><button class="btn ghost" data-r="0">${t('cancel')}</button><button class="btn primary" data-r="1">${esc(okLabel || t('ok'))}</button></div></div>`;
    document.body.appendChild(d);
    const done = (v) => { d.remove(); document.removeEventListener('keydown', key, true); res(v); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    document.addEventListener('keydown', key, true);
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-r]'); if (b) done(b.dataset.r === '1'); else if (e.target === d) done(false); });
    d.querySelector('[data-r="1"]').focus();
  });
}

/* ---------- Code parent (jamais affiché) ---------- */
let pinBuf = '', pinFails = 0, pinLockUntil = 0;
function pinPad(title, sub) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return `<div class="pin"><span class="pin-ic">${UI('lock')}</span><h2>${title}</h2><p class="muted">${sub || ''}</p>
    <div class="pin-dots" aria-live="polite" aria-label="${t(pinBuf.length < 2 ? 'pin_digits_1' : 'pin_digits', { n: pinBuf.length })}">${[0, 1, 2, 3].map((i) => `<i class="${i < pinBuf.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="pin-keys">${keys.map((k) => (k === '' ? '<span></span>' : `<button class="pin-k" data-act="pinKey" data-k="${k}" aria-label="${k === 'del' ? t('erase_last') : k}">${k === 'del' ? UI('back') : k}</button>`)).join('')}</div>
    <button class="btn ghost sm pin-forgot" data-act="pinForgot">${t('pin_forgot')}</button>
    <button class="btn ghost" data-act="closeLayer">${t('cancel')}</button></div>`;
}
/* Code oublié : vérification qu'un adulte est là (nombre écrit en toutes lettres), puis nouveau code. Rien d'autre n'est effacé. */
let gateN = 0, gateFails = 0;
function numWords(n, fr) {
  const t = Math.floor(n / 10), u = n % 10;
  if (!fr) { const T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], U1 = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']; return u ? T[t] + '-' + U1[u] : T[t]; }
  const T = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
  const U1 = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  if (t === 7 || t === 9) return t === 7 && u === 1 ? 'soixante et onze' : T[t] + '-' + U1[10 + u];
  if (!u) return t === 8 ? 'quatre-vingts' : T[t];
  return u === 1 && t !== 8 ? T[t] + ' et un' : T[t] + '-' + U1[u];
}
function pinGate(msg) {
  gateN = 21 + Math.floor(Math.random() * 79);
  $('.l-pin').innerHTML = `<div class="pin"><span class="pin-ic">${UI('lock')}</span><h2>${t('pin_forgot')}</h2><p class="muted">${msg ? esc(msg) + ' ' : ''}${t('pin_gate', { n: `<b>${numWords(gateN, UIL() === 'fr')}</b>` })}</p>
    <form class="form pin-form" data-form="pinGate"><label class="field"><span>${t('pin_gate_l')}</span><input name="x" inputmode="numeric" pattern="[0-9]*" maxlength="2" required autocomplete="off"></label>
    <button class="btn primary" type="submit">${t('ok')}</button></form><button class="btn ghost" data-act="closeLayer">${t('cancel')}</button></div>`;
  const i = $('.l-pin input'); if (i) i.focus();
}
function askPin() {
  if (U.layer) return;
  /* Code désactivé par l'adulte (Sécurité) : l'appui long suffit */
  if (S.pinOff || !S.pin) { const then = U.pinThen; U.pinThen = null; return then ? then() : openParent(); }
  pinBuf = '';
  openLayer('pin', pinPad(t('parents'), t('pin_enter')));
}
function pinRefresh() { $('.l-pin').innerHTML = pinPad(t('parents'), Date.now() < pinLockUntil ? t('pin_wait') : t('pin_enter')); }

/* ---------- Espace parents ---------- */
const PSEC = [['kids', 'user'], ['learn', 'learn'], ['words', 'grid'], ['day', 'day'], ['voice', 'speak'], ['report', 'chart'], ['security', 'shield'], ['lang', 'globe'], ['account', 'cloud'], ['sub', 'star'], ['backup', 'save'], ['about', 'info']];
function openParent() {
  U.psec = null;
  openLayer('parent', parentHTML());
}
const PSEC_GROUPS = [['kids', 'learn', 'words', 'day'], ['voice', 'lang'], ['account', 'sub', 'backup', 'security'], ['report', 'about']];
const wide = () => matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
function parentHTML() {
  const sec = U.psec || (wide() ? 'kids' : null), ic = Object.fromEntries(PSEC);
  const nav = `<nav class="p-list">${PSEC_GROUPS.map((gr) => `<div class="p-group">${gr.filter((k) => (k !== 'sub' || (typeof payNeeded === 'function' && payNeeded())) && (k !== 'account' || cloudCfg())).map((k) => `<button class="p-row${sec === k ? ' on' : ''}" data-act="psec" data-k="${k}"><span class="p-ic">${UI(ic[k])}</span><span class="grow">${t('ps_' + k)}${k === 'backup' && bkDue() ? `<small class="p-due">${t('bk_due')}</small>` : ''}</span>${UI('next')}</button>`).join('')}</div>`).join('')}</nav>`;
  const head = sec && !wide()
    ? `<header class="p-head"><button class="btn ghost sm" data-act="psec" data-k="">${UI('left')}<span>${t('parents')}</span></button><button class="btn primary sm" data-act="closeLayer">${UI('home')}<span>${t('back_child')}</span></button></header><h2 class="p-title">${t('ps_' + sec)}</h2>`
    : `<header class="p-head"><h2 class="p-big">${t('parents')}</h2><button class="btn primary sm" data-act="closeLayer">${UI('home')}<span>${t('back_child')}</span></button></header>`;
  return `<div class="parent${sec ? ' in-sec' : ''}">${head}${!sec || wide() ? nav : ''}${sec ? `<section class="p-body">${(PVIEW[sec] || PVIEW.kids)()}</section>` : ''}</div>`;
}
function renderParent() {
  if (U.layer !== 'parent') return;
  const b = $('.p-body'), y = b ? b.scrollTop : 0;
  $('.l-parent').innerHTML = parentHTML();
  const b2 = $('.p-body'); if (b2) b2.scrollTop = y;
}
const seg = (name, val, opts) => `<div class="seg">${opts.map(([v, l]) => `<label class="${String(val) === String(v) ? 'on' : ''}"><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const sw = (name, on, l) => `<label class="switch"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><span class="sw"></span><span>${l}</span></label>`;

/* Bilan des 7 derniers jours : mêmes chiffres à l'écran et dans le texte partagé */
function reportData() {
  const pid = P().id, since = Date.now() - 7 * 864e5, L = S.log.filter((l) => l.p === pid && l.t >= since);
  const says = L.filter((l) => ['say', 'core', 'need', 'write'].includes(l.k)), feels = L.filter((l) => l.k === 'feel'), pains = L.filter((l) => l.k === 'pain');
  const top = {}; says.forEach((l) => { top[l.x] = (top[l.x] || 0) + 1; });
  const topL = Object.keys(top).sort((a, b) => top[b] - top[a]).slice(0, 8);
  const em = {}; feels.forEach((l) => { em[l.e] = (em[l.e] || 0) + 1; });
  const df = (ts) => new Date(ts).toLocaleString(UIL() === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const zl = (l) => {
    if (l.sym) { const s = SYMPTOMS.find((x) => x.id === l.sym); return s ? tx(s.w) : '—'; }
    if (!l.z || !BODY[l.z]) return '—';
    const side = l.lr ? ' ' + t(l.lr === 'd' ? 'side_r' : 'side_l') : '';
    return (UIL() === 'fr' ? BODY[l.z].fr.w : BODY[l.z].en.w) + side;
  };
  const lvl = (l) => Math.min(3, Math.max(1, Math.round(+l.l) || 2));
  const lv = (l) => (l.sym ? '' : l.ten ? (+l.l || 0) + ' / 10' : '●'.repeat(lvl(l)) + '○'.repeat(3 - lvl(l)));
  const more = (L2, id, f) => { const k = id && L2.find((x) => x.id === id); return k ? ' · ' + f(k) : ''; };
  const pk = (l) => more(PAIN_KIND, l.pk, (k) => k[UIL()]), ps = (l) => more(PAIN_SINCE, l.ps, (k) => tx(k.w));
  return { says, feels, pains, top, topL, em, df, zl, lv, pk, ps };
}
function reportText() {
  const { says, feels, pains, top, topL, em, df, zl, lv, pk, ps } = reportData(), none = t('nothing_yet');
  const emo = Object.keys(em).sort((a, b) => em[b] - em[a]).map((id) => { const it = emoItem(id); return '- ' + (it ? it.label : '—') + ' : ' + em[id]; });
  return [t('ps_report') + ' · ' + P().name, dateLong(Date.now() - 7 * 864e5) + ' → ' + dateLong(Date.now()), '',
    says.length + ' ' + t('st_said') + ', ' + feels.length + ' ' + t('st_feel') + ', ' + pains.length + ' ' + t('st_pain'), '',
    t('top_said'), ...(topL.length ? topL.map((x) => '- ' + x + ' (' + top[x] + ')') : [none]), '',
    t('emotions'), ...(emo.length ? emo : [none]), '',
    t('pains'), ...(pains.length ? pains.slice().reverse().map((l) => '- ' + df(l.t) + ' : ' + zl(l) + ' ' + lv(l) + pk(l) + ps(l)) : [none]), '',
    t('report_note')].join('\n');
}
const PVIEW = {
  learn() { return lProgressHTML() + lSettingsHTML(); },
  account() { return typeof cloudHTML === 'function' ? cloudHTML() : ''; },
  kids() {
    const e = U.editProfile;
    if (e) {
      const p = e === 'new' ? newProfile({ name: '' }) : S.profiles.find((x) => x.id === e);
      return `<form class="card form" data-form="profile">
        <h3>${e === 'new' ? t('add_person') : t('edit_person', { n: esc(p.name) })}</h3>
        <label class="field"><span>${t('first_name')}</span><input name="name" value="${esc(p.name)}" required maxlength="24" autocomplete="off"></label>
        <div class="field"><span>${t('grammar_g')}</span>${seg('g', p.g, [['f', t('girl')], ['m', t('boy')]])}</div>
        <div class="field"><span>${t('who')}</span>${seg('who', p.who, [['child', t('child')], ['adult', t('adult')]])}</div>
        ${p.lang === 'fr' ? `<div class="field"><span>${t('address')}</span>${seg('vous', p.vous ? 1 : 0, [[0, '« tu »'], [1, '« vous »']])}<small class="muted">${t('address_help')}</small></div>` : ''}
        <div class="field"><span>${t('level')}</span>${lvlPick(p.lvl)}<small id="lvlHelp">${lvlHelp(p.lvl)}</small><small class="muted">${t('level_help')}</small></div>
        <div class="field"><span>${t('help_title')}</span>${seg('help', p.help, HELPS.map((h) => [h, t('help_' + h)]))}<small id="helpDesc">${t('help_desc_' + p.help)}</small><small class="muted">${t('help_more')}</small><div id="freeRow" class="free-row"${p.help === 'full' ? ' hidden' : ''}>${sw('free', p.free, t('help_free'))}<small class="muted">${t('help_free_d')}</small></div></div>
        <div class="field"><span>${t('grid')}</span>${seg('grid', p.grid, [[4, '4'], [9, '9'], [16, '16'], [25, '25']])}</div>
        <div class="field"><span>${t('tabs_shown')}</span><div class="checks">${TABS.map((x) => `<label class="chk"><input type="checkbox" name="tabs" value="${x}" ${p.tabs.includes(x) ? 'checked' : ''}>${UI(TAB_IC[x])}<span>${t('tab_' + x)}</span></label>`).join('')}</div><small>${t('tabs_help')}</small></div>
        ${sw('auto', p.auto, t('auto'))}${sw('speakWords', p.speakWords, t('speak_words'))}${sw('autoHome', p.autoHome, t('auto_home'))}${sw('search', p.search, t('search_on'))}${sw('listen', p.listen, t(canListen() ? 'listen_on_set' : 'listen_on_set_w'))}${sw('quick', p.quick, t('quick_set', { w: p.core.map(coreItem).filter(Boolean).slice(0, 4).map((c) => esc(c.label)).join(', ') }))}
        ${e !== 'new' ? `<div class="card sub ap-link"><b>${t('disp_talk')}</b><small class="muted">${t('ap_link_help')}</small><button type="button" class="btn" data-act="goAppearance" data-id="${p.id}">${UI('eye')}<span>${t('ap_open')}</span></button></div>` : ''}
        <div class="field"><span>${t('pain_scale')}</span>${seg('painScale', p.painScale, [[3, t('scale3')], [10, t('scale10')]])}</div>
        <fieldset class="card sub"><legend>${t('access')}</legend><small class="muted">${t('access_help')}</small>
          <div class="field"><span>${t('hold_ms')}</span>${seg('holdMs', p.holdMs, [[0, t('off')], [300, '0,3 s'], [600, '0,6 s'], [1000, '1 s']])}</div>
          <div class="field"><span>${t('repeat_ms')}</span>${seg('repeatMs', p.repeatMs, [[0, t('off')], [500, '0,5 s'], [1000, '1 s'], [2000, '2 s']])}</div></fieldset>
        <div class="field"><span>${t('avatar')}</span><div class="row">${avatarHTML(p, 'big')}<label class="btn">${UI('cam')}<span>${t('photo_add')}</span><input type="file" accept="image/*" name="avatar" hidden></label></div><small>${t('avatar_help')}</small></div>
        <div class="row"><button type="button" class="btn ghost" data-act="pcancel">${t('cancel')}</button><button class="btn primary" type="submit">${t('save')}</button></div>
        ${e !== 'new' && S.profiles.length > 1 ? `<button type="button" class="btn danger" data-act="pdel" data-id="${p.id}">${UI('trash')}<span>${t('delete_person')}</span></button>` : ''}
      </form>`;
    }
    return `<div class="list">${S.profiles.map((p) => `<div class="card prof">${avatarHTML(p, 'big')}<div class="grow"><b>${esc(p.name)}</b><small>${t(p.who)} · ${t('l_step', { n: p.lvl, s: t('lvl' + p.lvl) })} · ${p.grid} ${t('cells')}${p.id === S.cur ? ' · <em>' + t('in_use') + '</em>' : ''}</small></div>${p.id !== S.cur ? `<button class="btn" data-act="puse" data-id="${p.id}">${t('use')}</button>` : ''}<button class="btn ghost" data-act="pedit" data-id="${p.id}">${t('edit')}</button></div>`).join('')}</div>
      <button class="btn" data-act="pedit" data-id="new">${UI('plus')}<span>${t('add_person')}</span></button>`;
  },
  words() {
    const p = P(), cats = wordFolders().map((f) => [f.id, f.name]).concat([['core', t('core_words')]]);
    if (!cats.find((c) => c[0] === U.pcat)) U.pcat = cats[0][0];
    if (U.editWord) return wordForm();
    let ids = U.pcat === 'core' ? p.core.map((c) => 'core:' + c) : catIds(U.pcat, true);
    const rows = ids.map((id) => {
      const core = id.startsWith('core:'), c = core && CORE.find((x) => 'core:' + x.id === id), w = !core && word(id);
      if (!c && !w) return '';
      const m = media(id), hid = p.hidden[id];
      return `<div class="wrow${hid ? ' hid' : ''}"><span class="pic sm">${core ? PICTO(c.id) : pic(w)}</span><b class="grow">${esc(core ? c[UIL()].w : label(w))}</b>
        ${core ? '' : `<button class="ib" data-act="whide" data-id="${id}" aria-label="${t(hid ? 'show_word' : 'hide_word')}" title="${t(hid ? 'show_word' : 'hide_word')}">${UI(hid ? 'eyeoff' : 'eye')}</button>`}
        ${core ? '' : `<label class="ib${m.photo ? ' has' : ''}" title="${t('photo')}">${UI('cam')}<input type="file" accept="image/*" data-photo="${id}" hidden></label>`}
        ${m.photo ? `<button class="ib" data-act="wphotoDel" data-id="${id}" title="${t('photo_del')}" aria-label="${t('photo_del')}">${UI('clear')}</button>` : ''}
        <button class="ib${U.recFor === id ? ' rec' : ''}${m.voice ? ' has' : ''}" data-act="wrec" data-id="${id}" title="${t('record')}" aria-label="${t('record')}">${UI(U.recFor === id ? 'stopsq' : 'mic')}</button>
        ${m.voice ? `<button class="ib" data-act="wplay" data-id="${id}" aria-label="${t('play')}">${UI('play')}</button><button class="ib" data-act="wvoiceDel" data-id="${id}" aria-label="${t('voice_del')}">${UI('trash')}</button>` : ''}
        ${w && w.custom ? `<button class="ib" data-act="wdel" data-id="${id}" aria-label="${t('delete')}">${UI('trash')}</button>` : ''}</div>`;
    }).join('');
    const fo = U.pcat !== 'core' && folder(U.pcat);
    return `<p class="muted">${t('words_help')}</p>
      <div class="chips-row">${cats.map(([k, l]) => `<button class="chip${U.pcat === k ? ' on' : ''}" data-act="pcat" data-k="${k}">${esc(l)}</button>`).join('')}</div>
      ${fo ? `<div class="card sub fold-card"><span class="pic sm">${picFor('cat:' + fo.id, fo.ic)}</span><div class="grow"><b>${esc(fo.name)}</b><small class="muted">${t('folder_edit_help')}</small></div><button class="btn" data-act="folderEdit" data-id="${fo.id}">${UI('pen')}<span>${t('folder_edit')}</span></button></div>` : ''}
      <div class="wlist">${rows || `<p class="muted">${t('no_words')}</p>`}</div>
      ${U.pcat !== 'core' ? `<button class="btn" data-act="wnew">${UI('plus')}<span>${t('add_word')}</span></button>` : ''}`;
  },
  day() {
    return `<div class="card"><h3>${t('ps_day')}</h3><p class="muted">${t('day_parent_help')}</p><button class="btn primary" data-act="goEdit" data-tab="day">${UI('pen')}<span>${t('edit_on_screen')}</span></button></div>
      <div class="card"><h3>${t('tab_feel')}</h3><p class="muted">${t('feel_parent_help')}</p><button class="btn" data-act="goEdit" data-tab="feel">${UI('pen')}<span>${t('edit_on_screen')}</span></button></div>`;
  },
  voice() {
    const p = P(), vs = voicesFor(p.lang), names = voiceNames(vs);
    return `<div class="card form">
      <label class="field"><span>${t('voice')}</span><select data-pset="voice"><option value="">${t('voice_auto')}</option>${vs.map((v, i) => `<option value="${esc(voiceKey(v))}" ${p.voice === voiceKey(v) ? 'selected' : ''}>${esc(names[i])}</option>`).join('')}</select>${vs.length ? '' : `<small>${t(isNative() ? 'no_voice_app' : 'no_voice')}</small>`}</label>
      <label class="field"><span>${t('rate')} <output>${p.rate.toFixed(1)}</output></span><input type="range" min="0.6" max="1.4" step="0.1" value="${p.rate}" data-pset="rate"></label>
      <label class="field"><span>${t('pitch')} <output>${p.pitch.toFixed(1)}</output></span><input type="range" min="0.6" max="1.6" step="0.1" value="${p.pitch}" data-pset="pitch"></label>
      <button class="btn primary" data-act="vtest">${UI('speak')}<span>${t('try_voice')}</span></button></div>
      <div class="card form"><h3>${t('pron')}</h3><p class="muted">${t('pron_help')}</p>
        ${Object.keys(p.pron || {}).length ? Object.keys(p.pron).map((k) => `<div class="pron-row"><b>${esc(k)}</b><span aria-hidden="true">→</span><input data-pron="${esc(k)}" value="${esc(p.pron[k])}" maxlength="60" aria-label="${t('pron_say')} : ${esc(k)}"><button class="ib" data-act="pronTest" data-x="${esc(k)}" aria-label="${t('play')}">${UI('play')}</button><button class="ib" data-act="pronDel" data-k="${esc(k)}" aria-label="${t('delete')}">${UI('trash')}</button></div>`).join('') : `<p class="muted">${t('pron_none')}</p>`}
        <form class="pron-add" data-form="pron"><label class="field"><span>${t('pron_w')}</span><input name="w" required maxlength="40" autocomplete="off" placeholder="McDo"></label><label class="field"><span>${t('pron_say')}</span><input name="say" required maxlength="60" autocomplete="off" placeholder="${t('pron_ph')}"></label><button class="btn" type="submit">${UI('plus')}<span>${t('pron_add')}</span></button></form></div>
      <div class="card"><h3>${t('loved_voice')}</h3><p class="muted">${t('loved_voice_help')}</p><button class="btn" data-act="psec" data-k="words">${UI('mic')}<span>${t('go_words')}</span></button></div>`;
  },
  report() {
    const { says, feels, pains, top, topL, em, df, zl, lv, pk, ps } = reportData();
    return `<div class="report">
      <p class="muted">${t('report_help', { n: esc(P().name) })}</p>
      <div class="stats"><div><b>${says.length}</b><span>${t('st_said')}</span></div><div><b>${feels.length}</b><span>${t('st_feel')}</span></div><div><b>${pains.length}</b><span>${t('st_pain')}</span></div></div>
      <div class="card"><h3>${t('top_said')}</h3>${topL.length ? `<ol class="rlist">${topL.map((x) => `<li><span>${esc(x)}</span><b>${top[x]}</b></li>`).join('')}</ol>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="card"><h3>${t('emotions')}</h3>${Object.keys(em).length ? `<ul class="rlist emo-l">${Object.keys(em).sort((a, b) => em[b] - em[a]).map((id) => { const it = emoItem(id); return `<li><span class="pic xs">${it ? it.html : PICTO('content')}</span><span>${esc(it ? it.label : '—')}</span><b>${em[id]}</b></li>`; }).join('')}</ul>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="card"><h3>${t('pains')}</h3>${pains.length ? `<table class="rtable"><thead><tr><th>${t('when')}</th><th>${t('where')}</th><th>${t('how_much')}</th></tr></thead><tbody>${pains.slice().reverse().map((l) => `<tr><td>${esc(df(l.t))}</td><td>${esc(zl(l))}</td><td>${lv(l)}${esc(pk(l) + ps(l))}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="row noprint">${isNative() ? `<button class="btn primary" data-act="rshare">${UI('load')}<span>${t('report_share')}</span></button>` : `<button class="btn primary" data-act="rprint">${UI('print')}<span>${t('print')}</span></button>`}<button class="btn danger" data-act="rclear">${UI('trash')}<span>${t('clear_history')}</span></button></div></div>`;
  },
  security() {
    return `<div class="card form"><div class="field"><span>${t('pin_ask')}</span>${seg('pinOff', S.pinOff ? 1 : 0, [[0, t('yes')], [1, t('no')]])}<small>${t('pin_ask_help')}</small></div></div>
      <form class="card form" data-form="pin">
      <h3>${t(S.pin ? 'change_pin' : 'pin_create')}</h3>
      ${S.pin ? `<label class="field"><span>${t('pin_old')}</span><input name="old" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>` : ''}
      <label class="field"><span>${t('pin_new')}</span><input name="a" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_again')}</span><input name="b" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <button class="btn primary" type="submit">${t('save')}</button></form>
      <div class="card"><h3>${t('how_open')}</h3><p class="muted">${t(S.pinOff ? 'hold_help_nopin' : 'hold_help')}</p></div>`;
  },
  lang() {
    const p = P();
    return `<div class="card form"><div class="field"><span>${t('lang_of', { n: esc(p.name) })}</span>${seg('plang', p.lang, [['fr', 'Français'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)']])}<small>${t('lang_help')}</small></div>
      <div class="field"><span>${t('theme_ap')}</span>${seg('theme', S.theme || 'auto', [['auto', t('th_auto')], ['light', t('th_light')], ['dark', t('th_dark')]])}<small>${t('theme_help')}</small></div>
      <div class="field"><span>${t('color_mode')}</span>${seg('colorMode', p.colorMode || 'full', [['full', t('cm_full')], ['edge', t('cm_edge')], ['neutral', t('cm_neutral')]])}<small>${t('color_mode_help')}</small>
        <div class="cm-demo">${['full', 'edge', 'neutral'].map((m) => `<div class="cm-sample" data-cm="${m}"><span class="cell c-orange"><span class="pic">${PICTO('pomme')}</span><span class="lbl">${esc(label(word('pomme')))}</span></span><span class="cell c-green"><span class="pic">${PICTO('jouer')}</span><span class="lbl">${esc(label(word('jouer')))}</span></span><small>${t('cm_' + m)}</small></div>`).join('')}</div></div></div>`;
  },
  backup() {
    const lb = S.lastBackup, last = lb ? t('bk_last', { d: new Date(lb).toLocaleDateString(LANG(), { day: 'numeric', month: 'long', year: 'numeric' }) }) : t('bk_never');
    return `<div class="card"><h3>${t('export')}</h3><p class="muted">${t(isNative() ? 'export_help_app' : 'export_help')}</p><p class="bk-last">${last}</p><button class="btn primary" data-act="bexport">${UI('save')}<span>${t('export')}</span></button></div>
      <div class="card"><h3>${t('import')}</h3><p class="muted">${t('import_help')}</p><label class="btn">${UI('load')}<span>${t('import')}</span><input type="file" accept="application/json,.json" data-import hidden></label></div>${copyCards()}`;
  },
  about() {
    return `<div class="card about"><h3>${t('app_name')}</h3><p>${t('version')} ${APP_VERSION}</p><p>${t('about_text')}</p>
      <h3>${t('privacy')}</h3><p>${t(typeof cloudCfg === 'function' && cloudCfg() ? 'privacy_text_cloud' : 'privacy_text')}</p><div class="legal-links"><a class="btn" href="${UIL() === 'fr' ? 'confidentialite' : 'privacy'}.html">${UI('shield')}<span>${t('privacy_page')}</span></a><a class="btn" href="${UIL() === 'fr' ? 'conditions' : 'terms'}.html">${UI('info')}<span>${t('terms_page')}</span></a></div><h3>${t('credits')}</h3><p>${t('credits_text')}</p></div>${errHTML()}`;
  }
};

/* Journal des erreurs : visible seulement s'il y en a eu */
const errText = () => [t('app_name') + ' ' + APP_VERSION, micEnv()].concat(errList().map((x) => `${new Date(x.t).toLocaleString(UIL() === 'fr' ? 'fr-FR' : 'en-GB')} · ${x.v} · ${x.m}${x.n > 1 ? ' (×' + x.n + ')' : ''}${x.w ? ' · ' + x.w : ''}${x.at ? '\n  ' + x.at : ''}`)).join('\n');
function errHTML() {
  if (!errList().length) return '';
  return `<details class="card err-log"><summary>${t('err_t')}</summary><p class="muted">${t('err_d')}</p><pre>${esc(errText())}</pre><div class="row"><button class="btn" data-act="errShare">${UI(isNative() ? 'load' : 'check')}<span>${t(isNative() ? 'err_share' : 'err_copy')}</span></button><button class="btn ghost" data-act="errDel">${UI('trash')}<span>${t('err_del')}</span></button></div></details>`;
}

/* ---------- Mot ajouté par les parents ---------- */
const DET_FR = {
  noun: [['du', { g: 'm', a: 'part' }], ['de la', { g: 'f', a: 'part' }], ['des', { g: 'm', a: 'part', pl: 1 }], ['un', { g: 'm', a: 'ind' }], ['une', { g: 'f', a: 'ind' }], ['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }], ['les', { g: 'm', a: 'def', pl: 1 }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }], ['mes', { g: 'm', a: 'poss', pl: 1 }]],
  person: [['prénom', { g: 'f', a: 'name' }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }], ['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }], ['mes', { g: 'm', a: 'poss', pl: 1 }], ['les', { g: 'm', a: 'def', pl: 1 }]],
  place: [['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }], ['les', { g: 'm', a: 'def', pl: 1 }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }], ['chez…', { g: 'm', a: 'chez' }], ['à (ville)', { g: 'm', a: 'ville' }]]
};
const DET_EN = {
  noun: [['some', { t: 'mass' }], ['a / an', { t: 'count' }], ['the', { t: 'the' }], ['my', { t: 'my' }]],
  person: [['name', { t: 'name' }], ['my', { t: 'my' }], ['the', { t: 'the' }]],
  place: [['the', { t: 'the' }], ['my', { t: 'my' }], ['—', { t: 'none' }], ["…'s house", { t: 'house' }]]
};
const CAT_KIND = { food: 'food', do: 'verb', play: 'verb', things: 'thing', animals: 'animal', people: 'person', places: 'place', feel: 'feel', colors: 'feel', who: 'person', link: 'social', talk: 'social', mine: 'thing' };
const KINDS = ['thing', 'food', 'animal', 'verb', 'person', 'place', 'feel', 'social'];
const detGroup = (k) => (k === 'person' ? 'person' : k === 'place' ? 'place' : ['food', 'thing', 'animal'].includes(k) ? 'noun' : null);
function wordForm() {
  const fl = wordFolders(), cat = fl.find((f) => f.id === U.pcat) ? U.pcat : fl[0].id, k = U.wkind || CAT_KIND[cat] || 'thing', fr = LANG() === 'fr';
  const detBlock = (grp) => { const dets = (fr ? DET_FR : DET_EN)[grp]; return `<div class="field det-${grp}" ${detGroup(k) === grp ? '' : 'hidden'}><span>${t('how_say')}</span>${seg('det_' + grp, 0, dets.map((d, i) => [i, d[0]]))}</div>`; };
  return `<form class="card form" data-form="word" data-cat0="${cat === U.pcat ? cat : 'mine'}"><h3>${t('add_word')}</h3>
    <label class="field"><span>${t('word_label')}</span><input name="w" required maxlength="40" autocomplete="off" autocapitalize="none" data-wprev><small id="wGuess" class="muted" aria-live="polite"></small></label>
    <label class="field"><span>${t('pron_l')}</span><input name="say" maxlength="60" autocomplete="off" placeholder="${t('pron_ph')}"><small>${t('pron_field_help')}</small></label>
    <label class="field"><span>${t('category')}</span><select name="cat" data-wcatsel>${fl.map((f) => `<option value="${f.id}" ${f.id === cat ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <div class="field"><span>${t('word_kind')}</span>${seg('k', k, KINDS.map((x) => [x, t('kind_' + x)]))}<small>${t('word_kind_help')}</small></div>
    ${['noun', 'person', 'place'].map(detBlock).join('')}<small id="wPrev" class="muted"></small>
    <div class="field"><span>${t('picto')}</span><input type="hidden" name="ic" value="etoile"><div class="ic-grid" id="wIcSug"><p class="muted">${t('picto_type')}</p></div>
      <details><summary>${t('all_pictos')}</summary><div class="ic-grid">${pictoGrid(ALL_PICTOS(), 'icChoose')}</div></details></div>
    <label class="field"><span>${t('photo_opt')}</span><input type="file" accept="image/*" name="photo"><small>${t('photo_over')}</small></label>
    <small class="muted">${t('add_word_help')}</small>
    <div class="row sticky-act"><button type="button" class="btn ghost" data-act="${U.layer === 'sheet' ? 'closeLayer' : 'wcancel'}">${t('cancel')}</button><button class="btn primary" type="submit">${t('save')}</button></div></form>`;
}
/* Fiche de la personne : le niveau (ou enfant/adulte) coche les onglets conseillés */
function tickTabs(f) {
  const lv = f.querySelector('input[name=lvl]:checked'), who = f.querySelector('input[name=who]:checked');
  if (!lv) return;
  const want = tabsFor(+lv.value, who ? who.value : 'child');
  $$('input[name=tabs]', f).forEach((c) => { c.checked = want.includes(c.value); });
}
/* Aide pour faire la phrase conseillée selon le niveau et la personne (enfant ou adulte) */
function tickHelp(f) {
  const lv = f.querySelector('input[name=lvl]:checked'), who = f.querySelector('input[name=who]:checked');
  if (!lv) return;
  const h = f.querySelector(`input[name=help][value="${helpFor(+lv.value, who ? who.value : 'child')}"]`);
  if (!h) return;
  h.checked = true; $$('label', h.closest('.seg')).forEach((l) => l.classList.toggle('on', l.contains(h)));
  const d = $('#helpDesc', f); if (d) d.textContent = t('help_desc_' + h.value);
  const fr = $('#freeRow', f); if (fr) fr.hidden = h.value === 'full';
}
function lvlHelp(l) { return t('lvl_desc_' + l, { n: wordsAtLevel(l) }); }
/* Choix de l'étape : 5 cartes numérotées (même fonctionnement qu'un groupe de boutons radio) */
const lvlPick = (v) => `<div class="seg lvl-pick">${LEVELS.map((l) => `<label class="${+v === l ? 'on' : ''}"><input type="radio" name="lvl" value="${l}" ${+v === l ? 'checked' : ''}><b>${l}</b><span>${t('lvl' + l)}</span></label>`).join('')}</div>`;
/* Détection automatique (guess.js) : le type, la rubrique et « le / la » sont remplis d'après le mot tapé,
   tant que l'adulte ne les a pas choisis lui-même. */
const NOUN_FOLDERS = ['food', 'animals', 'things', 'places', 'people'];
const guessCtx = (form) => { const c = form.dataset.catManual ? form.cat.value : form.dataset.cat0; return NOUN_FOLDERS.includes(c) ? CAT_KIND[c] : null; };
const pickRadio = (form, name, v) => {
  const r = form.querySelector(`input[name="${name}"][value="${v}"]`); if (!r) return false;
  if (!r.checked) { r.checked = true; $$('label', r.closest('.seg')).forEach((l) => l.classList.toggle('on', l.contains(r))); }
  return true;
};
function detIdx(grp, g) {
  const fr = LANG() === 'fr', L = (fr ? DET_FR : DET_EN)[grp];
  if (!fr) return L.findIndex(([, o]) => o.t === g.t);
  const same = (o) => o.a === g.a && !!o.pl === !!g.pl;
  let i = L.findIndex(([, o]) => same(o) && (g.pl || o.g === g.g));
  if (i < 0) i = L.findIndex(([, o]) => same(o));
  if (i < 0) i = L.findIndex(([, o]) => o.a === g.a);
  return i;
}
function applyGuess(form) {
  const raw = form.w.value.trim(), hint = $('#wGuess', form), g = raw ? GUESS.guess(raw, LANG(), guessCtx(form)) : null;
  if (hint) hint.textContent = '';
  if (!g) return null;
  if (!form.dataset.kManual && pickRadio(form, 'k', g.k)) ['noun', 'person', 'place'].forEach((gp) => { const b = $('.det-' + gp, form); if (b) b.hidden = detGroup(g.k) !== gp; });
  /* Rubrique : seulement depuis une rubrique de l'appli (un dossier créé par l'adulte est gardé) */
  const c0 = form.dataset.cat0;
  if (!form.dataset.catManual && CAT_KIND[c0]) {
    const keep = c0 !== 'mine' && c0 !== 'who' && (CAT_KIND[c0] === g.k || (c0 === 'play' && ['verb', 'thing'].includes(g.k)));
    const to = keep ? c0 : g.cat;
    if (to && [...form.cat.options].some((o) => o.value === to)) form.cat.value = to;
  }
  const k = (form.querySelector('input[name=k]:checked') || {}).value, grp = detGroup(k);
  if (grp && !form.dataset.detManual) {
    let i = detIdx(grp, g);
    /* Lieu écrit avec une majuscule (« Jacques ») : « chez… » / « …'s house » */
    if (i < 0 && grp === 'place' && /^\p{Lu}/u.test(raw)) i = LANG() === 'fr' ? DET_FR.place.findIndex((d) => d[1].a === 'chez') : DET_EN.place.findIndex((d) => d[1].t === 'house');
    if (i >= 0) pickRadio(form, 'det_' + grp, i);
  }
  if (hint) {
    const kw = g.known && word(g.known), same = P().custom.find((w) => normS(label(w)) === normS(g.bare || raw));
    hint.textContent = same ? t('guess_mine') : kw ? t('guess_known', { w: label(kw), f: folder(kw.cat) ? folder(kw.cat).name : '' }) : t('guess_auto');
  }
  return g;
}
function wordPreview(form) {
  const g = applyGuess(form), box = $('#wIcSug', form);
  if (box) {
    const lbl = form.w.value.trim(), sug = suggestPictos((g && g.bare) || lbl);
    if (!form.dataset.icManual) form.ic.value = sug[0] || 'etoile';
    box.innerHTML = lbl ? (sug.length ? pictoGrid(sug, 'icChoose', '', form.ic.value) : `<p class="muted">${t('picto_none')}</p>`) : `<p class="muted">${t('picto_type')}</p>`;
  }
  const el = $('#wPrev', form); if (!el) return;
  const w = buildCustom(form); if (!w) { el.textContent = ''; return; }
  el.textContent = t('example') + ' ' + exampleSay(w);
}
const exampleSay = (w) => GRAMMAR.compose([{ t: 'st', id: w.k === 'person' ? 'where' : w.k === 'place' ? 'go' : 'want' }, { t: 'w', w }], LANG(), { g: P().g });
/* Mot ajouté : changer après coup la façon de le dire (le, la, chez…, prénom…) */
const DET_KEYS = ['g', 'a', 'pl', 't'];
function detEdit(w) {
  const grp = detGroup(w.k), lang = w.fr ? 'fr' : 'en', d = w[lang];
  if (!grp || !d) return '';
  const dets = (lang === 'fr' ? DET_FR : DET_EN)[grp], cur = dets.findIndex(([, o]) => DET_KEYS.every((k) => (o[k] || 0) === (d[k] || 0)));
  return `<div class="field"><span>${t('how_say')}</span><div class="seg wrap">${dets.map(([l], i) => `<label class="${i === cur ? 'on' : ''}"><input type="radio" name="wdet" value="${i}" data-wdet="${esc(w.id)}" ${i === cur ? 'checked' : ''}>${esc(l)}</label>`).join('')}</div><small id="wdPrev">${esc(t('example') + ' ' + exampleSay(w))}</small></div>`;
}
const N_KIND = ['food', 'thing', 'animal', 'place', 'person'];
function buildCustom(form) {
  const fd = new FormData(form), raw = String(fd.get('w') || '').trim(), cat = fd.get('cat'), k = fd.get('k') || CAT_KIND[cat] || 'thing', fr = LANG() === 'fr';
  if (!raw) return null;
  const g = GUESS.guess(raw, LANG(), guessCtx(form)) || {};
  const grp = detGroup(k), det = grp ? (fr ? DET_FR : DET_EN)[grp][+fd.get('det_' + grp) || 0][1] : {};
  /* « la piscine » → piscine (le « la » est déjà dans la façon de le dire), « to swim » → swim */
  let lbl = raw;
  if (grp && g.bare && g.bare.trim()) lbl = g.bare.trim();
  if (k === 'verb' && !fr && g.vbare) lbl = g.vbare.trim();
  if ((det.a === 'name' || det.t === 'name') && lbl === lbl.toLowerCase()) lbl = lbl.charAt(0).toUpperCase() + lbl.slice(1);
  let d;
  if (k === 'verb') d = fr ? { inf: lbl, w: lbl } : { v: lbl, w: lbl };
  else if (k === 'feel') d = fr ? { m: lbl, w: lbl } : { w: lbl };
  else if (k === 'social') d = { p: lbl, w: lbl };
  else {
    d = Object.assign({ w: lbl }, det);
    /* « mes baskets » : « mes » ne dit pas le genre, on garde celui du mot (féminin) */
    if (fr && det.pl && g.g && N_KIND.includes(g.k)) d.g = g.g;
    if (!fr && g.pl && N_KIND.includes(g.k)) d.pl = 1;
  }
  return { id: 'u_' + Date.now().toString(36), custom: 1, cat, k, ic: fd.get('ic') || 'etoile', [fr ? 'fr' : 'en']: d };
}

/* ---------- Photos et voix ---------- */
function shrink(file, max = 480) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(u);
      cv.toBlob((b) => (b ? res(b) : rej(new Error('photo'))), 'image/jpeg', 0.85);
    };
    img.onerror = rej; img.src = u;
  });
}
/* Chaque photo ou voix a sa propre clé : une restauration ou un remplacement n'écrase jamais un autre fichier */
const mediaKey = (id, kind, pid) => (kind === 'photo' ? 'ph:' : 'vo:') + pid + ':' + id + ':' + uid('');
async function setMedia(id, kind, blob, prof) {
  const p = prof || P(), old = (p.media[id] || {})[kind];
  mBusy++;
  try {
    let key = null;
    if (blob) { key = mediaKey(id, kind, p.id); await IDB.put(key, blob); URLS[key] = URL.createObjectURL(blob); askPersist(); }
    const m = (p.media[id] = p.media[id] || {});
    if (key) m[kind] = key; else delete m[kind];
    if (!Object.keys(m).length) delete p.media[id];
    if (old) await dropMedia([old]);
  } finally { mBusy--; }
  save();
}
async function toggleRecord(id) {
  if (U.recorder && U.recorder.state === 'recording') { U.recorder.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('no_rec'));
  if (!S.micOk && !(await ask(t('mic_why'), t('continue')))) return;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast(t('mic_denied'), true); }
  S.micOk = 1; save();
  const rec = new MediaRecorder(stream), chunks = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((x) => x.stop());
    clearTimeout(U.recT); U.recFor = null; U.recorder = null;
    if (chunks.length) { await setMedia(id, 'voice', new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); toast(t('rec_saved')); }
    refreshAny();
  };
  U.recorder = rec; U.recFor = id;
  rec.start();
  U.recT = setTimeout(() => rec.state === 'recording' && rec.stop(), 8000);
  refreshAny();
}

/* ---------- Sauvegarde ---------- */
async function exportAll() {
  const media = {};
  for (const k of mAll(S)) { const b = await IDB.get(k).catch(() => null); if (b) media[k] = await toDataURL(b); }
  const now = Date.now(), name = t('bk_file') + '-' + today() + '.json';
  const json = JSON.stringify({ app: 'ensemble', v: APP_VERSION, date: new Date(now).toISOString(), state: Object.assign({}, S, { pin: S.pin, lastBackup: now, cloud: undefined, sync: undefined, cloudDel: undefined, cloudLast: undefined }), media });
  if (isNative()) {
    /* Appli : un lien de téléchargement n'y fait rien. Le fichier passe par le menu de partage du téléphone (Drive, Fichiers, e-mail…) */
    const C = window.Capacitor.Plugins;
    try {
      const r = await C.Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      await C.Share.share({ title: name, files: [r.uri], dialogTitle: t('export') });
    } catch (e) {
      if (!/cancel/i.test(String((e && e.message) || e))) toast(t('export_fail'), true);
      return;
    }
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  S.lastBackup = now; save(); renderParent();
  toast(t('exported'));
}
/* Appli installée : le fichier préparé pour le menu de partage ne reste pas dans l'appli (effacé au démarrage suivant) */
async function dropExports() {
  const F = isNative() && window.Capacitor.Plugins.Filesystem;
  if (!F || !F.readdir) return;
  try {
    const r = await F.readdir({ path: '', directory: 'CACHE' });
    for (const x of r.files || []) { const n = String(x.name || x); if (/-(sauvegarde|backup)-\d{4}-\d\d-\d\d\.json$/.test(n)) await F.deleteFile({ path: n, directory: 'CACHE' }); }
  } catch (e) { /* rien à effacer */ }
}
/* Rappel discret côté adulte : aucune sauvegarde, ou la dernière date de plus de 30 jours */
function bkDue() { return !S.lastBackup || Date.now() - S.lastBackup > 30 * 864e5; }
/* Restaurer une sauvegarde : fichier contrôlé avant tout, données actuelles gardées 7 jours pour revenir en arrière,
   compte en ligne et code de cet appareil conservés. Seules les images et les sons intégrés au fichier sont acceptés.
   Au premier lancement (aucune donnée) : pas de question, et le code parent est celui du fichier. */
async function importAll(file) {
  let j, st;
  try {
    j = JSON.parse(await file.text());
    if (!j || j.app !== 'ensemble' || !Array.isArray(j.state.profiles) || !j.state.profiles.every((p) => isObj(p) && typeof p.id === 'string')) throw new Error('format');
    st = cleanState(j.state);
    if (!st) throw new Error('format');
  } catch (e) { toast(t('import_bad'), true); return; }
  if (S && !(await ask(t('import_confirm'), t('import')))) return;
  let lost = 0;
  mBusy++;
  try {
    /* Photos et voix : rangées sous une clé neuve si la clé existe déjà, pour ne pas écraser celles d'avant */
    const media = isObj(j.media) ? j.media : {}, names = {};
    for (const p of st.profiles) for (const m of Object.values(p.media)) for (const x of ['photo', 'voice']) {
      const k = m[x];
      if (!k) continue;
      if (!names[k]) {
        const have = await IDB.get(k).catch(() => null);
        names[k] = have ? k : '-';
        if (MDATA_OK(media[k]) && !(have && (await toDataURL(have)).split(',')[1] === media[k].split(',')[1])) try {
          const nk = have ? k.slice(0, 140) + ':' + uid('') : k;
          await IDB.put(nk, await fromDataURL(media[k])); names[k] = nk;
        } catch (e) { /* fichier abîmé */ }
        if (names[k] === '-') lost++;
      }
      if (names[k] === '-') delete m[x]; else m[x] = names[k];
    }
    st.profiles.forEach((p) => Object.keys(p.media).forEach((k) => { if (!p.media[k].photo && !p.media[k].voice) delete p.media[k]; }));
    if (!useData(st)) { toast(t('import_bad'), true); return; }
  } finally { mBusy--; }
  askPersist();
  await loadMedia();
  if (U.layer === 'parent') renderParent(); else render();
  toast(lost ? t('imported_media', { n: lost }) : t('imported'), !!lost);
}
/* Remplace les données de l'appareil (sauvegarde restaurée, retour en arrière). Vrai si l'appli s'ouvre bien avec elles. */
function useData(st) {
  const old = S, first = !old;
  if (old) Object.assign(st, { cloud: old.cloud, sync: old.sync, cloudDel: old.cloudDel, cloudLast: old.cloudLast, pin: old.pin || st.pin, pinOff: old.pinOff });
  else { ['cloud', 'sync', 'cloudDel', 'cloudLast'].forEach((k) => { delete st[k]; }); st.pinOff = !st.pin || !!st.pinOff; }
  const cat = U.cat;
  U.toks = []; U.L = null; U.cat = 'home'; U.editProfile = null; U.editWord = null; U.fit = null;
  if (!tryOpen(st)) { S = old; U.cat = cat; if (old) { applyTheme(); render(); } return false; }
  if (old) { ls.del(CP_UNDO); ls.set(CP_UNDO, copyWrap(JSON.stringify(old))); }
  writeState(); if (typeof cloudDirty === 'function') cloudDirty();
  if (first) {
    U.lost = false;
    $('#layer').innerHTML = ''; $('#layer').hidden = true; $('#app').hidden = false; render();
    if (typeof payFresh === 'function') payFresh();
  }
  return true;
}
/* Page Sauvegarde : les données d'avant une restauration, et celles mises de côté parce qu'illisibles (si cette version sait les lire) */
function copyCards() {
  const cards = [], undo = copyAt(ls.get(CP_UNDO));
  if (undo && copyRead(CP_UNDO)) cards.push([CP_UNDO, t('undo_t'), t('undo_s', { d: dateLong(undo + 7 * DAY_MS) }), t('undo_go')]);
  secKeys().forEach((k) => { if (readState(ls.get(k))) cards.push([k, t('sec_t'), t('sec_s', { d: dateLong(+k.slice(CP_SEC.length)) }), t('sec_go')]); });
  return cards.map(([k, ti, tx2, go]) => `<div class="card"><h3>${ti}</h3><p class="muted">${tx2}</p><div class="row"><button class="btn" data-act="copyUse" data-k="${esc(k)}">${UI('left')}<span>${go}</span></button><button class="btn danger" data-act="copyDel" data-k="${esc(k)}">${UI('trash')}<span>${t('copy_del')}</span></button></div></div>`).join('');
}

/* ---------- Actions de l'espace parents ---------- */
window.PACT = {
  pinForgot: () => pinGate(),
  pronTest: (el) => say(el.dataset.x),
  /* la feuille du dossier remplace l'espace parents (même entrée d'historique : le bouton retour la ferme) */
  folderEdit: (el) => { const id = el.dataset.id; U.tab = 'talk'; U.cat = 'home'; U.edit = true; render(); openSheet(folderSheet(id)); },
  pronDel: (el) => { delete P().pron[el.dataset.k]; save(); renderParent(); },
  pinKey: (el) => {
    if (Date.now() < pinLockUntil) return pinRefresh();
    const k = el.dataset.k;
    if (k === 'del') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
    if (pinBuf.length === 4) {
      if (hashPin(pinBuf) === S.pin) {
        pinBuf = ''; pinFails = 0; U.unlockUntil = Date.now() + 10 * 60000;
        const then = U.pinThen; U.pinThen = null;
        return then ? then() : openParent();
      }
      pinFails++; pinBuf = ''; buzz([60, 40, 60]);
      if (pinFails >= 5) { pinLockUntil = Date.now() + 30000; pinFails = 0; }
      pinRefresh(); $('.pin-dots').classList.add('shake'); return;
    }
    pinRefresh();
  },
  copyUse: async (el) => {
    const k = el.dataset.k, st = k === CP_UNDO ? copyRead(k) : readState(ls.get(k));
    if (!st || !(await ask(t('undo_confirm'), t('undo_ok')))) return;
    if (!useData(st)) return toast(t('import_bad'), true);
    if (k !== CP_UNDO) ls.del(k);
    await loadMedia(); renderParent(); toast(t('undo_done'));
  },
  copyDel: async (el) => { if (!(await ask(t('copy_del_q'), t('delete')))) return; ls.del(el.dataset.k); await sweepMedia(); renderParent(); toast(t('copy_deleted')); },
  psec: (el) => { U.psec = el.dataset.k || null; U.editProfile = null; U.editWord = null; renderParent(); if (U.psec === 'voice' && ttsPlugin()) { const n = voicesReady.length; loadNativeVoices().then(() => { if (U.psec === 'voice' && voicesReady.length !== n) renderParent(); }); } const b = $('.p-body'); if (b) b.scrollTop = 0; },
  pedit: (el) => { U.editProfile = el.dataset.id; renderParent(); },
  pcancel: () => { U.editProfile = null; renderParent(); },
  puse: (el) => { S.cur = el.dataset.id; U.toks = []; U.cat = 'start'; U.L = null; save(); renderParent(); toast(t('now_using', { n: P().name })); },
  pdel: async (el) => {
    const p = S.profiles.find((x) => x.id === el.dataset.id);
    if (!p || !(await ask(t('delete_confirm', { n: p.name }), t('delete')))) return;
    S.profiles = S.profiles.filter((x) => x !== p);
    /* Vie privée : son historique (phrases, douleurs, émotions), ses photos/voix (sauf un média encore utilisé par une autre personne)
       et les anciennes copies de l'appareil sont effacés aussi */
    S.log = S.log.filter((l) => l.p !== p.id);
    if (S.cloud) (S.cloudDel = S.cloudDel || []).push(p.id);
    if (S.cur === p.id) S.cur = S.profiles[0].id;
    U.editProfile = null; save(); forgetCopies(); dropMedia(mKeys(p)); renderParent();
  },
  pcat: (el) => { U.pcat = el.dataset.k; renderParent(); },
  whide: (el) => { const h = P().hidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); renderParent(); },
  wphotoDel: async (el) => { await setMedia(el.dataset.id, 'photo', null); renderParent(); },
  wvoiceDel: async (el) => { await setMedia(el.dataset.id, 'voice', null); renderParent(); },
  wrec: (el) => toggleRecord(el.dataset.id),
  wplay: (el) => say('x', { audio: media(el.dataset.id).voice }),
  wdel: async (el) => { const p = P(); if (!(await ask(t('delete_word'), t('delete')))) return; purgeWords([el.dataset.id]); p.custom = p.custom.filter((c) => c.id !== el.dataset.id); save(); renderParent(); },
  wnew: () => { U.editWord = 'new'; renderParent(); },
  wcancel: () => { U.editWord = null; if (U.layer === 'sheet') closeLayer(); else renderParent(); },
  dadd: (el) => {
    const wd = U.editDay == null ? weekday() : U.editDay, it = { id: uid('d'), a: el.dataset.a, t: '', days: [0, 1, 2, 3, 4, 5, 6] };
    P().day.push(it); save(); toast(t('activity_added'));
    U.sheet = daySheet(it.id); refreshSheet(); render();
  },
  dreset: async () => { if (!(await ask(t('day_model_confirm'), t('day_model')))) return; P().day = DEFAULT_DAY.map(([a, x]) => ({ id: uid('d'), a, t: x })); P().dayDone = { d: '', ids: [] }; save(); refreshAny(); },
  goAppearance: (el) => { S.cur = el.dataset.id; save(); closeLayer(); U.tab = 'talk'; U.cat = 'home'; U.edit = true; document.body.classList.add('ap-open'); U.fit = null; render(); openSheet(appearanceSheet); },
  goEdit: (el) => { closeLayer(); U.tab = el.dataset.tab; U.edit = true; render(); toast(t('edit_tip')); },
  /* modification sur place */
  eHide: (el) => { const h = P().hidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); refreshAny(); },
  eDelWord: async (el) => { if (!(await ask(t('delete_word'), t('delete')))) return; const p = P(); purgeWords([el.dataset.id]); p.custom = p.custom.filter((c) => c.id !== el.dataset.id); save(); closeLayer(); },
  eMove: (el) => { const arr = el.dataset.kind === 'emo' ? P().emos : P().needs; MOVE(arr, el.dataset.id, +el.dataset.d); save(); refreshAny(); },
  eRemove: (el) => { const p = P(), k = el.dataset.kind === 'emo' ? 'emos' : 'needs'; p[k] = p[k].filter((x) => x !== el.dataset.id); save(); closeLayer(); },
  eDelItem: async (el) => {
    if (!(await ask(t('delete_word'), t('delete')))) return;
    const p = P(), emo = el.dataset.kind === 'emo', id = el.dataset.id, a = emo ? 'emos' : 'needs', b = emo ? 'emoCustom' : 'needCustom';
    p[a] = p[a].filter((x) => x !== id); p[b] = p[b].filter((x) => x.id !== id);
    if (U.emo === id) U.emo = null;
    purgeItems(p, [el.dataset.kind + ':' + id]); save(); closeLayer();
  },
  eAdd: (el) => { const p = P(), k = el.dataset.kind === 'emo' ? 'emos' : 'needs'; if (!p[k].includes(el.dataset.id)) p[k].push(el.dataset.id); save(); refreshAny(); toast(t('added')); },
  mRec: (el) => toggleRecord(el.dataset.k),
  mPlay: (el) => say('x', { audio: media(el.dataset.k).voice }),
  mDel: async (el) => { await setMedia(el.dataset.k, el.dataset.kind, null); refreshAny(); },
  dDayTog: (el) => { const it = P().day.find((x) => x.id === el.dataset.id), d = +el.dataset.d; let days = it.days && it.days.length ? it.days.slice() : [0, 1, 2, 3, 4, 5, 6]; days = days.includes(d) ? days.filter((x) => x !== d) : days.concat(d).sort(); if (!days.length) return toast(t('one_day_min')); it.days = days; save(); refreshAny(); },
  dMove: (el) => { const d = P().day, i = d.findIndex((x) => x.id === el.dataset.id), j = i + +el.dataset.d; if (j < 0 || j >= d.length) return; [d[i], d[j]] = [d[j], d[i]]; save(); refreshAny(); },
  dSetAct: (el) => { const it = P().day.find((x) => x.id === el.dataset.id); it.a = el.dataset.a; save(); refreshAny(); },
  dDel: (el) => { P().day = P().day.filter((x) => x.id !== el.dataset.id); save(); closeLayer(); },
  vtest: () => say(t('voice_sample', { n: P().name })),
  rprint: () => { document.body.classList.add('printing'); window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); },
  /* Appli installée (pas d'impression possible) : le Bilan en texte, par le menu de partage du téléphone */
  rshare: async () => {
    try { await window.Capacitor.Plugins.Share.share({ title: t('ps_report') + ' · ' + P().name, text: reportText(), dialogTitle: t('report_share') }); }
    catch (e) { if (!/cancel/i.test(String((e && e.message) || e))) toast(t('report_fail'), true); }
  },
  rclear: async () => { if (!(await ask(t('clear_confirm'), t('clear_history')))) return; const pid = P().id; S.log = S.log.filter((l) => l.p !== pid); save(); forgetCopies(); renderParent(); },
  bexport: () => exportAll(),
  errShare: async () => {
    const txt = errText();
    try {
      if (isNative() && window.Capacitor.Plugins.Share) await window.Capacitor.Plugins.Share.share({ title: t('err_t'), text: txt, dialogTitle: t('err_t') });
      else { await navigator.clipboard.writeText(txt); toast(t('err_copied')); }
    } catch (e) { if (!/cancel/i.test(String((e && e.message) || e))) toast(t('err_nocopy'), true); }
  },
  errDel: () => { ls.del(ERR_KEY); renderParent(); toast(t('err_deleted')); },
  onb: (el) => onbAct(el),
  icChoose: (el) => { const f = el.closest('form'); f.ic.value = el.dataset.ic; f.dataset.icManual = 1; $$('.ic-b', f).forEach((b) => b.classList.toggle('on', b.dataset.ic === el.dataset.ic)); }
};

window.PFORM = {
  async profile(f) {
    const fd = new FormData(f), e = U.editProfile, file = f.avatar && f.avatar.files[0];
    const tabs = fd.getAll('tabs');
    const o = { name: String(fd.get('name')).trim(), g: fd.get('g'), who: fd.get('who'), lvl: +fd.get('lvl'), grid: +fd.get('grid'), tabs: tabs.length ? tabs : ['talk'], help: HELPS.includes(fd.get('help')) ? fd.get('help') : 'full', auto: !!fd.get('auto'), speakWords: !!fd.get('speakWords'), autoHome: !!fd.get('autoHome'), search: !!fd.get('search'), listen: !!fd.get('listen'), quick: !!fd.get('quick'), free: !!fd.get('free'), painScale: +fd.get('painScale') || 3, holdMs: +fd.get('holdMs') || 0, repeatMs: +fd.get('repeatMs') || 0 };
    if (fd.has('vous')) o.vous = fd.get('vous') === '1';
    if (!o.name) return;
    let target;
    if (e === 'new') { target = newProfile(Object.assign({ lang: P().lang, color: COLORS[S.profiles.length % COLORS.length] }, o)); target.grid = o.grid; S.profiles.push(target); }
    else { target = S.profiles.find((x) => x.id === e); var oldLvl = target.lvl; Object.assign(target, o); }
    if (file) { try { await setMedia('avatar', 'photo', await shrink(file, 320), target); } catch (x) { toast(t('photo_bad')); } }
    U.editProfile = null; U.fit = null; save(); renderParent();
    if (e !== 'new' && oldLvl !== o.lvl) { U.cat = 'home'; U.L = null; toast(t('lvl_changed', { n: o.lvl, s: t('lvl' + o.lvl), w: wordsAtLevel(o.lvl) })); } else toast(t('saved'));
  },
  pron(f) {
    const w = f.w.value.trim(), s = f.say.value.trim();
    if (!w || !s) return;
    P().pron[w] = s; save(); say(w); renderParent();
  },
  async word(f) {
    const w = buildCustom(f);
    if (!w) return;
    const file = f.photo && f.photo.files[0];
    P().custom.push(w);
    const sv = (f.say && f.say.value.trim()) || '', lw = f.w.value.trim(); if (sv) P().pron[lw] = sv;
    if (file) { try { await setMedia(w.id, 'photo', await shrink(file)); } catch (e) { toast(t('photo_bad')); } }
    U.editWord = null; U.pcat = w.cat; save(); toast(t('word_added'));
    if (U.listenBack && U.layer === 'sheet') { U.listenBack = false; U.lidx = null; U.sheet = listenSheet; refreshSheet(); render(); }
    else if (U.layer === 'sheet') { U.cat = w.cat; closeLayer(); } else renderParent();
  },
  pin(f) {
    const fd = new FormData(f);
    if (S.pin && hashPin(fd.get('old')) !== S.pin) return toast(t('pin_wrong'));
    if (!/^\d{4}$/.test(fd.get('a')) || fd.get('a') !== fd.get('b')) return toast(t('pin_mismatch'));
    const first = !S.pin;
    S.pin = hashPin(fd.get('a')); if (first) S.pinOff = false;
    save(); f.reset(); toast(t('pin_changed')); if (first) renderParent();
  },
  pinGate(f) {
    if (Date.now() < pinLockUntil) return pinGate(t('pin_wait'));
    if (+new FormData(f).get('x') !== gateN) { if (++gateFails >= 3) { gateFails = 0; pinLockUntil = Date.now() + 30000; } buzz([60, 40, 60]); return pinGate(t('pin_gate_bad')); }
    gateFails = 0;
    $('.l-pin').innerHTML = `<div class="pin"><span class="pin-ic">${UI('lock')}</span><h2>${t('pin_new')}</h2><p class="muted">${t('pin_reset')}</p>
      <form class="form pin-form" data-form="pinReset"><label class="field"><span>${t('pin_new')}</span><input name="a" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_again')}</span><input name="b" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <button class="btn primary" type="submit">${t('save')}</button></form><button class="btn ghost" data-act="closeLayer">${t('cancel')}</button></div>`;
  },
  pinReset(f) {
    const fd = new FormData(f);
    if (!/^\d{4}$/.test(fd.get('a')) || fd.get('a') !== fd.get('b')) return toast(t('pin_mismatch'));
    S.pin = hashPin(fd.get('a')); save(); pinBuf = ''; pinFails = 0; U.unlockUntil = Date.now() + 10 * 60000;
    toast(t('pin_changed'));
    const then = U.pinThen; U.pinThen = null; return then ? then() : openParent();
  },
  async customItem(f) {
    const fd = new FormData(f), kind = f.dataset.kind, p = P(), w = String(fd.get('w')).trim(), sayTxt = String(fd.get('say')).trim();
    if (!w || !sayTxt) return;
    const id = uid(kind === 'emo' ? 'ue_' : 'un_');
    (kind === 'emo' ? p.emoCustom : p.needCustom).push({ id, w, say: sayTxt });
    (kind === 'emo' ? p.emos : p.needs).push(id);
    const file = f.photo && f.photo.files[0];
    if (file) { try { await setMedia(kind + ':' + id, 'photo', await shrink(file)); } catch (e) { toast(t('photo_bad')); } }
    save(); closeLayer(); toast(t('added'));
  },
  folderNew(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim();
    if (!name) return;
    const id = uid('f_'), p = P();
    p.folders.push({ id, name, ic: fd.get('ic') || 'etoile', col: fd.get('col') || 'neutral' });
    save(); closeLayer(); toast(t('folder_made', { n: name }));
  },
  coreNew(f) {
    const fd = new FormData(f), w = String(fd.get('w')).trim(), sayTxt = String(fd.get('say')).trim(), r = f.dataset.r, p = P();
    if (!w || !sayTxt) return;
    const id = uid('cc_'), ic = suggestPictos(w)[0] || 'etoile';
    p.coreCustom.push({ id, w, say: sayTxt, ic });
    if (r) p.core.splice(p.core.indexOf(r), 1, id); else p.core.push(id);
    save(); closeLayer(); toast(t('added'));
  },
  onb(f) { onbSubmit(f); }
};

/* Réglages qui s'appliquent tout de suite (listes, curseurs, choix) */
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.photo !== undefined && el.files && el.files[0]) {
    try { await setMedia(el.dataset.photo, 'photo', await shrink(el.files[0])); toast(t('photo_saved')); } catch (x) { toast(t('photo_bad')); }
    return refreshAny();
  }
  if (el.dataset.import !== undefined && el.files && el.files[0]) { const file = el.files[0]; await importAll(file); el.value = ''; return; }
  if (el.dataset.dtime !== undefined) { const it = P().day.find((x) => x.id === el.dataset.dtime); if (it) it.t = el.value; save(); return render(); }
  if (el.dataset.pset) { const k = el.dataset.pset; P()[k] = k === 'voice' ? el.value : +el.value; save(); if (k === 'voice') PACT.vtest(); const o = el.parentElement.querySelector('output'); if (o) o.textContent = (+el.value).toFixed(1); return; }
  if (el.name === 'plang' && U.layer === 'parent') { P().lang = el.value; U.toks = []; save(); return renderParent(); }
  if (el.name === 'pinOff' && U.layer === 'parent') { if (el.value === '0' && !S.pin) { toast(t('pin_first')); return renderParent(); } S.pinOff = el.value === '1'; save(); return renderParent(); }
  if (el.name === 'theme' && U.layer === 'parent') { S.theme = el.value; save(); applyTheme(); return renderParent(); }
  if (el.name === 'colorMode' && U.layer === 'parent') { P().colorMode = el.value; save(); document.body.dataset.cm = el.value; return renderParent(); }
  if (el.name === 'help' && el.form && el.form.dataset.form === 'profile') { const h = $('#helpDesc', el.form); if (h) h.textContent = t('help_desc_' + el.value); const fr = $('#freeRow', el.form); if (fr) fr.hidden = el.value === 'full'; }
  if (el.name === 'lvl' && el.form && (el.form.dataset.form === 'profile' || el.form.dataset.form === 'onb')) {
    const L = LEVEL[+el.value], f = el.form, h = $('#lvlHelp', f);
    if (h) h.textContent = lvlHelp(+el.value);
    if (f.dataset.form === 'profile') {
      const g = f.querySelector(`input[name=grid][value="${L.grid}"]`); if (g) { g.checked = true; $$('label', g.closest('.seg')).forEach((l) => l.classList.toggle('on', l.contains(g))); }
      if (f.auto) f.auto.checked = L.auto;
      tickTabs(f); tickHelp(f);
    }
  }
  /* Adulte : « vous » proposé d'office (on peut repasser à « tu ») */
  if (el.name === 'who' && el.form && el.form.dataset.form === 'profile') {
    tickTabs(el.form); tickHelp(el.form);
    const v = el.form.querySelector(`input[name=vous][value="${el.value === 'adult' ? 1 : 0}"]`);
    if (v) { v.checked = true; $$('label', v.closest('.seg')).forEach((l) => l.classList.toggle('on', l.contains(v))); }
  }
  if (el.name === 'avatar' && el.files && el.files[0]) { const prev = el.closest('.row').querySelector('.ava'); if (prev) prev.innerHTML = `<img src="${URL.createObjectURL(el.files[0])}" alt="">`; }
  const sg = el.closest('.seg'); if (sg && el.type === 'radio') $$('label', sg).forEach((l) => l.classList.toggle('on', l.contains(el)));
  if (el.dataset.wdet !== undefined) {
    const w = word(el.dataset.wdet); if (!w || !w.custom) return;
    const lang = w.fr ? 'fr' : 'en', o = (lang === 'fr' ? DET_FR : DET_EN)[detGroup(w.k)][+el.value][1];
    w[lang] = Object.assign(Object.fromEntries(Object.entries(w[lang]).filter(([k]) => !DET_KEYS.includes(k))), o); save();
    const pv = $('#wdPrev'); if (pv) pv.textContent = t('example') + ' ' + exampleSay(w);
    return;
  }
  if (el.form && el.form.dataset.form === 'word') {
    if (/^det_/.test(el.name)) el.form.dataset.detManual = 1;
    if (el.name === 'k') el.form.dataset.kManual = 1;
    if (el.dataset.wcatsel !== undefined) el.form.dataset.catManual = 1;
    if (el.name === 'k') ['noun', 'person', 'place'].forEach((g) => { const b = $('.det-' + g, el.form); if (b) b.hidden = detGroup(el.value) !== g; });
    /* Rubrique choisie : le type de mot suit (sans compter comme un choix fait à la main) */
    if (el.dataset.wcatsel !== undefined) { const kk = CAT_KIND[el.value]; if (kk && pickRadio(el.form, 'k', kk)) ['noun', 'person', 'place'].forEach((g) => { const b = $('.det-' + g, el.form); if (b) b.hidden = detGroup(kk) !== g; }); }
    wordPreview(el.form);
  }
  if (el.dataset.wcat !== undefined) {
    const id = el.dataset.wcat, w = word(id), p = P();
    if (w.custom) w.cat = el.value; else if (el.value === w.cat) delete p.catOverride[id]; else p.catOverride[id] = el.value;
    save(); toast(t('moved_to', { f: folder(el.value).name })); return refreshAny();
  }
  if (el.dataset.tcfg !== undefined) { timerCfg()[el.dataset.tcfg] = el.value.trim(); save(); return; }
  if (el.dataset.coresay !== undefined) { const v = el.value.trim(); if (v) P().coreSay[el.dataset.coresay] = v; else delete P().coreSay[el.dataset.coresay]; save(); return render(); }
  if (el.dataset.pron !== undefined) { const k = el.dataset.pron, v = el.value.trim(), pr = P().pron; if (v) pr[k] = v; else delete pr[k]; save(); return; }
  if (el.dataset.fname !== undefined) {
    const id = el.dataset.fname, v = el.value.trim(), p = P(), f = p.folders.find((x) => x.id === id);
    if (!v) return;
    if (f) f.name = v; else p.catName[id] = v;
    save(); return refreshAny();
  }
});
/* Toucher un choix déjà coché (type, « le / la ») compte aussi comme un choix fait à la main */
document.addEventListener('click', (e) => {
  const r = e.target; if (!r.matches || !r.matches('form[data-form=word] input[type=radio]')) return;
  if (/^det_/.test(r.name)) r.form.dataset.detManual = 1;
  if (r.name === 'k') r.form.dataset.kManual = 1;
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.wprev !== undefined) wordPreview(e.target.form);
  if (e.target.dataset.pset && e.target.type === 'range') { const o = e.target.parentElement.querySelector('output'); if (o) o.textContent = (+e.target.value).toFixed(1); }
});
window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

/* ---------- Premier lancement ---------- */
function startOnboarding() {
  U.onb = { step: 0, lang: (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : navigator.language === 'en-GB' ? 'en-GB' : 'en-US' };
  $('#app').hidden = true;
  renderOnb();
}
function renderOnb() {
  const o = U.onb, L = $('#layer');
  document.documentElement.lang = UIL();
  L.hidden = false;
  let inner;
  if (o.step === 0) {
    inner = `<div class="onb-hero"><div class="logo">${LOGO}</div><h1>${t('welcome')}</h1><p>${t('welcome_sub')}</p></div>
      <div class="onb-langs">${[['fr', 'Français'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)']].map(([k, l]) => `<button class="btn${o.lang === k ? ' primary' : ''}" data-act="onb" data-do="lang" data-v="${k}">${l}</button>`).join('')}</div>
      ${U.lost ? `<div class="card hint" role="alert">${UI('info')}<p>${t('onb_lost')}</p></div>` : ''}
      <button class="btn primary big" data-act="onb" data-do="next">${t('start')}</button>
      <label class="btn ghost onb-bk">${UI('load')}<span>${t('onb_import')}</span><input type="file" accept="application/json,.json" data-import hidden></label>`;
  } else if (o.step === 1) {
    inner = `<form class="onb-form" data-form="onb"><h2>${t('onb_who')}</h2>
      <label class="field"><span>${t('first_name')}</span><input name="name" required maxlength="24" autocomplete="off" value="${esc(o.name || '')}"></label>
      <div class="field"><span>${t('grammar_g')}</span>${seg('g', o.g || 'f', [['f', t('girl')], ['m', t('boy')]])}<small>${t('grammar_help')}</small></div>
      <div class="field"><span>${t('who')}</span>${seg('who', o.who || 'child', [['child', t('child')], ['adult', t('adult')]])}</div>
      <div class="field"><span>${t('level')}</span>${lvlPick(o.lvl || 2)}<small id="lvlHelp">${lvlHelp(o.lvl || 2)}</small></div>
      <button class="btn primary big" type="submit">${t('continue')}</button></form>`;
  } else {
    inner = `<form class="onb-form" data-form="onb"><h2>${t('onb_pin')}</h2><p class="muted">${t('onb_pin_help')}</p>
      <label class="field"><span>${t('pin_new')}</span><input name="a" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_again')}</span><input name="b" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <div class="card hint">${UI('lock')}<p>${t('hold_help')}</p></div>
      <button class="btn primary big" type="submit">${t('lets_go')}</button>
      <button class="btn ghost" type="button" data-act="onb" data-do="nopin">${t('onb_nopin')}</button><small class="muted">${t('onb_nopin_help')}</small></form>`;
  }
  L.innerHTML = `<div class="layer-in l-onb"><div class="onb">${inner}<div class="onb-steps">${[0, 1, 2].map((i) => `<i class="${i === o.step ? 'on' : ''}"></i>`).join('')}</div></div></div>`;
}
function onbAct(el) {
  const d = el.dataset.do;
  if (d === 'lang') { U.onb.lang = el.dataset.v; return renderOnb(); }
  if (d === 'next') { U.onb.step = 1; renderOnb(); }
  if (d === 'nopin') onbFinish(null);
}
function onbSubmit(f) {
  const fd = new FormData(f), o = U.onb;
  if (o.step === 1) {
    o.name = String(fd.get('name')).trim(); o.g = fd.get('g'); o.who = fd.get('who'); o.lvl = +fd.get('lvl');
    if (!o.name) return;
    o.step = 2; return renderOnb();
  }
  if (!/^\d{4}$/.test(fd.get('a')) || fd.get('a') !== fd.get('b')) return toast(t('pin_mismatch'));
  onbFinish(hashPin(fd.get('a')));
}
/* Fin du premier lancement, avec ou sans code (sans code : l'appui long de 2 secondes suffit, un code peut être ajouté dans Sécurité) */
function onbFinish(pin) {
  const o = U.onb;
  const p = newProfile({ name: o.name, g: o.g, who: o.who, lvl: o.lvl, lang: o.lang });
  S = { v: 1, pin, pinOff: !pin, theme: 'auto', profiles: [p], cur: p.id, log: [] };
  save();
  $('#layer').innerHTML = ''; $('#layer').hidden = true; $('#app').hidden = false;
  render();
  /* Appli des stores : l'offre d'essai s'affiche tout de suite (le message « prêt » la cacherait) */
  if (typeof payNeeded === 'function' && payNeeded()) return payFresh();
  toast(t('ready', { n: p.name }));
}
