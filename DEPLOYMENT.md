# Release verification and rollback

Nothing in this checklist authorizes a push, preview deploy, or production deploy. Obtain approval for the intended release action first.

## Local release checks

The mandatory IP gate is documented in [IP-COMPLIANCE.md](IP-COMPLIANCE.md) and repository developer instructions in [AGENTS.md](AGENTS.md). Complete and record the name, software/license, media, provenance, service, attribution, patent-concern, and commercial-use review before production approval. Flag uncertainties for manual review; automated checks are not formal legal clearance.

1. Record the source revision or preserve the exact reviewed working-tree diff. Check the supplied publisher details in `src/app/publisher.js`: Chris Whiting, ToolPudding, and the three domain aliases. Inbound delivery for all three aliases is operator-confirmed. Do not add private forwarding destinations.
2. Use Node 24 and the existing lockfile. For a fresh checkout, use `npm ci`; no dependency change is needed for this release.
3. Run `npm run lint`, `npm test`, and `npm run build`.
4. Run `node scripts/test-static-pages.mjs`, `node scripts/test-publish-artifacts.mjs`, `node scripts/verify-date-calculator.mjs`, `node scripts/verify-foundation.mjs`, and `node scripts/verify-seo.mjs`. Browser checks use installed Chrome and the shared Playwright runtime; see README for override variables.
5. If rendering, bundling, or loading changes, run `node scripts/measure-performance.mjs release`. Compare `.tmp/performance/release.json` against the recorded baseline with identical profiles. Do not run other browser suites concurrently with measurement. Local lab metrics are not production Core Web Vitals.
6. Inspect desktop/mobile screenshots, static HTML with JavaScript disabled, and the JSON-LD in the built documents. Confirm tool interfaces, guides, and contextual links remain in source HTML.
7. Run `node scripts/test-licenses.mjs`. Inspect the exact installed notice sources and emitted-module inventory; verify `/THIRD-PARTY-NOTICES.txt` and its footer link. The production build also runs this check automatically and fails on unreviewed dependencies, helpers, versions, or notices.

## Netlify settings to review

- Build base: repository root; command: `npm run build`; publish: `dist`. Preserve the existing project/site and domain configuration. No serverless functions, database, or extra service is needed.
- Confirm the configured Node version supports the lockfile (Node 24 used locally), production branch, build environment, and domain ownership. These dashboard settings have not been read or changed by this work.
- Canonical origin remains `https://toolpudding.com`; verify HTTP and www variants permanently redirect there without loops.
- Publish the whole `dist`, including hashed assets, generated sitemap, robots, `_redirects`, and `404.html`. Do not upload just the homepage or overwrite redirects with a 200 SPA fallback.
- The build reads `dist/.vite/manifest.json` to generate current-route preload hints. It is a local build artifact, not an application API.
- Keep Netlify's atomic deploy behavior. Avoid deleting previous hashed assets while a deploy is in progress. Test open tabs after an upgrade: dynamic imports may request assets from an older deploy.

## Approved deploy-preview checks

