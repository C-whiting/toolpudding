# Phase 3 performance and SEO evidence

Measured locally on December 7, 2026 using installed Chrome 158.0.8127.108. Two independent batches of three cold loads per route/profile before and after (six observations per cell). Browser caches disabled; fresh contexts; gzip-compressed local HTTP; identical CDP network/CPU profiles. Other browser suites were not run during measurement.

Desktop: 1440 x 1000, 1x CPU, 20ms latency, 10Mbps down / 5Mbps up. Mobile: 390 x 844, 4x CPU slowdown, 150ms latency, 1.6Mbps down / 0.75Mbps up.

These are lab observations, not Lighthouse scores, production CDN benchmarks, field INP, or a Core Web Vitals pass. Ready means React handlers are attached to the current route control. Observe through network idle plus 750ms. Schema and homepage copy are included in the after build.

| Profile / page | Gzip JS bytes before -> after | FCP ms before -> after | LCP ms before -> after | Ready ms before -> after | CLS before -> after |
|---|---:|---:|---:|---:|---:|
| desktop / | 91999 -> 76851 | 196 -> 188 | 240 -> 224 | 216.6 -> 191.1 | 0 -> 0 |
| desktop /date-calculator/ | 91999 -> 80441 | 228 -> 216 | 292 -> 240 | 266.7 -> 224.3 | 0 -> 0 |
| desktop /spin-the-wheel/ | 91999 -> 81102 | 244 -> 226 | 300 -> 252 | 270.0 -> 233.3 | 0 -> 0 |
| mobile / | 91999 -> 76851 | 872 -> 860 | 1038 -> 1152 | 1171.8 -> 1121.8 | 0 -> 0 |
| mobile /date-calculator/ | 91999 -> 80441 | 946 -> 954 | 1320 -> 954 | 1260.9 -> 1249.9 | 0 -> 0 |
| mobile /spin-the-wheel/ | 91999 -> 81102 | 1052 -> 1040 | 1412 -> 1040 | 1378.6 -> 1362.9 | 0 -> 0 |

The stable benefit is reduced JavaScript transfer: homepage 16.5%, Date Calculator 12.6%, wheel 11.8%. Homepage requests one JS file; each tool requests the core plus its own tool chunk, rather than unrelated tools. CSS stays eager (about 5.4kB gzip) so static and JavaScript-disabled pages retain their layout. Raw baseline JS was 293,107 bytes; the split build has a core of about 247.6kB plus individual 9.8-17.5kB tool chunks. Aggregate JS across every tool grows slightly due to loading/error handling and module boundaries; the benefit is per-visit transfer, not a claim that the whole site became smaller.

Timing is noisy: the first split batch had slower mobile readiness; the repeat batch improved. Combined median readiness differs by only about 11-16ms on priority mobile pages, too little to claim a reliable interaction-speed gain. Priority-page observed LCP improved, but homepage mobile LCP increased from 1038ms to 1152ms (different introductory content and remount timing). FCP is effectively similar. No observed initial-load CLS in either build. Retain route loading for the measured transfer reduction and preserved static display; do not claim every metric improved. No hydration rewrite, vendor splitting, extra font/preconnect work, or cache-header changes were justified by these measurements.

The app still mounts with createRoot, replacing static markup after required code arrives. It deliberately leaves the full static interface visible while the initial tool chunk loads. Manifest-derived preload hints fetch only that route chunk early. SPA loading has a status message and an error boundary; failed initial chunks retain the static guide plus a recovery notice. Open-tab chunk availability across actual deploys still needs Netlify preview testing.

Raw runs/resources and per-batch summaries are in ignored .tmp/performance/{before,before-repeat,after,after-repeat}.json. Baseline build snapshot: .tmp/phase3/before-dist. Rerun with node scripts/measure-performance.mjs <label> [build-directory]. Machine load and Chrome updates can change results; use matched profiles and record all runs. No analytics is installed or performance data transmitted.

## SEO measurement plan

User-supplied starting context: 631 impressions, 2 clicks (0.32% CTR), average position 49.3. Date Calculator: 290 impressions / position 35.30. Wheel: 218 / 64.63. Name Generator: 84 / 78.44. Image Resizer: 1 impression. Homepage: 39 impressions / 2 clicks. Reporting dates and filters were not supplied, so these totals are context, not a matched comparison period.

