# Putting the CDSMP page on WordPress (Elementor)

## Part 1: Add the page (about 5 minutes)

1. Download **cdsmp-elementor-template.json**.
2. In the WordPress dashboard's left menu, hover over **Elementor** and click **Templates** (on some versions it's **Saved Templates**). At the top, click **Import Templates**. Choose the file and click **Import Now**.
3. Go to **Pages → Add New**. Give the page a title, for example *CDSMP (new)*, and click **Edit with Elementor**.
4. In the empty page, click the **folder icon** ("Add Template"). Open **My Templates**, find **CDSMP pre-registration page**, and click **Insert**. If Elementor asks whether to apply the template's page settings, choose **Yes**.
5. Click the **gear icon** (Page Settings) and set **Page Layout** to **Elementor Full Width**. This lets the colored bands stretch edge to edge.
6. Optional: click the photo of the couple and choose **Replace Image** to upload it into your Media Library.
7. Click the arrow next to **Publish** and choose **Save as Draft**. Then click the **eye icon** to preview it.

Your current CDSMP page is not touched. When you're happy with the new page, you can publish it and swap it into your menu.

## Editing the page

- Click any heading, paragraph, button, photo or FAQ question to change it.
- **Classes:** each class is a card. To add a class, right-click a card and choose **Duplicate**, then edit the text. To remove one, right-click and choose **Delete**.
  Keep the **date** as the first line of the card's list and the **time** as the second line. The sign-up form builds its class menu from the cards, so you only need to update a class in one place.
- The page's design (colors, fonts, spacing) lives in a hidden HTML widget at the top. You can see it in the Navigator (layers icon) as the first item. Please don't delete it.
- The sign-up form is one HTML widget in the "Save your spot" section.

## Part 2: Save sign-ups to a Google Sheet (about 5 minutes)

1. Sign in to the Google account that should own the sign-ups. Create a new Google Sheet, for example *CDSMP pre-registrations*.
2. In the sheet, choose **Extensions → Apps Script**. Delete any code that's there.
3. Open [Code.gs](https://github.com/yekaterina-taylor/cdsmp/blob/main/google-apps-script/Code.gs), copy all of it, paste it into Apps Script, and click **Save**.
4. In the function menu at the top, choose **setup** and click **Run**. Google asks for permission: click **Review permissions**, choose your account, then **Advanced → Go to (project name)** and **Allow**. This warning is normal for your own script.
5. Click **Deploy → New deployment**. Click the gear and choose **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
6. Send that URL to Claude. Or paste it yourself: in Elementor, click the form's HTML widget, find `PASTE_YOUR_WEB_APP_URL_HERE` near the bottom, replace it with the URL (keep the quotes), and click **Update**.

Each sign-up then appears as a new row in the sheet, with the date, class, name, email, phone, eligibility, Connecticut residency and contact preference.
