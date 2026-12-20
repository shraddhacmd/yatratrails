'use strict';
/* =====================================================
   app.js – YatraTrails application logic
   Single-page app: pages are drawn into #app and chosen by the
   URL hash (#home, #packages, #trip-goa, #book-goa, #bookings ...).
   Data (users, session, bookings, wishlist, inquiries) lives in
   localStorage, so it survives page reloads.
   NOTE: password hashing here is only a simple demo; a real site
   must hash passwords on a server.
   ===================================================== */

/* ---------- small helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tripById = id => TRIPS.find(t => t.id === id);
const maxPrice = Math.ceil(Math.max(...TRIPS.map(t => t.price)) / 1000) * 1000;
const minPrice = Math.floor(Math.min(...TRIPS.map(t => t.price)) / 1000) * 1000;

const memStore = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in memStore ? memStore[k] : d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { memStore[k] = v; } }
};

function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function parseYmd(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function daysUntil(s) { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((parseYmd(s) - t) / 86400000); }
function prettyDate(s) { return parseYmd(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
function prettyDateTime(iso) { return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); }
function tomorrow() { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); }
function inAYear() { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return ymd(d); }

function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast align-items-center text-bg-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : 'dark'} border-0`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="d-flex"><div class="toast-body">${msg}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
  $('#toasts').appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 3200 });
  el.addEventListener('hidden.bs.toast', () => el.remove());
  t.show();
}

/* picture box: illustrated scene underneath, optional online photo on top */
function imgBox(t, i = 0, cls = '') {
  const photo = t.photos && t.photos[i]
    ? `<img src="${t.photos[i]}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">` : '';
  return `<div class="img-box ${cls}">${scene(t, i)}${photo}</div>`;
}

/* ---------- form validation helpers ---------- */
function setErr(el, msg) {
  const f = el.closest('.field');
  if (!f) return;
  f.classList.toggle('has-error', !!msg);
  el.classList.toggle('is-invalid', !!msg);
  const fb = f.querySelector('.invalid-feedback');
  if (fb) fb.textContent = msg || '';
}
function validate(form, rules) {
  let first = null;
  for (const [name, fn] of Object.entries(rules)) {
    const el = form.elements[name];
    const val = el.type === 'checkbox' ? el.checked : el.value.trim();
    const msg = fn(val, el);
    setErr(el, msg);
    if (msg && !first) first = el;
  }
  if (first) first.focus();
  return !first;
}
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.field.has-error')) setErr(e.target, ''); });
document.addEventListener('change', e => { if (e.target.closest && e.target.closest('.field.has-error')) setErr(e.target, ''); });
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = v => /^[6-9]\d{9}$/.test(v);
const simpleHash = (pw, salt) => { let h = 5381; for (const c of salt + '|' + pw) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); };

/* ---------- accounts & session ---------- */
function users() { return store.get('yt_users', []); }
function currentUser() { return store.get('yt_session', null); }

(function seedDemoUser() {
  const list = users();
  if (!list.some(u => u.email === 'rahul@example.com')) {
    list.push({ name: 'Rahul Sharma', email: 'rahul@example.com', pass: simpleHash('Rahul@123', 'rahul@example.com') });
    store.set('yt_users', list);
  }
})();

let authModal, cancelModal, afterLogin = null;

function openAuth(mode = 'login', message = '', callback = null) {
  afterLogin = callback;
  const box = $('#authMsg');
  box.textContent = message;
  box.classList.toggle('d-none', !message);
  bootstrap.Tab.getOrCreateInstance($(mode === 'signup' ? '#tabSignup' : '#tabLogin')).show();
  $$('#authModal form').forEach(f => { f.reset(); $$('.field', f).forEach(x => setErr(x.querySelector('input'), '')); });
  authModal.show();
  setTimeout(() => { const i = $(mode === 'signup' ? '#signupForm [name=name]' : '#loginForm [name=email]'); i && i.focus(); }, 350);
}

function loginAs(user) {
  store.set('yt_session', { name: user.name, email: user.email });
  authModal.hide();
  updateNav();
  toast(`Welcome, ${esc(user.name.split(' ')[0])}! 🎉`);
  const cb = afterLogin; afterLogin = null;
  if (cb) cb(); else route();
}

