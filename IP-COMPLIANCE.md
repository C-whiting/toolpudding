# ToolPudding intellectual property release review

This review is mandatory before every feature release, dependency update, public-name change, media addition, or monetization change. It is preliminary screening and evidence collection, **not formal legal clearance**. Domain ownership, a search with no obvious match, an AI output, or a package's license label alone does not establish all necessary rights. Keep production on hold when a material uncertainty is unresolved.

## Required workflow

1. Inventory the changed feature, public names, code, dependencies, generated helpers, fonts, media, datasets, and services. Record source, exact version/file, retrieval date, applicable terms, intended use, attribution, reviewer, and any uncertainty. Do not record private account credentials or personal mailbox destinations.
2. Complete the checks below. Keep copies of required license/notice text and evidence, not just links to changing web pages. Classify browser-distributed software separately from build/test tools. Include copied snippets and runtime code injected by development tools.
3. Run the production build and license verification. Review `.vite/distributed-modules.json`, `.vite/dependency-licenses.json`, and `.vite/license-audit.json` under `dist`. Inspect the actual publish directory and preview; a manifest alone does not cover hand-copied code, media, or hosted injections.
4. Record pass, not applicable, or unresolved for every relevant item, with evidence and a named reviewer. Bring restrictive/incompatible/unknown terms, plausible name conflicts, missing attribution, or identifiable patent concerns to the owner for manual review. Seek qualified advice when needed; do not turn uncertainty into an assumed approval.
5. Before production authorization, the release owner must review unresolved items and record the release decision in the PR/release record. No agent may label this screening as a trademark search opinion, patent freedom-to-operate analysis, legal guarantee, or formal clearance.

## Mandatory checks

| Area | Review and required evidence |
|---|---|
| Public tool/site names | Search exact and similar names, relevant products/services, territories, and trademark registers where appropriate. Consider confusing similarity and branding, not just available domains. Retain descriptive phrasing without implying association. Escalate plausible conflicts. |
| Distributed software | Inspect the emitted module graph, transitive dependencies, injected helpers, vendored code, and package-specific LICENSE/NOTICE/COPYING files. Confirm versions against the lockfile, commercial/distribution permissions, notice obligations, modification/source-offer obligations, and compatibility. Do not assume every installed package is shipped or every dev dependency contributes no runtime code. |
| Fonts and icons | Identify the actual font files and icon sources. A system-font name in CSS differs from shipping a font file. Check embedding, redistribution, attribution, modification, and reserved-name terms. Check logo/trademark restrictions separately. |
| Illustrations and photographs | Record creator/source, licenses or releases, allowed transformations, recognizable people/property/brands, commercial use, and attribution. A downloadable asset is not necessarily reusable. |
| Sounds and other media | Check composition, recording, sample, voice, and performance rights as applicable. Document procedurally generated sound versus incorporated recordings. |
| Copied code/snippets/templates | Record original source and license, including small snippets and template defaults. Do not strip notices or assume publicly visible code is public domain. Review compatibility before incorporation. |
| AI-generated code | Record the generating service/model and applicable terms when known. Review for recognizable copied code and embedded dependencies/notices. Do not assume generation establishes originality or clears third-party rights. Flag unknown provenance. |
| AI-generated imagery/media | Record service/model, plan and terms applicable when generated, commercial-use permission, references/input-image rights, likeness/brand issues, attribution, and output restrictions. Do not claim exclusive rights or formal clearance merely because an image is AI-generated. |
| APIs, datasets, external services | Check actual license/terms, redistribution/derivative-use restrictions, attribution, caching, permitted fields, privacy, commercial use, and plan limits. Free access is not equivalent to unrestricted use. Re-review changed terms and intended use. |
| Attribution | Preserve exact applicable copyright, permission, disclaimer, NOTICE, author, and other required material. Ensure notices are accessible in the real deployed artifacts, linked where appropriate, and not lost to minification or omitted publishing. |
| Identifiable patent concerns | Flag known patented techniques, explicit patent notices, claims, or license limitations encountered. Do not claim a universal patent search or freedom to operate. Refer identifiable concerns for manual review. |
| Monetization/commercial compatibility | Re-check all affected licenses/services/media against ad-supported commercial use, distribution, modification, sublicensing, and required credits. Do not assume a noncommercial or research-only license permits AdSense use. |

