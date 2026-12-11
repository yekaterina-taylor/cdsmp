(function () {
  const grid = document.getElementById('classGrid');
  const select = document.getElementById('classId');
  const form = document.getElementById('regForm');
  const msg = document.getElementById('regMsg');
  const classNameInput = document.getElementById('className');
  const nextCard = document.getElementById('nextClass');
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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

  // ---- "Next class" card in the hero ----
  if (nextCard && open.length) {
    const c = open[0];
    nextCard.innerHTML = `
      <p class="next-label">Next class</p>
      <p class="next-name">${esc(c.startDate)}</p>
      <p class="next-meta">${esc(c.time)} · ${isZoom(c) ? 'On Zoom' : esc(c.location || 'In person')}</p>`;
  }

  if (!form) return;

  // ---- Class dropdown (open classes only) ----
  select.innerHTML = '<option value="">Choose a class…</option>' +
    open.map(c => `<option value="${esc(c.id)}">${esc(c.name)} — ${esc(c.startDate)}, ${esc(c.time)}</option>`).join('') +
    '<option value="any">Any class / tell me about future classes</option>';

  function show(text, ok) {
    msg.textContent = text;
    msg.className = 'reg-msg ' + (ok ? 'ok' : 'err');
  }

  // ---- Submit ----
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = form.elements;
    const missing = [];
    if (!f.classId.value) missing.push('a class');
    if (!f.fullName.value.trim()) missing.push('your name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) missing.push('a valid email');
    if (f.phone.value.replace(/\D/g, '').length < 10) missing.push('a phone number');
    if (!form.querySelector('input[name=eligibility]:checked')) missing.push('which describes you');
    if (!f.consent.checked) missing.push('your agreement to be contacted');
    if (missing.length) { show('Please add ' + missing.join(', ') + '.', false); return; }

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
          <p>You're pre-registered. We'll be in touch soon to confirm your spot.</p></div>`;
      } else {
        show(data.error || 'Something went wrong. Please try again.', false);
      }
    } catch (err) {
      show('Could not submit right now. Please try again, or call (203) 361-6642.', false);
    } finally {
      if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = 'Submit pre-registration'; }
    }
  });
})();
