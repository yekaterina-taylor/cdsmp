/**
 * CDSMP pre-registration → Google Sheet
 *
 * SETUP (one time):
 * 1. Create a Google Sheet. Extensions → Apps Script. Paste this whole file, Save.
 * 2. Choose "setup" in the function dropdown, click Run, approve permissions.
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Deploy.
 * 4. Copy the Web app URL (ends in /exec) into SCRIPT_URL in classes.js on the website.
 *
 * After editing this script: Deploy → Manage deployments → Edit → Version: New version → Deploy.
 */

const SHEET_NAME = 'Pre-registrations';

// [form field name, column header]
const COLUMNS = [
  ['className',   'Class'],
  ['classId',     'Class ID'],
  ['fullName',    'Full name'],
  ['email',       'Email'],
  ['phone',       'Phone'],
  ['town',        'Town / city'],
  ['eligibility', 'Eligibility'],
  ['contactPref', 'Contact preference'],
  ['heardFrom',   'Heard about us from'],
  ['notes',       'Accommodations / notes'],
];

// Reject a second pre-registration for the same class with the same email or phone.
const BLOCK_DUPLICATES = true;

function setup() {
  const sheet = getSheet_();
  const headers = ['Timestamp'].concat(COLUMNS.map(c => c[1])).concat(['Status']);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setBackground('#0d2f6b').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = Object.assign({}, (e && e.parameter) || {});
    // Checkbox groups send several values; keep them all.
    if (e && e.parameters && e.parameters.eligibility) p.eligibility = e.parameters.eligibility.join('; ');
    if (p.website) return json_({ ok: true }); // spam trap

    const email = String(p.email || '').trim().toLowerCase();
    const phoneDigits = String(p.phone || '').replace(/\D/g, '');
    // Name, email, phone and class are required.
    if (!String(p.fullName || '').trim() || phoneDigits.length < 10 || !p.classId ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ ok: false, error: 'Please fill in the required fields.' });
    }

    const sheet = getSheet_();

    if (BLOCK_DUPLICATES && sheet.getLastRow() > 1) {
      const idCol = 1 + COLUMNS.findIndex(c => c[0] === 'classId') + 1;
      const emailCol = 1 + COLUMNS.findIndex(c => c[0] === 'email') + 1;
      const phoneCol = 1 + COLUMNS.findIndex(c => c[0] === 'phone') + 1;
      const n = sheet.getLastRow() - 1;
      const ids = sheet.getRange(2, idCol, n, 1).getValues();
      const emails = sheet.getRange(2, emailCol, n, 1).getValues();
      const phones = sheet.getRange(2, phoneCol, n, 1).getValues();
      for (let i = 0; i < n; i++) {
        const sameClass = String(ids[i][0]) === String(p.classId);
        const sameEmail = email && String(emails[i][0]).toLowerCase() === email;
        const samePhone = String(phones[i][0]).replace(/\D/g, '') === phoneDigits;
        if (sameClass && (sameEmail || samePhone)) {
          return json_({ ok: false, error: "You're already pre-registered for this class." });
        }
      }
    }

    const row = [new Date()].concat(COLUMNS.map(([key]) => {
      let v = key === 'email' ? email : String(p[key] || '').trim().slice(0, 2000);
      if (/^[=+\-@]/.test(v)) v = "'" + v; // stop formula injection
      return v;
    })).concat(['New']);

    sheet.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'Something went wrong. Please try again.' });
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
