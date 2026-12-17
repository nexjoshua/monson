(function () {
  const M = MONSON, { $, $$, esc, params, bag, icon } = App, root = $('#choose'), b0 = App.body.get();
  const a = { who: b0 ? b0.who : 'l3', height: b0 ? b0.height : 170, weight: b0 ? b0.weight : 62, tone: b0 ? b0.tone : '', where: Decide.WHERE[params.get('for')] ? params.get('for') : '', mood: null, liked: [], colour: '', budget: 4500, skip: [] };
  try { const m = JSON.parse(params.get('taste') || 'null'); if (m && m.mood) { a.mood = m.mood; a.liked = m.liked || []; } } catch (e) { }
  const STEPS = [['who', 'Who is it for?'], ['where', 'Where will you wear it?'], ['taste', 'Which one would you wear?'], ['colour', 'Any colours in mind?'], ['money', 'How much, all in?']];
  let at = 0, doll, res = [], pick = 0;
  const body = () => ({ who: a.who, height: a.height, weight: a.weight, tone: a.tone }), saveBody = () => App.body.set({ ...(App.body.get() || {}), ...body() });
  const TINT = { dark: 'black', light: 'white', colour: 'red' };
  const hint = () => { const l = M.full.filter(x => x.who === a.who), h = l.find(x => M.byId[x.top[0]].for.includes(a.where)) || l[0], o = { top: h.top, bottom: h.bottom, shoes: h.shoes }; if (STEPS[at] && STEPS[at][0] === 'colour' && a.colour && TINT[a.colour]) o.top = ['six-tee', TINT[a.colour]]; return o; };
  function frame() { root.className = 'ch'; root.innerHTML = `<section class="ch-ask"><div class="ch-bar" id="bar"></div><div id="chq"></div></section><section class="ch-stage" id="stage" aria-hidden="true"><div id="d"></div></section>`; doll = Doll.make($('#d')); }
  const bar = () => { $('#bar').innerHTML = STEPS.map((s, i) => `<button data-at="${i}" ${i > at ? 'disabled' : ''} class="${i <= at ? 'on' : ''}" aria-label="Step ${i + 1}, ${s[1]}" ${i === at ? 'aria-current="step"' : ''}></button>`).join(''); };
  const nav = (ok, t) => `<div class="ch-nav">${at ? '<button class="btn line" data-back>Back</button>' : ''}<button class="btn cobalt" data-next ${ok ? '' : 'disabled'}>${t || 'Next'}</button></div>`;
  function ask(focus) {
    const k = STEPS[at][0], q = $('#chq'); bar(); root.classList.toggle('wide', k === 'taste'); $('#stage').hidden = k === 'taste'; let h = `<h1 tabindex="-1">${STEPS[at][1]}</h1>`;
    if (k === 'who') h += `<p>Pick the person closest to you. The outfits are tried on them, at your height and weight.</p><div class="ppl" role="group" aria-label="Model">${Object.entries(Doll.PEOPLE).map(([i, p]) => `<button data-who="${i}" aria-pressed="${i === a.who}">${Doll.face(i)}${p.name}</button>`).join('')}</div><div class="ch-two"><label>Height <b class="num" id="hv">${a.height} cm</b><input type="range" id="h" min="145" max="195" value="${a.height}"></label><label>Weight <b class="num" id="wv">${a.weight} kg</b><input type="range" id="w" min="40" max="120" value="${a.weight}"></label></div>${nav(1)}`;
    if (k === 'where') h += `<div class="opts" role="group" aria-label="Where">${Object.entries(Decide.WHERE).map(([i, t]) => `<button data-where="${i}" aria-pressed="${a.where === i}"><b>${t}</b><span>${{ work: 'Office, interviews, meetings', weekend: 'Mall, errands, coffee', night: 'Dinner, a date, a gig', trip: 'Baguio, the beach, a flight', home: 'Sofa, video calls, the sari-sari store' }[i]}</span></button>`).join('')}</div>${nav(a.where)}`;
    if (k === 'taste') h += '<p>Go with your first feeling. Four quick rounds, and only the top changes.</p><div id="tot"></div><div class="ch-nav"><button class="btn line" data-back>Back</button></div>';
    if (k === 'colour') h += `<div class="opts" role="group" aria-label="Colour">${[['any', 'No preference', 'Show me what fits best'], ['dark', 'Keep it dark', 'Black, navy, charcoal'], ['light', 'Keep it light', 'White, cream, oat'], ['colour', 'Give me colour', 'Red, bronze, lilac, cobalt']].map(([i, t, s]) => `<button data-colour="${i}" aria-pressed="${a.colour === i}"><b>${t}</b><span>${s}</span></button>`).join('')}</div>${nav(a.colour)}`;
    if (k === 'money') h += `<p class="money num" id="bv">${M.peso(a.budget)}</p><input type="range" id="b" min="1000" max="10000" step="100" value="${a.budget}" aria-label="Budget"><p style="margin-top:22px">Already own some of it? We leave those out of the total.</p><div class="chips" style="margin-top:10px">${[['bottom', 'I have trousers'], ['shoes', 'I have shoes']].map(([i, t]) => `<button class="chip" data-skip="${i}" aria-pressed="${a.skip.includes(i)}">${t}</button>`).join('')}</div>${nav(1, 'Show my outfits')}`;
    q.innerHTML = h; if (focus) $('h1', q).focus({ preventScroll: true });
    if (k === 'taste') Decide.rounds($('#tot'), { who: a.who, body: body(), done(m, l) { a.mood = m; a.liked = l; at++; ask(1); } }); else doll.set({ ...body(), ...hint() });
  }
  function result() {
    saveBody(); res = Decide.outfits(a); pick = 0; root.classList.remove('wide');
    if (!res.length) { at = 4; frame(); ask(); $('#chq').insertAdjacentHTML('beforeend', `<p class="note info" style="margin-top:20px" role="status">Nothing complete fits ${M.peso(a.budget)} yet. The lowest is ${M.peso(Decide.lowest(a))}. Raise the budget, or tell us what you already own.</p>`); return; }
    root.className = 'ch-res'; root.innerHTML = `<div class="wrap"><div class="res-head"><h1 tabindex="-1">${res.length === 3 ? 'Three outfits for you' : res.length === 2 ? 'Two outfits for you' : 'One outfit for you'}</h1><button class="btn line" data-again>Change my answers</button></div></div><div class="podium" id="pod">${res.map((o, i) => `<button data-pick="${i}"><span class="pd-doll"></span><span class="pd-cap"><b>${o.label}</b><span class="num">${M.peso(o.cost)}</span></span></button>`).join('')}</div><div class="wrap" id="why"></div>`;
    $$('#pod [data-pick]').forEach((el, i) => Doll.make($('.pd-doll', el)).set({ ...body(), ...res[i] })); why(); $('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  }
  function why() {
    const o = res[pick], rs = Decide.reasons(o, a); $$('#pod [data-pick]').forEach((e, i) => { e.setAttribute('aria-pressed', i === pick); e.classList.toggle('on', i === pick); });
    $('#why').innerHTML = `<div class="why"><div><h2>Why this one</h2><ul class="rs">${rs.map(r => `<li>${esc(r)}</li>`).join('')}</ul><div class="acts"><button class="btn cobalt" data-all>Add to bag, ${M.peso(o.cost)}</button><a class="btn line" href="studio.html?wear=${Decide.SLOT.map(s => o[s].join(':')).join(',')}">Open in fitting room</a></div></div>
      <ul class="its">${Decide.SLOT.map(s => { const p = M.byId[o[s][0]], own = a.skip.includes(s); return `<li><span class="th${p.cover ? ' fullpic' : ''}"><img src="${M.img(p, o[s][1])}" alt=""></span><div><a class="nm" href="product.html?id=${p.id}&color=${o[s][1]}">${esc(p.name)}</a><p class="mute">${esc(M.color(p, o[s][1]).name)}, size ${o[s][2]}</p><p>${own ? 'You have this' : M.peso(p.price)}</p></div><button class="btn sm line" data-swap="${s}" aria-label="Swap the ${esc(p.name)}">Swap</button></li>`; }).join('')}</ul></div>`;
  }
  /* next best piece for one slot, still inside the budget */
  function swap(s) {
    const o = res[pick], cur = M.byId[o[s][0]], l = M.shop.filter(p => p.slot === s && Doll.fits(p, a.who)).flatMap(p => p.colors.map(c => [p, c])).filter(([p]) => a.skip.includes(s) || o.cost - cur.price + p.price <= a.budget).sort((x, y) => y[0].for.includes(a.where) - x[0].for.includes(a.where)), i = l.findIndex(([p, c]) => p === cur && c.key === o[s][1]), n = l[(i + 1) % l.length];
    if (!n || l.length < 2) return App.toast('Nothing else fits the budget'); o[s] = [n[0].id, n[1].key, Decide.size(n[0])]; o.cost = Decide.price(o); const el = $(`#pod [data-pick="${pick}"]`), h = document.createElement('span'); h.className = 'pd-doll'; $('.pd-doll', el).replaceWith(h); Doll.make(h).set({ ...body(), ...o }); $('.pd-cap .num', el).textContent = M.peso(o.cost); why(); $(`[data-swap="${s}"]`).focus({ preventScroll: true });
  }
  root.addEventListener('click', e => {
    const q = s => e.target.closest(s); let b;
    if (b = q('[data-who]')) { const p = Doll.PEOPLE[b.dataset.who]; Object.assign(a, { who: b.dataset.who, height: p.height, weight: p.weight }); ask(); $(`[data-who="${a.who}"]`).focus(); }
    else if (b = q('[data-where]')) { a.where = b.dataset.where; ask(); $(`[data-where="${a.where}"]`).focus(); }
    else if (b = q('[data-colour]')) { a.colour = b.dataset.colour; ask(); $(`[data-colour="${a.colour}"]`).focus(); }
    else if (b = q('[data-skip]')) { const s = b.dataset.skip; a.skip = a.skip.includes(s) ? a.skip.filter(x => x !== s) : [...a.skip, s]; b.setAttribute('aria-pressed', a.skip.includes(s)); }
    else if (b = q('[data-at]')) { at = +b.dataset.at; ask(1); }
    else if (q('[data-back]')) { at--; ask(1); }
    else if (q('[data-next]')) { if (at === 0) saveBody(); if (at === 4) return result(); at++; if (STEPS[at][0] === 'taste' && a.mood && params.get('taste')) at++; ask(1); }
    else if (q('[data-again]')) { at = 0; frame(); ask(1); }
    else if (b = q('[data-swap]')) swap(b.dataset.swap);
    else if (q('[data-all]')) { Decide.SLOT.filter(s => !a.skip.includes(s)).forEach(s => bag.add(...res[pick][s])); App.toast('Outfit added to your bag', ['bag.html', 'View bag']); }
    else if (b = q('[data-pick]')) { pick = +b.dataset.pick; why(); }
  });
  root.addEventListener('input', e => { const t = e.target; if (t.id === 'h') { a.height = +t.value; $('#hv').textContent = a.height + ' cm'; } if (t.id === 'w') { a.weight = +t.value; $('#wv').textContent = a.weight + ' kg'; } if (t.id === 'b') { a.budget = +t.value; $('#bv').textContent = M.peso(a.budget); } if ('hw'.includes(t.id)) doll.set({ ...body(), ...hint() }); });
  frame(); ask();
})();
