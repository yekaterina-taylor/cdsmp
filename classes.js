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
    name: 'Statewide Online Class (Zoom)',
    format: 'Zoom',
    location: '',
    startDate: 'Monday, January 11, 2027',
    time: '4:00 pm – 6:30 pm',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: 'Open to eligible residents anywhere in Connecticut. Join from home on a computer, tablet or phone.',
  },
  {
    id: 'stern-village-2027-01',
    name: 'Stern Village (residents only)',
    format: 'In person',
    location: '200 Hedgehog Circle, Trumbull, CT 06611',
    startDate: 'Tuesday, January 12, 2027',
    time: '9:30 am – 12:00 pm',
    weeks: 6,
    language: 'English',
    status: 'open',
    note: 'This class is open to Stern Village residents only.',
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
    note: 'Open to the public.',
  },
];
