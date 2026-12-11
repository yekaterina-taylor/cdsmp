# Chronic Disease Self-Management Program · Pre-registration site

The website for **Monitor My Health's free 6-week Chronic Disease Self-Management Program (CDSMP)**.
Visitors learn about the program, check eligibility, browse upcoming classes and pre-register online.
Each pre-registration is saved as a new row in a Google Sheet.

**Live site:** https://yekaterina-taylor.github.io/CDSMP/

---

## Updating classes

All classes live in **[`classes.js`](classes.js)**. Open it on GitHub, click the pencil icon, edit, and **Commit changes**.
The website (and the WordPress page) update within a couple of minutes.

| Field       | What it does                                              |
|-------------|-----------------------------------------------------------|
| `name`      | Class title shown on the card                             |
| `format`    | `"Zoom"` or `"In person"`                                 |
| `location`  | Address, for in-person classes                            |
| `startDate` | e.g. `"Thursday, January 14, 2027"`                       |
| `time`      | e.g. `"4:00 pm – 6:30 pm"`                                |
| `status`    | `"open"` (can register), `"full"`, or `"soon"`            |
| `note`      | Optional short note shown on the card                     |

To add a class, copy one `{ ... }` block and give it a new `id`.
The first open class is also shown as **Next class** at the top of the page.

## Connecting the Google Sheet (one time)

1. Create a Google Sheet → **Extensions → Apps Script** → paste [`google-apps-script/Code.gs`](google-apps-script/Code.gs) → Save.
2. Run the `setup` function once and approve permissions.
3. **Deploy → New deployment → Web app** · Execute as **Me** · Access **Anyone** → Deploy.
4. Paste the `/exec` URL into `SCRIPT_URL` at the top of `classes.js`.

Until this is done, the form asks visitors to call (203) 361-6642 instead.

## Adding the page to WordPress

Paste the contents of [`wordpress-snippet.html`](wordpress-snippet.html) into a **Custom HTML** block on a WordPress page
(a full-width page template looks best). It loads its styles and the class list from this site, so class updates appear there automatically.

If you change the design (`index.html` or `styles.css`), run `python3 tools/build-wordpress.py` to regenerate the WordPress files.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page content |
| `styles.css` | Design: colors, fonts, layout (colors are at the top) |
| `classes.js` | **Class list and Google Sheet link** |
| `app.js` | Builds the class cards and sends the form |
| `google-apps-script/Code.gs` | Saves pre-registrations to the Google Sheet |
| `wordpress-snippet.html`, `wp-embed.css` | WordPress version (auto-generated) |

---

Monitor My Health is a Connecticut-based 501(c)(3) nonprofit providing evidence-based health promotion services for families across Connecticut.
Questions: (203) 361-6642 · Portia.Howard@monitormyhealth.org
