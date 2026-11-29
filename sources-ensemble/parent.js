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
    <div class="pin-dots" aria-live="polite" aria-label="${t('pin_digits', { n: pinBuf.length })}">${[0, 1, 2, 3].map((i) => `<i class="${i < pinBuf.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="pin-keys">${keys.map((k) => (k === '' ? '<span></span>' : `<button class="pin-k" data-act="pinKey" data-k="${k}" aria-label="${k === 'del' ? t('erase_last') : k}">${k === 'del' ? UI('back') : k}</button>`)).join('')}</div>
    <button class="btn ghost" data-act="closeLayer">${t('cancel')}</button></div>`;
}
function askPin() {
  if (U.layer === 'parent') return;
  pinBuf = '';
  openLayer('pin', pinPad(t('parents'), t('pin_enter')));
}
function pinRefresh() { $('.l-pin').innerHTML = pinPad(t('parents'), Date.now() < pinLockUntil ? t('pin_wait') : t('pin_enter')); }

/* ---------- Espace parents ---------- */
const PSEC = [['kids', 'user'], ['words', 'grid'], ['day', 'day'], ['voice', 'speak'], ['report', 'chart'], ['security', 'shield'], ['lang', 'globe'], ['backup', 'save'], ['about', 'info']];
function openParent() {
  openLayer('parent', parentHTML());
}
function parentHTML() {
  return `<div class="parent">
    <header class="p-head"><h2>${t('parents')}</h2><button class="btn primary" data-act="closeLayer">${UI('home')}<span>${t('back_child')}</span></button></header>
    <nav class="p-nav">${PSEC.map(([k, ic]) => `<button class="p-tab${U.psec === k ? ' on' : ''}" data-act="psec" data-k="${k}">${UI(ic)}<span>${t('ps_' + k)}</span></button>`).join('')}</nav>
    <section class="p-body">${(PVIEW[U.psec] || PVIEW.kids)()}</section></div>`;
}
function renderParent() {
  if (U.layer !== 'parent') return;
  const b = $('.p-body'), y = b ? b.scrollTop : 0, nav = $('.p-nav'), x = nav ? nav.scrollLeft : 0;
  $('.l-parent').innerHTML = parentHTML();
  $('.p-body').scrollTop = y; $('.p-nav').scrollLeft = x;
}
const seg = (name, val, opts) => `<div class="seg">${opts.map(([v, l]) => `<label class="${String(val) === String(v) ? 'on' : ''}"><input type="radio" name="${name}" value="${v}" ${String(val) === String(v) ? 'checked' : ''}>${l}</label>`).join('')}</div>`;
const sw = (name, on, l) => `<label class="switch"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><span class="sw"></span><span>${l}</span></label>`;

const PVIEW = {
  kids() {
    const e = U.editProfile;
    if (e) {
      const p = e === 'new' ? newProfile({ name: '' }) : S.profiles.find((x) => x.id === e);
      return `<form class="card form" data-form="profile">
        <h3>${e === 'new' ? t('add_person') : t('edit_person', { n: esc(p.name) })}</h3>
        <label class="field"><span>${t('first_name')}</span><input name="name" value="${esc(p.name)}" required maxlength="24" autocomplete="off"></label>
        <div class="field"><span>${t('grammar_g')}</span>${seg('g', p.g, [['f', t('girl')], ['m', t('boy')]])}</div>
        <div class="field"><span>${t('who')}</span>${seg('who', p.who, [['child', t('child')], ['adult', t('adult')]])}</div>
        <div class="field"><span>${t('level')}</span>${seg('lvl', p.lvl, [[1, t('lvl1')], [2, t('lvl2')], [3, t('lvl3')]])}<small>${t('level_help')}</small></div>
        <div class="field"><span>${t('grid')}</span>${seg('grid', p.grid, [[4, '4'], [9, '9'], [16, '16'], [25, '25']])}</div>
        <div class="field"><span>${t('tabs_shown')}</span><div class="checks">${TABS.map((x) => `<label class="chk"><input type="checkbox" name="tabs" value="${x}" ${p.tabs.includes(x) ? 'checked' : ''}>${UI(TAB_IC[x])}<span>${t('tab_' + x)}</span></label>`).join('')}</div><small>${t('tabs_help')}</small></div>
        ${sw('auto', p.auto, t('auto'))}${sw('speakWords', p.speakWords, t('speak_words'))}
        <div class="field"><span>${t('color')}</span><div class="swatches">${COLORS.map((c) => `<label style="--c:${c}"><input type="radio" name="color" value="${c}" ${p.color === c ? 'checked' : ''} aria-label="${c}"></label>`).join('')}</div></div>
        <div class="row"><button type="button" class="btn ghost" data-act="pcancel">${t('cancel')}</button><button class="btn primary" type="submit">${t('save')}</button></div>
        ${e !== 'new' && S.profiles.length > 1 ? `<button type="button" class="btn danger" data-act="pdel" data-id="${p.id}">${UI('trash')}<span>${t('delete_person')}</span></button>` : ''}
      </form>`;
    }
    return `<div class="list">${S.profiles.map((p) => `<div class="card prof"><span class="ava big" style="background:${p.color}">${esc(p.name.charAt(0).toUpperCase())}</span><div class="grow"><b>${esc(p.name)}</b><small>${t(p.who)} · ${t('lvl' + p.lvl)} · ${p.grid} ${t('cells')}${p.id === S.cur ? ' · <em>' + t('in_use') + '</em>' : ''}</small></div>${p.id !== S.cur ? `<button class="btn" data-act="puse" data-id="${p.id}">${t('use')}</button>` : ''}<button class="btn ghost" data-act="pedit" data-id="${p.id}">${t('edit')}</button></div>`).join('')}</div>
      <button class="btn" data-act="pedit" data-id="new">${UI('plus')}<span>${t('add_person')}</span></button>`;
  },
  words() {
    const p = P(), cats = CATS.filter((c) => !['start', 'saved', 'mine'].includes(c.id)).map((c) => [c.id, c[UIL()]]).concat([['mine', t('my_words')], ['core', t('core_words')]]);
    if (U.editWord) return wordForm();
    let ids = U.pcat === 'core' ? CORE.map((c) => 'core:' + c.id) : catIds(U.pcat);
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
    return `<p class="muted">${t('words_help')}</p>
      <div class="chips-row">${cats.map(([k, l]) => `<button class="chip${U.pcat === k ? ' on' : ''}" data-act="pcat" data-k="${k}">${esc(l)}</button>`).join('')}</div>
      <div class="wlist">${rows || `<p class="muted">${t('no_words')}</p>`}</div>
      ${U.pcat !== 'core' ? `<button class="btn" data-act="wnew">${UI('plus')}<span>${t('add_word')}</span></button>` : ''}`;
  },
  day() {
    const p = P();
    const rows = p.day.map((it, i) => `<div class="drow"><span class="pic sm">${actPic(it.a)}</span><b class="grow">${esc(actLabel(it.a))}</b>
      <input type="time" value="${esc(it.t || '')}" data-dtime="${i}" aria-label="${t('time')}">
      <label class="ib" title="${t('photo')}">${UI('cam')}<input type="file" accept="image/*" data-photo="act:${it.a}" hidden></label>
      <button class="ib" data-act="dmove" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="${t('up')}">${UI('up')}</button>
      <button class="ib" data-act="dmove" data-i="${i}" data-d="1" ${i < p.day.length - 1 ? '' : 'disabled'} aria-label="${t('down')}">${UI('down')}</button>
      <button class="ib" data-act="ddel" data-i="${i}" aria-label="${t('delete')}">${UI('trash')}</button></div>`).join('');
    return `<p class="muted">${t('day_help')}</p><div class="wlist">${rows || `<p class="muted">${t('day_empty')}</p>`}</div>
      ${U.dayPick ? `<div class="card"><h3>${t('choose_activity')}</h3><div class="act-grid">${Object.keys(ACTIVITIES).map((a) => `<button class="act" data-act="dadd" data-a="${a}"><span class="pic">${actPic(a)}</span><span>${esc(actLabel(a))}</span></button>`).join('')}</div><button class="btn ghost" data-act="dpickClose">${t('cancel')}</button></div>`
        : `<div class="row"><button class="btn" data-act="dpick">${UI('plus')}<span>${t('add_activity')}</span></button><button class="btn ghost" data-act="dreset">${t('day_model')}</button></div>`}`;
  },
  voice() {
    const p = P(), vs = voicesFor(p.lang);
    return `<div class="card form">
      <label class="field"><span>${t('voice')}</span><select data-pset="voice"><option value="">${t('voice_auto')}</option>${vs.map((v) => `<option value="${esc(v.name)}" ${p.voice === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>${vs.length ? '' : `<small>${t('no_voice')}</small>`}</label>
      <label class="field"><span>${t('rate')} <output>${p.rate.toFixed(1)}</output></span><input type="range" min="0.6" max="1.4" step="0.1" value="${p.rate}" data-pset="rate"></label>
      <label class="field"><span>${t('pitch')} <output>${p.pitch.toFixed(1)}</output></span><input type="range" min="0.6" max="1.6" step="0.1" value="${p.pitch}" data-pset="pitch"></label>
      <button class="btn primary" data-act="vtest">${UI('speak')}<span>${t('try_voice')}</span></button></div>
      <div class="card"><h3>${t('loved_voice')}</h3><p class="muted">${t('loved_voice_help')}</p><button class="btn" data-act="psec" data-k="words">${UI('mic')}<span>${t('go_words')}</span></button></div>`;
  },
  report() {
    const pid = P().id, since = Date.now() - 7 * 864e5, L = S.log.filter((l) => l.p === pid && l.t >= since);
    const says = L.filter((l) => ['say', 'core', 'need', 'write'].includes(l.k)), feels = L.filter((l) => l.k === 'feel'), pains = L.filter((l) => l.k === 'pain');
    const top = {}; says.forEach((l) => { top[l.x] = (top[l.x] || 0) + 1; });
    const topL = Object.keys(top).sort((a, b) => top[b] - top[a]).slice(0, 8);
    const em = {}; feels.forEach((l) => { em[l.e] = (em[l.e] || 0) + 1; });
    const df = (ts) => new Date(ts).toLocaleString(UIL() === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const zl = (z) => z ? (UIL() === 'fr' ? BODY[z].fr.w : BODY[z].en.w) : '—';
    return `<div class="report">
      <p class="muted">${t('report_help', { n: esc(P().name) })}</p>
      <div class="stats"><div><b>${says.length}</b><span>${t('st_said')}</span></div><div><b>${feels.length}</b><span>${t('st_feel')}</span></div><div><b>${pains.length}</b><span>${t('st_pain')}</span></div></div>
      <div class="card"><h3>${t('top_said')}</h3>${topL.length ? `<ol class="rlist">${topL.map((x) => `<li><span>${esc(x)}</span><b>${top[x]}</b></li>`).join('')}</ol>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="card"><h3>${t('emotions')}</h3>${Object.keys(em).length ? `<ul class="rlist emo-l">${Object.keys(em).sort((a, b) => em[b] - em[a]).map((id) => `<li><span class="pic xs">${PICTO(id)}</span><span>${esc(label(word(id)))}</span><b>${em[id]}</b></li>`).join('')}</ul>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="card"><h3>${t('pains')}</h3>${pains.length ? `<table class="rtable"><thead><tr><th>${t('when')}</th><th>${t('where')}</th><th>${t('how_much')}</th></tr></thead><tbody>${pains.slice().reverse().map((l) => `<tr><td>${esc(df(l.t))}</td><td>${esc(zl(l.z))}</td><td>${'●'.repeat(l.l || 2)}${'○'.repeat(3 - (l.l || 2))}${l.pk ? ' · ' + esc(PAIN_KIND.find((k) => k.id === l.pk)[UIL()]) : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${t('nothing_yet')}</p>`}</div>
      <div class="row noprint"><button class="btn primary" data-act="rprint">${UI('print')}<span>${t('print')}</span></button><button class="btn danger" data-act="rclear">${UI('trash')}<span>${t('clear_history')}</span></button></div></div>`;
  },
  security() {
    return `<form class="card form" data-form="pin">
      <h3>${t('change_pin')}</h3>
      <label class="field"><span>${t('pin_old')}</span><input name="old" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_new')}</span><input name="a" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_again')}</span><input name="b" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <button class="btn primary" type="submit">${t('save')}</button></form>
      <div class="card"><h3>${t('how_open')}</h3><p class="muted">${t('hold_help')}</p></div>`;
  },
  lang() {
    const p = P();
    return `<div class="card form"><div class="field"><span>${t('lang_of', { n: esc(p.name) })}</span>${seg('plang', p.lang, [['fr', 'Français'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)']])}<small>${t('lang_help')}</small></div>
      <div class="field"><span>${t('theme')}</span>${seg('theme', S.theme || 'auto', [['auto', t('th_auto')], ['light', t('th_light')], ['dark', t('th_dark')]])}</div></div>`;
  },
  backup() {
    return `<div class="card"><h3>${t('export')}</h3><p class="muted">${t('export_help')}</p><button class="btn primary" data-act="bexport">${UI('save')}<span>${t('export')}</span></button></div>
      <div class="card"><h3>${t('import')}</h3><p class="muted">${t('import_help')}</p><label class="btn">${UI('load')}<span>${t('import')}</span><input type="file" accept="application/json,.json" data-import hidden></label></div>`;
  },
  about() {
    return `<div class="card about"><h3>Je Parle avec Toi · Ensemble</h3><p>${t('version')} ${APP_VERSION}</p><p>${t('about_text')}</p>
      <h3>${t('privacy')}</h3><p>${t('privacy_text')}</p><h3>${t('credits')}</h3><p>${t('credits_text')}</p></div>`;
  }
};

/* ---------- Mot ajouté par les parents ---------- */
const DET_FR = {
  noun: [['du', { g: 'm', a: 'part' }], ['de la', { g: 'f', a: 'part' }], ['des', { g: 'm', a: 'part', pl: 1 }], ['un', { g: 'm', a: 'ind' }], ['une', { g: 'f', a: 'ind' }], ['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }], ['les', { g: 'm', a: 'def', pl: 1 }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }], ['mes', { g: 'm', a: 'poss', pl: 1 }]],
  person: [['prénom', { g: 'f', a: 'name' }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }], ['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }]],
  place: [['le', { g: 'm', a: 'def' }], ['la', { g: 'f', a: 'def' }], ['les', { g: 'm', a: 'def', pl: 1 }], ['mon', { g: 'm', a: 'poss' }], ['ma', { g: 'f', a: 'poss' }]]
};
const DET_EN = {
  noun: [['some', { t: 'mass' }], ['a / an', { t: 'count' }], ['the', { t: 'the' }], ['my', { t: 'my' }]],
  person: [['name', { t: 'name' }], ['my', { t: 'my' }], ['the', { t: 'the' }]],
  place: [['the', { t: 'the' }], ['my', { t: 'my' }], ['—', { t: 'none' }]]
};
const CAT_KIND = { food: 'food', do: 'verb', things: 'thing', people: 'person', places: 'place', feel: 'feel', talk: 'social', mine: 'thing' };
const detGroup = (k) => (k === 'person' ? 'person' : k === 'place' ? 'place' : ['food', 'thing'].includes(k) ? 'noun' : null);
function wordForm() {
  const cat = U.pcat === 'core' ? 'mine' : U.pcat, k = CAT_KIND[cat], grp = detGroup(k), fr = LANG() === 'fr';
  const dets = grp ? (fr ? DET_FR : DET_EN)[grp] : [];
  return `<form class="card form" data-form="word"><h3>${t('add_word')}</h3>
    <label class="field"><span>${t(k === 'verb' ? 'word_verb' : k === 'social' ? 'word_phrase' : 'word_label')}</span><input name="w" required maxlength="40" autocomplete="off" data-wprev></label>
    <label class="field"><span>${t('category')}</span><select name="cat">${CATS.filter((c) => !['start', 'saved'].includes(c.id)).map((c) => `<option value="${c.id}" ${c.id === cat ? 'selected' : ''}>${esc(c[UIL()])}</option>`).join('')}</select></label>
    ${dets.length ? `<div class="field"><span>${t('how_say')}</span>${seg('det', 0, dets.map((d, i) => [i, d[0]]))}<small id="wPrev"></small></div>` : ''}
    <label class="field"><span>${t('photo_opt')}</span><input type="file" accept="image/*" name="photo"></label>
    <div class="row"><button type="button" class="btn ghost" data-act="wcancel">${t('cancel')}</button><button class="btn primary" type="submit">${t('save')}</button></div>
    <small class="muted">${t('add_word_help')}</small></form>`;
}
function wordPreview(form) {
  const el = $('#wPrev', form); if (!el) return;
  const w = buildCustom(form); if (!w) { el.textContent = ''; return; }
  const st = w.k === 'person' ? 'where' : 'want';
  el.textContent = t('example') + ' ' + GRAMMAR.compose([{ t: 'st', id: st }, { t: 'w', w }], LANG(), { g: P().g });
}
function buildCustom(form) {
  const fd = new FormData(form), lbl = String(fd.get('w') || '').trim(), cat = fd.get('cat') || 'mine', k = CAT_KIND[cat] || 'thing', fr = LANG() === 'fr';
  if (!lbl) return null;
  const grp = detGroup(k), det = grp ? (fr ? DET_FR : DET_EN)[grp][+fd.get('det') || 0][1] : {};
  let d;
  if (k === 'verb') d = fr ? { inf: lbl, w: lbl } : { v: lbl, w: lbl };
  else if (k === 'feel') d = fr ? { m: lbl } : { w: lbl };
  else if (k === 'social') d = { p: lbl, w: lbl };
  else d = Object.assign({ w: lbl }, det);
  return { id: 'u_' + Date.now().toString(36), custom: 1, cat, k, ic: 'etoile', [fr ? 'fr' : 'en']: d };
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
async function setMedia(id, kind, blob) {
  const p = P(), key = (kind === 'photo' ? 'ph:' : 'vo:') + p.id + ':' + id;
  p.media[id] = p.media[id] || {};
  if (URLS[key]) URL.revokeObjectURL(URLS[key]);
  if (blob) { await IDB.put(key, blob); URLS[key] = URL.createObjectURL(blob); p.media[id][kind] = key; }
  else { await IDB.del(key).catch(() => {}); delete URLS[key]; delete p.media[id][kind]; }
  save();
}
async function toggleRecord(id) {
  if (U.recorder && U.recorder.state === 'recording') { U.recorder.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast(t('no_rec'));
  if (!S.micOk && !(await ask(t('mic_why'), t('continue')))) return;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast(t('mic_denied')); }
  S.micOk = 1; save();
  const rec = new MediaRecorder(stream), chunks = [];
  rec.ondataavailable = (e) => chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((x) => x.stop());
    clearTimeout(U.recT); U.recFor = null; U.recorder = null;
    if (chunks.length) { await setMedia(id, 'voice', new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); toast(t('rec_saved')); }
    renderParent();
  };
  U.recorder = rec; U.recFor = id;
  rec.start();
  U.recT = setTimeout(() => rec.state === 'recording' && rec.stop(), 8000);
  renderParent();
}

/* ---------- Sauvegarde ---------- */
const toDataURL = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
async function exportAll() {
  const media = {};
  for (const p of S.profiles) for (const m of Object.values(p.media || {})) for (const k of [m.photo, m.voice]) if (k) { const b = await IDB.get(k).catch(() => null); if (b) media[k] = await toDataURL(b); }
  const blob = new Blob([JSON.stringify({ app: 'ensemble', v: APP_VERSION, date: new Date().toISOString(), state: Object.assign({}, S, { pin: S.pin }), media })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'ensemble-sauvegarde-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(t('exported'));
}
async function importAll(file) {
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'ensemble' || !j.state || !j.state.profiles) throw new Error('format');
    if (!(await ask(t('import_confirm'), t('import')))) return;
    for (const [k, d] of Object.entries(j.media || {})) { const b = await (await fetch(d)).blob(); await IDB.put(k, b); }
    S = j.state; save();
    await loadMedia();
    toast(t('imported')); renderParent();
  } catch (e) { toast(t('import_bad')); }
}

/* ---------- Actions de l'espace parents ---------- */
window.PACT = {
  pinKey: (el) => {
    if (Date.now() < pinLockUntil) return pinRefresh();
    const k = el.dataset.k;
    if (k === 'del') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
    if (pinBuf.length === 4) {
      if (hashPin(pinBuf) === S.pin) { pinBuf = ''; pinFails = 0; return openParent(); }
      pinFails++; pinBuf = ''; buzz([60, 40, 60]);
      if (pinFails >= 5) { pinLockUntil = Date.now() + 30000; pinFails = 0; }
      pinRefresh(); $('.pin-dots').classList.add('shake'); return;
    }
    pinRefresh();
  },
  psec: (el) => { U.psec = el.dataset.k; U.editProfile = null; U.editWord = null; U.dayPick = false; renderParent(); $('.p-body').scrollTop = 0; },
  pedit: (el) => { U.editProfile = el.dataset.id; renderParent(); },
  pcancel: () => { U.editProfile = null; renderParent(); },
  puse: (el) => { S.cur = el.dataset.id; U.toks = []; U.cat = 'start'; save(); renderParent(); toast(t('now_using', { n: P().name })); },
  pdel: async (el) => {
    const p = S.profiles.find((x) => x.id === el.dataset.id);
    if (!p || !(await ask(t('delete_confirm', { n: p.name }), t('delete')))) return;
    S.profiles = S.profiles.filter((x) => x !== p);
    if (S.cur === p.id) S.cur = S.profiles[0].id;
    U.editProfile = null; save(); renderParent();
  },
  pcat: (el) => { U.pcat = el.dataset.k; renderParent(); },
  whide: (el) => { const h = P().hidden; if (h[el.dataset.id]) delete h[el.dataset.id]; else h[el.dataset.id] = 1; save(); renderParent(); },
  wphotoDel: async (el) => { await setMedia(el.dataset.id, 'photo', null); renderParent(); },
  wvoiceDel: async (el) => { await setMedia(el.dataset.id, 'voice', null); renderParent(); },
  wrec: (el) => toggleRecord(el.dataset.id),
  wplay: (el) => say('x', { audio: media(el.dataset.id).voice }),
  wdel: async (el) => { const p = P(); if (!(await ask(t('delete_word'), t('delete')))) return; p.custom = p.custom.filter((c) => c.id !== el.dataset.id); save(); renderParent(); },
  wnew: () => { U.editWord = 'new'; renderParent(); },
  wcancel: () => { U.editWord = null; renderParent(); },
  dpick: () => { U.dayPick = true; renderParent(); },
  dpickClose: () => { U.dayPick = false; renderParent(); },
  dadd: (el) => { P().day.push({ a: el.dataset.a, t: '' }); U.dayPick = false; save(); renderParent(); },
  dmove: (el) => { const d = P().day, i = +el.dataset.i, j = i + +el.dataset.d; [d[i], d[j]] = [d[j], d[i]]; P().dayDone = { d: '', i: [] }; save(); renderParent(); },
  ddel: (el) => { P().day.splice(+el.dataset.i, 1); P().dayDone = { d: '', i: [] }; save(); renderParent(); },
  dreset: async () => { if (!(await ask(t('day_model_confirm'), t('day_model')))) return; P().day = DEFAULT_DAY.map(([a, x]) => ({ a, t: x })); P().dayDone = { d: '', i: [] }; save(); renderParent(); },
  vtest: () => say(t('voice_sample', { n: P().name })),
  rprint: () => { document.body.classList.add('printing'); window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); },
  rclear: async () => { if (!(await ask(t('clear_confirm'), t('clear_history')))) return; const pid = P().id; S.log = S.log.filter((l) => l.p !== pid); save(); renderParent(); },
  bexport: () => exportAll(),
  onb: (el) => onbAct(el)
};

window.PFORM = {
  profile(f) {
    const fd = new FormData(f), e = U.editProfile;
    const tabs = fd.getAll('tabs').slice(0, 5);
    const o = { name: String(fd.get('name')).trim(), g: fd.get('g'), who: fd.get('who'), lvl: +fd.get('lvl'), grid: +fd.get('grid'), tabs: tabs.length ? tabs : ['talk'], auto: !!fd.get('auto'), speakWords: !!fd.get('speakWords'), color: fd.get('color') || COLORS[0] };
    if (!o.name) return;
    if (e === 'new') { const p = newProfile(Object.assign({ lang: P().lang }, o)); p.grid = o.grid; S.profiles.push(p); }
    else Object.assign(S.profiles.find((x) => x.id === e), o);
    if (fd.getAll('tabs').length > 5) toast(t('tabs_max'));
    U.editProfile = null; save(); renderParent(); toast(t('saved'));
  },
  async word(f) {
    const w = buildCustom(f);
    if (!w) return;
    const file = f.photo && f.photo.files[0];
    P().custom.push(w);
    if (file) { try { await setMedia(w.id, 'photo', await shrink(file)); } catch (e) { toast(t('photo_bad')); } }
    U.editWord = null; U.pcat = w.cat; save(); renderParent(); toast(t('word_added'));
  },
  pin(f) {
    const fd = new FormData(f);
    if (hashPin(fd.get('old')) !== S.pin) return toast(t('pin_wrong'));
    if (!/^\d{4}$/.test(fd.get('a')) || fd.get('a') !== fd.get('b')) return toast(t('pin_mismatch'));
    S.pin = hashPin(fd.get('a')); save(); f.reset(); toast(t('pin_changed'));
  },
  onb(f) { onbSubmit(f); }
};

/* Réglages qui s'appliquent tout de suite (listes, curseurs, choix) */
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.photo !== undefined && el.files && el.files[0]) {
    try { await setMedia(el.dataset.photo, 'photo', await shrink(el.files[0])); toast(t('photo_saved')); } catch (x) { toast(t('photo_bad')); }
    return renderParent();
  }
  if (el.dataset.import !== undefined && el.files && el.files[0]) return importAll(el.files[0]);
  if (el.dataset.dtime !== undefined) { P().day[+el.dataset.dtime].t = el.value; save(); return; }
  if (el.dataset.pset) { const k = el.dataset.pset; P()[k] = k === 'voice' ? el.value : +el.value; save(); const o = el.parentElement.querySelector('output'); if (o) o.textContent = (+el.value).toFixed(1); return; }
  if (el.name === 'plang' && U.layer === 'parent') { P().lang = el.value; U.toks = []; save(); return renderParent(); }
  if (el.name === 'theme' && U.layer === 'parent') { S.theme = el.value; save(); applyTheme(); return renderParent(); }
  const sg = el.closest('.seg'); if (sg && el.type === 'radio') $$('label', sg).forEach((l) => l.classList.toggle('on', l.contains(el)));
  if (el.form && el.form.dataset.form === 'word') wordPreview(el.form);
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
      <button class="btn primary big" data-act="onb" data-do="next">${t('start')}</button>`;
  } else if (o.step === 1) {
    inner = `<form class="onb-form" data-form="onb"><h2>${t('onb_who')}</h2>
      <label class="field"><span>${t('first_name')}</span><input name="name" required maxlength="24" autocomplete="off" value="${esc(o.name || '')}"></label>
      <div class="field"><span>${t('grammar_g')}</span>${seg('g', o.g || 'f', [['f', t('girl')], ['m', t('boy')]])}<small>${t('grammar_help')}</small></div>
      <div class="field"><span>${t('who')}</span>${seg('who', o.who || 'child', [['child', t('child')], ['adult', t('adult')]])}</div>
      <div class="field"><span>${t('level')}</span>${seg('lvl', o.lvl || 2, [[1, t('lvl1')], [2, t('lvl2')], [3, t('lvl3')]])}<small>${t('level_help')}</small></div>
      <button class="btn primary big" type="submit">${t('continue')}</button></form>`;
  } else {
    inner = `<form class="onb-form" data-form="onb"><h2>${t('onb_pin')}</h2><p class="muted">${t('onb_pin_help')}</p>
      <label class="field"><span>${t('pin_new')}</span><input name="a" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <label class="field"><span>${t('pin_again')}</span><input name="b" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
      <div class="card hint">${UI('lock')}<p>${t('hold_help')}</p></div>
      <button class="btn primary big" type="submit">${t('lets_go')}</button></form>`;
  }
  L.innerHTML = `<div class="layer-in l-onb"><div class="onb">${inner}<div class="onb-steps">${[0, 1, 2].map((i) => `<i class="${i === o.step ? 'on' : ''}"></i>`).join('')}</div></div></div>`;
}
function onbAct(el) {
  const d = el.dataset.do;
  if (d === 'lang') { U.onb.lang = el.dataset.v; return renderOnb(); }
  if (d === 'next') { U.onb.step = 1; renderOnb(); }
}
function onbSubmit(f) {
  const fd = new FormData(f), o = U.onb;
  if (o.step === 1) {
    o.name = String(fd.get('name')).trim(); o.g = fd.get('g'); o.who = fd.get('who'); o.lvl = +fd.get('lvl');
    if (!o.name) return;
    o.step = 2; return renderOnb();
  }
  if (!/^\d{4}$/.test(fd.get('a')) || fd.get('a') !== fd.get('b')) return toast(t('pin_mismatch'));
  const p = newProfile({ name: o.name, g: o.g, who: o.who, lvl: o.lvl, lang: o.lang });
  if (o.who === 'adult') { p.tabs = ['talk', 'write', 'body', 'feel', 'together']; p.speakWords = false; }
  S = { v: 1, pin: hashPin(fd.get('a')), theme: 'auto', profiles: [p], cur: p.id, log: [] };
  save();
  $('#layer').innerHTML = ''; $('#layer').hidden = true; $('#app').hidden = false;
  render();
  toast(t('ready', { n: p.name }));
}
