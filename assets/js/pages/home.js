/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Body carousel (limited editions, objects), vertical and endless: slides rise from below, always in the
   same direction. A copy of the first slide sits after the last; when the track reaches it, it jumps back
   to the real first slide without animation. Moves every data-interval ms (5 s), pauses while the mouse
   is over it or a control has keyboard focus. Up/down buttons, dots, the arrow keys and a sideways swipe on phones move it by hand. */
function vCarousel(root) {
  const { $, $$ } = window.Dor;
  const track = $('[data-slides]', root);
  const real = $$('.slide', track);
  const n = real.length;
  const DUR = Number(root.dataset.interval) || 5000;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clone = real[0].cloneNode(true);
  clone.classList.add('clone'); clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
  track.append(clone);

  const dotsEl = $('[data-dots]', root);
  dotsEl.innerHTML = real.map((s, i) => `<button class="vdot" type="button" role="tab" aria-selected="${i === 0}" aria-label="Slide ${i + 1}"><i></i></button>`).join('');
  const dots = $$('.vdot', dotsEl);

  let pos = 0, timer = null, paused = false, busy = false;
  const all = $$('.slide', track);
  const place = (p, animate) => {
    track.style.transition = animate && !reduce ? '' : 'none';
    track.style.transform = `translateY(${-p * 100}%)`;
    if (!animate || reduce) { void track.offsetHeight; track.style.transition = ''; }
  };
  const setActive = (i) => {
    // while the copy of the first slide is showing, the real first slide is already "on",
    // so the jump back to it changes nothing visible
    all.forEach((s, p) => {
      s.classList.toggle('active', p === pos || (pos === n && p === 0));
      if (!s.classList.contains('clone')) { s.setAttribute('aria-hidden', p !== i); s.inert = p !== i; }
    });
    dots.forEach((d, k) => d.setAttribute('aria-selected', k === i));
  };
  const go = (p, manual) => {
    if (busy) return;
    if (p < 0) { place(n, false); p = n - 1; }       // going up from the first: start from the copy
    pos = p;
    place(pos, true);
    setActive(pos % n);
    if (pos === n) {                                  // landed on the copy of the first slide
      busy = true;
      setTimeout(() => { pos = 0; place(0, false); setActive(0); busy = false; }, reduce ? 0 : 950);
    }
    if (manual) restart();
  };
  const restart = () => {
    clearInterval(timer); timer = null;
    if (reduce || paused) return;
    timer = setInterval(() => go(pos + 1), DUR);
  };

  dots.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
  $('[data-prev]', root).addEventListener('click', () => go(pos - 1, true));
  $('[data-next]', root).addEventListener('click', () => go(pos + 1, true));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); go(pos + 1, true); }
    if (e.key === 'ArrowUp') { e.preventDefault(); go(pos - 1, true); }
  });
  // phones: swipe left for the next slide, right for the previous; vertical swipes still scroll the page
  let sx = 0, sy = 0;
  root.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(pos + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { paused = true; restart(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { paused = false; restart(); } });
  root.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { paused = true; restart(); } });
  root.addEventListener('focusout', () => { paused = false; restart(); });
  document.addEventListener('visibilitychange', () => { paused = document.hidden; restart(); });

  place(0, false);
  setActive(0);
  restart();
}
window.renderPage = function () {
  const { t, ui, money, href, $, card, art, artistById, LANG } = window.Dor;
  const P = window.DOR.products;

  document.querySelectorAll('[data-carousel]').forEach(vCarousel);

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
