/* ==========================================================================
   MonSon decision helpers: this-or-that rounds, outfit maker, reasons
   Used by the home page and by Help me choose.
   ========================================================================== */
window.Decide = (function () {
  const M = MONSON, { esc } = App, SLOT = ['top', 'bottom', 'shoes'];
  const WHERE = { work: 'Work', weekend: 'Weekend', night: 'Night out', trip: 'A trip', home: 'Home' };
  const MOOD = { plain: 'plain and easy', graphic: 'bold prints', sharp: 'sharp and neat', soft: 'soft and warm', tough: 'tough and worn-in' };
  /* each round puts two moods against each other */
  const ROUNDS = [['plain', 'graphic'], ['sharp', 'tough'], ['soft', 'tough'], ['plain', 'sharp'], ['graphic', 'soft']];
  const size = p => App.advice(p) ? App.advice(p).best.size : App.defaultSize(p), wear = (p, c) => [p.id, (c || p.colors[0]).key, size(p)];
  const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; }, sat = h => { const n = parseInt(h.slice(1), 16), v = [n >> 16, n >> 8 & 255, n & 255]; return Math.max(...v) - Math.min(...v); };
  const bright = h => sat(h) > 70;
  const tops = who => M.shop.filter(p => p.slot === 'top' && !p.fitText && Doll.fits(p, who));
  const price = o => SLOT.filter(s => !(o.skip || []).includes(s)).reduce((t, s) => t + M.byId[o[s][0]].price, 0);

  /* one pair of outfits for a round: same trousers and shoes, so only the top decides */
  function pair(i, who, seen) {
    const [a, b] = ROUNDS[i % ROUNDS.length], base = Doll.defaults(who), pick = m => { const l = tops(who).filter(p => p.mood[0] === m && !seen.has(p.id)), r = l.length ? l : tops(who).filter(p => p.mood.includes(m) && !seen.has(p.id)), p = r[Math.random() * r.length | 0]; seen.add(p.id); return { ...base, top: wear(p, p.colors[Math.random() * p.colors.length | 0]), mood: m }; };
    return [pick(a), pick(b)];
  }

  /* score every top with every bottom and pair of shoes, then keep three that differ */
  function outfits(a) {
    const who = a.who, like = a.mood || {}, all = s => M.shop.filter(p => p.slot === s && Doll.fits(p, who)), list = [];
    const base = p => (p.for.includes(a.where) ? 4 : 0) + p.mood.reduce((t, m, i) => t + (like[m] || 0) * (i ? .8 : 1.5), 0) + (a.liked || []).includes(p.id) * 1.5;
    const shade = c => a.colour === 'dark' ? (lum(c) < 70 ? 2 : 0) : a.colour === 'light' ? (lum(c) > 170 ? 2 : 0) : a.colour === 'colour' ? (bright(c) ? 2.4 : 0) : 0;
    for (const t of all('top')) for (const tc of t.colors) for (const b of all('bottom')) for (const bc of b.colors) for (const s of all('shoes')) for (const sc of s.colors) {
      const o = { top: wear(t, tc), bottom: wear(b, bc), shoes: wear(s, sc), skip: a.skip || [] }, cost = price(o), d = Math.abs(lum(tc.color) - lum(bc.color)); if (cost > a.budget) continue;
      let v = base(t) * 1.3 + base(b) + base(s) * .8 + shade(tc.color) + (d < 18 ? -2.2 : d > 60 ? 1 : 0) - (bright(tc.color) && bright(bc.color) && sat(bc.color) > 95 ? 1.5 : 0);
      if (s.id === 'derby' && (t.type === 'T-shirt' || /jeans/.test(b.id))) v -= 2; if (s.id === 'court-sneaker' && t.id === 'aisle-suit') v -= 1; if (t.id === 'aisle-suit') v += b.id === 'aisle-trousers' ? 4 : -3;
      list.push({ ...o, cost, v });
    }
    if (!list.length) return []; list.sort((x, y) => y.v - x.v); const best = list[0], out = [{ ...best, label: 'Best match' }];
    const cheap = list.filter(o => o.top[0] !== best.top[0] && o.cost <= best.cost * .9 && o.v > best.v * .45).sort((x, y) => (y.v - y.cost / 700) - (x.v - x.cost / 700))[0]; if (cheap) out.push({ ...cheap, label: 'Spend less' });
    const used = out.map(o => o.top[0]), m0 = M.byId[best.top[0]].mood[0], bold = list.find(o => !used.includes(o.top[0]) && M.byId[o.top[0]].mood[0] !== m0 && o.bottom.join() !== best.bottom.join()) || list.find(o => !used.includes(o.top[0])); if (bold) out.push({ ...bold, label: 'Something different' });
    return out;
  }
  /* the cheapest complete outfit this person can wear */
  const lowest = a => SLOT.filter(s => !a.skip.includes(s)).reduce((t, s) => t + Math.min(...M.shop.filter(p => p.slot === s && Doll.fits(p, a.who)).map(p => p.price)), 0);
  function reasons(o, a) {
    const t = M.byId[o.top[0]], b = M.byId[o.bottom[0]], r = [], adv = App.advice(t), hit = t.mood.find(m => (a.mood || {})[m] > 0);
    if (t.for.includes(a.where) && b.for.includes(a.where)) r.push(`Both the ${t.type.toLowerCase()} and the ${b.type.toLowerCase()} suit ${{ work: 'the office', weekend: 'a weekend', night: 'a night out', trip: 'a trip', home: 'a day at home' }[a.where]}.`);
    if (hit) r.push(`You kept picking ${MOOD[hit]}.`);
    if (adv && !adv.stretch) r.push(`It comes in your size: ${adv.best.size} on top, ${o.bottom[2]} below.`);
    const left = a.budget - o.cost; if (left >= 0 && left < 1e6) r.push(left > 50 ? `${M.peso(left)} under your budget.` : 'Right on your budget.');
    return r;
  }

  /* this-or-that: calls done(moodCounts, likedIds) after the last round */
  function rounds(el, { who, count = 4, done, body }) {
    let i = 0; const seen = new Set(), mood = {}, liked = []; el.classList.add('tot');
    el.innerHTML = `<div class="tot-two">${[0, 1].map(n => `<button class="tot-one" data-n="${n}"><span class="tot-doll"></span><span class="tot-cap"><b></b><small class="num"></small></span></button>`).join('')}</div><div class="tot-foot"><span class="num" aria-live="polite"></span><button class="text-link" data-none>Neither</button></div>`;
    const btn = [...el.querySelectorAll('.tot-one')], dolls = btn.map(b => { return Doll.make(b.querySelector('.tot-doll')); }); let now;
    function show() { now = pair(i, who, seen); now.forEach((o, n) => { dolls[n].set({ ...(body || Doll.me()), who, ...o }); const p = M.byId[o.top[0]]; btn[n].querySelector('b').textContent = p.name; btn[n].querySelector('small').textContent = M.peso(p.price); btn[n].classList.remove('yes', 'no'); }); el.querySelector('.tot-foot span').textContent = `${i + 1} of ${count}`; }
    const next = () => { i++; i >= count ? done(mood, liked) : show(); };
    el.onclick = e => { const b = e.target.closest('.tot-one'), x = e.target.closest('[data-none]'); if (!b && !x || el.dataset.wait) return; el.dataset.wait = 1; if (b) { const n = +b.dataset.n, o = now[n]; mood[o.mood] = (mood[o.mood] || 0) + 1; mood[now[1 - n].mood] = (mood[now[1 - n].mood] || 0) - .4; liked.push(o.top[0]); b.classList.add('yes'); btn[1 - n].classList.add('no'); } setTimeout(() => { delete el.dataset.wait; next(); }, b ? 420 : 80); };
    show();
  }
  return { WHERE, MOOD, SLOT, outfits, reasons, rounds, price, size, lowest };
})();
