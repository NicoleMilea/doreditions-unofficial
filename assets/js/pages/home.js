/* Home: hero slider, new arrivals, limited editions, objects, newsletter */

/* Page panel (limited editions, objects): stacked sheets that turn like a wall calendar.
   While most of the panel is on screen, a scroll toward a sheet that exists is caught instead of moving
   the page: the page glides so the whole panel sits in view under the header, the sheet turns, and
   further scrolling is held until the turn is over (a trackpad's coasting included). On the last sheet a
   scroll down, or on the first a scroll up, lets the page move on as usual. Works with the wheel or
   trackpad, touch, and the keyboard. No timer, no buttons. */
function pageFlip(root) {
  const { $, $$ } = window.Dor;
  const panel = $('.vcar-stick', root);
  const slides = $$('.slide', root);
  const n = slides.length;
  const header = $('#site-header');
  const dots = $('[data-dots]', root);
  dots.innerHTML = slides.map(() => '<span class="vdot"><i></i></span>').join('');
  const dotEls = $$('.vdot', dots);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TURN = reduce ? 250 : 1100;

  let cur = 0, lockedUntil = 0, lockCap = 0, lastWheel = 0;
  const set = (i) => {
    cur = i;
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('before', k < i);
      s.setAttribute('aria-hidden', k !== i);
      s.inert = k !== i;
    });
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
  };

  const headerBottom = () => (header ? header.getBoundingClientRect().bottom : 0);
  // share of the panel that is visible below the header
  const inView = () => {
    const r = panel.getBoundingClientRect();
    const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, headerBottom());
    return Math.max(0, seen) / r.height;
  };
  // glide so the panel sits whole (centred if there is room) between the header and the screen's bottom
  const settle = () => {
    const r = panel.getBoundingClientRect();
    const hb = headerBottom();
    const room = innerHeight - hb;
    const targetTop = hb + Math.max(0, (room - r.height) / 2);
    scrollTo({ top: scrollY + r.top - targetTop, behavior: reduce ? 'auto' : 'smooth' });
  };
  const locked = () => performance.now() < lockedUntil;
  // returns true when the gesture was used to turn a sheet (so the page must not move)
  const tryTurn = (dir) => {
    const next = cur + dir;
    if (next < 0 || next >= n) return false;
    if (inView() < 0.55) return false;
    settle();
    set(next);
    lockedUntil = performance.now() + TURN;
    lockCap = performance.now() + TURN + 700;   // coasting is held at most this long
    return true;
  };

  // wheel and trackpad: one turn per gesture; coasting after a turn is swallowed until it calms down
  addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const now = performance.now();
    const coasting = now - lastWheel < 180;
    lastWheel = now;
    if (locked()) { e.preventDefault(); if (coasting) lockedUntil = Math.min(lockCap, Math.max(lockedUntil, now + 180)); return; }
    if (Math.abs(e.deltaY) < 2) return;
    if (tryTurn(e.deltaY > 0 ? 1 : -1)) e.preventDefault();
  }, { passive: false });

  // touch: the first move of a swipe decides; if it turns a sheet, the rest of that swipe is held
  let ty = 0, decided = false, holding = false;
  addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; decided = false; holding = locked(); }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (holding || locked()) { e.preventDefault(); return; }
    if (decided) return;
    const dy = ty - e.touches[0].clientY;
    if (Math.abs(dy) < 8) return;
    decided = true;
    if (tryTurn(dy > 0 ? 1 : -1)) { holding = true; e.preventDefault(); }
  }, { passive: false });

  // keyboard scrolling keys behave the same way
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    const down = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.shiftKey;
    const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    if (locked()) { e.preventDefault(); return; }
    if (tryTurn(down ? 1 : -1)) e.preventDefault();
  });

  // keyboard users tabbing into a sheet's links see that sheet
  slides.forEach((s, k) => s.addEventListener('focusin', () => { if (k !== cur) set(k); }));

  root.classList.add('no-anim'); set(0); void root.offsetHeight; root.classList.remove('no-anim');
}
window.renderPage = function () {
  const { t, ui, money, href, $, card, art, artistById, LANG } = window.Dor;
  const P = window.DOR.products;

  document.querySelectorAll('[data-scrolly]').forEach(pageFlip);

  $('[data-new]').innerHTML = P.filter((p) => p.type === 'print').slice(0, 8).map(card).join('');

  $('[data-editions]').innerHTML = P.filter((p) => p.type === 'limited').map((p) => {
    const a = artistById(p.artist);
    const avail = ui('edAvailable').replace('{l}', p.left).replace('{n}', p.edition);
    return `<a class="ed-card reveal" href="${href('product.html?id=' + p.id)}">
      <div class="frame">${art(p)}</div>
      <div class="ed-info">
        <span class="stamp">No. ${p.number} / ${p.edition}</span>
        <span class="card-title" style="font-size:24px">${t(p.title)}</span>
        <span class="muted small">${a.name} · ${p.sizeKey ? window.Dor.sizeOf(p.sizeKey).label : ""}</span>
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
