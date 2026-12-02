/* Product: one template for prints, limited editions and objects */
window.renderPage = function () {
  const { t, ui, esc, money, href, qs, $, $$, art, card, artistById, productById, addToBag, LANG, icons } = window.Dor;
  const D = window.DOR;
  const p = productById(qs('id')) || D.products[0];
  const a = artistById(p.artist);
  const title = t(p.title);
  document.title = `${title} · Dor Editions`;

  const catLabel = { print: ui('prints'), limited: ui('limited'), object: ui('objects') }[p.type];
  $('[data-crumbs]').innerHTML = `<a href="${href('index.html')}">${LANG === 'ro' ? 'Acasă' : 'Home'}</a><span aria-hidden="true">/</span>
    <a href="${href('shop.html?cat=' + p.type)}">${catLabel}</a><span aria-hidden="true">/</span><span>${esc(title)}</span>`;

  let price = p.type === 'print' ? p.sizes[0].price : p.price;
  let variant = p.type === 'print' ? p.sizes[0].label : p.type === 'limited' ? p.size : p.dims;
  const soldOut = p.type === 'object' && p.left === 0;

  /* type-specific block */
  let typeBlock = '';
  if (p.type === 'print') {
    typeBlock = `<fieldset class="sizes"><legend class="label">${ui('size')}</legend>
      ${p.sizes.map((s, i) => `<label class="size-pill"><input type="radio" name="size" value="${i}" ${i === 0 ? 'checked' : ''}><span>${s.label}</span><b>${money(s.price)}</b></label>`).join('')}
    </fieldset>`;
  } else if (p.type === 'limited') {
    typeBlock = `<div class="edition-box">
      <div class="edition-top"><span class="stamp" style="font-size:20px">No. ${p.number} / ${p.edition}</span><span class="small muted">${p.size}</span></div>
      <div class="meter" style="--v:${p.left / p.edition}" aria-hidden="true"><i></i></div>
      <p class="small"><b>${ui('edAvailable').replace('{l}', p.left).replace('{n}', p.edition)}</b> · ${ui('numberedSigned')}</p>
    </div>`;
  } else {
    const stock = soldOut ? ui('soldOut') : p.made === 1 ? ui('oneOfAKind') : ui('left').replace('{n}', p.left);
    typeBlock = `<div class="edition-box">
      <div class="edition-top"><span class="label">${ui('madeBy')} ${esc(t(p.maker))}</span><span class="stock ${soldOut ? 'out' : ''}">${stock}</span></div>
      <p class="small muted">${LANG === 'ro' ? `Meșterul a făcut ${p.made === 1 ? 'una singură' : p.made}.` : `The maker made ${p.made === 1 ? 'just one' : p.made}.`}</p>
    </div>`;
  }

  const buy = soldOut
    ? `<form class="notify" data-notify novalidate>
        <label class="label" for="notify-email">${ui('notifyObj')}</label>
        <div class="inline-form"><input id="notify-email" type="email" placeholder="${ui('emailPh')}" autocomplete="email"><button class="btn" type="submit">${LANG === 'ro' ? 'Anunță-mă' : 'Notify me'}</button></div>
      </form>`
    : `<button class="btn block" type="button" data-add>${icons.check.replace('<svg', '<svg hidden')}<span>${ui('addToBag')} · <span data-price>${money(price)}</span></span></button>`;

  const details = p.type === 'object'
    ? [[ui('material'), t(p.material)], [ui('dims'), p.dims], [ui('care'), t(p.careTxt)], [ui('deliveryQ'), ui('deliveryObj')]]
    : [[ui('paper'), ui('paperTxt')], [ui('frameQ'), ui('frameTxt')], [ui('deliveryQ'), ui('deliveryTxt')]];

  const by = p.type === 'object' ? esc(t(p.maker)) : `<a href="${href('artist.html?id=' + a.id)}">${a.name}</a>, ${t(a.place)}`;

  $('[data-product]').innerHTML = `
    <div class="gallery">
      <div class="stage" data-stage>
        <div class="view view-art is-on" data-view="art"><div class="frame big">${art(p)}</div></div>
        <div class="view view-room" data-view="room" aria-hidden="true">
          <div class="room"><div class="room-wall"></div><div class="room-art frame">${art(p)}</div><div class="room-bench"></div><div class="room-floor"></div></div>
        </div>
      </div>
      <div class="thumbs" role="tablist" aria-label="${LANG === 'ro' ? 'Imagini' : 'Images'}">
        <button type="button" role="tab" aria-selected="true" data-show="art"><img src="${p.img}" alt=""><span>${ui('artwork')}</span></button>
        <button type="button" role="tab" aria-selected="false" data-show="room"><span class="room-thumb"><img src="${p.img}" alt=""></span><span>${ui('inRoom')}</span></button>
      </div>
    </div>
    <div class="buybox">
      <p class="muted">${by}</p>
      <h1 class="product-title">${esc(title)}</h1>
      <p class="product-price"><span data-price-main>${money(price)}</span>${p.type === 'print' ? `<span class="muted small" data-variant>${variant}</span>` : ''}</p>
      ${typeBlock}
      <div data-buy>${buy}</div>
      <div class="story"><h2 class="h-small">${ui('story')}</h2><p>${esc(t(p.story))}</p></div>
      <div class="details">${details.map(([k, v], i) => `<details ${i === 0 ? 'open' : ''}><summary>${k}</summary><p>${esc(v)}</p></details>`).join('')}</div>
      <a class="artist-mini" href="${href('artist.html?id=' + a.id)}">
        <span class="artist-mini-img"><img src="${a.portrait}" alt=""></span>
        <span><span class="small muted">${p.type === 'object' ? (LANG === 'ro' ? 'Ales de' : 'Chosen with') : (LANG === 'ro' ? 'Artistul' : 'The artist')}</span><br><b class="serif" style="font-size:19px">${a.name}</b><br><span class="small">${esc(t(a.short))}</span></span>
      </a>
    </div>`;

  /* gallery views */
  $$('[data-show]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-show]').forEach((x) => x.setAttribute('aria-selected', x === b));
    $$('[data-view]').forEach((v) => { const on = v.dataset.view === b.dataset.show; v.classList.toggle('is-on', on); v.setAttribute('aria-hidden', !on); });
  }));

  /* size picker */
  $$('input[name=size]').forEach((r) => r.addEventListener('change', () => {
    const s = p.sizes[Number(r.value)];
    price = s.price; variant = s.label;
    $$('[data-price], [data-price-main]').forEach((el) => { el.textContent = money(price); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); });
    const v = $('[data-variant]'); if (v) v.textContent = variant;
    $('[data-buybar] [data-bar-variant]') && ($('[data-buybar] [data-bar-variant]').textContent = variant);
  }));

  /* add to bag (+ sticky bar on phones) */
  const bar = $('[data-buybar]');
  if (!soldOut) {
    bar.innerHTML = `<div class="wrap buy-bar-inner"><span><b class="serif">${esc(title)}</b><br><span class="small muted"><span data-bar-variant>${variant}</span> · <span data-price>${money(price)}</span></span></span>
      <button class="btn" type="button" data-add-bar>${ui('addToBag')}</button></div>`;
    const go = (btn) => addToBag(btn, p, variant, price);
    $('[data-add]').addEventListener('click', (e) => go(e.currentTarget));
    $('[data-add-bar]').addEventListener('click', (e) => go(e.currentTarget));
    const io = new IntersectionObserver(([en]) => {
      const show = !en.isIntersecting && en.boundingClientRect.top < 0;
      bar.classList.toggle('show', show); bar.setAttribute('aria-hidden', !show);
    });
    io.observe($('[data-add]'));
  } else {
    bar.hidden = true;
    const f = $('[data-notify]');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = f.querySelector('input');
      if (!input.value.includes('@')) { input.focus(); window.Dor.toast(LANG === 'ro' ? 'Scrie o adresă de email validă.' : 'Please enter a valid email.'); return; }
      const btn = f.querySelector('button'); btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span>';
      setTimeout(() => { f.outerHTML = `<p class="form-ok">${icons.check}<span>${ui('notified')}</span></p>`; }, 900);
    });
  }

  /* related */
  const same = D.products.filter((x) => x.id !== p.id && x.artist === p.artist);
  const more = D.products.filter((x) => x.id !== p.id && x.artist !== p.artist && x.type === p.type);
  const rel = [...same, ...more].slice(0, 4);
  $('[data-related]').innerHTML = rel.map(card).join('');
  $('[data-rel-title]').textContent = ui('alsoLike');
  const rl = $('[data-rel-link]');
  rl.textContent = ui('seeArtist').replace('{a}', a.name.split(' ')[0]);
  rl.href = href('artist.html?id=' + a.id);
};
