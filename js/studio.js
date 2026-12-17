(function () {
  const M = MONSON, { $, $$, esc, params, bag } = App;
  const saved = App.body.get() || {}, st = { who: saved.who || 'l3', tone: saved.tone || '', height: saved.height || 170, weight: saved.weight || 62, chest: saved.chest, waist: saved.waist, hips: saved.hips };
  let fits = [Object.assign(Doll.defaults(st.who), App.store.get('outfit.2', null) || {})], on = 0, tab = 'wear', cat = 'full';
  const dolls = [], size = p => App.advice(p) ? App.advice(p).best.size : App.defaultSize(p), cur = () => fits[on];
  const save = () => { App.body.set(st); App.store.set('outfit.2', cur()); };
  function sized(o) { for (const s of ['top', 'bottom', 'shoes']) if (o[s] && !M.byId[o[s][0]].sizes.includes(o[s][2])) o[s][2] = size(M.byId[o[s][0]]); return o; }
  const legal = o => { const d = Doll.defaults(st.who); for (const s of ['top', 'bottom', 'shoes']) if (!o[s] || !M.byId[o[s][0]] || !Doll.fits(M.byId[o[s][0]], st.who)) o[s] = d[s]; return sized(o); };

  /* what the link asked for */
  save();
  if (params.get('look')) { const l = M.looks.find(x => x.id === params.get('look')); if (l) { if (!saved.who) { Object.assign(st, { who: l.body.who, height: l.body.height, weight: l.body.weight }); } l.items.forEach(([i, c]) => cur()[M.byId[i].slot] = [i, c]); cat = M.byId[l.items[0][0]].cat; } }
  if (params.get('wear')) params.get('wear').split(',').forEach(w => { const [i, c, z] = w.split(':'), p = M.byId[i]; if (!p || !p.slot || !M.canTry(p)) return; if (!Doll.fits(p, st.who)) { const who = p.only === 'f' ? 'l6' : 'l3', q = Doll.PEOPLE[who]; Object.assign(st, { who, height: q.height, weight: q.weight }); } cur()[p.slot] = [i, M.color(p, c).key, z]; cat = p.cat; });
  save(); legal(cur());
  /* opened from the bag: nothing in the bag changes until the shopper confirms */
  const fromBag = params.get('bag') ? (params.get('wear') || '').split(',').map(w => w.split(':')) : null;

  function stage() {
    const R = $('#rooms'); R.className = 'rooms' + (fits.length > 1 ? ' two' : '');
    while (dolls.length < fits.length) { const s = document.createElement('div'), i = dolls.length; s.className = 'seat'; s.innerHTML = `<div class="tag"><b>${'AB'[i]}</b><button class="btn sm" data-keep="${i}">Keep ${'AB'[i]}</button></div><div></div>`; R.append(s); s.addEventListener('click', e => { if (fits.length > 1 && !e.target.closest('[data-keep]') && on !== i) { on = i; draw(); } }); dolls.push({ seat: s, d: Doll.make(s.lastElementChild) }); if (!i) film(dolls[0].d.el); }
    dolls.forEach((x, i) => { x.seat.hidden = i >= fits.length; x.seat.style.display = i >= fits.length ? 'none' : ''; x.seat.classList.toggle('on', i === on); if (fits[i]) x.d.set({ ...st, ...fits[i], real: true }); });
    $('#ruler').innerHTML = Array.from({ length: 20 }, (_, i) => `<i style="bottom:${(2 + i * 10 / 2.05).toFixed(2)}%"></i>`).join('') + `<span style="bottom:${(2 + st.height / 2.05).toFixed(1)}%">${st.height} cm</span>`;
    $('#who').innerHTML = `<strong>${Doll.PEOPLE[st.who].name}</strong>${st.height} cm, ${st.weight} kg<small id="mixed"${$('#mixed') && !$('#mixed').hidden ? '' : ' hidden'}>Mixed outfit, put together from separate photos</small>`; $('#cmp').setAttribute('aria-pressed', fits.length > 1); $('#cmp').textContent = fits.length > 1 ? 'Stop comparing' : 'Compare two';
  }
  /* outfits with film clips get the move buttons */
  function film(el) {
    const bar = $('#moves'), l = Live.make(el, m => bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.move === m)));
    bar.innerHTML = Live.MOVES.map(([k, t]) => `<button data-move="${k}" aria-pressed="${k === 'stand'}">${t}</button>`).join(''); bar.onclick = e => { const b = e.target.closest('[data-move]'); if (b) l.play(b.dataset.move); };
    const check = (photo, kx) => { const f = fits.length === 1 && M.full.find(x => x.pic === photo); bar.hidden = !(f && f.live); l.use(bar.hidden ? '' : photo, kx); };
    el.addEventListener('drawn', e => { $('#mixed').hidden = !!e.detail.photo; check(e.detail.photo, e.detail.kx); });
  }
  function note(p, z) {
    const a = App.advice(p); if (!a) return p.cat === 'shoes' ? 'Shoes run true to size.' : ''; const r = a.at(z), bad = Object.entries(r.notes).map(([k, n]) => `${k}: ${MonSonRules.word[n].toLowerCase()}`).join(', ');
    return `<strong>${z === a.best.size ? (a.stretch ? `${z} is the largest they make.` : `${z} is your size.`) : `We suggest ${a.best.size}.`}</strong> ${bad[0].toUpperCase() + bad.slice(1)}.`;
  }
  const kinds = () => `<div class="chips" role="group" aria-label="Kind">${[['full', 'Full outfits'], ...M.cats.slice(1, 5)].map(([k, t]) => `<button class="chip" data-cat="${k}" aria-pressed="${k === cat}">${t}</button>`).join('')}</div>`;
  /* outfits photographed head to toe, the current person first */
  function fulls() {
    const now = Doll.photoOf({ who: st.who, ...cur() }), l = M.full.map((f, i) => [f, i]).sort((a, b) => (b[0].who === st.who) - (a[0].who === st.who) || b[0].live - a[0].live);
    $('#pane').innerHTML = kinds() + `<p class="mute" style="margin-top:14px">Tap one to see it full size. Then swap any piece under Tops, Jackets, Bottoms or Shoes.</p><div class="pick fulls">${l.map(([f, i]) => `<button class="pk" data-full="${i}" aria-pressed="${f === now}"><span class="im"><img loading="lazy" src="assets/img/looks/${f.pic}.webp" alt="">${f.live ? '<em>Moves</em>' : ''}</span><b>${Doll.PEOPLE[f.who].name}</b><small>${esc(M.byId[f.top[0]].name)}</small></button>`).join('')}</div>`;
  }
  function wear() {
    if (cat === 'full') return fulls();
    const slot = { tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'shoes' }[cat], [id, c, z] = cur()[slot], p = M.byId[id], all = M.shop.filter(x => x.cat === cat), can = all.filter(x => Doll.fits(x, st.who)), no = all.filter(x => !M.canTry(x)), other = all.length - can.length - no.length;
    $('#pane').innerHTML = `${kinds()}
      <div class="cur"><div class="r"><h2>${esc(p.name)}</h2><strong class="num">${M.peso(p.price)}</strong></div>${p.colors.length > 1 ? App.swatches(p, c, true) : ''}<div class="sizes" role="group" aria-label="Size">${p.sizes.map(s => `<button data-z="${s}" aria-pressed="${s === z}" class="${App.advice(p) && App.advice(p).best.size === s ? 'rec' : ''}">${s}</button>`).join('')}</div><p>${note(p, z)} ${p.fitText ? esc(p.fitText) : ''} <a class="text-link" href="product.html?id=${id}&color=${c}">See details</a></p><button class="btn sm line" data-less>Find similar for less</button></div>
      <div class="pick">${can.map(x => tile(x, x.id === id)).join('')}</div>
      ${other ? `<p class="mute" style="margin-top:20px">${other} more ${other > 1 ? 'are' : 'is'} cut for ${Doll.PEOPLE[st.who].f ? 'men' : 'women'}. Change the avatar to see ${other > 1 ? 'them' : 'it'}.</p>` : ''}
      ${no.length ? `<div class="photo-only"><h3>See these in photos</h3><p>The photos hide part of the piece, so the models cannot wear them yet.</p><div class="pick">${no.map(x => `<a class="pk" href="product.html?id=${x.id}"><span class="im${x.cover ? ' fullpic' : ''}"><img loading="lazy" src="${M.img(x)}" alt=""></span><b>${esc(x.name)}</b><small class="num">${M.peso(x.price)}</small></a>`).join('')}</div></div>` : ''}`;
  }
  const tile = (x, sel) => `<button class="pk" data-wear="${x.id}" aria-pressed="${sel}"><span class="im${x.cover ? ' fullpic' : ''}"><img loading="lazy" src="${M.img(x, sel ? cur()[x.slot][1] : undefined)}" alt=""></span><b>${esc(x.name)}</b><small class="num">${M.peso(x.price)}</small></button>`;
  function me() {
    const m = MonSonRules.measure(st);
    $('#pane').innerHTML = `<h3>Who looks most like you?</h3><div class="people" role="group" aria-label="Model">${Object.entries(Doll.PEOPLE).map(([k, p]) => `<button data-who="${k}" aria-pressed="${k === st.who}">${Doll.face(k)}${p.name}</button>`).join('')}</div>
      <div class="sl"><label class="r" for="h"><span>Height</span><span class="num" id="hv">${st.height} cm</span></label><input type="range" id="h" min="145" max="195" value="${st.height}"></div>
      <div class="sl"><label class="r" for="w"><span>Weight</span><span class="num" id="wv">${st.weight} kg</span></label><input type="range" id="w" min="40" max="120" value="${st.weight}"></div>
      <h3>Skin tone</h3><div class="tones" role="group" aria-label="Skin tone">${Doll.TONES.map(([v, n]) => `<button data-tone="${v}" aria-pressed="${v === st.tone}" title="${n}" aria-label="${n}" style="--c:rgb(${v || Doll.PEOPLE[st.who].skin.join(',')})"></button>`).join('')}</div>
      <h3>Measurements</h3><p class="mute">We estimate these from your height and weight. If you have a tape, type the real ones in centimetres. <a class="text-link" href="avatar.html">Inches, pounds and how to measure</a></p><div class="own">${[['chest', 'Chest'], ['waist', 'Waist'], ['hips', 'Hips']].map(([k, t]) => `<label class="field">${t}<input type="number" inputmode="numeric" min="50" max="170" data-m="${k}" placeholder="${m[k]}" value="${st[k] || ''}"></label>`).join('')}</div>`;
  }
  function foot() { const o = cur(), ps = ['top', 'bottom', 'shoes'].map(s => M.byId[o[s][0]]); $('#foot').innerHTML = `<strong class="num">${M.peso(ps.reduce((t, p) => t + p.price, 0))}</strong><small>${fits.length > 1 ? `Outfit ${'AB'[on]}, ` : ''}3 pieces</small><button class="btn cobalt" id="addAll">${fromBag ? 'Update my bag' : 'Add outfit'}</button>`; }
  function draw(keep) { const y = $('#pane').scrollTop; stage(); $$('[data-tab]').forEach(t => { t.setAttribute('aria-selected', t.dataset.tab === tab); t.tabIndex = t.dataset.tab === tab ? 0 : -1; }); $('#pane').setAttribute('aria-labelledby', 't-' + tab); tab === 'wear' ? wear() : keep || me(); foot(); if (innerWidth > 900) $('#pane').scrollTop = y; }
  const refocus = s => { const e = $(s); if (e) e.focus({ preventScroll: true }); };
  const resize = () => fits.forEach(o => ['top', 'bottom', 'shoes'].forEach(s => { const a = App.advice(M.byId[o[s][0]]); if (a) o[s][2] = a.best.size; }));

  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b; const slot = { tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'shoes' }[cat];
    if (b = q('[data-tab]')) { tab = b.dataset.tab; $('#pane').scrollTop = 0; draw(); refocus('#t-' + tab); }
    else if (b = q('[data-cat]')) { cat = b.dataset.cat; $('#pane').scrollTop = 0; draw(); refocus(`[data-cat="${cat}"]`); }
    else if (b = q('[data-full]')) { const f = M.full[b.dataset.full], p = Doll.PEOPLE[f.who]; if (f.who !== st.who) Object.assign(st, { who: f.who, height: p.height, weight: p.weight, chest: undefined, waist: undefined, hips: undefined }); Object.assign(cur(), { top: [...f.top], bottom: [...f.bottom], shoes: [...f.shoes] }); save(); fits.forEach(legal); resize(); save(); draw(); refocus(`[data-full="${b.dataset.full}"]`); }
    else if (b = q('[data-wear]')) { const p = M.byId[b.dataset.wear]; cur()[p.slot] = [p.id, p.colors[0].key, size(p)]; save(); draw(); refocus(`[data-wear="${p.id}"]`); }
    else if ((b = q('.cur [data-color]'))) { cur()[slot][1] = b.dataset.color; save(); draw(); refocus(`.cur [data-color="${b.dataset.color}"]`); }
    else if (b = q('[data-z]')) { cur()[slot][2] = b.dataset.z; save(); draw(); refocus(`[data-z="${b.dataset.z}"]`); }
    else if (b = q('[data-who]')) { const k = b.dataset.who, p = Doll.PEOPLE[k]; /* still in a photographed outfit: show the new person in theirs */ fits.forEach(o => { if (Doll.photoOf({ who: st.who, ...o })) Object.assign(o, Doll.defaults(k)); }); Object.assign(st, { who: k, height: p.height, weight: p.weight, chest: undefined, waist: undefined, hips: undefined }); save(); fits.forEach(legal); resize(); save(); draw(); refocus(`[data-who="${k}"]`); }
    else if (b = q('[data-tone]')) { st.tone = b.dataset.tone; save(); draw(); refocus(`[data-tone="${st.tone}"]`); }
    else if (b = q('[data-keep]')) { fits = [fits[+b.dataset.keep]]; on = 0; save(); draw(); App.toast('Kept that one'); }
    else if (q('#cmp')) { if (fits.length > 1) { fits = [cur()]; on = 0; } else { fits = [cur(), JSON.parse(JSON.stringify(cur()))]; on = 1; tab = 'wear'; App.toast('Now change B. Tap A or B to switch.'); } save(); draw(); }
    else if (q('#mix')) { const any = (cats, w) => { const l = M.shop.filter(p => cats.includes(p.cat) && Doll.fits(p, st.who) && p.for.includes(w)), p = l[Math.random() * l.length | 0]; return [p.id, p.colors[Math.random() * p.colors.length | 0].key, size(p)]; }, w = ['work', 'weekend', 'night', 'trip'][Math.random() * 4 | 0]; Object.assign(cur(), { top: any(['tops', 'outerwear'], w), bottom: any(['bottoms'], w), shoes: any(['shoes'], w) }); if (cat !== 'bottoms' && cat !== 'shoes') cat = M.byId[cur().top[0]].cat; save(); draw(); }
    else if (q('[data-less]')) { const now = cur(); Less.open({ item: now[slot], body: st, outfit: now, go: 'Wear this instead', swap: x => { now[slot] = x; save(); draw(); App.toast('Swapped in your outfit'); } }); }
    else if (q('#keepIt')) { const l = App.store.get('saved', []), o = { who: st.who, height: st.height, weight: st.weight, tone: st.tone, ...JSON.parse(JSON.stringify(cur())) }, same = x => JSON.stringify([x.who, x.top, x.bottom, x.shoes]); if (l.some(x => same(x) === same(o))) return App.toast('Already saved', ['avatar.html#saved', 'See saved']); l.unshift(o); App.store.set('saved', l.slice(0, 24)); App.toast('Outfit saved', ['avatar.html#saved', 'See saved']); }
    else if (q('#addAll') && fromBag) { const was = fromBag.map(([i, c, z]) => [i, c, z].join()), slots = fromBag.map(w => M.byId[w[0]].slot), old = bag.all(), kept = old.filter(i => !was.includes([i.id, i.color, i.size].join())), qty = s => { const w = fromBag.find(x => M.byId[x[0]].slot === s), o = w && old.find(i => i.id === w[0] && i.color === w[1] && i.size === w[2]); return o ? o.qty : 1; }; bag.save(kept); [...new Set(slots)].forEach(s => bag.add(...cur()[s], qty(s))); location.href = 'bag.html'; }
    else if (q('#addAll')) { ['top', 'bottom', 'shoes'].forEach(s => bag.add(...cur()[s])); App.toast('Outfit added to your bag', ['bag.html', 'View bag']); }
  });
  $('#pane').addEventListener('input', e => { const t = e.target; if (t.id === 'h') { st.height = +t.value; $('#hv').textContent = st.height + ' cm'; } else if (t.id === 'w') { st.weight = +t.value; $('#wv').textContent = st.weight + ' kg'; } else if (t.dataset.m) st[t.dataset.m] = +t.value > 49 && +t.value < 171 ? +t.value : undefined; else return; save(); resize(); save(); draw(true); const m = MonSonRules.measure({ ...st, chest: 0, waist: 0, hips: 0 }); $$('[data-m]').forEach(i => i.placeholder = m[i.dataset.m]); });
  $('.tabs').addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { tab = tab === 'wear' ? 'me' : 'wear'; draw(); refocus('#t-' + tab); } });
  if (!saved.who && !params.get('wear') && !params.get('look')) tab = 'me';
  draw();
})();
