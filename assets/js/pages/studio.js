/* DOR Artist Studio: what one artist sees after logging in. Sample figures for Mihai Toma.
   Visible only to the artist; the public site never shows any of this. */
window.renderPage = function () {
  {
    const u = window.Dor.user();
    if (!u || u.role !== 'artist') {
      const L = (en, ro) => (window.Dor.LANG === 'ro' ? ro : en);
      document.querySelector('[data-root]').innerHTML = `<section class="wrap gate">
        <svg viewBox="0 0 104 124" width="64" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122" fill="none" stroke="currentColor" stroke-width="3"/></svg>
        <p class="kicker">DOR Artist Studio</p>
        <h1>${L('For Dor artists', 'Pentru artiștii Dor')}</h1>
        <p class="muted">${L('Sign in with your artist account to see your sales and payments.', 'Intră cu contul de artist ca să-ți vezi vânzările și plățile.')}</p>
        <div class="cta-row"><a class="btn" href="${window.Dor.href('login.html?role=artist')}">${L('Sign in', 'Intră în cont')}</a></div>
      </section>`;
      return;
    }
  }
  const { href, $, $$, esc, t, moneyExact: money, productById, sizeOf, artistById, LANG } = window.Dor;
  const ro = LANG === 'ro';
  const L = (en, r) => (ro ? r : en);
  const root = $('[data-root]');
  const a = artistById('mihai');

  /* Sample sales. "share" is the artist's amount per piece, sample only. */
  const works = [
    { id: 'firs', sold: { '30x40': 14, '50x70': 20, '70x100': 6 } },
    { id: 'ridges', sold: { '30x40': 12, '50x70': 16, '70x100': 8 } },
    { id: 'delta', sold: { '40x30': 6, '70x50': 8, '100x70': 3 } },
    { id: 'sheepfold', sold: { ed: 25 } }
  ];
  const share = { a4: 9, a4l: 9, '30x40': 10, '40x30': 10, '50x70': 16, '70x50': 16, '70x100': 24, '100x70': 24, ed: 40 };
  works.forEach((w) => {
    w.total = Object.values(w.sold).reduce((s, n) => s + n, 0);
    w.earned = Object.entries(w.sold).reduce((s, [k, n]) => s + n * share[k], 0);
  });
  const totalSold = works.reduce((s, w) => s + w.total, 0);
  const totalEarned = works.reduce((s, w) => s + w.earned, 0);

  const monthNames = ro ? ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const counts = [3, 4, 4, 6, 8, 10, 9, 7, 11, 13, 17, 20, 6]; // Dec 2025 … Dec 2026 (so far)
  const months = counts.map((n, i) => ({ m: (11 + i) % 12, y: i === 0 ? 2025 : 2026, n }));
  const perPrint = totalEarned / totalSold;
  months.forEach((m) => (m.eur = Math.round(m.n * perPrint)));
  months[months.length - 1].eur = totalEarned - months.slice(0, -1).reduce((s, m) => s + m.eur, 0);
  const current = months[months.length - 1];
  const lastFull = months[months.length - 2];

  const countries = [['DE', 35], ['RO', 23], ['NL', 16], ['GB', 10], ['FR', 9], ['AT', 8], ['IT', 7], ['other', 10]];
  const cName = { DE: L('Germany', 'Germania'), RO: L('Romania', 'România'), NL: L('Netherlands', 'Olanda'), GB: L('United Kingdom', 'Regatul Unit'), FR: L('France', 'Franța'), AT: L('Austria', 'Austria'), IT: L('Italy', 'Italia'), other: L('7 other countries', 'alte 7 țări') };

  const goal = 150; // founding bonus applies to the first 150 sales
  const pct = totalSold / goal;
  const yMax = 30;

  const payments = months.slice(0, -1).reverse().map((m, i) => ({
    label: `${monthNames[m.m]} ${m.y}`,
    eur: m.eur,
    date: `15 ${monthNames[(m.m + 1) % 12]} ${m.m === 11 ? m.y + 1 : m.y}`,
    paid: i > 0
  }));

  const sizeLabel = (k) => (k === 'ed' ? L('Numbered edition', 'Ediție numerotată') : sizeOf(k).label);
  const clockIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>';
  const alertIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v5M12 16v.5"/></svg>';
  const xIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/></svg>';
  const fullMonths = ro ? ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const day = (d, m, y) => `${d} ${monthNames[m]} ${y}`;

  /* ---------- state of this visit (nothing is stored) ---------- */
  const billing = {
    type: 'pfa', // pf: person paid as author's rights · pfa: PFA / II · srl: company
    name: 'Toma Mihai PFA', person: 'Mihai Toma', cui: '41234567', reg: 'F12/1234/2019', cnp: '',
    address: 'Str. Victoriei 21, Baia Mare, Maramureș', vat: false,
    iban: 'RO49 BTRL RONC RT00 1234 5678', bank: 'Banca Transilvania', holder: 'Toma Mihai PFA',
    email: 'facturi@mihaitoma.ro', selfBilling: true
  };
  const subs = [
    { id: 's1', story: L('The well at the bottom of the valley in Breb, where everyone stops on the way up. I painted it in October, when the grass had already turned.', 'Fântâna din fundul văii, la Breb, unde se oprește oricine urcă. Am pictat-o în octombrie, când iarba se îngălbenise deja.'), title: L('Well in the valley', 'Fântâna din vale'), img: 'assets/art/plain.svg', tech: L('Gouache on paper', 'Guașă pe hârtie'), sent: day(28, 9, 2026), status: 'proof', sizes: ['A4', '30 × 40', '50 × 70', '70 × 100'], note: L('The curator accepted it and we made a test print at our print studio. Look at the photo and the sizes we will sell it in: it is your work, so you have the last word. Nothing goes on the site without your yes.', 'Curatorul a acceptat-o și am făcut un print de test la tipografie. Uită-te la fotografie și la formatele în care o vom vinde: e lucrarea ta, deci tu ai ultimul cuvânt. Nimic nu apare pe site fără acordul tău.') },
    { id: 's2', story: L('My grandparents’ kitchen window in Bistrița, the frost growing in from the corners while the stove was lit.', 'Fereastra bucătăriei bunicilor din Bistrița, cu gheața crescând din colțuri în timp ce ardea soba.'), title: L('Winter at the window', 'Iarna la fereastră'), img: 'assets/art/winter-window.svg', tech: L('Digital drawing', 'Desen digital'), sent: day(2, 11, 2026), status: 'review', note: L('The curator usually answers within [10 working days].', 'Curatorul răspunde de obicei în [10 zile lucrătoare].') },
    { id: 's3', title: L('Block in the fog', 'Bloc în ceață'), img: 'assets/art/belt.svg', tech: L('Linocut', 'Linogravură'), sent: day(12, 8, 2026), status: 'declined', note: L('“We love it, but it sits very close to Ridges, already in the shop. Would you try a portrait version?” · Nicole, curator', '„Ne place mult, dar e foarte aproape de Creste, care e deja în magazin. Ai încerca o variantă pe verticală?” · Nicole, curator') }
  ];
  const stLabel = {
    sent: [L('Sent', 'Trimisă'), 'wait', clockIcon],
    review: [L('In review', 'În analiză'), 'wait', clockIcon],
    proof: [L('Accepted by the curator · check the preview', 'Acceptată de curator · verifică previzualizarea'), 'act', alertIcon],
    approved: [L('Preview approved · launching soon', 'Previzualizare aprobată · urmează lansarea'), 'ok', window.Dor.icons.check],
    changes: [L('You asked for a change', 'Ai cerut o modificare'), 'wait', clockIcon],
    declined: [L('Not this time', 'Nu de data asta'), 'no', xIcon]
  };
  const annexes = [
    { n: 1, title: L('Works at launch', 'Lucrările de la lansare'), date: day(14, 10, 2025) },
    { n: 2, title: L('Ridges', 'Creste'), date: day(20, 1, 2026), how: 'studio' },
    { n: 3, title: L('Delta at dawn', 'Delta în zori'), date: day(2, 5, 2026), how: 'studio' },
    { n: 4, title: L('Well in the valley', 'Fântâna din vale'), date: day(28, 9, 2026), how: 'studio' }
  ];
  const contractWorks = [
    { id: 'firs', launched: [1, 11, 2025] },
    { id: 'sheepfold', launched: [1, 11, 2025], edition: true },
    { id: 'ridges', launched: [3, 2, 2026] },
    { id: 'delta', launched: [8, 5, 2026] }
  ];
  const today = new Date(2026, 11, 10);
  const withdrawn = {};

  const TABS = [
    ['sales', L('Sales', 'Vânzări')],
    ['works', L('New work', 'Lucrări noi')],
    ['profile', L('Profile', 'Profil')],
    ['payments', L('Payments', 'Plăți')],
    ['billing', L('Payment details', 'Date de plată')],
    ['contract', L('Contract', 'Contract')]
  ];
  const want = new URLSearchParams(location.search).get('tab');
  let tab = TABS.some(([k]) => k === want) ? want : 'sales';
  const needsYou = () => subs.filter((x) => x.status === 'proof').length;

  root.innerHTML = `
    <section class="studio-top">
      <div class="wrap studio-head">
        <span class="studio-face"><img src="${a.portrait}" alt=""></span>
        <div>
          <p class="kicker">DOR Artist Studio</p>
          <h1>${L(`Hello, ${a.name.split(' ')[0]}`, `Bună, ${a.name.split(' ')[0]}`)}</h1>
          <p class="muted">${L('Only you can see this page. Updated every night.', 'Doar tu vezi această pagină. Se actualizează în fiecare noapte.')}</p>
        </div>
        <p class="placeholder-note studio-flag">${L('Prototype · sample figures', 'Prototip · cifre de probă')}</p>
      </div>
      <div class="wrap"><nav class="studio-tabs" role="tablist" aria-label="DOR Artist Studio">${TABS.map(([k, lbl]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" data-tab="${k}">${lbl}${k === 'works' ? '<span class="tab-badge" data-badge></span>' : ''}</button>`).join('')}</nav></div>
    </section>

    <section class="wrap studio-grid" role="tabpanel" id="panel-sales" aria-labelledby="tab-sales" data-panel="sales">
      <div class="kpis">
        <div class="kpi"><span class="kpi-l">${L('Pieces sold, all time', 'Lucrări vândute, total')}</span><span class="kpi-v">${totalSold}</span></div>
        <div class="kpi"><span class="kpi-l">${L(`Sold in ${monthNames[lastFull.m]}`, `Vândute în ${monthNames[lastFull.m]}`)}</span><span class="kpi-v">${lastFull.n}</span><span class="kpi-d">+${lastFull.n - months[months.length - 3].n} ${L(`vs ${monthNames[months[months.length - 3].m]}`, `față de ${monthNames[months[months.length - 3].m]}`)}</span></div>
        <div class="kpi"><span class="kpi-l">${L('Earned, all time', 'Câștigat, total')}</span><span class="kpi-v">${money(totalEarned)}</span></div>
        <div class="kpi"><span class="kpi-l">${L('Next payment', 'Următoarea plată')}</span><span class="kpi-v">${money(lastFull.eur)}</span><span class="kpi-d">${payments[0].date} · <button type="button" class="linkish" data-go="payments">${L('all payments', 'toate plățile')}</button></span></div>
      </div>
      <div class="studio-alert" data-alert hidden></div>

      <article class="panel goal">
        <h2 class="h-small">${L('Founding bonus', 'Bonus de fondator')}</h2>
        <svg class="goal-arch" viewBox="0 0 208 236" role="img" aria-label="${totalSold} / ${goal}">
          <path class="track" d="M8 230V104A96 96 0 0 1 200 104V230"/>
          <path class="fill" d="M8 230V104A96 96 0 0 1 200 104V230" pathLength="100" style="--p:${(pct * 100).toFixed(1)}"/>
          <text x="104" y="150" text-anchor="middle" class="goal-n">${totalSold}</text>
          <text x="104" y="180" text-anchor="middle" class="goal-of">${L('of', 'din')} ${goal}</text>
        </svg>
        <p class="muted small">${L(`Your higher founding share applies to your first ${goal} sales: ${goal - totalSold} still to go.`, `Procentul mai mare de fondator se aplică primelor tale ${goal} vânzări: mai sunt ${goal - totalSold}.`)}</p>
      </article>

      <article class="panel months">
        <div class="panel-head"><h2 class="h-small">${L('Pieces sold per month', 'Lucrări vândute pe lună')}</h2><span class="muted small">${L('December so far', 'Decembrie până acum')}: ${current.n}</span></div>
        <div class="bars" style="--max:${yMax}">
          <div class="bars-grid" aria-hidden="true">${[30, 20, 10, 0].map((v) => `<span><i>${v}</i></span>`).join('')}</div>
          ${months.map((m, i) => `<button type="button" class="bar ${i === months.length - 1 ? 'partial' : ''}" style="--v:${m.n}" data-tip="${monthNames[m.m]} ${m.y}: ${m.n} ${L('pieces', 'lucrări')} · ${money(m.eur)}${i === months.length - 1 ? L(' (so far)', ' (până acum)') : ''}" aria-label="${monthNames[m.m]} ${m.y}: ${m.n}"><span></span><em>${monthNames[m.m]}</em></button>`).join('')}
          <div class="tip" role="status" hidden></div>
        </div>
      </article>

      <article class="panel works">
        <h2 class="h-small">${L('Your works', 'Lucrările tale')}</h2>
        <div class="table-scroll"><table class="dtable">
          <thead><tr><th>${L('Work', 'Lucrare')}</th><th>${L('By size', 'Pe dimensiuni')}</th><th class="num">${L('Sold', 'Vândute')}</th><th class="num">${L('Earned', 'Câștigat')}</th></tr></thead>
          <tbody>${works.map((w) => {
            const p = productById(w.id);
            return `<tr><td><a class="work-cell" href="${href('product.html?id=' + p.id)}"><span class="wthumb" style="--ar:${window.Dor.arOf(p)}"><img src="${p.img}" alt=""></span><span><b>${esc(t(p.title))}</b><span class="muted small">${p.type === 'limited' ? L(`Edition of ${p.edition}`, `Ediție de ${p.edition}`) : L('Print', 'Print')}</span><span class="by-size-m small">${Object.entries(w.sold).map(([k, n]) => `${sizeLabel(k)} <b>${n}</b>`).join(' · ')}</span></span></a></td>
              <td><div class="by-size">${Object.entries(w.sold).map(([k, n]) => `<span><span class="muted">${sizeLabel(k)}</span> <b>${n}</b></span>`).join('')}</div></td>
              <td class="num"><b>${w.total}</b></td><td class="num">${money(w.earned)}</td></tr>`;
          }).join('')}</tbody>
          <tfoot><tr><td>${L('Total', 'Total')}</td><td></td><td class="num">${totalSold}</td><td class="num">${money(totalEarned)}</td></tr></tfoot>
        </table></div>
      </article>

      <article class="panel countries">
        <h2 class="h-small">${L('Where your work lives', 'Unde ajung lucrările tale')}</h2>
        <ul class="hbars">${countries.map(([c, n]) => `<li><span>${cName[c]}</span><span class="hb"><span style="width:${(n / countries[0][1]) * 100}%"></span></span><b>${n}</b></li>`).join('')}</ul>
      </article>
    </section>

    <section class="wrap studio-pane" role="tabpanel" id="panel-works" aria-labelledby="tab-works" data-panel="works" hidden>
      <div class="pane-head">
        <h2>${L('Propose a new work', 'Propune o lucrare nouă')}</h2>
        <p class="muted">${L('Send us a work you would like to see on Dor. The curator looks at every proposal and answers you here, yes or no, with a few words on why.', 'Trimite-ne o lucrare pe care ai vrea s-o vezi pe Dor. Curatorul se uită la fiecare propunere și îți răspunde aici, cu da sau nu și câteva cuvinte despre de ce.')}</p>
      </div>
      <div class="pane-grid">
        <form class="panel sub-form" novalidate data-subform>
          <fieldset class="checks src-pick"><legend>${L('What do you have?', 'Ce ai?')}</legend>
            <div class="seg" role="radiogroup">
              <label><input type="radio" name="src" value="digital" checked><span>${L('The digital file', 'Fișierul digital')}</span></label>
              <label><input type="radio" name="src" value="original"><span>${L('Only the original', 'Doar originalul')}</span></label>
            </div>
          </fieldset>
          <div class="orig-box" data-orig hidden>
            <p class="small">${L('No problem. If we accept it, we turn it into a file: flat works on paper up to A3 are scanned, anything larger or on canvas is photographed with a colour card, usually where the work is. If the original has to travel, it goes insured and comes back to you. You get a copy of the file. For now, send a clear photo so the curator can see the work.', 'Nicio problemă. Dacă o acceptăm, o transformăm noi în fișier: lucrările plate pe hârtie, până la A3, le scanăm; cele mai mari sau pe pânză le fotografiem cu card de culoare, de obicei acolo unde se află. Dacă originalul trebuie să călătorească, merge asigurat și se întoarce la tine. Primești o copie a fișierului. Deocamdată trimite o fotografie clară, ca să vadă curatorul lucrarea.')}</p>
            <div class="form-grid">
              <div class="field"><label for="w-dims">${L('Size of the original', 'Dimensiunea originalului')}</label><input id="w-dims" type="text" placeholder="50 × 65 cm"><span class="err" hidden>${L('Write the size, for example 50 × 65 cm.', 'Scrie dimensiunea, de exemplu 50 × 65 cm.')}</span></div>
              <div class="field"><label for="w-city">${L('Where it is', 'Unde se află')}</label><input id="w-city" type="text" placeholder="Cluj-Napoca"></div>
            </div>
          </div>
          <label class="drop big" data-drop>
            <input type="file" accept="image/*,.tif,.tiff,.pdf" data-file>
            <span class="drop-in"><span class="drop-thumb" data-thumb></span><span><b data-fname>${L('Choose the artwork file', 'Alege fișierul lucrării')}</b><span class="muted small" data-fhint>${L('JPG, PNG, TIFF or PDF, as large as you have it. For a first look a smaller file is fine.', 'JPG, PNG, TIFF sau PDF, cât de mare îl ai. Pentru o primă privire merge și unul mai mic.')}</span></span></span>
          </label>
          <span class="err" data-err-file hidden>${L('Add the artwork file.', 'Adaugă fișierul lucrării.')}</span>
          <div class="form-grid">
            <div class="field full"><label for="w-title">${L('Title', 'Titlu')}</label><input id="w-title" type="text" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
            <div class="field"><label for="w-tech">${L('Technique', 'Tehnica')}</label><select id="w-tech">${[['painting', L('Painting', 'Pictură')], ['drawing', L('Drawing', 'Desen')], ['print', L('Printmaking', 'Gravură')], ['digital', L('Digital illustration', 'Ilustrație digitală')], ['photo', L('Photography', 'Fotografie')], ['other', L('Other', 'Altă tehnică')]].map(([v, o]) => `<option value="${v}">${o}</option>`).join('')}</select></div>
            <div class="field"><label for="w-year">${L('Year', 'Anul')}</label><input id="w-year" type="text" inputmode="numeric" value="2026"></div>
            <div class="field full story-field">
              <label for="w-story">${L('The story of the work', 'Povestea lucrării')}</label>
              <span class="muted small" id="w-story-hint">${L('Where it comes from, when and how you made it, what you would like someone to feel with it on their wall. This text goes on the work’s page, so write it as you would tell it. We read it together with you and translate it into English.', 'De unde vine, când și cum ai făcut-o, ce ai vrea să simtă cine o are pe perete. Textul ajunge pe pagina lucrării, așa că scrie-l cum l-ai povesti. Îl citim împreună cu tine și îl traducem noi în engleză.')}</span>
              <textarea id="w-story" rows="7" maxlength="1500" required aria-describedby="w-story-hint w-story-count" placeholder="${L('For example: The well at the bottom of the valley in Breb, where everyone stops on the way up…', 'De exemplu: Fântâna din fundul văii, la Breb, unde se oprește oricine urcă…')}"></textarea>
              <span class="story-foot"><span class="err" hidden>${L('Write at least a few lines: it is what makes the work yours on the site.', 'Scrie măcar câteva rânduri: povestea face lucrarea a ta pe site.')}</span><span class="muted small" id="w-story-count" aria-live="polite">0 / 1500</span></span>
            </div>
          </div>
          <div class="field process-field" data-proc-box hidden>
            <span class="field-label">${L('How you made it', 'Cum ai făcut-o')} <span class="muted">${L('(optional, recommended)', '(opțional, recomandat)')}</span></span>
            <span class="muted small" id="w-proc-hint">${L('A Procreate time-lapse, the file with its layers (.procreate, .psd) or photos of your sketches. It shows the curator how the work was made; with your OK, a time-lapse can also go on the work’s page.', 'Un time-lapse din Procreate, fișierul cu straturi (.procreate, .psd) sau fotografii cu schițele. Îi arată curatorului cum ai lucrat; dacă ești de acord, un time-lapse poate apărea și pe pagina lucrării.')}</span>
            <label class="btn ghost small-btn"><input type="file" class="sr" multiple accept="video/*,image/*,.procreate,.psd,.tif,.tiff,.pdf" data-proc aria-describedby="w-proc-hint">${L('Add files', 'Adaugă fișiere')}</label>
            <span class="muted small" data-proc-list></span>
          </div>
          <fieldset class="checks"><legend>${L('You see it as', 'O vezi ca')}</legend>
            <label class="switch"><input type="checkbox" name="as" value="print" checked><span class="track" aria-hidden="true"></span><span>${L('A print', 'Print')}</span></label>
            <label class="switch"><input type="checkbox" name="as" value="ed"><span class="track" aria-hidden="true"></span><span>${L('A numbered edition', 'Ediție numerotată')}</span></label>
          </fieldset>
          <label class="agree"><input type="checkbox" id="w-own"><span>${L('The work is mine, and its prints are not sold anywhere else.', 'Lucrarea e a mea, iar printurile ei nu se vând în altă parte.')}</span></label>
          <label class="agree"><input type="checkbox" id="w-ai"><span>${L('I made it myself, without AI image generators (Midjourney, DALL·E, Firefly and the like).', 'Am făcut-o eu, fără generatoare de imagini AI (Midjourney, DALL·E, Firefly și altele asemenea).')}</span></label>
          <label class="agree"><input type="checkbox" id="w-contract"><span>${L('If it is accepted, I add it to my contract with Dor, on the same terms.', 'Dacă e acceptată, o adaug la contractul meu cu Dor, în aceleași condiții.')}</span></label>
          <span class="err" data-err-own hidden>${L('Please confirm all three.', 'Confirmă, te rog, toate trei.')}</span>
          <button class="btn" type="submit">${L('Send to the curator', 'Trimite curatorului')}</button>
        </form>
        <div class="sub-side">
          <h3 class="h-small">${L('Your proposals', 'Propunerile tale')}</h3>
          <ol class="sub-steps" aria-label="${L('How it goes', 'Cum decurge')}">${[L('Sent', 'Trimisă'), L('Curator reviews', 'Curatorul analizează'), L('Curator accepts', 'Curatorul acceptă'), L('Preview, if you want it', 'Previzualizare, dacă vrei'), L('On the site', 'Pe site')].map((x) => `<li>${x}</li>`).join('')}</ol>
          <fieldset class="panel pref" data-pref>
            <legend class="h-small">${L('Before a work goes live, I want to see its preview', 'Înainte de lansare vreau să văd previzualizarea')}</legend>
            ${[['always', L('Every time', 'De fiecare dată'), L('Photos of the test print and the sizes, for each work.', 'Fotografiile printului de test și formatele, la fiecare lucrare.')], ['editions', L('Only for numbered editions', 'Doar la edițiile numerotate'), L('Prints go live without asking you.', 'Printurile se lansează fără să te mai întrebăm.')], ['never', L('No, I trust you', 'Nu, am încredere în voi'), L('You get an email with the photos when each work goes live.', 'Primești un email cu fotografiile când apare fiecare lucrare.')]].map(([v, t1, t2]) => `<label class="pref-opt"><input type="radio" name="pref" value="${v}" ${v === 'always' ? 'checked' : ''}><span><b>${t1}</b><span class="muted small">${t2}</span></span></label>`).join('')}
            <p class="muted small">${L('For numbered editions we also send you a physical proof.', 'Pentru edițiile numerotate îți trimitem și o probă fizică.')}</p>
          </fieldset>
          <ul class="sub-list" data-sublist></ul>
          <p class="muted small">${L('An accepted work joins your contract by the tick you gave when you sent it. You get the annex as a PDF; nothing else to sign.', 'O lucrare acceptată intră în contract prin bifa pe care ai dat-o când ai trimis-o. Primești anexa în PDF; nu mai semnezi nimic altceva.')}</p>
        </div>
      </div>
    </section>

    <section class="wrap studio-pane" role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" data-panel="profile" hidden></section>
    <section class="wrap studio-pane" role="tabpanel" id="panel-payments" aria-labelledby="tab-payments" data-panel="payments" hidden></section>
    <section class="wrap studio-pane" role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" data-panel="billing" hidden></section>
    <section class="wrap studio-pane" role="tabpanel" id="panel-contract" aria-labelledby="tab-contract" data-panel="contract" hidden></section>
    <div style="height:clamp(48px,8vw,96px)"></div>`;

  /* ---------- tabs ---------- */
  const setTab = (k, focus) => {
    tab = k;
    $$('[data-tab]').forEach((b) => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); if (on) { const bar = b.parentElement; bar.scrollLeft = Math.max(0, b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2); } });
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== k; });
    const u = new URL(location.href);
    k === 'sales' ? u.searchParams.delete('tab') : u.searchParams.set('tab', k);
    history.replaceState(null, '', u);
    window.Dor.syncLinks();
  };
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('.studio-tabs').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = TABS.findIndex(([k]) => k === tab);
    setTab(TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0], true);
  });
  root.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { setTab(g.dataset.go); window.scrollTo({ top: 0, behavior: 'smooth' }); } });

  const drawAlert = () => {
    const n = needsYou();
    $('[data-badge]').textContent = n || '';
    $('[data-badge]').hidden = !n;
    const al = $('[data-alert]');
    al.hidden = !n;
    al.innerHTML = n ? `${alertIcon}<span>${L('The preview of a new work is ready: tell us if it looks right.', 'Previzualizarea unei lucrări noi e gata: spune-ne dacă arată cum trebuie.')}</span><button type="button" class="linkish" data-go="works">${L('See it', 'Vezi')}</button>` : '';
  };

  /* ---------- new work ---------- */
  root.addEventListener('change', (e) => {
    if (e.target.name !== 'pref') return;
    window.Dor.toast({ always: L('Saved: you see every preview.', 'Salvat: vezi fiecare previzualizare.'), editions: L('Saved: only numbered editions wait for you.', 'Salvat: doar edițiile numerotate te așteaptă.'), never: L('Saved: works go live without waiting for you.', 'Salvat: lucrările se lansează fără să te aștepte.') }[e.target.value]);
  });
  const drawSubs = () => {
    $('[data-sublist]').innerHTML = subs.map((x) => {
      const [lbl, cls, ic] = stLabel[x.status];
      return `<li class="sub-item" data-sub="${x.id}">
        <span class="sub-thumb">${x.img ? `<img src="${x.img}" alt="">` : ''}</span>
        <span class="sub-body">
          <b>${esc(x.title)}</b>
          <span class="muted small">${esc(x.tech)} · ${L('sent', 'trimisă')} ${x.sent}${x.src === 'original' ? ` · ${window.Dor.digitizeWay(x.dims, x.tech) === 'scan' ? L('original, Dor scans it', 'original, Dor îl scanează') : L('original, Dor photographs it', 'original, Dor îl fotografiază')}${x.dims ? ', ' + esc(x.dims) : ''}` : ''}</span>
          <span class="status ${cls}">${ic}${lbl}</span>
          ${x.story ? `<span class="sub-story small">${esc(x.story.length > 140 ? x.story.slice(0, 140).trim() + '…' : x.story)}</span>` : ''}
          ${x.note ? `<span class="sub-note small">${esc(x.note)}</span>` : ''}
          ${x.status === 'proof' ? `<span class="preview-box"><button type="button" class="pv-photo" data-zoom="${x.id}" aria-label="${L('Open the photos of the test print', 'Deschide fotografiile printului de test')}"><img src="${x.img}" alt=""><span class="pv-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg></span></button><span class="small"><b>${L('Photos of the test print, in daylight', 'Fotografiile printului de test, la lumină naturală')}</b><button type="button" class="linkish" data-zoom="${x.id}">${L('Open full size: whole print and a close-up of the paper', 'Deschide mare: printul întreg și un detaliu al hârtiei')}</button><span class="muted">${L('Sizes', 'Formate')}: ${x.sizes.join(' · ')} cm · ${L('paper', 'hârtie')}: [Hahnemühle Photo Rag 308 g]</span></span></span><span class="sub-actions"><button type="button" class="btn" data-approve="${x.id}">${L('The print looks right', 'Printul arată bine')}</button><button type="button" class="btn ghost" data-changes="${x.id}">${L('Something looks wrong', 'Ceva nu arată bine')}</button></span>
            <span class="sub-ask" data-ask="${x.id}" hidden><label class="sr" for="ask-${x.id}">${L('What should change?', 'Ce ar trebui schimbat?')}</label><textarea id="ask-${x.id}" rows="2" placeholder="${L('For example: the reds are too dark, the paper too shiny.', 'De exemplu: roșul e prea închis, hârtia prea lucioasă.')}"></textarea><button type="button" class="btn ghost" data-send-ask="${x.id}">${L('Send', 'Trimite')}</button></span>` : ''}
        </span>
      </li>`;
    }).join('');
    drawAlert();
  };
  $('[data-sublist]').addEventListener('click', (e) => {
    const ap = e.target.closest('[data-approve]'), ch = e.target.closest('[data-changes]'), sa = e.target.closest('[data-send-ask]');
    if (ap) {
      const x = subs.find((y) => y.id === ap.dataset.approve);
      x.status = 'approved'; x.note = L('We are preparing the launch and will tell you the date.', 'Pregătim lansarea și îți spunem data.');
      drawSubs(); window.Dor.toast(L('Thank you! The preview is approved.', 'Mulțumim! Previzualizarea e aprobată.'));
    }
    const z = e.target.closest('[data-zoom]');
    if (z) openViewer(subs.find((y) => y.id === z.dataset.zoom), z);
    if (ch) { const box = $(`[data-ask="${ch.dataset.changes}"]`); box.hidden = false; box.querySelector('textarea').focus(); }
    if (sa) {
      const x = subs.find((y) => y.id === sa.dataset.sendAsk);
      const txt = $(`#ask-${x.id}`).value.trim();
      if (!txt) { $(`#ask-${x.id}`).focus(); return; }
      x.status = 'changes'; x.note = L(`You wrote: “${txt}”. We make a new test print and show you a new photo.`, `Ai scris: „${txt}”. Facem un nou print de test și îți arătăm o fotografie nouă.`);
      drawSubs(); window.Dor.toast(L('Sent to the curator.', 'Trimis curatorului.'));
    }
  });

  $('#w-story').addEventListener('input', (e) => { $('#w-story-count').textContent = `${e.target.value.length} / 1500`; });
  /* Full-size viewer for the photos of a test print: the whole print and a close-up of the paper */
  const viewer = document.createElement('dialog');
  viewer.className = 'pv-viewer';
  viewer.setAttribute('aria-label', L('Photos of the test print', 'Fotografiile printului de test'));
  document.body.appendChild(viewer);
  let viewerFrom = null;
  const openViewer = (x, from) => {
    viewerFrom = from;
    viewer.innerHTML = `
      <div class="pv-top"><b>${esc(x.title)}</b><span class="muted small">${L('Test print', 'Print de test')} · 50 × 70 cm · [Hahnemühle Photo Rag 308 g]</span><button type="button" class="pv-close" data-close aria-label="${L('Close', 'Închide')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="pv-stage" data-stage><img src="${x.img}" alt="${L('Test print of', 'Printul de test pentru')} ${esc(x.title)}"></div>
      <div class="pv-bottom">
        <div class="seg pv-seg" role="radiogroup" aria-label="${L('View', 'Vedere')}"><label><input type="radio" name="pv" value="whole" checked><span>${L('Whole print', 'Printul întreg')}</span></label><label><input type="radio" name="pv" value="detail"><span>${L('Close-up of the paper', 'Detaliu al hârtiei')}</span></label></div>
        <p class="muted small">${L('Photographed in daylight, next to your original file. Screens differ a little; if something looks clearly off, tell us.', 'Fotografiat la lumină naturală, lângă fișierul tău original. Ecranele diferă puțin; dacă ceva arată clar altfel, spune-ne.')}</p>
        ${x.status === 'proof' ? `<div class="sub-actions"><button type="button" class="btn" data-v-ok="${x.id}">${L('The print looks right', 'Printul arată bine')}</button><button type="button" class="btn ghost" data-v-no="${x.id}">${L('Something looks wrong', 'Ceva nu arată bine')}</button></div>` : ''}
      </div>`;
    viewer.showModal();
    viewer.querySelector('[data-close]').focus();
  };
  const closeViewer = () => { viewer.close(); };
  viewer.addEventListener('close', () => { if (viewerFrom && document.body.contains(viewerFrom)) viewerFrom.focus(); });
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer || e.target.closest('[data-close]')) closeViewer();
    const ok = e.target.closest('[data-v-ok]'), no = e.target.closest('[data-v-no]');
    if (ok) { closeViewer(); $(`[data-approve="${ok.dataset.vOk}"]`).click(); }
    if (no) { closeViewer(); $(`[data-changes="${no.dataset.vNo}"]`).click(); }
  });
  viewer.addEventListener('change', (e) => { if (e.target.name === 'pv') viewer.querySelector('[data-stage]').classList.toggle('detail', e.target.value === 'detail'); });

  const isOrig = () => $('input[name=src]:checked').value === 'original';
  const srcTexts = () => {
    $('[data-orig]').hidden = !isOrig();
    if (!fileName) $('[data-fname]').textContent = isOrig() ? L('Choose a photo of the work', 'Alege o fotografie a lucrării') : L('Choose the artwork file', 'Alege fișierul lucrării');
    $('[data-fhint]').textContent = isOrig() ? L('A phone photo is enough: straight on, in daylight, the whole work in frame.', 'Ajunge o fotografie cu telefonul: din față, la lumină naturală, cu toată lucrarea în cadru.') : L('JPG, PNG, TIFF or PDF, as large as you have it. For a first look a smaller file is fine.', 'JPG, PNG, TIFF sau PDF, cât de mare îl ai. Pentru o primă privire merge și unul mai mic.');
  };
  $$('input[name=src]').forEach((r) => r.addEventListener('change', srcTexts));
  // "How you made it" shows only for a digital file of a digital illustration.
  const procBox = () => {
    const show = !isOrig() && $('#w-tech').value === 'digital';
    $('[data-proc-box]').hidden = !show;
    if (!show && procFiles.length) { procFiles = []; $('[data-proc]').value = ''; $('[data-proc-list]').textContent = ''; }
  };
  $('#w-tech').addEventListener('change', procBox);
  $$('input[name=src]').forEach((r) => r.addEventListener('change', procBox));
  const fileIn = $('[data-file]');
  let fileImg = null, fileName = '';
  fileIn.addEventListener('change', () => {
    const f = fileIn.files[0];
    if (!f) return;
    fileName = f.name;
    $('[data-fname]').textContent = f.name;
    $('[data-err-file]').hidden = true;
    if (f.type.startsWith('image/') && f.size < 25e6) {
      const r = new FileReader();
      r.onload = () => { fileImg = r.result; $('[data-thumb]').style.backgroundImage = `url("${fileImg}")`; };
      r.readAsDataURL(f);
    } else { fileImg = null; $('[data-thumb]').style.backgroundImage = ''; }
  });
  const drop = $('[data-drop]');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files.length) { fileIn.files = e.dataTransfer.files; fileIn.dispatchEvent(new Event('change')); } });

  let procFiles = [];
  $('[data-proc]').addEventListener('change', (e) => {
    procFiles = [...e.target.files].map((f) => f.name);
    $('[data-proc-list]').textContent = procFiles.join(' · ');
  });
  $('[data-subform]').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#w-title');
    let ok = true;
    if (!fileName) { $('[data-err-file]').hidden = false; ok = false; }
    const dims = $('#w-dims');
    const dimsOk = !isOrig() || !!dims.value.trim();
    dims.nextElementSibling.hidden = dimsOk; if (!dimsOk) ok = false;
    title.nextElementSibling.hidden = !!title.value.trim(); if (!title.value.trim()) ok = false;
    const story = $('#w-story');
    const storyOk = story.value.trim().length >= 40;
    $('.story-foot .err').hidden = storyOk; if (!storyOk) ok = false;
    const both = $('#w-own').checked && $('#w-ai').checked && $('#w-contract').checked;
    $('[data-err-own]').hidden = both; if (!both) ok = false;
    if (!ok) { (!dimsOk ? dims : !fileName ? fileIn : !title.value.trim() ? title : !storyOk ? story : !$('#w-own').checked ? $('#w-own') : !$('#w-ai').checked ? $('#w-ai') : $('#w-contract')).focus(); return; }
    const d = today;
    subs.unshift({ id: 'n' + subs.length, src: isOrig() ? 'original' : 'digital', dims: dims.value.trim(), process: procFiles, story: story.value.trim(), title: title.value.trim(), img: fileImg, tech: $('#w-tech').selectedOptions[0].textContent, sent: day(d.getDate(), d.getMonth(), d.getFullYear()), status: 'sent', note: L('The curator usually answers within [10 working days].', 'Curatorul răspunde de obicei în [10 zile lucrătoare].') });
    e.target.reset(); fileImg = null; fileName = ''; procFiles = []; $('[data-proc-list]').textContent = ''; $('#w-story-count').textContent = '0 / 1500';
    $('[data-thumb]').style.backgroundImage = ''; srcTexts(); procBox();
    drawSubs();
    window.Dor.toast(L('Sent. You will find the answer here.', 'Trimisă. Răspunsul îl găsești aici.'));
  });

  /* ---------- profile ---------- */
  const prof = { place: t(a.place), short: t(a.short), bio: a.bio.ro, bioEn: a.bio.en, site: 'mihaitoma.ro', insta: '@mihai.toma.desenează', portrait: a.portrait, pending: false };
  const drawPreview = () => {
    $('[data-pv-place]').textContent = prof.place;
    $('[data-pv-short]').textContent = prof.short;
    $('[data-pv-bio]').textContent = ro ? prof.bio : (prof.bioEn || prof.bio);
    $('[data-pv-img]').src = prof.portrait;
    $('[data-pv-links]').textContent = [prof.site, prof.insta].filter(Boolean).join(' · ');
  };
  const drawProfile = () => {
    const pane = $('[data-panel="profile"]');
    pane.innerHTML = `
      <div class="pane-head">
        <h2>${L('Your profile', 'Profilul tău')}</h2>
        <p class="muted">${L('What people read about you on your artist page and next to every work. Changes go to the curator first; until they are approved, the site keeps the current version.', 'Ce citesc oamenii despre tine pe pagina ta de artist și lângă fiecare lucrare. Modificările ajung întâi la curator; până le aprobă, pe site rămâne versiunea de acum.')}</p>
      </div>
      <div class="studio-alert ${prof.pending ? '' : 'ok'}">${prof.pending ? clockIcon : window.Dor.icons.check}<span>${prof.pending ? L('Your changes are with the curator. You will see here when they are live.', 'Modificările tale sunt la curator. Vezi aici când apar pe site.') : L('Your profile is live.', 'Profilul tău e publicat.')}</span><a class="linkish" href="${href('artist.html?id=' + a.id)}">${L('See your public page', 'Vezi pagina ta publică')}</a></div>
      <div class="pane-grid">
        <form class="panel sub-form" novalidate data-profform>
          <label class="drop big"><input type="file" accept="image/*" data-pfile><span class="drop-in"><span class="drop-thumb" style="background-image:url('${prof.portrait}')" data-pthumb></span><span><b>${L('Portrait', 'Portret')}</b><span class="muted small">${L('A photo of you, ideally where you work. Upright, at least 1200 px tall.', 'O fotografie cu tine, ideal acolo unde lucrezi. Pe verticală, cel puțin 1200 px înălțime.')}</span></span></span></label>
          <div class="form-grid">
            <div class="field"><label for="p-place">${L('Where you work', 'Unde lucrezi')}</label><input id="p-place" type="text" value="${esc(prof.place)}" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span></div>
            <div class="field"><label for="p-short">${L('In one line', 'Într-un rând')}</label><input id="p-short" type="text" maxlength="90" value="${esc(prof.short)}" required><span class="err" hidden>${L('Please fill this in.', 'Completează acest câmp.')}</span><span class="muted small">${L('Shown under your name on cards. Up to 90 characters.', 'Apare sub numele tău pe carduri. Cel mult 90 de caractere.')}</span></div>
            <div class="field full story-field"><label for="p-bio">${L('About you', 'Despre tine')}</label><span class="muted small">${L('How you started, what you make and why, where you work. Written in the first or third person, as you prefer.', 'Cum ai început, ce faci și de ce, unde lucrezi. La persoana întâi sau a treia, cum preferi.')}</span><textarea id="p-bio" rows="6" maxlength="1200" required>${esc(prof.bio)}</textarea><span class="err" hidden>${L('Write at least a few lines.', 'Scrie măcar câteva rânduri.')}</span></div>
            <div class="field full"><label for="p-bio-en">${L('About you, in English', 'Despre tine, în engleză')} <span class="muted">${L('(optional: otherwise we translate it)', '(opțional: altfel îl traducem noi)')}</span></label><textarea id="p-bio-en" rows="4" maxlength="1200">${esc(prof.bioEn)}</textarea></div>
            <div class="field"><label for="p-site">${L('Website', 'Site')} <span class="muted">${L('(optional)', '(opțional)')}</span></label><input id="p-site" type="text" value="${esc(prof.site)}"></div>
            <div class="field"><label for="p-insta">Instagram <span class="muted">${L('(optional)', '(opțional)')}</span></label><input id="p-insta" type="text" value="${esc(prof.insta)}"></div>
          </div>
          <button class="btn" type="submit">${L('Send to the curator', 'Trimite curatorului')}</button>
        </form>
        <aside class="prof-preview" aria-label="${L('Preview', 'Previzualizare')}">
          <p class="kicker">${L('Preview of your page', 'Așa arată pagina ta')}</p>
          <div class="pv-card">
            <span class="studio-face"><img src="" alt="" data-pv-img></span>
            <div><h3>${esc(a.name)}</h3><p class="muted small" data-pv-place></p></div>
            <p class="pv-short" data-pv-short></p>
            <p class="pv-bio" data-pv-bio></p>
            <p class="muted small" data-pv-links></p>
          </div>
        </aside>
      </div>`;
    drawPreview();
  };
  const profPane = $('[data-panel="profile"]');
  profPane.addEventListener('input', (e) => {
    const map = { 'p-place': 'place', 'p-short': 'short', 'p-bio': 'bio', 'p-bio-en': 'bioEn', 'p-site': 'site', 'p-insta': 'insta' };
    if (map[e.target.id]) { prof[map[e.target.id]] = e.target.value; drawPreview(); }
  });
  profPane.addEventListener('change', (e) => {
    if (!e.target.matches('[data-pfile]')) return;
    const fl = e.target.files[0];
    if (!fl || !fl.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = () => { prof.portrait = r.result; $('[data-pthumb]').style.backgroundImage = `url("${r.result}")`; drawPreview(); };
    r.readAsDataURL(fl);
  });
  profPane.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    [['p-place', 1], ['p-short', 1], ['p-bio', 40]].forEach(([id, min]) => {
      const el = $('#' + id); const bad = el.value.trim().length < min;
      el.parentElement.querySelector('.err').hidden = !bad; el.setAttribute('aria-invalid', bad); if (bad && !first) first = el;
    });
    if (first) { first.focus(); return; }
    prof.pending = true; drawProfile();
    window.Dor.toast(L('Sent. The curator will look at it soon.', 'Trimis. Curatorul se uită în curând.'));
  });

  /* ---------- payments ---------- */
  const isPerson = () => billing.type === 'pf';
  const withheld = (eur) => Math.round(eur * 0.06); // sample only: 10% tax on 60% of the gross; the accountant sets the real figure
  const drawPayments = () => {
    const pane = $('[data-panel="payments"]');
    const rows = payments.slice(0, 8);
    const docName = (p, i) => (isPerson() ? L(`Payment slip · ${p.label}`, `Stat de plată · ${p.label}`) : L(`Invoice DOR-MT-${String(11 - i).padStart(3, '0')}`, `Factură DOR-MT-${String(11 - i).padStart(3, '0')}`));
    pane.innerHTML = `
      <div class="pane-head">
        <h2>${L('Payments and documents', 'Plăți și documente')}</h2>
        <p class="muted">${isPerson()
          ? L('You are paid as an author, so you issue no invoice. Each month we withhold the income tax and any contributions due, pay them to the state for you and send you a payment slip. [To be confirmed with our accountant.]', 'Ești plătit ca autor, deci nu emiți factură. În fiecare lună reținem impozitul pe venit și contribuțiile datorate, le plătim la stat pentru tine și îți trimitem un stat de plată. [De confirmat cu contabilul.]')
          : L('Each month we issue the invoice in your name and on your behalf (self-billing, as agreed in your contract) and send it to e-Factura. You have 3 days to check it; then it counts as accepted and the money leaves on the 15th.', 'În fiecare lună emitem factura în numele și pe seama ta (autofacturare, cum am stabilit în contract) și o trimitem în e-Factura. Ai 3 zile s-o verifici; apoi se consideră acceptată, iar banii pleacă pe 15.')}</p>
      </div>
      ${isPerson() ? '' : `<div class="studio-alert" data-inv-alert>${alertIcon}<span>${L(`Invoice DOR-MT-011 for ${fullMonths[lastFull.m]} is ready: ${money(payments[0].eur)}. Please check it by 12 Dec.`, `Factura DOR-MT-011 pentru ${fullMonths[lastFull.m]} e gata: ${money(payments[0].eur)}. Verific-o până pe 12 dec.`)}</span><span class="sub-actions"><button type="button" class="btn" data-inv-ok>${L('It is correct', 'E corectă')}</button><button type="button" class="btn ghost" data-inv-flag>${L('Something is wrong', 'Ceva nu e în regulă')}</button></span></div>`}
      <article class="panel">
        <div class="table-scroll"><table class="dtable pay-table">
          <thead><tr><th>${L('Sales in', 'Vânzări din')}</th><th>${L('Paid on', 'Plătit pe')}</th>${isPerson() ? `<th class="num">${L('Gross', 'Brut')}</th><th class="num">${L('Withheld', 'Reținut')}</th><th class="num">${L('Paid to you', 'Primit')}</th>` : `<th class="num">${L('Amount', 'Sumă')}</th>`}<th>${L('Document', 'Document')}</th><th>${L('Status', 'Stare')}</th></tr></thead>
          <tbody>${rows.map((p, i) => `<tr><td>${p.label}</td><td>${p.date}</td>${isPerson() ? `<td class="num">${money(p.eur)}</td><td class="num muted">−${money(withheld(p.eur))}</td><td class="num"><b>${money(p.eur - withheld(p.eur))}</b></td>` : `<td class="num">${money(p.eur)}</td>`}<td><button type="button" class="linkish" data-doc>${docName(p, i)} · PDF</button></td><td><span class="status ${p.paid ? 'ok' : 'wait'}">${p.paid ? window.Dor.icons.check : clockIcon}${p.paid ? L('Paid', 'Plătit') : L('Scheduled', 'Programat')}</span></td></tr>`).join('')}</tbody>
        </table></div>
        ${isPerson() ? `<p class="muted small">${L('Withheld amounts here are a sample. The exact tax and contributions depend on your situation and are worked out by our accountant.', 'Sumele reținute de aici sunt de probă. Impozitul și contribuțiile exacte depind de situația ta și le calculează contabilul nostru.')}</p>` : ''}
        <div class="sub-actions"><button class="btn ghost" type="button" data-doc>${L('Monthly sales report (PDF)', 'Raportul lunar de vânzări (PDF)')}</button><button class="btn ghost" type="button" data-doc>${isPerson() ? L('Income certificate 2025 (PDF)', 'Adeverință de venit 2025 (PDF)') : L('Yearly statement 2025 (PDF)', 'Situația anuală 2025 (PDF)')}</button></div>
      </article>`;
  };
  $('[data-panel="payments"]').addEventListener('click', (e) => {
    if (e.target.closest('[data-doc]')) window.Dor.toast(L('Prototype: documents will come as PDF.', 'Prototip: documentele vor fi în format PDF.'));
    if (e.target.closest('[data-inv-ok]')) { $('[data-inv-alert]').innerHTML = `${window.Dor.icons.check}<span>${L('Thank you. The payment leaves on 15 Dec.', 'Mulțumim. Plata pleacă pe 15 dec.')}</span>`; $('[data-inv-alert]').classList.add('ok'); }
    if (e.target.closest('[data-inv-flag]')) window.Dor.toast(L('Prototype: this opens a message to us, and the invoice waits until we sort it out.', 'Prototip: aici ne scrii, iar factura așteaptă până lămurim.'));
  });

  /* ---------- payment details ---------- */
  const drawBilling = () => {
    const pane = $('[data-panel="billing"]');
    const b = billing;
    const firm = b.type !== 'pf';
    const f = (id, label, val, opt = {}) => `<div class="field ${opt.full ? 'full' : ''}"><label for="${id}">${label}</label><input id="${id}" type="text" value="${esc(val)}" ${opt.mode ? `inputmode="${opt.mode}"` : ''} ${opt.ph ? `placeholder="${opt.ph}"` : ''} ${opt.req === false ? '' : 'required'} autocomplete="off"><span class="err" hidden>${opt.err || L('Please fill this in.', 'Completează acest câmp.')}</span>${opt.hint ? `<span class="muted small">${opt.hint}</span>` : ''}</div>`;
    pane.innerHTML = `
      <div class="pane-head">
        <h2>${L('Payment details', 'Date de plată')}</h2>
        <p class="muted">${L('Who we pay and where. We use these details for your invoices or payment slips and for the bank transfer.', 'Pe cine plătim și unde. Folosim aceste date pentru facturi sau state de plată și pentru transferul bancar.')}</p>
      </div>
      <form class="panel bill-form" novalidate data-billform>
        <div class="step"><h3 class="h-small">${L('You are paid as', 'Ești plătit ca')}</h3>
          <div class="seg three" role="radiogroup" aria-label="${L('You are paid as', 'Ești plătit ca')}">${[['pf', L('Private person', 'Persoană fizică'), L('author’s rights', 'drepturi de autor')], ['pfa', 'PFA / II', L('sole trader', 'activitate independentă')], ['srl', L('Company', 'Firmă'), 'SRL']].map(([v, t1, t2]) => `<label><input type="radio" name="btype" value="${v}" ${b.type === v ? 'checked' : ''}><span>${t1} <em class="muted">${t2}</em></span></label>`).join('')}</div>
        </div>
        <div class="form-grid">
          ${firm ? f('b-name', b.type === 'srl' ? L('Company name', 'Denumirea firmei') : L('Name of the PFA / II', 'Denumirea PFA / II'), b.name, { full: true })
                 : f('b-person', L('Full name, as on your ID', 'Numele complet, ca în buletin'), b.person, { full: true })}
          ${firm ? f('b-cui', L('Tax code (CUI)', 'Cod fiscal (CUI)'), b.cui, { mode: 'numeric', err: L('Check the tax code.', 'Verifică codul fiscal.') }) + f('b-reg', L('Trade register no.', 'Nr. Registrul Comerțului'), b.reg, { ph: 'F12/1234/2019' })
                 : f('b-cnp', L('Personal number (CNP)', 'CNP'), b.cnp, { mode: 'numeric', err: L('A CNP has 13 digits.', 'CNP-ul are 13 cifre.'), hint: L('Needed by law to pay the tax withheld for you.', 'Ne trebuie prin lege ca să plătim impozitul reținut pentru tine.') })}
          ${f('b-addr', firm ? L('Registered address', 'Sediul') : L('Home address', 'Adresa de domiciliu'), b.address, { full: true })}
          ${firm ? `<label class="switch field full"><input type="checkbox" id="b-vat" ${b.vat ? 'checked' : ''}><span class="track" aria-hidden="true"></span><span>${L('Registered for VAT', 'Plătitor de TVA')}</span></label>` : ''}
        </div>
        <div class="step"><h3 class="h-small">${L('Bank account', 'Contul bancar')}</h3></div>
        <div class="form-grid">
          ${f('b-iban', 'IBAN', b.iban, { full: true, err: L('Check the IBAN.', 'Verifică IBAN-ul.'), hint: L('If you change it, we email you to confirm before any money goes to the new account.', 'Dacă îl schimbi, îți scriem pe email să confirmi înainte să trimitem bani în noul cont.') })}
          ${f('b-bank', L('Bank', 'Banca'), b.bank)}
          ${f('b-holder', L('Account holder', 'Titularul contului'), firm ? b.holder : b.person)}
          ${f('b-email', firm ? L('Email for invoices', 'Email pentru facturi') : L('Email for payment slips', 'Email pentru statele de plată'), b.email, { full: true, mode: 'email', err: L('Check the email address.', 'Verifică adresa de email.') })}
        </div>
        ${firm ? `<label class="agree"><input type="checkbox" id="b-self" ${b.selfBilling ? 'checked' : ''}><span>${L('I agree that Dor issues my invoices in my name and on my behalf (self-billing) and sends them to e-Factura. I check each one here within 3 days.', 'Sunt de acord ca Dor să-mi emită facturile în numele și pe seama mea (autofacturare) și să le trimită în e-Factura. Le verific aici, pe fiecare, în 3 zile.')}</span></label>
          <span class="err" data-err-self hidden>${L('Without this we cannot issue your invoices: you would send them to us yourself each month.', 'Fără acest acord nu-ți putem emite noi facturile: ar trebui să ni le trimiți tu, în fiecare lună.')}</span>` : ''}
        <div class="sub-actions"><button class="btn" type="submit">${L('Save', 'Salvează')}</button><span class="muted small">${L('Saved details apply from the next payment.', 'Datele salvate se aplică de la următoarea plată.')}</span></div>
      </form>`;
  };
  const billPane = $('[data-panel="billing"]');
  billPane.addEventListener('change', (e) => {
    if (e.target.name === 'btype') {
      const keep = (id, k) => { const el = $('#' + id); if (el) billing[k] = el.value; };
      keep('b-addr', 'address'); keep('b-iban', 'iban'); keep('b-bank', 'bank'); keep('b-email', 'email');
      billing.type = e.target.value; drawBilling(); drawPayments(); $(`input[name="btype"][value="${billing.type}"]`).focus();
    }
  });
  billPane.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    const check = (id, ok) => { const el = $('#' + id); if (!el) return; const bad = !ok(el.value.trim()); el.nextElementSibling.hidden = !bad; el.setAttribute('aria-invalid', bad); if (bad && !first) first = el; };
    const filled = (v) => v.length > 0;
    ['b-name', 'b-person', 'b-reg', 'b-addr', 'b-bank', 'b-holder'].forEach((id) => check(id, filled));
    check('b-cui', (v) => /^(RO)?\d{2,10}$/i.test(v.replace(/\s/g, '')));
    check('b-cnp', (v) => /^\d{13}$/.test(v));
    check('b-iban', (v) => /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v.replace(/\s/g, '').toUpperCase()));
    check('b-email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v));
    const self = $('#b-self');
    if (self) { $('[data-err-self]').hidden = self.checked; if (!self.checked && !first) first = self; }
    if (first) { first.focus(); return; }
    ['name', 'person', 'cui', 'reg', 'cnp', 'address', 'iban', 'bank', 'holder', 'email'].forEach((k) => { const el = $('#b-' + (k === 'address' ? 'addr' : k)); if (el) billing[k] = el.value.trim(); });
    window.Dor.toast(L('Saved. They apply from the next payment.', 'Salvat. Se aplică de la următoarea plată.'));
  });

  /* ---------- contract ---------- */
  const addMonths = ([d, m, y], n) => new Date(y, m + n, d);
  const fmtDate = (dt) => day(dt.getDate(), dt.getMonth(), dt.getFullYear());
  const drawContract = () => {
    const pane = $('[data-panel="contract"]');
    pane.innerHTML = `
      <div class="pane-head">
        <h2>${L('Your contract', 'Contractul tău')}</h2>
        <p class="muted">${L('What you signed with Dor, the works it covers, and what you can do with each of them.', 'Ce ai semnat cu Dor, lucrările pe care le cuprinde și ce poți face cu fiecare dintre ele.')}</p>
      </div>
      <div class="pane-grid">
        <article class="panel doc-card">
          <span class="doc-ic" aria-hidden="true"><svg viewBox="0 0 104 124"><path d="M4 122V52A48 48 0 0 1 100 52V122"/></svg></span>
          <div>
            <h3 class="h-small">${L('Collaboration agreement', 'Acord de colaborare')} · DOR-A-2025-007</h3>
            <span class="status ok">${window.Dor.icons.check}${L('Signed electronically on 14 Nov 2025', 'Semnat electronic pe 14 nov 2025')}</span>
          </div>
          <dl class="doc-dl">
            <dt>${L('Parties', 'Părți')}</dt><dd>Dor Editions [SRL] · ${esc(billing.type === 'pf' ? billing.person : billing.name)}</dd>
            <dt>${L('Founding bonus', 'Bonus de fondator')}</dt><dd>${L(`Active: ${totalSold} of ${goal} sales`, `Activ: ${totalSold} din ${goal} vânzări`)}</dd>
            <dt>${L('Payments', 'Plăți')}</dt><dd>${L('Monthly, by the 15th', 'Lunar, până pe 15')}</dd>
            <dt>${L('Exclusivity', 'Exclusivitate')}</dt><dd>${L('Wall prints of the works below. No end date; each work stays at least 12 months from its launch', 'Printurile de perete ale lucrărilor de mai jos. Fără dată de final; fiecare lucrare stă cel puțin 12 luni de la lansare')}</dd>
          </dl>
          <div class="sub-actions"><button class="btn ghost" type="button" data-doc>${L('Download the signed PDF', 'Descarcă PDF-ul semnat')}</button></div>
        </article>
        <article class="panel">
          <h3 class="h-small">${L('Annexes: works added to the contract', 'Anexe: lucrările adăugate la contract')}</h3>
          <ul class="annex-list">${annexes.map((x) => `<li><span>${L('Annex', 'Anexa')} ${x.n} · ${esc(x.title)}${x.how === 'studio' ? `<span class="muted small"> · ${L('agreed when you sent it, active once accepted', 'acceptată la trimitere, activă de la acceptare')}</span>` : ''}</span><span class="muted small">${x.date}</span><button type="button" class="linkish" data-doc>PDF</button></li>`).join('')}
          </ul>
        </article>
      </div>
      <article class="panel">
        <h3 class="h-small">${L('Works in the contract', 'Lucrările din contract')}</h3>
        <div class="table-scroll"><table class="dtable">
          <thead><tr><th>${L('Work', 'Lucrare')}</th><th>${L('Launched', 'Lansată')}</th><th>${L('Minimum until', 'Minimum până la')}</th><th>${L('Withdraw', 'Retragere')}</th></tr></thead>
          <tbody>${contractWorks.map((w) => {
            const p = productById(w.id);
            const until = addMonths(w.launched, 12);
            const can = until <= today;
            const off = withdrawn[w.id];
            const action = w.edition
              ? `<span class="muted small">${L('A numbered edition is never reprinted; it sells until the last piece.', 'O ediție numerotată nu se retipărește; se vinde până la ultima bucată.')}</span>`
              : off ? `<span class="status wait">${clockIcon}${L(`Leaves the shop on ${off}`, `Iese din magazin pe ${off}`)}</span>`
              : can ? `<button type="button" class="btn ghost" data-withdraw="${w.id}">${L('Withdraw', 'Retrage')}</button>`
              : `<span class="muted small">${L(`Possible from ${fmtDate(until)}`, `Posibilă din ${fmtDate(until)}`)}</span>`;
            return `<tr><td><a class="work-cell" href="${href('product.html?id=' + p.id)}"><span class="wthumb" style="--ar:${window.Dor.arOf(p)}"><img src="${p.img}" alt=""></span><span><b>${esc(t(p.title))}</b></span></a></td><td>${fmtDate(new Date(w.launched[2], w.launched[1], w.launched[0]))}</td><td>${w.edition ? '—' : fmtDate(until)}</td><td data-wcell="${w.id}">${action}</td></tr>`;
          }).join('')}</tbody>
        </table></div>
        <p class="muted small">${L('After the first 12 months you can withdraw any print with 60 days’ notice. Orders already placed are still sent.', 'După primele 12 luni poți retrage orice print cu 60 de zile preaviz. Comenzile deja plasate se trimit.')}</p>
      </article>`;
  };
  $('[data-panel="contract"]').addEventListener('click', (e) => {
    if (e.target.closest('[data-doc]')) window.Dor.toast(L('Prototype: documents will come as PDF.', 'Prototip: documentele vor fi în format PDF.'));
    const w = e.target.closest('[data-withdraw]');
    if (w) {
      const id = w.dataset.withdraw;
      const leave = new Date(today.getTime() + 60 * 864e5);
      const cell = $(`[data-wcell="${id}"]`);
      cell.innerHTML = `<span class="confirm-inline"><span class="small">${L(`It leaves the shop on ${fmtDate(leave)}. Sure?`, `Iese din magazin pe ${fmtDate(leave)}. Sigur?`)}</span><button type="button" class="btn ghost" data-wyes="${id}">${L('Yes, withdraw', 'Da, retrage')}</button><button type="button" class="linkish" data-wno>${L('Cancel', 'Renunță')}</button></span>`;
      cell.querySelector('[data-wyes]').focus();
    }
    const y = e.target.closest('[data-wyes]');
    if (y) { withdrawn[y.dataset.wyes] = fmtDate(new Date(today.getTime() + 60 * 864e5)); drawContract(); window.Dor.toast(L('Notice sent. You will get a confirmation by email.', 'Preaviz trimis. Primești confirmarea pe email.')); }
    if (e.target.closest('[data-wno]')) drawContract();
  });

  drawSubs(); drawProfile(); drawPayments(); drawBilling(); drawContract();
  setTab(tab);

  /* Hover and focus tooltip for the monthly bars */
  const tip = $('.bars .tip');
  const bars = $('.bars');
  const show = (b) => {
    tip.textContent = b.dataset.tip; tip.hidden = false;
    const r = b.getBoundingClientRect(), R = bars.getBoundingClientRect();
    const x = Math.min(Math.max(r.left - R.left + r.width / 2, 90), R.width - 90);
    tip.style.left = x + 'px';
    tip.style.top = (b.querySelector('span').getBoundingClientRect().top - R.top - 8) + 'px';
    $$('.bar').forEach((o) => o.classList.toggle('dim', o !== b));
  };
  const hide = () => { tip.hidden = true; $$('.bar').forEach((o) => o.classList.remove('dim')); };
  $$('.bar').forEach((b) => { b.addEventListener('mouseenter', () => show(b)); b.addEventListener('focus', () => show(b)); b.addEventListener('click', () => show(b)); });
  bars.addEventListener('mouseleave', hide);
  $$('.bar').forEach((b) => b.addEventListener('blur', hide));

  requestAnimationFrame(() => setTimeout(() => root.classList.add('drawn'), 200));
};
