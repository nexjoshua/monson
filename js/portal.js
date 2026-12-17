/* Shared frame for the seller portal and the MonSon admin area */
window.Portal = (function () {
  'use strict';
  const { $, $$, esc, icon, MARK } = App, M = MONSON;
  const ic = { tag: '<path d="M4 12V4h8l8 8-8 8z"/><circle cx="8.500" cy="8.500" r="1.200"/>', box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', card: '<path d="M3 6h18v12H3zM3 10h18"/>', check: '<circle cx="12" cy="12" r="8.500"/><path d="m8.500 12 2.500 2.500 4.500-5"/>', hanger: '<path d="M9.500 6.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.500v.7m0 0 8.500 6c1 .8.5 2-.6 2H4.100c-1.100 0-1.600-1.200-.6-2z"/>', people: '<circle cx="9" cy="8" r="3.200"/><path d="M3 19c.5-3.500 2.800-5 6-5s5.500 1.500 6 5M15 5.200a3.200 3.200 0 0 1 0 5.600M17.500 14.500c2 .6 3.200 2 3.500 4.500"/>', store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
  const SAY = { draft: ['Draft', ''], review: ['In review', 'wait'], changes: ['Needs changes', 'bad'], live: ['Live', 'ok'], hidden: ['Hidden', ''] }, TRY = { none: ['Photo only', ''], asked: ['Asked for', 'wait'], building: ['Being prepared', 'wait'], ready: ['Ready', 'ok'] }, ORD = { pack: ['To pack', 'wait'], shipped: ['Shipped', ''], delivered: ['Delivered', 'ok'], return: ['Return asked', 'bad'], returned: ['Returned', ''] };
  const st = ([t, c]) => `<span class="pst ${c}">${t}</span>`, pic = l => `<span class="pim"><img loading="lazy" src="${esc(l.pic)}" alt=""></span>`;
  const KEYS = { tops: ['chest', 'length'], outerwear: ['chest', 'length'], bottoms: ['waist', 'hips', 'length'], shoes: ['foot'], extras: [] };
  /* which size numbers are still missing */
  const missing = l => { const k = KEYS[l.cat] || []; return l.sizes.filter(s => k.some(q => !(l.meas && l.meas[s] && +l.meas[s][q]))); };
  async function open(o) {
    /* once accounts are connected, only the right role gets in. The real lock is Row Level Security in Supabase. */
    let who = null; if (!MonSonAPI.preview) { who = await MonSonAPI.session(); if (!who || who.role !== o.role) { location.replace('login.html?as=' + o.role); return; } }
    document.title = o.title + ' | MonSon';
    $('#portal').innerHTML = `<a class="skip" href="#pmain">Skip to content</a><aside class="pside"><a class="brand" href="index.html" aria-label="MonSon home">${MARK}<span>MonSon</span></a><nav aria-label="${o.title}">${o.nav.map(([k, t, i]) => `<a href="#${k}" data-nav="${k}">${svg(i)}<span>${t}</span><b class="num"></b></a>`).join('')}</nav><a class="pout text-link" href="index.html">Back to the shop</a></aside>
      <main class="pmain" id="pmain">${MonSonAPI.preview ? `<p class="psample">Sample data. Changes are saved only in this browser. <button class="text-link" id="preset">Start over</button></p>` : ''}<div id="pview"></div></main><dialog class="pd-dlg" id="pdlg"></dialog>`;
    if ($('#preset')) $('#preset').onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to erase your changes'; return; } Market.reset(); location.reload(); };
    const go = () => { const k = o.nav.some(n => n[0] === location.hash.slice(1)) ? location.hash.slice(1) : o.nav[0][0]; $$('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); o.nav.forEach(([n]) => { const c = o.count && o.count[n] ? o.count[n]() : 0; $(`[data-nav="${n}"] b`).textContent = c || ''; }); const a = $('[data-nav][aria-current]'); if (a && innerWidth <= 900) a.scrollIntoView({ inline: 'center', block: 'nearest' }); o.view[k]($('#pview')); };
    addEventListener('hashchange', () => { go(); scrollTo(0, 0); }); $('#pdlg').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('[data-x]')) e.currentTarget.close(); }); go(); return { go, who };
  }
  const dialog = html => { const d = $('#pdlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; return d; };
  const head = (t, p, act) => `<header class="phead"><div><h1>${t}</h1><p class="mute">${p}</p></div>${act || ''}</header>`;
  const tabs = (l, on) => `<div class="ptabs" role="group" aria-label="Show">${l.map(([k, t, n]) => `<button data-tab="${k}" aria-pressed="${k === on}">${t}${n === undefined ? '' : ` <span class="num">${n}</span>`}</button>`).join('')}</div>`;
  const none = t => `<p class="pnone">${t}</p>`;
  const meas = l => { const k = KEYS[l.cat] || []; return k.length ? `<div class="tablewrap"><table class="pt plain"><thead><tr><th scope="col">Size</th>${k.map(q => `<th scope="col">${q === 'foot' ? 'Foot length' : q[0].toUpperCase() + q.slice(1)}</th>`).join('')}</tr></thead><tbody>${l.sizes.map(s => `<tr><th scope="row">${s}</th>${k.map(q => `<td class="num">${l.meas && l.meas[s] && l.meas[s][q] ? l.meas[s][q] + ' cm' : '<em>Missing</em>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p>No size numbers needed.</p>'; };
  const orderItems = o => o.items.map(i => { const p = M.byId[i.id]; return p ? `${esc(p.name)}, ${esc(M.color(p, i.color).name)}, ${esc(i.size)}${i.qty > 1 ? ' x ' + i.qty : ''}` : 'Removed product'; }).join('<br>');
  return { open, dialog, head, tabs, none, st, pic, SAY, TRY, ORD, KEYS, missing, meas, svg, orderItems };
})();
