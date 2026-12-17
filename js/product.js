(function () {
  const M = MONSON, { $, $$, esc, params } = App, p = M.byId[params.get('id')] || M.products[0], s = M.storeById[p.store], me = Doll.me();
  let color = M.color(p, params.get('color')).key, size = App.defaultSize(p), view = 0, doll, seen = 2; document.title = `${p.name} | MonSon`;
  /* show it on the shopper's own model, or on one it is cut for */
  const can = p.slot && M.canTry(p), who = can && !Doll.fits(p, me.who) ? { who: p.only === 'f' ? 'l6' : 'l3' } : me, other = can && who !== me;
  /* a photo of a person really wearing this piece, if there is one and it suits the shopper's model */
  const worn = () => can && M.full.find(f => f[p.slot].join(':') === p.id + ':' + color && (!App.body.get() || f.who === me.who)), face = () => (worn() || who).who;
  const t = MonSonRules.table(p), keys = t ? Object.keys(t[p.sizes[0]]) : [], cap = k => k[0].toUpperCase() + k.slice(1);
  const shots = [...(can ? [{ doll: 1 }] : []), ...(p.cover && p.colors.length === 1 ? [] : [{ main: 1 }]), ...p.photos.map(k => ({ photo: k }))]; if (!shots.length) shots.push({ main: 1 });
  $('#product').innerHTML = `<div class="pd"><div class="pd-left"><div class="pd-art" id="art"></div><div class="thumbs" id="thumbs" role="group" aria-label="Pictures"></div></div><div class="pd-info">
    <div><a class="text-link" href="shop.html?store=${s.id}">${esc(s.name)}</a><h1 style="margin:10px 0 14px">${esc(p.name)}</h1><p class="pd-price num">${M.peso(p.price)}</p></div><p style="font-size:18px;max-width:52ch">${esc(p.desc)}</p>
    ${p.colors.length > 1 ? '<div><div class="row-head"><span id="cname"></span></div><div id="sw"></div></div>' : ''}
    ${p.cat === 'extras' ? '' : `<div><div class="row-head"><span id="sname"></span>${t ? '<a class="text-link" href="#chart">Size chart</a>' : ''}</div><div class="sizes" id="sizes" role="group" aria-label="Size"></div></div><div class="note info advice" id="advice"></div>`}
    <div class="buy"><button class="btn" id="add">Add to bag</button>${can ? '<a class="btn cobalt" id="try">Try it on</a>' : ''}</div>
    <div class="cpw"><h3>Is it worth it?</h3><p>I would wear it <b class="num" id="cpn"></b></p><input type="range" id="cp" min="1" max="12" value="4" aria-label="Times a month"><p id="cpr" aria-live="polite"></p></div>
    <dl class="specs"><dt>Fit</dt><dd>${esc(p.fitNote)}</dd><dt>Fabric</dt><dd>${esc(p.fabric)}</dd><dt>Ships from</dt><dd>${esc(s.city)}</dd></dl>
    ${t ? `<div id="chart"><h3 style="margin-bottom:6px">Made for these bodies, in cm</h3><div class="tablewrap"><table class="sz"><thead><tr><th scope="col">Size</th>${keys.map(k => `<th scope="col">${cap(k)}</th>`).join('')}</tr></thead><tbody>${p.sizes.map(z => `<tr data-s="${z}"><th scope="row">${z}</th>${keys.map(k => `<td>${t[z][k].body.join(' to ')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : ''}</div></div>`;
  function art() {
    const x = shots[view], c = M.color(p, color), A = $('#art'); A.className = 'pd-art' + (x.doll ? ' on-doll' : x.photo || p.cover ? ' full' : '');
    if (x.doll) { if (!doll || !A.contains(doll.el)) { A.innerHTML = '<div></div>'; doll = Doll.make(A.firstElementChild); } const f = worn(), base = f ? { who: f.who, height: Doll.PEOPLE[f.who].height, weight: Doll.PEOPLE[f.who].weight, ...(App.body.get() ? who : {}), top: f.top, bottom: f.bottom, shoes: f.shoes, anySize: !App.body.get() && size === App.defaultSize(p) } : { ...who, anySize: false, ...Doll.defaults(who.who) }; doll.set({ tone: '', ...base, [p.slot]: [p.id, color, size], ...(p.id === 'aisle-suit' && !f ? { bottom: Doll.PEOPLE[who.who].f ? ['wide-slacks', 'black'] : ['aisle-trousers', 'navy'], shoes: ['derby', 'black'] } : {}) }); A.dataset.slot = p.slot; }
    else { doll = null; A.innerHTML = `<img id="pic" src="${x.photo ? M.photo(x.photo) : M.img(p, color)}" alt="${esc(p.name)}${x.photo ? ', photo' : ' in ' + esc(c.name)}">`; }
    $('#thumbs').innerHTML = shots.length < 2 ? '' : shots.map((q, i) => `<button data-view="${i}" aria-pressed="${i === view}" aria-label="${q.doll ? 'On a model' : 'Picture ' + (i + 1)}" class="${q.photo || (q.main && p.cover) ? 'fullpic' : ''}">${q.doll ? Doll.face(face()) : `<img src="${q.photo ? M.photo(q.photo) : M.img(p, color)}" alt="">`}</button>`).join('');
  }
  function worth() { const n = +$('#cp').value; $('#cpn').textContent = `${n} time${n > 1 ? 's' : ''} a month`; $('#cpr').innerHTML = `That is <strong class="num">${M.peso(Math.max(1, Math.round(p.price / (n * 12))))}</strong> each time over a year.`; }
  function draw() {
    const c = M.color(p, color), a = App.advice(p), b = App.body.get(); art(); if ($('#cname')) { $('#cname').textContent = c.name; $('#sw').innerHTML = App.swatches(p, color, true); } if ($('#try')) $('#try').href = `studio.html?wear=${p.id}:${color}:${size}`;
    if (!$('#sizes')) return; $('#sname').textContent = `Size ${size}`; $('#sizes').innerHTML = p.sizes.map(z => `<button data-z="${z}" aria-pressed="${z === size}" class="${a && a.best.size === z ? 'rec' : ''}"${Market.left(p, z) ? '' : ' disabled title="Sold out"'}>${z}</button>`).join(''); $$('.sz tr[data-s]').forEach(r => r.classList.toggle('on', r.dataset.s === size));
    const box = $('#advice'), extra = (p.fitText ? `<p>${esc(p.fitText)}</p>` : '') + (!can && p.cat !== 'shoes' ? '<p>This one is photo only for now. Part of it is hidden in the photo, so the models cannot wear it yet.</p>' : '');
    if (p.cat === 'shoes') box.innerHTML = '<h3>Shoes run true to size</h3><p>Between sizes? Take the larger one.</p>';
    else if (!a) box.innerHTML = `<h3>Which size is yours?</h3><p>Set your height and weight once and we will pick the size on every piece. <a class="text-link" href="avatar.html">Set up my avatar</a></p>${extra}`;
    else { const r = a.at(size); box.innerHTML = `<h3>${size === a.best.size ? (a.stretch ? `${size} is the largest they make` : `${size} is your size`) : `We suggest ${a.best.size} for you`}</h3><p>${size} on ${b.height} cm, ${b.weight} kg:</p><dl>${Object.entries(r.notes).map(([k, n]) => `<dt>${cap(k)}</dt><dd>${MonSonRules.word[n]}</dd>`).join('')}</dl>${extra}`; }
  }
  $('#product').addEventListener('click', e => { const c = e.target.closest('[data-color]'), z = e.target.closest('[data-z]'), v = e.target.closest('[data-view]'); if (c) { color = c.dataset.color; if (shots[view].photo) view = 0; draw(); $(`[data-color="${color}"]`).focus(); } if (z) { size = z.dataset.z; draw(); $(`[data-z="${size}"]`).focus(); } if (v) { view = +v.dataset.view; art(); $(`[data-view="${view}"]`).focus(); } if (e.target.id === 'add') App.addToBag(p.id, color, size, $('#thumbs img:not(.face img)') || $('#pic')); });
  $('#cp').oninput = worth; worth(); draw();

  /* complete the outfit on the same model */
  const want = { top: ['bottom', 'shoes'], bottom: ['top', 'shoes'], shoes: ['bottom', 'top'] }[p.slot] || ['top', 'bottom', 'shoes'], pool = M.shop.filter(x => x.id !== p.id && want.includes(x.slot) && (Doll.fits(x, who.who)) && x.for.some(f => p.for.includes(f))), rank = x => x.for.filter(f => p.for.includes(f)).length + x.mood.filter(m => p.mood.includes(m)).length * 1.5, pick = [];
  const by = want.map(w => pool.filter(x => x.slot === w).sort((a, b) => rank(b) - rank(a))); for (let r = 0; pick.length < 4 && r < 6; r++) by.forEach(l => { if (l[r] && pick.length < 4) pick.push(l[r]); }); pick.forEach(x => $('#with').append(App.card(x)));
})();