1. Visit and refresh every URL in the generated sitemap. Expect 200, one H1, correct title/description, and canonical URLs pointing to the production origin rather than the preview hostname.
2. Request `/index.html` and each known route's `/index.html` alias with redirect following disabled. Expect a permanent redirect to its canonical directory path, retaining query parameters. Check the final response is 200.
3. Check extensionless route requests consolidate to trailing-slash URLs. Check `/missing-page/` and `/missing-page/index.html` return HTTP 404, without a canonical or application schema.
4. Fetch `/robots.txt` and `/sitemap.xml`: expect 200, correct content types, the production sitemap reference, and precisely the canonical registry URLs.
5. Check module and stylesheet requests succeed with correct MIME types and compression. Verify cache headers on HTML and hashed assets at the actual CDN; the local QA server deliberately disables caching for cold-load measurement.
6. Navigate between tools and use Back/Forward. Verify JSON-LD changes to the current tool and disappears on information/404 pages. Test a slow connection and failed tool chunk: content must remain readable with a clear recovery message.
7. Exercise date rules/presets; spin/remove winners; reload saved wheel choices and names; generate names; resize and download a sample image. Confirm 320px/390px layouts, keyboard focus, reduced motion, and no accidental outbound requests.
8. Validate public structured data using Schema.org Validator and Google's Rich Results Test after a preview is authorized. Descriptive WebApplication markup has no fabricated ratings/reviews; do not treat missing rich-result eligibility as an implementation error.
9. Review About/Contact/Privacy/Terms at desktop and mobile sizes. Check all mailto targets without opening an email client or sending messages. All three addresses must be present without pending-confirmation or internal status notices. Ensure operator identity matches WebSite/WebApplication publisher schema.
10. Do not activate analytics or ads as part of this release. Follow the separate [AdSense readiness checklist](ADSENSE-READINESS.md) only after account-specific authorization. Verify preview indexing protections in Netlify (for example, the preview noindex header); keep production canonicals on preview pages and never submit preview URLs to Search Console.
11. Run `npm run verify:licenses -- PREVIEW_ORIGIN` after the production build. Fetch `/THIRD-PARTY-NOTICES.txt`: expect HTTP 200, text/plain, and byte-for-byte agreement with the reviewed build. Check the footer link on all nine pages and the 404. Verify **Random Choice Wheel** in navigation/cards/H1/title/schema, with `/spin-the-wheel/` and its canonical unchanged. Complete the manual IP release record before any merge/production approval.

The local QA server tests our files and explicit mappings. It does not reproduce Netlify's CDN, domain settings, automatic URL normalization, or caching rules. Preview checks are required before production approval.

## Final review and proposed commit

Before an authorized commit, review the full tracked diff **and** new source/test/documentation files. Keep `dist/`, `.tmp/`, dependency directories, environment files, private mailbox destinations, account details, and screenshot artifacts out of the commit. `SEO-AUDIT.txt` was already untracked before this work; review it separately rather than including it through a blanket add command. `public/sitemap.xml` is intentionally removed because the build generates it from the canonical registry. Preserve `package-lock.json`; no dependency installation or update is part of this release.

Recommended cumulative commit title: `Prepare ToolPudding for organic growth and publisher review`

Suggested body:

- Add publisher/contact and policy pages, canonical alias handling, and registry-generated sitemap/JSON-LD.
- Improve date presets/examples and mobile wheel customization while preserving arithmetic and saved data.
- Load tool code by route and document measured performance, release verification, rollback, and future AdSense integration.
- Keep ads and analytics disabled; publish operator-confirmed support/privacy/feedback contact routes.

This document does not stage files or create a commit. The project is a candidate for an approved Netlify preview after local checks pass; production release requires separate approval and successful preview checks.

### Phase 4A local verification record - December 7, 2026

- Lint and production build passed. No dependency install or lockfile change.
- All 16 unit/regression tests passed, including the supplied publisher identity and the distinction between confirmed Support delivery and pending Privacy/Hello delivery.
- All nine generated static pages passed title/description, H1, canonical, sitemap, redirect, footer, effective-date, and JSON-LD checks. About, Contact, Privacy, and Terms identify Chris Whiting consistently and expose the appropriate mailto links.
- All 21 generated publish artifacts passed the email allowlist and focused private-mail, phone-link, credential, ad/tracking-ID, script, and temporary-artifact checks. No ads.txt file or publisher ID was invented. This automated scan is not a claim that every possible sensitive-data pattern can be detected; the cumulative diff and new files were also reviewed.
- Existing date and foundation browser suites passed at desktop, 390px, and 320px. Date semantics, presets, clipboard fallback, wheel winner removal, empty-list persistence, and legacy saved names remain intact.
- The SEO suite passed at 1440px, 390px, and 320px: publisher identity, mailto targets, pending notices, parsed schema, internal links, selective loading, keyboard skip navigation, no overflow, JavaScript-disabled content, slow/failed chunks, real image resizing/export, and name generation/favorite saving. No unexpected page errors or external requests in the existing tool suites. Email links were inspected, not opened or sent.
- Representative updated Contact/Privacy screenshots were visually inspected. No observed overflow or clipped email links. Screenshot evidence remains under ignored `.tmp/seo/`.
- Cumulative diff review found only the approved tool/SEO/performance/publisher work and release/test documentation. Core date arithmetic, wheel randomness, saved-name storage/generation, image processing helpers, and `package-lock.json` have no diff. `git diff --check` passed; ordinary Windows line-ending notices are not content errors.
- `dist/`, `.tmp/`, and `node_modules/` remain ignored. The pre-existing untracked `SEO-AUDIT.txt` was left untouched and should be reviewed separately before any staging decision. No staging, commit, push, deployment, account connection, email send, advertising, analytics, or Panorama Studio implementation was performed.

