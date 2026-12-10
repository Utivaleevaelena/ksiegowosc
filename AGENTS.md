# Website of Kancelaria Rachunkowa Gawin & Wojnowska

Rules for AI editors of this site: the chat website editor used by the office, and Codex used by the developer.

The site is plain HTML. Vercel publishes the `main` branch exactly as it is, with no build step. Every visitor-facing text is in **Polish**.

## Pages

- One folder per page, each with its own `index.html`: `/` (home), `/oferta/`, `/przeglad-ksiegowosci/`, `/kontakt/`, `/baza-wiedzy/` with its articles, and `/polityka-prywatnosci/`.
- Internal links start with `/` and end with `/`, for example `/kontakt/` or `/kontakt/?temat=zmiana-biura`.
- The header (`<header class="site-header">`) and the footer (`<footer class="site-footer">`) are repeated on every page. A change to the menu, the footer, the phone number or the e-mail address must be made on **all pages**, the same way.
- A new page copies the structure of the most similar existing page: the head, header, footer and the scripts at the end. Add it to the menu only when asked.

## Text

- Write like the existing pages: short, concrete sentences that speak to the reader directly ("Sprawdź", "Twojej spółki").
- Keep Polish characters and spelling exactly; don't translate or anglicise names of services.
- Every page has its own `<title>` and `<meta name="description">`. When a page's topic changes, update both.

## Design

- All styles are in `/styles.css`. Reuse its existing classes; don't add inline styles or new colours.
- The font (Inter) is stored on the site in `/assets/fonts/`. Never load fonts, scripts or images from other websites.
- Images live in `/assets/`: `brand/` (logos), `photos/`, `portraits/`, `reviews/`. Images uploaded in the editor go to `/assets/uploads/`. Every image gets `width`, `height` and a Polish `alt` text that says what the photo shows.

## Knowledge base articles (Baza wiedzy)

A new article needs all four of these, in the same change:

1. A new folder `/baza-wiedzy/<short-polish-slug>/index.html`, built like the existing articles: back link, title, lead, image, "Na tej stronie" list, sections and the closing call to action.
2. A card on `/baza-wiedzy/index.html`, newest first.
3. An entry in `/baza-wiedzy/articles.json` with an `order` one higher than the highest one so far. The home page shows the 3 with the highest `order`.
4. The same card in the home page's fallback list (`id="kb-home-cards"` in `/index.html`), so the 3 newest articles show even if the list cannot load.

## Contact form and phone callback

- `kontakt/form.js` and `callback.js` send to `/api/submit`, which e-mails the office.
- The topics in the form (`<option value="...">` under "Temat zgłoszenia") must match the list in `api/submit.js`. Don't add, rename or remove topics or packages in the form: tell the owner that the developer will do it. Changing the visible wording next to the form is fine.
- Where the form e-mails go is a Vercel setting, not text on the site: the developer changes it.

## Privacy policy

`/polityka-prywatnosci/` is legal text. Change only the exact words the owner asks for, and never remove a section. If a change elsewhere collects new personal data or adds a new service, tell the owner that the privacy policy may need updating and that they should check it.

## Never

- Trackers, analytics, cookie banners, chat widgets, or embeds such as Google Maps, YouTube or social media: the site is in the EU and these need a consent setup first. Plain links to other websites are fine.
- Changing `api/` (server code), `vercel.json`, `.gitignore` or this file. These belong to the developer.
- Putting passwords, API keys or other secrets in any file.
