# CDSMP pre-registration site

A one-page site for the free 6-week Chronic Disease Self-Management Program. Visitors pick a class and pre-register; each submission becomes a row in a Google Sheet.

## Add or change classes
Edit **`classes.js`**. Each `{ ... }` block is one class card and one option in the form.
Set `status` to `"open"`, `"full"` or `"soon"`. Commit the change and the site updates in a minute or two.

## Connect the Google Sheet (one time)
1. Create a Google Sheet → **Extensions → Apps Script** → paste `google-apps-script/Code.gs` → Save.
2. Run the `setup` function once and approve permissions.
3. **Deploy → New deployment → Web app**, Execute as **Me**, access **Anyone** → Deploy.
4. Paste the `/exec` URL into `SCRIPT_URL` at the top of `classes.js`.

Until step 4 is done, the form tells people to call instead.

## Files
- `index.html` – page content (eligibility, benefits, contact info)
- `classes.js` – class list + Sheet URL (the file you'll edit most)
- `styles.css` – colors and layout
- `app.js` – builds class cards and sends the form
- `google-apps-script/Code.gs` – script that writes to the Sheet

## WordPress
Paste `wordpress-snippet.html` into a **Custom HTML** block on a WordPress page.
It loads `wp-embed.css`, `classes.js` and `app.js` from the GitHub Pages site, so GitHub Pages must be turned on,
and class changes made in `classes.js` show up on WordPress automatically.
