# Basil Tech website: project memory

This is a handover file for the Basil Tech Shopify agency website. It collects:
- the owner's standing preferences;
- the decisions made while building the site;
- how the site is put together;
- how work is checked and shipped.

Another Claude (or developer) should be able to continue from here.

Written 2026-11-17 from earlier Claude sessions and saved memory notes. Most notes come from work done between 2026-09-23 and 2026-10-27. Anything the folder shows that is newer than that is listed under **"Newer work"** at the end and should be checked before relying on it.

---

## 1. The project

- **Site:** https://basiltechsolutions.com. It is the website for Basil Tech, a Shopify development agency.
- **Local folder:** `/Users/td-mac2/Documents/Sahil-Files/BasilShopifyAgencysite-v2`. It was previously `.../Basil Shopify Agency site  - v2`, with spaces; old notes may use that path.
- **Type:** a static HTML site with shared CSS/JS and PHP form handlers.
- **Hosting:** Hostinger VPS (srv665880.hstgr.cloud). It runs cPanel, with **ea-nginx caching in front of Apache**.
- **Uploading:** the owner uploads files by FTP / the cPanel File Manager. Claude does not deploy anything.

### Main files

| Path | What it is |
|---|---|
| `index.html` | Homepage, which has the FAQ |
| `about.html`, `contact.html`, `services.html`, `industries.html`, `case-studies.html` | Main pages and overview/listing pages |
| `shopify-design.html`, `shopify-plus.html`, `shopify-development.html`, `shopify-migration.html`, `shopify-apps-integrations.html`, `shopify-cro-growth.html` | Service pages |
| `industry-*.html` (6) | Industry pages |
| `case-study-*.html` | Case study pages |
| `blog/index.html`, `blog/<slug>.html` | Blog listing and articles |
| `404.html`, `privacy-policy.html`, `terms-and-conditions.html` | Utility pages |
| `assets/css/styles.css` | Main stylesheet, loaded as `styles.css?v=…`. Version 8.4 at the time of writing. |
| `assets/js/main.js`, `assets/js/custom.js` | Main-site JS. custom.js posts forms to `/handlers/...`. |
| `uploads/` | All main-site images. `assets/images/` was merged into it on 2026-10-13. |
| `handlers/mail.php`, `handlers/newsletter.php` | Main-site form handlers. **Do not modify.** |
| `handlers/db-config.php` | DB credentials. **Never upload or overwrite it.** |
| `handlers/landing-consultation.php` | The Google Ads landing page's own form handler |
| `shopify-development/` | Google Ads landing page (see §5) |
| `.htaccess` (root) | Clean URLs, redirects and caching (see §4) |
| `.claude/launch.json` | Local preview setting only. It is not part of the site and is never uploaded. |

Files named like `name.html@11Nov` or `name@5Nov.html` are the owner's dated backups. Leave them alone.

---

## 2. Owner preferences (always follow)

### How to work
1. **Offer options before building anything new.** For a new page, a new section or a significant feature, give 2–3 concrete enhancement ideas and wait for the owner's choice. Small direct edits can be done immediately: resizing, copy changes, removing an element, bug fixes.
2. **Never invent metrics, claims, testimonials or results.** Case study cards show no result numbers unless the owner supplies them. Testimonial rewording must stay within the original review's facts. Warn the owner to use the exact Google review text if it differs.
3. **The owner supplies images.**
   - Never screenshot or crop client or brand websites.
   - Use a clearly marked temporary placeholder, with a `<!-- TEMPORARY image -->` comment.
   - List the image slots to replace in your summary.
4. **Reference screenshots give the layout only.**
   - Copy only the arrangement, rhythm and interaction.
   - All styling stays Basil Tech: Figtree type, brand blues (`--accent #6E8BFF`, `--ink-accent #2F49B8`), faded-blue gradient numbers, and the site's light/dark section system.
   - Never import a reference's photos, colour treatment or display fonts.
   - Keep the background colour the owner names.
5. **Respect "don't touch" instructions exactly.** For example: "Don't do anything here: /shopify-development" means main-site changes must exclude that folder.
6. **Flag likely typos in data the owner gives, but use it as given until they confirm.** Example: an Instagram handle that ended in "solutiona", later corrected to "solutions".

### Code and CSS
7. **Clean URLs only.**
   - Links look like `href="about"`, `href="/"` or `href="/#faq"`, never `about.html`.
   - Asset and form paths stay relative (`assets/...`, `handlers/mail.php`), because the pages sit at the site root.