**Decision:** ready for a separately approved no-ads Netlify deployment preview. After approval, execute the preview checklist above, including actual CDN redirects/headers/statuses, preview indexing protections, dashboard configuration, and open-tab chunk behavior. Alias delivery confirmation and account-specific AdSense setup remain outstanding; they do not require publishing invented information or enabling scripts in this preview.

### Phase 4B final preparation

The operator has now confirmed successful external inbound delivery for Support, Privacy, and Hello. All three flags are true. Pending-confirmation notices and fallback-status copy have been removed from public pages; Privacy links directly to the confirmed privacy alias. The preceding Phase 4A record is historical.

Final local checks: lint, all 16 unit/regression tests, production build, nine-page static/SEO checks, publish-artifact scan, and all desktop/390px/320px date/foundation/SEO browser suites passed. Email targets were inspected, not opened. No ads, analytics, dependencies, DNS changes, or tool/storage semantics changed.

Review branch: `review/toolpudding-organic-growth-20261207`, based on default Git branch `main` at `9cac757`. The GitHub remote is `https://github.com/C-whiting/toolpudding.git`. At inspection, the public GitHub API listed no deployment records, status integrations, or check runs for `main`; there is no checked-in GitHub workflow or Netlify configuration. This does **not** establish the Netlify dashboard's production/branch/preview settings. GitHub CLI authentication is unavailable, and Computer Use stopped because it could not confidently identify the browser URL. No UI workaround or production deploy command is authorized by that failure.

The operator authorized a dedicated review commit and subsequently explicitly instructed that the push be held until Netlify settings can be checked. No push or preview is authorized while that hold remains. Do not substitute a production deployment for an unavailable preview. Commit attribution uses the supplied public support alias rather than a private personal mailbox. Keep the pre-existing untracked `SEO-AUDIT.txt` out of this release commit.

## Production release and monitoring

After explicit approval, record the previous known-good Netlify deploy ID, release time, reviewed source revision/diff, build output, and test evidence. Publish the approved deploy using the existing Netlify workflow. Repeat the HTTP smoke checks and priority-tool checks against the live domain. Check browser errors and chunk requests from an already-open tab. Record the release in the SEO measurement log.

Use Search Console to submit/confirm the generated sitemap, inspect the homepage and two priority URLs, and compare matched 28-day periods by query/page/device/country. Search Console verification can be DNS-based; do not add a token or claim account access without evidence. No analytics event collection is enabled.

## Rollback

1. If a release breaks routes, controls, saved-data access, or assets, select the recorded previous known-good deploy in Netlify and use its publish/restore action. Do not rebuild old source with a new dependency resolution as a substitute for restoring the exact artifact.
2. Verify the restored homepage, date calculator, wheel, redirects, sitemap, unknown-route 404, and asset requests. Reload and test an existing wheel list and saved favorite; this release changes neither storage key nor data format.
3. Pause the faulty release workflow so the next build does not immediately republish it. Record the cause and failed deploy ID; prepare a reviewed forward fix.
4. Netlify rollback restores deployed files. It does not undo dashboard/domain/environment changes, DNS changes, Search Console submissions, or browser data changes. Preserve a separate record of any such settings before changing them.
