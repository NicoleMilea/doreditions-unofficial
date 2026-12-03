/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Scroll-driven panel (limited editions, objects), built as a cube: each slide is a face, and the cube
   turns on its horizontal axis. It pins on the current face; the next notch of scroll turns the cube
   down to the next face, scrolling back up turns it back. No timer, no buttons. */
function scrolly(root) {
  const { $, $$ } = window.Dor;
  const stick = $('.vcar-stick', root);
  const slides = $$('.slide', root);
  const n = slides.length;
  const header = $('#site-header');
  const dots = $('[data-dots]', root);
  dots.innerHTML = slides.map(() => '<span class="vdot"><i></i></span>').join('');
  const dotEls = $$('.vdot', dots);
  root.style.setProperty('--n', n);

  let cur = -1, ticking = false;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    root.style.setProperty('--i', i);
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('before', k < i);   // already seen: waits above
      s.classList.toggle('after', k > i);    // still to come: waits below
      s.setAttribute('aria-hidden', k !== i);
      s.inert = k !== i;
    });
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const measure = () => root.style.setProperty('--stick-top', (header ? header.offsetHeight : 0) + 'px');
  const update = () => {
    ticking = false;
    const pinTop = parseFloat(getComputedStyle(stick).top) || 0;
    const travel = root.offsetHeight - stick.offsetHeight;
    const pad = parseFloat(getComputedStyle(root).paddingTop) || 0;
    const past = pinTop - (root.getBoundingClientRect().top + pad);   // px scrolled since the panel pinned
    const step = travel / Math.max(1, n - 1);
    // the panel pins on the current slide; the next wheel notch (~110 px) turns it; the rest of the step lets it be seen
    const T = Math.min(110, step * 0.35);
    set(past <= T ? 0 : Math.min(n - 1, 1 + Math.floor((past - T) / step)));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });

  measure();
  root.classList.add('no-anim'); update(); void root.offsetHeight; root.classList.remove('no-anim');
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
