# Investment app – public pages

Static pages for the **Investment** Android app
([Google Play](https://play.google.com/store/apps/details?id=com.advancedinventorybd.investment)),
served by GitHub Pages from the `master` branch root: https://towfiq-ul.github.io/investment-app/

| Page | File | URL |
| --- | --- | --- |
| Home, with a live demo of the app | `index.html` | https://towfiq-ul.github.io/investment-app/ |
| How to use (step-by-step guide with app screenshots in `assets/guide/`) | `how-to-use/index.html` | https://towfiq-ul.github.io/investment-app/how-to-use/ |
| What's new (features by build, newest first) | `whats-new/index.html` | https://towfiq-ul.github.io/investment-app/whats-new/ |
| Become a beta user | `invite/beta-user/index.html` | https://towfiq-ul.github.io/investment-app/invite/beta-user/ |
| Privacy policy | `privacy-policy/index.html` | https://towfiq-ul.github.io/investment-app/privacy-policy/ |
| Delete your data (Play Data safety "Delete data URL") | `delete-data/index.html` | https://towfiq-ul.github.io/investment-app/delete-data/ |
| Partner sharing: give the app access to a shared file in Drive | `share/index.html` | https://towfiq-ul.github.io/investment-app/share/ |
| Partner sharing: open the app from a share link (`/open-sit/` opens the SIT test app) | `open/index.html`, `open-sit/index.html` | https://towfiq-ul.github.io/investment-app/open/ |

Top menu on every page: Self · Partners · (Try it, home page only) · How to use · What's new · Beta program · FAQ · Download.

## Design

- **Colours and type:** every page shares `assets/site.css`. It uses the app's v2 palette in light mode:
  - off-white background `#F7F6F2`, white cards and ink text `#101828`
  - navy `#18365D` for links, gold `#F2B544` for buttons, and a darker gold `#8A5A00` for text on light backgrounds
  - Lexend for headings and Source Sans 3 for text, from Google Fonts
  - a fixed top menu, a footer and glass cards
- **Per-page styles:** each page keeps its own styles in its own `<style>` block.
- **What's new:** the build list floats under the top menu and highlights the build being read.
- **Logo:** `assets/logo.svg` (vector) and `assets/logo-512.png` (Play Store icon). Feature graphic (the same as on Google Play):
  `assets/feature-graphic.jpg`.

## Live demo (home page, "Try it")

`assets/demo.js` and `assets/demo.css` run the whole app in the page with example data: partners Arif, Nadia
and Samir, two buses and a share (BO) account. Nothing is saved or sent.

- **Layout:** it follows the app's v2 design: four tabs in a glass bottom bar with a square +, a + sheet, chip
  forms, detail pages, settings, About, and light and dark mode. It uses IBM Plex Sans, the app's font.
- **Calculations:** it uses the same rules as the app (`Rules.kt`, `Portfolio.kt`, `Shares.kt`, `Reminders.kt`).
- **Dates:** the example data is dated relative to today. Bus-DEMO-0002's latest month is left unpaid, so Home
  always has a return due to Record.
- **Version:** update `VERSION` in `demo.js` with each release.

## Screenshots

`assets/screenshots/` (home page) and `assets/guide/` (How to use) are WebP files made from the app's v2 design.
Make them in the app repo (`screens/v2/`, see its README), then copy them over the files of the same name here.

## Privacy policy

The privacy policy source is `privacy-policy.html` in the app project. Keep the **wording** of both copies the
same; the site copy uses the site layout, with an "On this page" list. The app shows this page in a WebView, and
the Play listing links to it.

## Deploy

Plain HTML, no build step. Push to `master` to deploy. If GitHub Pages registers the push but never starts its
"pages build and deployment" run, request a new build:
`gh api -X POST repos/towfiq-ul/investment-app/pages/builds`.

On each release:

- add the build to `whats-new/index.html`: the entry, its link in the build list and the version in the header
- update the version in `how-to-use/index.html`
- update `VERSION` in `assets/demo.js`
- update the `<lastmod>` dates in `sitemap.xml`
