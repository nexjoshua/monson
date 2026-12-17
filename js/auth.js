/* One door for three kinds of people: shoppers, sellers and the MonSon team */
(function () {
  const { $, $$, params } = App;
  const R = {
    shopper: { tab: 'Shopper', title: 'Log in', lead: 'Keep your avatar, bag and orders on every device.', go: 'avatar.html' },
    seller: { tab: 'Seller', title: 'Seller log in', lead: 'Add products, update stock, and send out orders.', go: 'seller.html' },
    team: { tab: 'MonSon team', title: 'Team log in', lead: 'Check products, approve sellers, and follow every order.', go: 'admin.html' }
  };
  let as = R[params.get('as')] ? params.get('as') : 'shopper', up = location.hash === '#signup';
  $('#roles').innerHTML = Object.entries(R).map(([k, r]) => `<button data-as="${k}">${r.tab}</button>`).join('');
  function draw() {
    const r = R[as], make = up && as === 'shopper', title = make ? 'Create an account' : r.title; $$('#roles button').forEach(b => b.setAttribute('aria-pressed', b.dataset.as === as));
    $('#authTitle').textContent = title; $('#authLead').textContent = r.lead; document.title = title + ' | MonSon';
    $('#authForm').innerHTML = `${make ? '<label class="field">Name<input name="name" required autocomplete="name"></label>' : ''}<label class="field">Email<input type="email" name="email" required autocomplete="email"></label><label class="field">Password<input type="password" name="password" required autocomplete="${make ? 'new' : 'current'}-password"></label><button class="btn cobalt">${make ? 'Create account' : 'Log in'}</button><p id="authMsg" role="status"></p>`;
    $('#authSwap').innerHTML = as === 'shopper' ? `${make ? 'Already have an account?' : 'New here?'} <button class="text-link" id="swap">${make ? 'Log in' : 'Create an account'}</button>` : as === 'seller' ? 'Not selling with us yet? <a class="text-link" href="sell.html">Become a seller</a>' : 'Team accounts are made by the founders.';
    $('#peek').innerHTML = MonSonAPI.preview && as !== 'shopper' ? `<div class="note info"><strong>Accounts are not connected yet.</strong> Look around with sample data for now.<br><a class="btn sm" style="margin-top:12px" href="${r.go}">Open the ${as === 'seller' ? 'seller portal' : 'admin area'}</a></div>` : '';
    if ($('#swap')) $('#swap').onclick = () => { up = !up; draw(); };
  }
  $('#roles').onclick = e => { const b = e.target.closest('button'); if (b) { as = b.dataset.as; up = false; draw(); } };
  $('#authForm').addEventListener('submit', async e => { e.preventDefault(); if (!Forms.check(e.target)) return; const d = Object.fromEntries(new FormData(e.target)), r = up && as === 'shopper' ? await MonSonAPI.signUp(d.name, d.email, d.password) : await MonSonAPI.signIn(d.email, d.password, as); if (r.ok) location.href = R[as].go; else { $('#authMsg').className = 'note info'; $('#authMsg').textContent = r.message; } });
  draw();
})();