8. **Breakpoints:** use only max-width **1199, 991, 767, 575, 480**. 399 is acceptable for the narrowest phones.
   - Fold any other width into the nearest of these, or make the value fluid with `clamp()`.
   - The owner removed ad-hoc breakpoints such as 960, 900, 860, 760, 600, 520 and 359.
9. **Fluid type:** change font sizes by editing the `clamp()` values, or by pointing at shared tokens like `var(--h2)`. Never add fixed `font-size: 30px` overrides inside media queries.
10. **Card rows that stop fitting become sliders.** Use a Slick-style slider (arrows, dots, swipe) instead of wrapping onto an uneven second row.
11. **Footer columns sit in even grids:** 3×2 from 1199 down to 768px, then 2×2 below 768px.
12. **Never two dark sections back to back.** Section backgrounds alternate light and dark.
13. **Footer social icons always stay on a single row.** They shrink slightly rather than wrap (CSS block "v8.3 footer socials").
14. **Bump the cache version after every CSS/JS change.**
    - Update `?v=` in **every** HTML file that loads the changed file.
    - Add new CSS as a commented version block at the end of the stylesheet, e.g. `/* v8.3 footer socials: … */`.

### Reporting back
15. **End every change with an upload list.**
    - Say exactly which files to upload, **CSS/JS before HTML**.
    - Say what was *not* touched.
    - Remind the owner that `.htaccess` is a hidden file that FTP clients may not show.
16. **Verify before reporting.** Check in the local preview at several widths: 320, 375, 768, 1024, 1280 and 1440. Report honestly what was and wasn't checked.

---

## 3. Site design system and page conventions

- **Fonts and colours:** Figtree; Basil blues `--accent #6E8BFF`, `--ink-accent #2F49B8`; light/dark alternating sections.
- **Header:**
  - Desktop nav: Case Studies, Services▾ (mega menu with icon, title and description, plus a "Get started" side column), About Us, Industries▾ (compact vertical dropdown, ending with "All Industries"), Blog.
  - **Blog goes in the header, not the footer.**
  - WhatsApp button: a full "Start a conversation" pill at ≥1200px, and a round green icon below that.
  - Contact: a round envelope icon (`.hdr-contact`) on desktop. On mobile it is a "Contact us" button in the menu.
- **Footer:**
  - "Follow us" `.socials` block, with links in this order:
    1. Facebook — facebook.com/basiltechsolutions
    2. Instagram — instagram.com/basiltechsolutions
    3. X — x.com/basiltechindia
    4. Pinterest — pinterest.com/basiltechsolutions
    5. YouTube — youtube.com/@basiltechsolutions
  - There is **no LinkedIn link** (the owner removed it).
  - Each link opens in a new tab and uses `rel="noopener"`, an `aria-label`, and an inline 17px SVG.
  - Footer Industries lists all six industries plus "All Industries".
  - "Call us today" is hidden on mobile.
- **Service pages:**
  - `shopify-plus.html` is the template; the other service pages differ in content only. `shopify-design.html` also has Mobile and Design anatomy sections.
  - **No FAQ** on service pages.
  - The homepage CTA "Ready to turn your Shopify store into a growth engine?" is copied as-is and placed **mid-page**.
  - Pages end with the shared contact section.
- **services.html:** hero → 3×2 `.sv-card` grid → Ready CTA → contact.
- **Industry pages:**
  - Template: `industry-fashion-apparel.html`, CSS prefix `in-`.
  - Sections in order:
    1. Dark hero
    2. Light intro, with a 3-photo strip
    3. Dark solutions bento — information only, no links
    4. White challenges table
    5. Ready CTA
    6. Process
    7. Contact
  - The six pages are fashion-apparel, beauty-cosmetics, food-beverage, health-wellness, home-lifestyle and electronics.
  - `industries.html` is the overview page (3×2 `.il-card` grid).
- **Case study pages:**
  - CSS prefix `cs-`.
  - Case study pages **do** get an FAQ: the dark homepage FAQ design without tabs, placed after the testimonial.
  - `case-studies.html` is the listing, with industry filter pills (`initCaseFilter` in main.js) and a 2-column `.csl-card` grid.
  - The fashion case study has a redesigned results section and hero.
  - Placeholders are pending: `[Brand Name]`, and the mobile screenshot.
  - Data issue already flagged to the owner: a 1.8%→2.6% conversion change is actually +44%, not +42%.
- **about.html:**
  - Team photos are **temporary Unsplash stock portraits** with placeholder names. They must be replaced before launch.
  - The "Our journey" timeline has placeholder years ("20XX").
