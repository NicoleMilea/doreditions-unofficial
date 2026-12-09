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
    </section>

    <section class="wrap studio-grid">
      <div class="kpis">
        <div class="kpi"><span class="kpi-l">${L('Pieces sold, all time', 'Lucrări vândute, total')}</span><span class="kpi-v">${totalSold}</span></div>
        <div class="kpi"><span class="kpi-l">${L(`Sold in ${monthNames[lastFull.m]}`, `Vândute în ${monthNames[lastFull.m]}`)}</span><span class="kpi-v">${lastFull.n}</span><span class="kpi-d">+${lastFull.n - months[months.length - 3].n} ${L(`vs ${monthNames[months[months.length - 3].m]}`, `față de ${monthNames[months[months.length - 3].m]}`)}</span></div>
        <div class="kpi"><span class="kpi-l">${L('Earned, all time', 'Câștigat, total')}</span><span class="kpi-v">${money(totalEarned)}</span></div>
        <div class="kpi"><span class="kpi-l">${L('Next payment', 'Următoarea plată')}</span><span class="kpi-v">${money(lastFull.eur)}</span><span class="kpi-d">${payments[0].date}</span></div>
      </div>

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

      <article class="panel pays">
        <h2 class="h-small">${L('Payments', 'Plăți')}</h2>
        <div class="table-scroll"><table class="dtable">
          <thead><tr><th>${L('Sales in', 'Vânzări din')}</th><th>${L('Paid on', 'Plătit pe')}</th><th class="num">${L('Amount', 'Sumă')}</th><th>${L('Status', 'Stare')}</th></tr></thead>
          <tbody>${payments.slice(0, 6).map((p) => `<tr><td>${p.label}</td><td>${p.date}</td><td class="num">${money(p.eur)}</td><td><span class="status ${p.paid ? 'ok' : 'wait'}">${p.paid ? window.Dor.icons.check : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>'}${p.paid ? L('Paid', 'Plătit') : L('Scheduled', 'Programat')}</span></td></tr>`).join('')}</tbody>
        </table></div>
        <button class="btn ghost" type="button" data-statement>${L('Download statement (PDF)', 'Descarcă raportul (PDF)')}</button>
      </article>
    </section>
    <div style="height:clamp(48px,8vw,96px)"></div>`;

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

  $('[data-statement]').addEventListener('click', () => window.Dor.toast(L('Prototype: statements will come as PDF.', 'Prototip: rapoartele vor fi în format PDF.')));
  requestAnimationFrame(() => setTimeout(() => root.classList.add('drawn'), 200));
};
