/* Bag: sample lines, quantity, remove, shipping estimate by country */
window.renderPage = function () {
  const { t, esc, money, fmt, local, href, $, $$, art, productById, hydrateArt, icons, LANG } = window.Dor;
  const D = window.DOR;
  const lines = D.cart.map((l) => ({ ...l }));
  const ro = LANG === 'ro';
  const state = { country: LANG === 'ro' ? 'RO' : 'DE', speed: 'std' };
  const root = $('[data-cart]');

  const countryOpts = () => D.shipping.map((c) => `<option value="${c.code}" ${c.code === state.country ? 'selected' : ''}>${t(c.name)}</option>`).join('');

  function lineHtml(l, i) {
    const p = productById(l.id);
    const maxQty = p.type === 'object' ? p.left : 10;
    return `<li class="line" data-i="${i}">
      <a class="line-thumb frame" href="${href('product.html?id=' + p.id)}">${art(p)}</a>
      <div class="line-info">
        <a class="card-title" href="${href('product.html?id=' + p.id)}" style="text-decoration:none">${esc(t(p.title))}</a>
        <span class="muted small">${l.size ? window.Dor.sizeOf(l.size).label : esc(t(p.maker))}</span>
        <div class="line-actions">
          <div class="stepper" role="group" aria-label="${ro ? 'Cantitate' : 'Quantity'}">
            <button type="button" data-dec aria-label="${ro ? 'Mai puțin' : 'Less'}" ${l.qty <= 1 ? 'disabled' : ''}>${icons.minus}</button>
            <output aria-live="polite">${l.qty}</output>
            <button type="button" data-inc aria-label="${ro ? 'Mai mult' : 'More'}" ${l.qty >= maxQty ? 'disabled' : ''}>${icons.plus}</button>
          </div>
          <button type="button" class="text-btn" data-remove>${ro ? 'Elimină' : 'Remove'}</button>
        </div>
      </div>
      <span class="price line-price">${fmt(local(l.price) * l.qty)}</span>
    </li>`;
  }

  function totals() {
    const sub = lines.reduce((s, l) => s + local(l.price) * l.qty, 0);
    const c = D.shipping.find((x) => x.code === state.country);
    const ship = local(c[state.speed]);
    return { sub, ship, total: sub + ship, c };
  }

  function draw() {
    if (!lines.length) {
      root.innerHTML = `<div class="empty-bag">
        <svg viewBox="0 0 104 124" width="64" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122" fill="none" stroke="currentColor" stroke-width="3"/></svg>
        <p class="serif" style="font-size:28px">${ro ? 'Coșul e gol.' : 'Your bag is empty.'}</p>
        <p class="muted">${ro ? 'Peretele tău merită mai mult.' : 'Your wall deserves better.'}</p>
        <a class="btn" href="${href('shop.html')}">${ro ? 'Vezi lucrările' : 'Browse the work'}</a></div>`;
      $$('[data-cart-count]').forEach((c) => (c.textContent = 0));
      return;
    }
    const { sub, ship, total, c } = totals();
    root.innerHTML = `
      <ul class="lines">${lines.map(lineHtml).join('')}</ul>
      <aside class="summary">
        <h2 class="h-small">${ro ? 'Sumar' : 'Summary'}</h2>
        <label class="field"><span class="label">${ro ? 'Livrare în' : 'Ship to'}</span><select data-country>${countryOpts()}</select></label>
        <fieldset class="speeds"><legend class="label">${ro ? 'Viteză' : 'Speed'}</legend>
          <label class="speed"><input type="radio" name="speed" value="std" ${state.speed === 'std' ? 'checked' : ''}><span><b>${ro ? 'Standard' : 'Standard'}</b><span class="small muted">${ro ? '5–8 zile lucrătoare' : '5–8 working days'}</span></span><span class="price">${money(c.std)}</span></label>
          <label class="speed"><input type="radio" name="speed" value="exp" ${state.speed === 'exp' ? 'checked' : ''}><span><b>DHL Express</b><span class="small muted">${ro ? '2–3 zile lucrătoare' : '2–3 working days'}</span></span><span class="price">${money(c.exp)}</span></label>
        </fieldset>
        ${c.duties ? `<p class="note">${ro ? 'Pentru această țară se pot aplica taxe vamale locale, plătite la livrare.' : 'Local import duties may apply in this country, paid on delivery.'}</p>` : ''}
        <dl class="sum">
          <div><dt>${ro ? 'Subtotal' : 'Subtotal'}</dt><dd>${fmt(sub)}</dd></div>
          <div><dt>${ro ? 'Livrare (estimativ)' : 'Shipping (estimate)'}</dt><dd>${fmt(ship)}</dd></div>
          <div class="total"><dt>Total</dt><dd>${fmt(total)}</dd></div>
        </dl>
        <a class="btn block" href="${href(`checkout.html?country=${state.country}&speed=${state.speed}`)}">${ro ? 'Continuă spre plată' : 'Go to checkout'}</a>
        <p class="small muted">${ro ? 'Fiecare comandă pleacă din Cluj, cu o carte poștală cu povestea lucrării.' : 'Every order leaves Cluj with a postcard telling the story of the work.'}</p>
      </aside>`;
    hydrateArt(root);
    $$('[data-cart-count]').forEach((el) => (el.textContent = lines.reduce((s, l) => s + l.qty, 0)));

    $('[data-country]').addEventListener('change', (e) => { state.country = e.target.value; draw(); });
    $$('input[name=speed]').forEach((r) => r.addEventListener('change', () => { state.speed = r.value; draw(); }));
    $$('.line').forEach((li) => {
      const i = Number(li.dataset.i);
      li.querySelector('[data-inc]').addEventListener('click', () => { lines[i].qty++; draw(); });
      li.querySelector('[data-dec]').addEventListener('click', () => { lines[i].qty--; draw(); });
      li.querySelector('[data-remove]').addEventListener('click', () => {
        li.style.height = li.offsetHeight + 'px';
        requestAnimationFrame(() => li.classList.add('removing'));
        setTimeout(() => { lines.splice(i, 1); draw(); }, 380);
      });
    });
  }
  draw();
};
