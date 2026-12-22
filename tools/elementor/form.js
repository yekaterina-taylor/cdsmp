(function () {
  /* Paste your Google Apps Script web app URL between the quotes (it ends in /exec). */
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbweUqoYnCQnxIcGo9lW5eNA4Fz4WbuoypAA1eEh6sKFpTS02G7_m7jIWw3mfFUOTEGd/exec';
  var form = document.getElementById('regForm');
  if (!form || form.dataset.ready) return;
  form.dataset.ready = '1';
  var select = document.getElementById('classId');
  var msg = document.getElementById('regMsg');
  var classNameInput = document.getElementById('className');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
  function focusName() { setTimeout(function () { var n = document.getElementById('fullName'); if (n) n.focus({ preventScroll: true }); }, 600); }
  /* The class list comes from the class cards on the page: edit a card and the form follows. */
  var classes = Array.prototype.map.call(document.querySelectorAll('.cdsmp-class'), function (card) {
    var nameEl = card.querySelector('.cdsmp-class-name .elementor-heading-title') || card.querySelector('h1,h2,h3,h4');
    var rows = Array.prototype.map.call(card.querySelectorAll('.elementor-icon-list-text'), function (s) { return s.textContent.trim(); });
    var name = nameEl ? nameEl.textContent.trim() : 'Class';
    var date = (rows[0] || '').replace(/^Starts\s+/i, '');
    var c = { id: slug(name + ' ' + date), name: name, startDate: date, time: rows[1] || '' };
    Array.prototype.forEach.call(card.querySelectorAll('a[href$="#register"]'), function (a) {
      a.addEventListener('click', function () { select.value = c.id; focusName(); });
    });
    return c;
  });
  select.innerHTML = '<option value="">Choose a class\u2026</option>' +
    classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + (c.startDate ? ' \u2014 ' + esc(c.startDate) : '') + (c.time ? ', ' + esc(c.time) : '') + '</option>'; }).join('') +
    '<option value="any">Any class / tell me about future classes</option>';
  Array.prototype.forEach.call(document.querySelectorAll('.cdsmp-notify a'), function (a) {
    a.addEventListener('click', function () { select.value = 'any'; focusName(); });
  });
  /* The * next to the gift card opens the gift card question in the FAQ. */
  Array.prototype.forEach.call(document.querySelectorAll('a.footnote-link'), function (a) {
    a.addEventListener('click', function (e) {
      var t = Array.prototype.filter.call(document.querySelectorAll('.cdsmp-faq .elementor-tab-title'), function (x) { return /gift card/i.test(x.textContent); })[0];
      if (!t) return;
      e.preventDefault();
      if (!t.classList.contains('elementor-active')) t.click();
      setTimeout(function () { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
    });
  });
  function show(text, ok) { msg.textContent = text; msg.className = 'reg-msg ' + (ok ? 'ok' : 'err'); }
  function boxFor(key) { return key === 'eligibility' ? form.querySelector('fieldset') : (key === 'consent' || key === 'ctResident') ? document.getElementById(key + 'Label') : null; }
  function clearError(key) {
    var err = document.getElementById('err-' + key); if (err) err.remove();
    var box = boxFor(key); if (box) box.classList.remove('has-error');
    var el = key === 'eligibility' ? box : form.elements[key];
    if (el && el.removeAttribute) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
  }
  function setError(key, text) {
    clearError(key);
    var p = document.createElement('p'); p.className = 'field-error'; p.id = 'err-' + key; p.textContent = text;
    var box = boxFor(key);
    if (key === 'eligibility') { box.classList.add('has-error'); box.appendChild(p); box.setAttribute('aria-invalid', 'true'); box.setAttribute('aria-describedby', p.id); }
    else if (box) { box.classList.add('has-error'); box.insertAdjacentElement('afterend', p); form.elements[key].setAttribute('aria-invalid', 'true'); form.elements[key].setAttribute('aria-describedby', p.id); }
    else { var el = form.elements[key]; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', p.id); el.parentNode.appendChild(p); }
  }
  function focusField(key) {
    var el = key === 'eligibility' ? form.querySelector('input[name=eligibility]') : form.elements[key];
    if (el && el.focus) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }
  }
  ['classId', 'fullName', 'email', 'phone', 'ctResident', 'consent'].forEach(function (k) {
    var el = form.elements[k];
    if (el) el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', function () { clearError(k); });
  });
  Array.prototype.forEach.call(form.querySelectorAll('input[name=eligibility]'), function (r) { r.addEventListener('change', function () { clearError('eligibility'); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, problems = [], email = f.email.value.trim();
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
      problems.forEach(function (x) { setError(x[0], x[1]); });
      show(problems.length === 1 ? 'Please fix 1 thing above.' : 'Please fix ' + problems.length + ' things above.', false);
      focusField(problems[0][0]);
      return;
    }
    var chosen = classes.filter(function (c) { return c.id === f.classId.value; })[0];
    classNameInput.value = chosen ? chosen.name + ' (' + chosen.startDate + ', ' + chosen.time + ')' : 'Any class';
    if (!SCRIPT_URL || SCRIPT_URL.indexOf('PASTE_') === 0) { show('Online registration is not connected yet. Please call (203) 361-6642.', false); return; }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Submitting\u2026'; show('', true);
    fetch(SCRIPT_URL, { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data.ok) {
          var first = esc(f.fullName.value.trim().split(' ')[0]);
          form.innerHTML = '<div class="reg-success"><span class="check"></span><h3>Thank you, ' + first + '!</h3><p>You\u2019re pre-registered. Please save the date of your class and plan to attend.</p></div>';
        } else { show(data.error || 'Something went wrong. Please try again.', false); }
      })
      .catch(function () { show('Could not submit right now. Please try again, or call (203) 361-6642.', false); })
      .then(function () { if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = 'Submit pre-registration'; } });
  });
})();
