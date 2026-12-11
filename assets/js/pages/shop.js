/* Shop: a quiet dor line (Prints), a Filters button that opens a sheet (artist, size, style), active filters as small removable tags, and a sort dropdown. Filtering is client-side over sample data. */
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

  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const SORTS = [
    ['featured', L('Featured', 'Recomandate')],
    ['low', L('Price, low to high', 'Preț crescător')],
    ['high', L('Price, high to low', 'Preț descrescător')]
  ];

  /* Dor: one quiet line of words, not a block. The definition opens from the small "?" */
  const dorEl = $('[data-dors]');
  const dorWord = (d) => (ro ? d.ro.replace(/^de /, '') : d.en.toLowerCase());
  let glossOpen = false;
  const drawDors = () => {
    dorEl.hidden = !dorOn;
    if (!dorOn) return;
    dorEl.innerHTML = `<div class="dl-row"><span class="dl-label serif">${L('Longing for', 'Dor de')}</span><button type="button" class="dl-q" data-gloss aria-expanded="${glossOpen}" aria-label="${L('What is dor?', 'Ce e dorul?')}">?</button>
      <div class="dl-words">${D.dors.map((d) => `<button type="button" class="dl-word" aria-pressed="${state.dor === d.id}" data-dor="${d.id}">${dorWord(d)}</button>`).join('')}</div></div>
      <p class="dl-gloss" ${glossOpen ? '' : 'hidden'}><i class="serif">dor</i> (n.) ${L('the Romanian word for missing something you love. Everyone has one.', 'cuvântul românesc pentru a-ți fi dor de ceva ce iubești. Fiecare are unul.')}</p>`;
  };
  dorEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-gloss]')) { glossOpen = !glossOpen; drawDors(); return; }
    const b = e.target.closest('[data-dor]');
    if (!b) return;
    state.dor = state.dor === b.dataset.dor ? null : b.dataset.dor; drawDors(); draw(true);
  });

  /* Filters sheet: artist, size, style as plain option lists; opens from the "Filters" button */
  const sheet = $('[data-filters]');
  const groups = () => [
    { key: 'artist', label: L('Artist', 'Artist'), opts: [['all', L('All artists', 'Toți artiștii')], ...D.artists.map((a) => [a.id, a.name])] },
    ...(state.cat === 'object' ? [] : [{ key: 'size', label: L('Size', 'Dimensiune'), pills: true, opts: [['all', L('All', 'Toate')], ...SIZES.map((k) => [k, sizeOf(k).label.replace(/^A4 · .*/, 'A4')])] }]),
    { key: 'style', label: L('Style', 'Stil'), opts: [['all', L('All styles', 'Toate stilurile')], ...Object.entries(D.styles).filter(([k]) => D.products.some((p) => p.style === k && (state.cat === 'all' || p.type === state.cat))).map(([k, v]) => [k, t(v)])] }
  ];
  const drawSheet = () => {
    $('[data-fs-body]').innerHTML = groups().map((g) => `<fieldset class="fs-group"><legend>${g.label}</legend><div class="${g.pills ? 'fs-pills' : 'fs-list'}">${g.opts.map(([v, l]) => `<button type="button" class="fs-opt" aria-pressed="${state[g.key] === v}" data-k="${g.key}" data-v="${v}">${l}</button>`).join('')}</div></fieldset>`).join('');
  };
  const nActive = () => ['artist', 'size', 'style'].filter((k) => state[k] !== 'all').length;
  const tagLabel = (k) => k === 'artist' ? D.artists.find((a) => a.id === state.artist).name : k === 'size' ? sizeOf(state.size).label.replace(/^A4 · .*/, 'A4') : t(D.styles[state.style]);
  const drawTags = () => {
    const n = nActive();
    $('[data-fcount]').hidden = !n; $('[data-fcount]').textContent = n;
    $('[data-tags]').innerHTML = ['artist', 'size', 'style'].filter((k) => state[k] !== 'all').map((k) => `<button type="button" class="tb-tag" data-untag="${k}" aria-label="${L('Remove', 'Scoate')} ${tagLabel(k)}">${tagLabel(k)}<span aria-hidden="true">×</span></button>`).join('');
  };
  $('[data-open-filters]').addEventListener('click', () => { drawSheet(); sheet.showModal(); });
  $('[data-close-filters]').addEventListener('click', () => window.Dor.closeSheet(sheet));
  $('[data-fs-show]').addEventListener('click', () => window.Dor.closeSheet(sheet));
  window.Dor.wireSheet(sheet);
  $('[data-fs-body]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    state[b.dataset.k] = b.dataset.v; drawSheet(); draw(false);
  });
  $('[data-fs-clear]').addEventListener('click', () => { Object.assign(state, { artist: 'all', size: 'all', style: 'all' }); drawSheet(); draw(false); });
  $('[data-tags]').addEventListener('click', (e) => { const b = e.target.closest('[data-untag]'); if (b) { state[b.dataset.untag] = 'all'; draw(true); } });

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
    const nTxt = LANG === 'ro' ? `${n} ${n === 1 ? 'lucrare' : 'lucrări'}` : `${n} ${n === 1 ? 'work' : 'works'}`;
    $('[data-count]').textContent = nTxt;
    $('[data-fs-show]').textContent = L(`Show ${nTxt}`, `Arată ${nTxt}`);
    drawTags();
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
    history.replaceState(null, '', u.pathname.split('/').pop() + u.search);
  }

  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b || b.dataset.cat === state.cat) return;
    state.cat = b.dataset.cat; drawChips(); draw(true);
  });
  // the select is invisible over its own label, so the chosen sort sits flush right, the width of its words
  /* Sort: our own small list instead of the phone's system menu, so it looks like Dor */
  const sortWrap = $('[data-sort-wrap]'), sortBtn = $('[data-sort-btn]'), sortPop = $('[data-sort-pop]');
  const showSort = () => {
    $('[data-sort-shown]').textContent = SORTS.find(([v]) => v === state.sort)[1];
    sortPop.innerHTML = SORTS.map(([v, l]) => `<button type="button" role="option" class="sort-opt" aria-selected="${state.sort === v}" data-sort-v="${v}">${l}</button>`).join('');
  };
  const sortOpen = (on) => { sortWrap.classList.toggle('open', on); sortBtn.setAttribute('aria-expanded', on); if (on) sortPop.querySelector('[aria-selected="true"]').focus(); };
  sortBtn.addEventListener('click', () => sortOpen(!sortWrap.classList.contains('open')));
  sortPop.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort-v]');
    if (!b) return;
    state.sort = b.dataset.sortV; showSort(); sortOpen(false); sortBtn.focus(); draw(true);
  });
  document.addEventListener('click', (e) => { if (!sortWrap.contains(e.target)) sortOpen(false); });
  sortWrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { sortOpen(false); sortBtn.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!sortWrap.classList.contains('open')) { sortOpen(true); return; }
      const opts = [...sortPop.querySelectorAll('.sort-opt')]; const i = opts.indexOf(document.activeElement);
      opts.at((i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length).focus();
    }
  });
  showSort();
  $('[data-reset]').addEventListener('click', () => {
    Object.assign(state, { size: 'all', dor: null, cat: fixedCat ? state.cat : 'all', artist: 'all', style: 'all', sort: 'featured' });
    showSort();
    drawDors(); drawChips(); draw(true);
  });

  drawDors();
  drawChips();
  draw(false);
};
