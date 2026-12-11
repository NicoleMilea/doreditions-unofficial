/* Favourites: everything saved with a heart. Without an account they live in the link (prototype);
   with one, they are kept on every device. */
window.renderPage = function () {
  const { $, $$, S, user, card, href, hydrateArt, reveal, LANG } = window.Dor;
  const D = window.DOR;
  const L = (en, ro) => (LANG === 'ro' ? ro : en);
  const root = $('[data-root]');

  root.innerHTML = `
    <section class="wrap fav-page">
      <div class="fav-head">
        <div>
          <h1 class="page-title">${L('Favourites', 'Favorite')}</h1>
          <p class="muted" data-fav-sub></p>
        </div>
        ${user() ? '' : `<div class="fav-keep"><p>${L('Keep them on every device, and hear first when a saved edition is running low.', 'Păstrează-le pe orice dispozitiv și află primul când o ediție salvată se termină.')}</p>
          <div class="cta-stack"><a class="btn" href="${href('register.html?next=favorites.html')}">${L('Create an account', 'Creează cont')}</a><a class="link-arrow" href="${href('login.html?next=favorites.html')}">${L('Sign in', 'Intră în cont')}</a></div></div>`}
      </div>
      <div class="grid" data-fav-grid></div>
      <div class="empty-bag" data-fav-empty hidden>
        <svg viewBox="0 0 24 24" width="56" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></svg>
        <p class="serif" style="font-size:28px">${L('Nothing saved yet.', 'Nimic salvat încă.')}</p>
        <p class="muted">${L('Tap the heart on any work to keep it here.', 'Apasă inima de pe orice lucrare ca s-o păstrezi aici.')}</p>
        <a class="btn" href="${href('shop.html')}">${L('Browse the work', 'Vezi lucrările')}</a>
      </div>
    </section>`;

  const grid = $('[data-fav-grid]');
  const sub = () => {
    const n = S.fav.length;
    $('[data-fav-sub]').textContent = n === 1 ? L('1 saved work', '1 lucrare salvată') : L(`${n} saved works`, `${n} lucrări salvate`);
    $('[data-fav-empty]').hidden = n > 0;
    grid.hidden = n === 0;
  };
  grid.innerHTML = S.fav.map((id) => card(D.products.find((p) => p.id === id))).join('');
  hydrateArt(grid);
  sub();

  // un-hearting here takes the card away
  document.addEventListener('favchange', (e) => {
    if (e.detail.on) return;
    const c = grid.querySelector(`[data-fav="${e.detail.id}"]`)?.closest('.card');
    if (!c) { sub(); return; }
    c.classList.add('leaving');
    setTimeout(() => { c.remove(); sub(); }, 320);
  });
};
