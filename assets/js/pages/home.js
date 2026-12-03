/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Scroll-driven panel (limited editions, objects). The section is taller than the screen and its inner
   frame sticks under the header while the page scrolls past; the scroll position picks the slide.
   Scrolling down brings the next slide up from below, scrolling up brings the previous one back.
   No timer and no buttons: the page scroll is the only control. */
function scrolly(root) {
  const { $, $$ } = window.Dor;
  const stick = $('.vcar-stick', root);
  const track = $('[data-slides]', root);
  const slides = $$('.slide', track);
  const n = slides.length;
  const header = $('#site-header');
  const dots = $('[data-dots]', root);
  dots.innerHTML = slides.map(() => '<span class="vdot"><i></i></span>').join('');
  const dotEls = $$('.vdot', dots);
  root.style.setProperty('--n', n);

  let cur = -1, top = 0, ticking = false;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    track.style.transform = `translateY(${-i * 100}%)`;
    slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.setAttribute('aria-hidden', k !== i); });
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const measure = () => { top = header ? header.offsetHeight : 0; root.style.setProperty('--stick-top', top + 'px'); };
  const update = () => {
    ticking = false;
    const travel = root.offsetHeight - stick.offsetHeight;
    const p = travel > 0 ? (top - root.getBoundingClientRect().top) / travel : 0;
    set(Math.min(n - 1, Math.max(0, Math.floor(p * n))));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
  // keyboard users tabbing into a slide's links see that slide
  slides.forEach((s, k) => s.addEventListener('focusin', () => set(k)));

  measure();
  track.style.transition = 'none'; update(); void track.offsetHeight; track.style.transition = '';
}
window.renderPage = function () {
  const { t, ui, money, href, $, card, art, artistById, LANG } = window.Dor;
  const P = window.DOR.products;

  document.querySelectorAll('[data-scrolly]').forEach(scrolly);

  $('[data-new]').innerHTML = P.filter((p) => p.type === 'print').slice(0, 4).map(card).join('');

  $('[data-editions]').innerHTML = P.filter((p) => p.type === 'limited').map((p) => {
    const a = artistById(p.artist);
    const avail = ui('edAvailable').replace('{l}', p.left).replace('{n}', p.edition);
    return `<a class="ed-card reveal" href="${href('product.html?id=' + p.id)}">
      <div class="frame">${art(p)}</div>
      <div class="ed-info">
        <span class="stamp">No. ${p.number} / ${p.edition}</span>
        <span class="card-title" style="font-size:24px">${t(p.title)}</span>
        <span class="muted small">${a.name} · ${p.size}</span>
        <div class="meter" style="--v:${p.left / p.edition}" aria-hidden="true"><i></i></div>
        <span class="small">${avail}</span>
        <span class="price">${money(p.price)}</span>
      </div>
    </a>`;
  }).join('');

  $('[data-objects]').innerHTML = P.filter((p) => p.type === 'object').map(card).join('');

  const form = $('[data-newsletter]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    if (!input.value.includes('@')) {
      input.focus();
      input.setAttribute('aria-invalid', 'true');
      window.Dor.toast(LANG === 'ro' ? 'Scrie o adresă de email validă.' : 'Please enter a valid email.');
      return;
    }
    const btn = form.querySelector('button');
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span>';
    setTimeout(() => {
      form.outerHTML = `<p class="form-ok">${window.Dor.icons.check}<span>${LANG === 'ro' ? 'Mulțumim! Primul email vine luna aceasta.' : 'Thank you! The first letter arrives this month.'}</span></p>`;
    }, 900);
  });
};