Before an approved release, export a 28-day Search Console baseline with Web search and fixed country/device filters. Record release date, page changes, and sitemap submission. Compare equal 28-day periods after release; review weekly for index/status regressions. Separate date-arithmetic, business-day, and wheel-picker queries, and branded/non-branded queries. Judge CTR within comparable query/position groups. Do not attribute changes solely to schema or copy. Check indexing and Google-selected canonicals for both priority pages and inspect mobile CWV if sufficient field data exists. Search Console access/DNS verification and submission have not been performed here.

Internal linking review: all tools are reachable from global navigation/home cards; existing contextual links already connect naming to wheel/resizing/date planning and date planning to wheel. Retained these relevant relationships rather than adding repetitive links or thin landing pages. All internal static href targets are checked locally.

## Structured data and monetization limits

WebSite describes the homepage; WebApplication describes each actual browser utility, its canonical URL, language, free access, and JavaScript requirement. There are no ratings, reviews, offers, fabricated publishers, or unsupported operating-system claims. No schema is added to information/404 pages. JSON-LD is generated into static HTML and updated/removed on client navigation. It is descriptive markup, not a promise of software-app or FAQ rich results.

AdSense is not activated. A real publisher identity/contact address remains unconfigured. Before integration: supply those details, review policies/disclosures, configure regional consent using an appropriate certified CMP, add account-provided ads.txt, choose restrained placements away from tool actions, reserve space, and remeasure with actual ad scripts. Account approval, consent behavior, Rich Results Test, Search Console URL Inspection, and real-user CWV remain external checks. No additional recurring costs or backend services were introduced.

References: [Google software-app guidance](https://developers.google.com/search/docs/appearance/structured-data/software-app), [Core Web Vitals guidance](https://developers.google.com/search/docs/appearance/core-web-vitals), [Netlify rollbacks](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/).

## Final local verification

- `npm run lint`: passed; generated `.tmp` artifacts excluded.
- `npm test`: all 15 unit/regression tests passed.
- `npm run build`: passed with static HTML and current-route module preload hints.
- `node scripts/test-static-pages.mjs`: nine canonical pages, metadata, generated sitemap, redirects, footer links, effective date, and parsed JSON-LD passed.
- `node scripts/verify-date-calculator.mjs`: desktop, 390px, and 320px passed; date semantics, local today, keyboard tabs, copy fallback, reset, and touch targets retained.
- `node scripts/verify-foundation.mjs`: 1440px, 390px, and 320px passed; presets, exact winner removal, empty-list storage, legacy favorites, alias fallback, and navigation retained.
- `node scripts/verify-seo.mjs`: all three widths passed; selective tool requests, internal links, HTTP 200/301/404 and query mappings, route-specific schema, keyboard skip navigation, JavaScript-disabled content, slow/failed chunks, real 400x200 to 100x50 image export, and 12 generated names with favorite saving passed. No unexpected page errors. The test simulates explicit Netlify mappings locally; it does not certify CDN behavior.
- `git diff --check`: passed (Git may display ordinary Windows line-ending notices).
- Inspected representative mobile homepage and priority-tool screenshots. No observed overflow or clipping in tested layouts. This is not a comprehensive screen-reader or contrast audit.

No dependencies were installed. No analytics, ads, publisher contact data, backend, push, or deploy was added or activated. The pre-existing untracked `SEO-AUDIT.txt` was left intact. Phase 1/2 working-tree changes are retained.

## Later publisher configuration (Phase 4A)

The measurements above remain the Phase 3 snapshot. Phase 4A supplies the actual operator and domain contact aliases, adds operator identity to existing schema, and explains email correspondence in Privacy. It changes public copy/configuration, not calculation, random-selection, storage, or loading behavior. Support delivery is confirmed by the operator; privacy/feedback delivery remains pending. This supersedes the earlier unconfigured-publisher notes; no ads or analytics are active. See [ADSENSE-READINESS.md](ADSENSE-READINESS.md) for the current preparation status.

## Final contact confirmation (Phase 4B)

The operator confirmed successful external inbound delivery for all three aliases. All delivery flags are true, and temporary public confirmation notices have been removed. Phase 3 measurements and Phase 4A verification records above are historical snapshots; neither advertising nor analytics is active.
