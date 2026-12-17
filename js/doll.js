/* ==========================================================================
   MonSon models
   Seven people. When an outfit was photographed on the person (MONSON.full in
   data.js) the real photo is shown. Any other mix is built from photo layers
   (assets/fit/, 800 x 1600, one shared pose).

   const d = Doll.make(element);
   d.set({ who, height, weight, tone, top, bottom, shoes })   dress the person
   top, bottom and shoes are [product id, colour key, size].
   ========================================================================== */
window.Doll = (function () {
  'use strict';
  const M = window.MONSON, DIR = 'assets/fit/';
  const PEOPLE = {
    l1: { name: 'Marco', f: 0, skin: [197, 145, 121], height: 176, weight: 70 }, l3: { name: 'Paolo', f: 0, skin: [211, 154, 122], height: 170, weight: 62 }, l4: { name: 'Enzo', f: 0, skin: [212, 156, 127], height: 174, weight: 72 },
    l5: { name: 'Andre', f: 0, skin: [185, 124, 94], height: 182, weight: 78 }, l7: { name: 'Jomar', f: 0, skin: [206, 148, 119], height: 167, weight: 60 }, l2: { name: 'Bea', f: 1, skin: [182, 136, 118], height: 157, weight: 50 }, l6: { name: 'Tess', f: 1, skin: [210, 149, 119], height: 163, weight: 60 }
  };
  const TONES = [['', 'Their own'], ['238,190,162', 'Light'], ['222,168,134', 'Light medium'], ['196,140,106', 'Medium'], ['164,110,80', 'Tan'], ['128,82,58', 'Deep'], ['94,60,44', 'Very deep']];
  /* measured from the photos: shoes [centre x, sole y]; legs: c crotch, s line between the legs, a centre line of each leg [y, x]; arms [y, x] */
  const FEET = {"l1":[[268,1545],[490,1541]],"l2":[[300,1533],[608,1546]],"l3":[[339,1523],[574,1545]],"l4":[[323,1530],[594,1545]],"l5":[[342,1545],[582,1542]],"l6":[[300,1528],[598,1546]],"l7":[[346,1535],[595,1545]]};
  const LEGS = {"l1":{"c":964,"s":[[0,397],[964,397],[1024,396],[1084,396],[1144,398],[1204,396],[1264,393],[1324,388],[1384,378],[1444,381]],"a":[[[850,324],[964,316],[1024,310],[1084,306],[1144,302],[1204,300],[1264,299],[1324,298],[1384,288],[1444,290]],[[850,482],[964,480],[1024,482],[1084,484],[1144,486],[1204,484],[1264,480],[1324,476],[1384,468],[1444,461]]]},"l2":{"c":908,"s":[[0,358],[908,358],[968,362],[1028,366],[1088,372],[1148,379],[1208,388],[1268,402],[1328,414],[1388,430],[1448,432]],"a":[[[850,276],[908,276],[968,271],[1028,270],[1088,271],[1148,273],[1208,278],[1268,286],[1328,294],[1388,308],[1448,310]],[[850,433],[908,442],[968,455],[1028,469],[1088,481],[1148,494],[1208,510],[1268,524],[1328,536],[1388,556],[1448,554]]]},"l3":{"c":968,"s":[[0,414],[968,414],[1028,420],[1088,422],[1148,422],[1208,430],[1268,432],[1328,434],[1388,444],[1448,450]],"a":[[[850,326],[968,326],[1028,326],[1088,324],[1148,318],[1208,321],[1268,321],[1328,326],[1388,340],[1448,346]],[[850,487],[968,498],[1028,511],[1088,520],[1148,526],[1208,534],[1268,540],[1328,550],[1388,558],[1448,552]]]},"l4":{"c":960,"s":[[0,410],[960,410],[1020,412],[1080,414],[1140,417],[1200,424],[1260,432],[1320,436],[1380,442],[1440,449]],"a":[[[850,326],[960,326],[1020,326],[1080,326],[1140,325],[1200,326],[1260,331],[1320,334],[1380,335],[1440,338]],[[850,486],[960,496],[1020,504],[1080,514],[1140,522],[1200,530],[1260,538],[1320,549],[1380,558],[1440,564]]]},"l5":{"c":964,"s":[[0,406],[964,406],[1024,409],[1084,413],[1144,417],[1204,418],[1264,420],[1324,422],[1384,424],[1444,436]],"a":[[[850,328],[964,330],[1024,326],[1084,324],[1144,321],[1204,317],[1264,319],[1324,322],[1384,326],[1444,341]],[[850,485],[964,488],[1024,500],[1084,508],[1144,516],[1204,524],[1264,526],[1324,530],[1384,533],[1444,532]]]},"l6":{"c":976,"s":[[0,371],[976,371],[1036,380],[1096,387],[1156,392],[1216,399],[1276,404],[1336,408],[1396,415],[1456,419]],"a":[[[850,280],[976,282],[1036,282],[1096,281],[1156,281],[1216,282],[1276,284],[1336,288],[1396,294],[1456,298]],[[850,446],[976,460],[1036,476],[1096,490],[1156,502],[1216,514],[1276,522],[1336,528],[1396,534],[1456,544]]]},"l7":{"c":960,"s":[[0,409],[960,409],[1020,413],[1080,419],[1140,422],[1200,429],[1260,438],[1320,445],[1380,452],[1440,456]],"a":[[[850,331],[960,332],[1020,334],[1080,332],[1140,333],[1200,336],[1260,343],[1320,351],[1380,358],[1440,364]],[[850,478],[960,489],[1020,499],[1080,511],[1140,518],[1200,530],[1260,537],[1320,542],[1380,548],[1440,555]]]}};
  const ARMS = {"m":[[[400,246],[612,234],[820,233],[960,240]],[[400,548],[612,559],[820,560],[960,552]]],"f":[[[400,200],[600,174],[800,175],[960,180]],[[400,474],[600,517],[800,517],[960,510]]]};
  const ARMSKIN = { m: [186, 128, 107], f: [205, 158, 138] };
  /* tops that come with separate sleeves, and tops with a tall collar */
  const SLEEVE = new Set(['long705', 'charcoallong', 'sweatwhite', 'navyzip', 'rustbomber', 'olivezip', 'lilacknit', 'bomber', 'biker', 'shirtblue', 'shirtsky', 'shirtgreysage', 'shirtstripe', 'flannel', 'overshirt', 'field', 'suit']);
  const ROLLED = new Set(['shirtblue', 'shirtsky', 'shirtgreysage', 'shirtstripe', 'flannel', 'overshirt', 'field']);
  const COLLAR = new Set(['shirtblue', 'shirtsky', 'shirtgreysage', 'shirtstripe', 'flannel', 'overshirt', 'field', 'whiteshirt', 'olivezip', 'bomber', 'biker']);
  const BACK = new Set(['navyzip', 'rustbomber']);
  const fits = (p, who) => M.canTry(p) && (!p.only || (p.only === 'f') === !!PEOPLE[who].f);
  /* the outfit photographed on this person, if there is one; each person starts in their first one */
  const key = x => x && M.byId[x[0]] ? x[0] + ':' + M.color(M.byId[x[0]], x[1]).key : '', photoOf = o => M.full.find(f => f.who === o.who && ['top', 'bottom', 'shoes'].every(s => f[s].join(':') === key(o[s])));
  const defaults = who => { const f = M.full.find(x => x.who === who); return { top: [...f.top], bottom: [...f.bottom], shoes: [...f.shoes] }; };

  const cache = {}, loadAt = f => cache[f] = cache[f] || new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete cache[f]; r(null); }; i.src = f; }), load = f => loadAt(DIR + f + '.webp');
  const lerp = (a, b, t) => a + (b - a) * t, rad = d => d * Math.PI / 180;
  const at = (line, y) => { if (y <= line[0][0]) return line[0][1]; for (let i = 1; i < line.length; i++) if (y <= line[i][0]) return lerp(line[i - 1][1], line[i][1], (y - line[i - 1][0]) / (line[i][0] - line[i - 1][0])); return line[line.length - 1][1]; };

  /* ---------- poses: angles in degrees, distances in picture pixels ---------- */
  const REST = { hL: 0, hR: 0, kL: 0, kR: 0, oL: 0, oR: 0, px: 0, air: 0, lean: 0, roll: 0, twist: 0, aL: 2, aR: 2, eL: 4, eR: 4, iL: 0, iR: 0, ht: 0, hx: 0, hy: 0, br: 0, seat: 0, flap: 0, n: 0, kw: 70, fw: 60 };
  const POSE = {
    stand: t => ({ ...REST, br: Math.sin(t * 1.5) }),
  };

  /* ---------- one person ---------- */
  function make(el, opt) {
    el.classList.add('doll'); el.innerHTML = '<div class="doll-in"><canvas></canvas></div>';
    const box = el.firstElementChild, cv = box.firstElementChild, g = cv.getContext('2d'), MX = 100, MT = 20, VW = 1000, VH = 1760;
    let st = { who: 'l3' }, run = 0, R = null, q = 1, hgt = 0, pic = null, wide = 1;
    const part = (x, y, w, h, paint) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const k = c.getContext('2d'); k.setTransform(q, 0, 0, q, -x * q, -y * q); k.imageSmoothingQuality = 'high'; paint(k); return { c, x, y, w, h }; };
    /* photo layer with its skin colour changed. Works without reading pixels, so it also runs from a double-clicked file */
    function skin(k, img, a, b, x, y, w, h) {
      if (!img) return; const c = part(x, y, w, h, z => { z.fillStyle = `rgb(${a.join(',')})`; z.drawImage(img, 0, 0, 800, 1600); z.globalCompositeOperation = 'destination-over'; z.fillRect(x, y, w, h); const r = a.map((v, i) => b[i] / v); const css = f => `rgb(${r.map(f).join(',')})`; z.globalCompositeOperation = 'multiply'; z.fillStyle = css(v => Math.round(Math.min(1, v) * 255)); z.fillRect(x, y, w, h); if (r.some(v => v > 1)) { z.globalCompositeOperation = 'color-dodge'; z.fillStyle = css(v => Math.round((1 - 1 / Math.max(1, v)) * 255)); z.fillRect(x, y, w, h); } z.globalCompositeOperation = 'destination-in'; z.drawImage(img, 0, 0, 800, 1600); }); k.drawImage(c.c, x, y, c.c.width / q, c.c.height / q);
    }
    /* picture size for this box; returns how wide the body is drawn for this weight */
    function size(w, h) {
      const H = st.real ? h / 1.794 : 100; box.style.height = H.toFixed(1) + '%'; box.style.bottom = st.real ? (2 - H * .034).toFixed(2) + '%' : 0;
      const px = (box.clientHeight || 600) * 1.1 * Math.min(2, window.devicePixelRatio || 1); q = Math.max(.35, Math.min(1, Math.ceil(px / VH * 10) / 10)); cv.width = VW * q; cv.height = VH * q;
      return Math.max(.93, Math.min(1.2, 1 + (w / (h / 100) ** 2 - 22) * .0125));
    }
    function done() { const who = PEOPLE[st.who], nm = s => M.byId[st[s][0]].name; hgt = box.clientHeight; el.classList.add('ready'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${who.name} wearing ${nm('top')}, ${nm('bottom')} and ${nm('shoes')}`); el.dispatchEvent(new CustomEvent('drawn', { detail: { photo: pic ? pic.name : '', kx: wide } })); }
    function set(o) {
      st = Object.assign({}, st, o); const who = PEOPLE[st.who], gk = who.f ? 'f' : 'm', my = ++run, d = defaults(st.who);
      ['top', 'bottom', 'shoes'].forEach(s => { if (!st[s] || !M.byId[st[s][0]] || !fits(M.byId[st[s][0]], st.who)) st[s] = d[s]; });
      const lay = s => M.color(M.byId[st[s][0]], st[s][1]).fit, top = lay('top'), bot = lay('bottom'), sho = lay('shoes'), base = who.f ? 'l6' : 'l3', slv = SLEEVE.has(top);
      const want = { bot: 'bot_' + bot, shL: `shoe_${sho}_L`, shR: `shoe_${sho}_R`, neck: (COLLAR.has(top) ? 'neckc_' : 'neck_') + base, head: 'head_' + st.who, skin: st.tone ? 'skin_' + st.who : 0, hair: st.who === 'l2' ? 'hair_l2' : 0, arm: 'arm_' + gk, top: `t_${gk}_${top}`, slv: slv ? `s_${gk}_${top}` : 0, back: BACK.has(top) ? `b_${gk}_${top}` : 0 };
      /* a real photo: no skin change, and only in the size that fits (other sizes are built from layers, so the change shows) */
      const shot = !st.tone && !st.layers && photoOf(st), w0 = st.weight || who.weight, h0 = st.height || who.height, tp = M.byId[st.top[0]], adv = shot && !st.anySize && st.top[2] && MonSonRules.advise(tp, MonSonRules.measure({ ...st, height: h0, weight: w0 }));
      if (shot && (!adv || adv.best.size === st.top[2])) {
        loadAt('assets/img/looks/' + shot.pic + '.webp').then(i => {
          if (my !== run || !i) return; const kx = size(w0, h0); R = null; pic = { img: i, name: shot.pic }; wide = kx; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, VW, VH); g.imageSmoothingQuality = 'high';
          g.save(); g.translate(MX + 400, MT + 1550); g.scale(330, 40); const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1); sh.addColorStop(0, 'rgba(31,26,92,.42)'); sh.addColorStop(.6, 'rgba(31,26,92,.12)'); sh.addColorStop(1, 'rgba(31,26,92,0)'); g.fillStyle = sh; g.fillRect(-1, -1, 2, 2); g.restore();
          g.drawImage(i, MX + 400 - 400 * kx, MT, 800 * kx, 1600); done();
        }); return st;
      }
      Promise.all(Object.entries(want).map(([k, f]) => f ? load(f).then(i => [k, i]) : [k, null])).then(l => {
        if (my !== run) return; const I = Object.fromEntries(l), tone = st.tone ? st.tone.split(',').map(Number) : who.skin, cx = who.f ? 334 : 394, full = k => i => i && k.drawImage(i, 0, 0, 800, 1600);
        const w = w0, h = h0, p = tp, z = st.top[2], a = z && MonSonRules.advise(p, MonSonRules.measure({ ...st, height: h, weight: w })), step = a ? Math.max(-3, Math.min(3, p.sizes.indexOf(z) - p.sizes.indexOf(a.best.size))) : 0, sx = 1 + step * .042, sy = 1 + step * .03, kx = size(w, h);
        const bk = bot.slice(0, 2), G = LEGS[bk], sized = (k, i, ox) => { if (!i) return; k.save(); k.translate(ox, 368); k.scale(sx, sy); k.translate(-ox, -368); k.drawImage(i, 0, 0, 800, 1600); k.restore(); };
        const mid = who.f ? 356 : 397, waist = k => { k.beginPath(); k.moveTo(mid - 139, 0); k.lineTo(mid - 139, who.f ? 740 : 800); k.quadraticCurveTo(mid - 142, 860, mid - 196, 930); k.lineTo(-400, 930); k.lineTo(-400, 1700); k.lineTo(1200, 1700); k.lineTo(1200, 930); k.lineTo(mid + 196, 930); k.quadraticCurveTo(mid + 142, 860, mid + 139, who.f ? 740 : 800); k.lineTo(mid + 139, 0); k.closePath(); k.clip(); };
        const legs = [0, 1].map(i => part(i ? G.s[0][1] - 40 : 110, 790, i ? 430 : 350, 790, k => {
          const S = FEET[sho][i], T = FEET[bk][i], sc = who.f && !PEOPLE[sho].f ? .93 : 1; k.save(); k.translate(T[0], T[1]); k.scale(sc, sc); k.translate(-S[0], -S[1]); full(k)(I[i ? 'shR' : 'shL']); k.restore();
          k.save(); k.beginPath(); const e = i ? 1200 : -400; k.moveTo(e, 0); G.s.forEach(([y, x], n) => k.lineTo(x + (y < G.c ? (i ? -10 : 10) : 0), n ? y : 0)); k.lineTo(G.s[G.s.length - 1][1], 1600); k.lineTo(e, 1600); k.clip(); waist(k); full(k)(I.bot); k.restore();
        }));
        const hip = part(110, 620, 600, G.c - 600, k => { k.save(); waist(k); full(k)(I.bot); k.restore(); const f = k.createLinearGradient(0, Math.max(846, G.c - 96), 0, G.c - 12); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); k.globalCompositeOperation = 'destination-out'; k.fillStyle = f; k.fillRect(0, Math.max(846, G.c - 96), 800, 240); [-1, 1].forEach(d => { const e = k.createLinearGradient(mid + d * 88, 826, mid + d * 112, 866); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, '#000'); k.fillStyle = e; k.fillRect(d > 0 ? mid + 50 : 0, 790, d > 0 ? 800 : mid - 50, 300); }); });
        const neck = part(180, 300, 420, 230, k => { full(k)(I.back); skin(k, I.neck, PEOPLE[base].skin, tone, 180, 300, 420, 230); });
        const head = part(180, 100, 420, 330, k => { full(k)(I.head); if (I.skin) skin(k, I.skin, who.skin, tone, 180, 100, 420, 330); });
        const hair = I.hair && part(180, 300, 420, 330, full2 => full2.drawImage(I.hair, 0, 0, 800, 1600)), torso = part(40, 290, 720, 640, k => sized(k, I.top, cx));
        const arms = [0, 1].map(i => part(i ? cx : 40, 380, i ? 720 - cx : cx - 40, 640, k => { k.save(); if (slv) { k.beginPath(); k.rect(0, ROLLED.has(top) ? 650 : 780, 800, 900); k.clip(); } skin(k, I.arm, ARMSKIN[gk], tone, 40, 380, 720, 640); k.restore(); sized(k, I.slv, cx); }));
        R = { cx, kx, hk: 1 + (kx - 1) * .4, sx, G, bk, legs, hip, neck, head, hair, torso, arms, slv, gk, f: who.f, under: top === 'poncho', armY: { whiteshirt: 600, babytee: 504 }[top] || 480, sleeveW: 78 * Math.max(1, sx) };
        pic = null; draw(POSE.stand(0)); done();
      });
      return st;
    }

    /* ---------- drawing ---------- */
    const D = 2900, CAM = 720;
    function draw(P) {
      if (!R) return; const { cx, kx, G } = R, T = (a, b, c, d, e, f) => g.setTransform(a * q, b * q, c * q, d * q, (e + MX) * q, (f + MT) * q), put = (p, f) => { f(); g.drawImage(p.c, p.x, p.y, p.c.width / q, p.c.height / q); };
      const proj = (x, y, z) => { const s = 1 / (1 - z / D); return { x: cx + (x - cx) * s * kx, y: CAM + (y - CAM) * s, s: s * kx, z }; };
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high';
      /* legs in space */
      const leg = [0, 1].map(i => {
        const A = G.a[i], s = i ? 'R' : 'L', sd = i ? 1 : -1, th = rad(P['h' + s]), sh = rad(P['h' + s] - P['k' + s]), X = y => at(A, y), J = [850, 1168, 1478, 1552], L = [J[1] - J[0], J[2] - J[1], J[3] - J[2]], nx = (y, w) => lerp(X(y), cx + sd * w, P.n);
        const hp = [X(J[0]), J[0], 0], kn = [nx(J[1], P.kw), hp[1] + L[0] * Math.cos(th), L[0] * Math.sin(th)], an = [nx(J[2], P.fw), kn[1] + L[1] * Math.cos(sh), kn[2] + L[1] * Math.sin(sh)], lift = Math.max(0, -sh), ft = [an[0] + X(J[3]) - X(J[2]), an[1] + L[2] * (1 - .25 * Math.sin(lift)), an[2] - 20 * Math.sin(lift)];
        return { J, pts: [hp, kn, an, ft], A, sole: ft[1] };
      });
      const py = 1552 - Math.max(leg[0].sole, leg[1].sole) - P.air, dx = P.px, roll = rad(P.roll), seat = P.seat;
      leg.forEach((l, i) => { const r = (l.pts[0][0] - cx) * Math.tan(roll); l.pts.forEach((p, n) => { p[0] += dx * (1 - n * .3); p[1] += py + r * (n ? .35 : 1); }); });
      /* ground shadow and seat */
      const gy = CAM + (1545 - CAM), sh = g.createRadialGradient(0, 0, 0, 0, 0, 1); sh.addColorStop(0, `rgba(31,26,92,${(.42 - P.air * .005).toFixed(3)})`); sh.addColorStop(.6, 'rgba(31,26,92,.12)'); sh.addColorStop(1, 'rgba(31,26,92,0)'); T(330 + seat * 30, 0, 0, 40 + seat * 22, cx + 24 + dx * .5, gy + 6 + seat * 26); g.fillStyle = sh; g.fillRect(-1, -1, 2, 2);
      const stool = () => { if (seat < .02) return; g.globalAlpha = Math.min(1, seat * 1.6); const yT = 850 + py + 56, w = 200; T(1, 0, 0, 1, cx + dx, 0); const b = g.createLinearGradient(-w, 0, w, 0); b.addColorStop(0, '#3f39c9'); b.addColorStop(.3, '#5a53ee'); b.addColorStop(1, '#342eae'); g.fillStyle = b; g.beginPath(); g.moveTo(-w, 1540); g.lineTo(-w, yT + 40); g.quadraticCurveTo(-w, yT, -w + 46, yT); g.lineTo(w - 46, yT); g.quadraticCurveTo(w, yT, w, yT + 40); g.lineTo(w, 1540); g.closePath(); g.fill(); const u = g.createLinearGradient(0, yT, 0, 1540); u.addColorStop(0, 'rgba(12,8,60,.5)'); u.addColorStop(.5, 'rgba(12,8,60,.18)'); u.addColorStop(1, 'rgba(12,8,60,.4)'); g.fillStyle = u; g.fill(); g.globalAlpha = 1; };

      /* bend a limb: walk down its rows and lay each one along the bones */
      const ribbon = (p, line, J, pts, hw, y0, y1, opt) => {
        const soft = opt.soft, B = y => { let i = 0; while (i < J.length - 2 && y > J[i + 1]) i++; const seg = (n, v) => { const u = (v - J[n]) / (J[n + 1] - J[n]), a = pts[n], b = pts[n + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }; for (let n = 1; n < J.length - 1; n++) { const d = y - J[n], r = soft[n - 1]; if (Math.abs(d) < r) { const a = seg(n - 1, J[n] - r), c = seg(n, J[n] + r), m = pts[n], u = (d + r) / (2 * r); return [0, 1, 2].map(k => (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * m[k] + u * u * c[k]); } } return seg(i, y); };
        const rest = y => { let i = 0; while (i < J.length - 2 && y > J[i + 1]) i++; return lerp(at(line, J[i]), at(line, J[i + 1]), (y - J[i]) / (J[i + 1] - J[i])); };
        const rows = [];
        const P3 = y => { const b = B(y), o = at(line, y) - rest(y) + (opt.wave ? opt.wave(y) : 0); return proj(b[0] + o, b[1], b[2]); };
        const raw = y => { const a = P3(y - 22), b = P3(y + 22), dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy); return n < 3 ? 0 : Math.atan2(-dx, dy) * Math.min(1, n / 18); };
        const ang = y => { if (!opt.foot || y < 1446) return raw(y); const u = Math.min(1, (y - 1446) / 50); return raw(1446) * (1 - u * .8); };
        const turn = (y, st) => { let d = ang(y + st * 1.5) - ang(y - st * .5); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.min(.5, Math.abs(d)); };
        /* fine rows where the limb bends, wider rows where it is straight */
        for (let y = y0; y < y1;) { const h = turn(y, opt.step) > .035 ? 1.5 : opt.step; rows.push([y, h]); y += h; } if (opt.up) rows.reverse();
        for (const [y, st] of rows) {
          const a = P3(y), b = P3(y + st), r = ang(y + st / 2), c = Math.cos(r), s = Math.sin(r), n = Math.max(.7, Math.hypot(b.x - a.x, b.y - a.y)), x = at(line, y); T(c, s, -s, c, a.x, a.y);
          const X0 = Math.max(p.x, x - hw), X1 = Math.min(p.x + p.w, x + hw), ex = n / st > .5 ? st + 1 : st, Y0 = Math.floor((y - p.y) * q), Y1 = Math.min(p.c.height, Math.ceil((y + st + ex - p.y) * q)); if (Y0 < 0 || X1 <= X0 || Y1 <= Y0) continue;
          g.drawImage(p.c, (X0 - p.x) * q, Y0, (X1 - X0) * q, Y1 - Y0, (X0 - x) * a.s, (Y0 / q + p.y - y) * n / st, (X1 - X0) * a.s, (Y1 - Y0) / q * n / st + hw * 1.25 * turn(y, st));
        }
      };
      const still = !P.hL && !P.hR && !P.kL && !P.kR, tm = performance.now() / 1000, stp = q < .55 ? 5 : 4;
      const drawLegs = () => [0, 1].sort((a, b) => leg[a].pts[2][2] - leg[b].pts[2][2]).forEach(i => {
        const l = leg[i]; ribbon(R.legs[i], l.A, l.J, l.pts, 200, 798, 1576, { foot: 1, step: stp, soft: [seat > .5 ? 34 : 74, 34], up: l.pts[2][2] < l.pts[1][2] - 40 && seat < .5, wave: P.flap ? y => P.flap * Math.sin(y * .017 - tm * 9 + i * 2) * Math.max(0, (y - 1000) / 480) * (y < 1478 ? 1 : 0) : 0 });
      });
      const base = (f, e) => { const c = Math.cos(f), s = Math.sin(f); return [c, s, -s, c, e]; };
      const body = (a, cxp, cyp, mx, my, kx2, ky2) => { const c = Math.cos(a), s = Math.sin(a); /* rotate and scale about a point, then move */ T(c * kx2, s * kx2, -s * ky2, c * ky2, cxp + mx - (c * kx2 * cxp - s * ky2 * cyp), cyp + my - (s * kx2 * cxp + c * ky2 * cyp)); };
      const hips = () => put(R.hip, () => body(roll, cx, 850, dx, py + seat * 24, kx, 1 - seat * .06));
      if (seat > .5) { hips(); stool(); drawLegs(); } else { stool(); drawLegs(); hips(); }
      /* upper body */
      const ln = rad(P.lean), up = y => ({ x: dx + Math.sin(ln) * (830 - y), y: py + seat * 40 - P.br * 1.1 * (830 - y) / 430 }), tw = 1 - Math.abs(P.twist) * .012;
      const tor = () => body(ln, cx, 830, dx, py + seat * 40, kx * tw, 1 + P.br * .0026);
      const hd = up(372), hA = rad(P.lean + P.ht), hT = () => body(hA, cx, 372, hd.x + P.hx, hd.y + P.hy, R.hk * (1 - Math.abs(P.hx) * .0022), 1);
      put(R.neck, tor); put(R.head, hT);
      const arm = [0, 1].map(i => {
        const s = i ? 'R' : 'L', line = ARMS[R.gk][i], J = [400, 440, 622, 818, 944], X = y => at(line, y), u = up(440), th = rad(P['a' + s]), fo = rad(P['a' + s] + P['e' + s]), inn = (i ? -1 : 1) * P['i' + s], tz = (i ? -1 : 1) * P.twist * 9, rx = (X(440) - cx) * (tw - 1);
        const tp = [X(400) + u.x + rx, 400 + u.y, tz], sh = [X(440) + u.x + rx, 440 + u.y, tz], el = [sh[0] + X(622) - X(440) + (R.slv ? 0 : 0), sh[1] + 182 * Math.cos(th), tz + 182 * Math.sin(th)], wr = [el[0] + X(818) - X(622) + inn, el[1] + 196 * Math.cos(fo), el[2] + 196 * Math.sin(fo)], hn = [wr[0] + X(944) - X(818) + inn * .35, wr[1] + 126 * Math.cos(fo), wr[2] + 126 * Math.sin(fo)];
        return { line, J, pts: [tp, sh, el, wr, hn], up: wr[1] < el[1] + 20 };
      });
      const drawArm = (i, y0, y1) => ribbon(R.arms[i], arm[i].line, arm[i].J, arm[i].pts, R.slv ? R.sleeveW : 66, y0, y1, { step: q < .55 ? 4 : 3, soft: [26, R.slv ? 58 : 40, 22] });
      if (!R.slv) { const y = R.under ? 1010 : 640; drawArm(0, R.armY, y); drawArm(1, R.armY, y); put(R.torso, tor); if (R.hair) put(R.hair, hT); if (!R.under) { drawArm(0, 636, 1010); drawArm(1, 636, 1010); } }
      else { put(R.torso, tor); drawArm(0, 384, 1010); drawArm(1, 384, 1010); if (R.hair) put(R.hair, hT); }
    }

    const io = new ResizeObserver(() => { if (!el.isConnected) return io.disconnect(); if ((R || pic) && box.clientHeight && Math.abs(box.clientHeight - hgt) > hgt * .25) set({}); }); io.observe(el);
    return { el, set, get: () => st, photo: () => !!pic };
  }
  /* the shopper's saved model, or Paolo */
  const me = () => { const b = window.App && App.body.get(); return b || { who: 'l3', height: 170, weight: 62, tone: '' }; };
  const face = who => `<span class="face"><img src="${DIR}head_${who}.webp" alt="" loading="lazy"></span>`;
  return { make, PEOPLE, TONES, photoOf, fits, defaults, me, face };
})();
