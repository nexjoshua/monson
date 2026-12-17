/* ==========================================================================
   Connect your backend here later. Nothing below is active yet.
   ========================================================================== */
window.MONSON_CONFIG = {
  supabaseUrl: '',      /* https://xxxx.supabase.co */
  supabaseAnonKey: '',  /* the public anon key only, never the service key */
  appsScriptUrl: ''     /* https://script.google.com/macros/s/.../exec */
};

/* Every form on the site calls one of these. Replace the bodies when you are
   ready; the pages already handle { ok: true } and { ok: false, message }.

   PREVIEW MODE: while supabaseUrl is empty, orders and store applications are
   saved only in this browser, and the seller and admin pages open without a
   password so the team can look around.

   BEFORE LAUNCH: filling in supabaseUrl closes that door in the page, but a page
   can never protect data by itself. Give each account a role (shopper, seller,
   team) in Supabase and write Row Level Security rules for every table. */
window.MonSonAPI = (function () {
  const preview = !window.MONSON_CONFIG.supabaseUrl;
  const later = what => Promise.resolve({ ok: false, notConnected: true, message: what + ' is not connected yet. Add it in js/config.js.' });
  return {
    preview,
    /* return { role: 'shopper' | 'seller' | 'team', store: 'habi' } for the signed-in person, or null */
    session: () => Promise.resolve(null),
    signIn: (email, password, role) => later('Log in'),
    signUp: (name, email, password) => later('Sign up'),
    placeOrder: order => { if (!preview) return later('Checkout'); const id = Market.place(order.customer, order.items); return Promise.resolve(id ? { ok: true, id, message: `Test order ${id}. It is saved in this browser only. Nothing was charged and no store was told.` } : { ok: false, message: 'This browser has no room left to save the test order.' }); },
    applyAsStore: form => preview ? Promise.resolve(Market.apply(form) ? { ok: true, message: 'Test application saved in this browser only. You can see it in the admin area, under Sellers.' } : { ok: false, message: 'This browser has no room left to save the application.' }) : later('The store application')
  };
})();
