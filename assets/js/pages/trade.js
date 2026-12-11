/* Trade: interiors, hospitality, offices. One simple enquiry form. */
window.renderPage = function () {
  const { href, $, LANG } = window.Dor;
  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const root = $('[data-root]');

  const who = [
    ['interior', L('Interior designers and architects', 'Designeri de interior și arhitecți'), L('Art chosen for a specific home, in the sizes and frames the room needs.', 'Artă aleasă pentru o casă anume, în dimensiunile și ramele de care are nevoie camera.')],
    ['hotel', L('Hotels and guesthouses', 'Hoteluri și pensiuni'), L('A series per floor or per room, with a story guests can read and take home.', 'O serie pe etaj sau pe cameră, cu o poveste pe care oaspeții o pot citi și lua acasă.')],
    ['cafe', L('Restaurants and cafés', 'Restaurante și cafenele'), L('A wall that says where the food comes from, without a single word.', 'Un perete care spune de unde vine mâncarea, fără niciun cuvânt.')],
    ['office', L('Offices and studios', 'Birouri și studiouri'), window.DOR.features.frames ? L('Original Eastern European work instead of stock art, framed and delivered.', 'Lucrări originale din Estul Europei în loc de artă de catalog, înrămate și livrate.') : L('Original Eastern European work instead of stock art, delivered to your door.', 'Lucrări originale din Estul Europei în loc de artă de catalog, livrate la ușă.')]
  ];
  const offer = [
    L('Trade prices: 15% off from 5 pieces per order', 'Prețuri pentru profesioniști: 15% reducere de la 5 lucrări pe comandă'),
    L('Help choosing, with mock-ups on your own walls', 'Ajutor la alegere, cu simulări pe pereții voștri'),
    L('Larger and custom sizes, agreed with the artist', 'Dimensiuni mai mari sau speciale, stabilite cu artistul'),
    ...(window.DOR.features.frames ? [L('DOR frames for the whole project', 'Rame DOR pentru tot proiectul')] : []),
    L('One delivery, packed and labelled per room', 'O singură livrare, ambalată și etichetată pe camere')
  ];
  const kinds = [L('Home', 'Locuință'), L('Hotel or guesthouse', 'Hotel sau pensiune'), L('Restaurant or café', 'Restaurant sau cafenea'), L('Office', 'Birou'), L('Other', 'Altceva')];
  const field = (id, label, type = 'text', ac = '', full = false) =>
    `<div class="field ${full ? 'full' : ''}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>`;

  root.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${L('Home', 'Acasă')}</a><span aria-hidden="true">/</span><span>${L('Trade', 'Pentru profesioniști')}</span></nav></div>

    <section class="trade-hero">
      <div class="wrap trade-hero-in">
        <div>
          <p class="kicker">${L('Trade', 'Pentru profesioniști')}</p>
          <h1>${L('Art for the rooms you design.', 'Artă pentru spațiile pe care le amenajezi.')}</h1>
          <p class="lede">${L('For interior designers, hotels, cafés and offices that want walls with a real story behind them.', 'Pentru designeri de interior, hoteluri, cafenele și birouri care vor pereți cu o poveste reală în spate.')}</p>
          <a class="btn" href="#enquire" style="margin-top:24px">${L('Start a project', 'Începe un proiect')}</a>
        </div>
        <div class="trade-room" aria-hidden="true">
          <span class="tr-a"><img src="assets/art/firs.svg" alt=""></span>
          <span class="tr-b"><img src="assets/art/sun.svg" alt=""></span>
          <span class="tr-c"><img src="assets/art/plain.svg" alt=""></span>
          <span class="tr-bench"></span>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <h2 style="margin-bottom:28px">${L('Who we work with', 'Cu cine lucrăm')}</h2>
      <div class="who-grid">${who.map(([k, h, p]) => `<article class="who reveal"><h3>${h}</h3><p class="muted">${p}</p></article>`).join('')}</div>
    </section>

    <section class="section offer-band">
      <div class="wrap offer">
        <h2>${L('What you get', 'Ce primești')}</h2>
        <ul class="ticks">${offer.map((o) => `<li>${window.Dor.icons.check}<span>${o}</span></li>`).join('')}</ul>
      </div>
    </section>

    <section class="section wrap" id="enquire">
      <div class="apply">
        <div class="apply-copy">
          <h2>${L('Tell us about the project', 'Spune-ne despre proiect')}</h2>
          <p class="lede">${L('We reply within [two working days] with a first selection.', 'Răspundem în [două zile lucrătoare] cu o primă selecție.')}</p>
          <p class="muted">trade@doreditions.com</p>
        </div>
        <form class="apply-form" novalidate data-form>
          <div class="form-grid">
            ${field('name', L('Name', 'Nume'), 'text', 'name')}
            ${field('company', L('Company', 'Firmă'), 'text', 'organization')}
            ${field('email', 'Email', 'email', 'email')}
            ${field('country', L('Country', 'Țara'), 'text', 'country-name')}
            <div class="field"><label for="kind">${L('Type of project', 'Tipul proiectului')}</label><select id="kind">${kinds.map((k) => `<option>${k}</option>`).join('')}</select></div>
            <div class="field"><label for="pieces">${L('Roughly how many pieces?', 'Cam câte lucrări?')}</label><select id="pieces"><option>1–5</option><option>6–20</option><option>21–50</option><option>50+</option></select></div>
            <div class="field full"><label for="msg">${L('Space, style, timing', 'Spațiul, stilul, termenul')}</label><textarea id="msg" rows="5"></textarea></div>
          </div>
          <button class="btn big" type="submit" data-send>${L('Send enquiry', 'Trimite cererea')}</button>
          <p class="small muted">${L('Prototype: nothing is sent.', 'Prototip: nu se trimite nimic.')}</p>
        </form>
      </div>
    </section>`;

  window.dorForm($('[data-form]'), () => `
    <div class="confirm" style="padding:24px 0">
      <svg class="confirm-door" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/><path class="tick" d="M32 78l14 14 26-30"/></svg>
      <h3 class="serif" style="font-size:30px">${L('Thank you. We will be in touch.', 'Mulțumim. Revenim curând.')}</h3>
      <p class="muted">${L('Prototype: nothing was sent.', 'Prototip: nu s-a trimis nimic.')}</p>
    </div>`);
};