function logout() {
  store.set('yt_session', null);
  updateNav();
  toast('You have been logged out.', 'dark');
  if (['#bookings', '#wishlist'].includes(location.hash) || /^#(book|confirmation)-/.test(location.hash)) location.hash = '#home';
  else route();
}

function updateNav() {
  const u = currentUser();
  const box = $('#navUser');
  if (!u) {
    box.innerHTML = `<button class="btn btn-outline-brand btn-sm px-3" id="navLogin">Log in</button><button class="btn btn-brand btn-sm px-3" id="navSignup">Sign up</button>`;
    $('#navLogin').onclick = () => openAuth('login');
    $('#navSignup').onclick = () => openAuth('signup');
  } else {
    const first = u.name.split(' ')[0];
    const wc = wishlist().length;
    box.innerHTML = `
      <div class="dropdown">
        <button class="btn user-pill dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false"><span class="avatar">${esc(first[0].toUpperCase())}</span>Hi, ${esc(first)}</button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li class="px-3 py-2 small text-muted">${esc(u.email)}</li>
          <li><a class="dropdown-item" href="#bookings"><i class="bi bi-ticket-perforated me-2"></i>My Bookings</a></li>
          <li><a class="dropdown-item" href="#wishlist"><i class="bi bi-heart me-2"></i>My Wishlist <span class="badge text-bg-danger ms-1" id="wishCount">${wc || ''}</span></a></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item text-danger" id="navLogout"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
        </ul>
      </div>`;
    $('#navLogout').onclick = logout;
  }
}

/* ---------- wishlist (stored per user) ---------- */
function wishlist() { const u = currentUser(); return u ? (store.get('yt_wishlist', {})[u.email] || []) : []; }
function isWished(id) { return wishlist().includes(id); }
function toggleWish(id) {
  const u = currentUser();
  const all = store.get('yt_wishlist', {});
  const list = all[u.email] || [];
  const i = list.indexOf(id);
  i >= 0 ? list.splice(i, 1) : list.push(id);
  all[u.email] = list;
  store.set('yt_wishlist', all);
  const on = i < 0;
  $$(`[data-wish="${id}"]`).forEach(b => {
    b.classList.toggle('active', on);
    const ic = b.querySelector('i'); if (ic) ic.className = 'bi bi-heart' + (on ? '-fill' : '');
    if (b.classList.contains('wish-btn')) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    if (b.dataset.label) b.innerHTML = `<i class="bi bi-heart${on ? '-fill' : ''}"></i> ${on ? 'Saved to wishlist' : 'Save for later'}`;
  });
  const badge = $('#wishCount'); if (badge) badge.textContent = list.length || '';
  toast(on ? `Saved <b>${esc(tripById(id).name)}</b> to your wishlist ❤️` : 'Removed from wishlist', on ? 'success' : 'dark');
  if (location.hash === '#wishlist') wishlistPage();
}

/* ---------- price calculation ---------- */
function calcPrice(trip, { adults, children, extras, promo }) {
  const eq = adults + children * 0.5;
  const lines = [];
  lines.push([`Adults: ${adults} × ${inr(trip.price)}`, trip.price * adults]);
  if (children) lines.push([`Children: ${children} × ${inr(trip.price / 2)} <small class="text-muted">(half price)</small>`, trip.price / 2 * children]);
  if (extras.includes('flight')) lines.push([`Flight tickets (${eq} × ${inr(EXTRAS.flight.price)})`, EXTRAS.flight.price * eq]);
  if (extras.includes('cab'))    lines.push([`Private cab`, EXTRAS.cab.price]);
  if (extras.includes('meals'))  lines.push([`Meal plan (${eq} pax × ${trip.days} days × ${inr(EXTRAS.meals.price)})`, EXTRAS.meals.price * trip.days * eq]);
  const subtotal = lines.reduce((s, l) => s + l[1], 0);
  const p = PROMOS[promo];
  const discount = p ? Math.round(subtotal * p.pct / 100) : 0;
  const gst = Math.round((subtotal - discount) * 0.05);
  return { lines, subtotal, discount, gst, total: subtotal - discount + gst, promoLabel: p ? `${promo} (${p.pct}% off)` : '' };
}
function breakdownHtml(c) {
  return c.lines.map(l => `<div class="price-line"><span>${l[0]}</span><span>${inr(l[1])}</span></div>`).join('') +
    (c.discount ? `<div class="price-line discount"><span>Promo ${esc(c.promoLabel)}</span><span>− ${inr(c.discount)}</span></div>` : '') +
    `<div class="price-line"><span>GST (5%)</span><span>${inr(c.gst)}</span></div>`;
}

/* ---------- ROUTER ---------- */
const view = html => { const a = $('#app'); a.innerHTML = `<div class="fade-in">${html}</div>`; window.scrollTo(0, 0); };
const routes = [
  [/^(home)?$/, () => home()],
  [/^packages$/, () => packages()],
  [/^trip-([a-z]+)$/, id => tripDetail(id)],
  [/^book-([a-z]+)$/, id => bookingPage(id)],
  [/^confirmation-([A-Za-z0-9]+)$/, id => confirmation(id)],
  [/^bookings$/, () => myBookings()],
  [/^wishlist$/, () => wishlistPage()],
  [/^contact$/, () => contact()]
];
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  for (const [re, fn] of routes) { const m = h.match(re); if (m) { fn(m[1]); markNav(h); return; } }
  view(`<div class="gate"><div class="big">🧭</div><h2>Page not found</h2><p class="text-muted">The page you are looking for does not exist.</p><a href="#home" class="btn btn-brand">Back to home</a></div>`);
}
function markNav(h) {
  const key = /^(trip|book)-/.test(h) || h === 'packages' ? 'packages' : (h || 'home');
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === key));
  const nm = $('#navMenu'); if (nm && nm.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nm).hide();
}
window.addEventListener('hashchange', route);

/* global click handling (heart, book, nav reset) */
document.addEventListener('click', e => {
  const w = e.target.closest('[data-wish]');
  if (w) {
    e.preventDefault(); e.stopPropagation();
    const id = w.dataset.wish;
    if (!currentUser()) { openAuth('login', 'Please log in to save trips to your wishlist.', () => { route(); toggleWish(id); }); return; }
    toggleWish(id); return;
  }
  const b = e.target.closest('[data-book]');
  if (b && !currentUser()) {
    e.preventDefault();
    const target = b.getAttribute('href');
    openAuth('login', 'Please log in or sign up first to complete your booking.', () => { location.hash = target; });
    return;
  }
  const f = e.target.closest('[data-fresh]');
  if (f) F = { ...DEFAULT_F };
  const cat = e.target.closest('[data-cat]');
  if (cat) { F = { ...DEFAULT_F, cat: cat.dataset.cat }; }
}, true);

/* ---------- trip card (used on packages & wishlist) ---------- */
function tripCard(t) {
  const w = isWished(t.id);
  const pct = t.oldPrice ? Math.round((1 - t.price / t.oldPrice) * 100) : 0;
  return `<div class="col-md-6 col-xl-4"><article class="card trip-card h-100">
    <a href="#trip-${t.id}" class="card-img-link" aria-label="View ${esc(t.name)}">${imgBox(t, 0)}
      <span class="badge cat-badge">${t.category}</span>${pct ? `<span class="badge offer-badge">${pct}% OFF</span>` : ''}</a>
    <button class="wish-btn ${w ? 'active' : ''}" data-wish="${t.id}" aria-label="Save ${esc(t.name)} to wishlist"><i class="bi bi-heart${w ? '-fill' : ''}"></i></button>
    <div class="card-body d-flex flex-column">
      <div class="meta-row mb-1"><span><i class="bi bi-geo-alt"></i> ${esc(t.city)}, ${esc(t.state)}</span><span class="rating-pill"><i class="bi bi-star-fill"></i> ${t.rating}</span></div>
      <h5 class="card-title"><a href="#trip-${t.id}">${esc(t.name)}</a></h5>
      <p class="text-muted small mb-2">${esc(t.tagline)}</p>
      <div class="meta-row mb-3"><span><i class="bi bi-clock"></i> ${t.days}D / ${t.nights}N</span><span><i class="bi bi-building"></i> ${t.hotel}★ hotel</span><span><i class="bi bi-calendar3"></i> ${t.best}</span></div>
      <div class="mt-auto d-flex align-items-end justify-content-between">
        <div>${t.oldPrice ? `<span class="old-price">${inr(t.oldPrice)}</span>` : ''}<div class="price">${inr(t.price)} <small>/ adult</small></div></div>
        <div class="d-flex gap-2"><a href="#trip-${t.id}" class="btn btn-outline-brand btn-sm">Details</a><a href="#book-${t.id}" data-book class="btn btn-accent btn-sm">Book Now</a></div>
      </div>
    </div></article></div>`;
}

