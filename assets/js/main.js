/* Dor Editions — shared prototype behaviour.
   No storage, no backend: language lives in the URL (?lang=ro), the bag is sample data. */
(function () {
  const D = window.DOR;
  const params = new URLSearchParams(location.search);
  const LANG = params.get('lang') === 'ro' ? 'ro' : 'en';
  document.documentElement.lang = LANG;
  document.documentElement.classList.add('js');

  /* ---------- helpers ---------- */
  const t = (v) => (v && typeof v === 'object' && 'en' in v ? v[LANG] : v);
  const ui = (key) => t(D.ui[key]) ?? key;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Money. Amounts in the data are in euro. On the Romanian version they show in lei:
     a catalogue price becomes a lei list price ending in 9 (leiOf), other amounts convert exactly.
     local() gives a catalogue price in the visitor's currency; sums are built from local() values and shown with fmt(). */
  const RATE = (D.currency && D.currency.rate) || 5.35;
  const leiOf = (eur) => { const x = eur * RATE; return x < 10 ? Math.round(x) : Math.round((x + 1) / 10) * 10 - 1; };
  const local = (eur) => (LANG === 'ro' ? leiOf(eur) : eur);
  const fmt = (n) => (LANG === 'ro' ? n.toLocaleString('ro-RO') + '\u00a0lei' : '€' + n.toLocaleString('en-GB'));
  const money = (eur) => fmt(local(eur));
  const moneyExact = (eur) => fmt(LANG === 'ro' ? Math.round(eur * RATE) : eur);
  /* Prototype state travels in the link, like the language: ?fav=id,id (favourites) and ?as=role (signed in).
     The real platform keeps both in the account. */
  const S = {
    fav: (params.get('fav') || '').split(',').filter((id) => D.products.some((p) => p.id === id)),
    as: ['customer', 'artist', 'curator'].includes(params.get('as')) ? params.get('as') : null,
    nm: (params.get('nm') || '').slice(0, 40),
    em: (params.get('em') || '').slice(0, 80)
  };
  const USERS = {
    customer: { first: 'Elena', name: 'Elena Popa', email: 'elena.popa@example.com' },
    artist: { first: 'Mihai', name: 'Mihai Toma', email: 'mihai.toma@example.com', artist: 'mihai' },
    curator: { first: 'Nicole', name: 'Nicole', email: 'nicole@doreditions.com' }
  };
  const user = () => {
    if (!S.as) return null;
    const u = { role: S.as, ...USERS[S.as] };
    if (S.as === 'customer' && S.nm) { u.first = S.nm.split(' ')[0]; u.name = S.nm; }
    if (S.as === 'customer' && S.em) u.email = S.em;
    return u;
  };
  // the page to come back to after signing in: this page without the carried state
  const nextHere = () => {
    const u = new URL(location.href);
    ['lang', 'as', 'fav', 'nm', 'em'].forEach((k) => u.searchParams.delete(k));
    return (u.pathname.split('/').pop() || 'index.html') + u.search;
  };
  // builds an internal link that carries language, favourites and sign-in; over = { lang, as, fav } to override
  const href = (path, over = {}) => {
    const [p, h] = String(path).split('#');
    const u = new URL(p || location.pathname.split('/').pop() || 'index.html', location.href);
    const lang = over.lang ?? LANG;
    const as = 'as' in over ? over.as : S.as;
    const fav = over.fav ?? S.fav;
    lang === 'ro' ? u.searchParams.set('lang', 'ro') : u.searchParams.delete('lang');
    as ? u.searchParams.set('as', as) : u.searchParams.delete('as');
    const nm = 'nm' in over ? over.nm : S.nm;
    as === 'customer' && nm ? u.searchParams.set('nm', nm) : u.searchParams.delete('nm');
    const em = 'em' in over ? over.em : S.em;
    as === 'customer' && em ? u.searchParams.set('em', em) : u.searchParams.delete('em');
    fav.length ? u.searchParams.set('fav', fav.join(',')) : u.searchParams.delete('fav');
    return (u.pathname.split('/').pop() || 'index.html') + u.search.replace(/%2C/g, ',').replace(/%40/g, '@') + (h ? '#' + h : '');
  };
  const here = () => (location.pathname.split('/').pop() || 'index.html') + location.search;
  const qs = (k) => params.get(k);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const artistById = (id) => D.artists.find((a) => a.id === id);
  const productById = (id) => D.products.find((p) => p.id === id);
  const sizeOf = (key) => { const z = D.sizeCatalog[key]; return z && typeof z.label === 'object' ? { ...z, label: t(z.label) } : z; };
  const frameById = (id) => D.frames.find((f) => f.id === id);
  const arOf = (p) => (p.ratio ? D.ratios[p.ratio].ar : '3 / 4');
  const fromPrice = (p) => (p.type === 'print' ? Math.min(...p.sizes.map((k) => sizeOf(k).price)) : p.price);

  const icons = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4.1-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 3l18 18M10.6 5.6A9.6 9.6 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a17 17 0 0 1-3.2 4M6.2 7.6C3.9 9.4 2.5 12 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-.9"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/></svg>'
  };

  /* Logo A: "Dor" standing in the doorway, EDITIONS beneath */
  const logo = (h = 46) => `<svg viewBox="0 0 104 150" height="${h}" role="img" aria-label="Dor Editions">
    <path d="M4 118V52A48 48 0 0 1 100 52V118" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M0 117H104" stroke="currentColor" stroke-width="3"/>
    <text x="52" y="104" text-anchor="middle" font-family="Literata, Georgia, serif" font-weight="500" font-size="40" letter-spacing="-1.2" fill="currentColor">Dor</text>
    <text x="54" y="144" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="500" font-size="11.5" letter-spacing="4.2" fill="currentColor">EDITIONS</text>
  </svg>`;

  /* Horizontal lockup for the header: "Dor" in the doorway, EDITIONS beside it */
  const wordmark = (h = 60) => `<svg viewBox="0 0 268 74" height="${h}" role="img" aria-label="Dor Editions">
    <path d="M3 72V46A45 45 0 0 1 93 46V72" fill="none" stroke="currentColor" stroke-width="2.6"/>
    <path d="M0 71H96" stroke="currentColor" stroke-width="2.6"/>
    <text x="48" y="63" text-anchor="middle" font-family="Literata, Georgia, serif" font-weight="500" font-size="36" letter-spacing="-1" fill="currentColor">Dor</text>
    <text x="112" y="63" font-family="Jost, system-ui, sans-serif" font-weight="400" font-size="19" letter-spacing="6.4" fill="currentColor">EDITIONS</text>
  </svg>`;

  /* Artwork with a skeleton; the delay is simulated so the loader can be judged in the prototype */
  const art = (p, cls = '') => `<div class="art skeleton ${cls}" style="--ar:${arOf(p)}"><img src="${p.img}" alt="${esc(t(p.title))}" loading="lazy" decoding="async"></div>`;
  function hydrateArt(root = document) {
    $$('.art img', root).forEach((img) => {
      if (img.dataset.bound) return;
      img.dataset.bound = '1';
      const done = () => setTimeout(() => img.parentElement.classList.add('loaded'), 250 + Math.random() * 650);
      if (img.complete && img.naturalWidth) done(); else img.addEventListener('load', done, { once: true });
    });
  }

  // No boxed badges on the art: editions and objects get one quiet word in the card's text instead; "New" is said by where a card sits (the New rail), not by a label.
  function badgeFor(p) {
    if (p.type === 'limited') return `<span class="card-note ed">${p.left} / ${p.edition}</span>`;
    if (p.type === 'object') {
      if (p.left === 0) return `<span class="card-note out">${ui('soldOut')}</span>`;
      if (p.made === 1) return `<span class="card-note">${ui('oneOfAKind')}</span>`;
      return `<span class="card-note">${ui('left').replace('{n}', p.left)}</span>`;
    }
    return '';
  }

  const isFav = (id) => S.fav.includes(id);
  const favBtn = (p, cls = '') => `<button type="button" class="fav-btn ${cls}" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${ui('save')}: ${esc(t(p.title))}">${icons.heart}</button>`;

  /* favourites: toggled anywhere, every heart, counter and link on the page follows */
  function toggleFav(id) {
    const on = !isFav(id);
    S.fav = on ? [...S.fav, id] : S.fav.filter((x) => x !== id);
    $$(`[data-fav="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } });
    $$('[data-fav-count]').forEach((c) => { c.textContent = S.fav.length; c.hidden = !S.fav.length; if (on) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } });
    syncLinks();
    toast(on ? ui('savedFav') : ui('removedFav'));
    document.dispatchEvent(new CustomEvent('favchange', { detail: { id, on } }));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggleFav(b.dataset.fav);
  }, true);

  /* every internal link is rebuilt when favourites change, so they travel to the next page */
  function syncLinks() {
    $$('a[href]:not([data-nolang])').forEach((a) => {
      const raw = a.getAttribute('href');
      if (!raw || /^(https?:|mailto:|tel:|#)/.test(raw) || !/\.html/.test(raw)) return;
      a.setAttribute('href', a.hasAttribute('data-signout') ? href(raw, { as: null }) : href(raw));
    });
    $$('.lang').forEach((n) => { n.outerHTML = langSwitch(); });
  }

  // Size groups for the shop's size filter: a landscape size counts as its portrait twin (same frame, turned).
  const SIZE_GROUP = { a4l: 'a4', '40x30': '30x40', '70x50': '50x70', '100x70': '70x100' };
  const sizeGroup = (k) => SIZE_GROUP[k] || k;
  function card(p, sizeKey) {
    const a = artistById(p.artist);
    const by = p.type === 'object' ? t(p.maker) : a.name;
    const exact = sizeKey && p.type === 'print' ? (p.sizes || []).find((k) => sizeGroup(k) === sizeKey) : null;
    const pre = p.type === 'print' && !exact ? ui('from') + ' ' : '';
    const price = exact ? sizeOf(exact).price : fromPrice(p);
    return `<a class="card reveal" href="${href('product.html?id=' + p.id + (exact ? '&size=' + exact : ''))}">
      <div class="frame">${favBtn(p)}${art(p)}</div>
      <div class="card-meta">
        <span class="card-title">${esc(t(p.title))}</span>
        <div class="card-row"><span class="muted small">${esc(by)}${badgeFor(p) ? ' · ' + badgeFor(p) : ''}</span><span class="price small">${pre}${money(price)}</span></div>
      </div>
    </a>`;
  }

  /* ---------- header, footer, drawers ---------- */
  function langSwitch() {
    const make = (l) => `<a href="${href(here() + location.hash, { lang: l })}" aria-current="${LANG === l}" data-nolang hreflang="${l}">${l.toUpperCase()}</a>`;
    return `<nav class="lang" aria-label="${ui('language')}">${make('en')}${make('ro')}</nav>`;
  }

  /* account: signed out → sign-in page; signed in → a small menu with what that person can open */
  function accountLinks() {
    const u = user();
    if (!u) return [];
    const L = [];
    if (u.role === 'artist') L.push(['studio.html', ui('studio')]);
    if (u.role === 'curator') L.push(['curator.html', ui('curator')]);
    L.push(['account.html', ui('myAccount')], ['favorites.html', ui('favourites')]);
    return L;
  }
  function accountTool() {
    const u = user();
    if (!u) return `<a class="icon-btn" href="${href('login.html' + (['login', 'register'].includes(document.body.dataset.page) ? '' : '?next=' + encodeURIComponent(nextHere())))}" aria-label="${ui('signIn')}">${icons.user}</a>`;
    return `<div class="acct">
      <button class="icon-btn acct-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="acct-menu" aria-label="${ui('account')}"><span class="avatar">${esc(u.first[0])}</span></button>
      <div class="acct-menu" id="acct-menu" hidden>
        <p class="acct-who"><b>${esc(u.name)}</b><span class="muted small">${esc(u.email)}</span><span class="role-tag">${ui('role_' + u.role)}</span></p>
        ${accountLinks().map(([p, l]) => `<a href="${href(p)}">${l}</a>`).join('')}
        <a href="${href('index.html', { as: null })}" data-signout>${ui('signOut')}</a>
      </div>
    </div>`;
  }

  function renderChrome() {
    const page = document.body.dataset.page;
    const nav = [
      ['prints', 'shop.html?cat=print'],
      ['limited', 'shop.html?cat=limited'],
      ['objects', 'shop.html?cat=object'],
      ['artists', 'artist.html'],
      ['about', 'about.html']
    ];
    const cat = qs('cat');
    const isCurrent = (key) =>
      (page === 'shop' && ((key === 'prints' && cat === 'print') || (key === 'limited' && cat === 'limited') || (key === 'objects' && cat === 'object'))) ||
      (page === 'artist' && key === 'artists') || (page === 'about' && key === 'about');
    const links = nav.map(([k, u], i) => `<a href="${href(u)}" style="--i:${i}"${isCurrent(k) ? ' aria-current="page"' : ''}>${ui(k)}</a>`).join('');

    const header = $('#site-header');
    if (header) {
      header.className = 'site-header';
      header.innerHTML = `
        <div class="proto-bar">${ui('protoBar')}</div>
        <div class="wrap header-inner">
          <div class="header-left">
            <button class="icon-btn burger" type="button" aria-label="${ui('menu')}" aria-controls="menu-drawer" aria-expanded="false">${icons.menu}</button>
            <span class="header-lang">${langSwitch()}</span>
          </div>
          <a class="logo" href="${href('index.html')}" aria-label="Dor Editions">${wordmark()}</a>
          <div class="header-tools">
            <a class="icon-btn" href="${href('favorites.html')}" aria-label="${ui('favourites')}">${icons.heart}<span class="cart-count fav-count" data-fav-count ${S.fav.length ? '' : 'hidden'}>${S.fav.length}</span></a>
            ${accountTool()}
            <a class="icon-btn" href="${href('cart.html')}" aria-label="${ui('bag')}">${icons.bag}<span class="cart-count" data-cart-count>${D.cart.length}</span></a>
          </div>
        </div>
        <nav class="nav wrap" aria-label="${ui('mainNav')}">${links}</nav>`;
    }

    /* Footer: brand and newsletter on top, then six groups of links (open columns on desktop, folding
       groups on phones), then the legal line with company details, policies and the ANPC (SAL) badge. */
    const footer = $('#site-footer');
    if (footer) {
      const L = (en, ro) => (LANG === 'ro' ? ro : en);
      // only pages Dor already has; new groups get added as the pages appear
      const cols = [
        [L('Shop', 'Magazin'), [
          ['shop.html?cat=print', ui('prints')], ['shop.html?cat=limited', ui('limited')], ['shop.html?cat=object', ui('objects')]]],
        [L('Help', 'Ajutor'), [
          ['help.html#contact', ui('contact')], ['help.html#shipping', L('Shipping', 'Livrare')], ['help.html#returns', L('Returns', 'Retururi')], ['help.html#faq', L('FAQ', 'Întrebări frecvente')]]],
        [L('About', 'Despre'), [
          ['about.html', L('Our story', 'Povestea noastră')], ['artist.html', L('Artists', 'Artiști')]]],
        [L('Work with us', 'Colaborări'), [
          ['for-artists.html', ui('forArtists')], ['trade.html', ui('trade')]]],
        [L('Follow us', 'Urmărește-ne'), [
          ['https://www.instagram.com/doreditions/', 'Instagram', 'ig'], ['https://www.pinterest.com/doreditions/', 'Pinterest', 'pin'], ['https://www.tiktok.com/@doreditions', 'TikTok', 'tt']]]
      ];
      const social = {
        ig: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/></svg>',
        pin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M10.6 20.2l1.9-7.6M10 12.6c-.6-2.6 1-4.6 3-4.6 2.2 0 3.2 1.6 2.8 3.6-.4 2-1.6 3.2-3 3"/></svg>',
        tt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3.5v11.2a3.6 3.6 0 1 1-3.6-3.6M14 3.5c.4 2.6 2.2 4.4 5 4.6"/></svg>'
      };
      const isExt = (u) => /^https?:/.test(u);
      footer.className = 'site-footer';
      footer.innerHTML = `
        <div class="wrap footer-top">
          <a class="footer-logo" href="${href('index.html')}" aria-label="Dor Editions">${logo(132)}</a>
          <p class="footer-tag">${ui('footerTag')}</p>
          <form class="footer-news" novalidate data-footer-news>
            <label for="fnews" class="footer-news-l">${L('Letters from Cluj: new work and editions, once a month.', 'Scrisori din Cluj: lucrări și ediții noi, o dată pe lună.')}</label>
            <div class="footer-news-row"><input id="fnews" type="email" autocomplete="email" placeholder="${L('Your email', 'Emailul tău')}" required><button class="btn" type="submit">${L('Sign up', 'Abonează-te')}</button></div>
          </form>
        </div>
        <div class="wrap footer-cols">
          ${cols.map(([h, links], i) => `<details class="fcol" open>
            <summary><h4>${h}</h4><span class="fplus" aria-hidden="true"></span></summary>
            <ul>${links.map(([u, t, ic]) => `<li><a href="${isExt(u) ? u : href(u)}"${isExt(u) ? ' rel="noopener"' : ''}>${ic ? social[ic] : ''}<span>${t}</span></a></li>`).join('')}</ul>
          </details>`).join('')}
        </div>
        <div class="wrap footer-legal">
          <div class="legal-links">
            <span>© 2026 Dor Editions [SRL] · CUI [—] · J[—] · Cluj, România</span>
            <a href="${href('help.html#terms')}">${L('Terms', 'Termeni și condiții')}</a>
            <a href="${href('help.html#privacy')}">${L('Privacy', 'Confidențialitate')}</a>
            <a href="${href('help.html#cookies')}">${L('Cookies', 'Cookie-uri')}</a>
          </div>
          <div class="legal-badges">
            <span class="pay">${L('We accept', 'Acceptăm')} Visa · Mastercard · Apple Pay · Google Pay</span>
            <a class="sal" href="https://reclamatiisal.anpc.ro" rel="noopener" title="ANPC – SAL">${L('[ANPC SAL badge, 250 × 50]', '[Pictograma ANPC SAL, 250 × 50]')}</a>
          </div>
          <p class="behind">${ui('behind')} <a href="${href('login.html?role=artist')}">${ui('studio')}</a> · <a href="${href('login.html?role=curator')}">${ui('curator')}</a></p>
        </div>`;
      // phones: the link groups start folded; desktop keeps them open as columns
      const mq = matchMedia('(max-width: 600px)');
      const fold = () => $$('.fcol', footer).forEach((d) => { d.open = !mq.matches; });
      fold(); mq.addEventListener?.('change', fold);
      const fn = $('[data-footer-news]', footer);
      fn.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = $('#fnews').value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { $('#fnews').focus(); toast(L('Please enter a valid email.', 'Scrie o adresă de email validă.')); return; }
        fn.innerHTML = `<p class="footer-news-ok">${icons.check}<span>${L('Thank you. The first letter comes at the start of next month. (Prototype: nothing was sent.)', 'Mulțumim. Prima scrisoare vine la începutul lunii viitoare. (Prototip: nu s-a trimis nimic.)')}</span></p>`;
      });
    }

    // Drawers live once per page
    document.body.insertAdjacentHTML('beforeend', `
      <div class="drawer-backdrop" data-close></div>
      <aside class="drawer left" id="menu-drawer" aria-label="${ui('menu')}" aria-hidden="true">
        <div class="drawer-head"><span class="logo" style="color:var(--fir)">${wordmark(52)}</span><button class="icon-btn" type="button" data-close aria-label="${ui('close')}">${icons.close}</button></div>
        <div class="drawer-body"><nav class="mobile-nav">${links}</nav>
          <nav class="mobile-acct">${user() ? accountLinks().map(([p, l]) => `<a href="${href(p)}">${l}</a>`).join('') + `<a href="${href('index.html', { as: null })}" data-signout>${ui('signOut')}</a>` : `<a href="${href('login.html')}">${ui('signIn')}</a><a href="${href('register.html')}">${ui('register')}</a><a href="${href('favorites.html')}">${ui('favourites')}</a>`}</nav>
          ${langSwitch()}</div>
      </aside>
      <aside class="drawer right" id="bag-drawer" aria-label="${ui('bag')}" aria-hidden="true">
        <div class="drawer-head"><h3>${ui('addedTitle')}</h3><button class="icon-btn" type="button" data-close aria-label="${ui('close')}">${icons.close}</button></div>
        <div class="drawer-body" data-bag-body></div>
      </aside>
      <div class="toast" role="status" aria-live="polite"></div>`);

    const backdrop = $('.drawer-backdrop');
    let lastFocus = null;
    window.openDrawer = (id) => {
      lastFocus = document.activeElement;
      const d = $('#' + id);
      d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
      backdrop.classList.add('open');
      $('.burger')?.setAttribute('aria-expanded', id === 'menu-drawer');
      setTimeout(() => d.querySelector('button, a')?.focus(), 50);
    };
    const close = () => {
      $$('.drawer.open').forEach((d) => { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); });
      backdrop.classList.remove('open');
      $('.burger')?.setAttribute('aria-expanded', 'false');
      lastFocus?.focus?.();
    };
    window.closeDrawers = close;
    $('.burger')?.addEventListener('click', () => openDrawer('menu-drawer'));
    $$('[data-close]').forEach((b) => b.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    const ab = $('.acct-btn'), am = $('#acct-menu');
    if (ab) {
      const setOpen = (o) => { am.hidden = !o; ab.setAttribute('aria-expanded', o); if (o) am.querySelector('a')?.focus(); };
      ab.addEventListener('click', (e) => { e.stopPropagation(); setOpen(am.hidden); });
      document.addEventListener('click', (e) => { if (!am.hidden && !e.target.closest('.acct')) setOpen(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !am.hidden) { setOpen(false); ab.focus(); } });
    }

    const onScroll = () => header?.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- add to bag ---------- */
  function toast(msg) {
    const el = $('.toast');
    el.innerHTML = icons.check + '<span>' + esc(msg) + '</span>';
    el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function addToBag(btn, p, variantLabel, price) {
    if (btn.disabled) return;
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${ui('adding')}</span>`;
    setTimeout(() => {
      btn.innerHTML = icons.check + `<span>${ui('added')}</span>`;
      $$('[data-cart-count]').forEach((c) => { c.textContent = Number(c.textContent) + 1; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
      $('[data-bag-body]').innerHTML = `
        <div class="mini-item"><div class="thumb">${art(p)}</div>
          <div><p class="serif" style="font-size:19px;font-weight:600">${esc(t(p.title))}</p><p class="muted small">${esc(variantLabel)}</p><p class="price">${fmt(price)}</p></div></div>
        <a class="btn block" href="${href('cart.html')}">${ui('viewBag')}</a>
        <button class="link-arrow bag-continue" type="button" data-continue>${ui('continue')}</button>
        <p class="muted small">${ui('protoBagNote')}</p>`;
      hydrateArt($('[data-bag-body]'));
      $('[data-continue]').addEventListener('click', () => closeDrawers());
      openDrawer('bag-drawer');
      setTimeout(() => { btn.disabled = false; btn.innerHTML = label; }, 1800);
    }, 700);
  }

  /* ---------- motion: page door, reveal ---------- */
  function pageDoor() {
    // The veil is written into every page's HTML, so it covers the page from the very first paint
    // (a veil added later by script would let the new page flash through for a frame).
    // A small script in <head> marks a page change (the tab's name is set just before leaving), and the
    // arch then continues from drawn instead of drawing a second time.
    let veil = $('.door-veil');
    if (!veil) {
      veil = document.createElement('div');
      veil.className = 'door-veil';
      veil.innerHTML = '<svg viewBox="0 0 104 124" aria-hidden="true"><path pathLength="100" d="M4 122V52A48 48 0 0 1 100 52V122"/></svg>';
      document.body.prepend(veil);
    }
    window.name = '';
    const open = () => { veil.classList.add('gone'); document.documentElement.classList.add('opened'); }; // 'opened' lets the menu words come out of the mist
    (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(open, 320));
    setTimeout(open, 1200);
    addEventListener('pageshow', (e) => { if (e.persisted) { veil.classList.remove('leaving'); veil.classList.add('gone'); document.documentElement.classList.add('opened'); window.name = ''; } });

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('.html')) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      document.documentElement.classList.remove('door-cont');
      veil.classList.remove('gone'); veil.classList.add('leaving');
      const path = veil.querySelector('path'); path.style.animation = 'none'; void path.offsetWidth; path.style.animation = '';
      window.name = 'dor-door';
      setTimeout(() => { location.href = a.href; }, 360);
    });
  }

  /* Rails: a row that does not fit becomes a carousel with an end. Its last card is "See all …", which
     leads to the full list, so the end of the row is a next step rather than a wall. Desktop arrows grey
     out at the ends; half a card peeks on the right while there is more. */
  function initRails(root = document) {
    const chev = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${d}"/></svg>`;
    $$('.rail', root).forEach((rail) => {
      if (rail.parentElement.classList.contains('rail-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'rail-wrap';
      rail.before(wrap); wrap.append(rail);
      wrap.insertAdjacentHTML('beforeend',
        `<button type="button" class="rail-arrow prev" aria-label="${ui('prev')}">${chev('M15 4l-8 8 8 8')}</button>` +
        `<button type="button" class="rail-arrow next" aria-label="${ui('next')}">${chev('M9 4l8 8-8 8')}</button>`);
      const [prev, next] = $$('.rail-arrow', wrap);
      const n = rail.children.length;
      const label = rail.dataset.allLabel || (rail.dataset.allKey ? ui(rail.dataset.allKey) : '');
      let tile = null;
      if (rail.dataset.all && label) {
        tile = document.createElement('a');
        tile.className = 'see-all';
        tile.href = href(rail.dataset.all);
        tile.innerHTML = `<span class="see-all-in"><svg viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/></svg><span>${esc(label)}</span>${chev('M5 12h14M13 6l6 6-6 6')}</span>`;
      }

      const update = () => {
        // a row that fits whole stays a plain row (no carousel, no peeking card, no "See all" card)
        const fit = parseInt(getComputedStyle(rail).getPropertyValue('--fit'), 10);
        const fits = fit > 0 && n <= fit;
        rail.classList.toggle('fits', fits);
        if (tile && !fits && !tile.isConnected) rail.append(tile);
        if (tile && fits && tile.isConnected) tile.remove();
        const max = rail.scrollWidth - rail.clientWidth;
        wrap.classList.toggle('has-more', !fits && max > 2);
        prev.disabled = rail.scrollLeft <= 2;
        next.disabled = rail.scrollLeft >= max - 2;
      };
      // one press moves by the cards that are fully in view (the half-visible one becomes the first)
      const step = (dir) => {
        const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
        const w = (rail.firstElementChild?.getBoundingClientRect().width || rail.clientWidth) + gap;
        rail.scrollBy({ left: dir * Math.max(1, Math.floor((rail.clientWidth + gap) / w)) * w, behavior: 'smooth' });
      };
      prev.addEventListener('click', () => step(-1));
      next.addEventListener('click', () => step(1));
      rail.addEventListener('scroll', update, { passive: true });
      if ('ResizeObserver' in window) new ResizeObserver(update).observe(wrap);
      addEventListener('resize', update);
      update();
    });
  }

  function reveal(root = document) {
    const items = $$('.reveal:not(.in), .meter:not(.in)', root);
    if (!('IntersectionObserver' in window)) { items.forEach((i) => i.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [];
        el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
        el.classList.add('in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((i) => io.observe(i));
  }

  /* ---------- static translations and links ---------- */
  function applyStatic() {
    $$('[data-en]').forEach((el) => { el.textContent = el.dataset[LANG].replace('{p}', () => money(Number(el.dataset.from) || 0)); });
    $$('[data-en-html]').forEach((el) => { el.innerHTML = LANG === 'ro' ? el.dataset.roHtml : el.dataset.enHtml; });
    $$('[data-en-ph]').forEach((el) => { el.placeholder = el.dataset[LANG + 'Ph']; });
    syncLinks();
    const ti = document.querySelector('title');
    if (ti?.dataset.en) document.title = ti.dataset[LANG];
  }

  // How an original becomes a file: flat work on paper up to A3 goes on the flatbed scanner; anything larger, on canvas, in relief or glossy is photographed (reproduction photography).
  const digitizeWay = (dims, tech) => {
    const n = String(dims || '').match(/\d+([.,]\d+)?/g);
    if (!n || n.length < 2) return 'photo';
    const [a, b] = n.slice(0, 2).map((x) => parseFloat(x.replace(',', '.'))).sort((p, q) => p - q);
    const notFlat = /canvas|pânză|panza|ulei|oil|acrylic|acrilic|relief|impasto|collage|colaj|varnish|lac|gold|aur/i.test(tech || '');
    return !notFlat && a <= 29.7 && b <= 42 ? 'scan' : 'photo';
  };

  // Accordions (footer groups on phones, the product page's details, FAQs): they slide open and shut
  // with the sheets' timing (.65 s in, .42 s out), and opening one closes the open one in the same group.
  const ACC = '.fcol, .details > details, .faq > details';
  const accRun = new WeakMap();
  const slideAcc = (d, open) => {
    const start = d.offsetHeight;
    accRun.get(d)?.cancel();
    d.open = false; const shut = d.offsetHeight;
    d.open = true; const full = d.offsetHeight;
    d.dataset.acc = open ? 'opening' : 'closing';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.open = open; delete d.dataset.acc; return; }
    d.style.overflow = 'hidden';
    const a = d.animate({ height: [start + 'px', (open ? full : shut) + 'px'] }, open
      ? { duration: 650, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      : { duration: 420, easing: 'cubic-bezier(.45, 0, .25, 1)' });
    accRun.set(d, a);
    a.onfinish = () => { d.open = open; d.style.overflow = ''; delete d.dataset.acc; accRun.delete(d); };
  };
  document.addEventListener('click', (e) => {
    const s = e.target.closest('summary');
    const d = s && s.parentElement;
    if (!d || !d.matches(ACC)) return;
    e.preventDefault();
    if (d.classList.contains('fcol') && !matchMedia('(max-width: 600px)').matches) return; // desktop: plain columns
    const opening = !d.open || d.dataset.acc === 'closing';
    if (opening) [...d.parentElement.children].forEach((o) => { if (o !== d && o.matches(ACC) && o.open && o.dataset.acc !== 'closing') slideAcc(o, false); });
    slideAcc(d, opening);
  });

  // Sheets (filters, sizes): slide out gently instead of vanishing; Esc and backdrop clicks use the same way out.
  const closeSheet = (d) => {
    if (!d || !d.open || d.classList.contains('closing')) return;
    d.classList.add('closing');
    setTimeout(() => { d.classList.remove('closing'); d.close(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
  };
  const wireSheet = (d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(d); });
    d.addEventListener('click', (e) => { if (e.target === d) closeSheet(d); });
  };

  window.Dor = { closeSheet, wireSheet, sizeGroup, digitizeWay, initRails, LANG, S, user, USERS, here, nextHere, toggleFav, isFav, favBtn, syncLinks, t, ui, esc, money, fmt, local, leiOf, moneyExact, href, qs, $, $$, artistById, productById, fromPrice, sizeOf, frameById, arOf, card, art, hydrateArt, reveal, addToBag, toast, icons, logo, wordmark, badgeFor };

  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    window.renderPage?.();
    initRails();
    applyStatic();
    hydrateArt();
    reveal();
    pageDoor();
  });
})();

/* Shared by the artist and trade forms: inline validation, spinner, success state */
window.dorForm = function (form, successHtml) {
  const { $$, LANG } = window.Dor;
  const L = (en, r) => (LANG === 'ro' ? r : en);
  const clear = (inp) => { const f = inp.closest('.field'); if (f) { f.classList.remove('error'); f.querySelector('.err').hidden = true; } };
  $$('input[required]:not([type=checkbox])', form).forEach((inp) => inp.addEventListener('input', () => clear(inp)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    $$('input[required]:not([type=checkbox])', form).forEach((inp) => {
      const bad = !inp.value.trim() || (inp.type === 'email' && !inp.value.includes('@'));
      const f = inp.closest('.field');
      f.classList.toggle('error', bad); f.querySelector('.err').hidden = !bad;
      inp.setAttribute('aria-invalid', bad);
      if (bad && !first) first = inp;
    });
    const ok = form.querySelector('input[type=checkbox][required]');
    const okErr = form.querySelector('[data-ok-err]');
    if (ok && okErr) { okErr.hidden = ok.checked; if (!ok.checked && !first) first = ok; }
    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const btn = form.querySelector('[data-send]');
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${L('Sending…', 'Se trimite…')}</span>`;
    setTimeout(() => { form.innerHTML = successHtml(); }, 1300);
  });
};

/* Shared by sign-in and register: social buttons, password field with show/hide */
window.dorAuth = {
  social() {
    const { LANG } = window.Dor;
    const L = (en, r) => (LANG === 'ro' ? r : en);
    return `<div class="social">
      <button type="button" class="btn ghost social-btn" data-social="google"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1Z"/></svg><span>${L('Continue with Google', 'Continuă cu Google')}</span></button>
      <button type="button" class="btn ghost social-btn" data-social="apple"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.5 2-3.6a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.8-3.5.8s-1.8-.8-3-.8a4.5 4.5 0 0 0-3.8 2.3c-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.3a9.6 9.6 0 0 0 1.3-2.6 3.9 3.9 0 0 1-2.5-3.6ZM14.2 5.7A4 4 0 0 0 15.1 2.8a4.1 4.1 0 0 0-2.7 1.4 3.8 3.8 0 0 0-.9 2.8 3.4 3.4 0 0 0 2.7-1.3Z"/></svg><span>${L('Continue with Apple', 'Continuă cu Apple')}</span></button>
    </div>
    <p class="or"><span>${L('or with email', 'sau cu email')}</span></p>`;
  },
  pw(id, label, ac) {
    const { LANG, icons } = window.Dor;
    const L = (en, r) => (LANG === 'ro' ? r : en);
    return `<div class="field pw"><label for="${id}">${label}</label>
      <div class="pw-wrap"><input id="${id}" type="password" autocomplete="${ac}" required><button type="button" class="pw-eye" data-eye="${id}" aria-label="${L('Show password', 'Arată parola')}" aria-pressed="false">${icons.eye}</button></div>
      <span class="err" hidden></span></div>`;
  },
  wire(root) {
    const { $$, LANG, icons } = window.Dor;
    const L = (en, r) => (LANG === 'ro' ? r : en);
    $$('[data-eye]', root).forEach((b) => b.addEventListener('click', () => {
      const inp = document.getElementById(b.dataset.eye);
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.innerHTML = show ? icons.eyeOff : icons.eye;
      b.setAttribute('aria-pressed', show);
      b.setAttribute('aria-label', show ? L('Hide password', 'Ascunde parola') : L('Show password', 'Arată parola'));
      inp.focus();
    }));
  },
  err(inp, msg) {
    const f = inp.closest('.field');
    f.classList.toggle('error', !!msg);
    const e = f.querySelector('.err');
    e.hidden = !msg; if (msg) e.textContent = msg;
    inp.setAttribute('aria-invalid', !!msg);
  },
  busy(btn, txt) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${txt}</span>`; },
  validEmail: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
};
