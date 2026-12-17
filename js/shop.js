(function () {
  const M = MONSON, { $, $$, esc, params } = App, st = { cat: params.get('cat') || 'all', store: params.get('store') || '', q: (params.get('q') || '').trim(), sort: '', who: params.get('for') || '', size: '', tryOn: false };
  $('#cats').innerHTML = M.cats.map(([k, t]) => `<button class="chip" data-k="${k}">${t}</button>`).join('');
  $('#store').innerHTML = '<option value="">All stores</option>' + M.stores.map(s => `<option value="${s.id}">${s.name}</option>`).join(''); $('#store').value = st.store;
  $('#size').innerHTML = '<option value="">Any size</option>' + ['XS', 'S', 'M', 'L', 'XL', 'XXL', ...Array.from({ length: 9 }, (_, i) => String(36 + i))].map(s => `<option>${s}</option>`).join('');
  $('#whoTabs').innerHTML = [['', 'All'], ['women', 'Women'], ['men', 'Men']].map(([k, t]) => `<button data-for="${k}">${t}</button>`).join('');
  function draw() {
    const s = M.storeById[st.store], words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    $('#shopHead').innerHTML = s ? `${s.logo ? `<img class="store-logo" src="${s.logo}" alt="">` : ''}<h1>${esc(s.name)}</h1><p>${esc(s.about)} ${s.own ? '' : `Ships from ${esc(s.city)}.`}</p>` : st.q ? `<h1>Results for “${esc(st.q)}”</h1>` : `<h1>All clothes</h1><p>${M.shop.filter(p => p.slot && M.canTry(p)).length} of ${M.shop.length} pieces can be tried on in the fitting room before you order. <a class="text-link" href="choose.html">Not sure? Help me choose</a></p><div class="shop-banner"><img src="assets/img/x/railblack.webp" alt="Clothes rail with cream shirts and sweaters"></div>`;
    let l = M.shop.filter(p => (st.cat === 'all' || p.cat === st.cat) && (!st.store || p.store === st.store) && (!st.who || p.only !== (st.who === 'women' ? 'm' : 'f')) && (!st.size || (p.sizes.includes(st.size) && Market.left(p, st.size) > 0)) && (!st.tryOn || (p.slot && M.canTry(p))) && words.every(w => [p.name, p.type, p.cat, p.fitNote, p.fabric, M.storeById[p.store].name, ...p.colors.map(c => c.name)].join(' ').toLowerCase().includes(w.replace(/s$/, ''))));
    if (st.sort) l = l.slice().sort((a, b) => st.sort === 'low' ? a.price - b.price : b.price - a.price);
    $$('#whoTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.for === st.who)); $('#tryOn').setAttribute('aria-pressed', st.tryOn);
    $$('#cats .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === st.cat));
    const b = App.body.get(); $('#found').innerHTML = `${l.length} piece${l.length === 1 ? '' : 's'}. ${b ? `Sizes shown for ${b.height} cm, ${b.weight} kg. <a class="text-link" href="avatar.html">Change</a>` : '<a class="text-link" href="avatar.html">Set up your avatar</a> to see your size on every piece.'}`;
    const g = $('#list'); g.textContent = ''; l.forEach(p => g.append(App.card(p)));
    if (!l.length) g.outerHTML = `<div class="empty" id="list"><img src="assets/img/x/hangersdark.webp" alt="" style="height:260px;object-fit:cover;object-position:50% 20%;border-radius:40px 40px 0 0"><h2>Nothing matches</h2><p>Try fewer words, or clear the filters to see everything.</p><a class="btn" href="shop.html">Clear filters</a></div>`; else if (!g.classList.contains('grid')) g.className = 'grid';
    const u = new URLSearchParams(); if (st.cat !== 'all') u.set('cat', st.cat); if (st.store) u.set('store', st.store); if (st.who) u.set('for', st.who); if (st.q) u.set('q', st.q); try { history.replaceState(null, '', u.toString() ? '?' + u : location.pathname); } catch (e) { }
  }
  $('#cats').onclick = e => { const b = e.target.closest('.chip'); if (b) { st.cat = b.dataset.k; draw(); } }; $('#whoTabs').onclick = e => { const b = e.target.closest('button'); if (b) { st.who = b.dataset.for; draw(); } }; $('#size').onchange = e => { st.size = e.target.value; draw(); }; $('#tryOn').onclick = () => { st.tryOn = !st.tryOn; draw(); }; $('#store').onchange = e => { st.store = e.target.value; draw(); }; $('#sort').onchange = e => { st.sort = e.target.value; draw(); }; draw();
})();
