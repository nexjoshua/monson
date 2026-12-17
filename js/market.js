/* ==========================================================================
   MonSon marketplace records: listings, orders, sellers, payouts.
   The shop, the seller portal and the admin area all read and change them here.

   Until Supabase is connected the records are SAMPLES, and every change is kept
   only in this browser. To go live, replace load() and keep() with Supabase
   queries that return the same shapes.

   Listing status : draft > review > live, or changes (sent back), or hidden
   Try-on status  : none > asked > building > ready
   Order status   : pack > shipped > delivered, or return > returned
   ========================================================================== */
window.Market = (function () {
  'use strict';
  const M = window.MONSON, KEY = 'monson.market.1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const saved = Object.assign({ edit: {}, add: [], orders: null, sellers: null, rate: 10 }, load());
  /* returns false when the browser has no room left, for example after many large photos */
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch (e) { return false; } };
  const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };

  /* ---------- listings ---------- */
  const PRE = { tops: 'TP', outerwear: 'JK', bottoms: 'BT', shoes: 'SH', extras: 'EX' };
  const seedStock = (p, i) => Object.fromEntries(p.sizes.map((s, n) => [s, p.store === 'ulit' ? 1 : 3 + (i * 7 + n * 5) % 21]));
  const base = M.products.map((p, i) => ({ id: p.id, product: p.id, sku: PRE[p.cat] + '-' + (1001 + i), store: p.store, name: p.name, cat: p.cat, price: p.price, pic: M.img(p), sizes: p.sizes, stock: seedStock(p, i), status: 'live', tryon: M.canTry(p) ? 'ready' : 'none', sent: day(20 + i % 30) }));
  const wait = (id, pid, color, name, kind, ago, o) => { const p = M.byId[pid]; return Object.assign({ id, sku: 'NEW-' + id.slice(1), store: p.store, name, cat: p.cat, type: p.type, price: p.price, pic: M.img(p, color), sizes: p.sizes, stock: Object.fromEntries(p.sizes.map(s => [s, 12])), fabric: p.fabric, fitNote: p.fitNote, about: p.desc, kind, status: 'review', tryon: 'asked', sent: day(ago) }, o); };
  const full = (sizes, keys, from, step) => Object.fromEntries(sizes.map((s, i) => [s, Object.fromEntries(keys.map((k, n) => [k, from[n] + i * step]))]));
  const U = ['S', 'M', 'L', 'XL', 'XXL'], W = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const queue = [
    wait('w1', 'pleat-trousers', 'olive', 'Pleated wide trousers, olive', 'New colour', 0, { meas: full(U, ['waist', 'hips', 'length'], [74, 98, 100], 5) }),
    wait('w2', 'wide-slacks', 'plum', 'Wide slacks, plum', 'New colour', 1, { meas: full(W, ['waist', 'hips', 'length'], [62, 90, 98], 5) }),
    wait('w3', 'six-tee', 'maroon', 'Heavy crew tee, maroon', 'New product', 1, { meas: {} }),
    wait('w4', 'straight-jeans', 'dark', 'Straight jeans, raw dark', 'New product', 2, { meas: full(U, ['waist', 'hips', 'length'], [74, 97, 102], 5), tryon: 'none' })
  ];
  const listings = () => [...saved.add, ...queue, ...base].map(l => Object.assign({}, l, saved.edit[l.id]));
  const listing = id => listings().find(l => l.id === id);
  const change = (id, o) => { const own = saved.add.find(l => l.id === id), was = own ? JSON.stringify(own) : JSON.stringify(saved.edit[id] || null); if (own) Object.assign(own, o); else saved.edit[id] = Object.assign({}, saved.edit[id], o); if (keep()) return true; if (own) { Object.keys(own).forEach(k => delete own[k]); Object.assign(own, JSON.parse(was)); } else if (was === 'null') delete saved.edit[id]; else saved.edit[id] = JSON.parse(was); return false; };
  const add = l => { const n = Object.assign({ id: 'n' + Date.now(), sku: 'NEW-' + String(Date.now()).slice(-4), status: 'draft', tryon: 'none', sent: day(0), mine: true, kind: 'New product' }, l); saved.add.unshift(n); if (keep()) return n; saved.add.shift(); return null; };
  const drop = id => { saved.add = saved.add.filter(l => l.id !== id); keep(); };
  const total = l => Object.values(l.stock || {}).reduce((a, b) => a + (+b || 0), 0);

  /* ---------- orders (sample people) ---------- */
  const o = (id, ago, who, city, status, items, x) => Object.assign({ id, date: day(ago), who, city, status, items: items.map(([i, c, z, q]) => ({ id: i, color: c, size: z, qty: q || 1 })) }, x);
  const sampleOrders = [
    o('MS-2041', 0, 'Sample shopper A', 'Antipolo', 'pack', [['six-tee', 'black', 'M', 2], ['straight-jeans', 'dark', 'M']]),
    o('MS-2040', 0, 'Sample shopper B', 'Pasig', 'pack', [['cloud-knit', 'lilac', 'S']]),
    o('MS-2038', 1, 'Sample shopper C', 'Cebu City', 'pack', [['office-shirt', 'sky', 'L'], ['derby', 'black', '42']]),
    o('MS-2033', 3, 'Sample shopper D', 'Marikina', 'shipped', [['fleece-zip', 'navy', 'L']], { courier: 'Sample courier', track: 'SAMPLE-0033' }),
    o('MS-2027', 6, 'Sample shopper E', 'Davao City', 'return', [['six-tee', 'white', 'S']], { courier: 'Sample courier', track: 'SAMPLE-0027', why: 'Too tight at the chest' }),
    o('MS-2019', 9, 'Sample shopper F', 'Taytay', 'delivered', [['mark-tee', 'cobalt', 'M'], ['six-tee', 'navy', 'M']], { courier: 'Sample courier', track: 'SAMPLE-0019' }),
    o('MS-2012', 12, 'Sample shopper G', 'Quezon City', 'delivered', [['wide-slacks', 'black', 'M'], ['court-sneaker', 'white', '38']], { courier: 'Sample courier', track: 'SAMPLE-0012' })
  ];
  /* one order can hold pieces from several stores: each store gets its own parcel */
  const split = () => { const out = []; sampleOrders.forEach(x => { const by = {}; x.items.forEach(i => { const s = M.byId[i.id].store; (by[s] = by[s] || []).push(i); }); Object.entries(by).forEach(([store, items], n) => out.push(Object.assign({}, x, { id: x.id + '-' + (n + 1), order: x.id, store, items }))); }); return out; };
  if (!saved.orders) saved.orders = split();
  const sum = x => x.items.reduce((t, i) => t + (i.price || M.byId[i.id].price) * i.qty, 0);
  const setOrder = (id, x) => { Object.assign(saved.orders.find(i => i.id === id), x); keep(); };
  function place(customer, items) {
    const id = 'MS-' + (3000 + saved.orders.filter(x => x.test).length * 7 + new Date().getDate()), by = {}; items.forEach(i => { const s = M.byId[i.id].store; (by[s] = by[s] || []).push({ id: i.id, color: i.color, size: i.size, qty: i.qty, price: M.byId[i.id].price }); });
    const made = Object.entries(by).map(([store, its], n) => ({ id: id + '-' + (n + 1), order: id, date: day(0), who: customer.name, city: 'Test order', status: 'pack', store, items: its, test: true, pay: customer.pay })); saved.orders.unshift(...made); return keep() ? id : null;
  }

  /* ---------- sellers ---------- */
  if (!saved.sellers) saved.sellers = [
    { id: 's1', store: 'Sample: Linen House', name: 'Sample applicant', city: 'Lipa', link: '', about: 'Linen shirts and shorts for men and women. 24 pieces, sizes S to XL.', status: 'asked', date: day(1) },
    { id: 's2', store: 'Sample: Old Court', name: 'Sample applicant', city: 'Makati', link: '', about: 'Retro sneakers, our own label. Six models.', status: 'asked', date: day(3) }
  ];
  const apply = f => { saved.sellers.unshift(Object.assign({ id: 's' + Date.now(), status: 'asked', date: day(0) }, f)); return keep(); };
  const setSeller = (id, x) => { Object.assign(saved.sellers.find(s => s.id === id), x); keep(); };

  /* ---------- what the shop sees ---------- */
  const SLOT = { tops: 'top', outerwear: 'top', bottoms: 'bottom', shoes: 'shoes' };
  listings().forEach(l => {
    const p = M.byId[l.product]; if (p) { p.price = l.price; p.stock = l.stock; p.hidden = l.status !== 'live'; return; }
    if (!l.mine || l.status !== 'live') return;
    const n = { id: l.id, store: l.store, name: l.name, cat: l.cat, type: l.type || 'New', price: l.price, fitNote: l.fitNote || 'Regular', fabric: l.fabric || '', desc: l.about || '', colors: [{ key: 'one', name: l.colorName || 'As shown', color: l.color || '#cccccc' }], sizes: l.sizes, cut: l.cut || 'unisex', only: l.cut === 'female' ? 'f' : l.cut === 'male' ? 'm' : undefined, slot: SLOT[l.cat], photos: [], for: [], mood: [], cover: true, pic: l.pic, stock: l.stock, meas: l.meas };
    M.products.unshift(n); M.byId[n.id] = n;
  });
  const img = M.img; M.img = (p, key) => p.pic || img(p, key);
  M.shop = M.products.filter(p => !p.hidden);
  const left = (p, size) => p.stock && p.stock[size] !== undefined ? +p.stock[size] : 99;

  return { listings, listing, change, add, drop, total, orders: () => saved.orders, setOrder, sum, place, sellers: () => saved.sellers, apply, setSeller, left, day, rate: v => { if (v !== undefined) { saved.rate = v; keep(); } return saved.rate; }, reset: () => { try { localStorage.removeItem(KEY); } catch (e) { } } };
})();
