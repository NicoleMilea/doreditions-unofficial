/* For artists: what an artist needs to decide, written so it can be forwarded to anyone (family, a lawyer,
   an AI) and still be understood without us in the room. The exact share is NOT here: it is in the private
   offer sheet sent after the first call. Text in [brackets] is still to be confirmed. */
window.renderPage = function () {
  const { href, $, $$, icons, LANG, money } = window.Dor;
  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const root = $('[data-root]');

  const you = [
    L('Make the work yourself, by hand or digitally, without AI image generators.', 'Creezi lucrările, de mână sau digital, fără generatoare de imagini AI.'),
    L('Send high-resolution files (we scan or photograph originals).', 'Trimiți fișiere la rezoluție mare (originalele le scanăm sau le fotografiem noi).'),
    L('If you want, approve the preview of each work before it goes live: the sizes, the crops and photos of the test print. You choose in your Studio.', 'Dacă vrei, aprobi previzualizarea fiecărei lucrări înainte de lansare: dimensiunile, încadrarea și fotografii ale printului de test. Alegi din Studio.'),
    L('To start, send us a few photos of you and your studio, following a short guide.', 'La început, ne trimiți câteva fotografii cu tine și atelierul tău, după un ghid scurt.')
  ];
  const dor = [
    L('Printing on archival paper, in Cluj.', 'Tipar pe hârtie de arhivă, în Cluj.'),
    L('Packing and shipping across Europe.', 'Ambalare și livrare în toată Europa.'),
    L('The online shop, payments, customer service and returns.', 'Magazinul online, plățile, relația cu clienții și retururile.'),
    L('Photos of your prints on real walls, your story, the launch on the site and on social media.', 'Fotografii cu printurile tale pe pereți reali, povestea ta, lansarea pe site și pe rețele.'),
    L('A professional photo shoot at your home and studio once you reach [50] sales, paid by Dor. The photos are yours to use too.', 'O ședință foto profesionistă acasă, în atelierul tău, când ajungi la [50] de vânzări, plătită de Dor. Pozele le poți folosi și tu.'),
    L('Marketing and advertising.', 'Marketing și reclamă.'),
    L('Sales to interior designers, architects, hotels and cafés.', 'Vânzări către designeri de interior, arhitecți, hoteluri și cafenele.'),
    L('A monthly statement and payment.', 'Un raport și o plată în fiecare lună.')
  ];

  const why = [
    [L('Curated, not a marketplace', 'Curatoriat, nu marketplace'), L('We choose a small number of artists and give each one room: a story, studio photos, a place on the home page. You are never one listing among thousands.', 'Alegem puțini artiști și îi dăm fiecăruia spațiu: o poveste, fotografii din atelier, un loc pe prima pagină. Nu ești niciodată un produs printre mii.')],
    [L('It costs you nothing', 'Nu te costă nimic'), L('No fee to join, no stock to buy, no printing to pay for. Dor carries every cost of making and selling the prints.', 'Nicio taxă de înscriere, niciun stoc de cumpărat, niciun tipar de plătit. Dor suportă toate costurile de producție și vânzare.')],
    [L('Your name travels with every print', 'Numele tău pleacă cu fiecare print'), L('Every order leaves Cluj with a postcard that tells the story of the work and who made it.', 'Fiecare comandă pleacă din Cluj cu o carte poștală care spune povestea lucrării și cine a făcut-o.')],
    [L('You see every sale', 'Vezi fiecare vânzare'), L('In DOR Artist Studio you follow your sales per work and per country, and every payment, month by month.', 'În DOR Artist Studio urmărești vânzările pe fiecare lucrare și pe țări, și fiecare plată, lună de lună.')]
  ];

  const pay = [
    [L('From the print price, without VAT.', 'Din prețul printului, fără TVA.'), L('Your share is a percentage of what the customer pays for the print, once VAT is taken out. Shipping is not part of it.', 'Partea ta e un procent din ce plătește clientul pentru print, după ce se scade TVA-ul. Livrarea nu intră în calcul.')],
    [L('Prices are set by Dor, the same for every artist.', 'Prețurile le stabilește Dor, la fel pentru toți artiștii.'), L(`By size: from ${money(40)} to ${money(149)} for prints. Numbered editions are priced together with you.`, `În funcție de dimensiune: de la ${money(40)} la ${money(149)} pentru printuri. Edițiile numerotate se stabilesc împreună cu tine.`)],
    [L('Every month.', 'În fiecare lună.'), L('By bank transfer, by the 15th, for the previous month’s sales, with a statement in your Studio. [In EUR or RON, your choice.]', 'Prin transfer bancar, până pe 15, pentru vânzările lunii trecute, cu raport în Studio. [În EUR sau RON, cum preferi.]')],
    [L('Only sales that are kept.', 'Doar vânzările care rămân.'), L('Returned pieces are not counted.', 'Piesele returnate nu se socotesc.')],
    [L('Trade orders count too.', 'Și comenzile profesioniștilor se socotesc.'), L('Sales to interior designers and hotels count, calculated on the price they actually pay (trade prices are 15% lower).', 'Vânzările către designeri și hoteluri se socotesc, calculate din prețul plătit efectiv (prețurile pentru profesioniști sunt cu 15% mai mici).')],
    [L('The exact share, in writing.', 'Procentul exact, în scris.'), L('It is in the offer sheet we send after our first call, with worked examples, and in your agreement. You can show both to anyone you like before deciding.', 'E în fișa ofertei pe care ți-o trimitem după primul apel, cu exemple de calcul, și în acord. Le poți arăta oricui vrei înainte să decizi.')]
  ];

  const steps = [
    [L('Apply', 'Aplici'), L('Send us 5 to 10 works and a few words about you.', 'Ne trimiți 5–10 lucrări și câteva cuvinte despre tine.')],
    [L('We talk', 'Vorbim'), L('A video call to get to know each other and choose the first works. Afterwards you get the offer sheet.', 'Un apel video ca să ne cunoaștem și să alegem primele lucrări. După el primești fișa ofertei.')],
    [L('Preview', 'Previzualizarea'), L('We check every new work with a test print at our print studio. You choose in your Studio whether you want to see and approve the preview before launch: every time, only for numbered editions, or never. For numbered editions we also send you a physical proof.', 'Verificăm lucrările noi cu un print de test la tipografia noastră. Alegi din Studio dacă vrei să vezi și să aprobi previzualizarea înainte de lansare: de fiecare dată, doar la edițiile numerotate sau deloc. Pentru edițiile numerotate îți trimitem și o probă fizică.')],
    [L('Launch', 'Lansare'), L('We photograph your prints on real walls and write your story with you; the work goes live on the site and on social media.', 'Fotografiem printurile tale pe pereți reali și scriem povestea ta împreună; lucrarea apare pe site și pe rețele.')],
    [L('Studio', 'Studio'), L('You follow sales and payments in your own DOR Artist Studio.', 'Urmărești vânzările și plățile în propriul DOR Artist Studio.')]
  ];

  const rights = [
    [L('You keep the copyright.', 'Drepturile de autor rămân ale tale.'), L('Dor only gets the right to print and sell the works you choose, as wall prints.', 'Dor primește doar dreptul de a tipări și vinde lucrările pe care le alegi, ca printuri de perete.')],
    [L('Exclusive per work, only for wall prints.', 'Exclusivitate pe lucrare, doar pentru printuri de perete.'), L('A work on Dor is sold as a print or poster only on Dor. The original, exhibitions, your portfolio, social media and other kinds of products (a book cover, for example) stay free. Your other works are yours to sell anywhere.', 'O lucrare de pe Dor se vinde ca print sau poster doar pe Dor. Originalul, expozițiile, portofoliul, rețelele sociale și alte tipuri de produse (de exemplu o copertă de carte) rămân libere. Celelalte lucrări le vinzi oriunde.')],
    [L('No end date, at least 12 months.', 'Fără dată de final, minimum 12 luni.'), L('The agreement has no end date: nothing to renew or sign again. Each work just stays on Dor for at least 12 months from its launch.', 'Acordul nu are dată de final: nu se reînnoiește și nu se semnează din nou. Fiecare lucrare stă doar cel puțin 12 luni pe Dor de la lansare.')],
    [L('You can leave.', 'Poți pleca.'), L('After the first 12 months you can take any work down with 60 days’ notice; we finish the orders already placed.', 'După primele 12 luni poți retrage orice lucrare cu 60 de zile preaviz; onorăm comenzile deja plasate.')],
    [L('We can stop too.', 'Și noi putem opri.'), L('If a work does not find its people, we may stop selling it. The rights come back to you at once.', 'Dacă o lucrare nu-și găsește oamenii, putem înceta s-o vindem. Drepturile revin imediat la tine.')],
    [L('Numbered editions are never reprinted.', 'Edițiile numerotate nu se retipăresc niciodată.'), L('Once an edition is launched, those prints are never made again, on Dor or anywhere else. That is what protects their value.', 'Odată lansată o ediție, acele printuri nu se mai fac niciodată, nici pe Dor, nici în altă parte. Asta le protejează valoarea.')],
    [L('Nothing without your approval.', 'Nimic fără acordul tău.'), L('Sizes, crops and edition sizes are agreed with you. No other products and no changes to your work without your written consent.', 'Dimensiunile, încadrarea și tirajele se stabilesc cu tine. Niciun alt produs și nicio modificare a lucrării fără acordul tău scris.')],
    [L('Showing your work.', 'Prezentarea lucrărilor.'), L('We may show images of your works, always with your name, to promote them: on the site, on social media and in the press.', 'Putem arăta imagini ale lucrărilor, mereu cu numele tău, ca să le promovăm: pe site, pe rețele și în presă.')],
    [L('If Dor closes.', 'Dacă Dor se închide.'), L('The agreement ends at once, we stop selling and we delete your files.', 'Acordul se încheie imediat, oprim vânzarea și îți ștergem fișierele.')]
  ];

  const faq = [
    [L('Do I have to live in Romania?', 'Trebuie să locuiesc în România?'), L('We start with Romanian artists, wherever they live. Other countries from Eastern Europe follow.', 'Începem cu artiști români, oriunde ar locui. Urmează și alte țări din Estul Europei.')],
    [L('Does it cost me anything?', 'Mă costă ceva?'), L('No. You pay nothing to join, to be printed or to be promoted.', 'Nu. Nu plătești nimic ca să intri, să fii tipărit sau promovat.')],
    [L('How many works do I start with?', 'Cu câte lucrări încep?'), L('Usually 3 to 6, chosen together after our call. More can follow.', 'De obicei 3–6, alese împreună după apel. Pot urma și altele.')],
    [L('Do you accept work made with AI?', 'Acceptați lucrări făcute cu AI?'), L('No. Every work on Dor is made by the artist: by hand, or digitally, drawn and painted by you in Procreate, Photoshop and the like. Images made with AI image generators (Midjourney, DALL·E, Firefly and the like) are not accepted. When you propose a digital work, we may ask for a Procreate time-lapse, the file with its layers or your sketches; it shows how you made it, and with your OK a time-lapse can go on the work’s page.', 'Nu. Fiecare lucrare de pe Dor e făcută de artist: de mână sau digital, desenată și pictată de tine în Procreate, Photoshop și altele asemenea. Imaginile făcute cu generatoare AI (Midjourney, DALL·E, Firefly și altele asemenea) nu sunt acceptate. Când propui o lucrare digitală, s-ar putea să-ți cerem un time-lapse din Procreate, fișierul cu straturi sau schițele; arată cum ai lucrat, iar dacă ești de acord, un time-lapse poate apărea pe pagina lucrării.')],
    [L('What files do you need?', 'Ce fișiere vă trebuie?'), L('For digital work: the original file, ideally 300 dpi at the largest size you want to offer. If you only have the original (paper, canvas, embroidery), send us a clear photo when you propose it; if we accept it, we arrange [and pay for] turning it into a file: flat works on paper up to A3 are scanned, larger ones or on canvas are photographed with a colour card, usually where the work is. If the original has to travel, it goes insured and comes back to you. You get a copy of the file.', 'Pentru lucrări digitale: fișierul original, ideal 300 dpi la cea mai mare dimensiune pe care vrei s-o oferi. Dacă ai doar originalul (hârtie, pânză, broderie), ne trimiți o fotografie clară când o propui; dacă o acceptăm, organizăm [și plătim] noi transformarea ei în fișier: lucrările plate pe hârtie, până la A3, le scanăm; cele mai mari sau pe pânză le fotografiem cu card de culoare, de obicei acolo unde se află. Dacă originalul trebuie să călătorească, merge asigurat și se întoarce la tine. Primești o copie a fișierului.')],
    [L('What photos do you need of me?', 'Ce fotografii vă trebuie cu mine?'), L('To start, a few simple ones, following a one-page guide: a portrait in your space, your hands at work, your desk, a work in progress. A phone is enough.', 'La început, câteva simple, după un ghid de o pagină: un portret în spațiul tău, mâinile la lucru, masa de lucru, o lucrare în progres. Ajunge un telefon.')],
    [L('Will you photograph me professionally?', 'Mă fotografiați profesionist?'), L('Yes, once you reach [50] sales. A photographer comes to your home and studio for a few hours: portraits, your hands at work, your tools, your prints on your own walls. Dor pays for it. You see every photo and choose what gets published; nothing that shows your address or your family goes online. You can use the photos too, on your site and social media, with credit to the photographer.', 'Da, când ajungi la [50] de vânzări. Un fotograf vine la tine acasă și în atelier pentru câteva ore: portrete, mâinile la lucru, uneltele, printurile tale pe pereții tăi. Ședința o plătește Dor. Vezi fiecare poză și alegi ce se publică; nimic din care se vede adresa sau familia ta nu apare online. Pozele le poți folosi și tu, pe site-ul tău și pe rețele, cu creditul fotografului.')],
    [L('Can I show the offer to someone before signing?', 'Pot arăta oferta cuiva înainte să semnez?'), L('Please do. The offer sheet is written for exactly that.', 'Te rugăm. Fișa ofertei e scrisă exact pentru asta.')]
  ];

  const media = [L('Illustration', 'Ilustrație'), L('Painting', 'Pictură'), L('Photography', 'Fotografie'), L('Printmaking', 'Gravură'), L('Textile', 'Textile'), L('Other', 'Altceva')];
  const field = (id, label, type = 'text', ac = '', full = false, req = true) =>
    `<div class="field ${full ? 'full' : ''}"><label for="${id}">${label}${req ? '' : ` <span class="muted">(${L('optional', 'opțional')})</span>`}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${ac}" ${req ? 'required' : ''}><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>`;
  const rows = (list) => list.map(([b, p]) => `<li><b>${b}</b> ${p}</li>`).join('');

  root.innerHTML = `
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="${href('index.html')}">${L('Home', 'Acasă')}</a><span aria-hidden="true">/</span><span>${L('For artists', 'Pentru artiști')}</span></nav></div>

    <section class="wrap join-hero">
      <div class="join-copy">
        <p class="kicker">${L('For artists', 'Pentru artiști')}</p>
        <h1>${L('Your work, on walls across Europe.', 'Lucrările tale, pe pereți din toată Europa.')}</h1>
        <p class="lede">${L('Dor Editions publishes artists from Romania and Eastern Europe as prints and numbered editions, and sends them to homes from Lisbon to Helsinki. You make the work; we do everything else.', 'Dor Editions publică artiști din România și din Estul Europei ca printuri și ediții numerotate, și le trimite în case de la Lisabona la Helsinki. Tu creezi; noi ne ocupăm de tot restul.')}</p>
        <div class="join-cta"><a class="btn" href="#apply">${L('Apply to join', 'Aplică')}</a><a class="link-arrow" href="#paid">${L('How you are paid', 'Cum ești plătit')}</a></div>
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
        <h2>${L('Who does what', 'Cine ce face')}</h2>
        <div class="split-who">
          <div><h3>${L('You', 'Tu')}</h3><ul class="ticks">${you.map((x) => `<li>${icons.check}<span>${x}</span></li>`).join('')}</ul></div>
          <div><h3>Dor</h3><ul class="ticks">${dor.map((x) => `<li>${icons.check}<span>${x}</span></li>`).join('')}</ul></div>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <h2 class="reveal">${L('Why artists work with Dor', 'De ce lucrează artiștii cu Dor')}</h2>
      <div class="why-grid">${why.map(([h, p], i) => `<article class="why reveal"><span class="why-n">0${i + 1}</span><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
    </section>

    <section class="section wrap founding">
      <div class="founding-card reveal">
        <svg class="founding-arch" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/></svg>
        <div>
          <p class="kicker">${L('Founding artists', 'Artiști fondatori')}</p>
          <h2>${L('The first artists shape Dor with us.', 'Primii artiști construiesc Dor împreună cu noi.')}</h2>
          <p class="lede">${L('The first [20] artists get a founding bonus: a higher share on their first 150 sales, counted across all their works. They also get first access to numbered editions and a say in how the platform grows.', 'Primii [20] de artiști primesc un bonus de fondator: un procent mai mare pe primele 150 de vânzări, adunate din toate lucrările lor. Au și acces primul la edițiile numerotate și un cuvânt de spus în felul în care crește platforma.')}</p>
        </div>
      </div>
    </section>

    <section class="section rights-band" id="paid">
      <div class="wrap rights">
        <div><h2>${L('How you are paid', 'Cum ești plătit')}</h2><p class="muted" style="margin-top:12px">${L('The exact figures are in the offer sheet, sent after our first call.', 'Cifrele exacte sunt în fișa ofertei, trimisă după primul apel.')}</p></div>
        <ul class="rights-list">${rows(pay)}</ul>
      </div>
    </section>

    <section class="section wrap" id="how">
      <div class="section-head"><h2>${L('How it works', 'Cum funcționează')}</h2><p class="muted">${L('From the first email to your first sale, usually [4 to 6 weeks].', 'De la primul email la prima vânzare, de obicei [4–6 săptămâni].')}</p></div>
      <ol class="steps">${steps.map(([h, p]) => `<li class="reveal"><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    </section>

    <section class="section rights-band alt">
      <div class="wrap rights">
        <div><h2>${L('Your rights, in plain words', 'Drepturile tale, pe înțeles')}</h2><p class="muted" style="margin-top:12px">${L('A summary. The agreement itself says the same, in full.', 'Un rezumat. Acordul spune același lucru, pe larg.')}</p></div>
        <ul class="rights-list">${rows(rights)}</ul>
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
          <p class="lede">${L('We read every application and reply within [two weeks], yes or no. If we go ahead, you get the offer sheet after our first call.', 'Citim fiecare aplicație și răspundem în [două săptămâni], cu da sau nu. Dacă mergem mai departe, primești fișa ofertei după primul apel.')}</p>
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
