(function () {
  const grid = document.getElementById('classGrid');
  const select = document.getElementById('classId');
  const form = document.getElementById('regForm');
  const msg = document.getElementById('regMsg');
  const classNameInput = document.getElementById('className');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Menu button (phones and tablets) ----
  const toggle = document.querySelector('.nav-toggle');
  const topbar = document.querySelector('.topbar');
  if (toggle && topbar) {
    const setOpen = open => { topbar.classList.toggle('nav-open', open); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    topbar.querySelectorAll('.nav a').forEach(l => l.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); } });
  }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICON = {
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    repeat: '<path d="m17 1 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    video: '<path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  };
  const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const STATUS_LABEL = { open: 'Open', full: 'Full', soon: 'Coming soon' };
  const statusOf = c => c.status || 'open';
  const isZoom = c => String(c.format).toLowerCase() === 'zoom';

  // ---- Class cards ----
  if (grid) {
    grid.innerHTML = CLASSES.map(c => {
      const status = statusOf(c);
      const rows = [
        ['calendar', c.startDate ? 'Starts ' + c.startDate : ''],
        ['clock', c.time],
        ['repeat', c.weeks ? c.weeks + ' weeks, once a week' : ''],
        [isZoom(c) ? 'video' : 'pin', isZoom(c) ? 'Online on Zoom' : c.location],
        ['globe', c.language ? 'Taught in ' + c.language : ''],
      ].filter(r => r[1]);
      const foot = status === 'open'
        ? `<a href="#register" class="btn btn-primary" data-class="${esc(c.id)}">Pre-register</a>`
        : `<span class="unavailable">${status === 'full' ? 'This class is full' : 'Registration opens soon'}</span>`;
      return `
        <article class="class-card is-${esc(status)}">
          <div class="class-head">
            <div class="class-tags">
              <span class="tag">${esc(c.format)}</span>
              <span class="tag status-${esc(status)}">${STATUS_LABEL[status] || esc(status)}</span>
            </div>
            <h3 class="class-name">${esc(c.name)}</h3>
          </div>
          <ul class="class-details">
            ${rows.map(r => `<li>${icon(r[0])}<span>${esc(r[1])}</span></li>`).join('')}
          </ul>
          ${c.note ? `<p class="class-note">${esc(c.note)}</p>` : ''}
          <div class="class-foot">${foot}</div>
        </article>`;
    }).join('');

    // "Pre-register" on a card preselects that class
    grid.addEventListener('click', e => {
      const btn = e.target.closest('[data-class]');
      if (!btn || !select) return;
      select.value = btn.dataset.class;
      setTimeout(() => { const n = document.getElementById('fullName'); if (n) n.focus({ preventScroll: true }); }, 600);
    });
  }

  const open = CLASSES.filter(c => statusOf(c) === 'open');

  // "Notify me" under the classes preselects "Any class / future classes"
  document.querySelectorAll('[data-notify]').forEach(b => b.addEventListener('click', () => {
    if (select) select.value = 'any';
    setTimeout(() => { const n = document.getElementById('fullName'); if (n) n.focus({ preventScroll: true }); }, 600);
  }));

  if (!form) return;

  // ---- Class dropdown (open classes only) ----
  select.innerHTML = '<option value="">Choose a class…</option>' +
    open.map(c => `<option value="${esc(c.id)}">${esc(c.name)} — ${esc(c.startDate)}, ${esc(c.time)}</option>`).join('') +
    '<option value="any">Any class / tell me about future classes</option>';

  function show(text, ok) {
    msg.textContent = text;
    msg.className = 'reg-msg ' + (ok ? 'ok' : 'err');
  }

  // ---- Field-level errors ----
  function clearError(key) {
    const err = document.getElementById('err-' + key);
    if (err) err.remove();
    const el = form.elements[key];
    const box = key === 'eligibility' ? form.querySelector('fieldset') : (key === 'consent' || key === 'ctResident') ? document.getElementById(key + 'Label') : null;
    if (box) box.classList.remove('has-error');
    const target = box && key === 'eligibility' ? box : (el && el.length && !el.tagName ? null : el);
    if (target && target.removeAttribute) {
      target.removeAttribute('aria-invalid');
      const d = (target.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== 'err-' + key).join(' ');
      d ? target.setAttribute('aria-describedby', d) : target.removeAttribute('aria-describedby');
    }
  }
  function setError(key, text) {
    clearError(key);
    const p = document.createElement('p');
    p.className = 'field-error'; p.id = 'err-' + key; p.textContent = text;
    if (key === 'eligibility') {
      const fs = form.querySelector('fieldset');
      fs.classList.add('has-error'); fs.appendChild(p);
      fs.setAttribute('aria-invalid', 'true'); fs.setAttribute('aria-describedby', p.id);
    } else if (key === 'consent' || key === 'ctResident') {
      const lab = document.getElementById(key + 'Label');
      lab.classList.add('has-error'); lab.insertAdjacentElement('afterend', p);
      const cb = form.elements[key];
      cb.setAttribute('aria-invalid', 'true'); cb.setAttribute('aria-describedby', p.id);
    } else {
      const el = form.elements[key];
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', p.id);
      el.parentNode.appendChild(p);
    }
  }
  function focusField(key) {
    const el = key === 'eligibility' ? form.querySelector('input[name=eligibility]') : form.elements[key];
    if (el && el.focus) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }
  }
  ['classId', 'fullName', 'email', 'phone', 'ctResident', 'consent'].forEach(k => {
    const el = form.elements[k];
    if (el) el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => clearError(k));
  });
  form.querySelectorAll('input[name=eligibility]').forEach(r => r.addEventListener('change', () => clearError('eligibility')));

  // ---- Submit ----
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    const problems = [];
    const email = f.email.value.trim();
    if (!f.classId.value) problems.push(['classId', 'Please choose a class.']);
    if (!f.fullName.value.trim()) problems.push(['fullName', 'Please enter your name.']);
    if (!email) problems.push(['email', 'Please enter your email address.']);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push(['email', 'This email address doesn\u2019t look complete. Please check it.']);
    if (f.phone.value.replace(/\D/g, '').length < 10) problems.push(['phone', 'Please enter a 10-digit phone number, for example 203-555-0123.']);
    if (!form.querySelector('input[name=eligibility]:checked')) problems.push(['eligibility', 'Please choose at least one option that describes you.']);
    if (!f.ctResident.checked) problems.push(['ctResident', 'This program is for Connecticut residents. Please tick this box to confirm.']);
    if (!f.consent.checked) problems.push(['consent', 'Please tick this box so we can contact you.']);
    ['classId', 'fullName', 'phone', 'email', 'eligibility', 'ctResident', 'consent'].forEach(clearError);
    if (problems.length) {
      problems.forEach(([k, t]) => setError(k, t));
      show(problems.length === 1 ? 'Please fix 1 thing above.' : 'Please fix ' + problems.length + ' things above.', false);
      focusField(problems[0][0]);
      return;
    }

    const chosen = CLASSES.find(c => c.id === f.classId.value);
    classNameInput.value = chosen ? `${chosen.name} (${chosen.startDate}, ${chosen.time})` : 'Any class';

    if (!SITE_CONFIG.SCRIPT_URL || SITE_CONFIG.SCRIPT_URL.includes('PASTE_')) {
      show('Online registration is not connected yet. Please call (203) 361-6642.', false);
      return;
    }

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Submitting…'; show('', true);

    try {
      const res = await fetch(SITE_CONFIG.SCRIPT_URL, { method: 'POST', body: new FormData(form) });
      const data = await res.json();
      if (data.ok) {
        const first = esc(f.fullName.value.trim().split(' ')[0]);
        form.innerHTML = `<div class="reg-success">
          <span class="check"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span>
          <h3>Thank you, ${first}!</h3>
          <p>You're pre-registered. Please save the date of your class and plan to attend.</p></div>`;
      } else {
        show(data.error || 'Something went wrong. Please try again.', false);
      }
    } catch (err) {
      show('Could not submit right now. Please try again, or call (203) 361-6642.', false);
    } finally {
      if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = 'Submit pre-registration'; }
    }
  });

// Footnote link in the stats bar opens the gift card FAQ.
document.querySelectorAll('a[href="#faq-gift"]').forEach(a => a.addEventListener('click', () => {
  const d = document.getElementById('faq-gift'); if (d) d.open = true;
}));
})();