/* ====================== HOME ====================== */
function home() {
  const popular = TRIPS.filter(t => t.popular).slice(0, 6);
  const offers = TRIPS.filter(t => t.oldPrice).slice(0, 3);
  const heroTrip = { scene: 'mountain', pines: true, snow: true, palette: ['#312e81', '#fb923c', '#0ea5e9', '#6d4a7a', '#1b2540'] };
  view(`
  <section class="hero">
    <div class="hero-art">${scene(heroTrip, 2)}</div>
    <div class="container">
      <span class="eyebrow" style="color:#fed7aa">Incredible India awaits</span>
      <h1 class="mt-2 mb-3">Find your next<br>unforgettable trip</h1>
      <p class="lead mb-0">Handpicked tour packages with hotels, sightseeing and local guides – book in minutes.</p>
    </div>
  </section>
  <div class="container search-wrap">
    <form class="search-card" id="heroSearch" novalidate>
      <div class="row g-3 align-items-end">
        <div class="col-md-5"><label for="hsQ">Where to?</label>
          <div class="input-group"><span class="input-group-text"><i class="bi bi-geo-alt-fill"></i></span>
          <input id="hsQ" list="cityList" class="form-control" placeholder="Try Goa, Manali, Jaipur…" autocomplete="off"></div>
          <datalist id="cityList">${TRIPS.map(t => `<option value="${esc(t.city)}">`).join('')}</datalist></div>
        <div class="col-md-4"><label for="hsMonth">Travel month</label>
          <select id="hsMonth" class="form-select"><option value="">Any month</option>${MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('')}</select></div>
        <div class="col-md-3 d-grid"><button class="btn btn-brand btn-lg"><i class="bi bi-search"></i> Search trips</button></div>
      </div>
      <div class="mt-3 d-flex flex-wrap gap-2 align-items-center small text-muted">Popular:
        ${['Goa', 'Manali', 'Jaipur', 'Kerala', 'Leh'].map(c => `<button type="button" class="quick-chip" data-quick="${c}">${c}</button>`).join('')}</div>
    </form>
  </div>

  <section class="section pb-2">
    <div class="container">
      <div class="text-center mb-4"><span class="eyebrow">Browse by interest</span><h2 class="section-title">What kind of trip are you after?</h2></div>
      <div class="row g-3">${CATEGORIES.map(c => `<div class="col-6 col-md-3"><a class="cat-tile" href="#packages" data-cat="${c.name}"><span class="emoji">${c.icon}</span><b>${c.name}</b><small>${c.blurb}</small><div class="small mt-1 text-muted">${TRIPS.filter(t => t.category === c.name).length} packages</div></a></div>`).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
        <div><span class="eyebrow">Most loved</span><h2 class="section-title mb-0">Popular destinations</h2></div>
        <a href="#packages" data-fresh class="btn btn-outline-brand">View all packages <i class="bi bi-arrow-right"></i></a>
      </div>
      <div class="row g-4">${popular.map(t => `<div class="col-sm-6 col-lg-4"><a class="dest-tile" href="#trip-${t.id}">${imgBox(t, 0)}
        <div class="dest-info"><h5>${esc(t.city)}</h5><div class="d-flex justify-content-between align-items-center"><span class="from">${t.days} days · from <b>${inr(t.price)}</b></span><span class="rating-pill"><i class="bi bi-star-fill"></i> ${t.rating}</span></div></div></a></div>`).join('')}</div>
    </div>
  </section>

  <section class="section pt-2">
    <div class="container">
      <div class="promo-strip d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div><h4 class="mb-1">🎁 Winter getaway offer</h4><div>Use code <span class="coupon">WELCOME10</span> at checkout for an extra 10% off any trip.</div></div>
        <a href="#packages" data-fresh class="btn btn-light fw-semibold">Grab a deal</a>
      </div>
      <div class="mb-4"><span class="eyebrow">Special offers</span><h2 class="section-title mb-0">Limited-time deals</h2></div>
      <div class="row g-4">${offers.map(t => `<div class="col-lg-4"><a href="#trip-${t.id}" class="offer-card">${imgBox(t, 1)}
        <div class="body d-flex flex-column"><span class="save-tag align-self-start mb-2">Save ${inr(t.oldPrice - t.price)}</span><h6 class="fw-bold mb-1">${esc(t.name)}</h6>
        <div class="small text-muted mb-2">${t.days}D / ${t.nights}N · ${esc(t.city)}</div>
        <div class="mt-auto"><span class="old-price">${inr(t.oldPrice)}</span><span class="price fs-5">${inr(t.price)}</span></div></div></a></div>`).join('')}</div>
    </div>
  </section>

  <section class="section" style="background:#fff">
    <div class="container">
      <div class="text-center mb-4"><span class="eyebrow">Why YatraTrails</span><h2 class="section-title">Travel without the stress</h2></div>
      <div class="row g-3">
        <div class="col-6 col-lg-3 feature"><i class="bi bi-shield-check"></i><b>Verified hotels</b><p class="small text-muted">Every stay is checked for cleanliness and safety.</p></div>
        <div class="col-6 col-lg-3 feature"><i class="bi bi-cash-coin"></i><b>No hidden costs</b><p class="small text-muted">See the full price, with taxes, before you confirm.</p></div>
        <div class="col-6 col-lg-3 feature"><i class="bi bi-headset"></i><b>Trip support</b><p class="small text-muted">A coordinator is on call throughout your journey.</p></div>
        <div class="col-6 col-lg-3 feature"><i class="bi bi-arrow-repeat"></i><b>Easy cancellation</b><p class="small text-muted">Change of plans? Cancel from My Bookings in a click.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="text-center mb-4"><span class="eyebrow">Happy travellers</span><h2 class="section-title">What our customers say</h2><p class="section-sub">Sample reviews for this demo project</p></div>
      <div class="row g-4">${REVIEWS.slice(0, 6).map(reviewCard).join('')}</div>
    </div>
  </section>

  <section class="section pt-0"><div class="container">
    <div class="panel text-center py-5" style="background:linear-gradient(120deg,#fff7ed,#ecfeff)">
      <h2 class="section-title">Can't find the perfect trip?</h2>
      <p class="section-sub mb-4">Tell us your dream destination and budget – we'll design a custom itinerary for you.</p>
      <a href="#contact" class="btn btn-accent btn-lg px-4">Request a custom trip</a>
    </div></div></section>`);

  $('#heroSearch').addEventListener('submit', e => {
    e.preventDefault();
    F = { ...DEFAULT_F, q: $('#hsQ').value.trim(), month: $('#hsMonth').value };
    location.hash = '#packages';
  });
  $$('[data-quick]').forEach(b => b.onclick = () => { $('#hsQ').value = b.dataset.quick; $('#heroSearch').requestSubmit(); });
}
function reviewCard(r) {
  const t = tripById(r.tripId);
  return `<div class="col-md-6 col-lg-4"><div class="review-card">
    <div class="stars mb-2">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
    <p>“${esc(r.text)}”</p>
    <div class="d-flex align-items-center gap-3 mt-3"><div class="rev-avatar">${esc(r.name[0])}</div>
    <div><b>${esc(r.name)}</b><div class="small text-muted">${esc(r.from)} · ${t ? `<a href="#trip-${t.id}">${esc(t.city)} trip</a>` : ''} · ${esc(r.date)}</div></div></div></div></div>`;
}

/* ====================== PACKAGES (filter + sort) ====================== */
const DEFAULT_F = { q: '', cat: 'All', month: '', max: maxPrice, sort: 'rel' };
let F = { ...DEFAULT_F };

