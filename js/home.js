(function () {
  'use strict';
  const M = MONSON, { $, $$, esc, icon } = App;

  /* ---------- try the look ---------- */
  const tl = $('#tl'), box = $('#figures'), N = M.looks.length, no = i => String(i + 1).padStart(2, '0'); let cur = 2, dragX = 0, zoom = false, open = -1, sizes = {};
  /* where a dot sits on the model, in percent of the picture box */
  const spot = (l, slot) => { const f = Doll.PEOPLE[l.body.who].f, [x, y] = { top: [400, 520], bottom: [f ? 350 : 320, 1080], shoes: [f ? 590 : 560, 1505] }[slot], H = l.body.height / 1.794; return [50 + (x / 8 - 50) * H / 100, 100 - (2 - H * .034) - (1 - y / 1600) * H]; };
  M.looks.forEach((l, i) => { const b = document.createElement('button'); b.className = 'fig'; b.setAttribute('aria-label', `Look ${i + 1}, ${l.name}. ${l.body.height} cm, ${l.body.weight} kg`); b.innerHTML = '<div></div>'; const d = Doll.make(b.firstElementChild), o = { ...l.body, real: true, anySize: true }; l.items.forEach(([id, c, z]) => o[M.byId[id].slot] = [id, c, z]); setTimeout(() => d.set(o), i === 2 ? 0 : 60 + Math.abs(i - 2) * 90); b.onclick = () => { if (moved) return; if (i !== cur) go(i); else setZoom(!zoom); }; box.append(b); });
  const figs = $$('.fig', box), small = () => innerWidth <= 900, pieces = () => M.looks[cur].items.map(([id, c, s]) => ({ p: M.byId[id], c, s: sizes[cur + id] || s }));
  function layout() {
    const w = box.clientWidth, sm = small(), mid = w * (sm ? .36 : .45), a1 = sm ? w * .42 : Math.min(w * .27, 330), a2 = sm ? w * .30 : Math.min(w * .165, 205), a3 = sm ? w * .2 : w * .06;
    figs.forEach((f, i) => {
      let d = i - cur; if (d > N / 2) d -= N; if (d < -N / 2) d += N; d += dragX / a1; const a = Math.abs(d), sg = Math.sign(d), k1 = Math.min(a, 1), k2 = Math.min(Math.max(a - 1, 0), 1), k3 = Math.max(a - 2, 0);
      const x = mid + sg * (a1 * k1 + a2 * k2 - a3 * k3) - f.offsetWidth / 2, s = zoom && i === cur ? (sm ? 1.06 : 1.13) : 1 - .13 * k1 - .05 * k2 - .04 * Math.min(k3, 1);
      f.style.transform = `translateX(${x}px) scale(${s})`; f.style.zIndex = 12 - Math.round(a * 3); f.style.filter = k2 > .05 ? `blur(${(k2 * 2.4 + Math.min(k3, 1) * 2).toFixed(1)}px)` : '';
      const o = zoom && i !== cur ? 0 : a > 2.6 ? 0 : 1 - .18 * k2 - Math.min(k3 * 1.6, 1); f.style.opacity = o; f.tabIndex = i === cur ? 0 : -1; f.style.pointerEvents = o < .3 ? 'none' : '';
      if (i === cur) { const h = f.offsetHeight, D = $('#dots'); Object.assign(D.style, { width: f.offsetWidth * s + 'px', height: h * s + 'px', left: x + f.offsetWidth * (1 - s) / 2 + 'px', top: f.offsetTop + h * .96 * (1 - s) + 'px' }); }
    });
  }
  const rounds = (x, i) => `<p>Size${x.p.cat === 'shoes' ? ' (EU)' : ''}</p><div class="rounds" role="group" aria-label="Size">${x.p.sizes.map(z => `<button data-i="${i}" data-size="${z}" aria-pressed="${z === x.s}">${z}</button>`).join('')}</div><button class="bar" data-add="${i}">Add to bag</button>`;
  function panel() {
    const l = M.looks[cur], ps = pieces(), y = $('.pcs') ? $('.pcs').scrollTop : 0, inBag = App.bag.all();
    $('#look').innerHTML = `<div class="segs m m-meta" style="${small() ? '' : 'display:none'}">${M.looks.map((q, i) => `<button data-go="${i}" aria-current="${i === cur}" aria-label="Look ${i + 1}, ${esc(q.name)}"></button>`).join('')}</div>
      <header><h2><span class="d-h" style="color:inherit">In this look</span><span class="m-meta" style="color:inherit">${esc(l.name)}</span></h2><span>${ps.length} pieces</span></header>
      <div class="pcs">${ps.map((x, i) => `<div class="pc${open === i ? ' open on' : ''}" data-pc="${i}"><button data-open="${i}" aria-expanded="${open === i}"><span class="pic"><img src="${M.img(x.p, x.c)}" alt=""><i>${i + 1}</i></span><span><b>${esc(x.p.name)}</b><small class="num">${M.peso(x.p.price)}</small></span><span class="tick">${inBag.some(q => q.id === x.p.id && q.color === x.c) ? '\u2713' : ''}</span></button><div class="opt">${small() ? '' : rounds(x, i)}<a class="text-link" href="product.html?id=${x.p.id}&color=${x.c}">See details</a></div></div>`).join('')}</div>
      <footer><button class="bar" data-all>Add look, ${M.peso(ps.reduce((t, x) => t + x.p.price, 0))}</button><a class="bar alt" href="studio.html?look=${l.id}">Try it on me</a></footer>`;
    $('.pcs').scrollTop = y; $('#pill').href = `studio.html?look=${l.id}`; $('#zNo').textContent = `Look ${no(cur)}`; $('#zName').textContent = l.name;
    $('#dots').innerHTML = ps.map((x, i) => `<button data-dot="${i}" style="left:${spot(l, x.p.slot)[0].toFixed(1)}%;top:${spot(l, x.p.slot)[1].toFixed(1)}%" class="${open === i ? 'on' : ''}" aria-label="Shop ${esc(x.p.name)}" tabindex="${zoom ? 0 : -1}"><i>${i + 1}</i><span>${esc(x.p.name)}</span></button>`).join('');
    $('#segs').innerHTML = M.looks.map((q, i) => `<button data-go="${i}" aria-current="${i === cur}" aria-label="Look ${i + 1}, ${esc(q.name)}">${no(i)}${i === cur ? '\u2002' + esc(q.name) : ''}</button>`).join('');
  }
  function go(i) { cur = (i + N) % N; open = -1; layout(); panel(); }
  function setZoom(z) { zoom = z; tl.classList.toggle('zoom', z); if (!z) open = -1; layout(); panel(); if (!z) figs[cur].focus({ preventScroll: true }); }
  function choose(i) { if (small()) { const x = pieces()[i], d = $('#sheet'); open = i; panel(); d.innerHTML = `<div class="in"><div class="top"><img src="${M.img(x.p, x.c)}" alt=""><span><b>${esc(x.p.name)}</b><br><span class="num">${M.peso(x.p.price)}</span></span><button class="ico" data-x aria-label="Close">${icon.close}</button></div>${rounds(x, i)}</div>`; if (!d.open) d.showModal(); } else { open = open === i ? -1 : i; panel(); const b = $(`[data-open="${i}"]`); b.scrollIntoView({ block: 'nearest' }); } }
  async function acts(e) {
    const q = s => e.target.closest(s); let b;
    if (q('[data-x]') || e.target.id === 'sheet') return $('#sheet').close();
    if (b = q('[data-go]')) return go(+b.dataset.go);
    if (b = q('[data-size]')) { const i = +b.dataset.i, x = pieces()[i]; sizes[cur + x.p.id] = b.dataset.size; if ($('#sheet').open) { $$('#sheet [data-size]').forEach(z => z.setAttribute('aria-pressed', z === b)); } else { panel(); $(`[data-i="${i}"][data-size="${b.dataset.size}"]`).focus(); } return; }
    if (b = q('[data-add]')) { const x = pieces()[b.dataset.add], im = $(`[data-pc="${b.dataset.add}"] img`); if ($('#sheet').open) $('#sheet').close(); await App.addToBag(x.p.id, x.c, x.s, im); return panel(); }
    if (q('[data-all]')) { const ps = pieces(); ps.forEach(x => App.bag.add(x.p.id, x.c, x.s)); App.toast('Look saved to your bag', ['bag.html', 'View bag']); return panel(); }
    if (b = q('[data-open]')) choose(+b.dataset.open);
  }
  $('#look').onclick = $('#sheet').onclick = $('#segs').onclick = acts; $('#dots').onclick = e => { const b = e.target.closest('[data-dot]'); if (b) { open = -1; choose(+b.dataset.dot); } };
  $('#sheet').addEventListener('close', () => { open = -1; panel(); });
  $('#prev').innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12H4m6-6-6 6 6 6"/></svg>'; $('#next').insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>'); $('#zClose').innerHTML = icon.close; $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#zClose').onclick = () => setZoom(false);
  tl.addEventListener('keydown', e => { if (e.key === 'Escape' && zoom) setZoom(false); if (!e.target.classList.contains('fig')) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { go(cur + (e.key === 'ArrowLeft' ? -1 : 1)); figs[cur].focus(); } });
  let sx = null, moved = false; box.addEventListener('pointerdown', e => { sx = e.clientX; moved = false; }); addEventListener('pointermove', e => { if (sx === null) return; dragX = e.clientX - sx; if (Math.abs(dragX) > 6) { moved = true; box.classList.add('drag'); figs.forEach(f => f.style.transitionDuration = '0s'); layout(); } });
  const end = () => { if (sx === null) return; const d = dragX; sx = null; dragX = 0; box.classList.remove('drag'); figs.forEach(f => f.style.transitionDuration = ''); if (Math.abs(d) > 45) go(cur - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 300))); else layout(); setTimeout(() => moved = false, 30); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end); let wide = small(); addEventListener('resize', () => { layout(); if (wide !== small()) { wide = small(); panel(); } }); go(2);

  /* ---------- this or that ---------- */
  const me = Doll.me();
  function duel() {
    $('#duEnd').innerHTML = ''; Decide.rounds($('#duel'), { who: me.who, body: me, done(mood, liked) {
      const best = Object.entries(mood).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0).slice(0, 2).map(x => Decide.MOOD[x[0]]), q = new URLSearchParams({ taste: JSON.stringify({ mood, liked }) });
      $('#du').textContent = best.length ? 'We see a pattern.' : 'Hard to please. Good.'; $('#duP').textContent = best.length ? `You lean towards ${best.join(', then ')}. Tell us where you are going and your budget, and we will build three outfits around that.` : 'Nothing caught your eye. Answer a few questions instead and we will look deeper.';
      $('#duEnd').innerHTML = `<a class="btn cobalt" href="choose.html?${best.length ? q : ''}">Show me outfits</a> <button class="btn line" id="duAgain">Play again</button>`; $('#duAgain').onclick = () => { $('#du').textContent = "Can't decide? Pick one."; $('#duP').textContent = 'Four quick rounds. Tap the one you would wear, and we will work out your taste.'; duel(); };
      const l = $('#duel'); l.onclick = null; l.className = ''; const ps = [...new Set(liked)].map(i => M.byId[i]); l.innerHTML = `<div class="grid duel-grid"></div>`; (ps.length ? ps : ['mark-tee', 'office-shirt'].map(i => M.byId[i])).slice(0, 4).forEach(p => $('.duel-grid').append(App.card(p)));
    } });
  }
  duel();

  /* ---------- one body, five sizes ---------- */
  const S = ['S', 'M', 'L', 'XL', 'XXL'], tee = M.byId['mark-tee'], nm = Doll.PEOPLE[me.who], sd = Doll.make($('#sdDoll')), adv = MonSonRules.advise(tee, MonSonRules.measure(me)), say = { tight: 'It will pull across the chest.', snug: 'Close to the body.', good: 'This is the fit it was drawn for.', roomy: 'Relaxed, with extra cloth at the sides.', loose: 'Very loose. The shoulder drops and the hem gets long.' };
  $('#sdLead').textContent = `${nm.name} is ${me.height} cm and ${me.weight} kg here. Slide through the sizes and watch the tee change. The fitting room does this with your numbers.`;
  function show() { const s = S[+$('#sdRange').value], r = adv.at(s); sd.set({ ...me, layers: true, top: ['mark-tee', 'cobalt', s], bottom: nm.f ? ['baggy-jeans', 'light'] : ['pleat-trousers', 'black'], shoes: ['court-sneaker', 'white'] }); $('#sdRead').innerHTML = `<strong>${s}: ${MonSonRules.word[r.notes.chest].toLowerCase()}</strong>${say[r.notes.chest]}`; }
  $('#sdRange').value = S.indexOf(adv.best.size); $('#sdRange').oninput = show; show();

  /* ---------- picks ---------- */
  [['marigold-overshirt'], ['bronze-bomber'], ['type-tee'], ['cloud-knit'], ['office-shirt'], ['moto-jacket'], ['six-tee'], ['shearling-biker']].forEach(([id, c]) => $('#picks').append(App.card(M.byId[id], c)));

  /* ---------- worn ---------- */
  $('#worn').innerHTML = [['puffer', 'violet-puffer'], ['champion', 'script-tee'], ['trench', 'utility-parka'], ['mustard', 'marigold-overshirt'], ['bomberblack', 'flight-bomber'], ['sherpa', 'shearling-biker'], ['moustache', 'dandy-tee'], ['brownjkt', 'workwear-jacket'], ['denimjkt', 'washed-trucker'], ['bourgeoisie', 'club-back-tee'], ['manwhite', 'long-tee'], ['yahwehwoman', 'yireh-tee']].map(([k, id]) => `<a href="product.html?id=${id}"><img src="${M.photo(k)}" alt="Person wearing the ${esc(M.byId[id].name)}" loading="lazy"><span>${esc(M.byId[id].name)}<b class="num">${M.peso(M.byId[id].price)}</b></span></a>`).join('');

  /* ---------- rail ---------- */
  const rail = $('#rail'), hung = [['thermal-long', 'charcoal'], ['summer-shirt', 'white'], ['bronze-bomber', 'rust'], ['yireh-tee', 'black'], ['cloud-knit', 'lilac'], ['trail-zip', 'olive'], ['wall-tee', 'white'], ['fringe-poncho', 'cream'], ['long-705', 'black']];
  hung.forEach(([id, c], i) => { const p = M.byId[id], b = document.createElement('button'); b.className = 'hang'; b.setAttribute('aria-label', `${p.name}, ${M.color(p, c).name}`); b.innerHTML = `<span class="hang-in"><img src="${M.img(p, c)}" alt="" loading="lazy"></span>`; b.onclick = () => pull(i); rail.append(b); });
  const fitRail = () => rail.style.setProperty('--rail-h', rail.clientHeight + 'px'); fitRail(); addEventListener('resize', fitRail);
  function pull(i, quiet) {
    const [id, c] = hung[i], p = M.byId[id]; $$('.hang', rail).forEach((h, j) => { h.classList.toggle('on', j === i); h.style.setProperty('--a', j < i ? '72deg' : '-72deg'); h.setAttribute('aria-pressed', j === i); });
    const h = $$('.hang', rail)[i]; if (!quiet && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: i * 64 - (rail.clientWidth - 290) / 2 + 20, behavior: 'smooth' });
    $('#railInfo').innerHTML = `<div><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p></div><span class="price num">${M.peso(p.price)}</span><div class="acts"><a class="btn" href="product.html?id=${id}&color=${c}">See details</a><a class="btn line" href="studio.html?wear=${id}:${c}">Try it on</a></div>`;
  }
  pull(4, true); if (rail.scrollWidth > rail.clientWidth) rail.scrollLeft = 4 * 64 - (rail.clientWidth - 290) / 2 + 20;

  /* ---------- stores ---------- */
  $('#storeList').innerHTML = M.stores.filter(s => !s.own).map(s => { const ps = M.shop.filter(p => p.store === s.id); return `<li><a href="shop.html?store=${s.id}"><span><strong>${esc(s.name)}</strong><span class="mute">${esc(s.city)}</span></span><span class="about">${esc(s.about)}</span><span class="pics">${ps.slice(0, 3).map(p => `<img src="${M.img(p)}" alt="" loading="lazy">`).join('')}</span></a></li>`; }).join('');
})();
