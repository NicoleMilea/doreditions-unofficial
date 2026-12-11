/* Product: one template for prints, limited editions and objects */
window.renderPage = function () {
  const { t, ui, esc, money, fmt, local, href, qs, $, $$, art, card, artistById, productById, addToBag, LANG, icons, sizeOf, frameById } = window.Dor;
  const D = window.DOR;
  const p = productById(qs('id')) || D.products[0];
  const a = artistById(p.artist);
  const title = t(p.title);
  document.title = `${title} · Dor Editions`;

  const catLabel = { print: ui('prints'), limited: ui('limited'), object: ui('objects') }[p.type];
  $('[data-crumbs]').innerHTML = `<a href="${href('index.html')}">${LANG === 'ro' ? 'Acasă' : 'Home'}</a><span aria-hidden="true">/</span>
    <a href="${href('shop.html?cat=' + p.type)}">${catLabel}</a><span aria-hidden="true">/</span><span>${esc(title)}</span>`;

  const ro = LANG === 'ro';
  const soldOut = p.type === 'object' && p.left === 0;
  const canFrame = p.type !== 'object' && D.features.frames;
  const state = {
    size: p.type === 'print' ? (p.sizes.includes(qs('size')) ? qs('size') : p.sizes.includes(p.defSize) ? p.defSize : p.sizes[0]) : p.sizeKey || null,
    framed: false,
    frame: p.frameRec || 'oak'
  };
  const basePrice = () => (p.type === 'print' ? sizeOf(state.size).price : p.price);
  const framePrice = () => (state.framed && state.size ? sizeOf(state.size).frame : 0);
  const total = () => local(basePrice()) + (framePrice() ? local(framePrice()) : 0); // in the visitor's currency
  const variantLabel = () => {
    if (p.type === 'object') return p.dims;
    const parts = [sizeOf(state.size).label];
    if (D.features.frames) parts.push(state.framed ? frameById(state.frame).name + (ro ? ' (ramă)' : ' frame') : (ro ? 'fără ramă' : 'unframed'));
    return parts.join(' · ');
  };
  const recName = frameById(p.frameRec || 'oak').name;

  /* type-specific block */
  let typeBlock = '';
  if (p.type === 'print') {
    typeBlock = `<fieldset class="sizes"><legend class="label">${ui('size')}</legend>
      ${p.sizes.map((k) => { const z = sizeOf(k); return `<label class="size-pill"><input type="radio" name="size" value="${k}" ${k === state.size ? 'checked' : ''}><span>${z.label}${z.xl ? ' <em class="xl">XL</em>' : ''}</span><b>${money(z.price)}</b></label>`; }).join('')}
    </fieldset>`;
  } else if (p.type === 'limited') {
    typeBlock = `<div class="edition-box">
      <div class="edition-top"><span class="stamp" style="font-size:20px">No. ${p.number} / ${p.edition}</span><span class="small muted">${sizeOf(p.sizeKey).label}</span></div>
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

  const frameBlock = canFrame ? `<fieldset class="frame-pick">
      <legend class="label">${ro ? 'Ramă' : 'Frame'}</legend>
      <div class="seg" role="radiogroup">
        <label><input type="radio" name="framed" value="0" checked><span>${ro ? 'Doar printul' : 'Print only'}</span></label>
        <label><input type="radio" name="framed" value="1"><span>${ro ? 'Cu ramă DOR' : 'DOR frame'} <b data-frame-price>+${money(sizeOf(state.size).frame)}</b></span></label>
      </div>
      <div class="finishes" data-finishes hidden>
        <div class="swatches" role="radiogroup" aria-label="${ro ? 'Finisaj' : 'Finish'}">
          ${D.frames.map((f) => `<button type="button" class="swatch" role="radio" aria-checked="${f.id === state.frame}" data-frame="${f.id}" title="${f.name}" style="--c:${f.color}"><span class="sr-only">${f.name}</span></button>`).join('')}
        </div>
        <p class="small"><b data-frame-name>${frameById(state.frame).name}</b></p>
        <p class="note xl-note" data-xl-note hidden>${ro ? 'Ramele XL se livrează [doar în UE, de confirmat după testul de transport].' : 'XL frames ship [within the EU only, to be confirmed after the shipping test].'}</p>
      </div>
      <p class="rec"><span class="rec-dot" style="--c:${frameById(p.frameRec || 'oak').color}"></span><span>${ro ? `${a.name.split(' ')[0]} recomandă <b>${recName}</b> pentru această lucrare.` : `${a.name.split(' ')[0]} recommends <b>${recName}</b> for this work.`}</span></p>
    </fieldset>` : '';

  // prints: the page stays quiet; sizes, price per size and add to bag open in a sheet (from the bottom on phones, from the right on desktop)
  const sheetMode = p.type === 'print' && !soldOut;
  const buy = soldOut
    ? `<form class="notify" data-notify novalidate>
        <label class="label" for="notify-email">${ui('notifyObj')}</label>
        <div class="inline-form"><input id="notify-email" type="email" placeholder="${ui('emailPh')}" autocomplete="email"><button class="btn" type="submit">${LANG === 'ro' ? 'Anunță-mă' : 'Notify me'}</button></div>
      </form>`
    : sheetMode
      ? `<div class="buy-row"><button class="btn block" type="button" data-pick aria-haspopup="dialog">${ro ? 'Alege dimensiunea' : 'Choose a size'}</button>${window.Dor.favBtn(p, 'big')}</div>`
      : `<div class="buy-row"><button class="btn block" type="button" data-add>${icons.check.replace('<svg', '<svg hidden')}<span>${ui('addToBag')} · <span data-price>${fmt(total())}</span></span></button>${window.Dor.favBtn(p, 'big')}</div>
      <p class="gift-hint small">${LANG === 'ro' ? '<b>Trimite cuiva un dor.</b> Pentru cineva care îți lipsește: îl trimitem direct, cu mesajul tău și fără preț în colet. Alegi la finalizarea comenzii.' : '<b>Send someone a dor.</b> For someone you miss: we send it straight to them, with your message and no price in the parcel. You choose at checkout.'}</p>`;

  const details = p.type === 'object'
    ? [[ui('material'), t(p.material)], [ui('dims'), p.dims], [ui('care'), t(p.careTxt)], [ui('deliveryQ'), ui('deliveryObj')]]
    : [[ui('paper'), ui('paperTxt')], ...(D.features.frames ? [[ui('frameQ'), ui('frameTxt')]] : []), [ui('deliveryQ'), ui('deliveryTxt')]];

  const by = p.type === 'object' ? esc(t(p.maker)) : `<a href="${href('artist.html?id=' + a.id)}">${a.name}</a>, ${t(a.place)}`;

  $('[data-product]').innerHTML = `
    <div class="gallery">
      <div class="stage" data-stage>
        <div class="view view-art is-on" data-view="art"><div class="frame big r-${p.ratio || 'portrait'}" data-pframe>${art(p)}</div></div>
        <div class="view view-room" data-view="room" aria-hidden="true">
          <div class="room"><div class="room-wall"></div><div class="room-art frame r-${p.ratio || 'portrait'}" data-pframe>${art(p)}</div><div class="room-bench"></div><div class="room-floor"></div></div>
        </div>
        ${(p.shots || []).map((src, i) => `<div class="view view-shot" data-view="shot${i}" aria-hidden="true"><img src="${src}" alt="${esc(t(p.title))}, ${LANG === 'ro' ? 'fotografie' : 'photo'} ${i + 1}"></div>`).join('')}
      </div>
      <div class="thumbs" role="tablist" aria-label="${LANG === 'ro' ? 'Imagini' : 'Images'}">
        <button type="button" role="tab" aria-selected="true" data-show="art"><img src="${p.img}" alt=""><span>${ui('artwork')}</span></button>
        <button type="button" role="tab" aria-selected="false" data-show="room"><span class="room-thumb"><img src="${p.img}" alt=""></span><span>${ui('inRoom')}</span></button>
        ${(p.shots || []).map((src, i) => `<button type="button" role="tab" aria-selected="false" data-show="shot${i}"><img src="${src}" alt=""><span>${LANG === 'ro' ? 'Foto' : 'Photo'} ${i + 1}</span></button>`).join('')}
      </div>
    </div>
    <div class="buybox">
      <p class="muted">${by}</p>
      <h1 class="product-title">${esc(title)}</h1>
      ${p.type === 'print' && (p.dor || []).length ? `<p class="dor-tags">${LANG === 'ro' ? '' : '<span class="muted">Dor:</span>'}${p.dor.map((id) => window.DOR.dors.find((d) => d.id === id)).filter(Boolean).map((d) => `<a href="${href('shop.html?cat=print&dor=' + d.id)}">${LANG === 'ro' ? 'Dor ' + d.ro : d.en}</a>`).join('')}</p>` : ''}
      <p class="product-price">${sheetMode ? `<span class="muted small" style="font-weight:400">${ui('from')}</span> <span>${money(window.Dor.fromPrice(p))}</span>` : `<span data-price-main>${fmt(total())}</span>${p.type !== 'object' ? `<span class="muted small" data-variant>${variantLabel()}</span>` : ''}`}</p>
      ${sheetMode ? '' : typeBlock + frameBlock}
      <div data-buy>${buy}</div>
      ${sheetMode ? `<dialog class="fsheet size-sheet" data-size-sheet aria-labelledby="ss-h">
        <div class="fs-head"><h2 id="ss-h">${ro ? 'Alege dimensiunea' : 'Choose a size'}</h2><button class="icon-btn" type="button" data-ss-close aria-label="${ui('close')}">${icons.close}</button></div>
        <div class="fs-body">${typeBlock}${frameBlock}<p class="small muted">${ro ? 'Toate formatele intră în rame standard, din orice magazin.' : 'Every size fits a standard frame from any shop.'}</p></div>
        <div class="ss-foot"><button class="btn block" type="button" data-add>${icons.check.replace('<svg', '<svg hidden')}<span>${ui('addToBag')} · <span data-price>${fmt(total())}</span></span></button>
          <p class="gift-hint small">${LANG === 'ro' ? '<b>Trimite cuiva un dor.</b> Pentru cineva care îți lipsește: îl trimitem direct, cu mesajul tău și fără preț în colet. Alegi la finalizarea comenzii.' : '<b>Send someone a dor.</b> For someone you miss: we send it straight to them, with your message and no price in the parcel. You choose at checkout.'}</p></div>
      </dialog>` : ''}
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

  /* size, frame on/off, finish: one refresh for price, labels and the framed preview */
  function refresh() {
    $$('[data-price], [data-price-main]').forEach((el) => { el.textContent = fmt(total()); el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); });
    $$('[data-variant], [data-bar-variant]').forEach((el) => (el.textContent = variantLabel()));
    if (!canFrame) return;
    $('[data-frame-price]').textContent = '+' + money(sizeOf(state.size).frame);
    $('[data-finishes]').hidden = !state.framed;
    $('[data-frame-name]').textContent = frameById(state.frame).name;
    $('[data-xl-note]').hidden = !(state.framed && sizeOf(state.size).xl);
    $$('[data-frame]').forEach((b) => b.setAttribute('aria-checked', b.dataset.frame === state.frame));
    $$('[data-pframe]').forEach((f) => { f.classList.toggle('framed', state.framed); f.style.setProperty('--frame', frameById(state.frame).color); f.classList.toggle('light-frame', state.frame === 'ivory'); });
  }
  $$('input[name=size]').forEach((r) => r.addEventListener('change', () => { state.size = r.value; refresh(); }));
  $$('input[name=framed]').forEach((r) => r.addEventListener('change', () => { state.framed = r.value === '1'; if (state.framed) state.frame = p.frameRec || state.frame; refresh(); }));
  $$('[data-frame]').forEach((b) => b.addEventListener('click', () => { state.frame = b.dataset.frame; refresh(); }));

  /* add to bag (+ sticky bar on phones) */
  const bar = $('[data-buybar]');
  if (!soldOut) {
    bar.innerHTML = `<div class="wrap buy-bar-inner"><span><b class="serif">${esc(title)}</b><br><span class="small muted">${sheetMode ? `${ui('from')} ${money(window.Dor.fromPrice(p))}` : `<span data-bar-variant>${variantLabel()}</span> · <span data-price>${fmt(total())}</span>`}</span></span>
      <button class="btn" type="button" data-add-bar>${sheetMode ? (ro ? 'Alege dimensiunea' : 'Choose a size') : ui('addToBag')}</button></div>`;
    const sheet = $('[data-size-sheet]');
    const openSheet = () => { sheet.showModal(); const c = sheet.querySelector('input[name=size]:checked'); if (c) c.focus(); };
    if (sheet) {
      $('[data-pick]').addEventListener('click', openSheet);
      $('[data-ss-close]').addEventListener('click', () => sheet.close());
      sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    }
    const go = (btn) => { addToBag(btn, p, variantLabel(), total()); if (sheet) setTimeout(() => sheet.close(), 650); };
    $('[data-add]').addEventListener('click', (e) => go(e.currentTarget));
    $('[data-add-bar]').addEventListener('click', (e) => (sheet ? openSheet() : go(e.currentTarget)));
    const io = new IntersectionObserver(([en]) => {
      const show = !en.isIntersecting && en.boundingClientRect.top < 0;
      bar.classList.toggle('show', show); bar.setAttribute('aria-hidden', !show);
    });
    io.observe($(sheetMode ? '[data-pick]' : '[data-add]'));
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
  const rel = [...same, ...more].slice(0, 8);
  const relEl = $('[data-related]');
  relEl.innerHTML = rel.map(card).join('');
  relEl.dataset.all = 'shop.html?cat=' + p.type;
  relEl.dataset.allKey = p.type === 'object' ? 'seeAllObjects' : p.type === 'limited' ? 'seeAllEditions' : 'seeAllPrints';
  $('[data-rel-title]').textContent = ui('alsoLike');
  const rl = $('[data-rel-link]');
  rl.textContent = ui('seeArtist').replace('{a}', a.name.split(' ')[0]);
  rl.href = href('artist.html?id=' + a.id);
};
