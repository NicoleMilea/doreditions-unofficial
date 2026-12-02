/* For artists: why Dor, how it works, rights in plain words, FAQ, application form.
   Payment terms are deliberately absent: they are shared privately with each artist. */
window.renderPage = function () {
  const { href, $, $$, icons, LANG } = window.Dor;
  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const root = $('[data-root]');

  const why = [
    [L('Curated, not a marketplace', 'Curatoriat, nu marketplace'), L('We choose a small number of artists and give each one room: a story, studio photos, a place on the home page. You are never one listing among thousands.', 'Alegem puțini artiști și îi dăm fiecăruia spațiu: o poveste, fotografii din atelier, un loc pe prima pagină. Nu ești niciodată un produs printre mii.')],
    [L('We do everything after the art', 'Noi facem tot ce vine după artă'), L('Printing on archival paper, DOR frames, packing, shipping across Europe, customer service and returns. You keep making work.', 'Tipar pe hârtie de arhivă, rame DOR, ambalare, livrare în toată Europa, relația cu clienții și retururile. Tu continui să creezi.')],
    [L('Your name travels with every print', 'Numele tău pleacă cu fiecare print'), L('Every order leaves Cluj with a postcard that tells the story of the work and who made it.', 'Fiecare comandă pleacă din Cluj cu o carte poștală care spune povestea lucrării și cine a făcut-o.')],
    [L('You see every sale', 'Vezi fiecare vânzare'), L('In DOR Artist Studio you follow your sales per work and per country, and every payment, month by month.', 'În DOR Artist Studio urmărești vânzările pe fiecare lucrare și pe țări, și fiecare plată, lună de lună.')]
  ];

  const steps = [
    [L('Apply', 'Aplici'), L('Send us 5 to 10 works and a few words about you.', 'Ne trimiți 5–10 lucrări și câteva cuvinte despre tine.')],
    [L('We talk', 'Vorbim'), L('A video call to get to know each other and choose the first works together.', 'Un apel video ca să ne cunoaștem și să alegem împreună primele lucrări.')],
    [L('Proof print', 'Proba de tipar'), L('We print a proof and send it to you. Nothing goes live until you are happy with it.', 'Tipărim o probă și ți-o trimitem. Nimic nu apare pe site până nu ești mulțumit.')],
    [L('Launch', 'Lansare'), L('Studio photos, your story, launch on the site and on our social channels.', 'Fotografii în atelier, povestea ta, lansare pe site și pe rețelele noastre.')],
    [L('Studio', 'Studio'), L('You follow sales and payments in your own DOR Artist Studio.', 'Urmărești vânzările și plățile în propriul DOR Artist Studio.')]
  ];

  const faq = [
    [L('Do I have to live in Romania?', 'Trebuie să locuiesc în România?'), L('We start with Romanian artists, wherever they live. Other countries from Eastern Europe follow.', 'Începem cu artiști români, oriunde ar locui. Urmează și alte țări din Estul Europei.')],
    [L('Can I sell the same work somewhere else?', 'Pot vinde aceeași lucrare și în altă parte?'), L('No. A work published on Dor is sold as a print only through Dor. All your other works stay completely yours, to sell wherever you like.', 'Nu. O lucrare publicată pe Dor se vinde ca print doar prin Dor. Toate celelalte lucrări rămân complet ale tale, le vinzi unde vrei.')],
    [L('Who owns the copyright?', 'Cui aparțin drepturile de autor?'), L('You do, always. You give Dor the right to print and sell the works you choose, for as long as the agreement runs.', 'Ție, mereu. Îi dai lui Dor dreptul să tipărească și să vândă lucrările pe care le alegi, pe durata acordului.')],
    [L('How and when am I paid?', 'Cum și când sunt plătit?'), L('Monthly, by bank transfer, with a statement in your Studio. The terms are set out in your agreement before you sign anything.', 'Lunar, prin transfer bancar, cu un raport în Studio. Condițiile sunt scrise în acord înainte să semnezi ceva.')],
    [L('What files do you need?', 'Ce fișiere vă trebuie?'), L('High-resolution files, ideally 300 dpi at the largest size you want to offer. If you work on paper, we can help with scanning [partner to be confirmed].', 'Fișiere la rezoluție mare, ideal 300 dpi la cea mai mare dimensiune pe care vrei s-o oferi. Dacă lucrezi pe hârtie, te putem ajuta cu scanarea [partener de confirmat].')],
    [L('Can I take a work down later?', 'Pot retrage o lucrare mai târziu?'), L('Yes, with notice [period to be confirmed], so orders in progress can be completed.', 'Da, cu preaviz [perioadă de confirmat], ca să putem onora comenzile în curs.')]
  ];

  const media = [L('Illustration', 'Ilustrație'), L('Painting', 'Pictură'), L('Photography', 'Fotografie'), L('Printmaking', 'Gravură'), L('Textile', 'Textile'), L('Other', 'Altceva')];
  const field = (id, label, type = 'text', ac = '', full = false, req = true) =>
    `<div class="field ${full ? 'full' : ''}"><label for="${id}">${label}${req ? '' : ` <span class="muted">(${L('optional', 'opțional')})</span>`}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" ${req ? 'required' : ''}><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>`;

  root.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${L('Home', 'Acasă')}</a><span aria-hidden="true">/</span><span>${L('For artists', 'Pentru artiști')}</span></nav></div>

    <section class="wrap join-hero">
      <div class="join-copy">
        <p class="kicker">${L('For artists', 'Pentru artiști')}</p>
        <h1>${L('Your work, on walls across Europe.', 'Lucrările tale, pe pereți din toată Europa.')}</h1>
        <p class="lede">${L('Dor Editions publishes artists from Romania and Eastern Europe as prints, numbered editions and framed pieces, and sends them to homes from Lisbon to Helsinki.', 'Dor Editions publică artiști din România și din Estul Europei ca printuri, ediții numerotate și lucrări înrămate, și le trimite în case de la Lisabona la Helsinki.')}</p>
        <div class="join-cta"><a class="btn" href="#apply">${L('Apply to join', 'Aplică')}</a><a class="link-arrow" href="#how">${L('How it works', 'Cum funcționează')}</a></div>
      </div>
      <div class="join-wall" aria-hidden="true">
        <div class="jw-arch">
          <span class="jw f1"><img src="assets/art/ridges.svg" alt=""></span>
          <span class="jw f2"><img src="assets/art/stitch.svg" alt=""></span>
          <span class="jw f3"><img src="assets/art/kitchen.svg" alt=""></span>
        </div>
      </div>
    </section>

    <section class="section why-band">
      <div class="wrap">
        <h2 class="reveal">${L('Why artists work with Dor', 'De ce lucrează artiștii cu Dor')}</h2>
        <div class="why-grid">${why.map(([h, p], i) => `<article class="why reveal"><span class="why-n">0${i + 1}</span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
      </div>
    </section>

    <section class="section wrap founding">
      <div class="founding-card reveal">
        <svg class="founding-arch" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/></svg>
        <div>
          <p class="kicker">${L('Founding artists', 'Artiști fondatori')}</p>
          <h2>${L('The first artists shape Dor with us.', 'Primii artiști construiesc Dor împreună cu noi.')}</h2>
          <p class="lede">${L('The first [20] artists to join get founding terms that stay with them, first access to numbered editions and a say in how the platform grows. We go through the terms with you personally, in writing, before anything is signed.', 'Primii [20] de artiști primesc condiții de fondator care rămân ale lor, acces primul la edițiile numerotate și un cuvânt de spus în felul în care crește platforma. Discutăm condițiile cu tine personal, în scris, înainte să se semneze ceva.')}</p>
        </div>
      </div>
    </section>

    <section class="section wrap" id="how">
      <div class="section-head"><h2>${L('How it works', 'Cum funcționează')}</h2><p class="muted">${L('From the first email to your first sale, usually [4 to 6 weeks].', 'De la primul email la prima vânzare, de obicei [4–6 săptămâni].')}</p></div>
      <ol class="steps">${steps.map(([h, p]) => `<li class="reveal"><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    </section>

    <section class="section rights-band">
      <div class="wrap rights">
        <div><h2>${L('Your rights, in plain words', 'Drepturile tale, pe înțeles')}</h2><p class="muted" style="margin-top:12px">${L('A short summary. The agreement itself is what counts.', 'Un rezumat scurt. Contează acordul propriu-zis.')}</p></div>
        <ul class="rights-list">
          <li><b>${L('You keep the copyright.', 'Drepturile de autor rămân ale tale.')}</b> ${L('Dor only gets the right to print and sell the works you choose.', 'Dor primește doar dreptul de a tipări și vinde lucrările pe care le alegi.')}</li>
          <li><b>${L('Exclusive per work, not per artist.', 'Exclusivitate pe lucrare, nu pe artist.')}</b> ${L('A work on Dor is sold as a print only on Dor. Everything else you make is yours to sell anywhere.', 'O lucrare de pe Dor se vinde ca print doar pe Dor. Tot restul lucrărilor tale le vinzi oriunde.')}</li>
          <li><b>${L('Your name, always.', 'Numele tău, mereu.')}</b> ${L('Every print, page and post credits you.', 'Fiecare print, pagină și postare te menționează.')}</li>
          <li><b>${L('Nothing without your approval.', 'Nimic fără acordul tău.')}</b> ${L('Sizes, crops, frames and edition sizes are agreed with you.', 'Dimensiunile, încadrarea, ramele și tirajele se stabilesc cu tine.')}</li>
        </ul>
      </div>
    </section>

    <section class="section wrap faq-wrap">
      <h2>${L('Questions artists ask', 'Ce ne întreabă artiștii')}</h2>
      <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}<span class="plus" aria-hidden="true">${icons.plus}</span></summary><p>${a}</p></details>`).join('')}</div>
    </section>

    <section class="section apply-band" id="apply">
      <div class="wrap apply">
        <div class="apply-copy">
          <h2>${L('Apply to join', 'Aplică')}</h2>
          <p class="lede">${L('We read every application and reply within [two weeks], yes or no.', 'Citim fiecare aplicație și răspundem în [două săptămâni], cu da sau nu.')}</p>
          <p class="muted">${L('Questions first? Write to artists@doreditions.com', 'Întrebări înainte? Scrie-ne la artists@doreditions.com')}</p>
        </div>
        <form class="apply-form" novalidate data-form>
          <div class="form-grid">
            ${field('name', L('Name', 'Nume'), 'text', 'name')}
            ${field('email', 'Email', 'email', 'email')}
            ${field('city', L('City, country', 'Oraș, țară'), 'text', 'address-level2')}
            ${field('link', L('Instagram or portfolio', 'Instagram sau portofoliu'), 'text', 'url')}
            <div class="field full"><span class="label">${L('What do you make?', 'Ce creezi?')}</span><div class="chips" data-media>${media.map((m) => `<button type="button" class="chip" aria-pressed="false">${m}</button>`).join('')}</div></div>
            <div class="field full"><label for="files">${L('5 to 10 works', '5–10 lucrări')}</label>
              <label class="drop" for="files"><input id="files" type="file" accept="image/*" multiple><span data-drop>${L('Choose images or drop them here. JPG or PNG, any size for now.', 'Alege imagini sau trage-le aici. JPG sau PNG, orice dimensiune deocamdată.')}</span></label>
              <ul class="file-list" data-files></ul></div>
            <div class="field full"><label for="about">${L('A few words about you and your work', 'Câteva cuvinte despre tine și lucrările tale')}</label><textarea id="about" rows="5"></textarea></div>
            <label class="check full"><input type="checkbox" id="ok" required><span>${L('I made these works and I hold the rights to them.', 'Eu am creat aceste lucrări și dețin drepturile asupra lor.')}</span></label>
            <span class="err full" data-ok-err hidden>${L('Please confirm this to apply.', 'Confirmă, te rugăm, ca să poți aplica.')}</span>
          </div>
          <button class="btn big" type="submit" data-send>${L('Send application', 'Trimite aplicația')}</button>
          <p class="small muted">${L('Prototype: nothing is sent.', 'Prototip: nu se trimite nimic.')}</p>
        </form>
      </div>
    </section>`;

  $$('[data-media] .chip').forEach((c) => c.addEventListener('click', () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true')));

  const files = $('#files');
  const showFiles = (list) => {
    $('[data-files]').innerHTML = [...list].slice(0, 10).map((f) => `<li><span class="file-thumb" data-src></span><span>${window.Dor.esc(f.name)}</span></li>`).join('');
    [...list].slice(0, 10).forEach((f, i) => {
      if (!f.type.startsWith('image/')) return;
      const r = new FileReader();
      r.onload = () => { const el = $$('[data-files] [data-src]')[i]; if (el) el.style.backgroundImage = `url("${r.result}")`; };
      r.readAsDataURL(f);
    });
  };
  files.addEventListener('change', () => showFiles(files.files));
  const drop = $('.drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => showFiles(e.dataTransfer.files));

  window.dorForm($('[data-form]'), () => `
    <div class="confirm" style="padding:24px 0">
      <svg class="confirm-door" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/><path class="tick" d="M32 78l14 14 26-30"/></svg>
      <h3 class="serif" style="font-size:30px">${L('Thank you. We have your work.', 'Mulțumim. Am primit lucrările.')}</h3>
      <p class="muted">${L('We will write back within [two weeks]. Prototype: nothing was sent.', 'Îți scriem înapoi în [două săptămâni]. Prototip: nu s-a trimis nimic.')}</p>
    </div>`);
};
