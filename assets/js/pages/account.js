/* My account: orders, favourites, details, preferences. Artists and the curator also get their own desk. */
window.renderPage = function () {
  const { $, S, user, href, money, fmt, local, esc, t, productById, sizeOf, LANG, icons } = window.Dor;
  const L = (en, ro) => (LANG === 'ro' ? ro : en);
  const root = $('[data-root]');
  const u = user();

  if (!u) {
    root.innerHTML = `<section class="wrap gate">
      <svg viewBox="0 0 104 124" width="64" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122" fill="none" stroke="currentColor" stroke-width="3"/></svg>
      <h1>${L('Sign in to see your account', 'Intră în cont ca să-l vezi')}</h1>
      <div class="cta-stack"><a class="btn" href="${href('login.html?next=account.html')}">${L('Sign in', 'Intră în cont')}</a><a class="link-arrow" href="${href('register.html')}">${L('Create an account', 'Creează cont')}</a></div>
    </section>`;
    return;
  }

  const orders = [
    { no: 'DOR-10427', date: L('12 Nov 2026', '12 nov. 2026'), id: 'kitchen', size: '50x70', framed: window.DOR.features.frames ? L('DOR frame, Natural Oak', 'Ramă DOR, Natural Oak') : L('Print only', 'Doar print'), total: window.DOR.features.frames ? [79, 79] : [79], status: 'delivered' },
    { no: 'DOR-10512', date: L('28 Nov 2026', '28 nov. 2026'), id: 'winter-window', size: null, framed: L('Print only', 'Doar print'), total: [149], status: 'shipped' }
  ];
  const statusTxt = { delivered: L('Delivered', 'Livrată'), shipped: L('On its way · DHL', 'Pe drum · DHL') };
  const desk = u.role === 'artist'
    ? ['studio.html', 'DOR Artist Studio', L('Your sales, earnings and payments.', 'Vânzările, câștigurile și plățile tale.')]
    : u.role === 'curator' ? ['curator.html', L('Curator desk', 'Birou curator'), L('Add new work and choose the sizes each print is sold in.', 'Adaugă lucrări noi și alege dimensiunile fiecărui print.')] : null;
  const favs = S.fav.map(productById);

  root.innerHTML = `
    <section class="wrap account">
      <div class="acc-head">
        <span class="avatar big">${esc(u.first[0])}</span>
        <div><h1>${L(`Hello, ${esc(u.first)}`, `Bună, ${esc(u.first)}`)}</h1><p class="muted">${esc(u.email)} · <span class="role-tag">${window.Dor.ui('role_' + u.role)}</span></p></div>
      </div>

      ${desk ? `<a class="desk-card" href="${href(desk[0])}"><span><b class="serif">${desk[1]}</b><span class="muted">${desk[2]}</span></span><span class="link-arrow">${L('Open', 'Deschide')}</span></a>` : ''}

      <div class="acc-grid">
        <article class="panel acc-orders">
          <h2 class="h-small">${L('Orders', 'Comenzi')}</h2>
          ${orders.map((o) => {
            const p = productById(o.id);
            return `<div class="order">
              <span class="wthumb" style="--ar:${window.Dor.arOf(p)}"><img src="${p.img}" alt=""></span>
              <span class="order-info"><b>${esc(t(p.title))}</b><span class="muted small">${o.size ? sizeOf(o.size).label + ' · ' : ''}${o.framed}</span><span class="muted small">${o.no} · ${o.date}</span></span>
              <span class="order-side"><span class="status ${o.status === 'delivered' ? 'ok' : 'wait'}">${o.status === 'delivered' ? icons.check : ''}${statusTxt[o.status]}</span><span class="price">${fmt(o.total.reduce((s, x) => s + local(x), 0))}</span></span>
            </div>`;
          }).join('')}
        </article>

        <article class="panel acc-favs">
          <div class="panel-head"><h2 class="h-small">${L('Favourites', 'Favorite')}</h2><a class="link-arrow" href="${href('favorites.html')}">${L('See all', 'Vezi toate')}</a></div>
          ${favs.length ? `<div class="fav-thumbs">${favs.slice(0, 6).map((p) => `<a href="${href('product.html?id=' + p.id)}" class="wthumb" style="--ar:${window.Dor.arOf(p)}" title="${esc(t(p.title))}"><img src="${p.img}" alt="${esc(t(p.title))}"></a>`).join('')}</div>`
            : `<p class="muted">${L('Nothing saved yet. Tap a heart on any work.', 'Nimic salvat încă. Apasă inima de pe orice lucrare.')}</p>`}
        </article>

        <article class="panel">
          <h2 class="h-small">${L('Details', 'Date')}</h2>
          <dl class="kv">
            <div><dt>${L('Name', 'Nume')}</dt><dd>${esc(u.name)}</dd></div>
            <div><dt>Email</dt><dd>${esc(u.email)}</dd></div>
            <div><dt>${L('Delivery address', 'Adresa de livrare')}</dt><dd>Lindenstraße 14, 10969 Berlin, ${L('Germany', 'Germania')}</dd></div>
          </dl>
        </article>

        <article class="panel">
          <h2 class="h-small">${L('Preferences', 'Preferințe')}</h2>
          <label class="switch"><input type="checkbox" checked><span class="track" aria-hidden="true"></span><span>${L('New work and editions, once a month', 'Lucrări și ediții noi, o dată pe lună')}</span></label>
          <label class="switch"><input type="checkbox" checked><span class="track" aria-hidden="true"></span><span>${L('Tell me when a saved edition is running low', 'Anunță-mă când o ediție salvată se termină')}</span></label>
          <a class="btn ghost" href="${href('index.html', { as: null })}" data-signout>${L('Sign out', 'Ieși din cont')}</a>
        </article>
      </div>
      <p class="small muted">${L('Prototype: sample orders; nothing is saved.', 'Prototip: comenzi de probă; nu se salvează nimic.')}</p>
    </section>`;
};
