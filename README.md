# Investment app – public pages

Static pages for the **Investment** Android app,
served by GitHub Pages from the `master` branch root.

| Page | File | URL |
| --- | --- | --- |
| Home | `index.html` | https://towfiq-ul.github.io/investment-app/ |
| Become a beta user (main) | `invite/beta-user/index.html` | https://towfiq-ul.github.io/investment-app/invite/beta-user/ |
| Become a beta user (old link, same page; keep identical to `invite/beta-user/index.html`) | `invite/tester/index.html` | https://towfiq-ul.github.io/investment-app/invite/tester/ |
| What's new (features by build, newest first) | `whats-new/index.html` | https://towfiq-ul.github.io/investment-app/whats-new/ |
| Privacy policy | `privacy-policy/index.html` | https://towfiq-ul.github.io/investment-app/privacy-policy/ |
| Delete your data (Play Data safety "Delete data URL") | `delete-data/index.html` | https://towfiq-ul.github.io/investment-app/delete-data/ |

Logo: `assets/logo.svg` (vector) and `assets/logo-512.png` (Play Store icon).

The privacy policy source is `privacy-policy.html` in the app project; keep both copies the same.
The app shows this page in a WebView, and the Play listing links to it.

Plain HTML, no build step. Push to `master` to deploy.
