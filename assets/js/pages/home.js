/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Body carousel (limited editions, objects), endless: it always moves forward (last → first continues to the right).
   A copy of the last slide sits before the first and a copy of the first after the last; when the track
   lands on a copy it jumps, without animation, to the real slide it copies. Moves on its own every
   data-interval ms (2 s), pauses while the pointer is over it; arrows in the edges on hover; phones swipe. */
function heroSlider(root) {
  const { $, $$ } = window.Dor;
  const track = $('[data-slides]', root);
  const real = $$('.slide', track);
  const n = real.length;
  const dotsEl = $('[data-dots]', root);
  const DUR = Number(root.dataset.interval) || 10000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const copy = (el) => {
    const c = el.cloneNode(true);
    c.classList.add('clone'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
    c.querySelectorAll('h1').forEach((h) => { const d = document.createElement('p'); d.className = h.className; d.innerHTML = h.innerHTML; h.replaceWith(d); });
    c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    return c;
  };
  track.prepend(copy(real[n - 1]));
  track.append(copy(real[0]));
  const all = $$('.slide', track);          // [copy of last, 1, 2, …, n, copy of first]
  const realOf = (pos) => (pos - 1 + n) % n;

  let pos = 1, timer = null, paused = false;
  const w = () => track.clientWidth;
  const jump = (p) => { track.style.scrollSnapType = 'none'; track.scrollLeft = p * w(); pos = p; requestAnimationFrame(() => { track.style.scrollSnapType = ''; }); };

  dotsEl.innerHTML = real.map((s, i) => `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-label="Slide ${i + 1}"><i></i></button>`).join('');
  const dots = $$('.dot', dotsEl);

  const setActive = (i) => {
    all.forEach((s, p) => {
      const on = realOf(p) === i;
      s.classList.toggle('active', on);
      if (!s.classList.contains('clone')) { s.setAttribute('aria-hidden', !on); s.inert = !on; }
    });
    dots.forEach((d, k) => d.setAttribute('aria-selected', k === i));
  };
  const restart = () => {
    clearInterval(timer); timer = null;
    if (reduce || paused) return;
    timer = setInterval(() => step(1, false), DUR);
  };
  const moveTo = (p, manual) => {
    pos = p;
    track.scrollTo({ left: p * w(), behavior: reduce ? 'auto' : 'smooth' });
    setActive(realOf(p));
    if (manual) restart();
  };
  const step = (dir, manual = true) => {
    if (pos + dir > n + 1) jump(1);       // clicked again while still on the copy of the first
    if (pos + dir < 0) jump(n);
    moveTo(pos + dir, manual);
  };

  // when the track settles: on a copy, hop to the real slide it shows
  let settle;
  const onSettled = () => {
    const p = Math.round(track.scrollLeft / w());
    if (p === n + 1) jump(1);
    else if (p === 0) jump(n);
    else if (p !== pos) { pos = p; restart(); }
    setActive(realOf(pos));
  };
  track.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(onSettled, 120); }, { passive: true });

  dots.forEach((d, i) => d.addEventListener('click', () => moveTo(i + 1, true)));
  $('[data-prev]', root).addEventListener('click', () => step(-1));
  $('[data-next]', root).addEventListener('click', () => step(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  root.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { paused = true; restart(); } });
  root.addEventListener('focusout', () => { paused = false; restart(); });
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { paused = true; restart(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { paused = false; restart(); } });
  document.addEventListener('visibilitychange', () => { paused = document.hidden; restart(); });
  addEventListener('resize', () => jump(pos));

  jump(1);
  setActive(0);
  restart();
}
window.renderPage = function () {
  const { t, ui, money, href, $, card, art, artistById, LANG } = window.Dor;
  const P = window.DOR.products;

  document.querySelectorAll('[data-carousel]').forEach(heroSlider);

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
