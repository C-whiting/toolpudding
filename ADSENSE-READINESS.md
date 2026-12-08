# ToolPudding AdSense preparation - Phase 4B

Reviewed December 7, 2026. This is a preparation checklist, not authorization to connect an account, add code, request review, or activate ads. No publisher ID or account access has been supplied.

## Site-specific record

| Item | Current state |
|---|---|
| Canonical website | https://toolpudding.com |
| Website name / operator | ToolPudding / Chris Whiting |
| General support | support@toolpudding.com; inbound external test delivery confirmed by the operator |
| Privacy inquiries | privacy@toolpudding.com; inbound external test delivery confirmed by the operator |
| Feedback | hello@toolpudding.com; inbound external test delivery confirmed by the operator |
| Contact routes | Support, Privacy, and Feedback aliases are all confirmed |
| AdSense account, publisher ID, site review | Not provided or inspected |
| Ad scripts, ad units, analytics, tracking | Not implemented or activated |
| ads.txt | Intentionally absent until the account supplies its exact record |
| Public operator data | Name and domain aliases only; no private forwarding destination, street address, or phone |

Inbound forwarding confirmation does not establish outbound send-as/reply behavior. Test replies privately if using a branded From address; do not add a private destination to site files. The operator has now confirmed successful external delivery to all three aliases; their delivery flags are true.

## Readiness review

The site offers four original, useful browser tools, crawlable static guides, clear navigation, accurate tool limitations, and About/Contact/Terms/Privacy pages. Existing titles and URLs remain intact. Publisher identity is now visible and consistent with schema. Google reviews the whole site; these preparations do not guarantee approval or revenue. Supplied search traffic is limited, and no usage analytics is enabled. Prioritize useful tool visits rather than adding filler pages to meet an invented page-count threshold.

Outstanding before activation: actual account eligibility and site review; account-provided verification and ads.txt details; privacy/consent settings and disclosures; final placement/performance tests with actual ads. Review correspondence retention against actual mailbox practice and document it accurately rather than inventing a retention period. Comprehensive screen-reader/contrast review and real-user Core Web Vitals remain unverified. The supported browser checks and local layout checks are not substitutes for those assessments.

## Where disclosures will change

- **Privacy, Analytics/advertising/cookies:** replace the current truthful no-ad-script statement only when integration changes it. Identify Google AdSense and any actual ad partners, cookies/local storage, information processed, personalization settings, and available opt-out/consent controls. Include the applicable Google privacy/advertising links and accurate vendor disclosures. Explain that local processing of tool inputs does not mean an ad-supported page makes no third-party requests. Tool inputs must never become ad-targeting parameters.
- **Privacy, contact/updates:** keep the operator, contact routes, email handling, and effective date accurate. All three configured aliases have operator-confirmed delivery.
- **Footer:** add a working privacy/consent choices link when the CMP is introduced. It must reopen the relevant choices; a decorative link is insufficient.
- **Each real placement:** separate the ad from tool actions and label it clearly using Google's permitted wording, such as "Advertisements". Do not use a tool-like heading, imitate a download control, or solicit ad clicks.
- **About/Terms:** review wording if monetization changes the service. An accurate short funding explanation can be added to About; do not claim that the site is ad-funded today. Keep policy/contact pages and 404 pages ad-free initially.

Google's disclosure requirements: [Required content](https://support.google.com/adsense/answer/1348695?hl=en). Placement and labeling guidance: [Ad placement policies](https://support.google.com/adsense/answer/1346295?hl=en), [Policy FAQs](https://support.google.com/adsense/answer/3394713?hl=en).

## Restrained placement recommendation

Start with **one manually controlled placement after the tool guide/FAQ, before the footer**, on a tool page with demonstrated visits. This puts explanatory content between ads and the interactive workspace. Consider the homepage only later, after its directory and explanatory content. No above-tool ad is proposed.

