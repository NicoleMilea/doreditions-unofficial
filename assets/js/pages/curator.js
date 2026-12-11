/* Curator desk: add a new work and decide which sizes each print may be sold in.
   Everything stays in memory: refresh and it is gone. */
window.renderPage = function () {
  {
    const u = window.Dor.user();
    if (!u || u.role !== 'curator') {
      const L = (en, ro) => (window.Dor.LANG === 'ro' ? ro : en);
      document.querySelector('[data-root]').innerHTML = `<section class="wrap gate">
        <svg viewBox="0 0 104 124" width="64" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122" fill="none" stroke="currentColor" stroke-width="3"/></svg>
        <p class="kicker">${L('Curator desk', 'Birou curator')}</p>
        <h1>${L('For the Dor team', 'Pentru echipa Dor')}</h1>
        <p class="muted">${L('Sign in with a curator account to add work and manage sizes.', 'Intră cu un cont de curator ca să adaugi lucrări și să gestionezi dimensiunile.')}</p>
        <div class="cta-row"><a class="btn" href="${window.Dor.href('login.html?role=curator')}">${L('Sign in', 'Intră în cont')}</a></div>
      </section>`;
      return;
    }
  }
  const { $, $$, esc, t, money, href, card, leiOf, hydrateArt, artistById, productById, sizeOf, frameById, LANG } = window.Dor;
  const D = window.DOR;
  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const root = $('[data-root]');

  const ratioNames = { portrait: L('Portrait', 'Vertical'), square: L('Square', 'Pătrat'), landscape: L('Landscape', 'Orizontal') };
  const ratioIdeal = { portrait: 3 / 4, square: 1, landscape: 4 / 3 };
  const shapeIcon = (r) => { const [w, h] = r === 'portrait' ? [15, 20] : r === 'square' ? [18, 18] : [20, 15]; return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="${12 - w / 2}" y="${12 - h / 2}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`; };

  /* Opens on a worked example so every control has something to show */
  const s = {
    img: 'assets/art/sun.svg', px: { w: 8268, h: 8268 }, example: true, fileName: 'sun-over-the-plain.tif',
    ratio: 'square', detected: 'square',
    titleEn: 'Sun over the Plain', titleRo: 'Soare peste câmpie', artist: 'radu', type: 'print',
    sizes: ['50x50', '70x70', '100x100'], def: '50x50', frame: 'oak', edition: 40, edPrice: 149, edSize: '50x50',
    // objects: photos instead of a print file, no shape, sizes or frames
    photos: [{ src: 'assets/art/vase.svg', name: 'clay-vase-front.jpg' }, { src: 'assets/art/mug.svg', name: 'workshop-shelf.jpg' }],
    maker: 'Lunca Workshop', category: 'ceramics', objPrice: 64, made: 6,
    matEn: 'Burnished black clay', matRo: 'Lut negru lustruit', dims: '24 × 12 cm',
    careEn: 'Dust with a dry cloth.', careRo: 'Se șterge cu o cârpă uscată.'
  };
  const OBJ_EXAMPLE = { titleEn: 'Burnished Clay Vase', titleRo: 'Vas de lut lustruit' };
  const PRINT_EXAMPLE = { titleEn: s.titleEn, titleRo: s.titleRo };
  const cats = [['ceramics', L('Ceramics', 'Ceramică')], ['textile', L('Textile', 'Textile')], ['wood', L('Wood', 'Lemn')], ['glass', L('Glass', 'Sticlă')], ['other', L('Other', 'Altceva')]];
  const added = [];

  const dpiFor = (k) => { const z = sizeOf(k); return Math.round(Math.min(s.px.w / (z.w / 2.54), s.px.h / (z.h / 2.54))); };
  const dpiBadge = (k) => {
    const d = dpiFor(k);
    const [cls, txt] = d >= 240 ? ['ok', L('Sharp', 'Clar')] : d >= 150 ? ['mid', L('Check the test print', 'Verifică printul de test')] : ['bad', L('Too small', 'Prea mică')];
    return `<span class="dpi ${cls}">${d} dpi · ${txt}</span>${tooBig(k) ? `<span class="muted small size-note">${L('over 2× the original: off by default, tick it only after a test print', 'peste 2× originalul: nebifat implicit, bifează doar după un print de test')}</span>` : ''}`;
  };
  // A work made from an original is not pre-selected at sizes whose long side is more than twice the original's (texture and strokes look blown up).
  const tooBig = (k) => { if (!s.origLong) return false; const z = sizeOf(k); return Math.max(z.w, z.h) > 2 * s.origLong; };
  const preselect = (keys) => { const out = keys.filter((k) => dpiFor(k) >= 150 && !tooBig(k)); return out.length ? out : [keys[0]]; };

  function detect(w, h) {
    const r = w / h;
    return r < 0.9 ? 'portrait' : r <= 1.1 ? 'square' : 'landscape';
  }

  root.innerHTML = `
    <section class="studio-top">
      <div class="wrap studio-head">
        <span class="studio-face cur"><svg viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122" fill="none" stroke="currentColor" stroke-width="5"/></svg></span>
        <div>
          <p class="kicker">DOR Editions</p>
          <h1>${L('Curator desk', 'Biroul curatorului')}</h1>
          <p class="muted">${L('Proposals from artists, the works on their way to the site, what is already in the shop and who has access.', 'Propunerile artiștilor, lucrările care urmează să apară pe site, ce e deja în magazin și cine are acces.')}</p>
        </div>
        <p class="placeholder-note studio-flag">${L('Prototype · nothing is saved', 'Prototip · nu se salvează nimic')}</p>
      </div>
    </section>

    <section class="wrap cur-inbox" data-inbox-wrap>
      <div class="section-head"><h2>${L('From artists', 'De la artiști')} <span class="count-pill" data-inbox-n></span></h2><p class="muted">${L('New works and profile changes artists sent from their Studio. An accepted work moves to “In progress”; a declined one gets a few words from you. Publish a profile or ask for a change. The artist sees your answer in their Studio.', 'Lucrări noi și modificări de profil trimise de artiști din Studio. O lucrare acceptată trece în „În lucru”; una refuzată primește câteva cuvinte de la tine. Un profil îl publici sau ceri o modificare. Artistul îți vede răspunsul în Studio.')}</p></div>
      <ul class="inbox-list" data-inbox></ul>
    </section>

    <section class="wrap cur-wip">
      <div class="section-head wip-head"><div><h2>${L('In progress', 'În lucru')} <span class="count-pill done" data-wip-n></span></h2><p class="muted">${L('Everything on its way to the site: works you accepted from artists, and what you add yourself (works agreed at launch, objects from makers). Each row tells you what comes next. Works go live only from here.', 'Tot ce urmează să apară pe site: lucrările acceptate de la artiști și ce adaugi tu (lucrările stabilite la lansare, obiectele meșterilor). Fiecare rând îți spune ce urmează. Doar de aici se publică pe site.')}</p></div><button type="button" class="btn ghost" data-w-new>+ ${L('Add a work or an object', 'Adaugă o lucrare sau un obiect')}</button></div>
      <ol class="wip-list" data-wip></ol>
    </section>


    <section class="wrap cur-layout" data-sheet hidden>
      <form class="cur-form" novalidate data-form>
        <div class="sheet-head"><div><p class="kicker">${L('Product page', 'Fișa lucrării')}</p><h2 data-sheet-title></h2><p class="muted" data-intro></p></div><button type="button" class="btn ghost" data-w-cancel>${L('Close without saving', 'Închide fără să salvezi')}</button></div>
        <section class="step"><h2 class="h-small"><span class="step-n">1</span>${L('What are you adding?', 'Ce adaugi?')}</h2>
          <div class="seg three kind" role="radiogroup" aria-label="${L('What are you adding?', 'Ce adaugi?')}">
            <label><input type="radio" name="type" value="print"><span>${L('Print', 'Print')}</span></label>
            <label><input type="radio" name="type" value="limited"><span>${L('Numbered edition', 'Ediție numerotată')}</span></label>
            <label><input type="radio" name="type" value="object"><span>${L('Object', 'Obiect')}</span></label>
          </div>
        </section>

        <section class="step" data-for="print limited"><h2 class="h-small"><span class="step-n">1</span>${L('Artwork file', 'Fișierul lucrării')}</h2>
          <label class="drop big" for="art-file"><input id="art-file" type="file" accept="image/*">
            <span class="drop-in"><span class="drop-thumb" data-thumb></span><span><b data-fname></b><span class="muted small" data-fmeta></span><span class="small link-like">${L('Choose another file or drop it here', 'Alege alt fișier sau trage-l aici')}</span></span></span>
          </label>
        </section>

        <section class="step" data-for="object" hidden><h2 class="h-small"><span class="step-n">2</span>${L('Photos', 'Fotografii')}</h2>
          <p class="muted small" style="margin:-4px 0 12px">${L('Up to 6 photos. The first one is the cover in the shop; tap ★ to change it.', 'Până la 6 fotografii. Prima e coperta în magazin; apasă ★ ca s-o schimbi.')}</p>
          <div class="photo-grid" data-photos></div>
          <p class="err" data-photo-err hidden>${L('Add at least one photo.', 'Adaugă cel puțin o fotografie.')}</p>
        </section>

        <section class="step" data-for="print limited"><h2 class="h-small"><span class="step-n">2</span>${L('Shape', 'Forma')}</h2>
          <div class="seg three" role="radiogroup" aria-label="${L('Shape', 'Forma')}">${Object.keys(ratioNames).map((r) => `<label><input type="radio" name="ratio" value="${r}"><span>${shapeIcon(r)}${ratioNames[r]} <em class="muted">${D.ratios[r].ar.replace(/ /g, '')}</em></span></label>`).join('')}</div>
          <p class="small" data-ratio-note></p>
        </section>

        <section class="step"><h2 class="h-small"><span class="step-n">3</span>${L('Details', 'Detalii')}</h2>
          <div class="form-grid">
            <div class="field"><label for="t-en">${L('Title, English', 'Titlu, engleză')}</label><input id="t-en" type="text" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
            <div class="field"><label for="t-ro">${L('Title, Romanian', 'Titlu, română')}</label><input id="t-ro" type="text" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
            <div class="field full" data-for="print limited"><label for="artist">${L('Artist', 'Artist')}</label><select id="artist">${D.artists.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></div>
            <div class="field" data-for="object" hidden><label for="maker">${L('Maker or workshop', 'Meșter sau atelier')}</label><input id="maker" type="text" required><span class="err" hidden>${L('Who made it?', 'Cine l-a făcut?')}</span></div>
            <fieldset class="field full dor-pick" data-for="print"><legend>${L('Dor: what it makes you long for (one or two)', 'Dor: de ce ți-e dor când o privești (unul sau două)')}</legend><div class="dor-chips">${D.dors.map((d) => `<label class="dor-chip"><input type="checkbox" class="sr" name="dor" value="${d.id}"><span>${LANG === 'ro' ? 'Dor ' + d.ro : d.en}</span></label>`).join('')}</div></fieldset>
            <div class="field" data-for="object" hidden><label for="cat">${L('Category', 'Categorie')}</label><select id="cat">${cats.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
          </div>
        </section>

        <section class="step" data-for="print"><h2 class="h-small"><span class="step-n">4</span>${L('Sizes', 'Dimensiuni')}</h2>
          <p class="muted small" style="margin:-4px 0 14px">${L('Tick the sizes this work looks good in. The default is the one the product page opens on.', 'Bifează dimensiunile în care lucrarea arată bine. Implicită e cea cu care se deschide pagina produsului.')}</p>
          <div class="size-table" data-sizes></div>
          <p class="err" data-size-err hidden>${L('Choose at least one size.', 'Alege cel puțin o dimensiune.')}</p>
        </section>

        <section class="step" data-for="limited" hidden><h2 class="h-small"><span class="step-n">4</span>${L('Edition', 'Ediția')}</h2>
          <div class="form-grid">
            <div class="field"><label for="ed-n">${L('Edition size', 'Tiraj')}</label><input id="ed-n" type="text" inputmode="numeric"></div>
            <div class="field"><label for="ed-p">${L('Price (€)', 'Preț (€)')}</label><input id="ed-p" type="text" inputmode="numeric" data-lei-src><span class="small muted" data-lei-out></span></div>
            <div class="field full"><label for="ed-s">${L('Size', 'Dimensiune')}</label><select id="ed-s" data-ed-size></select></div>
          </div>
        </section>

        <section class="step" data-for="object" hidden><h2 class="h-small"><span class="step-n">4</span>${L('Price and pieces', 'Preț și bucăți')}</h2>
          <div class="form-grid">
            <div class="field"><label for="o-price">${L('Price (€)', 'Preț (€)')}</label><input id="o-price" type="text" inputmode="numeric" required data-lei-src><span class="small muted" data-lei-out></span><span class="err" hidden>${L('Set a price.', 'Pune un preț.')}</span></div>
            <div class="field"><span class="label" id="o-made-l">${L('Pieces made', 'Bucăți făcute')}</span>
              <div class="stepper wide" role="group" aria-labelledby="o-made-l"><button type="button" data-made="-1" aria-label="${L('One less', 'Una mai puțin')}">${window.Dor.icons.minus}</button><output data-made-out></output><button type="button" data-made="1" aria-label="${L('One more', 'Una în plus')}">${window.Dor.icons.plus}</button></div>
              <span class="small muted" data-made-note></span></div>
            <div class="field"><label for="o-mat-en">${L('Material, English', 'Material, engleză')}</label><input id="o-mat-en" type="text"></div>
            <div class="field"><label for="o-mat-ro">${L('Material, Romanian', 'Material, română')}</label><input id="o-mat-ro" type="text"></div>
            <div class="field"><label for="o-dims">${L('Dimensions', 'Dimensiuni')}</label><input id="o-dims" type="text" placeholder="24 × 12 cm"></div>
            <div class="field"><label for="o-care-en">${L('Care, English', 'Îngrijire, engleză')}</label><input id="o-care-en" type="text"></div>
          </div>
          <p class="small muted" style="margin-top:10px">${L('No shape, sizes or frames for objects: each piece is sold as it is.', 'Obiectele nu au formă, dimensiuni sau rame: fiecare bucată se vinde așa cum e.')}</p>
        </section>

        <section class="step" data-for="print limited" data-feature="frames"><h2 class="h-small"><span class="step-n">5</span>${L('Recommended frame', 'Rama recomandată')}</h2>
          <div class="swatches" role="radiogroup" aria-label="${L('Recommended frame', 'Rama recomandată')}">${D.frames.map((f) => `<button type="button" class="swatch" role="radio" data-frame="${f.id}" style="--c:${f.color}" aria-label="${f.name}" title="${f.name}"></button>`).join('')}</div>
          <p class="small" style="margin-top:8px"><b data-frame-name></b></p>
        </section>

        <section class="step" data-for="print limited"><h2 class="h-small"><span class="step-n">6</span>${L('Photos on the site', 'Fotografii pe site')} <span class="muted small">${L(`(at least ${2} before launch)`, `(cel puțin ${2} înainte de lansare)`)}</span></h2>
          <p class="small muted">${L('The first image on the work’s page is always the artwork itself, clean, from the file, followed by “In a room”. Add real photos here: the print on a wall, in a home, a close-up of the paper. You can add them now or later from “In progress”; without them the work cannot be published.', 'Prima imagine pe pagina lucrării e mereu lucrarea, curată, din fișier, apoi „Pe perete”. Aici adaugi fotografii reale: printul pe un perete, într-o casă, un detaliu al hârtiei. Le poți adăuga acum sau mai târziu din „În lucru”; fără ele lucrarea nu se poate publica.')}</p>
          <div class="photo-grid" data-shots></div>
        </section>

        <div class="cur-actions">
          <button class="btn big" type="submit" data-publish>${L('Save the page', 'Salvează fișa')}</button>
          <button class="btn ghost big" type="button" data-reset hidden>${L('Start again', 'De la capăt')}</button>
          <span class="muted small">${L('Saving does not publish: the work goes live from “In progress”.', 'Salvarea nu publică: lucrarea apare pe site din „În lucru”.')}</span>
        </div>
      </form>

      <aside class="cur-preview">
        <p class="label">${L('Preview in the shop', 'Previzualizare în magazin')}</p>
        <div class="grid prev-card" data-prev-card></div>
        <div class="prev-product" data-prev-product></div>
      </aside>
    </section>

    <section class="wrap section cur-catalogue">
      <div class="section-head"><h2>${L('Sizes per print', 'Dimensiuni pe fiecare print')}</h2><p class="muted">${L('Switch a size on or off for any print already in the shop. ★ marks the default.', 'Activează sau dezactivează o dimensiune pentru orice print din magazin. ★ marchează dimensiunea implicită.')}</p></div>
      <div class="table-scroll"><table class="dtable cat-table" data-catalogue></table></div>
    </section>
    <section class="wrap section cur-catalogue" style="padding-top:0">
      <div class="section-head"><h2>${L('Objects in stock', 'Obiecte în stoc')}</h2><p class="muted">${L('Objects are made in small numbers. Adjust what is left as pieces sell or come back from the workshop.', 'Obiectele se fac în număr mic. Ajustează câte au rămas pe măsură ce se vând sau vin din atelier.')}</p></div>
      <div class="table-scroll"><table class="dtable cat-table" data-objects></table></div>
    </section>
    <section class="wrap cur-access">
      <div class="section-head"><h2>${L('Artists and access', 'Artiști și acces')}</h2><p class="muted">${L('Only people added here can open the Studio or this desk. They sign in with a link by email, never with a password, Google or Apple. Adding someone sends them a welcome email with their first link.', 'Doar cei adăugați aici pot deschide Studio sau acest birou. Intră cu link pe email, niciodată cu parolă, Google sau Apple. Când adaugi pe cineva, primește un email de bun venit cu primul link.')}</p></div>
      <form class="panel access-add" novalidate data-access-form>
        <div class="field"><label for="ac-name">${L('Name', 'Nume')}</label><input id="ac-name" type="text" autocomplete="off" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
        <div class="field"><label for="ac-email">Email</label><input id="ac-email" type="email" inputmode="email" autocomplete="off" required><span class="err" hidden>${L('Check the email address.', 'Verifică adresa de email.')}</span></div>
        <div class="field"><label for="ac-role">${L('Role', 'Rol')}</label><select id="ac-role"><option value="artist">${L('Artist', 'Artist')}</option><option value="curator">${L('Curator', 'Curator')}</option></select></div>
        <button class="btn" type="submit">${L('Add and send the welcome email', 'Adaugă și trimite emailul de bun venit')}</button>
      </form>
      <div class="table-scroll"><table class="dtable access-table">
        <thead><tr><th>${L('Name', 'Nume')}</th><th>Email</th><th>${L('Role', 'Rol')}</th><th>${L('Status', 'Stare')}</th><th><span class="sr">${L('Actions', 'Acțiuni')}</span></th></tr></thead>
        <tbody data-access></tbody>
      </table></div>
    </section>
    <div style="height:clamp(32px,6vw,64px)"></div>`;

  /* ---------- form wiring ---------- */
  const f = {
    file: $('#art-file'), tEn: $('#t-en'), tRo: $('#t-ro'), artist: $('#artist'),
    edN: $('#ed-n'), edP: $('#ed-p'), edS: $('[data-ed-size]'),
    maker: $('#maker'), cat: $('#cat'), oPrice: $('#o-price'), matEn: $('#o-mat-en'), matRo: $('#o-mat-ro'), dims: $('#o-dims'), careEn: $('#o-care-en')
  };

  function fill() {
    f.tEn.value = s.titleEn; f.tRo.value = s.titleRo; f.artist.value = s.artist;
    f.edN.value = s.edition; f.edP.value = s.edPrice;
    f.maker.value = s.maker; f.cat.value = s.category; f.oPrice.value = s.objPrice; f.matEn.value = s.matEn; f.matRo.value = s.matRo; f.dims.value = s.dims; f.careEn.value = s.careEn;
    $$('input[name=ratio]').forEach((r) => (r.checked = r.value === s.ratio));
    $$('input[name=type]').forEach((r) => (r.checked = r.value === s.type));
  }

  function drawSizes() {
    const keys = D.ratios[s.ratio].sizes;
    $('[data-sizes]').innerHTML = `<div class="st-head"><span>${L('Offer', 'Oferă')}</span><span>${L('Size', 'Dimensiune')}</span><span>${L('File quality', 'Calitatea fișierului')}</span><span>${L('Default', 'Implicită')}</span></div>` +
      keys.map((k) => {
        const z = sizeOf(k), on = s.sizes.includes(k);
        return `<div class="st-row ${on ? '' : 'off'}">
          <label class="check"><input type="checkbox" data-size="${k}" ${on ? 'checked' : ''}><span class="sr">${z.label}</span></label>
          <span><b>${z.label}</b>${z.xl ? ' <em class="xl">XL</em>' : ''} <span class="muted">· ${money(z.price)}</span></span>
          <span>${dpiBadge(k)}</span>
          <label class="radio"><input type="radio" name="def" value="${k}" ${s.def === k ? 'checked' : ''} ${on ? '' : 'disabled'}><span class="sr">${L('Default', 'Implicită')}</span></label>
        </div>`;
      }).join('');
    $$('[data-size]').forEach((c) => c.addEventListener('change', () => {
      const k = c.dataset.size;
      s.sizes = c.checked ? keys.filter((x) => x === k || s.sizes.includes(x)) : s.sizes.filter((x) => x !== k);
      if (!s.sizes.includes(s.def)) s.def = s.sizes[0] || null;
      if (c.checked && !s.def) s.def = k;
      $('[data-size-err]').hidden = true;
      drawSizes(); preview();
    }));
    $$('input[name=def]').forEach((r) => r.addEventListener('change', () => { s.def = r.value; preview(); }));
    f.edS.innerHTML = keys.map((k) => `<option value="${k}" ${k === s.edSize ? 'selected' : ''}>${sizeOf(k).label}</option>`).join('');
  }

  function drawFile() {
    $('[data-thumb]').style.cssText = `background-image:url("${s.img}");aspect-ratio:${s.px.w}/${s.px.h}`;
    $('[data-fname]').textContent = s.fileName;
    $('[data-fmeta]').textContent = `${s.px.w.toLocaleString()} × ${s.px.h.toLocaleString()} px` + (s.example ? L(' · example file', ' · fișier de exemplu') : '');
    const note = $('[data-ratio-note]');
    const real = s.px.w / s.px.h, ideal = ratioIdeal[s.ratio];
    const off = Math.abs(real - ideal) / ideal;
    if (s.ratio !== s.detected) {
      note.className = 'small warn';
      note.textContent = L(`The file looks ${ratioNames[s.detected].toLowerCase()}. As ${ratioNames[s.ratio].toLowerCase()} it would be cropped or need white margins.`, `Fișierul pare ${ratioNames[s.detected].toLowerCase()}. Ca ${ratioNames[s.ratio].toLowerCase()} ar trebui decupat sau completat cu margini albe.`);
    } else if (off > 0.03) {
      note.className = 'small warn';
      note.textContent = L(`Detected from the file, but the proportions are ${real.toFixed(2)} instead of ${ideal.toFixed(2)}: expect a small crop or margin.`, `Detectată din fișier, dar proporția e ${real.toFixed(2)} în loc de ${ideal.toFixed(2)}: va fi nevoie de o mică decupare sau margine.`);
    } else {
      note.className = 'small ok-note';
      note.textContent = L('Detected from the file.', 'Detectată din fișier.');
    }
  }

  function drawFrame() {
    $$('.cur-form .swatch').forEach((b) => b.setAttribute('aria-checked', b.dataset.frame === s.frame));
    $('[data-frame-name]').textContent = frameById(s.frame).name;
  }

  function draftProduct() {
    const limited = s.type === 'limited';
    if (s.type === 'object') {
      return {
        id: 'draft', type: 'object', artist: s.artist, img: s.photos[0]?.src || s.img, photos: s.photos.map((x) => x.src), style: s.category,
        title: { en: s.titleEn || L('Untitled', 'Fără titlu'), ro: s.titleRo || s.titleEn || 'Fără titlu' },
        maker: { en: s.maker || '—', ro: s.maker || '—' }, price: Number(s.objPrice) || 0, made: s.made, left: s.made,
        material: { en: s.matEn, ro: s.matRo || s.matEn }, dims: s.dims, careTxt: { en: s.careEn, ro: s.careRo }, dor: [...(s.dor || [])]
      };
    }
    return {
      id: 'draft', type: limited ? 'limited' : 'print', artist: s.artist, img: s.img, isNew: !limited,
      title: { en: s.titleEn || L('Untitled', 'Fără titlu'), ro: s.titleRo || s.titleEn || 'Fără titlu' },
      ratio: s.ratio, sizes: limited ? [s.edSize] : s.sizes.length ? s.sizes : [D.ratios[s.ratio].sizes[0]], defSize: s.def,
      edition: Number(s.edition) || 0, left: Number(s.edition) || 0, price: Number(s.edPrice) || 0, frameRec: s.frame, dor: [...(s.dor || [])]
    };
  }

  function preview() {
    const p = draftProduct();
    const a = artistById(p.artist);
    const neighbour = p.type === 'object'
      ? D.products.find((x) => x.type === 'object' && !x.id.startsWith('draft'))
      : D.products.find((x) => x.type === 'print' && x.artist === p.artist && !x.id.startsWith('draft')) || D.products[0];
    const tame = (h, cls) => h.replace('class="card reveal"', `class="card ${cls}"`).replace(/href="[^"]*"/, 'href="#" tabindex="-1" aria-hidden="true"').replace(/<button type="button" class="fav-btn[^]*?<\/button>/, '');
    $('[data-prev-card]').innerHTML = tame(card(p), '') + tame(card(neighbour), 'ghosted');
    if (p.type === 'object') {
      $('[data-prev-product]').innerHTML = `
        <p class="label">${L('Product page', 'Pagina produsului')}</p>
        <div class="pv-wall obj"><img src="${p.img}" alt=""></div>
        ${s.photos.length > 1 ? `<div class="pv-thumbs">${s.photos.map((x, i) => `<span class="${i ? '' : 'on'}" style="background-image:url('${x.src}')"></span>`).join('')}</div>` : ''}
        <p class="serif pv-title">${esc(t(p.title))}</p>
        <p class="muted small">${esc(s.maker || '—')}</p>
        <div class="pv-pills"><span class="pv-pill on">${money(p.price)}</span><span class="muted small">${p.made === 1 ? L('One of a kind', 'Unicat') : L(`${p.made} made by hand`, `${p.made} făcute de mână`)}</span></div>
        <p class="small muted">${esc([t(p.material), p.dims].filter(Boolean).join(' · '))}</p>`;
      hydrateArt($('[data-prev-card]'));
      return;
    }
    const fr = frameById(s.frame);
    const pills = p.type === 'limited'
      ? `<span class="pv-pill on">${sizeOf(s.edSize).label} · ${money(p.price)}</span><span class="muted small">${L(`Edition of ${p.edition}`, `Ediție de ${p.edition}`)}</span>`
      : s.sizes.length ? s.sizes.map((k) => `<span class="pv-pill ${k === s.def ? 'on' : ''}">${sizeOf(k).label}${sizeOf(k).xl ? ' <em class="xl">XL</em>' : ''}</span>`).join('') : `<span class="muted small">${L('No sizes chosen yet', 'Nicio dimensiune aleasă')}</span>`;
    $('[data-prev-product]').innerHTML = `
      <p class="label">${L('Product page opens on', 'Pagina produsului se deschide pe')}</p>
      <div class="pv-wall"><span class="pv-frame r-${s.ratio}" style="--frame:${D.features.frames ? fr.color : '#FFFFFF'}"><img src="${s.img}" alt=""></span></div>
      <p class="serif pv-title">${esc(t(p.title))}</p>
      <p class="muted small">${esc(a.name)}</p>
      <div class="pv-pills">${pills}</div>
      ${D.features.frames ? `<p class="small rec"><span class="rec-dot" style="--c:${fr.color}"></span><span>${L(`${a.name.split(' ')[0]} recommends <b>${fr.name}</b>`, `${a.name.split(' ')[0]} recomandă <b>${fr.name}</b>`)}</span></p>` : ''}`;
    hydrateArt($('[data-prev-card]'));
  }

  function setType(v) {
    // first time on objects, swap the print example for an object example (and back)
    if (v === 'object' && s.titleEn === PRINT_EXAMPLE.titleEn) Object.assign(s, OBJ_EXAMPLE);
    if (v !== 'object' && s.titleEn === OBJ_EXAMPLE.titleEn) Object.assign(s, PRINT_EXAMPLE);
    f.tEn.value = s.titleEn; f.tRo.value = s.titleRo;
    s.type = v;
    $$('.cur-form [data-for]').forEach((el) => { el.hidden = !el.dataset.for.split(' ').includes(v) || (el.dataset.feature === 'frames' && !D.features.frames); });
    $$('.cur-form .step:not([hidden]) .step-n').forEach((n, i) => { n.textContent = i + 1; });
    $('[data-intro]').textContent = v === 'object'
      ? L('Photos, maker, price and how many pieces there are. Objects have no shape, sizes or frames.', 'Fotografii, meșter, preț și câte bucăți sunt. Obiectele nu au formă, dimensiuni sau rame.')
      : L('Upload the file, choose its shape, the sizes it may be sold in and the one it opens on.', 'Încarci fișierul, alegi forma, dimensiunile în care se poate vinde și pe cea cu care se deschide.');
    drawMade();
    preview();
  }

  /* ---------- object photos and pieces ---------- */
  function drawPhotos() {
    $('[data-photos]').innerHTML = s.photos.map((x, i) => `<figure class="ph ${i ? '' : 'cover'}"><span style="background-image:url('${x.src}')"></span>
        <figcaption>${i ? `<button type="button" data-cover="${i}" aria-label="${L('Make cover', 'Fă copertă')}">★</button>` : `<b>${L('Cover', 'Copertă')}</b>`}<button type="button" data-rm="${i}" aria-label="${L('Remove photo', 'Șterge fotografia')}">×</button></figcaption></figure>`).join('') +
      (s.photos.length < 6 ? `<label class="ph add" for="ph-file"><input id="ph-file" type="file" accept="image/*" multiple><span>+<small>${L('Add photos', 'Adaugă')}</small></span></label>` : '');
    $$('[data-cover]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.cover; s.photos.unshift(...s.photos.splice(i, 1)); drawPhotos(); preview(); }));
    $$('[data-rm]').forEach((b) => b.addEventListener('click', () => { s.photos.splice(+b.dataset.rm, 1); drawPhotos(); preview(); }));
    const inp = $('#ph-file');
    if (inp) inp.addEventListener('change', () => addPhotos(inp.files));
    const add = $('.ph.add');
    if (add) {
      ['dragenter', 'dragover'].forEach((ev) => add.addEventListener(ev, (e) => { e.preventDefault(); add.classList.add('over'); }));
      ['dragleave', 'drop'].forEach((ev) => add.addEventListener(ev, (e) => { e.preventDefault(); add.classList.remove('over'); }));
      add.addEventListener('drop', (e) => addPhotos(e.dataTransfer.files));
    }
  }
  function addPhotos(list) {
    [...list].filter((x) => x.type.startsWith('image/')).slice(0, 6 - s.photos.length).forEach((file) => {
      const r = new FileReader();
      r.onload = () => { if (s.photos.length < 6) { s.photos.push({ src: r.result, name: file.name }); $('[data-photo-err]').hidden = true; drawPhotos(); preview(); } };
      r.readAsDataURL(file);
    });
  }
  function drawMade() {
    $('[data-made-out]').textContent = s.made;
    $('[data-made-note]').textContent = s.made === 1 ? L('Shown as “One of a kind”.', 'Apare ca „Unicat”.') : L(`Shown as “${s.made} left” while stock runs down.`, `Apare ca „Mai sunt ${s.made}” pe măsură ce se vând.`);
    $('[data-made="-1"]').disabled = s.made <= 1;
  }
  $$('[data-made]').forEach((b) => b.addEventListener('click', () => { s.made = Math.max(1, Math.min(99, s.made + Number(b.dataset.made))); drawMade(); preview(); }));
  [['maker', 'maker'], ['oPrice', 'objPrice'], ['matEn', 'matEn'], ['matRo', 'matRo'], ['dims', 'dims'], ['careEn', 'careEn']].forEach(([k, key]) =>
    f[k].addEventListener('input', () => { s[key] = k === 'oPrice' ? f[k].value.replace(/\D/g, '') : f[k].value; if (k === 'oPrice') f[k].value = s[key]; f[k].closest('.field').classList.remove('error'); const e = f[k].closest('.field').querySelector('.err'); if (e) e.hidden = true; preview(); }));
  f.cat.addEventListener('change', () => { s.category = f.cat.value; preview(); });

  function loadFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        s.img = r.result; s.example = false; s.fileName = file.name;
        s.px = { w: im.naturalWidth || 1, h: im.naturalHeight || 1 };
        s.detected = s.ratio = detect(s.px.w, s.px.h);
        const keys = D.ratios[s.ratio].sizes;
        s.sizes = preselect(keys);
        s.def = s.sizes.includes(keys[1]) ? keys[1] : s.sizes[0];
        s.edSize = s.def;
        $$('input[name=ratio]').forEach((x) => (x.checked = x.value === s.ratio));
        drawFile(); drawSizes(); preview();
        window.Dor.toast(L(`Detected: ${ratioNames[s.ratio].toLowerCase()}, ${s.sizes.length} size(s) pre-selected`, `Detectat: ${ratioNames[s.ratio].toLowerCase()}, ${s.sizes.length} dimensiun${s.sizes.length === 1 ? 'e' : 'i'} preselectat${s.sizes.length === 1 ? 'ă' : 'e'}`));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }

  f.file.addEventListener('change', () => loadFile(f.file.files[0]));
  const drop = $('.drop.big');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => loadFile(e.dataTransfer.files[0]));

  $$('input[name=ratio]').forEach((r) => r.addEventListener('change', () => {
    s.ratio = r.value;
    const keys = D.ratios[s.ratio].sizes;
    s.sizes = preselect(keys);
    s.def = s.sizes.includes(keys[1]) ? keys[1] : s.sizes[0];
    s.edSize = s.def;
    drawFile(); drawSizes(); preview();
  }));
  $$('input[name=type]').forEach((r) => r.addEventListener('change', () => setType(r.value)));
  const drawDorPick = () => $$('input[name=dor]').forEach((x) => { x.checked = (s.dor || []).includes(x.value); x.disabled = !x.checked && (s.dor || []).length >= 2; x.parentElement.classList.toggle('on', x.checked); x.parentElement.classList.toggle('dis', x.disabled); });
  $$('input[name=dor]').forEach((x) => x.addEventListener('change', () => { s.dor = $$('input[name=dor]').filter((y) => y.checked).map((y) => y.value); drawDorPick(); }));
  f.tEn.addEventListener('input', () => { s.titleEn = f.tEn.value; preview(); });
  f.tRo.addEventListener('input', () => { s.titleRo = f.tRo.value; preview(); });
  f.artist.addEventListener('change', () => { s.artist = f.artist.value; preview(); });
  f.edN.addEventListener('input', () => { s.edition = f.edN.value.replace(/\D/g, ''); preview(); });
  f.edP.addEventListener('input', () => { s.edPrice = f.edP.value.replace(/\D/g, ''); preview(); });
  /* Prices are entered in euro; show what the Romanian site will display. */
  const leiHint = () => $$('[data-lei-src]').forEach((inp) => {
    const n = Number(inp.value.replace(/\D/g, ''));
    inp.parentElement.querySelector('[data-lei-out]').textContent = n ? L(`Romanian site: ${leiOf(n)} lei`, `Pe site-ul în română: ${leiOf(n)} lei`) : L('Shown in lei on the Romanian site.', 'Pe site-ul în română apare în lei.');
  });
  root.addEventListener('input', (e) => { if (e.target.matches('[data-lei-src]')) leiHint(); });
  leiHint();
  f.edS.addEventListener('change', () => { s.edSize = f.edS.value; preview(); });
  $$('.cur-form .swatch').forEach((b) => b.addEventListener('click', () => { s.frame = b.dataset.frame; drawFrame(); preview(); }));

  $('[data-reset]').addEventListener('click', () => {
    s.origLong = null;
    s.dor = []; drawDorPick();
    const keepType = s.type;
    Object.assign(s, { px: { w: 3000, h: 3000 }, example: true, fileName: L('no file yet', 'încă niciun fișier'), ratio: 'square', detected: 'square', titleEn: '', titleRo: '', sizes: ['50x50'], def: '50x50', frame: 'oak', type: keepType,
      photos: [], maker: '', objPrice: '', made: 1, matEn: '', matRo: '', dims: '', careEn: '' });
    s.img = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#EFEBE4"/></svg>');
    fill(); setType(keepType); drawFile(); drawSizes(); drawFrame(); drawPhotos(); preview();  leiHint();
    $('[data-ratio-note]').textContent = L('Upload a file and the shape is detected for you.', 'Încarcă un fișier și forma se detectează singură.');
    $('[data-ratio-note]').className = 'small muted';
  });

  $('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    let bad = null;
    const need = s.type === 'object' ? [f.tEn, f.tRo, f.maker, f.oPrice] : [f.tEn, f.tRo];
    need.forEach((inp) => {
      const empty = !inp.value.trim();
      const fl = inp.closest('.field'); fl.classList.toggle('error', empty); fl.querySelector('.err').hidden = !empty;
      if (empty && !bad) bad = inp;
    });
    if (s.type === 'print' && !s.sizes.length) { $('[data-size-err]').hidden = false; bad = bad || $('[data-sizes] input'); }
    if (s.type === 'object' && !s.photos.length) { $('[data-photo-err]').hidden = false; bad = bad || $('.ph.add'); }
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const btn = $('[data-publish]');
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>${L('Publishing…', 'Se publică…')}</span>`;
    setTimeout(() => {
      const p = draftProduct();
      p.id = 'draft-' + (added.length + 1);
      if (p.type !== 'object') p.style = 'painting';
      D.products.push(p);
      added.push(p);
      btn.disabled = false; btn.innerHTML = label;
      window.Dor.toast(L(`“${t(p.title)}” added to the shop (until you leave this page)`, `„${t(p.title)}” a fost adăugată în magazin (până părăsești pagina)`));
      drawCatalogue(); drawObjects();
      $(p.type === 'object' ? '[data-objects]' : '[data-catalogue]').closest('section').scrollIntoView({ behavior: 'smooth' });
    }, 1100);
  });

  /* ---------- sizes per existing print ---------- */
  function drawCatalogue() {
    const prints = D.products.filter((p) => p.type === 'print');
    $('[data-catalogue]').innerHTML = `<thead><tr><th>${L('Print', 'Print')}</th><th>${L('Shape', 'Forma')}</th><th>${L('Sizes on sale', 'Dimensiuni de vânzare')}</th><th>${L('Photos', 'Fotografii')}</th></tr></thead><tbody>` +
      prints.map((p) => `<tr data-id="${p.id}">
        <td><span class="work-cell"><span class="wthumb" style="--ar:${D.ratios[p.ratio].ar}"><img src="${p.img}" alt=""></span><span><b>${esc(t(p.title))}</b><span class="muted small">${esc(artistById(p.artist).name)}${p.id.startsWith('draft') ? ' · <span class="new-tag">' + L('just added', 'tocmai adăugată') + '</span>' : ''}</span></span></span></td>
        <td><span class="shape">${shapeIcon(p.ratio)}${ratioNames[p.ratio]}</span></td>
        <td><div class="size-chips">${D.ratios[p.ratio].sizes.map((k) => {
          const on = p.sizes.includes(k), def = p.defSize === k;
          return `<span class="sc"><button type="button" class="chip" aria-pressed="${on}" data-toggle="${k}">${sizeOf(k).label}${sizeOf(k).xl ? ' XL' : ''}</button><button type="button" class="star ${def ? 'on' : ''}" data-def="${k}" ${on ? '' : 'disabled'} aria-label="${L('Make default', 'Fă implicită')}: ${sizeOf(k).label}" aria-pressed="${def}">★</button></span>`;
        }).join('')}</div></td><td>${shotsLine(p, 'p:' + p.id)}</td></tr>`).join('') + '</tbody>';
    $$('[data-catalogue] tr[data-id]').forEach((tr) => {
      const p = D.products.find((x) => x.id === tr.dataset.id);
      $$('[data-toggle]', tr).forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.toggle;
        if (p.sizes.includes(k)) {
          if (p.sizes.length === 1) { window.Dor.toast(L('A print needs at least one size.', 'Un print are nevoie de cel puțin o dimensiune.')); return; }
          p.sizes = p.sizes.filter((x) => x !== k);
          if (p.defSize === k) p.defSize = p.sizes[0];
        } else {
          p.sizes = D.ratios[p.ratio].sizes.filter((x) => x === k || p.sizes.includes(x));
        }
        drawCatalogue();
      }));
      $$('[data-def]', tr).forEach((b) => b.addEventListener('click', () => { p.defSize = b.dataset.def; drawCatalogue(); }));
    });
  }

  function drawObjects() {
    const objs = D.products.filter((p) => p.type === 'object');
    $('[data-objects]').innerHTML = `<thead><tr><th>${L('Object', 'Obiect')}</th><th>${L('Made', 'Făcute')}</th><th>${L('Left', 'Rămase')}</th><th class="num">${L('Price', 'Preț')}</th></tr></thead><tbody>` +
      objs.map((p) => `<tr data-oid="${p.id}">
        <td><span class="work-cell"><span class="wthumb" style="--ar:1 / 1"><img src="${p.img}" alt=""></span><span><b>${esc(t(p.title))}</b><span class="muted small">${esc(t(p.maker))}${p.id.startsWith('draft') ? ' · <span class="new-tag">' + L('just added', 'tocmai adăugat') + '</span>' : ''}</span></span></span></td>
        <td>${p.made}</td>
        <td><div class="stepper"><button type="button" data-left="-1" ${p.left <= 0 ? 'disabled' : ''} aria-label="${L('One less', 'Una mai puțin')}">${window.Dor.icons.minus}</button><output>${p.left}</output><button type="button" data-left="1" ${p.left >= p.made ? 'disabled' : ''} aria-label="${L('One more', 'Una în plus')}">${window.Dor.icons.plus}</button></div>${p.left === 0 ? ` <span class="status wait">${L('Sold out', 'Epuizat')}</span>` : ''}</td>
        <td class="num">${money(p.price)}</td></tr>`).join('') + '</tbody>';
    $$('[data-objects] tr[data-oid]').forEach((tr) => {
      const p = D.products.find((x) => x.id === tr.dataset.oid);
      $$('[data-left]', tr).forEach((b) => b.addEventListener('click', () => { p.left = Math.max(0, Math.min(p.made, p.left + Number(b.dataset.left))); drawObjects(); }));
    });
  }

  fill(); drawFile(); drawSizes(); drawFrame(); drawPhotos(); setType(s.type); drawCatalogue(); drawObjects(); leiHint();

  /* ---------- proposals from artists (sample) ---------- */
  const inbox = [
    { id: 'p1', process: ['iarna-la-fereastra-timelapse.mp4', 'iarna-la-fereastra.procreate'], file: { name: 'iarna-la-fereastra.png', w: 6000, h: 8000, mb: 61.4, profile: 'Adobe RGB (1998)' }, year: 2026, artist: 'mihai', title: { en: 'Winter at the window', ro: 'Iarna la fereastră' }, img: 'assets/art/winter-window.svg', tech: L('Digital drawing', 'Desen digital'), as: L('Print', 'Print'), sent: '2 dec 2026', story: L('The kitchen window at my grandparents’ in Bistrița, frost growing in from the corners.', 'Fereastra bucătăriei de la bunici, din Bistrița, cu gheața crescând din colțuri.') },
    { id: 'p2', src: 'original', dims: '50 × 65 cm', city: 'Cluj-Napoca', file: { name: 'IMG_2041.jpg', w: 3024, h: 4032, mb: 3.1, profile: 'sRGB IEC61966-2.1' }, year: 2025, artist: 'ana', title: { en: 'Saturday market', ro: 'Piața de sâmbătă' }, img: 'assets/art/pomegranates.svg', tech: L('Gouache on paper', 'Guașă pe hârtie'), as: L('Print or numbered edition', 'Print sau ediție numerotată'), sent: '5 dec 2026', story: L('Piața Mihai Viteazu in Cluj, early, when the stalls are still being set up.', 'Piața Mihai Viteazu din Cluj, dimineața devreme, când tarabele abia se montează.') },
    { id: 'p4', kind: 'profile', newPortrait: 'assets/art/photo-hands.svg', newShort: L('Ink and leaf gold: doors, windows and pomegranates from Muscel.', 'Tuș și foiță de aur: uși, ferestre și rodii din Muscel.'), artist: 'ioana', title: { en: 'Profile update', ro: 'Profil actualizat' }, img: 'assets/art/studio-ioana.svg', tech: L('New biography and portrait', 'Biografie și portret noi'), as: '', sent: '9 dec 2026', story: L('I draw in fine ink and leaf gold, in a room on Strada Arcului that gets the morning sun. My doors come from my grandmother’s village near Câmpulung…', 'Desenez în tuș fin și foiță de aur, într-o cameră de pe strada Arcului în care intră soarele dimineața. Ușile mele vin din satul bunicii, de lângă Câmpulung…') },
    { id: 'p3', file: { name: 'braul-bunicii.jpg', w: 4000, h: 4000, mb: 9.8, profile: L('none embedded', 'neinclus') }, year: 2026, artist: 'ioana', title: { en: 'Grandmother’s belt', ro: 'Brâul bunicii' }, img: 'assets/art/stitch.svg', tech: L('Embroidery, photographed', 'Broderie, fotografiată'), as: L('Numbered edition', 'Ediție numerotată'), sent: '8 dec 2026', story: L('My grandmother’s belt from Muscel, embroidered in the sixties. I photographed it on her kitchen table, in the light she sewed by.', 'Brâul bunicii mele din Muscel, brodat prin anii ’60. L-am fotografiat pe masa ei din bucătărie, în lumina în care cosea.') }
  ];
  const drawInbox = () => {
    const open = inbox.filter((x) => !x.done).length;
    $('[data-inbox-n]').textContent = open ? L(`${open} to answer`, `${open} de răspuns`) : L('all answered', 'toate au răspuns');
    $('[data-inbox-n]').classList.toggle('done', !open);
    $('[data-inbox]').innerHTML = (inbox.filter((x) => !x.done || x.justDone).map((x) => {
      const ar = artistById(x.artist);
      const prof = x.kind === 'profile';
      const state = x.done === 'yes' ? `<span class="status ok">${window.Dor.icons.check}${prof ? L('Published on the artist’s page', 'Publicat pe pagina artistului') : L('Accepted · now in “In progress”', 'Acceptată · acum în „În lucru”')}</span>`
        : x.done === 'no' ? `<span class="status no">${prof ? L('Sent back · the artist sees your note', 'Trimis înapoi · artistul îți vede mesajul') : L('Declined · the artist sees your note', 'Refuzată · artistul îți vede mesajul')}</span>` : '';
      return `<li class="inbox-item ${x.done ? 'is-done' : ''}">
        <span class="ib-thumb ${prof ? 'face' : ''}"><img src="${x.img}" alt=""></span>
        <div class="ib-body">
          <p class="ib-kind">${prof ? L('Profile change', 'Modificare de profil') : L('New work', 'Lucrare nouă')}${x.as ? ` · ${esc(x.as)}` : ''}</p>
          <h3>${prof ? esc(ar ? ar.name : '') : esc(t(x.title))}</h3>
          <p class="ib-meta">${prof ? '' : `<b>${esc(ar ? ar.name : '')}</b> · `}${esc(x.tech)} · ${L('sent', 'trimisă')} ${x.sent}</p>
          ${x.src === 'original' ? `<p class="src-tag">${L('Only the original', 'Doar originalul')} · ${esc(x.dims)}, ${esc(x.city)} · ${window.Dor.digitizeWay(x.dims, x.tech) === 'scan' ? L('if you accept it, Dor scans it', 'dacă o accepți, Dor o scanează') : L('if you accept it, Dor photographs it with a colour card', 'dacă o accepți, Dor o fotografiază cu card de culoare')}</p>` : ''}
          ${x.story ? `<p class="ib-story">${esc(x.story)}</p>` : `<p class="ib-story muted">${L('No story yet.', 'Fără poveste încă.')}</p>`}
          <button type="button" class="linkish ib-open" data-file="${x.id}">${prof ? L('See all changes', 'Vezi toate modificările') : L('Open the file', 'Deschide fișierul')}</button>
        </div>
        <div class="ib-foot">
          ${state || `<span class="sub-actions"><button type="button" class="btn" data-acc="${x.id}">${prof ? L('Publish', 'Publică') : L('Accept', 'Acceptă')}</button><button type="button" class="btn ghost" data-dec="${x.id}">${prof ? L('Ask for a change', 'Cere o modificare') : L('Decline', 'Refuză')}</button></span>
          <span class="sub-ask" data-why="${x.id}" hidden><label for="why-${x.id}">${L('A few words for the artist', 'Câteva cuvinte pentru artist')}</label><textarea id="why-${x.id}" rows="3" placeholder="${L('What you liked, and why not now.', 'Ce ți-a plăcut și de ce nu acum.')}"></textarea><button type="button" class="btn ghost" data-dec-send="${x.id}">${prof ? L('Send', 'Trimite') : L('Send and decline', 'Trimite și refuză')}</button></span>`}
        </div>
      </li>`;
    }).join('')) || `<li class="muted">${L('Nothing new from artists. You are up to date.', 'Nimic nou de la artiști. Ești la zi.')}</li>`;
    inbox.forEach((x) => { if (x.done) x.justDone = false; });
  };
  $('[data-inbox]').addEventListener('click', (e) => {
    const acc = e.target.closest('[data-acc]'), dec = e.target.closest('[data-dec]'), send = e.target.closest('[data-dec-send]');
    const of = e.target.closest('[data-file]');
    if (of) openReview(inbox.find((y) => y.id === of.dataset.file), of);
    if (acc) {
      const x = inbox.find((y) => y.id === acc.dataset.acc);
      x.done = 'yes'; x.justDone = true; drawInbox();
      if (x.kind === 'profile') { window.Dor.toast(L('Published.', 'Publicat.')); return; }
      const w = { id: 'w' + (wip.length + 1), title: x.title, artist: x.artist, img: x.img, file: x.src === 'original' ? null : x.file, needsScan: x.src === 'original', way: x.src === 'original' ? window.Dor.digitizeWay(x.dims, x.tech) : null, tech: x.tech, dims: x.dims, city: x.city, story: x.story, step: x.src === 'original' ? 'scan' : 'sheet', accepted: '10 dec', fresh: true };
      wip.unshift(w); drawWip();
      window.Dor.toast(L('Accepted. It is now in “In progress”, and the artist sees it in their Studio.', 'Acceptată. E acum în „În lucru”, iar artistul o vede în Studio.'));
      $(`[data-wrow="${w.id}"]`).scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (dec) { const box = $(`[data-why="${dec.dataset.dec}"]`); box.hidden = false; box.querySelector('textarea').focus(); }
    if (send) {
      const ta = $(`#why-${send.dataset.decSend}`);
      if (!ta.value.trim()) { ta.focus(); window.Dor.toast(L('Write a few words first: the artist will read them.', 'Scrie întâi câteva cuvinte: artistul le va citi.')); return; }
      const gone = inbox.find((y) => y.id === send.dataset.decSend); gone.done = 'no'; gone.justDone = true; drawInbox();
      if (gone.kind === 'profile') { window.Dor.toast(L('Sent back to the artist with your note.', 'Trimis înapoi artistului, cu mesajul tău.')); return; }
      window.Dor.toast(L('Declined. The artist sees your note in their Studio.', 'Refuzată. Artistul îți vede mesajul în Studio.'));
    }
  });
  /* Review window: everything the curator needs to decide on one proposal */
  const rv = document.createElement('dialog');
  rv.className = 'rv';
  document.body.appendChild(rv);
  let rvFrom = null;
  const pxDpi = (f, k) => { const z = sizeOf(k); return Math.round(Math.min(f.w / (z.w / 2.54), f.h / (z.h / 2.54))); };
  // Tick or exclamation beside the file's pixels and colour profile in the review window.
  const ICON_OK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.5 8.3l2.3 2.3 4.7-4.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_WARN = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M8 4v5" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><circle cx="8" cy="11.8" r="1.1" fill="#fff"/></svg>';
  const chk = (cls, ic, words) => `<span class="file-chk ${cls}">${ic}<span>${words}</span></span>`;
  const pxCheck = (x, f, sizes) => {
    if (x.src === 'original') return chk('na', '', L('only a preview photo; the real file comes from Dor', 'doar o fotografie de previzualizare; fișierul real îl face Dor'));
    const good = sizes.filter((k) => pxDpi(f, k) >= 240);
    if (good.length === sizes.length) return chk('ok', ICON_OK, L('enough for every size', 'ajunge pentru toate formatele'));
    if (good.length) return chk('mid', ICON_WARN, L(`sharp only up to ${sizeOf(good.at(-1)).label}`, `clar doar până la ${sizeOf(good.at(-1)).label}`));
    if (pxDpi(f, sizes[0]) >= 150) return chk('mid', ICON_WARN, L(`not sharp at any size; check the test print at ${sizeOf(sizes[0]).label}`, `nu e clar la niciun format; verifică printul de test la ${sizeOf(sizes[0]).label}`));
    return chk('bad', ICON_WARN, L(`too small, even for ${sizeOf(sizes[0]).label}`, `prea mic, chiar și pentru ${sizeOf(sizes[0]).label}`));
  };
  const processCheck = (x) => {
    const files = x.process || [];
    const noAi = chk('ok', ICON_OK, L('the artist confirmed: no AI image generators', 'artistul a confirmat: fără generatoare de imagini AI'));
    if (files.length) return `${files.map(esc).join(' · ')}${noAi}`;
    if (x.src !== 'original' && /digit/i.test(x.tech)) return `${L('No process files', 'Fără fișiere de proces')}${chk('mid', ICON_WARN, L('digital work: ask for a time-lapse or the file with layers before accepting', 'lucrare digitală: cere un time-lapse sau fișierul cu straturi înainte s-o accepți'))}${noAi}`;
    return `${L('No process files', 'Fără fișiere de proces')}${noAi}`;
  };
  const profileCheck = (f) => (/adobe rgb|srgb/i.test(f.profile)
    ? chk('ok', ICON_OK, L('embedded', 'inclus'))
    : chk('mid', ICON_WARN, L('missing: colours may shift; ask the artist for the file with its profile', 'lipsește: culorile pot ieși altfel; cere artistului fișierul cu profil')));
  const quality = (d) => (d >= 240 ? ['ok', L('Sharp', 'Clar')] : d >= 150 ? ['mid', L('Check the test print', 'Verifică printul de test')] : ['bad', L('Too small', 'Prea mică')]);
  const openReview = (x, from) => {
    rvFrom = from;
    const ar = artistById(x.artist);
    const prof = x.kind === 'profile';
    const others = D.products.filter((p) => p.artist === x.artist).slice(0, 4);
    const actions = x.done ? '' : `<div class="sub-actions"><button type="button" class="btn" data-rv-acc="${x.id}">${prof ? L('Publish', 'Publică') : L('Accept', 'Acceptă')}</button><button type="button" class="btn ghost" data-rv-dec="${x.id}">${prof ? L('Ask for a change', 'Cere o modificare') : L('Decline', 'Refuză')}</button></div>`;
    let main;
    if (prof) {
      main = `<div class="rv-compare">
        <section><p class="ib-kind">${L('On the site now', 'Acum pe site')}</p><span class="ib-thumb face big"><img src="${ar.portrait}" alt=""></span><p class="pv-short">${esc(t(ar.short))}</p><p class="pv-bio">${esc(t(ar.bio))}</p></section>
        <section class="is-new"><p class="ib-kind">${L('Proposed', 'Propus')} <span class="chg">${L('portrait, one line and biography changed', 'portret, rând scurt și biografie modificate')}</span></p><span class="ib-thumb face big"><img src="${x.newPortrait}" alt=""></span><p class="pv-short">${esc(x.newShort)}</p><p class="pv-bio">${esc(x.story.replace('…', '.'))} ${L('Her pomegranates come from a stall in Obor market she passes every morning.', 'Rodiile vin de la o tarabă din Piața Obor, pe lângă care trece în fiecare dimineață.')}</p></section>
      </div>`;
    } else {
      const f = x.file;
      const ratio = detect(f.w, f.h);
      const sizes = D.ratios[ratio].sizes;
      main = `<div class="rv-main">
        <div class="rv-view">
          <div class="rv-stage" data-rv-stage><img src="${x.img}" alt="${esc(t(x.title))}"></div>
          <div class="seg rv-seg" role="radiogroup" aria-label="${L('Zoom', 'Mărire')}"><label><input type="radio" name="rvz" value="fit" checked><span>${L('Whole work', 'Lucrarea întreagă')}</span></label><label><input type="radio" name="rvz" value="full"><span>${L('Actual pixels', 'Pixeli reali (100%)')}</span></label></div>
        </div>
        <aside class="rv-side">
          <section><h3 class="h-small">${L('The story', 'Povestea')}</h3><p class="rv-story">${esc(x.story)}</p></section>
          <section><h3 class="h-small">${L('About the work', 'Despre lucrare')}</h3><dl class="doc-dl"><dt>${L('Technique', 'Tehnica')}</dt><dd>${esc(x.tech)}</dd><dt>${L('Year', 'Anul')}</dt><dd>${x.year}</dd><dt>${L('Sees it as', 'O vede ca')}</dt><dd>${esc(x.as)}</dd><dt>${L('How it was made', 'Cum a fost făcută')}</dt><dd>${processCheck(x)}</dd></dl></section>
          <section><h3 class="h-small">${L('The file', 'Fișierul')}</h3><dl class="doc-dl"><dt>${L('Name', 'Nume')}</dt><dd>${esc(f.name)}</dd><dt>${L('Pixels', 'Pixeli')}</dt><dd>${f.w.toLocaleString(LANG === 'ro' ? 'ro-RO' : 'en-GB')} × ${f.h.toLocaleString(LANG === 'ro' ? 'ro-RO' : 'en-GB')} · ${ratioNames[ratio]}${pxCheck(x, f, sizes)}</dd><dt>${L('Size', 'Mărime')}</dt><dd>${f.mb.toLocaleString(LANG === 'ro' ? 'ro-RO' : 'en-GB')} MB</dd><dt>${L('Colour profile', 'Profil de culoare')}</dt><dd>${esc(f.profile)}${x.src === 'original' ? '' : profileCheck(f)}</dd></dl></section>
          ${x.src === 'original' ? `<section><h3 class="h-small">${L('Print quality by size', 'Calitatea de tipar pe formate')}</h3><p class="src-tag">${L(`This is a photo sent for a first look. ${ar.name.split(' ')[0]} has only the original (${x.dims}, in ${x.city}); print quality is known once Dor has ${window.Dor.digitizeWay(x.dims, x.tech) === 'scan' ? 'scanned' : 'photographed'} it.`, `Aceasta e o fotografie trimisă pentru o primă privire. ${ar.name.split(' ')[0]} are doar originalul (${x.dims}, în ${x.city}); calitatea de tipar se vede după ce Dor o ${window.Dor.digitizeWay(x.dims, x.tech) === 'scan' ? 'scanează' : 'fotografiază'}.`)}</p></section>` : `<section><h3 class="h-small">${L('Print quality by size', 'Calitatea de tipar pe formate')}</h3><ul class="rv-sizes">${sizes.map((k) => { const d = pxDpi(f, k); const [c, tx] = quality(d); return `<li><span>${sizeOf(k).label}</span><span class="dpi ${c}">${d} dpi · ${tx}</span></li>`; }).join('')}</ul></section>`}
          ${others.length ? `<section><h3 class="h-small">${L(`Already on Dor by ${ar.name.split(' ')[0]}`, `Deja pe Dor de la ${ar.name.split(' ')[0]}`)}</h3><div class="rv-others">${others.map((p) => `<a href="${href('product.html?id=' + p.id)}" title="${esc(t(p.title))}"><img src="${p.img}" alt="${esc(t(p.title))}"></a>`).join('')}</div></section>` : ''}
        </aside>
      </div>`;
    }
    rv.innerHTML = `
      <div class="rv-top"><div><p class="ib-kind">${prof ? L('Profile change', 'Modificare de profil') : L('New work', 'Lucrare nouă')}</p><h2>${prof ? esc(ar.name) : esc(t(x.title))}</h2><p class="ib-meta">${prof ? '' : `<b>${esc(ar.name)}</b> · `}${L('sent', 'trimisă')} ${x.sent}</p></div><button type="button" class="pv-close" data-rv-close aria-label="${L('Close', 'Închide')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      ${main}
      <div class="rv-foot">${prof ? '' : `<button type="button" class="linkish" data-rv-dl>${L('Download the original file', 'Descarcă fișierul original')}</button>`}${actions}</div>`;
    rv.showModal();
    rv.querySelector('[data-rv-close]').focus();
  };
  rv.addEventListener('close', () => { if (rvFrom && document.body.contains(rvFrom)) rvFrom.focus(); });
  rv.addEventListener('click', (e) => {
    if (e.target === rv || e.target.closest('[data-rv-close]')) rv.close();
    if (e.target.closest('[data-rv-dl]')) window.Dor.toast(L('Prototype: the original file would download here.', 'Prototip: aici s-ar descărca fișierul original.'));
    const a = e.target.closest('[data-rv-acc]'), d = e.target.closest('[data-rv-dec]');
    if (a) { rv.close(); $(`[data-acc="${a.dataset.rvAcc}"]`).click(); }
    if (d) { rv.close(); $(`[data-dec="${d.dataset.rvDec}"]`).click(); }
  });
  rv.addEventListener('change', (e) => {
    if (e.target.name !== 'rvz') return;
    const st = rv.querySelector('[data-rv-stage]');
    st.classList.toggle('full', e.target.value === 'full');
    requestAnimationFrame(() => { st.scrollLeft = (st.scrollWidth - st.clientWidth) / 2; st.scrollTop = (st.scrollHeight - st.clientHeight) * 0.6; });
  });
  /* drag to move around the work at actual pixels */
  let drag = null;
  rv.addEventListener('pointerdown', (e) => { const st = e.target.closest('.rv-stage.full'); if (!st) return; drag = { st, x: e.clientX, y: e.clientY, l: st.scrollLeft, t: st.scrollTop }; st.setPointerCapture(e.pointerId); st.style.cursor = 'grabbing'; e.preventDefault(); });
  rv.addEventListener('pointermove', (e) => { if (!drag) return; drag.st.scrollLeft = drag.l - (e.clientX - drag.x); drag.st.scrollTop = drag.t - (e.clientY - drag.y); });
  rv.addEventListener('pointerup', () => { if (drag) { drag.st.style.cursor = ''; drag = null; } });

  drawInbox();

  /* ---------- photos on the site for a print (gallery after the artwork and the room view) ---------- */
  s.shots = [];
  const readImages = (list, max, add) => [...list].filter((x) => x.type.startsWith('image/')).slice(0, max).forEach((file) => { const r = new FileReader(); r.onload = () => add(r.result); r.readAsDataURL(file); });
  const drawShots = () => {
    $('[data-shots]').innerHTML = s.shots.map((src, i) => `<figure class="ph"><span style="background-image:url('${src}')"></span><figcaption><b>${L('Image', 'Imaginea')} ${i + 3}</b><button type="button" data-shot-rm="${i}" aria-label="${L('Remove photo', 'Scoate fotografia')} ${i + 1}">×</button></figcaption></figure>`).join('') +
      (s.shots.length < 6 ? `<label class="ph add" for="sh-file"><input id="sh-file" type="file" accept="image/*" multiple><span>+<small>${L('Add photos', 'Adaugă')}</small></span></label>` : '');
    const inp = $('#sh-file');
    if (inp) inp.addEventListener('change', () => readImages(inp.files, 6 - s.shots.length, (src) => { if (s.shots.length < 6) { s.shots.push(src); drawShots(); } }));
  };
  $('[data-shots]').addEventListener('click', (e) => { const b = e.target.closest('[data-shot-rm]'); if (b) { s.shots.splice(+b.dataset.shotRm, 1); drawShots(); } });
  $('[data-reset]').addEventListener('click', () => { s.shots = []; drawShots(); });
  drawShots();
  function shotsLine(p, key) { return `<span class="shots-line small">${L('Photos on the site', 'Fotografii pe site')}: <b>${(p.shots || []).length}</b> · <label class="linkish"><input type="file" accept="image/*" multiple class="sr" data-add-shots="${key}">${L('add', 'adaugă')}</label></span>`; }

  /* ---------- in progress: accepted works on their way to the site ---------- */
  const STEPS_OBJ = [['sheet', L('Object page', 'Fișa obiectului')], ['ready', L('Launch', 'Lansarea')]];
  const STEPS = [['scan', L('The original to a file', 'Originalul în fișier')], ['sheet', L('Product page', 'Fișa lucrării')], ['photos', L('Test print', 'Printul de test')], ['artist', L('Artist approves', 'Aprobarea artistului')], ['shots', L('Photos on the site', 'Fotografii pe site')], ['ready', L('Launch', 'Lansarea')]];
  const MIN_SHOTS = 2; // photos a print needs on its page before it can go live
  const hasShots = (w) => !!(w.product && (w.product.shots || []).length >= MIN_SHOTS);
  const wip = [
    { id: 'w3', title: { en: 'Sunday table', ro: 'Masa de duminică' }, artist: 'ana', img: 'assets/art/bread.svg', step: 'ready', accepted: '14 nov',
      product: { id: 'wip-sunday', type: 'print', artist: 'ana', img: 'assets/art/bread.svg', isNew: true, shots: ['assets/art/photo-wall.svg', 'assets/art/photo-home.svg'], style: 'painting', title: { en: 'Sunday table', ro: 'Masa de duminică' }, ratio: 'portrait', sizes: ['a4', '30x40', '50x70'], defSize: '50x70', frameRec: 'oak', story: { en: 'Bread, salt and the good tablecloth: Sunday at my grandmother’s.', ro: 'Pâine, sare și fața de masă cea bună: duminica la bunica.' } } },
    { id: 'w2', title: { en: 'Well in the valley', ro: 'Fântâna din vale' }, artist: 'mihai', img: 'assets/art/plain.svg', step: 'artist', accepted: '28 oct', sent: '9 dec',
      product: { id: 'wip-well', type: 'print', artist: 'mihai', img: 'assets/art/plain.svg', isNew: true, style: 'painting', title: { en: 'Well in the valley', ro: 'Fântâna din vale' }, ratio: 'portrait', sizes: ['a4', '30x40', '50x70', '70x100'], defSize: '50x70', frameRec: 'oak', shots: [] } },
    { id: 'w1', title: { en: 'Plain in July', ro: 'Câmpie în iulie' }, artist: 'radu', img: 'assets/art/haystacks.svg', step: 'photos', accepted: '2 dec',
      product: { id: 'wip-plain-july', type: 'print', artist: 'radu', img: 'assets/art/haystacks.svg', isNew: true, style: 'painting', title: { en: 'Plain in July', ro: 'Câmpie în iulie' }, ratio: 'portrait', sizes: ['a4', '30x40', '50x70'], defSize: '50x70', frameRec: 'walnut', shots: [] } }
  ];
  let wipFor = null;
  const first = (id) => (artistById(id) ? artistById(id).name.split(' ')[0] : '');
  /* what each artist chose in their Studio: see the preview every time, only for numbered editions, or never */
  const previewPref = { mihai: 'always', ana: 'never', radu: 'editions', ioana: 'always' };
  const prefLabel = { always: L('wants every preview', 'vrea fiecare previzualizare'), editions: L('wants previews for editions only', 'vrea previzualizare doar la ediții'), never: L('does not need previews', 'nu cere previzualizare') };
  const needsApproval = (w) => { const pr = previewPref[w.artist] || 'always'; return pr === 'always' || (pr === 'editions' && w.kind === 'limited'); };
  /* a test print is required for an artist's first work and for numbered editions; otherwise the curator may skip it */
  const testRequired = (w) => w.kind === 'limited' || !D.products.some((p) => p.artist === w.artist && !String(p.id).startsWith('wip-'));
  const stepsFor = (w) => (w.kind === 'object' ? STEPS_OBJ : STEPS.filter(([k]) => (k !== 'scan' || w.needsScan) && (k !== 'photos' || !w.skipTest) && (k !== 'artist' || needsApproval(w))));
  const next = (w) => {
    const ks = stepsFor(w).map(([k]) => k);
    let i = ks.indexOf(w.step) + 1;
    if (ks[i] === 'shots' && hasShots(w)) i += 1;
    w.step = ks[i] || 'ready';
    if (w.step === 'artist') { w.sent = '10 dec'; w.change = null; }
  };
  const whoOf = (w) => (w.kind === 'object' ? (w.maker || L('Object', 'Obiect')) : artistById(w.artist) ? artistById(w.artist).name : '');
  const blankArt = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 104 124"><rect width="104" height="124" fill="#EFEBE4"/><path d="M24 104V62a28 28 0 0 1 56 0v42" fill="none" stroke="#B9AFA2" stroke-width="3"/></svg>');
  const wipAction = (w) => {
    const a = first(w.artist);
    switch (w.step) {
      case 'scan': return (w.way || 'scan') === 'scan'
        ? `<span class="wip-next">${L(`Next: scan the original (${esc(w.dims)}, flat and up to A3) at 600 dpi with a colour card. It travels insured from ${esc(w.city)} and goes back to ${a}. Upload the master file here (TIFF).`, `Urmează: scanezi originalul (${esc(w.dims)}, plat și până la A3) la 600 dpi, cu card de culoare. Ajunge asigurat din ${esc(w.city)} și se întoarce la ${a}. Încarci aici fișierul master (TIFF).`)}</span><span class="sub-actions"><label class="btn"><input type="file" accept="image/*,.tif,.tiff" class="sr" data-w-scan="${w.id}">${L('Upload the scanned file', 'Încarcă fișierul scanat')}</label><button type="button" class="linkish" data-w-pickup="${w.id}">${L('Arrange the courier', 'Comandă curierul')}</button><button type="button" class="linkish" data-w-way="${w.id}">${L('No scanner nearby? Photograph it instead', 'Nu e scaner în apropiere? O fotografiezi')}</button></span>`
        : `<span class="wip-next">${L(`Next: the original (${esc(w.dims)}) is photographed with a colour card where it is, in ${esc(w.city)}: at ${a}'s studio or by a partner in that city. It does not travel. Upload the master file here (TIFF).`, `Urmează: originalul (${esc(w.dims)}) se fotografiază cu card de culoare acolo unde e, în ${esc(w.city)}: la ${a} în atelier sau la un partener din oraș. Nu călătorește. Încarci aici fișierul master (TIFF).`)}</span><span class="sub-actions"><label class="btn"><input type="file" accept="image/*,.tif,.tiff" class="sr" data-w-scan="${w.id}">${L('Upload the photographed file', 'Încarcă fișierul fotografiat')}</label><button type="button" class="linkish" data-w-photog="${w.id}">${L('Book the photographer', 'Programează fotograful')}</button>${window.Dor.digitizeWay(w.dims, w.tech) === 'scan' ? `<button type="button" class="linkish" data-w-way="${w.id}">${L('Scan it instead', 'O scanezi')}</button>` : ''}</span>`;
      case 'sheet': return `<span class="wip-next">${w.unsaved ? L('New, not saved yet', 'Nouă, încă nesalvată') : L('Next: fill in its product page', 'Urmează: completezi fișa lucrării')}</span><button type="button" class="btn" data-w-sheet="${w.id}">${L('Fill in the page', 'Completează fișa')}</button>`;
      case 'photos': return `<span class="wip-next">${L('Next: send it to the print studio, then upload two photos of the test print (whole and close-up)', 'Urmează: o trimiți la tipografie, apoi încarci două fotografii ale printului de test (întreg și detaliu)')}${testRequired(w) ? `<span class="muted small"> · ${w.kind === 'limited' ? L('required for numbered editions', 'obligatoriu la edițiile numerotate') : L('required for the artist’s first work', 'obligatoriu la prima lucrare a artistului')}</span>` : ''}</span><span class="sub-actions"><label class="btn"><input type="file" accept="image/*" multiple class="sr" data-w-photos="${w.id}">${L('Upload the photos', 'Încarcă fotografiile')}</label>${testRequired(w) ? '' : `<button type="button" class="linkish" data-w-skiptest="${w.id}">${L('Skip the test print', 'Sar peste printul de test')}</button>`}</span>`;
      case 'artist': return `<span class="wip-next">${w.change ? `<span class="status act">${L(`${a} asked for a change`, `${a} a cerut o modificare`)}</span> „${esc(w.change)}”` : L(`Waiting for ${a} to approve the preview · sent ${w.sent}`, `Așteaptă ca ${a} să aprobe previzualizarea · trimisă ${w.sent}`)}</span><span class="sub-actions"><button type="button" class="linkish" data-w-remind="${w.id}">${L('Send a reminder', 'Trimite un memento')}</button><button type="button" class="linkish proto" data-w-approve="${w.id}">${L('Prototype: artist approves', 'Prototip: artistul aprobă')}</button></span>`;
      case 'shots': return `<span class="wip-next">${L(`Next: upload at least ${MIN_SHOTS} photos for the work’s page (on a wall, a close-up). It cannot go live without them.`, `Urmează: încarci cel puțin ${MIN_SHOTS} fotografii pentru pagina lucrării (pe perete, un detaliu). Fără ele nu poate apărea pe site.`)}</span><span class="sub-actions"><label class="btn"><input type="file" accept="image/*" multiple class="sr" data-add-shots="w:${w.id}">${L('Upload the photos', 'Încarcă fotografiile')}</label><span class="muted small">${((w.product && w.product.shots) || []).length} / ${MIN_SHOTS}</span></span>`;
      case 'ready': return w.picking
        ? `<span class="wip-next">${L('Launch on', 'Lansează pe')}</span><span class="sub-actions"><input type="date" id="wd-${w.id}" value="2026-12-15" min="2026-12-11" aria-label="${L('Launch date', 'Data lansării')}"><button type="button" class="btn" data-w-sched-ok="${w.id}">${L('Schedule', 'Programează')}</button><button type="button" class="linkish" data-w-sched-no="${w.id}">${L('Cancel', 'Renunță')}</button></span>`
        : `<span class="wip-next">${L('Everything is ready', 'Totul e gata')}</span><span class="sub-actions"><button type="button" class="btn" data-w-live="${w.id}">${L('Publish now', 'Publică acum')}</button><button type="button" class="btn ghost" data-w-sched="${w.id}">${L('Schedule', 'Programează')}</button></span>`;
      case 'scheduled': return `<span class="status wait">${L(`Goes live on ${w.on}`, `Apare pe site pe ${w.on}`)}</span><button type="button" class="linkish" data-w-unsched="${w.id}">${L('Cancel the date', 'Anulează data')}</button>`;
      default: return `<span class="status ok">${window.Dor.icons.check}${w.kind === 'object' ? L('On the site since 10 Dec', 'Pe site din 10 dec') : L('On the site since 10 Dec · the artist was told', 'Pe site din 10 dec · artistul a fost anunțat')}</span>`;
    }
  };
  const drawWip = () => {
    const open = wip.filter((w) => w.step !== 'live').length;
    $('[data-wip-n]').textContent = open ? L(`${open} in progress`, `${open} în lucru`) : L('nothing waiting', 'nimic în așteptare');
    $('[data-wip]').innerHTML = wip.map((w) => {
      const ST = stepsFor(w);
      const at = w.step === 'live' || w.step === 'scheduled' ? ST.length : ST.findIndex(([k]) => k === w.step);
      return `<li class="wip-row ${w.fresh ? 'fresh' : ''} ${w.step === 'live' ? 'is-live' : ''}" data-wrow="${w.id}">
        <span class="ib-thumb"><img src="${w.img || blankArt}" alt=""></span>
        <div class="wip-who"><h3>${t(w.title) ? esc(t(w.title)) : `<span class="muted">${L('Untitled yet', 'Fără titlu încă')}</span>`}</h3><p class="ib-meta">${whoOf(w) ? `<b>${esc(whoOf(w))}</b> · ` : ''}${w.manual ? L('added', 'adăugată') : L('accepted', 'acceptată')} ${w.accepted}</p>${w.kind !== 'object' && w.artist ? `<p class="muted small">${esc(first(w.artist))} ${prefLabel[previewPref[w.artist] || 'always']}</p>` : ''}</div>
        <ol class="wip-steps ${ST.length === 2 ? 'two' : ''}" style="--n:${ST.length}" aria-label="${L('Progress', 'Progres')}">${ST.map(([k, lbl], i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}" ${i === at ? 'aria-current="step"' : ''}><i aria-hidden="true">${i < at ? '✓' : i + 1}</i><span>${lbl}</span></li>`).join('')}</ol>
        <div class="wip-act">${wipAction(w)}${w.product && w.kind !== 'object' && ['ready', 'scheduled', 'live'].includes(w.step) ? shotsLine(w.product, 'w:' + w.id) : ''}</div>
      </li>`;
    }).join('') || `<li class="muted">${L('Nothing in progress. Accept a work above, or add one yourself.', 'Nimic în lucru. Acceptă o lucrare de mai sus sau adaugă una tu.')}</li>`;
    wip.forEach((w) => { w.fresh = false; });
  };
  const launch = (w) => {
    if (w.product && !D.products.includes(w.product)) { D.products.push(w.product); added.push(w.product); drawCatalogue(); drawObjects(); }
  };
  const sheet = $('[data-sheet]');
  const endSheet = (saved) => {
    const w = wipFor;
    wipFor = null; sheet.hidden = true;
    if (w && w.unsaved && !saved) { wip.splice(wip.indexOf(w), 1); drawWip(); }
    return w;
  };
  const startSheet = (w) => {
    $('[data-reset]').click();
    wipFor = w;
    s.origLong = w.needsScan && w.dims ? Math.max(...(w.dims.match(/\d+([.,]\d+)?/g) || []).map((n) => parseFloat(n.replace(',', '.')))) || null : null;
    setType(w.kind === 'object' ? 'object' : w.kind === 'limited' ? 'limited' : 'print');
    if (w.file) {
      Object.assign(s, { img: w.img, example: false, fileName: w.file.name, px: { w: w.file.w, h: w.file.h } });
      s.detected = s.ratio = detect(s.px.w, s.px.h);
      const keys = D.ratios[s.ratio].sizes;
      s.sizes = preselect(keys);
      s.def = s.sizes.includes(keys[1]) ? keys[1] : s.sizes[0];
      $$('input[name=ratio]').forEach((x) => (x.checked = x.value === s.ratio));
    }
    f.tEn.value = w.title.en; f.tRo.value = w.title.ro;
    s.titleEn = w.title.en; s.titleRo = w.title.ro;
    if (w.artist) { f.artist.value = w.artist; s.artist = w.artist; }
    s.shots = w.product && w.product.shots ? [...w.product.shots] : []; drawShots();
    s.dor = w.product && w.product.dor ? [...w.product.dor] : []; drawDorPick();
    drawFile(); drawSizes(); preview();
    $('[data-sheet-title]').textContent = t(w.title) ? `„${t(w.title)}”${whoOf(w) ? ' · ' + whoOf(w) : ''}` : L('New work or object', 'Lucrare sau obiect nou');
    sheet.hidden = false;
    sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => (w.unsaved ? $('input[name=type]:checked') : f.tRo).focus({ preventScroll: true }), 500);
  };
  $('[data-w-cancel]').addEventListener('click', () => { const w = endSheet(false); const row = w && $(`[data-wrow="${w.id}"]`); (row || $('.cur-wip')).scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  $('[data-w-new]').addEventListener('click', () => {
    const w = { id: 'n' + (wip.length + 1), title: { en: '', ro: '' }, step: 'sheet', accepted: '10 dec', manual: true, unsaved: true, fresh: true };
    wip.unshift(w); drawWip(); startSheet(w);
  });
  /* saving the form for a work in progress keeps it off the shop until launch */
  $('[data-form]').addEventListener('submit', (e) => {
    if (!wipFor) return;
    e.stopImmediatePropagation(); e.preventDefault();
    let bad = null;
    const need = s.type === 'object' ? [f.tEn, f.tRo, f.maker, f.oPrice] : [f.tEn, f.tRo];
    need.forEach((inp) => { const empty = !inp.value.trim(); const fl = inp.closest('.field'); fl.classList.toggle('error', empty); fl.querySelector('.err').hidden = !empty; if (empty && !bad) bad = inp; });
    if (s.type !== 'object' && !s.sizes.length) { $('[data-size-err]').hidden = false; bad = bad || $('[data-sizes] input'); }
    if (s.type === 'object' && !s.photos.length) { $('[data-photo-err]').hidden = false; bad = bad || $('.ph.add'); }
    if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const w = wipFor;
    const obj = s.type === 'object';
    w.product = Object.assign(draftProduct(), { id: 'wip-' + w.id }, obj ? {} : { style: 'painting', story: w.story ? { en: w.story, ro: w.story } : undefined });
    if (!obj) w.product.shots = [...s.shots];
    w.kind = obj ? 'object' : s.type;
    w.title = { en: f.tEn.value.trim(), ro: f.tRo.value.trim() };
    w.img = w.product.img;
    if (obj) w.maker = f.maker.value.trim(); else w.artist = s.artist;
    w.unsaved = false;
    w.step = 'sheet'; next(w);
    endSheet(true); $('[data-reset]').click();
    drawWip();
    window.Dor.toast(obj ? L('Saved. The object is ready to launch.', 'Salvat. Obiectul e gata de lansare.') : L('Page saved. Next: the test print.', 'Fișa e salvată. Urmează printul de test.'));
    $(`[data-wrow="${w.id}"]`).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, true);
  $('[data-wip]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = Object.keys(b.dataset).find((x) => x.startsWith('w'));
    if (!k) return;
    const w = wip.find((y) => y.id === b.dataset[k]);
    const a = first(w.artist);
    if (k === 'wSheet') return startSheet(w);
    if (k === 'wWay') { w.way = w.way === 'photo' ? 'scan' : 'photo'; window.Dor.toast(w.way === 'photo' ? L('Switched to a reproduction photo. Check the pixels when the file comes in.', 'Ai trecut la fotografie de reproducere. Verifică pixelii când vine fișierul.') : L('Switched back to a scan.', 'Ai revenit la scanare.')); }
    if (k === 'wPhotog') window.Dor.toast(L(`Prototype: the photographer is booked for a visit to ${a} in ${w.city}, with lights and a colour card.`, `Prototip: fotograful e programat la ${a}, în ${w.city}, cu lumini și card de culoare.`));
    if (k === 'wPickup') window.Dor.toast(L(`Prototype: an insured pickup from ${w.city} to the print studio, and back to ${a} after the scan.`, `Prototip: ridicare asigurată din ${w.city} spre tipografie și înapoi la ${a} după scanare.`));
    if (k === 'wSkiptest') { w.skipTest = true; w.step = 'sheet'; next(w); window.Dor.toast(L('Test print skipped.', 'Printul de test a fost sărit.')); }
    if (k === 'wRemind') window.Dor.toast(L(`Reminder sent to ${a}.`, `Memento trimis lui ${a}.`));
    if (k === 'wApprove') { next(w); window.Dor.toast(L(`${a} approved the preview.${hasShots(w) ? ' Ready to launch.' : ' Next: the photos for the site.'}`, `${a} a aprobat previzualizarea.${hasShots(w) ? ' Gata de lansare.' : ' Urmează fotografiile pentru site.'}`)); }
    if ((k === 'wLive' || k === 'wSched' || k === 'wSchedOk') && w.kind !== 'object' && !hasShots(w)) { w.step = 'shots'; w.picking = false; drawWip(); window.Dor.toast(L(`Add at least ${MIN_SHOTS} photos for the site first.`, `Adaugă întâi cel puțin ${MIN_SHOTS} fotografii pentru site.`)); return; }
    if (k === 'wLive') { w.step = 'live'; launch(w); window.Dor.toast(w.kind === 'object' ? L(`“${t(w.title)}” is on the site.`, `„${t(w.title)}” e pe site.`) : L(`“${t(w.title)}” is on the site. ${a} was told.`, `„${t(w.title)}” e pe site. ${a} a fost anunțat.`)); }
    if (k === 'wSched') w.picking = true;
    if (k === 'wSchedNo') w.picking = false;
    if (k === 'wSchedOk') {
      const v = $(`#wd-${w.id}`).value;
      if (!v) return;
      const [y, m, d] = v.split('-').map(Number);
      w.on = `${d} ${(LANG === 'ro' ? ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])[m - 1]} ${y}`;
      w.picking = false; w.step = 'scheduled';
      window.Dor.toast(w.kind === 'object' ? L(`Scheduled for ${w.on}.`, `Programat pe ${w.on}.`) : L(`Scheduled for ${w.on}. ${a} was told.`, `Programată pe ${w.on}. ${a} a fost anunțat.`));
    }
    if (k === 'wUnsched') { w.step = 'ready'; w.on = null; }
    drawWip();
  });
  $('[data-wip]').addEventListener('change', (e) => {
    const sc = e.target.closest('[data-w-scan]');
    if (sc && sc.files.length) {
      const w = wip.find((y) => y.id === sc.dataset.wScan);
      const f0 = sc.files[0];
      const [cw, ch] = (w.dims.match(/\d+([.,]\d+)?/g) || ['50', '70']).map((n) => parseFloat(n.replace(',', '.')));
      const photo = w.way === 'photo';
      const px = photo ? 11811 / Math.max(cw, ch) : 600 / 2.54; // photo: enough for 100 cm at 300 dpi on the long side; scan: 600 dpi of the original
      w.file = { name: f0.name, w: Math.round(cw * px), h: Math.round(ch * px), mb: Math.round(f0.size / 1e5) / 10, profile: 'Adobe RGB (1998)' };
      const r = new FileReader();
      r.onload = () => { if (f0.type.startsWith('image/')) w.img = r.result; next(w); drawWip(); window.Dor.toast((w.way === 'photo' ? L(`Photo uploaded (${w.file.w.toLocaleString()} × ${w.file.h.toLocaleString()} px). A copy goes to ${first(w.artist)}. Next: the product page.`, `Fotografie încărcată (${w.file.w.toLocaleString('ro-RO')} × ${w.file.h.toLocaleString('ro-RO')} px). O copie ajunge la ${first(w.artist)}. Urmează fișa lucrării.`) : L(`Scan uploaded (${w.file.w.toLocaleString()} × ${w.file.h.toLocaleString()} px). A copy goes to ${first(w.artist)}. Next: the product page.`, `Scanare încărcată (${w.file.w.toLocaleString('ro-RO')} × ${w.file.h.toLocaleString('ro-RO')} px). O copie ajunge la ${first(w.artist)}. Urmează fișa lucrării.`))); };
      r.readAsDataURL(f0);
      return;
    }
    const inp = e.target.closest('[data-w-photos]');
    if (!inp || !inp.files.length) return;
    const w = wip.find((y) => y.id === inp.dataset.wPhotos);
    next(w);
    drawWip();
    window.Dor.toast(w.step === 'artist' ? L(`Test print photos sent to ${first(w.artist)} for approval.`, `Fotografiile printului de test au fost trimise lui ${first(w.artist)} spre aprobare.`) : L(`Test print saved. ${first(w.artist)} ${prefLabel[previewPref[w.artist]]}, so next come the photos for the site.`, `Printul de test e salvat. ${first(w.artist)} ${prefLabel[previewPref[w.artist]]}, deci urmează fotografiile pentru site.`));
  });
  drawWip();
  document.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-add-shots]');
    if (!inp || !inp.files.length) return;
    const [kind, id] = inp.dataset.addShots.split(':');
    const p = kind === 'w' ? wip.find((x) => x.id === id).product : D.products.find((x) => x.id === id);
    const n = inp.files.length;
    p.shots = p.shots || [];
    readImages(inp.files, 12, (src) => { p.shots.push(src); });
    setTimeout(() => { if (kind === 'w') { const w = wip.find((x) => x.id === id); if (w.step === 'shots' && hasShots(w)) next(w); } drawWip(); drawCatalogue(); window.Dor.toast(L(`${n} photo(s) added to the work’s page.`, `${n} fotografi${n === 1 ? 'e adăugată' : 'i adăugate'} pe pagina lucrării.`)); }, 300);
  });

  /* ---------- artists and access (sample) ---------- */
  const people = [
    { name: 'Nicole', email: 'nicole@doreditions.com', role: 'curator', status: 'active', last: '10 dec 2026', me: true },
    { name: 'Ana Mureșan', email: 'ana.muresan@example.com', role: 'artist', status: 'active', last: '8 dec 2026' },
    { name: 'Mihai Toma', email: 'mihai.toma@example.com', role: 'artist', status: 'active', last: '10 dec 2026' },
    { name: 'Radu Ilie', email: 'radu.ilie@example.com', role: 'artist', status: 'active', last: '21 nov 2026' },
    { name: 'Ioana Petrescu', email: 'ioana.petrescu@example.com', role: 'artist', status: 'active', last: '9 dec 2026' },
    { name: 'Elena Dragomir', email: 'elena.dragomir@example.com', role: 'artist', status: 'invited', last: '' , sent: '9 dec 2026' }
  ];
  const roleName = (r) => (r === 'curator' ? L('Curator', 'Curator') : L('Artist', 'Artist'));
  const drawAccess = () => {
    $('[data-access]').innerHTML = people.map((x, i) => {
      const st = x.status === 'active' ? `<span class="status ok">${window.Dor.icons.check}${L('Active', 'Activ')}</span><span class="muted small">${L('last in', 'ultima intrare')} ${x.last}</span>`
        : x.status === 'invited' ? `<span class="status wait">${L('Invited', 'Invitat')}</span><span class="muted small">${L('welcome email sent', 'email de bun venit trimis')} ${x.sent}</span>`
        : `<span class="status no">${L('Access stopped', 'Acces oprit')}</span>`;
      const act = x.me ? `<span class="muted small">${L('you', 'tu')}</span>`
        : x.confirm ? `<span class="confirm-inline"><span class="small">${L('They will no longer be able to sign in. Their works and payments stay.', 'Nu va mai putea intra. Lucrările și plățile rămân.')}</span><button type="button" class="btn ghost" data-stop-yes="${i}">${L('Stop access', 'Oprește accesul')}</button><button type="button" class="linkish" data-stop-no="${i}">${L('Cancel', 'Renunță')}</button></span>`
        : x.status === 'invited' ? `<button type="button" class="linkish" data-resend="${i}">${L('Send the welcome email again', 'Retrimite emailul de bun venit')}</button>`
        : x.status === 'active' ? `<button type="button" class="linkish" data-stop="${i}">${L('Stop access', 'Oprește accesul')}</button>`
        : `<button type="button" class="linkish" data-reopen="${i}">${L('Give access again', 'Redă accesul')}</button>`;
      return `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.email)}</td><td>${roleName(x.role)}</td><td><span class="access-st">${st}</span></td><td>${act}</td></tr>`;
    }).join('');
  };
  $('[data-access]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = Object.keys(b.dataset)[0], x = people[Number(b.dataset[k])];
    if (k === 'resend') { x.sent = '10 dec 2026'; window.Dor.toast(L(`Welcome email sent again to ${x.email}. Only the newest link works.`, `Email de bun venit retrimis la ${x.email}. Merge doar cel mai nou link.`)); }
    if (k === 'stop') x.confirm = true;
    if (k === 'stopNo') x.confirm = false;
    if (k === 'stopYes') { x.confirm = false; x.status = 'stopped'; window.Dor.toast(L(`${x.name} can no longer sign in.`, `${x.name} nu mai poate intra.`)); }
    if (k === 'reopen') { x.status = 'invited'; x.sent = '10 dec 2026'; window.Dor.toast(L(`Welcome email sent to ${x.email}.`, `Email de bun venit trimis la ${x.email}.`)); }
    drawAccess();
    const again = $('[data-access] [data-stop-yes], [data-access] [data-stop]');
    if (k === 'stop' && again) $('[data-access] [data-stop-yes]').focus();
  });
  $('[data-access-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#ac-name'), m = $('#ac-email');
    const okN = !!n.value.trim(), okM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim());
    n.nextElementSibling.hidden = okN; m.nextElementSibling.hidden = okM;
    if (!okN) return n.focus();
    if (!okM) return m.focus();
    const em = m.value.trim().toLowerCase();
    if (people.some((x) => x.email === em)) { m.nextElementSibling.textContent = L('This email is already on the list.', 'Emailul e deja în listă.'); m.nextElementSibling.hidden = false; return m.focus(); }
    people.push({ name: n.value.trim(), email: em, role: $('#ac-role').value, status: 'invited', sent: '10 dec 2026' });
    e.target.reset(); drawAccess();
    window.Dor.toast(L(`Added. A welcome email with the first sign-in link went to ${em}.`, `Adăugat. Emailul de bun venit, cu primul link de intrare, a plecat la ${em}.`));
  });
  drawAccess();
};
