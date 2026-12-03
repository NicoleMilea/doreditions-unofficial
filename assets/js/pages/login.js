/* Sign in: email and password, Google or Apple, or a one-time link by email.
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

        <div class="demo">
          <p class="small"><b>${L('Prototype:', 'Prototip:')}</b> ${L('try it as', 'încearcă ca')}</p>
          <div class="chips">${['customer', 'artist', 'curator'].map((r) => `<button type="button" class="chip" data-demo="${r}" aria-pressed="${pre === r}">${window.Dor.ui('role_' + r)} · ${esc(USERS[r].first)}</button>`).join('')}</div>
          <p class="small muted">${L('Any password of 8 characters or more works. Nothing is checked or saved.', 'Merge orice parolă de cel puțin 8 caractere. Nu se verifică și nu se salvează nimic.')}</p>
        </div>
      </div>
      <div class="auth-art" aria-hidden="true">
        <div class="auth-arch"><img src="assets/art/door.svg" alt=""></div>
        <p class="serif">${L('“A door to another side of Europe.”', '„O ușă spre o altă parte a Europei.”')}</p>
      </div>
    </section>`;

  A.wire(root);
  const email = $('#email'), pw = $('#password'), note = $('[data-note]');
  const fill = (r) => { email.value = USERS[r].email; pw.value = 'dor-demo-2026'; A.err(email); A.err(pw); $$('[data-demo]').forEach((c) => c.setAttribute('aria-pressed', c.dataset.demo === r)); };
  if (pre) fill(pre);
  $$('[data-demo]').forEach((c) => c.addEventListener('click', () => { fill(c.dataset.demo); $('[data-submit]').focus(); }));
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
    go(roleOf(email.value), $('[data-submit]'), L('Signing in…', 'Se intră în cont…'));
  });
  $$('[data-social]').forEach((b) => b.addEventListener('click', () => go('customer', b, L('Connecting…', 'Se conectează…'))));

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
