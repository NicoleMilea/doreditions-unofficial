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
  const money = (n) => '€' + n.toLocaleString(LANG === 'ro' ? 'ro-RO' : 'en-GB');
  const href = (path) => {
    if (LANG !== 'ro') return path;
    return path + (path.includes('?') ? '&' : '?') + 'lang=ro';
  };
  const qs = (k) => params.get(k);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const artistById = (id) => D.artists.find((a) => a.id === id);
  const productById = (id) => D.products.find((p) => p.id === id);
  const sizeOf = (key) => D.sizeCatalog[key];
  const frameById = (id) => D.frames.find((f) => f.id === id);
  const arOf = (p) => (p.ratio ? D.ratios[p.ratio].ar : '3 / 4');
  const fromPrice = (p) => (p.type === 'print' ? Math.min(...p.sizes.map((k) => sizeOf(k).price)) : p.price);

  const icons = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>'
  };

  /* Logo A: "Dor" standing in the doorway, EDITIONS beneath */
  const logo = (h = 46) => `<svg viewBox="0 0 104 150" height="${h}" role="img" aria-label="Dor Editions">
    <path d="M4 118V52A48 48 0 0 1 100 52V118" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M0 117H104" stroke="currentColor" stroke-width="3"/>
    <text x="52" y="104" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="40" letter-spacing="-1.2" fill="currentColor">Dor</text>
    <text x="54" y="144" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="500" font-size="11.5" letter-spacing="4.2" fill="currentColor">EDITIONS</text>
  </svg>`;

  /* Horizontal lockup for the header: "Dor" in the doorway, EDITIONS beside it */
  const wordmark = (h = 60) => `<svg viewBox="0 0 268 74" height="${h}" role="img" aria-label="Dor Editions">
    <path d="M3 72V46A45 45 0 0 1 93 46V72" fill="none" stroke="currentColor" stroke-width="2.6"/>
    <path d="M0 71H96" stroke="currentColor" stroke-width="2.6"/>
    <text x="48" y="63" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="36" letter-spacing="-1" fill="currentColor">Dor</text>
    <text x="112" y="63" font-family="Inter, system-ui, sans-serif" font-weight="500" font-size="19" letter-spacing="6.4" fill="currentColor">EDITIONS</text>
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

  function badgeFor(p) {
    if (p.type === 'limited') return `<span class="badge ed">${p.left} / ${p.edition}</span>`;
    if (p.type === 'object') {
      if (p.left === 0) return `<span class="badge out">${ui('soldOut')}</span>`;
      if (p.made === 1) return `<span class="badge">${ui('oneOfAKind')}</span>`;
      return `<span class="badge">${ui('left').replace('{n}', p.left)}</span>`;
    }
    return p.isNew ? `<span class="badge">${ui('new')}</span>` : '';
  }

  function card(p) {
    const a = artistById(p.artist);
    const by = p.type === 'object' ? t(p.maker) : a.name;
    const pre = p.type === 'print' ? ui('from') + ' ' : '';
    return `<a class="card reveal" href="${href('product.html?id=' + p.id)}">
      <div class="frame">${badgeFor(p)}${art(p)}</div>
      <div class="card-meta">
        <span class="card-title">${esc(t(p.title))}</span>
        <div class="card-row"><span class="muted small">${esc(by)}</span><span class="price small">${pre}${money(fromPrice(p))}</span></div>
      </div>
    </a>`;
  }

  /* ---------- header, footer, drawers ---------- */
  function langSwitch() {
    const make = (l) => {
      const u = new URL(location.href);
      if (l === 'ro') u.searchParams.set('lang', 'ro'); else u.searchParams.delete('lang');
      return `<a href="${u.pathname.split('/').pop() + u.search}" aria-current="${LANG === l}" data-nolang hreflang="${l}">${l.toUpperCase()}</a>`;
    };
    return `<nav class="lang" aria-label="${ui('language')}">${make('en')}${make('ro')}</nav>`;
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
    const links = nav.map(([k, u]) => `<a href="${href(u)}"${isCurrent(k) ? ' aria-current="page"' : ''}>${ui(k)}</a>`).join('');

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
            <a class="icon-btn" href="${href('cart.html')}" aria-label="${ui('bag')}">${icons.bag}<span class="cart-count" data-cart-count>${D.cart.length}</span></a>
          </div>
        </div>
        <nav class="nav wrap" aria-label="${ui('mainNav')}">${links}</nav>`;
    }

    const footer = $('#site-footer');
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = `
        <div class="wrap footer-grid">
          <a class="footer-logo" href="${href('index.html')}" aria-label="Dor Editions">${logo(72)}</a><p class="footer-tag">${ui('footerTag')}</p>
          <div><h4>${ui('shop')}</h4><ul>
            <li><a href="${href('shop.html?cat=print')}">${ui('prints')}</a></li>
            <li><a href="${href('shop.html?cat=limited')}">${ui('limited')}</a></li>
            <li><a href="${href('shop.html?cat=object')}">${ui('objects')}</a></li></ul></div>
          <div><h4>Dor</h4><ul>
            <li><a href="${href('about.html')}">${ui('about')}</a></li>
            <li><a href="${href('artist.html')}">${ui('artists')}</a></li>
            <li><a href="${href('for-artists.html')}">${ui('forArtists')}</a></li>
            <li><a href="${href('trade.html')}">${ui('trade')}</a></li>
            <li><a href="${href('about.html#contact')}">${ui('contact')}</a></li></ul></div>
          <div><h4>${ui('help')}</h4><ul>
            <li><a href="${href('about.html#shipping')}">${ui('shipping')}</a></li>
            <li><a href="${href('about.html#returns')}">${ui('returns')}</a></li>
            <li><a href="https://www.instagram.com/doreditions/">Instagram</a></li></ul></div>
        </div>
        <div class="wrap footer-bottom"><span>© 2026 Dor Editions · Cluj, România</span><span>${ui('footerNote')}</span><span class="behind">${ui('behind')} <a href="${href('studio.html')}">${ui('studio')}</a> · <a href="${href('curator.html')}">${ui('curator')}</a></span></div>`;
    }

    // Drawers live once per page
    document.body.insertAdjacentHTML('beforeend', `
      <div class="drawer-backdrop" data-close></div>
      <aside class="drawer left" id="menu-drawer" aria-label="${ui('menu')}" aria-hidden="true">
        <div class="drawer-head"><span class="logo" style="color:var(--fir)">${wordmark(40)}</span><button class="icon-btn" type="button" data-close aria-label="${ui('close')}">${icons.close}</button></div>
        <div class="drawer-body"><nav class="mobile-nav">${links}</nav>${langSwitch()}</div>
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
          <div><p class="serif" style="font-size:19px;font-weight:600">${esc(t(p.title))}</p><p class="muted small">${esc(variantLabel)}</p><p class="price">${money(price)}</p></div></div>
        <a class="btn block" href="${href('cart.html')}">${ui('viewBag')}</a>
        <button class="btn ghost block" type="button" data-continue>${ui('continue')}</button>
        <p class="muted small">${ui('protoBagNote')}</p>`;
      hydrateArt($('[data-bag-body]'));
      $('[data-continue]').addEventListener('click', () => closeDrawers());
      openDrawer('bag-drawer');
      setTimeout(() => { btn.disabled = false; btn.innerHTML = label; }, 1800);
    }, 700);
  }

  /* ---------- motion: page door, reveal ---------- */
  function pageDoor() {
    const veil = document.createElement('div');
    veil.className = 'door-veil';
    veil.innerHTML = '<svg viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/></svg>';
    document.body.appendChild(veil);
    const open = () => veil.classList.add('gone');
    (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(open, 320));
    setTimeout(open, 1200);
    addEventListener('pageshow', (e) => { if (e.persisted) { veil.classList.remove('leaving'); veil.classList.add('gone'); } });

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('.html')) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      veil.classList.remove('gone'); veil.classList.add('leaving');
      const path = veil.querySelector('path'); path.style.animation = 'none'; void path.offsetWidth; path.style.animation = '';
      setTimeout(() => { location.href = a.href; }, 300);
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
    $$('[data-en]').forEach((el) => { el.textContent = el.dataset[LANG]; });
    $$('[data-en-html]').forEach((el) => { el.innerHTML = LANG === 'ro' ? el.dataset.roHtml : el.dataset.enHtml; });
    $$('[data-en-ph]').forEach((el) => { el.placeholder = el.dataset[LANG + 'Ph']; });
    $$('a[href]:not([data-nolang])').forEach((a) => {
      const raw = a.getAttribute('href');
      if (!raw || /^(https?:|mailto:|tel:|#)/.test(raw) || raw.includes('lang=')) return;
      if (/\.html/.test(raw)) {
        const [p, h] = raw.split('#');
        a.setAttribute('href', href(p) + (h ? '#' + h : ''));
      }
    });
    const ti = document.querySelector('title');
    if (ti?.dataset.en) document.title = ti.dataset[LANG];
  }

  window.Dor = { LANG, t, ui, esc, money, href, qs, $, $$, artistById, productById, fromPrice, sizeOf, frameById, arOf, card, art, hydrateArt, reveal, addToBag, toast, icons, logo, wordmark, badgeFor };

  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    window.renderPage?.();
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
