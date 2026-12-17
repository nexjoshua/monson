/* Find similar for less: cheaper pieces of the same kind, shown on the shopper's avatar.
   Less.open({ item: [id, colour, size], body, outfit: { top, bottom, shoes }, go: button text, swap: fn([id, colour, size]) }) */
window.Less = (function () {
  'use strict';
  const M = MONSON, { $, esc } = App;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  function find(item, who) {
    const p = M.byId[item[0]], c = M.color(p, item[1]).color;
    return M.shop.filter(x => x.id !== p.id && x.cat === p.cat && x.price < p.price && (p.only ? !x.only || x.only === p.only : true) && (!(p.slot && M.canTry(p)) || Doll.fits(x, who))).map(x => { const col = x.colors.slice().sort((a, b) => far(a.color, c) - far(b.color, c))[0]; return { p: x, color: col.key, score: (x.type === p.type ? 130 : 0) + (x.fitNote === p.fitNote ? 40 : 0) - far(col.color, c) * .6 }; }).sort((a, b) => b.score - a.score).slice(0, 4);
  }
  function open(o) {
    const p = M.byId[o.item[0]], list = find(o.item, o.body.who); let d = $('.less'); if (!d) { d = document.createElement('dialog'); d.className = 'less'; d.setAttribute('aria-label', 'Similar for less'); document.body.append(d); }
    const size = x => { const a = MonSonRules.advise(x, MonSonRules.measure(o.body)); return a ? a.best.size : x.sizes.includes(o.item[2]) ? o.item[2] : App.defaultSize(x); };
    if (!list.length) { d.innerHTML = `<div class="l-none"><h2>No cheaper match yet</h2><p>${esc(p.name)} is already the lowest price we have for this kind of piece.</p><button class="btn" data-x>Close</button></div>`; d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }; return d.showModal(); }
    const wear = p.slot && M.canTry(p); let on = 0, doll;
    const rest = wear ? ['top', 'bottom', 'shoes'].filter(s => s !== p.slot).reduce((t, s) => t + M.byId[o.outfit[s][0]].price, 0) : 0, pick = () => [list[on].p.id, list[on].color, size(list[on].p)];
    const opt = (x, c, label, n) => `<${n === undefined ? 'div' : `button data-n="${n}" aria-pressed="${n === on}"`} class="l-opt"><span class="im${x.cover ? ' fullpic' : ''}"><img src="${M.img(x, c)}" alt=""></span><small>${label}</small><b>${esc(x.name)}</b><strong class="num">${M.peso(x.price)}</strong><small>${esc(M.storeById[x.store].name)}${wear ? '' : ', photo only'}</small></${n === undefined ? 'div' : 'button'}>`;
    d.innerHTML = `<div class="l-fig" data-slot="${p.slot || ''}">${wear ? '<div></div>' : `<img alt="">`}</div><div class="l-side"><header><h2>Similar for less</h2><button class="ico" data-x aria-label="Close">${App.icon.close}</button></header><div class="l-opts"></div><dl class="l-sum"></dl><p class="mute">Delivery is added by each store at checkout.</p><button class="btn cobalt" data-go>${esc(o.go)}</button></div>`;
    if (wear) doll = Doll.make($('.l-fig>div', d));
    function draw() {
      const x = list[on], it = pick(); $('.l-opts', d).innerHTML = opt(p, o.item[1], 'Yours now') + list.map((a, n) => opt(a.p, a.color, 'Alternative', n)).join('');
      if (wear) doll.set({ ...o.body, ...o.outfit, [p.slot]: it }); else $('.l-fig img', d).src = M.img(x.p, x.color);
      $('.l-sum', d).innerHTML = `<dt>Size</dt><dd>${it[2]}</dd><dt>You save</dt><dd class="num">${M.peso(p.price - x.p.price)}</dd>${wear ? `<dt>Outfit total</dt><dd class="num"><s>${M.peso(rest + p.price)}</s> ${M.peso(rest + x.p.price)}</dd>` : ''}`;
    }
    d.onclick = e => { const b = e.target.closest('[data-n]'); if (e.target === d || e.target.closest('[data-x]')) d.close(); else if (b) { on = +b.dataset.n; draw(); $(`.less [data-n="${on}"]`).focus(); } else if (e.target.closest('[data-go]')) { d.close(); o.swap(pick()); } };
    d.showModal(); draw();
  }
  return { open, find };
})();
