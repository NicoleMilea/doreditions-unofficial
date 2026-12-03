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
  const st = D.artistStories[a.id];
  const works = D.products.filter((p) => p.artist === a.id && p.type !== 'object');
  const others = D.artists.filter((x) => x.id !== a.id);
  const first = a.name.split(' ')[0];
  const ro = LANG === 'ro';
  const photo = (src, cap, cls = '') => `<figure class="photo ${cls}"><div class="photo-img"><img src="${src}" alt="${esc(t(cap))}" loading="lazy"></div><figcaption>${esc(t(cap))}</figcaption></figure>`;

  main.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${home}</a><span aria-hidden="true">/</span><a href="${href('artist.html')}">${artistsLabel}</a><span aria-hidden="true">/</span><span>${a.name}</span></nav></div>

    <section class="wrap a-hero">
      ${photo('assets/art/photo-home.svg', st.captions.home, 'wide')}
      <div class="a-intro">
        <div class="a-name"><span class="muted">${t(a.place)}</span><h1>${a.name}</h1></div>
        <div class="a-bio">
          <p class="lede">${esc(t(a.bio))}</p>
          <a class="link-arrow" href="#work">${ro ? `Vezi lucrările (${works.length})` : `See the work (${works.length})`}</a>
        </div>
      </div>
      <p class="photo-note">${ro ? 'Fotografiile sunt ilustrații de probă. Aici vor fi fotografii reale cu artiștii acasă și în atelier.' : 'Photos are sample illustrations. Real photos of the artists at home and in their studios go here.'}</p>
    </section>

    <section class="wrap a-quote reveal">
      <blockquote><p>${esc(t(st.quote))}</p><footer>${a.name}</footer></blockquote>
    </section>

    <section class="wrap a-essay" aria-label="${ro ? `Acasă la ${first}` : `At home with ${first}`}">
      <h2 class="essay-h">${ro ? `Acasă la ${first}` : `At home with ${first}`}</h2>
      <div class="essay-grid">
        ${photo('assets/art/photo-hands.svg', st.captions.hands, 'tall reveal')}
        ${photo(a.portrait, st.captions.studio, 'portrait reveal')}
        <div class="qa reveal">
          ${st.qa.map((x) => `<div><h3>${esc(t(x.q))}</h3><p>${esc(t(x.a))}</p></div>`).join('')}
        </div>
        ${photo('assets/art/photo-wall.svg', st.captions.wall, 'portrait reveal')}
      </div>
    </section>

    <section class="section wrap" id="work">
      <div class="section-head"><h2>${ro ? `Lucrări de ${a.name}` : `${first}'s work`}</h2><span class="muted small">${works.length} ${ro ? 'lucrări' : 'works'}</span></div>
      <div class="grid rail" data-all="shop.html?artist=${a.id}" data-all-label="${LANG === 'ro' ? `Toate lucrările lui ${a.name.split(' ')[0]}` : `All work by ${a.name.split(' ')[0]}`}">${works.map(card).join('')}</div>
    </section>

    <section class="section wrap" style="padding-top:0">
      <div class="section-head"><h2>${ro ? 'Alți artiști' : 'More artists'}</h2><a class="link-arrow" href="${href('artist.html')}">${ro ? 'Toți artiștii' : 'All artists'}</a></div>
      <div class="grid three rail" data-all="artist.html" data-all-key="allArtists">${others.map((x) => `<a class="artist-tile reveal" href="${href('artist.html?id=' + x.id)}">
        <span class="arch-portrait small"><img src="${x.portrait}" alt=""></span>
        <span class="card-title">${x.name}</span><span class="muted small">${t(x.place)}</span></a>`).join('')}</div>
    </section>`;
};
