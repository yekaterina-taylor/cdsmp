/* =====================================================================
   EDIT THIS FILE TO ADD, CHANGE OR CLOSE CLASSES.
   Each { ... } block below is one class card on the page and one option
   in the registration form. Copy a block to add a class.

   status:  "open"    → shows "Pre-register" button
            "full"    → shows "Class full", no button
            "soon"    → shows "Coming soon", no button
   ===================================================================== */

const SITE_CONFIG = {
  // Paste your Google Apps Script web app URL here (ends in /exec).
  SCRIPT_URL: 'PASTE_YOUR_WEB_APP_URL_HERE',
};

const CLASSES = [
  {
    id: 'class-1',
    name: '[Class name, e.g. Thursday Afternoon Group]',
    format: 'Zoom',                       // "Zoom" or "In person"
    location: '',                         // for in-person classes, e.g. "123 Main St, Hartford"
    startDate: '[Day], [Month] [DD], 2027',
    time: '[0:00] pm – [0:00] pm',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: '[Optional short note, e.g. "Hosted with Partner Organization"]',
  },
  {
    id: 'class-2',
    name: '[Class name, e.g. Tuesday Morning Group]',
    format: 'Zoom',
    location: '',
    startDate: '[Day], [Month] [DD], 2027',
    time: '[0:00] am – [0:00] am',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: '',
  },
  {
    id: 'class-3',
    name: '[Class name, e.g. Spanish-Language Group]',
    format: 'In person',
    location: '[Address or venue name]',
    startDate: '[Day], [Month] [DD], 2027',
    time: '[0:00] pm – [0:00] pm',
    weeks: 6,
    language: 'Spanish',
    status: 'soon',
    note: '',
  },
];