## Current software review - December 8, 2026

The installed and locked versions below were identified from the actual client bundle. Exact installed notices are hashed in `licenses/reviewed-packages.json` and copied into the generated public `/THIRD-PARTY-NOTICES.txt`. These third-party licenses do not change ToolPudding original source licensing.

| Component | Version | Scope | License / preserved notice |
|---|---|---|---|
| React, including JSX runtime | 19.3.0 | Browser bundle | MIT; full installed LICENSE; Meta Platforms, Inc. and affiliates |
| React DOM | 19.3.0 | Browser bundle | MIT; full installed LICENSE; Meta Platforms, Inc. and affiliates |
| Scheduler | 0.28.0 | Bundled transitive dependency of React DOM | MIT; full installed LICENSE; Meta Platforms, Inc. and affiliates |
| Vite | 8.3.2 | Injected module-preload/polyfill helpers only | Exact Vite core MIT notice from LICENSE.md; VoidZero Inc. and Vite contributors |
| Rolldown | 1.2.12 | Injected runtime/interoperability helper only | Full MIT LICENSE and full THIRD-PARTY-LICENSE, including Rollup contributors and Evan Wallace MIT notices |

Vite's bundled build-time libraries are not all browser dependencies. Its core-license section is copied verbatim for the emitted Vite helpers; the full build-tool third-party compilation is not presented as though those libraries ship in the browser. Rolldown's short upstream notice file is retained in full for runtime attribution. Vite's built-in package license inventory is cross-checked against our emitted module inventory because that built-in inventory skips virtual helpers.

The remaining installed packages are listed as non-distributed in the generated audit. This includes ESLint/plugins, React type declarations, the React Vite plugin, native build bindings, and other tooling. Notable development-only declarations are `lightningcss` 1.33.0 and its Windows binding (MPL-2.0), `caniuse-lite` 1.0.30001814 (CC-BY-4.0), and `minimatch` 10.2.6 (BlueOak-1.0.0). None appears in this browser module graph; the application is not distributing those tools/binaries/datasets. Do not treat their terms as MIT or automatically approve their future redistribution. Shipping them, their source/data, or a toolchain would require a fresh obligation review. A build tool processing our source is distinct from distributing that tool's code.

No restrictive or missing license was found among the identified distributed components. That finding is limited to the audited package versions, files, and emitted helper set; it is not a conclusion about all IP rights in the product. New packages, versions, license text, notice-file sets, or virtual helpers fail the build until reviewed. Review any additional per-file, vendored, or external assets manually; updating the policy hashes without reviewing the underlying terms defeats the gate and is prohibited.

## Current names and media - remaining manual review

- The public wheel name is **Random Choice Wheel**. Its existing `/spin-the-wheel/` URL, internal identifiers, and storage keys are retained. This is a precautionary naming change, not a claim that the new name has formal trademark clearance. ToolPudding and other public names also remain subject to the release name review.
- Current public media consists of the in-repo SVG favicon/inline icons, Unicode/emoji symbols, and browser-generated wheel tones. No downloaded font, image, photo, or sound recording is included in the publish directory. CSS names Inter/system fonts but distributes no font file. Device font/glyph rendering is not a shipped font asset.
- Asset/snippet/AI-generation provenance and any reference-image permissions are not independently established by the build graph. The owner must confirm original creation or appropriate rights for existing SVG/art/code and resolve uncertainties before representing the release as cleared. No identifiable patent claim was found in the inspected installed notices; no patent search was performed.
- The optional Namecheap link is an external domain search, not a license grant or availability/trademark check. Netlify's standard preview drawer is hosting-injected collaboration software and can load telemetry; it is not part of the client build or our generated package notices. Use the drawer-free deploy permalink for application verification. Do not copy hosted third-party scripts into the application without a new review.

## Every future release record must include

- Release/PR/commit, feature and public-name changes, intended commercial use, and reviewer/date.
- Distributed package/helper inventory, exact notice sources, generated notice URL, and successful local/deployed verification.
- Asset/snippet/AI/service provenance and terms evidence; attributions and restrictions addressed.
- Name and identifiable patent screening scope and limitations.
- Unresolved items, manual review decisions, and explicit production approval. A passing automated license check alone is not release or legal clearance.
