/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Hero slider: native scroll-snap track, dots with progress, arrows, keys, autoplay that stops once the visitor takes over */
function heroSlider() {
  const { $, $$, LANG } = window.Dor;
  const root = $('.hero-slider');
  const track = $('[data-slides]', root);
  const slides = $$('.slide', track);
  const dotsEl = $('[data-dots]', root);
  const DUR = 6000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0, timer = null, userTookOver = false;

  dotsEl.innerHTML = slides.map((s, i) => `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-label="${(LANG === 'ro' ? 'Slide ' : 'Slide ') + (i + 1)}"><i></i></button>`).join('');
  const dots = $$('.dot', dotsEl);
  root.style.setProperty('--dur', DUR / 1000 + 's');

  const setActive = (i) => {
    index = i;
    slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.setAttribute('aria-hidden', k !== i); s.inert = k !== i; });
    dots.forEach((d, k) => d.setAttribute('aria-selected', k === i));
    // restart the progress bar of the active dot
    const bar = dots[i].querySelector('i'); bar.style.display = 'none'; void bar.offsetWidth; bar.style.display = '';
  };
  const go = (i, smooth = true) => {
    const n = (i + slides.length) % slides.length;
    track.scrollTo({ left: n * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    setActive(n);
  };
  const stop = () => { clearInterval(timer); timer = null; root.classList.remove('playing'); };
  const play = () => {
    if (reduce || userTookOver) return;
    stop(); root.classList.add('playing');
    timer = setInterval(() => go(index + 1), DUR);
  };
  const takeOver = () => { userTookOver = true; stop(); };

  dots.forEach((d, i) => d.addEventListener('click', () => { takeOver(); go(i); }));
  $('[data-prev]', root).addEventListener('click', () => { takeOver(); go(index - 1); });
  $('[data-next]', root).addEventListener('click', () => { takeOver(); go(index + 1); });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); takeOver(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); takeOver(); go(index - 1); }
  });
  // swipe / trackpad: follow the native scroll
  let t;
  track.addEventListener('scroll', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { setActive(i); }
    }, 90);
  }, { passive: true });
  track.addEventListener('pointerdown', takeOver);
  track.addEventListener('touchstart', takeOver, { passive: true });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  addEventListener('resize', () => go(index, false));

  setActive(0);
  play();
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
