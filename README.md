# ToolPudding

The proof is in the pudding. Free little tools for everyday annoyances, with no account required.

## Development and validation

- npm install
- npm run dev
- npm run lint
- npm run build
- npm run preview

## Deployment: Netlify

Production is https://toolpudding.com, served by Netlify. Build with `npm run build` and publish the entire `dist` directory at the domain root. The build renders static HTML for the homepage, all four tools, About, Contact, Privacy, and Terms, with route-specific metadata. It also generates the production sitemap from the route registry. No backend, database, paid API, or subscription is needed.

Netlify build settings should use the repository root as the base, `npm run build` as the build command, and `dist` as the publish directory. Hosting has been verified from public responses; the Netlify dashboard, deploy branch, and environment settings are not represented or independently verified here. Use a Node version compatible with the locked Vite version (Node 24 was used for local validation).

`public/_redirects` is copied to `dist/_redirects`. Explicit `301!` rules force known `/index.html` aliases to their canonical directory URLs even when the files exist. The final non-forced `/* /404.html 404` rule leaves real static files/routes intact and returns the branded 404 for unknown requests. Do not replace this with an SPA catch-all returning 200. The client also recognizes index-document aliases as a fallback. Existing canonical URLs remain HTTPS, non-www, with trailing slashes.

Before an approved production release, use a Netlify deploy preview to verify every route and refresh it, check the index-document aliases return permanent redirects, and confirm unknown paths return HTTP 404. Vite preview does not implement Netlify redirect rules. Verify HTTP and www requests consolidate to the production origin in the Netlify domain settings; those settings are not controlled by this repository. Retain the previous deploy for rollback. Do not push or deploy without approval.

## Publisher details and policy pages

`src/app/publisher.js` contains the supplied public website name, operator (Chris Whiting), support address, privacy address, and feedback address. The operator confirmed successful external inbound delivery tests for support@toolpudding.com, privacy@toolpudding.com, and hello@toolpudding.com; all three delivery flags are true. Public pages show ordinary support/privacy/feedback links without development-status notices. Never put a private forwarding destination, home address, phone number, or account payment details in this public config. Rebuild after changes so static HTML and client content agree. There is no contact form backend.

The current policy effective date is December 7, 2026. Update the ISO date in `publisher.js` when policies change; the displayed date is derived from it. The policies describe the current no-ads/no-analytics site; review them and implement applicable consent choices before any later tracking or advertising activation.

## Regression checks

Run `npm run lint`, `npm test`, and `npm run build`, then `node scripts/test-static-pages.mjs` and `node scripts/verify-date-calculator.mjs`. Additional desktop/mobile and saved-data checks: `node scripts/verify-foundation.mjs`. Browser scripts use the existing shared Playwright installation and Chrome by default; override `PLAYWRIGHT_MODULE` / `CHROME_PATH` when needed. They save screenshots under ignored `.tmp/`. No new dependency is required. The local redirect test verifies the shipped rules through a small test server; an actual Netlify deploy-preview check remains necessary before production.

SEO/loading/HTTP checks: `node scripts/verify-seo.mjs`. Cold-load performance measurement: `node scripts/measure-performance.mjs current` (run by itself, not alongside other browser suites). See [PERFORMANCE.md](PERFORMANCE.md) for before/after results, lab limitations, and the Search Console measurement plan. See [DEPLOYMENT.md](DEPLOYMENT.md) for the repeatable release checklist, preview checks, and rollback procedure.

Publish-content safety checks: `node scripts/test-publish-artifacts.mjs` verifies the generated output contains only approved email addresses and no private-mail, phone-link, credential, ad/tracking, or temporary-file markers. It is a focused check, not proof against all possible sensitive data. See [ADSENSE-READINESS.md](ADSENSE-READINESS.md) for the account-specific integration checklist and proposed placements. Nothing in that checklist activates advertising.

`src/app/metadata.js` exports the canonical registry used for static pages and the generated `dist/sitemap.xml`; there is no manually maintained public sitemap. The build also injects route-appropriate JSON-LD and manifest-derived preload hints. Tool JavaScript loads by route; the current route is preloaded before mounting, and styles stay eager to preserve static/no-JavaScript layouts. No analytics is enabled by the measurement scripts.

## Tools and privacy

Image Resizer opens JPG, PNG, and WebP locally using browser image decoding and Canvas. It makes no uploads. PNG/WebP preserve transparency; JPG uses white. Animated inputs export a still frame. Inputs are limited to 50 MB, 40 million pixels, and 16,384 pixels per side; headers are checked before decoding. Output is limited to 8,192 pixels per side and 24 million pixels. Browser memory and encoder support can impose additional limits.

Name Generator creates batches of 12 names locally from curated words and patterns, with optional keywords. Saved names use the legacy localStorage key boring-tools.saved-names.v1 so existing favorites survive the brand change. Up to 200 favorites are retained. Blocked storage leaves an in-memory list with a visible warning when saving. Clipboard failures offer selectable text. Domain search links pass the suggested domain to an external registrar only when clicked; availability is not checked.

Random Choice Wheel supports 2-100 equal-chance entries. Blank lines are ignored; duplicates remain separate entries until explicitly removed. Remove Winner deletes exactly the selected source line. Lists persist under toolpudding.wheel-choices.v1, including an empty list. Random selection uses crypto.getRandomValues with rejection sampling. Reduced motion skips the spin animation, sound is off by default, and the winner uses a native keyboard-accessible dialog.

Date Calculator preserves its existing date arithmetic and offers 7, 14, 30, 60, and 90-calendar-day shortcuts using the selected starting date and operation. Business days exclude weekends, not holidays.

No analytics, advertising, external fonts, or tracking cookies are included. The Privacy page explains local storage, external registrar links, and possible hosting access logs.

## Structure

src/App.jsx owns the shared navigation, directory, footer, and not-found view. src/app/InformationPage.jsx renders the trust pages. src/app/metadata.js supplies route metadata to the UI and scripts/build-pages.mjs. src/app/tools.js connects the four tools by stable ID to their components and cards. Processing helpers and tool-specific styling live in src/tools.

## Third-party notices and IP review

Every production build inventories bundled modules and injected helpers, preserves exact reviewed package notices in `dist/THIRD-PARTY-NOTICES.txt`, and verifies the result. The footer links to that public text file. `licenses/reviewed-packages.json` records reviewed versions and source-notice hashes; unknown/changed dependencies or notices require manual review rather than automatic approval. Vite's built-in license JSON covers browser packages; the additional audit covers its virtual helpers and Rolldown's runtime too. Build/test-only packages are listed separately in `dist/.vite/license-audit.json`.

Read [IP-COMPLIANCE.md](IP-COMPLIANCE.md), [AGENTS.md](AGENTS.md), and the release checklist before future features or releases. These third-party notices do not change the licensing of ToolPudding original source. The public wheel name is Random Choice Wheel; its established `/spin-the-wheel/` URL, identifiers, and saved-data format remain unchanged.

Run `npm run verify:licenses -- https://YOUR-AUTHORIZED-PREVIEW-HOST` after the production build to verify that the deployed text exactly matches the reviewed notices and that all public pages link to it. This is a verification command, not a deployment command.