| Page | Keep advertising away from |
|---|---|
| Date Calculator | Tabs, fields, presets, results, Copy and Reset |
| Random Choice Wheel | Choice editor, jump-to-spin link, wheel, Spin, winner dialog, removal actions |
| Image Resizer | Upload target, previews, settings and Download image |
| Name Generator | Generate, result cards, favorites, Copy and domain links |

Do not start with Auto ads, anchor/sticky overlays, vignette/interstitial formats, auto-refresh, or ads inside results/dialogs. If account settings offer automatic placements, leave them off until separately reviewed. Google specifically warns about accidental clicks near navigation, play, and download controls.

When implementation is approved, choose actual supported responsive sizes and reserve the measured maximum slot height for each breakpoint before requesting an ad. Keep the reserved space stable for late responses and no-fill rather than collapsing it above visible content. Test 320px, 390px, desktop, long lists, repeated spins, downloads, no-fill, blocked ads, rejected consent, and late-loading creatives. Avoid adding a visible empty placeholder now. Re-run the Phase 3 protocol and inspect shift events; a local no-ads CLS of zero is not a promise that ads will retain it.

## Account-specific integration checklist (not executed)

1. **Collect actual account information privately.** Confirm the AdSense account used for ToolPudding, its site status, real publisher ID, exact verification option, and account-generated ads.txt record. Supply payment/identity information only through Google's authenticated account UI, never site files or repository documentation.
2. **Verify ownership using the option the account offers.** Add `toolpudding.com` to that account after authorization. Prefer an offered non-ad verification method if the goal is verification without activating ad scripts. Use the exact supplied meta tag or ads.txt entry, not an invented ID. Do not assume Search Console ownership alone connects AdSense. See [Connect your site](https://support.google.com/adsense/answer/7584263?hl=en) and [Site management](https://support.google.com/adsense/answer/12131223).
3. **Create ads.txt only from the real record.** Put the account-provided text in `public/ads.txt` so the build publishes `/ads.txt`. Verify the production response is 200 with text/plain, correct seller/publisher relationship, no SPA fallback, and the same ID as the account. Check authorization/crawl status in AdSense. No example ID or empty placeholder file is included in Phase 4B. See [ads.txt troubleshooting](https://support.google.com/adsense/answer/12171244?hl=en).
4. **Configure consent before requesting ads.** Use an appropriate Google-certified CMP for personalized ads in the EEA, UK, and Switzerland. Evaluate the AdSense Privacy & messaging option first to avoid another subscription. Configure actual regions/vendors and applicable US-state choices; verify consent acceptance, rejection, withdrawal, returning visits, and script/network behavior. Non-personalized ads are not a blanket exemption from consent obligations. See [Publisher CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en) and [European messages FAQ](https://support.google.com/adsense/answer/11546682?hl=en).
5. **Update real disclosures together with the integration.** Review the sections above against account settings and network requests. Publish the new effective date, privacy choices, and vendor information alongside the approved implementation. Do not add analytics as a side effect.
6. **Complete Google's review.** Verify the public production site is reachable and not blocked in robots. Request review only when authorized and account prerequisites are complete. Confirm its actual Ready status before serving ads. Preview testing alone does not approve the production domain.
7. **Create one real manual unit.** Obtain its exact account-generated settings/code only after approval. Do not put fake IDs, a test advertisement, or a loader into the current release. Review platform script behavior with consent rather than assuming async means harmless.
8. **Verify usability/performance before activation.** Use the placement and layout-stability checks above. Keep all tools usable when ads are blocked or consent is refused. Never click live ads to test them or encourage others to do so. Review the Policy center for issues.
9. **Activate only with explicit approval.** Record source/deploy IDs and the pre-ad performance baseline. Keep a switchable integration design and the last known-good Netlify deploy for rollback. Changes to AdSense/CMP dashboards require their own rollback record; restoring site files does not undo dashboard changes.

## Current release decision

Publisher configuration and a no-ads Netlify preview can be reviewed independently of AdSense. Missing account information is not a reason to invent details or enable tracking. This release prepares the site; it does not make an AdSense approval claim.
