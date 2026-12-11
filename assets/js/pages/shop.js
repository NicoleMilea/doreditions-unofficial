/* Shop: category chips, artist and style filters, sort. Filtering is client-side over sample data. */
window.renderPage = function () {
  const { t, ui, qs, $, $$, card, hydrateArt, reveal, fromPrice, LANG, sizeOf, sizeGroup } = window.Dor;
  const D = window.DOR;

  const cats = [
    { id: 'all', label: ui('all') },
    { id: 'print', label: ui('prints') },
    { id: 'limited', label: ui('limited') },
    { id: 'object', label: ui('objects') }
  ];
  const intros = {
    all: { en: 'Prints, numbered editions and handmade objects from Romanian artists and makers.', ro: 'Printuri, ediții numerotate și obiecte făcute de mână de artiști și meșteri români.' },
    print: { en: 'Open-edition prints, printed to order, in sizes that fit standard frames.', ro: 'Printuri în ediție deschisă, tipărite la comandă, în formate care se potrivesc în rame standard.' },
    limited: { en: 'A few, numbered and signed by the artist. When the edition is gone, it is gone.', ro: 'Puține, numerotate și semnate de artist. Când ediția se termină, s-a terminat.' },
    object: { en: 'Made once, by hand. When they\'re gone, they\'re gone.', ro: 'Făcute o singură dată, de mână. Când se termină, s-au terminat.' }
  };

  const dorIds = D.dors.map((d) => d.id);
  const SIZES = ['a4', '30x40', '50x70', '70x100', '50x50', '70x70', '100x100'];
  const dorOn = qs('cat') === 'print'; // shop by dor: only on the Prints page for now
  const state = { size: SIZES.includes(qs('size')) ? qs('size') : 'all', dor: dorOn && dorIds.includes(qs('dor')) ? qs('dor') : null, cat: ['print', 'limited', 'object'].includes(qs('cat')) ? qs('cat') : 'all', artist: D.artists.some((a) => a.id === qs('artist')) ? qs('artist') : 'all', style: 'all', sort: 'featured' };

  $('[data-artist]').innerHTML = `<option value="all">${ui('all')}</option>` + D.artists.map((a) => `<option value="${a.id}">${a.name}</option>`).join('');
  $('[data-artist]').value = state.artist;
  $('[data-style]').innerHTML = `<option value="all">${ui('all')}</option>` + Object.entries(D.styles).map(([k, v]) => `<option value="${k}">${t(v)}</option>`).join('');
  $('[data-size]').innerHTML = `<option value="all">${ui('all')}</option>` + SIZES.map((k) => { const z = sizeOf(k); return `<option value="${k}">${z.label}${z.xl ? ' · XL' : ''}</option>`; }).join('');
  $('[data-size]').value = state.size;
  $('[data-sort]').innerHTML = [
    ['featured', LANG === 'ro' ? 'Recomandate' : 'Featured'],
    ['low', LANG === 'ro' ? 'Preț crescător' : 'Price, low to high'],
    ['high', LANG === 'ro' ? 'Preț descrescător' : 'Price, high to low']
  ].map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

  const dorLabel = (d) => (LANG === 'ro' ? 'Dor ' + d.ro : d.en);
  const dorEl = $('[data-dors]');
  const drawDors = () => {
    dorEl.hidden = !dorOn;
    if (!dorOn) return;
    dorEl.innerHTML = `<p class="dor-gloss"><b class="serif">dor</b> <span class="muted">(n.)</span> ${LANG === 'ro' ? 'cuvântul românesc pentru a-ți fi dor de ceva ce iubești. Fiecare are unul.' : 'the Romanian word for missing something you love. Everyone has one.'}</p>
      <p class="dor-q serif">${LANG === 'ro' ? 'De ce ți-e dor?' : 'What do you long for?'}</p>
      <div class="dor-chips">${D.dors.map((d) => `<button type="button" class="dor-chip" aria-pressed="${state.dor === d.id}" data-dor="${d.id}">${dorLabel(d)}</button>`).join('')}</div>`;
  };
  dorEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dor]');
    if (!b) return;
    state.dor = state.dor === b.dataset.dor ? null : b.dataset.dor; drawDors(); draw(true);
  });
  const chipsEl = $('[data-chips]');
  // Prints, Limited editions and Objects are separate pages (from the menu): each shows only its own kind, with no category chips. The chips stay only on the full shop.
  const fixedCat = state.cat !== 'all';
  chipsEl.hidden = fixedCat;
  const drawChips = () => {
    chipsEl.innerHTML = cats.map((c) => `<button type="button" class="chip" aria-pressed="${state.cat === c.id}" data-cat="${c.id}">${c.label}</button>`).join('');
  };

  const grid = $('[data-grid]');
  function draw(animate) {
    const cat = cats.find((c) => c.id === state.cat);
    $('[data-title]').textContent = state.cat === 'all' ? ui('shop') : cat.label;
    $('[data-crumb]').textContent = state.cat === 'all' ? ui('shop') : cat.label;
    $('[data-intro]').textContent = t(intros[state.cat]);

    let list = D.products.filter((p) =>
      (!state.dor || (p.dor || []).includes(state.dor)) &&
      (state.size === 'all' || (p.type !== 'object' && (p.sizes || [p.sizeKey]).some((k) => sizeGroup(k) === state.size))) &&
      (state.cat === 'all' || p.type === state.cat) &&
      (state.artist === 'all' || p.artist === state.artist) &&
      (state.style === 'all' || p.style === state.style));
    if (state.sort === 'low') list = [...list].sort((a, b) => fromPrice(a) - fromPrice(b));
    if (state.sort === 'high') list = [...list].sort((a, b) => fromPrice(b) - fromPrice(a));

    const n = list.length;
    $('[data-count]').textContent = LANG === 'ro' ? `${n} ${n === 1 ? 'lucrare' : 'lucrări'}` : `${n} ${n === 1 ? 'work' : 'works'}`;
    $('[data-empty]').hidden = n > 0;

    const paint = () => {
      grid.innerHTML = list.map((p) => card(p, state.size === 'all' ? null : state.size)).join('');
      hydrateArt(grid);
      if (animate) $$('.reveal', grid).forEach((el, i) => { el.style.transitionDelay = Math.min(i, 8) * 50 + 'ms'; requestAnimationFrame(() => el.classList.add('in')); });
      else reveal(grid);
      grid.classList.remove('fading');
    };
    if (animate) { grid.classList.add('fading'); setTimeout(paint, 220); } else paint();

    const u = new URL(location.href);
    if (state.cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', state.cat);
    if (state.dor) u.searchParams.set('dor', state.dor); else u.searchParams.delete('dor');
    if (state.size !== 'all') u.searchParams.set('size', state.size); else u.searchParams.delete('size');
    $('[data-size-wrap]').hidden = state.cat === 'object';
    history.replaceState(null, '', u.pathname.split('/').pop() + u.search);
  }

  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b || b.dataset.cat === state.cat) return;
    state.cat = b.dataset.cat; drawChips(); draw(true);
  });
  $('[data-artist]').addEventListener('change', (e) => { state.artist = e.target.value; draw(true); });
  $('[data-style]').addEventListener('change', (e) => { state.style = e.target.value; draw(true); });
  $('[data-size]').addEventListener('change', (e) => { state.size = e.target.value; draw(true); });
  $('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; draw(true); });
  $('[data-reset]').addEventListener('click', () => {
    Object.assign(state, { size: 'all', dor: null, cat: fixedCat ? state.cat : 'all', artist: 'all', style: 'all', sort: 'featured' });
    $('[data-artist]').value = 'all'; $('[data-style]').value = 'all'; $('[data-size]').value = 'all'; $('[data-sort]').value = 'featured';
    drawDors(); drawChips(); draw(true);
  });

  drawDors();
  drawChips();
  draw(false);
};
