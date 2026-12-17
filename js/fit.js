/* ==========================================================================
   MonSon size advice
   Turns height and weight into an estimate of chest, waist and hips, then
   compares that with the size chart. Typed-in measurements always win.
   SAMPLE CHART: replace CHART with each store's real numbers before launch.
   ========================================================================== */
window.MonSonRules = (function () {
  /* body range each size is made for, in cm */
  const CHART = {
    unisex: { chest: { S: [82, 90], M: [90, 98], L: [98, 106], XL: [106, 114], XXL: [114, 124] } },
    female: { chest: { XS: [74, 80], S: [80, 86], M: [86, 93], L: [93, 100], XL: [100, 108], XXL: [108, 118] }, waist: { XS: [56, 62], S: [62, 68], M: [68, 74], L: [74, 81], XL: [81, 89], XXL: [89, 99] }, hips: { XS: [82, 88], S: [88, 94], M: [94, 100], L: [100, 107], XL: [107, 115], XXL: [115, 125] } },
    male: { waist: { S: [66, 74], M: [74, 81], L: [81, 89], XL: [89, 98], XXL: [98, 110] }, hips: { S: [84, 91], M: [91, 97], L: [97, 104], XL: [104, 112], XXL: [112, 122] } }
  };
  const EASE = { Fitted: 1, Tailored: 8, Regular: 10, Relaxed: 15, Oversized: 22, Straight: 3, 'Wide leg': 3, 'One shape': 26 };
  const word = { tight: 'Too tight', snug: 'Snug', good: 'Good fit', roomy: 'Roomy', loose: 'Very loose' };
  function measure(b) {
    const h = b.height, w = b.weight, f = b.who === 'l2' || b.who === 'l6';
    const e = f ? { chest: h * .22 + w * .9, waist: h * .02 + w * .95 + 11, hips: h * .32 + w * .78 } : { chest: h * .29 + w * .62, waist: h * .06 + w * .92 + 6, hips: h * .27 + w * .72 };
    const m = {}; for (const k in e) m[k] = +(b[k] || e[k]).toFixed(0); return m;
  }
  const keys = p => p.cat === 'bottoms' ? ['waist', 'hips'] : p.cat === 'tops' || p.cat === 'outerwear' ? ['chest'] : [];
  function table(p) { const k = keys(p); if (!k.length) return null; const c = CHART[p.cat === 'bottoms' ? p.cut : p.cut === 'female' ? 'female' : 'unisex'], e = EASE[p.fitNote] || 8; return Object.fromEntries(p.sizes.map(s => [s, Object.fromEntries(k.map(q => [q, { body: c[q][s], garment: p.meas && p.meas[s] && +p.meas[s][q] || (c[q][s][0] + c[q][s][1]) / 2 + (q === 'waist' ? 2 : e) }]))])); }
  function advise(p, m) {
    const t = table(p); if (!t) return null;
    const at = s => { const notes = {}, room = {}; for (const k in t[s]) { const [a, b] = t[s][k].body, d = m[k] - (a + b) / 2, half = (b - a) / 2; room[k] = t[s][k].garment - m[k]; notes[k] = d > half + 4 ? 'tight' : d > half + .5 ? 'snug' : d > -half - 1 ? 'good' : d > -half - 9 ? 'roomy' : 'loose'; } return { size: s, notes, room }; };
    /* smallest size whose range still holds the larger of the measurements */
    let size = p.sizes[p.sizes.length - 1], stretch = true; for (const s of p.sizes) if (Object.entries(t[s]).every(([k, v]) => m[k] <= v.body[1] + .5)) { size = s; stretch = false; break; }
    return { best: { size }, stretch, at };
  }
  return { measure, advise, table, word };
})();
