/* Artist: profile with works (?id=…), or the list of all artists */
window.renderPage = function () {
  const { t, esc, href, qs, $, card, artistById, LANG } = window.Dor;
  const D = window.DOR;
  const main = $('[data-artist-page]');
  const a = artistById(qs('id'));
  const home = LANG === 'ro' ? 'Acasă' : 'Home';
  const artistsLabel = LANG === 'ro' ? 'Artiști' : 'Artists';

  if (!a) {
    main.innerHTML = `<div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${home}</a><span aria-hidden="true">/</span><span>${artistsLabel}</span></nav>
      <div class="shop-head"><div style="display:grid;gap:10px"><h1>${artistsLabel}</h1>
      <p class="muted">${LANG === 'ro' ? 'Oamenii din spatele lucrărilor. Fiecare cu atelierul, locul și povestea lui.' : 'The people behind the work. Each with a studio, a place and a story.'}</p></div></div>
      <div class="artist-list">${D.artists.map((x) => {
        const n = D.products.filter((p) => p.artist === x.id && p.type !== 'object').length;
        return `<a class="artist-tile reveal" href="${href('artist.html?id=' + x.id)}">
          <span class="arch-portrait small"><img src="${x.portrait}" alt=""></span>
          <span class="card-title">${x.name}</span>
          <span class="muted small">${t(x.place)} · ${n} ${LANG === 'ro' ? (n === 1 ? 'lucrare' : 'lucrări') : (n === 1 ? 'work' : 'works')}</span>
          <span class="small">${esc(t(x.short))}</span></a>`;
      }).join('')}</div><div style="height:clamp(48px,8vw,96px)"></div></div>`;
    return;
  }

  document.title = `${a.name} · Dor Editions`;
  const works = D.products.filter((p) => p.artist === a.id && p.type !== 'object');
  main.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${home}</a><span aria-hidden="true">/</span><a href="${href('artist.html')}">${artistsLabel}</a><span aria-hidden="true">/</span><span>${a.name}</span></nav></div>
    <section class="wrap artist-hero">
      <div class="arch-portrait"><img src="${a.portrait}" alt="" width="320" height="400"></div>
      <div style="display:grid;gap:18px;align-content:center">
        <span class="muted">${t(a.place)}</span>
        <h1>${a.name}</h1>
        <p class="lede">${esc(t(a.bio))}</p>
        <p class="small muted">${LANG === 'ro' ? 'Artist și text de probă, pentru prototip.' : 'Sample artist and text, for the prototype.'}</p>
      </div>
    </section>
    <section class="section wrap" style="padding-top:0">
      <div class="section-head"><h2>${LANG === 'ro' ? 'Lucrări' : 'Work'}</h2><span class="muted small">${works.length} ${LANG === 'ro' ? 'lucrări' : 'works'}</span></div>
      <div class="grid rail">${works.map(card).join('')}</div>
    </section>`;
};
