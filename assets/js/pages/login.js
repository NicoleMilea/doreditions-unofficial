/* Sign in. Customers: Google, Apple, email and password, or a one-time link by email.
   Artists and the Dor team: only a one-time link by email (no password, no Google or Apple); their accounts exist only by invitation from the curator.
   After signing in: artists land in their Studio, the curator at the Curator desk, customers back where they were. */
window.renderPage = function () {
  const { $, $$, qs, href, USERS, esc, LANG } = window.Dor;
  const A = window.dorAuth;
  const L = (en, ro) => (LANG === 'ro' ? ro : en);
  const root = $('[data-root]');
  const pre = ['customer', 'artist', 'curator'].includes(qs('role')) ? qs('role') : null;
  const next = qs('next') && /^[a-z-]+\.html(\?[\w=&%.,-]*)?$/i.test(qs('next')) ? qs('next') : null;
  const roleOf = (email) => Object.keys(USERS).find((r) => USERS[r].email === email.trim().toLowerCase()) || 'customer';
  const landing = (role) => (role === 'artist' ? 'studio.html' : role === 'curator' ? 'curator.html' : next || 'account.html');

  root.innerHTML = `
    <section class="auth">
      <div class="auth-card">
        <h1>${L('Welcome back', 'Bine ai revenit')}</h1>
        <p class="muted">${pre === 'artist' ? L('Artists: sign in to open your Studio.', 'Artiști: intrați în cont ca să deschideți Studioul.') : pre === 'curator' ? L('Sign in to open the Curator desk.', 'Intră în cont ca să deschizi Biroul curator.') : L('Your favourites, orders and editions in one place.', 'Favoritele, comenzile și edițiile tale, într-un singur loc.')}</p>
        <div class="seg auth-who" role="radiogroup" aria-label="${L('Who is signing in', 'Cine intră')}">
          <label><input type="radio" name="who" value="customer" ${pre === 'artist' || pre === 'curator' ? '' : 'checked'}><span>${L('Customer', 'Client')}</span></label>
          <label><input type="radio" name="who" value="team" ${pre === 'artist' || pre === 'curator' ? 'checked' : ''}><span>${L('Artist or Dor team', 'Artist sau echipa Dor')}</span></label>
        </div>

        <div class="auth-team" data-team hidden>
          <form class="auth-form" novalidate data-team-form>
            <p class="small muted">${L('No password: write the email we invited you with and we send you a sign-in link. It works once, for 15 minutes.', 'Fără parolă: scrie emailul pe care te-am invitat și îți trimitem un link de intrare. Merge o singură dată, timp de 15 minute.')}</p>
            <div class="field"><label for="temail">Email</label><input id="temail" type="email" autocomplete="email" inputmode="email" required><span class="err" hidden></span></div>
            <button class="btn block big" type="submit" data-team-submit>${L('Email me a sign-in link', 'Trimite-mi linkul de intrare')}</button>
          </form>
          <div class="auth-sent" data-sent hidden role="status">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>
            <h2 class="h-small">${L('Check your email', 'Verifică-ți emailul')}</h2>
            <p class="small">${L('If <b data-sent-to></b> belongs to an artist or to the Dor team, a sign-in link is on its way. Open it on this device.', 'Dacă <b data-sent-to></b> aparține unui artist sau echipei Dor, un link de intrare e pe drum. Deschide-l pe acest dispozitiv.')}</p>
            <div class="sub-actions"><button type="button" class="btn ghost" data-resend>${L('Send it again', 'Trimite-l din nou')}</button><button type="button" class="text-btn small" data-other>${L('Use another email', 'Folosește alt email')}</button></div>
            <button type="button" class="btn block" data-open-link>${L('Prototype: open the link from the email', 'Prototip: deschide linkul din email')}</button>
          </div>
          <p class="small muted">${L('No account yet? Artist accounts are created by our curator once we start working together.', 'Încă n-ai cont? Conturile de artist le creează curatorul nostru când începem să lucrăm împreună.')} <a href="${href('for-artists.html')}">${L('Become a Dor artist', 'Devino artist Dor')}</a></p>
        </div>

        <div class="auth-customer" data-customer>
        ${A.social()}
        <form class="auth-form" novalidate data-form>
          <div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="email" inputmode="email" required><span class="err" hidden></span></div>
          ${A.pw('password', L('Password', 'Parola'), 'current-password')}
          <div class="auth-row"><label class="check small"><input type="checkbox" checked><span>${L('Keep me signed in', 'Ține-mă minte')}</span></label><button type="button" class="text-btn small" data-forgot>${L('Forgot password?', 'Ai uitat parola?')}</button></div>
          <button class="btn block big" type="submit" data-submit>${L('Sign in', 'Intră în cont')}</button>
          <button class="text-btn small center" type="button" data-magic>${L('Email me a sign-in link instead', 'Trimite-mi un link de intrare pe email')}</button>
          <p class="auth-note" data-note hidden role="status"></p>
        </form>
        <p class="auth-switch">${L('New to Dor?', 'Nou pe Dor?')} <a href="${href('register.html' + (next ? '?next=' + encodeURIComponent(next) : ''))}">${L('Create an account', 'Creează un cont')}</a></p>
        </div>

        <div class="demo">
          <p class="small"><b>${L('Prototype:', 'Prototip:')}</b> ${L('try it as', 'încearcă ca')}</p>
          <div class="chips">${['customer', 'artist', 'curator'].map((r) => `<button type="button" class="chip" data-demo="${r}" aria-pressed="${pre === r}">${window.Dor.ui('role_' + r)} · ${esc(USERS[r].first)}</button>`).join('')}</div>
          <p class="small muted">${L('Customers: any password of 8 characters or more works. Artist and curator: press the link button. Nothing is checked or saved.', 'Client: merge orice parolă de cel puțin 8 caractere. Artist și curator: apasă butonul pentru link. Nu se verifică și nu se salvează nimic.')}</p>
        </div>
      </div>
      <div class="auth-art" aria-hidden="true">
        <div class="auth-arch"><img src="assets/art/door.svg" alt=""></div>
        <p class="serif">${L('“A door to another side of Europe.”', '„O ușă spre o altă parte a Europei.”')}</p>
      </div>
    </section>`;

  A.wire(root);
  const email = $('#email'), pw = $('#password'), note = $('[data-note]');
  const temail = $('#temail');
  const setWho = (w) => {
    $(`input[name="who"][value="${w}"]`).checked = true;
    $('[data-team]').hidden = w !== 'team';
    $('[data-customer]').hidden = w === 'team';
  };
  $$('input[name="who"]').forEach((r) => r.addEventListener('change', () => setWho(r.value)));
  setWho(pre === 'artist' || pre === 'curator' ? 'team' : 'customer');
  const fill = (r) => {
    $$('[data-demo]').forEach((c) => c.setAttribute('aria-pressed', c.dataset.demo === r));
    if (r === 'customer') { setWho('customer'); email.value = USERS[r].email; pw.value = 'dor-demo-2026'; A.err(email); A.err(pw); }
    else { setWho('team'); $('[data-sent]').hidden = true; $('[data-team-form]').hidden = false; temail.value = USERS[r].email; A.err(temail); }
  };
  if (pre) fill(pre);
  $$('[data-demo]').forEach((c) => c.addEventListener('click', () => { fill(c.dataset.demo); (c.dataset.demo === 'customer' ? $('[data-submit]') : $('[data-team-submit]')).focus(); }));
  temail.addEventListener('input', () => A.err(temail));
  email.addEventListener('input', () => A.err(email));
  pw.addEventListener('input', () => A.err(pw));

  const go = (role, btn, txt) => {
    A.busy(btn, txt);
    setTimeout(() => { location.href = href(landing(role), { as: role }); }, 900);
  };

  $('[data-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const okE = A.validEmail(email.value), okP = pw.value.length >= 8;
    A.err(email, okE ? '' : L('Enter the email you signed up with.', 'Scrie emailul cu care te-ai înregistrat.'));
    A.err(pw, okP ? '' : L('Passwords have at least 8 characters.', 'Parola are cel puțin 8 caractere.'));
    if (!okE) return email.focus();
    if (!okP) return pw.focus();
    if (roleOf(email.value) !== 'customer') {
      A.err(email, L('This email belongs to an artist or team account. Choose “Artist or Dor team” above: you sign in with a link by email.', 'Acest email aparține unui cont de artist sau al echipei. Alege „Artist sau echipa Dor” mai sus: intri cu link pe email.'));
      return email.focus();
    }
    go('customer', $('[data-submit]'), L('Signing in…', 'Se intră în cont…'));
  });
  $$('[data-social]').forEach((b) => b.addEventListener('click', () => go('customer', b, L('Connecting…', 'Se conectează…'))));

  /* team: one-time link by email */
  const sendLink = () => {
    if (!A.validEmail(temail.value)) { A.err(temail, L('Write the email we invited you with.', 'Scrie emailul pe care te-am invitat.')); return temail.focus(); }
    $('[data-team-form]').hidden = true;
    $('[data-sent]').hidden = false;
    $$('[data-sent-to]').forEach((b) => { b.textContent = temail.value.trim(); });
    $('[data-resend]').focus();
  };
  $('[data-team-form]').addEventListener('submit', (e) => { e.preventDefault(); sendLink(); });
  $('[data-resend]').addEventListener('click', () => window.Dor.toast(L('Sent again. Only the newest link works.', 'Trimis din nou. Merge doar cel mai nou link.')));
  $('[data-other]').addEventListener('click', () => { $('[data-sent]').hidden = true; $('[data-team-form]').hidden = false; temail.focus(); temail.select(); });
  $('[data-open-link]').addEventListener('click', (e) => {
    const r = roleOf(temail.value);
    if (r === 'customer') { window.Dor.toast(L('Prototype: this email has no artist or team account, so no link would be sent.', 'Prototip: acest email nu are cont de artist sau de echipă, deci nu s-ar trimite niciun link.')); return; }
    go(r, e.currentTarget, L('Signing in…', 'Se intră în cont…'));
  });

  const tell = (msg) => { note.hidden = false; note.innerHTML = window.Dor.icons.check + `<span>${msg}</span>`; };
  $('[data-magic]').addEventListener('click', () => {
    if (!A.validEmail(email.value)) { A.err(email, L('Write your email first, we will send the link there.', 'Scrie întâi emailul, acolo trimitem linkul.')); return email.focus(); }
    tell(L(`We sent a sign-in link to ${esc(email.value.trim())}. It works for 15 minutes. (Prototype: nothing was sent.)`, `Am trimis un link de intrare la ${esc(email.value.trim())}. E valabil 15 minute. (Prototip: nu s-a trimis nimic.)`));
  });
  $('[data-forgot]').addEventListener('click', () => {
    if (!A.validEmail(email.value)) { A.err(email, L('Write your email and we will send a reset link.', 'Scrie emailul și îți trimitem un link de resetare.')); return email.focus(); }
    tell(L(`If ${esc(email.value.trim())} has an account, a reset link is on its way. (Prototype: nothing was sent.)`, `Dacă ${esc(email.value.trim())} are cont, un link de resetare e pe drum. (Prototip: nu s-a trimis nimic.)`));
  });
};
