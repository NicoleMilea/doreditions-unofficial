/* Checkout: contact, address, delivery, payment placeholder, confirmation. Nothing is sent anywhere. */
window.renderPage = function () {
  const { t, esc, money, fmt, local, href, qs, $, $$, productById, icons, LANG } = window.Dor;
  const D = window.DOR;
  const ro = LANG === 'ro';
  const lines = D.cart;
  const state = {
    country: D.shipping.some((c) => c.code === qs('country')) ? qs('country') : (LANG === 'ro' ? 'RO' : 'DE'),
    speed: qs('speed') === 'exp' ? 'exp' : 'std',
    gift: qs('gift') === '1'
  };
  const root = $('[data-checkout]');

  const L = (en, roTxt) => (ro ? roTxt : en);
  const field = (id, label, type = 'text', ac = '', full = false) =>
    `<div class="field ${full ? 'full' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>`;

  function sums() {
    const sub = lines.reduce((s, l) => s + local(l.price) * l.qty, 0);
    const c = D.shipping.find((x) => x.code === state.country);
    return { sub, ship: local(c[state.speed]), c };
  }

  function summaryHtml() {
    const { sub, ship, c } = sums();
    return `<h2 class="h-small">${L('Your order', 'Comanda ta')}</h2>
      <ul class="mini-lines">${lines.map((l) => {
        const p = productById(l.id);
        return `<li><span class="mini-thumb"><img src="${p.img}" alt=""></span><span><b class="serif">${esc(t(p.title))}</b><br><span class="small muted">${l.size ? window.Dor.sizeOf(l.size).label : esc(t(p.maker))} · × ${l.qty}</span></span><span class="price">${fmt(local(l.price) * l.qty)}</span></li>`;
      }).join('')}</ul>
      <dl class="sum">
        <div><dt>Subtotal</dt><dd>${fmt(sub)}</dd></div>
        <div><dt>${L('Shipping', 'Livrare')} · ${t(c.name)}</dt><dd>${fmt(ship)}</dd></div>
        <div class="total"><dt>Total</dt><dd>${fmt(sub + ship)}</dd></div>
      </dl>
      ${c.duties ? `<p class="note">${L('Local import duties may apply, paid on delivery.', 'Se pot aplica taxe vamale locale, plătite la livrare.')}</p>` : ''}`;
  }

  root.innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="${href('cart.html')}">${L('Bag', 'Coș')}</a><span aria-hidden="true">/</span><span>${L('Checkout', 'Finalizare comandă')}</span></nav>
    <h1 class="page-title">${L('Checkout', 'Finalizare comandă')}</h1>
    <div class="checkout-layout">
      <form class="checkout-form" novalidate data-form>
        <section class="step"><h2 class="h-small"><span class="step-n">1</span>${L('Contact', 'Contact')}</h2>
          <div class="form-grid">${field('email', 'Email', 'email', 'email', true)}</div>
        </section>
        <section class="gift-box">
          <label class="switch"><input type="checkbox" id="gift" ${state.gift ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span><b>${L('Send someone a dor', 'Trimite cuiva un dor')}</b></span></label>
          <p class="small muted">${L('For someone you miss, wherever they are. We send it straight to them, with a card carrying your message. No price and no invoice in the parcel: the invoice comes to your email.', 'Pentru cineva care îți lipsește, oriunde ar fi. Îl trimitem direct la el, cu o carte poștală cu mesajul tău. Fără preț și fără factură în colet: factura vine pe emailul tău.')}</p>
          <div class="form-grid" data-gift-fields ${state.gift ? '' : 'hidden'}>
            <div class="field full story-field"><label for="gmsg">${L('Your message, on the card', 'Mesajul tău, pe carte poștală')} <span class="muted">${L('(optional)', '(opțional)')}</span></label><textarea id="gmsg" rows="4" maxlength="300" placeholder="${L('For example: So you have a bit of home on your wall. I miss you.', 'De exemplu: Ca să ai pe perete o bucată de acasă. Mi-e dor de tine.')}"></textarea><span class="muted small" data-gcount>0 / 300</span></div>
            <div class="field full"><label for="gfrom">${L('Signed by', 'Semnat de')}</label><input id="gfrom" type="text" autocomplete="name" ${state.gift ? 'required' : ''}><span class="err" hidden>${L('Who is it from?', 'De la cine e?')}</span></div>
          </div>
        </section>
        <section class="step"><h2 class="h-small"><span class="step-n">2</span><span data-addr-title>${L('Delivery address', 'Adresa de livrare')}</span></h2>
          <div class="form-grid">
            ${field('fname', L('First name', 'Prenume'), 'text', 'given-name')}
            ${field('lname', L('Last name', 'Nume'), 'text', 'family-name')}
            ${field('street', L('Street and number', 'Strada și numărul'), 'text', 'street-address', true)}
            ${field('city', L('City', 'Oraș'), 'text', 'address-level2')}
            ${field('zip', L('Postcode', 'Cod poștal'), 'text', 'postal-code')}
            <div class="field full"><label for="country">${L('Country', 'Țara')}</label><select id="country" autocomplete="country">${D.shipping.map((c) => `<option value="${c.code}" ${c.code === state.country ? 'selected' : ''}>${t(c.name)}</option>`).join('')}</select></div>
          </div>
        </section>
        <section class="step"><h2 class="h-small"><span class="step-n">3</span>${L('Delivery', 'Livrare')}</h2>
          <div class="speeds" data-speeds></div>
        </section>
        <section class="step"><h2 class="h-small"><span class="step-n">4</span>${L('Payment', 'Plată')}</h2>
          <div class="pay-placeholder">${L('The secure card form from [payment provider] goes here. The prototype collects no payment details.', 'Aici vine formularul securizat de card al [furnizorului de plăți]. Prototipul nu colectează date de plată.')}</div>
        </section>
        <button class="btn block big" type="submit" data-pay>${L('Place order', 'Plasează comanda')} · <span data-total></span></button>
        <p class="small muted">${L('By placing the order you accept the [terms] and the [privacy policy].', 'Plasând comanda accepți [termenii] și [politica de confidențialitate].')}</p>
      </form>
      <aside class="summary sticky" data-summary></aside>
    </div>`;

  function refresh() {
    const { sub, ship, c } = sums();
    $('[data-speeds]').innerHTML = `
      <label class="speed"><input type="radio" name="speed" value="std" ${state.speed === 'std' ? 'checked' : ''}><span><b>Standard</b><span class="small muted">${L('5–8 working days', '5–8 zile lucrătoare')}</span></span><span class="price">${money(c.std)}</span></label>
      <label class="speed"><input type="radio" name="speed" value="exp" ${state.speed === 'exp' ? 'checked' : ''}><span><b>DHL Express</b><span class="small muted">${L('2–3 working days', '2–3 zile lucrătoare')}</span></span><span class="price">${money(c.exp)}</span></label>`;
    $$('input[name=speed]').forEach((r) => r.addEventListener('change', () => { state.speed = r.value; refresh(); }));
    $('[data-summary]').innerHTML = summaryHtml() + (state.gift ? `<p class="note gift-note">${L('Sent as a dor: straight to them, with your card, no price in the parcel.', 'Trimis ca dor: direct la persoana respectivă, cu cartea ta poștală, fără preț în colet.')}</p>` : '');
    $('[data-total]').textContent = fmt(sub + ship);
  }
  $('#country').addEventListener('change', (e) => { state.country = e.target.value; refresh(); });
  const giftUi = () => {
    $('[data-gift-fields]').hidden = !state.gift;
    $('#gfrom').required = state.gift;
    $('[data-addr-title]').textContent = state.gift ? L('Their address', 'Adresa persoanei') : L('Delivery address', 'Adresa de livrare');
    $('label[for=fname]').textContent = state.gift ? L('Their first name', 'Prenumele persoanei') : L('First name', 'Prenume');
    $('label[for=lname]').textContent = state.gift ? L('Their last name', 'Numele persoanei') : L('Last name', 'Nume');
  };
  $('#gift').addEventListener('change', (e) => { state.gift = e.target.checked; giftUi(); refresh(); });
  $('#gmsg').addEventListener('input', (e) => { $('[data-gcount]').textContent = `${e.target.value.length} / 300`; });
  $('#gfrom').addEventListener('input', () => { const f = $('#gfrom').closest('.field'); f.classList.remove('error'); f.querySelector('.err').hidden = true; });
  giftUi();
  refresh();

  const form = $('[data-form]');
  $$('input[required]', form).forEach((inp) => inp.addEventListener('input', () => { const f = inp.closest('.field'); f.classList.remove('error'); f.querySelector('.err').hidden = true; }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    $$('input[required]', form).forEach((inp) => {
      const bad = !inp.value.trim() || (inp.type === 'email' && !inp.value.includes('@'));
      const f = inp.closest('.field');
      f.classList.toggle('error', bad);
      f.querySelector('.err').hidden = !bad;
      inp.setAttribute('aria-invalid', bad);
      if (bad && !first) first = inp;
    });
    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }

    const btn = $('[data-pay]');
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${L('Placing your order…', 'Se plasează comanda…')}</span>`;
    const { sub, ship } = sums();
    const name = $('#fname').value.trim();
    const gift = state.gift, from = $('#gfrom').value.trim();
    setTimeout(() => {
      scrollTo({ top: 0, behavior: 'smooth' });
      root.innerHTML = `<section class="confirm">
        <svg class="confirm-door" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/><path class="tick" d="M32 78l14 14 26-30"/></svg>
        <p class="muted">${L('Order', 'Comanda')} DOR-10427</p>
        ${gift ? `<h1>${L(`Your dor is on its way to ${esc(name)}.`, `Dorul tău pleacă spre ${esc(name)}.`)}</h1>
        <p class="lede">${L(`It leaves Cluj soon, with your card signed by ${esc(from)} and no price inside. We email you the tracking number, so you know when it arrives.`, `Pleacă din Cluj în curând, cu cartea poștală semnată de ${esc(from)} și fără preț în colet. Îți trimitem pe email numărul de urmărire, ca să știi când ajunge.`)}</p>` : `<h1>${L(`Thank you, ${esc(name)}!`, `Mulțumim, ${esc(name)}!`)}</h1>
        <p class="lede">${L('Your piece leaves Cluj soon. We will email you the tracking number as soon as it ships.', 'Lucrarea ta pleacă din Cluj în curând. Îți trimitem pe email numărul de urmărire imediat ce pleacă.')}</p>`}
        <p class="price" style="font-size:20px">${L('Paid', 'Plătit')} ${fmt(sub + ship)}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
          <a class="btn" href="${href('shop.html')}">${L('Keep looking', 'Mai privește')}</a>
          <a class="btn ghost" href="${href('index.html')}">${L('Back home', 'Înapoi acasă')}</a>
        </div>
        <p class="small muted">${L('Prototype: no order was placed and no payment was taken.', 'Prototip: nu s-a plasat nicio comandă și nu s-a încasat nimic.')}</p>
      </section>`;
      $$('[data-cart-count]').forEach((c) => (c.textContent = 0));
    }, 1500);
  });
};