- **contact.html:**
  - CSS prefix `ct-`.
  - Dark split hero with the shared form (`#contactForm` → `handlers/mail.php`), then 4 contact cards, 3 "What happens next" steps, and a Google Maps embed.
- **blog/:**
  - The listing is at `/blog/`; articles are at `/blog/<slug>`.
  - Pages inside `blog/` use relative `../` paths (`../assets/...`, `../about`).
  - Only `404.html` uses root-absolute paths.

---

## 4. Server, URLs and `.htaccess`

The root `.htaccess` does the following, in this order:
1. `DirectoryIndex index.html`; `ErrorDocument 404 /404.html`; `Options -MultiViews`.
2. `/index` and `/index.html` redirect to `/` (301).
3. **Old ads URL:** `/landing` and `/landing/...` redirect to `/shopify-development/` (301). The query string, including `?gclid`, is kept.
4. Clean URLs:
   - `/page.html` redirects to `/page` (301).
   - `/page/` redirects to `/page` for anything that isn't a directory.
   - `/page` is served from `page.html`.
5. Folders get a trailing slash (Apache DirectorySlash).
6. HTML is sent with no-cache headers. CSS/JS use `no-cache, must-revalidate`, so browsers revalidate them.
7. Sensitive config files are blocked.
8. **cPanel-generated PHP blocks (ea-php81) must be preserved exactly.**

Known issues and how they were solved:
- **nginx caches redirects.** A stale cached 301 caused a `/landing` ↔ `/landing/` redirect loop. The fix is cPanel → NGINX Caching → Clear Cache, or waiting about an hour. Adding `?x=123` to the URL bypasses the cache and is a quick way to test.
- **A folder overrides a page of the same name.** The `shopify-development/` folder now takes over the URL of `shopify-development.html`. The owner accepted this.
- **Firefox unstyled flash (FOUC) on the landing page** was fixed by waiting for the CSS before measuring layout (see §5).

---

## 5. Google Ads landing page: `shopify-development/`

**URL:** https://basiltechsolutions.com/shopify-development/. Ads run on `/shopify-development`, and DirectorySlash adds the trailing slash.

The page is fully separate from the main site, so it can change without touching anything else.

| Part | Details |
|---|---|
| Pages | `shopify-development/index.html`, `shopify-development/thank-you.html` |
| Own assets | `assets/css/landing.css` (v11.0 at the time of writing), `assets/js/landing.js` (v3.0), `assets/images/`. It does **not** use main.js or custom.js. |
| CSS class prefix | `lp-` |
| Theme | **Light, warm off-white** (`#FBF8F3`, `--bg-alt #fffdfa`, `--bg-blue #f5f5f5`), plus Basil blues and Figtree. There is one dark blue stats stripe. The owner does **not** want a dark theme here. |
| CTAs | Every CTA reads "Book Free Consultation". The header CTA is always visible. A sticky `.lp-fab` button (an up arrow only, no hover animation) appears once the banner form scrolls off screen. |
| Contact | WhatsApp +91 70870 79777 (`wa.me/917087079777` with a prefilled message) appears in the header pill, the footer and a floating button. **There are no `tel:` call links anywhere on the landing pages.** |
| Tracking | Google Tag Manager **GTM-TSN2WMD4** is on both pages: the head snippet right after `<meta charset>`, the noscript right after `<body>`. Keep both when editing. |
| Form | Posts to `/handlers/landing-consultation.php`. That handler uses PHPMailer, has a honeypot `company_site`, captures the page URL with gclid/utm, saves to the DB through `db-config.php`, and sends leads to **`LP_RECIPIENT` = vishnu777now@gmail.com**. |
| After submitting | Success text "Message sent successfully." → redirect to `thank-you` (relative). The first name and phone are passed through sessionStorage, never the URL. The thank-you page pushes `lp_thank_you` to dataLayer (the Ads conversion) and shows a green WhatsApp button. |
| Reviews | Google review badge (a G icon plus a verified tick inside the rating pill) and a G icon on each card. Four testimonials: Ether, Techinspire, MLI and Carrum. They were rewritten to sound genuine, with no hyphens and no comma before "and". |
| JS | Written as an IIFE with `$`/`$$` helpers. It includes swipe/drag sliders, a mobile results accordion (numbers shown first), case study pop-ups (`<template>` per card) and a form error layout for mobile. |
| Firefox fix | The CSS `<link id="lp-css" onload/onerror="window.lpCssReady=true">` sets a flag. Layout-measuring inits wait for it (`initLayout()`). |

