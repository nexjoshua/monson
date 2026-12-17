/* My avatar: height and weight first, tape measurements optional. Nothing here is needed to shop. */
(function () {
  const M = MONSON, { $, $$, esc, store } = App, had = App.body.get(), st = Object.assign({ who: 'l3', tone: '', height: 170, weight: 62 }, had || {}); delete st.m;
  const unit = store.get('units', { len: 'cm', wt: 'kg' }), IN = 2.54, LB = 2.20462;
  const fits = () => { const o = store.get('outfit.2', null); return o && ['top', 'bottom', 'shoes'].every(s => o[s] && M.byId[o[s][0]] && Doll.fits(M.byId[o[s][0]], st.who)) ? o : Doll.defaults(st.who); };
  const len = v => unit.len === 'cm' ? Math.round(v) : +(v / IN).toFixed(1), wt = v => unit.wt === 'kg' ? Math.round(v) : Math.round(v * LB), LIM = { height: [145, 195], weight: [40, 120], chest: [60, 150], waist: [50, 150], hips: [60, 160] };
  let doll, saved = !!had;
  const seg = (k, a) => `<span class="seg" role="group" aria-label="${k === 'len' ? 'Length' : 'Weight'} unit">${a.map(u => `<button type="button" data-u="${k}:${u}" aria-pressed="${unit[k] === u}">${u}</button>`).join('')}</span>`;
  function draw() {
    const est = MonSonRules.measure({ ...st, chest: 0, waist: 0, hips: 0 }), n = (k, t, v, u) => `<label class="field">${t}<span class="withunit"><input type="number" inputmode="decimal" step="any" data-k="${k}" value="${v}"><i>${u}</i></span><span class="err" data-e="${k}"></span></label>`;
    $('#av').innerHTML = `<div class="av-fig"><div></div></div><form class="av-form" id="avf" novalidate><h1>My avatar</h1><p class="lead">Set it up once, then every piece shows your size and you can try on your bag. You can shop without one.</p>
      <div><h3>Who looks most like you?</h3><div class="people">${Object.entries(Doll.PEOPLE).map(([k, p]) => `<button type="button" data-who="${k}" aria-pressed="${k === st.who}">${Doll.face(k)}${p.name}</button>`).join('')}</div></div>
      <div><h3>Skin tone</h3><div class="tones" role="group" aria-label="Skin tone">${Doll.TONES.map(([v, t]) => `<button type="button" data-tone="${v}" aria-pressed="${v === st.tone}" title="${t}" aria-label="${t}" style="--c:rgb(${v || Doll.PEOPLE[st.who].skin.join(',')})"></button>`).join('')}</div></div>
      <div class="av-row"><h3>Height and weight</h3>${seg('len', ['cm', 'in'])}${seg('wt', ['kg', 'lb'])}</div>
      <div class="two">${n('height', 'Height', len(st.height), unit.len)}${n('weight', 'Weight', wt(st.weight), unit.wt)}</div>
      <div><h3>Tape measurements <span class="opt-l">optional</span></h3><p class="mute">Leave these empty and we estimate them. Your own numbers give better size advice.</p></div>
      <div class="three">${[['chest', 'Chest'], ['waist', 'Waist'], ['hips', 'Hips']].map(([k, t]) => `<label class="field">${t}<span class="withunit"><input type="number" inputmode="decimal" step="any" data-k="${k}" placeholder="${len(est[k])}" value="${st[k] ? len(st[k]) : ''}"><i>${unit.len}</i></span><small data-tag="${k}">${st[k] ? 'Your number' : 'Estimated'}</small><span class="err" data-e="${k}"></span></label>`).join('')}</div>
      <details class="guide"><summary>How to measure</summary><ul><li><b>Chest:</b> around the fullest part, tape level, arms down.</li><li><b>Waist:</b> around the narrowest part, above the hip bones, breathing normally.</li><li><b>Hips:</b> around the widest part, feet together.</li></ul><p>Keep the tape snug but not tight. Measure over thin clothes.</p></details>
      <p class="mute">We use these only to pick your size and draw your avatar. They stay in this browser.</p>
      <div class="av-acts"><button class="btn cobalt">${saved ? 'Save avatar' : 'Create avatar'}</button><a class="btn line" href="studio.html">Open the fitting room</a>${saved ? '<button type="button" class="text-link" id="del">Delete my avatar</button>' : ''}</div></form>`;
    doll = Doll.make($('.av-fig>div')); look();
  }
  const look = () => doll.set({ ...st, ...fits(), real: true, anySize: true });
  function read() { let ok = true; $$('[data-k]').forEach(i => { const k = i.dataset.k, e = $(`[data-e="${k}"]`); e.textContent = ''; i.setAttribute('aria-invalid', false); if (i.value === '' && !['height', 'weight'].includes(k)) { st[k] = undefined; return; } const raw = +i.value, v = k === 'weight' ? (unit.wt === 'kg' ? raw : raw / LB) : (unit.len === 'cm' ? raw : raw * IN), [a, b] = LIM[k], f = k === 'weight' ? wt : len; if (i.value === '' || !(v >= a - .6 && v <= b + .6)) { ok = false; e.textContent = `Use ${f(a)} to ${f(b)}`; i.setAttribute('aria-invalid', true); } else st[k] = Math.abs((st[k] || 0) - v) < .5 && f(st[k]) === raw ? st[k] : Math.round(v); }); return ok; }
  $('#av').addEventListener('input', () => { if (!read()) return; look(); const m = MonSonRules.measure({ ...st, chest: 0, waist: 0, hips: 0 }); ['chest', 'waist', 'hips'].forEach(k => { $(`[data-k="${k}"]`).placeholder = len(m[k]); $(`[data-tag="${k}"]`).textContent = st[k] ? 'Your number' : 'Estimated'; }); });
  $('#av').addEventListener('click', e => { const q = s => e.target.closest(s); let b; const back = s => { const x = $(s); if (x) x.focus(); };
    if (b = q('[data-who]')) { const p = Doll.PEOPLE[b.dataset.who]; st.who = b.dataset.who; if (!saved) { st.height = p.height; st.weight = p.weight; } draw(); back(`[data-who="${st.who}"]`); }
    else if (b = q('[data-tone]')) { st.tone = b.dataset.tone; draw(); back(`[data-tone="${st.tone}"]`); }
    else if (b = q('[data-u]')) { if (!read()) return; const [k, u] = b.dataset.u.split(':'); unit[k] = u; store.set('units', unit); draw(); back(`[data-u="${k}:${u}"]`); }
    else if (q('#del')) { if (!q('#del').dataset.sure) { q('#del').dataset.sure = 1; $('#del').textContent = 'Tap again to delete your avatar and measurements'; return; } ['body', 'outfit.2'].forEach(k => { try { localStorage.removeItem('monson.' + k); } catch (x) { } }); for (const k in st) delete st[k]; Object.assign(st, { who: 'l3', tone: '', height: 170, weight: 62 }); saved = false; draw(); App.toast('Avatar deleted'); } });
  $('#av').addEventListener('submit', e => { e.preventDefault(); if (!read()) { const x = $('[aria-invalid=true]'); if (x) x.focus(); return; } App.body.set(st); saved = true; draw(); list(); App.toast('Avatar saved', ['studio.html', 'Fitting room']); });

  function list() {
    const l = store.get('saved', []).filter(o => ['top', 'bottom', 'shoes'].every(s => o[s] && M.byId[o[s][0]])), box = $('#savedList');
    if (!l.length) { box.innerHTML = '<div class="empty" style="padding-top:0"><p>Outfits you save in the fitting room stay here, so you can come back to them.</p><a class="btn" href="studio.html">Open the fitting room</a></div>'; return; }
    box.innerHTML = `<div class="saved">${l.map((o, i) => `<article><div class="sv-fig"><div></div></div><b>${esc(M.byId[o.top[0]].name)}</b><small>with ${esc(M.byId[o.bottom[0]].name.toLowerCase())}</small><strong class="num">${M.peso(['top', 'bottom', 'shoes'].reduce((t, s) => t + M.byId[o[s][0]].price, 0))}</strong><div><a class="text-link" href="studio.html?wear=${['top', 'bottom', 'shoes'].map(s => o[s].join(':')).join(',')}">Wear it</a><button class="text-link" data-rm="${i}">Remove</button></div></article>`).join('')}</div>`;
    $$('.sv-fig>div', box).forEach((x, i) => Doll.make(x).set({ ...l[i], anySize: true })); box.onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { l.splice(+b.dataset.rm, 1); store.set('saved', l); list(); } };
  }
  draw(); list();
})();
