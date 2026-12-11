/* Create an account, in two short steps: email (or Google / Apple), then name and password.
   The password rules are checked live; the newsletter is opt-in; checkout never requires an account. */
window.renderPage = function () {
  const { $, $$, qs, S, href, USERS, esc, LANG, icons } = window.Dor;
  const A = window.dorAuth;
  const L = (en, ro) => (LANG === 'ro' ? ro : en);
  const root = $('[data-root]');
  const next = qs('next') && /^[a-z-]+\.html(\?[\w=&%.,-]*)?$/i.test(qs('next')) ? qs('next') : null;
  const favN = S.fav.length;

  const perks = [
    [icons.heart, L('Favourites on every device', 'Favorite pe orice dispozitiv'), L('Save works on your phone, find them on your laptop.', 'Salvezi pe telefon, găsești pe laptop.')],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>', L('First to know about editions', 'Afli primul de ediții'), L('Numbered editions open to account holders a day early.', 'Edițiile numerotate se deschid cu o zi mai devreme pentru cei cu cont.')],
    ['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h13v10H3zM16 10h3l2 3v4h-5"/><circle cx="7" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></svg>', L('Orders and tracking', 'Comenzi și urmărire'), L('Every order, its DHL tracking and its invoice.', 'Fiecare comandă, urmărirea DHL și factura.')],
    [icons.check, L('Faster checkout', 'Comandă mai rapidă'), L('Your address is filled in for you.', 'Adresa se completează singură.')]
  ];

  root.innerHTML = `
    <section class="auth reg">
      <div class="auth-card">
        <div class="steps-dots" aria-hidden="true"><i class="on"></i><i></i></div>
        <div class="reg-step" data-step="1">
          <h1>${L('Create your account', 'Creează-ți contul')}</h1>
          <p class="muted">${favN ? L(`Keep your ${favN} saved work${favN > 1 ? 's' : ''} and see new editions first.`, `Păstrează ${favN === 1 ? 'lucrarea salvată' : `cele ${favN} lucrări salvate`} și vezi primul edițiile noi.`) : L('It takes less than a minute. Checkout never needs one.', 'Durează sub un minut. Pentru comandă nu e obligatoriu.')}</p>
          ${A.social()}
          <form novalidate data-f1>
            <div class="field"><label for="r-email">Email</label><input id="r-email" type="email" autocomplete="email" inputmode="email" required><span class="err" hidden></span></div>
            <button class="btn block big" type="submit">${L('Continue', 'Continuă')}</button>
          </form>
        </div>

        <div class="reg-step" data-step="2" hidden>
          <button type="button" class="text-btn small back" data-back>← <span data-email-show></span> · ${L('change', 'schimbă')}</button>
          <h1>${L('Almost there', 'Aproape gata')}</h1>
          <form novalidate data-f2>
            <div class="field"><label for="r-name">${L('First name', 'Prenume')}</label><input id="r-name" type="text" autocomplete="given-name" required><span class="err" hidden></span></div>
            ${A.pw('r-pw', L('Password', 'Parolă'), 'new-password')}
            <div class="pw-meter" aria-hidden="true"><i></i><i></i><i></i></div>
            <ul class="pw-rules" data-rules>
              <li data-rule="len">${L('At least 8 characters', 'Cel puțin 8 caractere')}</li>
              <li data-rule="mix">${L('A letter and a number', 'O literă și o cifră')}</li>
            </ul>
            <label class="check"><input type="checkbox" id="r-news"><span>${L('Send me new work and editions, once a month. No spam.', 'Trimite-mi lucrări și ediții noi, o dată pe lună. Fără spam.')}</span></label>
            <button class="btn block big" type="submit" data-create>${L('Create account', 'Creează contul')}</button>
            <p class="small muted">${L('By creating an account you accept the [terms] and the [privacy policy].', 'Creând un cont accepți [termenii] și [politica de confidențialitate].')}</p>
          </form>
        </div>

        <div class="reg-step done" data-step="3" hidden>
          <svg class="confirm-door" viewBox="0 0 104 124" aria-hidden="true"><path d="M4 122V52A48 48 0 0 1 100 52V122"/><path class="tick" d="M32 78l14 14 26-30"/></svg>
          <h1 data-welcome></h1>
          <p class="muted">${favN ? L('Your saved works are in your account now.', 'Lucrările salvate sunt acum în contul tău.') : L('Start with a heart on the works you like.', 'Începe cu o inimă pe lucrările care îți plac.')}</p>
          <div class="cta-stack" data-done-links></div>
        </div>

        <p class="auth-switch" data-switch>${L('Already have an account?', 'Ai deja cont?')} <a href="${href('login.html' + (next ? '?next=' + encodeURIComponent(next) : ''))}">${L('Sign in', 'Intră în cont')}</a></p>
        <p class="auth-switch small">${L('Are you an artist?', 'Ești artist?')} <a href="${href('for-artists.html')}">${L('Apply to join Dor', 'Aplică să intri pe Dor')}</a></p>
      </div>

      <aside class="auth-perks">
        <h2>${L('Why an account', 'De ce un cont')}</h2>
        <ul>${perks.map(([ic, h, p]) => `<li><span class="perk-ic">${ic}</span><span><b>${h}</b><span>${p}</span></span></li>`).join('')}</ul>
      </aside>
    </section>`;

  A.wire(root);
  const steps = $$('.reg-step');
  const dots = $$('.steps-dots i');
  const show = (n) => {
    steps.forEach((s) => { s.hidden = s.dataset.step !== String(n); });
    dots.forEach((d, i) => d.classList.toggle('on', i < Math.min(n, 2)));
    $('.steps-dots').hidden = n === 3;
    $('[data-switch]').hidden = n === 3;
    const s = $(`[data-step="${n}"]`); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in');
    s.querySelector('input:not([type=checkbox])')?.focus();
  };

  const email = $('#r-email');
  email.addEventListener('input', () => A.err(email));
  $('[data-f1]').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = email.value.trim().toLowerCase();
    if (!A.validEmail(v)) { A.err(email, L('That email doesn’t look right yet.', 'Emailul nu pare încă corect.')); return email.focus(); }
    if (Object.values(USERS).some((u) => u.email === v)) {
      A.err(email, L('There is already an account with this email.', 'Există deja un cont cu acest email.'));
      email.closest('.field').querySelector('.err').insertAdjacentHTML('beforeend', ` <a href="${href('login.html')}">${L('Sign in', 'Intră în cont')}</a>`);
      return;
    }
    $('[data-email-show]').textContent = v;
    show(2);
  });
  $('[data-back]').addEventListener('click', () => show(1));

  const name = $('#r-name'), pw = $('#r-pw');
  const rules = () => {
    const v = pw.value;
    const len = v.length >= 8, mix = /[a-z]/i.test(v) && /\d/.test(v);
    $('[data-rule="len"]').classList.toggle('ok', len);
    $('[data-rule="mix"]').classList.toggle('ok', mix);
    const score = !v ? 0 : (len ? 1 : 0) + (mix ? 1 : 0) + (v.length >= 12 && /[^a-z0-9]/i.test(v) ? 1 : 0);
    $('.pw-meter').dataset.score = v ? Math.max(1, score) : 0;
    return len && mix;
  };
  pw.addEventListener('input', () => { rules(); A.err(pw); });
  name.addEventListener('input', () => A.err(name));

  const finish = (first, btn, txt) => {
    A.busy(btn, txt);
    setTimeout(() => {
      S.nm = first; S.as = 'customer'; S.em = email.value.trim().toLowerCase() || '';
      $('[data-welcome]').textContent = L(`Welcome to Dor, ${first}.`, `Bun venit pe Dor, ${first}.`);
      $('[data-done-links]').innerHTML = `<a class="btn" href="${href(next || 'shop.html')}">${next ? L('Carry on', 'Continuă') : L('Start exploring', 'Începe să explorezi')}</a><a class="link-arrow" href="${href('account.html')}">${L('Your account', 'Contul tău')}</a>`;
      window.Dor.syncLinks();
      $('.site-header .header-tools a[href*="login.html"]')?.setAttribute('href', href('account.html'));
      show(3);
    }, 1000);
  };
  $('[data-f2]').addEventListener('submit', (e) => {
    e.preventDefault();
    const okN = name.value.trim().length > 0, okP = rules();
    A.err(name, okN ? '' : L('What should we call you?', 'Cum să-ți spunem?'));
    A.err(pw, okP ? '' : L('Your password needs the two things below.', 'Parola are nevoie de cele două lucruri de mai jos.'));
    if (!okN) return name.focus();
    if (!okP) return pw.focus();
    finish(name.value.trim().split(' ')[0].slice(0, 30), $('[data-create]'), L('Creating your account…', 'Se creează contul…'));
  });
  $$('[data-social]').forEach((b) => b.addEventListener('click', () => { email.value = ''; finish('Elena', b, L('Connecting…', 'Se conectează…')); }));
};