**Rule:** landing-page work edits only files inside `shopify-development/` (plus `handlers/landing-consultation.php` if needed). Never edit `mail.php`, `newsletter.php` or `db-config.php` for it.

Requested and then parked: forwarding form submissions to WhatsApp automatically. The owner said "Leave it for now".

---

## 6. Workflow

### Local preview
- The site uses clean URLs, so `python -m http.server` can't preview it properly.
- Previous sessions used a small rewrite-aware Python server, `clean_server.py`, kept in Claude's scratchpad (`127.0.0.1:5518`). It:
  - serves `/page` from `page.html`;
  - redirects folders to a trailing slash;
  - sends `Cache-Control: no-store`.
- The site was rsynced into a scratch copy that left out `handlers/` and `.claude/`.
- Scratchpad files can be deleted. If the server is gone, recreate it (about 25 lines of `http.server.SimpleHTTPRequestHandler` overriding `send_head`).
- The repo now also has `tools/staging-server.js`, `tools/php-lite.js` and `tools/Start Staging.command`. See §8.

### Checking work
- Open the page in the built-in browser.
- Measure in iframes at 320, 375, 768, 900, 1024, 1280 and 1440px: row counts, element sizes, horizontal overflow.
- Take a screenshot for visual changes.

### Bulk edits across pages
- Shared markup such as the footer and header was repeated in every HTML page. It was changed with one Python/sed pass over `*.html` and `blog/*.html`, **excluding `shopify-development/`** (and any other landing folders).
- After a bulk edit, check with grep that every page changed (e.g. "each page has exactly 5 `class="social"`").

### Shipping
- Tell the owner which files to upload, CSS/JS first.
- Bump `?v=` in each HTML file that loads a changed CSS/JS file.
- Mention anything that needs a cache clear.

### Saved notes
The memory notes behind this file are kept by Claude at `~/.claude/projects/-Users-td-mac2-Documents-Sahil-Files-Basil-Shopify-Agency-site----v2/memory/` and `.../Basil-Shopify-Agency-site/memory/`. They contain these topics:
- suggest-before-building
- service-page-conventions
- references-layout-only
- clean-urls
- user-supplies-images
- google-ads-landing-page
- responsive-breakpoints
- fluid-font-sizes

There are no custom skills or slash commands for this project. The workflows above are the conventions used.

### Related but separate project
"Basil Clone for TD" (Techno Deviser) is a different project. There, "match TD branding" means TD colours and fonts only: Instrument Sans headings, DM Sans body, `#217EB9`, gradient `#047AF9→#00C3D3`, text `#111`. TD layouts are not copied. Don't mix it up with Basil Tech styling.

---

## 7. Open items when these notes were written

- Team photos and "Our journey" years on `about.html` are placeholders.
- Case study placeholders remain: `[Brand Name]`, the mobile screenshot, and images the owner will supply.
- The new results design is only on the fashion case study. Roll it out to the others only after the owner approves.
- WhatsApp forwarding of landing-page leads is parked.

---

## 8. Newer work: check before relying on it

These things are in the folder now but were **not** covered by Claude's saved notes:

- **The project is now a git repo.** Work goes on branch `Onkar` and is merged into `main`; the GitHub remote is `testdeviser`.
- Recent commits mention:
  - a **USA landing page**, `shopify-development-usa/`, covering responsive layout, case studies, reviews, stats, a logo that scrolls to the top, and enquiries routed back to the normal inbox;
  - an **Ecommerce marketing page**, `ecommerce-growth-marketing.html`.
- **`partials/`:** `header.php`, `footer.php`, `contact-form.php`, `contact-section.php`, `enquiry-form.php`, `popup.php`, `contact-launcher.php` and `_init.php`. Shared markup may now come from PHP partials rather than being repeated in every HTML file. **Check this before doing a bulk HTML edit.**
- **New handler files:** `handlers/google-sheet.php` and `handlers/google-sheet-key.php`, which suggest a Google Sheets lead integration. Treat `google-sheet-key.php` as a secret, just like `db-config.php`: never upload, print or overwrite it.
- **New tools files:** `tools/staging-server.js`, `tools/php-lite.js` and `tools/Start Staging.command`, apparently a local staging server that can run the PHP partials.
- `shopify-development/` now also contains `shopify-development-usa.html` and `@5Nov-quickform` backups, so there may now be a "quick form" variant.
- Current versions: `styles.css?v=8.4`, `landing.css?v=11.0`, `landing.js?v=3.0`.
