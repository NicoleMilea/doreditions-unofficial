/* Help: everything the footer's Customer care, About and legal links point to, on one page with a side
   index. Shipping prices come from the same table as the bag. Text in [brackets] is to be confirmed. */
window.renderPage = function () {
  const { $, $$, esc, t, money, href, LANG, icons } = window.Dor;
  const D = window.DOR;
  const L = (en, ro) => (LANG === 'ro' ? ro : en);
  const root = $('[data-root]');

  const sections = [
    ['contact', L('Contact', 'Contact')],
    ['shipping', L('Shipping & delivery', 'Livrare')],
    ['returns', L('Returns & exchanges', 'Retururi și schimburi')],
    ['withdrawal', L('Withdrawal form', 'Formular de retragere')],
    ['track', L('Track an order', 'Urmărește comanda')],
    ['faq', L('FAQ', 'Întrebări frecvente')],
    ['materials', L('Paper & frames', 'Hârtie și rame')],
    ['gift', L('Gift cards', 'Carduri cadou')],
    ['press', L('Press', 'Presă')],
    ['terms', L('Terms', 'Termeni și condiții')],
    ['privacy', L('Privacy', 'Confidențialitate')],
    ['cookies', L('Cookies', 'Cookie-uri')]
  ];

  const faq = [
    [L('When will my order arrive?', 'Când ajunge comanda?'), L('Prints and editions are printed and packed in Cluj within [2–3 working days], then travel 5–8 working days by standard post or 2–3 by DHL Express.', 'Printurile și edițiile se tipăresc și se ambalează în Cluj în [2–3 zile lucrătoare], apoi călătoresc 5–8 zile lucrătoare prin poștă standard sau 2–3 cu DHL Express.')],
    [L('Do you ship outside the EU?', 'Livrați și în afara UE?'), L('Yes, to the United Kingdom and Switzerland. Local import duties may apply there, paid on delivery. More countries will follow.', 'Da, în Regatul Unit și Elveția. Acolo se pot aplica taxe vamale locale, plătite la livrare. Urmează și alte țări.')],
    [L('Do prints come framed?', 'Printurile vin înrămate?'), L('Only if you choose a DOR frame on the product page. Otherwise the print comes rolled or flat in a rigid sleeve [to be decided].', 'Doar dacă alegi o ramă DOR pe pagina produsului. Altfel, printul vine rulat sau plat, într-un plic rigid [de decis].')],
    [L('What is a numbered edition?', 'Ce e o ediție numerotată?'), L('A fixed number of prints, each numbered and signed by the artist. When the edition is sold, it is never printed again.', 'Un număr fix de printuri, fiecare numerotat și semnat de artist. Când ediția s-a vândut, nu se mai tipărește niciodată.')],
    [L('Are the objects really handmade?', 'Obiectele sunt chiar făcute de mână?'), L('Yes. Each one is made by a maker or workshop we know by name, in small numbers, so no two are exactly alike.', 'Da. Fiecare e făcut de un meșter sau atelier pe care îl știm pe nume, în număr mic, așa că nu există două identice.')],
    [L('Can I change or cancel my order?', 'Pot schimba sau anula comanda?'), L('Write to us within 24 hours and we will change it before it goes to print.', 'Scrie-ne în 24 de ore și o schimbăm înainte să intre la tipar.')]
  ];

  const ship = D.shipping;

  root.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${L('Home', 'Acasă')}</a><span aria-hidden="true">/</span><span>${L('Help', 'Ajutor')}</span></nav></div>
    <section class="wrap help">
      <aside class="help-index"><p class="label">${L('On this page', 'Pe această pagină')}</p>
        <nav>${sections.map(([id, l]) => `<a href="#${id}">${l}</a>`).join('')}</nav></aside>
      <div class="help-body">
        <h1 class="page-title">${L('How can we help?', 'Cu ce te putem ajuta?')}</h1>
        <p class="lede">${L('Answers about orders, delivery and returns, and how to reach us. We reply within one working day.', 'Răspunsuri despre comenzi, livrare și retururi, și cum ne găsești. Răspundem într-o zi lucrătoare.')}</p>

        <section id="contact" class="help-sec"><h2>${L('Contact', 'Contact')}</h2>
          <div class="help-cards">
            <div><b>Email</b><span>hello@doreditions.com</span></div>
            <div><b>${L('Phone', 'Telefon')}</b><span>[+40 7xx xxx xxx] · ${L('Mon–Fri, 10–17', 'Lun–Vin, 10–17')}</span></div>
            <div><b>${L('Studio', 'Atelier')}</b><span>[${L('Street, number', 'Strada, numărul')}], Cluj-Napoca, România</span></div>
          </div></section>

        <section id="shipping" class="help-sec"><h2>${L('Shipping & delivery', 'Livrare')}</h2>
          <p>${L('Every order leaves Cluj, packed by hand, with a postcard telling the story of the work. Prices per order:', 'Fiecare comandă pleacă din Cluj, ambalată de mână, cu o carte poștală cu povestea lucrării. Prețuri pe comandă:')}</p>
          <div class="table-scroll"><table class="dtable"><thead><tr><th>${L('Country', 'Țara')}</th><th class="num">${L('Standard · 5–8 days', 'Standard · 5–8 zile')}</th><th class="num">DHL Express · ${L('2–3 days', '2–3 zile')}</th></tr></thead>
            <tbody>${ship.map((c) => `<tr><td>${esc(t(c.name))}${c.duties ? ` <span class="muted small">· ${L('duties may apply', 'pot exista taxe vamale')}</span>` : ''}</td><td class="num">${money(c.std)}</td><td class="num">${money(c.exp)}</td></tr>`).join('')}</tbody></table></div>
          <p class="muted small">${L('Large (XL) and framed pieces travel in reinforced packaging; delivery times are the same.', 'Piesele mari (XL) și cele înrămate călătoresc în ambalaj întărit; timpii de livrare sunt aceiași.')}</p></section>

        <section id="returns" class="help-sec"><h2>${L('Returns & exchanges', 'Retururi și schimburi')}</h2>
          <p>${L('You can return anything within 14 days of receiving it, without giving a reason. That is your legal right in the EU. [We may extend this to 30 days.]', 'Poți returna orice în 14 zile de la primire, fără să spui de ce. E dreptul tău legal în UE. [Putem extinde la 30 de zile.]')}</p>
          <ol class="help-steps">
            <li>${L('Tell us by email or with the withdrawal form below.', 'Anunță-ne pe email sau cu formularul de retragere de mai jos.')}</li>
            <li>${L('Pack the piece as it came, in its original packaging if you still have it.', 'Ambalează piesa cum a venit, în ambalajul original dacă îl mai ai.')}</li>
            <li>${L('Send it back within 14 days of telling us. [Return shipping paid by: to be decided.]', 'Trimite-o înapoi în 14 zile de când ne-ai anunțat. [Cine plătește transportul retur: de decis.]')}</li>
            <li>${L('We refund you, shipping included, within 14 days of receiving it.', 'Îți returnăm banii, inclusiv livrarea inițială, în 14 zile de la primire.')}</li>
          </ol>
          <p>${L('Arrived damaged? Send us a photo within 48 hours and we replace it at no cost.', 'A ajuns deteriorat? Trimite-ne o fotografie în 48 de ore și îl înlocuim gratuit.')}</p></section>

        <section id="withdrawal" class="help-sec"><h2>${L('Withdrawal form', 'Formular de retragere')}</h2>
          <p class="muted">${L('Fill this in only if you want to withdraw from a purchase. You can also just write to us.', 'Completează doar dacă vrei să te retragi dintr-o cumpărare. Ne poți și scrie direct.')}</p>
          <form class="help-form" novalidate data-withdraw>
            <div class="form-grid">
              <div class="field"><label for="w-order">${L('Order number', 'Numărul comenzii')}</label><input id="w-order" type="text" placeholder="DOR-10427" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
              <div class="field"><label for="w-date">${L('Received on', 'Primită pe')}</label><input id="w-date" type="text" placeholder="${L('e.g. 2 December 2026', 'ex. 2 decembrie 2026')}" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
              <div class="field"><label for="w-name">${L('Name', 'Nume')}</label><input id="w-name" type="text" autocomplete="name" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
              <div class="field"><label for="w-email">Email</label><input id="w-email" type="email" autocomplete="email" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
              <div class="field full"><label for="w-items">${L('Which pieces?', 'Ce piese?')}</label><textarea id="w-items" rows="3"></textarea></div>
            </div>
            <p class="small muted">${L('I hereby give notice that I withdraw from my contract of sale of the goods above.', 'Prin prezenta vă notific că mă retrag din contractul de vânzare a bunurilor de mai sus.')}</p>
            <button class="btn" type="submit" data-send>${L('Send withdrawal', 'Trimite retragerea')}</button>
          </form></section>

        <section id="track" class="help-sec"><h2>${L('Track an order', 'Urmărește comanda')}</h2>
          <form class="track" novalidate data-track>
            <div class="field"><label for="t-no">${L('Order number', 'Numărul comenzii')}</label><input id="t-no" type="text" placeholder="DOR-10512"></div>
            <div class="field"><label for="t-mail">Email</label><input id="t-mail" type="email" autocomplete="email"></div>
            <button class="btn" type="submit">${L('Find my order', 'Găsește comanda')}</button>
          </form>
          <div data-track-out></div></section>

        <section id="faq" class="help-sec"><h2>${L('FAQ', 'Întrebări frecvente')}</h2>
          <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}<span class="plus" aria-hidden="true">${icons.plus}</span></summary><p>${a}</p></details>`).join('')}</div></section>

        <section id="materials" class="help-sec"><h2>${L('Paper & frames', 'Hârtie și rame')}</h2>
          <p>${L('Prints are made on [300 g/m² archival cotton paper] with pigment inks that keep their colour for decades. DOR frames are [solid wood], made in [Romania], with [anti-reflective acrylic glazing] and a white mount. Six finishes: Natural Oak, Dark Walnut, Charcoal, Fir Green, Pomegranate, Warm Ivory.', 'Printurile se fac pe [hârtie de arhivă din bumbac, 300 g/m²] cu cerneluri pigment care își păstrează culoarea zeci de ani. Ramele DOR sunt din [lemn masiv], făcute în [România], cu [acril antireflex] și paspartu alb. Șase finisaje: Natural Oak, Dark Walnut, Charcoal, Fir Green, Pomegranate, Warm Ivory.')}</p></section>

        <section id="gift" class="help-sec"><h2>${L('Gift cards', 'Carduri cadou')}</h2>
          <p>${L('Gift cards of €50, €100 or €150, sent by email with a short note from you, valid for [12 months]. [Coming soon.]', 'Carduri cadou de 50, 100 sau 150 €, trimise pe email cu un mesaj de la tine, valabile [12 luni]. [În curând.]')}</p></section>

        <section id="press" class="help-sec"><h2>${L('Press', 'Presă')}</h2>
          <p>${L('For interviews, images and the press kit, write to press@doreditions.com. For stockists and interiors, see', 'Pentru interviuri, imagini și kitul de presă, scrie la press@doreditions.com. Pentru revânzători și amenajări, vezi')} <a href="${href('trade.html')}">${L('Trade', 'Pentru profesioniști')}</a>.</p></section>

        <section id="terms" class="help-sec legal"><h2>${L('Terms', 'Termeni și condiții')}</h2>
          <p class="muted">${L('[The terms of sale go here, written with a lawyer: who we are (company name, CUI, registration number, address), prices and VAT, ordering, payment, delivery, right of withdrawal, guarantees, complaints and the ANPC alternative dispute resolution (SAL).]', '[Aici vin termenii de vânzare, scriși cu un avocat: cine suntem (denumire, CUI, nr. Registrul Comerțului, adresă), prețuri și TVA, comandă, plată, livrare, dreptul de retragere, garanții, reclamații și soluționarea alternativă a litigiilor ANPC (SAL).]')}</p></section>
        <section id="privacy" class="help-sec legal"><h2>${L('Privacy', 'Confidențialitate')}</h2>
          <p class="muted">${L('[The privacy policy goes here (GDPR): what we collect, why, how long we keep it, who we share it with (payment, delivery, newsletter), and your rights.]', '[Aici vine politica de confidențialitate (GDPR): ce date colectăm, de ce, cât le păstrăm, cu cine le împărțim (plată, livrare, newsletter) și drepturile tale.]')}</p></section>
        <section id="cookies" class="help-sec legal"><h2>${L('Cookies', 'Cookie-uri')}</h2>
          <p class="muted">${L('[The cookie policy and the consent banner settings go here.]', '[Aici vin politica de cookie-uri și setările bannerului de consimțământ.]')}</p></section>
      </div>
    </section>`;

  // highlight the section in view in the side index
  const links = $$('.help-index a');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.help-sec').forEach((s) => io.observe(s));
  if (location.hash) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 50);

  window.dorForm($('[data-withdraw]'), () => `<p class="form-ok">${icons.check}<span>${L('Received. We confirm by email within one working day. (Prototype: nothing was sent.)', 'Am primit. Confirmăm pe email într-o zi lucrătoare. (Prototip: nu s-a trimis nimic.)')}</span></p>`);

  $('[data-track]').addEventListener('submit', (e) => {
    e.preventDefault();
    const no = $('#t-no').value.trim().toUpperCase();
    const out = $('[data-track-out]');
    if (!/^DOR-\d{4,6}$/.test(no)) { out.innerHTML = `<p class="warn">${L('Order numbers look like DOR-10512. You find yours in the confirmation email.', 'Numărul comenzii arată ca DOR-10512. Îl găsești în emailul de confirmare.')}</p>`; return; }
    const steps = [L('Printed', 'Tipărită'), L('Packed in Cluj', 'Ambalată în Cluj'), L('With DHL', 'La DHL'), L('Delivered', 'Livrată')];
    out.innerHTML = `<div class="track-out"><p><b>${esc(no)}</b> · ${L('sample status', 'stare de probă')}</p>
      <ol class="track-steps">${steps.map((s, i) => `<li class="${i < 3 ? 'done' : ''}">${s}</li>`).join('')}</ol>
      <p class="muted small">${L('DHL tracking: [number]. Expected Monday.', 'Urmărire DHL: [număr]. Estimat luni.')}</p></div>`;
  });
};