function packages() {
  view(`
  <section class="page-head"><div class="container"><h1>Explore Tour Packages</h1><p class="mb-0 opacity-75">Filter by category, month and budget to find your perfect trip.</p></div></section>
  <div class="container py-4"><div class="row g-4">
    <aside class="col-lg-3"><div class="filter-card">
      <div class="mb-3"><h6>Search city</h6><div class="input-group"><span class="input-group-text bg-white"><i class="bi bi-search"></i></span><input id="fQ" class="form-control" placeholder="e.g. Goa" value="${esc(F.q)}"></div></div>
      <div class="mb-3"><h6>Category</h6><div class="cat-pills">${['All', ...CATEGORIES.map(c => c.name)].map(c => `<input type="radio" name="fCat" id="cat-${c}" value="${c}" ${F.cat === c ? 'checked' : ''}><label for="cat-${c}">${c}</label>`).join('')}</div></div>
      <div class="mb-3"><h6>Budget (per adult)</h6><input type="range" class="form-range" id="fBudget" min="${minPrice}" max="${maxPrice}" step="1000" value="${F.max}"><div class="d-flex justify-content-between small text-muted"><span>${inr(minPrice)}</span><b class="text-dark" id="budgetLabel">Up to ${inr(F.max)}</b></div></div>
      <div class="mb-3"><h6>Travel month</h6><select id="fMonth" class="form-select"><option value="">Any month</option>${MONTHS.map((m, i) => `<option value="${i}" ${F.month === String(i) ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="mb-3"><h6>Sort by</h6><select id="fSort" class="form-select">
        <option value="rel">Recommended</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Top rated</option></select></div>
      <button class="btn btn-light w-100" id="fReset"><i class="bi bi-arrow-counterclockwise"></i> Reset filters</button>
    </div></aside>
    <div class="col-lg-9">
      <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2"><div><b id="resCount"></b> <span class="text-muted" id="resHint"></span></div></div>
      <div class="row g-4" id="grid"></div>
    </div></div></div>`);

  $('#fSort').value = F.sort;
  const sync = () => {
    F.q = $('#fQ').value.trim();
    F.cat = ($('input[name=fCat]:checked') || {}).value || 'All';
    F.max = +$('#fBudget').value;
    F.month = $('#fMonth').value;
    F.sort = $('#fSort').value;
    $('#budgetLabel').textContent = 'Up to ' + inr(F.max);
    renderGrid();
  };
  ['#fQ', '#fBudget', '#fMonth', '#fSort'].forEach(s => $(s).addEventListener('input', sync));
  $$('input[name=fCat]').forEach(r => r.addEventListener('change', sync));
  $('#fReset').onclick = () => { F = { ...DEFAULT_F }; packages(); };
  renderGrid();
}
function renderGrid() {
  const q = F.q.toLowerCase();
  let list = TRIPS.filter(t =>
    (!q || [t.name, t.city, t.state, t.category].join(' ').toLowerCase().includes(q)) &&
    (F.cat === 'All' || t.category === F.cat) &&
    t.price <= F.max &&
    (F.month === '' || t.months.includes(+F.month)));
  if (F.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (F.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (F.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  $('#resCount').textContent = `${list.length} trip${list.length === 1 ? '' : 's'} found`;
  $('#resHint').textContent = F.month !== '' ? `good to travel in ${MONTHS[+F.month]}` : '';
  $('#grid').innerHTML = list.length ? list.map(tripCard).join('') :
    `<div class="col-12"><div class="empty-state"><div class="big">🔍</div><h4>No trips match your filters</h4><p class="text-muted">Try a higher budget, a different month or another category.</p><button class="btn btn-brand" id="emptyReset">Clear all filters</button></div></div>`;
  const er = $('#emptyReset'); if (er) er.onclick = () => { F = { ...DEFAULT_F }; packages(); };
}

/* ====================== TRIP DETAILS ====================== */
function tripDetail(id) {
  const t = tripById(id);
  if (!t) return route404();
  const w = isWished(id);
  const revs = REVIEWS.filter(r => r.tripId === id);
  const pct = t.oldPrice ? Math.round((1 - t.price / t.oldPrice) * 100) : 0;
  view(`
  <div class="container py-4">
    <nav aria-label="breadcrumb"><ol class="breadcrumb small"><li class="breadcrumb-item"><a href="#home">Home</a></li><li class="breadcrumb-item"><a href="#packages" data-fresh>Packages</a></li><li class="breadcrumb-item active">${esc(t.name)}</li></ol></nav>
    <div class="row g-4">
      <div class="col-lg-8">
        <div id="gal" class="carousel slide gallery mb-4" data-bs-ride="false">
          <div class="carousel-indicators">${[0, 1, 2].map(i => `<button type="button" data-bs-target="#gal" data-bs-slide-to="${i}" class="${i ? '' : 'active'}" aria-label="Photo ${i + 1}"></button>`).join('')}</div>
          <div class="carousel-inner">${[0, 1, 2].map(i => `<div class="carousel-item ${i ? '' : 'active'}">${imgBox(t, i)}</div>`).join('')}</div>
          <button class="carousel-control-prev" type="button" data-bs-target="#gal" data-bs-slide="prev"><span class="carousel-control-prev-icon"></span><span class="visually-hidden">Previous</span></button>
          <button class="carousel-control-next" type="button" data-bs-target="#gal" data-bs-slide="next"><span class="carousel-control-next-icon"></span><span class="visually-hidden">Next</span></button>
        </div>
        <div class="d-flex justify-content-between align-items-start gap-3 flex-wrap mb-3">
          <div><span class="badge text-bg-light border mb-2">${t.category}</span><h1 class="h2 fw-bold mb-1">${esc(t.name)}</h1>
          <div class="meta-row"><span><i class="bi bi-geo-alt"></i> ${esc(t.city)}, ${esc(t.state)}</span><span class="rating-pill"><i class="bi bi-star-fill"></i> ${t.rating}</span><span>${t.reviews} reviews</span></div></div>
          <button class="btn ${'btn-outline-danger'} ${w ? 'active' : ''}" data-wish="${id}" data-label="1"><i class="bi bi-heart${w ? '-fill' : ''}"></i> ${w ? 'Saved to wishlist' : 'Save for later'}</button>
        </div>
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3"><div class="fact"><small>Duration</small><b>${t.days} Days / ${t.nights} Nights</b></div></div>
          <div class="col-6 col-md-3"><div class="fact"><small>Hotel</small><b>${'★'.repeat(t.hotel)} rated</b></div></div>
          <div class="col-6 col-md-3"><div class="fact"><small>Best time</small><b>${t.best}</b></div></div>
          <div class="col-6 col-md-3"><div class="fact"><small>Stay at</small><b style="font-size:.85rem">${esc(t.hotelName)}</b></div></div>
        </div>
        <div class="panel mb-4"><h4 class="fw-bold">About this trip</h4><p class="mb-0">${esc(t.desc)}</p></div>
        <div class="panel mb-4"><div class="row g-4">
          <div class="col-md-6"><h5 class="fw-bold"><i class="bi bi-check-circle-fill text-success"></i> What's included</h5><ul class="list-check yes">${t.included.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
          <div class="col-md-6"><h5 class="fw-bold"><i class="bi bi-x-circle-fill text-danger"></i> What's not included</h5><ul class="list-check no">${t.excluded.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
        </div></div>
        <div class="panel mb-4"><h4 class="fw-bold mb-3">Day-by-day itinerary</h4>
          <div class="accordion" id="itin">${t.itinerary.map((d, i) => `<div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button ${i ? 'collapsed' : ''}" type="button" data-bs-toggle="collapse" data-bs-target="#day${i}"><span class="day-badge">Day ${i + 1}</span>${esc(d[0])}</button></h2>
            <div id="day${i}" class="accordion-collapse collapse ${i ? '' : 'show'}" data-bs-parent="#itin"><div class="accordion-body">${esc(d[1])}</div></div></div>`).join('')}</div></div>
        <div class="panel"><h4 class="fw-bold mb-3">Traveller reviews</h4>${revs.length ? revs.map(r => `<div class="d-flex gap-3"><div class="rev-avatar flex-none">${esc(r.name[0])}</div><div><b>${esc(r.name)}</b> <span class="stars">${'★'.repeat(r.rating)}</span><div class="small text-muted mb-1">${esc(r.from)} · ${esc(r.date)}</div><p>${esc(r.text)}</p></div></div>`).join('') : '<p class="text-muted mb-0">No reviews yet.</p>'}</div>
      </div>
      <div class="col-lg-4"><div class="sticky-box"><div class="panel">
        ${pct ? `<span class="save-tag mb-2">${pct}% OFF – limited time</span><br>` : ''}
        <div class="mt-2">${t.oldPrice ? `<span class="old-price">${inr(t.oldPrice)}</span>` : ''}</div>
        <div class="price" style="font-size:2rem">${inr(t.price)} <small>per adult</small></div>
        <div class="small text-muted mb-3">Children (below 12) pay half. Taxes extra.</div>
        <ul class="list-unstyled small mb-3"><li><i class="bi bi-clock text-success"></i> ${t.days} days / ${t.nights} nights</li><li><i class="bi bi-building text-success"></i> ${t.hotel}★ hotel with breakfast</li><li><i class="bi bi-arrow-repeat text-success"></i> Free cancellation up to 7 days before</li></ul>
        <a href="#book-${t.id}" data-book class="btn btn-accent btn-lg w-100 mb-2">Book Now</a>
        <a href="#contact" class="btn btn-outline-brand w-100">Ask a question</a>
      </div></div></div>
    </div>
  </div>`);
}
function route404() { view(`<div class="gate"><div class="big">🧭</div><h2>Not found</h2><a href="#packages" class="btn btn-brand mt-2">Browse packages</a></div>`); }

/* ====================== BOOKING (live price) ====================== */
function loginGate(icon, title, text, msg, cb) {
  view(`<div class="gate"><div class="big">${icon}</div><h2>${title}</h2><p class="text-muted">${text}</p>
    <button class="btn btn-brand px-4" id="gateLogin">Log in / Sign up</button></div>`);
  $('#gateLogin').onclick = () => openAuth('login', msg, cb);
}
function bookingPage(id) {
  const t = tripById(id);
  if (!t) return route404();
  if (!currentUser()) {
    loginGate('🔒', 'Please log in to book', `Create a free account or log in to book <b>${esc(t.name)}</b>.`, 'Please log in or sign up first to complete your booking.', () => route());
    openAuth('login', 'Please log in or sign up first to complete your booking.', () => route());
    return;
  }
  const u = currentUser();
  view(`
  <section class="page-head"><div class="container"><h1>Complete your booking</h1><p class="mb-0 opacity-75">You're booking: <b>${esc(t.name)}</b></p></div></section>
  <div class="container py-4"><form id="bookForm" novalidate><div class="row g-4">
    <div class="col-lg-7">
      <div class="panel mb-4"><h5 class="fw-bold mb-3">1 · Traveller details</h5><div class="row g-3">
        <div class="col-md-6 field"><label class="form-label">Full name</label><input name="name" class="form-control" value="${esc(u.name)}"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Email</label><input name="email" type="email" class="form-control" value="${esc(u.email)}"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Mobile number</label><div class="input-group"><span class="input-group-text">+91</span><input name="phone" inputmode="numeric" maxlength="10" class="form-control" placeholder="10-digit mobile number"></div><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Travel date</label><input name="date" type="date" class="form-control" min="${tomorrow()}" max="${inAYear()}"><div class="invalid-feedback"></div></div>
      </div></div>
      <div class="panel mb-4"><h5 class="fw-bold mb-3">2 · Travellers</h5><div class="row g-3">
        <div class="col-6 field"><label class="form-label">Adults (12+ yrs)</label><select name="adults" class="form-select">${Array.from({ length: 10 }, (_, i) => `<option ${i === 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select><div class="invalid-feedback"></div></div>
        <div class="col-6 field"><label class="form-label">Children (half price)</label><select name="children" class="form-select">${Array.from({ length: 7 }, (_, i) => `<option>${i}</option>`).join('')}</select><div class="invalid-feedback"></div></div>
      </div></div>
      <div class="panel mb-4"><h5 class="fw-bold mb-3">3 · Optional extras</h5>
        ${Object.entries(EXTRAS).map(([k, x]) => `<label class="extra-opt"><input type="checkbox" class="form-check-input mt-1" name="extra" value="${k}"><div><b>${x.label}</b><div class="small text-muted">${x.note}</div></div></label>`).join('')}
        <div class="field mt-3"><label class="form-label">Special requests (optional)</label><textarea name="requests" rows="2" class="form-control" placeholder="Honeymoon decoration, vegetarian meals, early check-in…"></textarea></div>
      </div>
      <div class="panel"><h5 class="fw-bold mb-3">4 · Payment <span class="badge text-bg-secondary fw-normal">demo</span></h5>
        <div class="d-flex gap-2 mb-3 flex-wrap">${['UPI', 'Credit / Debit card', 'Net banking'].map((p, i) => `<label class="pay-opt"><input type="radio" name="pay" value="${p}" class="d-none" ${i ? '' : 'checked'}>${p}</label>`).join('')}</div>
        <div class="alert alert-info py-2 small"><i class="bi bi-info-circle"></i> This is a demo site – no real payment is taken.</div>
        <div class="field"><div class="form-check"><input type="checkbox" class="form-check-input" name="terms" id="terms"><label class="form-check-label small" for="terms">I agree to the booking terms and cancellation policy.</label></div><div class="invalid-feedback"></div></div>
      </div>
    </div>
    <div class="col-lg-5"><div class="sticky-box summary-card">
      ${imgBox(t, 0)}
      <div class="p-3 p-md-4">
        <h5 class="fw-bold mb-1">${esc(t.name)}</h5><div class="small text-muted mb-3">${t.days}D / ${t.nights}N · ${esc(t.hotelName)}</div>
        <div class="price-line"><span>Travel date</span><b id="sumDate">Select a date</b></div>
        <hr class="my-2"><div id="sumLines"></div>
        <div class="input-group input-group-sm my-3"><input id="promo" class="form-control text-uppercase" placeholder="Promo code (try WELCOME10)"><button type="button" class="btn btn-outline-brand" id="applyPromo">Apply</button></div>
        <div id="promoMsg" class="small mb-2"></div>
        <div class="total-line"><div><div class="small text-muted">Total payable</div><div class="small text-muted">incl. all taxes</div></div><div class="amt" id="sumTotal">₹0</div></div>
        <button class="btn btn-accent btn-lg w-100 mt-3" id="payBtn">Confirm booking</button>
      </div></div></div>
  </div></form></div>`);

  const form = $('#bookForm');
  let promo = '';
  const state = () => ({
    adults: +form.adults.value, children: +form.children.value,
    extras: $$('input[name=extra]:checked', form).map(x => x.value), promo
  });
  const refresh = () => {
    const c = calcPrice(t, state());
    $('#sumLines').innerHTML = breakdownHtml(c);
    const tot = $('#sumTotal'); const old = tot.textContent;
    tot.textContent = inr(c.total);
    if (old !== tot.textContent) { tot.classList.remove('bump'); void tot.offsetWidth; tot.classList.add('bump'); }
    $('#payBtn').innerHTML = `Confirm booking · ${inr(c.total)}`;
    $('#sumDate').textContent = form.date.value ? prettyDate(form.date.value) : 'Select a date';
    return c;
  };
  form.addEventListener('input', refresh); form.addEventListener('change', refresh);
  form.phone.addEventListener('input', () => { form.phone.value = form.phone.value.replace(/\D/g, '').slice(0, 10); });
  $('#applyPromo').onclick = () => {
    const code = $('#promo').value.trim().toUpperCase();
    const m = $('#promoMsg');
    if (!code) { promo = ''; m.innerHTML = ''; }
    else if (PROMOS[code]) { promo = code; m.innerHTML = `<span class="text-success"><i class="bi bi-check-circle-fill"></i> ${PROMOS[code].label} applied!</span>`; }
    else { promo = ''; m.innerHTML = `<span class="text-danger"><i class="bi bi-x-circle-fill"></i> Invalid promo code</span>`; }
    refresh();
  };
  refresh();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = validate(form, {
      name: v => v.length < 2 ? 'Please enter your full name.' : (/\d/.test(v) ? 'Name cannot contain numbers.' : ''),
      email: v => isEmail(v) ? '' : 'Enter a valid email address.',
      phone: v => isPhone(v) ? '' : 'Enter a valid 10-digit Indian mobile number (starts with 6–9).',
      date: v => !v ? 'Please choose your travel date.' : (daysUntil(v) < 1 ? 'Travel date must be in the future (from tomorrow).' : (daysUntil(v) > 366 ? 'Bookings open up to 1 year ahead.' : '')),
      terms: v => v ? '' : 'Please accept the terms to continue.'
    });
    if (!ok) return;
    const s = state(), c = calcPrice(t, s);
    const all = store.get('yt_bookings', []);
    let bid; do { bid = 'YT' + String(new Date().getFullYear()).slice(2) + Math.random().toString(36).slice(2, 8).toUpperCase(); } while (all.some(b => b.id === bid));
    const booking = {
      id: bid, tripId: t.id, tripName: t.name, city: t.city, userEmail: currentUser().email,
      name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value,
      date: form.date.value, adults: s.adults, children: s.children, extras: s.extras,
      promo: s.promo, pricing: { lines: c.lines.map(l => [l[0].replace(/<[^>]+>/g, ''), l[1]]), discount: c.discount, gst: c.gst, promoLabel: c.promoLabel },
      total: c.total, payment: form.pay.value, requests: form.requests.value.trim(),
      status: 'Confirmed', bookedOn: new Date().toISOString()
    };
    all.push(booking); store.set('yt_bookings', all);
    location.hash = '#confirmation-' + bid;
  });
}

/* ====================== CONFIRMATION ====================== */
function myBookingList() { const u = currentUser(); return u ? store.get('yt_bookings', []).filter(b => b.userEmail === u.email) : []; }
function confirmation(id) {
  if (!currentUser()) return loginGate('🔒', 'Please log in', 'Log in to see your booking.', '', () => route());
  const b = myBookingList().find(x => x.id === id);
  if (!b) return route404();
  const t = tripById(b.tripId);
  view(`<div class="container py-5" style="max-width:820px">
    <div class="text-center mb-4"><div class="success-check"><i class="bi bi-check-lg"></i></div>
      <h1 class="h2 fw-bold">Booking confirmed! 🎉</h1><p class="text-muted">Thank you, ${esc(b.name.split(' ')[0])}. A confirmation has been saved to <b>My Bookings</b>.</p>
      <div class="booking-id" id="bid">${b.id}</div><div class="mt-2"><button class="btn btn-sm btn-light" id="copyId"><i class="bi bi-clipboard"></i> Copy booking ID</button></div></div>
    <div class="receipt">
      <div class="receipt-top d-flex justify-content-between flex-wrap gap-2"><div><div class="small opacity-75">Trip</div><h5 class="mb-0">${esc(b.tripName)}</h5></div><div class="text-md-end"><div class="small opacity-75">Status</div><h5 class="mb-0"><i class="bi bi-patch-check-fill"></i> ${b.status}</h5></div></div>
      <div class="p-4"><div class="row g-4"><div class="col-md-6">
        <div class="dl-row"><span>Travel date</span><span>${prettyDate(b.date)}</span></div>
        <div class="dl-row"><span>Duration</span><span>${t.days} days / ${t.nights} nights</span></div>
        <div class="dl-row"><span>Hotel</span><span>${esc(t.hotelName)}</span></div>
        <div class="dl-row"><span>Travellers</span><span>${b.adults} adult${b.adults > 1 ? 's' : ''}${b.children ? `, ${b.children} child${b.children > 1 ? 'ren' : ''}` : ''}</span></div>
        <div class="dl-row"><span>Extras</span><span>${b.extras.length ? b.extras.map(x => EXTRAS[x].label).join(', ') : 'None'}</span></div>
        <div class="dl-row"><span>Lead traveller</span><span>${esc(b.name)}</span></div>
        <div class="dl-row"><span>Contact</span><span>+91 ${esc(b.phone)}<br>${esc(b.email)}</span></div>
        <div class="dl-row"><span>Payment</span><span>${esc(b.payment)} (demo)</span></div>
        <div class="dl-row"><span>Booked on</span><span>${prettyDateTime(b.bookedOn)}</span></div></div>
        <div class="col-md-6"><h6 class="fw-bold">Price summary</h6>
          ${b.pricing.lines.map(l => `<div class="price-line"><span>${esc(l[0])}</span><span>${inr(l[1])}</span></div>`).join('')}
          ${b.pricing.discount ? `<div class="price-line discount"><span>Promo ${esc(b.pricing.promoLabel)}</span><span>− ${inr(b.pricing.discount)}</span></div>` : ''}
          <div class="price-line"><span>GST (5%)</span><span>${inr(b.pricing.gst)}</span></div>
          <div class="total-line"><b>Total paid</b><div class="amt">${inr(b.total)}</div></div></div>
      </div>${b.requests ? `<div class="alert alert-light border mt-3 mb-0 small"><b>Your requests:</b> ${esc(b.requests)}</div>` : ''}</div></div>
    <div class="d-flex gap-2 justify-content-center flex-wrap mt-4"><a href="#bookings" class="btn btn-brand px-4">View My Bookings</a><a href="#packages" data-fresh class="btn btn-outline-brand px-4">Explore more trips</a></div></div>`);
  $('#copyId').onclick = () => {
    try { navigator.clipboard.writeText(b.id).then(() => toast('Booking ID copied'), () => toast('Select and copy the ID manually', 'dark')); }
    catch (e) { toast('Select and copy the ID manually', 'dark'); }
  };
}

/* ====================== MY BOOKINGS ====================== */
let bookingFilter = 'All';
function displayStatus(b) { return b.status === 'Confirmed' && daysUntil(b.date) < 0 ? 'Completed' : b.status; }
function refundInfo(b) {
  const d = daysUntil(b.date);
  const pct = d >= 7 ? 90 : d >= 2 ? 50 : 0;
  return { pct, amount: Math.round(b.total * pct / 100), days: d };
}
function myBookings() {
  if (!currentUser()) return loginGate('🎫', 'Your bookings live here', 'Log in to see your trips, travel dates and booking status.', 'Please log in to view your bookings.', () => route());
  const all = myBookingList().sort((a, b) => b.bookedOn.localeCompare(a.bookedOn));
  const shown = all.filter(b => bookingFilter === 'All' || displayStatus(b) === bookingFilter);
  view(`<section class="page-head"><div class="container"><h1>My Bookings</h1><p class="mb-0 opacity-75">${all.length} booking${all.length === 1 ? '' : 's'} so far</p></div></section>
  <div class="container py-4" style="max-width:960px">
    ${all.length ? `<div class="cat-pills mb-4">${['All', 'Confirmed', 'Cancelled', 'Completed'].map(s => `<input type="radio" name="bf" id="bf-${s}" value="${s}" ${bookingFilter === s ? 'checked' : ''}><label for="bf-${s}">${s}</label>`).join('')}</div>` : ''}
    ${shown.length ? shown.map(b => {
      const t = tripById(b.tripId), st = displayStatus(b), r = refundInfo(b);
      return `<div class="booking-card ${st === 'Cancelled' ? 'cancelled' : ''}">${imgBox(t, 0)}<div class="body">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2"><div><h5 class="fw-bold mb-0">${esc(b.tripName)}</h5><div class="small text-muted">Booking ID: <b>${b.id}</b> · Booked ${prettyDate(b.bookedOn.slice(0, 10))}</div></div><span class="status ${st}">${st}</span></div>
        <div class="row g-2 my-2 small">
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Travel date</div><b>${prettyDate(b.date)}</b></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Travellers</div><b>${b.adults} adult${b.adults > 1 ? 's' : ''}${b.children ? ` + ${b.children} child` : ''}</b></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">${st === 'Cancelled' ? 'Refund' : 'Amount paid'}</div><b>${inr(st === 'Cancelled' ? b.refund : b.total)}</b></div>
          <div class="col-sm-6 col-lg-3"><div class="text-muted">Duration</div><b>${t.days}D / ${t.nights}N</b></div></div>
        <div class="d-flex gap-2 flex-wrap mt-2"><a href="#confirmation-${b.id}" class="btn btn-sm btn-outline-brand">View receipt</a><a href="#trip-${t.id}" class="btn btn-sm btn-light">Trip details</a>
          ${st === 'Confirmed' ? `<button class="btn btn-sm btn-outline-danger ms-auto" data-cancel="${b.id}"><i class="bi bi-x-circle"></i> Cancel booking</button>` : ''}</div>
        ${st === 'Cancelled' ? `<div class="small text-muted mt-2">Cancelled on ${prettyDate(b.cancelledOn.slice(0, 10))}${b.refund ? ` · ${inr(b.refund)} refunded to your original payment method.` : ' · No refund applicable.'}</div>` : ''}
      </div></div>`;
    }).join('') : `<div class="empty-state"><div class="big">🧳</div><h4>${all.length ? 'No bookings in this view' : 'No bookings yet'}</h4><p class="text-muted">${all.length ? 'Try another filter.' : 'Your adventures will appear here once you book a trip.'}</p>${all.length ? '' : '<a href="#packages" data-fresh class="btn btn-brand">Explore packages</a>'}</div>`}
  </div>`);
  $$('input[name=bf]').forEach(r => r.onchange = () => { bookingFilter = r.value; myBookings(); });
  $$('[data-cancel]').forEach(btn => btn.onclick = () => askCancel(btn.dataset.cancel));
}
function askCancel(id) {
  const b = myBookingList().find(x => x.id === id); if (!b) return;
  const r = refundInfo(b);
  $('#cancelBody').innerHTML = `<p class="mb-2"><b>${esc(b.tripName)}</b><br><span class="text-muted small">Booking ${b.id} · travel on ${prettyDate(b.date)}</span></p>
    <div class="alert alert-warning small mb-2"><b>Cancellation policy:</b> 7+ days before travel – 90% refund · 2–6 days – 50% refund · less than 2 days – no refund.</div>
    <div class="dl-row"><span>Amount paid</span><span>${inr(b.total)}</span></div>
    <div class="dl-row"><span>Refund (${r.pct}%)</span><span class="text-success fw-bold">${inr(r.amount)}</span></div>`;
  $('#confirmCancel').onclick = () => {
    const all = store.get('yt_bookings', []);
    const x = all.find(y => y.id === id);
    x.status = 'Cancelled'; x.cancelledOn = new Date().toISOString(); x.refund = r.amount;
    store.set('yt_bookings', all);
    cancelModal.hide();
    toast(`Booking ${id} cancelled. Refund: ${inr(r.amount)}`, 'dark');
    myBookings();
  };
  cancelModal.show();
}

/* ====================== WISHLIST ====================== */
function wishlistPage() {
  if (!currentUser()) return loginGate('❤️', 'Your wishlist', 'Log in to save the trips you love and find them here later.', 'Please log in to view your wishlist.', () => route());
  const list = wishlist().map(tripById).filter(Boolean);
  view(`<section class="page-head"><div class="container"><h1>My Wishlist</h1><p class="mb-0 opacity-75">${list.length} saved trip${list.length === 1 ? '' : 's'}</p></div></section>
  <div class="container py-4">${list.length ? `<div class="row g-4">${list.map(tripCard).join('')}</div>` :
    `<div class="empty-state"><div class="big">💔</div><h4>Nothing saved yet</h4><p class="text-muted">Tap the heart on any trip to save it here.</p><a href="#packages" data-fresh class="btn btn-brand">Discover trips</a></div>`}</div>`);
}

/* ====================== CONTACT / CUSTOM TRIP ====================== */
function contact() {
  const u = currentUser();
  view(`<section class="page-head"><div class="container"><h1>Contact &amp; Custom Trip Request</h1><p class="mb-0 opacity-75">Questions or a dream itinerary? Tell us – we reply within 24 hours.</p></div></section>
  <div class="container py-4"><div class="row g-4">
    <div class="col-lg-7"><div class="panel" id="inqBox">
      <form id="inqForm" novalidate><div class="row g-3">
        <div class="col-md-6 field"><label class="form-label">Your name</label><input name="name" class="form-control" value="${esc(u ? u.name : '')}"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Email</label><input name="email" type="email" class="form-control" value="${esc(u ? u.email : '')}"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Phone (optional)</label><input name="phone" inputmode="numeric" maxlength="10" class="form-control"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">I want to…</label><select name="type" class="form-select"><option>Ask a question</option><option selected>Plan a custom trip</option><option>Get help with a booking</option></select><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Destination(s) in mind</label><input name="dest" class="form-control" placeholder="e.g. Spiti Valley, Hampi"><div class="invalid-feedback"></div></div>
        <div class="col-md-6 field"><label class="form-label">Approx. budget per person</label><select name="budget" class="form-select"><option value="">Not sure</option><option>Under ₹10,000</option><option>₹10,000 – ₹20,000</option><option>₹20,000 – ₹35,000</option><option>Above ₹35,000</option></select><div class="invalid-feedback"></div></div>
        <div class="col-12 field"><label class="form-label">Message</label><textarea name="msg" rows="4" class="form-control" placeholder="Tell us about your group size, dates and interests…"></textarea><div class="invalid-feedback"></div></div>
        <div class="col-12"><button class="btn btn-brand px-4">Send request</button></div>
      </div></form></div></div>
    <div class="col-lg-5">
      <div class="panel mb-4"><h5 class="fw-bold">Reach us directly</h5><ul class="list-unstyled mb-0">
        <li class="mb-2"><i class="bi bi-telephone text-success me-2"></i>+91 98765 43210</li><li class="mb-2"><i class="bi bi-envelope text-success me-2"></i>info@yatratrails.com</li>
        <li class="mb-2"><i class="bi bi-geo-alt text-success me-2"></i>12, MG Road, Pune, Maharashtra</li><li><i class="bi bi-clock text-success me-2"></i>Mon–Sat, 9 AM – 7 PM IST</li></ul></div>
      <div class="panel"><h5 class="fw-bold mb-3">Quick answers</h5><div class="accordion" id="faq">
        ${[['Can I change my travel date?', 'Please cancel from My Bookings and rebook, or send us a request here and we will help.'], ['Are children charged?', 'Children below 12 pay half the package price.'], ['How do refunds work?', '90% refund if you cancel 7+ days before travel, 50% for 2–6 days and none within 2 days.']]
          .map((f, i) => `<div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#q${i}">${f[0]}</button></h2><div id="q${i}" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body small">${f[1]}</div></div></div>`).join('')}
      </div></div></div></div></div>`);
  const form = $('#inqForm');
  form.phone.addEventListener('input', () => { form.phone.value = form.phone.value.replace(/\D/g, '').slice(0, 10); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = validate(form, {
      name: v => v.length < 2 ? 'Please enter your name.' : '',
      email: v => isEmail(v) ? '' : 'Enter a valid email address.',
      phone: v => !v || isPhone(v) ? '' : 'Enter a valid 10-digit Indian mobile number.',
      msg: v => v.length < 10 ? 'Please write at least 10 characters so we can help you.' : ''
    });
    if (!ok) return;
    const list = store.get('yt_inquiries', []);
    const ref = 'INQ' + (1000 + list.length + 1) + Math.random().toString(36).slice(2, 5).toUpperCase();
    list.push({ ref, name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value, type: form.type.value, dest: form.dest.value.trim(), budget: form.budget.value, msg: form.msg.value.trim(), at: new Date().toISOString() });
    store.set('yt_inquiries', list);
    $('#inqBox').innerHTML = `<div class="text-center py-4"><div class="success-check"><i class="bi bi-check-lg"></i></div><h3 class="fw-bold">Request received!</h3>
      <p class="text-muted">Thanks, ${esc(form.name.value.trim().split(' ')[0])}. Our travel expert will contact you at <b>${esc(form.email.value.trim())}</b> within 24 hours.</p>
      <div class="booking-id" style="font-size:1.2rem">${ref}</div><p class="small text-muted mt-2">Keep this reference number for follow-ups.</p>
      <a href="#packages" data-fresh class="btn btn-brand mt-2">Browse packages meanwhile</a></div>`;
  });
}

/* ====================== AUTH FORMS ====================== */
function initAuth() {
  authModal = new bootstrap.Modal('#authModal');
  cancelModal = new bootstrap.Modal('#cancelModal');

  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f, { email: v => isEmail(v) ? '' : 'Enter a valid email address.', password: v => v ? '' : 'Enter your password.' })) return;
    const email = f.email.value.trim().toLowerCase();
    const user = users().find(u => u.email === email);
    if (!user) return setErr(f.email, 'No account found with this email. Please sign up first.');
    if (user.pass !== simpleHash(f.password.value, email)) return setErr(f.password, 'Incorrect password. Please try again.');
    loginAs(user);
  });
  $('#signupForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f, {
      name: v => v.length < 2 ? 'Please enter your full name.' : (/\d/.test(v) ? 'Name cannot contain numbers.' : ''),
      email: v => isEmail(v) ? '' : 'Enter a valid email address.',
      password: v => v.length < 6 ? 'Password must be at least 6 characters.' : '',
      confirm: (v, el) => v !== f.password.value ? 'Passwords do not match.' : ''
    })) return;
    const email = f.email.value.trim().toLowerCase();
    const list = users();
    if (list.some(u => u.email === email)) return setErr(f.email, 'An account with this email already exists. Try logging in.');
    const user = { name: f.name.value.trim().replace(/\s+/g, ' '), email, pass: simpleHash(f.password.value, email) };
    list.push(user); store.set('yt_users', list);
    loginAs(user);
  });
  $('#useDemo').onclick = () => { const f = $('#loginForm'); f.email.value = 'rahul@example.com'; f.password.value = 'Rahul@123'; };
}

/* ---------- start ---------- */
initAuth();
updateNav();
route();
