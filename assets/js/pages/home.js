/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Hero slider, Netflix-style: moves on its own every 10 s; arrows sit in the edges and show on hover;
   phones swipe the native scroll-snap track. Any manual move restarts the 10 s count. */
function heroSlider() {
  const { $, $$ } = window.Dor;
  const root = $('.hero-slider');
  const track = $('[data-slides]', root);
  const slides = $$('.slide', track);
  const dotsEl = $('[data-dots]', root);
  const DUR = 10000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0, timer = null, paused = false;

  dotsEl.innerHTML = slides.map((s, i) => `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-label="Slide ${i + 1}"><i></i></button>`).join('');
  const dots = $$('.dot', dotsEl);
  root.style.setProperty('--dur', DUR / 1000 + 's');

  const setActive = (i) => {
    index = i;
    slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.setAttribute('aria-hidden', k !== i); s.inert = k !== i; });
    dots.forEach((d, k) => d.setAttribute('aria-selected', k === i));
    const bar = dots[i].querySelector('i'); bar.style.display = 'none'; void bar.offsetWidth; bar.style.display = '';
  };
  const restart = () => {
    clearInterval(timer); timer = null;
    if (reduce || paused) { root.classList.remove('playing'); return; }
    root.classList.add('playing');
    timer = setInterval(() => go(index + 1, true, false), DUR);
  };
  function go(i, smooth = true, manual = true) {
    const n = (i + slides.length) % slides.length;
    track.scrollTo({ left: n * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    setActive(n);
    if (manual) restart();
  }

  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  $('[data-prev]', root).addEventListener('click', () => go(index - 1));
  $('[data-next]', root).addEventListener('click', () => go(index + 1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  });
  // swipe / trackpad: follow the native scroll, then restart the count
  let t;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { setActive(i); restart(); }
    }, 90);
  }, { passive: true });
  // keyboard users and hidden tabs pause it; the mouse does not
  root.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { paused = true; restart(); } });
  root.addEventListener('focusout', () => { paused = false; restart(); });
  document.addEventListener('visibilitychange', () => { paused = document.hidden; restart(); });
  addEventListener('resize', () => go(index, false, false));

  setActive(0);
  restart();
}
window.renderPage = function () {
  const { t, ui, money, href, $, card, art, artistById, LANG } = window.Dor;
  const P = window.DOR.products;

  heroSlider();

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
