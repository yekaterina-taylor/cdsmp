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
    id: 'zoom-2027-01-mon',
    name: 'Monday Afternoon Zoom Class',
    format: 'Zoom',
    location: '',
    startDate: 'Monday, January 11, 2027',
    time: '4:00 pm – 6:30 pm',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: '',
  },
  {
    id: 'plainfield-2027-01',
    name: 'Plainfield Senior Center',
    format: 'In person',                  // "Zoom" or "In person"
    location: '482 Norwich Road, Plainfield, CT 06374',
    startDate: 'Thursday, January 14, 2027',
    time: '1:00 pm – 3:30 pm',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: '',
  },
];
