# V3Labs 1.1.0 local release audit

27 December 2026 · [Phase 5 verification and evidence](PHASE_5_QA.md)

The 1.1.0 candidate extends the eight panels to 78 parameters and adds Laboratory Letterhead. All 186 unit and rendering tests, the production build, lint, type checking, formatting, npm audit and seven browser suites passed locally. The PDF check covered 64 downloads and 137 A4 pages. Expanded profiles retain the original records without a storage migration. Separate compatibility checks replayed 880 historical cases and validated 11 saved series. The 1.0.0 audit below is the historical baseline.

The review found and corrected variable-height PDF pages, overlapping letterhead footer text and unintended preference fallback writes. The detailed [QA record](PHASE_5_QA.md) lists performance, browser scope, warnings, open limits and files changed. Independent clinical and educational review remains pending. No publication, commit, push or deployment was performed for 1.1.0.

---

# V3Labs 1.0.0 release audit

22 December 2026 · Windows · Node 22.24.0 · npm 10.9.9 · Vite 8.4.5

**Local assessment — ready for owner review and educational release preparation.** No unresolved release-blocking software defect was found in the tested scope. Nothing was published. Independent clinical and educational review remains pending. Automated checks verify computational behavior within the implemented rules and cannot establish medical validity.

> **Deployment update.** [V3Labs 1.0.0](https://v3labs.netlify.app/) is live on Netlify from the [public GitHub repository](https://github.com/thevishal365/V3Labs). The findings below describe the pre-publication baseline. See the [current hosting and metadata notes](../README.md#static-hosting).

## Scope and method

Reviewed the [product specification](PRODUCT_SPEC.md), [architecture](ARCHITECTURE.md), [scientific guide](SCIENTIFIC_SOURCES.md), [learning guide](LEARNING.md), earlier QA records, source, tests, lockfile and static hosting configuration. The expected workload is one student or educator using fictional data in one browser profile. The folder initially had no Git metadata. A local source snapshot preceded changes. Baseline lint, formatting, type-checked build and 155 tests passed.

The audit used local source review, an additional in-host review of failure cases, Playwright on the production build, axe, downloaded PDF inspection and public source checks. The additional reviewer examined fixtures in summary mode. There was no branch diff, external model review, live hosting or production traffic data. All measurements below are local.

## Findings and resolutions

| Severity | Reproduction and impact | Resolution and evidence |
| --- | --- | --- |
| High | One failed storage read followed by a successful write could replace reports, series or quiz counts with defaults. | Distinguish failed reads from empty storage. Preserve the existing envelope on preference changes. Four storage tests failed before repair and pass after it. |
| High | A second tab's update could discard pending saves or bookmarks. A stale open report could silently replace a newer edit. | Retry pending actions against fresh data, retain the warning and check the saved revision before replacement. Tested interrupted writes, browser events and two editors using the same report. |
| Medium | Resetting total protein while albumin was locked at 10.0 could invalidate a valid 12.0 g/dL draft. | Validate the combined draft before changing it. Preserve both values and explain the conflict. |
| Medium | Changing layout in Settings or Templates after undo left an obsolete redo action available. | Route active layout changes through edit history. The cross-browser test checks redo after Settings. |
| Medium | Blocking the Trends script produced a blank application. | A workspace error boundary retains navigation and offers a reload with an unsaved-work warning. Tested by interrupting the chunk request and restoring it. |
| Medium | Scientific Sources described inclusive endpoints even for strict lipid decision limits. | Show profile-specific guidance and explicit pending clinical review. Test all eight selections and 35 distinct HTTPS reading links. No calculation or answer changed. |
| Medium | Accessible names omitted visible labels on the brand link, panel choices, zoom and result controls. | Include visible words, values and abbreviations in accessible names. Expanded axe checks now pass. |
| Medium | Theme changes repeatedly validated every stored report, causing noticeable delays with large libraries. | Validate the preference patch and envelope while preserving stored collections. Validate records on use. Measurements below. |
| Low | Social preview, theme color, distribution notices and cache directives were incomplete. | Added a branded card, theme-aware metadata, build-generated and supplemental notices, and immutable caching for hashed assets. |

## Performance

Vite production sizes in decimal kB. Gzip figures are build estimates. No network speed, Web Vitals or visitor claims are inferred.

| Resource | Before | After | Before gzip | After gzip |
| --- | ---: | ---: | ---: | ---: |
| Initial JavaScript | 473.77 | 462.31 | 148.52 | 145.44 |
| Initial CSS | 48.44 | 48.63 | 11.70 | 11.76 |
| Lessons | 58.69 | 58.74 | 19.71 | 19.78 |
| Trends with Recharts | 424.46 | 424.52 | 119.48 | 119.50 |
| PDF export | 1269.80 | 1269.80 | 468.12 | 468.13 |

The homepage requested the document, entry script, stylesheet, favicon and one local 48.36 kB Inter variable font. The generator and comparison now load separately at 10.71 and 4.34 kB plus shared code. Navigation, theme and app subscriptions no longer listen to every draft change. The social card is metadata only. The complete build contains 16 files totaling 2,857,165 bytes.

React PDF is the only chunk over Vite's 500 kB warning threshold. Its renderer, text and layout dependencies load on export. Splitting that graph further would still require the renderer for each first export. The warning remains visible. The production dependency tree includes nested react-is and scheduler versions for different consumers. No forced overrides, new runtime dependencies or warning suppression were introduced. Strict unused checks passed. No exhaustive dead-code proof was attempted.

### Local storage measurement

In Chromium 158 on localhost, save one generated CBC, copy it to distinct synthetic IDs, reload the generator and time seven synchronous theme button clicks with performance.now(). Medians include the event handler and storage work, excluding asynchronous paint. The same browser and harness ran before and after the optimization.

| Saved CBCs | JSON characters | Before ms | After ms |
| ---: | ---: | ---: | ---: |
| 100 | 28,579 | 9.2 | 0.8 |
| 1,000 | 285,078 | 54.7 | 5.1 |
| 3,000 | 855,079 | 163.7 | 13.2 |

The final source-page wording change followed this timing run. The preference path still parses and serializes the envelope. Loading a large library and saving reports can still take time.

## Functional, browser and accessibility evidence

- ESLint, strict TypeScript, Prettier on source, tests and configured project files, and the production build passed. Vitest passed **159 tests in nine files**, including 26,000 generated worksheets, calculations, precision, invalid inputs, locked generation, legacy records and the learning bank. Existing bulk tests exercise both original CBC behavior and the panel registry. Both were retained.
- Chromium passed all seven browser scripts listed in the [README](../README.md#verification). Direct routes covered Home, Dashboard, Generator, Templates, History, Comparison, Trends, Cases, Mystery, Practice, Find the Error, Flashcards, Progress, Sources, Settings and About. The production matrix covered 320, 390, 768, 960, 1024, 1280, 1440 and 1920 px. Tests checked the exact title, local assets, mobile PDF, keyboard tabs, focus return and container overflow under the configured CSP.
- The advanced and panel suites covered manual edits, automated and guided generation, invalid values, locks, replay, undo/redo, zoom, fullscreen, saving, reload, template preferences, comparison and simulated series. Learning checks covered 16 cases, 80 questions including a full exam, 51 cards, 20 error exercises, mysteries, submission timing, retry, bookmarks, progress and separate reset. Inventory and answer checks combine unit and browser coverage.
- Playwright Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2 passed the critical workflow suite at 1280 × 900. It exercised generation, editing, PDF download and signature bytes, saved history, two-tab conflicts, reset, redo, theme persistence, quiz completion, refresh, a case URL and unknown nested path fallback. The full responsive and PDF content matrices ran in Chromium. Firefox needed execution outside the restricted sandbox.
- Reviewed route screenshot grids at desktop, tablet and phone widths in light and dark themes. Axe 4.14.1 reported zero violations in 96 route/theme/width combinations at 320, 768 and 1440 px using WCAG 2 A/AA, 2.1 A/AA, 2.2 AA and best-practice tags. Additional flow checks covered dialogs, tables, visible statuses, chart text equivalents and keyboard interaction. Touch and reduced motion were emulated. This is a partial [WCAG 2.2](https://www.w3.org/TR/WCAG22/) assessment. Automated scans omit some criteria and do not resolve every manual contrast or assistive-technology question.

## Worksheet and scientific review

**SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY**

Invalid for clinical, diagnostic, employment, insurance, or other official purposes.

With CHECK_PDF=1, pdftotext compared HTML rows, notices, profile metadata and page boundaries across **56 downloads and 89 pages**. Classic, Modern, Minimal and Visual each produced nine pages, Learning 20, Exam questions 13 and separate keys 20. PDFium independently rendered every page, found both notices and checked glyph bounds. Representative liver and urine pages were visually inspected across all styles and keys.

Reviewed the 51 field definitions, selected populations, precision, units, calculation dependencies, answer choices, case values, explanations and card derivation. The [evidence notes](panels/LEARNING.md) link the relevant sources. Key checks included the following.

- [Iowa CBC](https://www.healthcare.uiowa.edu/path_handbook/handbook/Test299.html) supplies adult endpoints and pg for MCH. The [NCBI formula table](https://www.ncbi.nlm.nih.gov/books/NBK611292/table/ch3.tab29/) has a conflicting MCH unit label, already documented. The implementation uses the mass-per-cell unit.
- [Chemistry](panels/CHEMISTRY.md) uses separate laboratory intervals, subtraction and a positive globulin denominator. [Glucose and HbA1c](panels/GLUCOSE.md) preserve distinct sample contexts and laboratory intervals. No diagnostic categories were added.
- [EAS/EFLM Table 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/) supplies dated fasting decision limits. Equality fails the strict comparisons. The separate Friedewald applicability rule suppresses LDL at triglycerides of 400 mg/dL and above. [UCF's teaching table](https://med.ucf.edu/media/2024/08/Lab-report-templates.pdf#page=3) separates descriptive urine findings from numeric intervals.
- All 35 distinct reading links were checked. Some publishers returned HTTP 403 or browser verification to automated clients. Publisher pages and indexed extracts supported cross-checks. No confirmed dead citation or additional unsupported rule requiring a numerical change was identified. Continuous access is unverified. Simulation windows, synthetic combinations and trend patterns do not model physiology. Error challenges alter display copies only.

## Privacy, repository and hosting

npm audit reported zero known vulnerabilities for the locked tree at review time. Reviewed storage schemas, input parsing, React text rendering, source URLs, external link isolation, blob revocation and reset scope. A pattern scan found no matching credentials in the candidate source. Monitored workflows made no unexpected external requests. No analytics, backend, upload, authentication or patient fields were added. Keep all entries fictional. Browser data remains unencrypted and clearing it cannot remove downloaded PDFs.

The local Git repository has an unborn main branch, no remote and no publication. Ignore rules exclude generated output, installed packages, local evidence, secrets and tooling state. Package and lockfile agree on 1.0.0. The README includes real synthetic [screenshots](screenshots/), attribution and installation steps. See [third-party attribution](THIRD_PARTY.md). No project license was selected.

Netlify configuration specifies Node 22, npm run build, dist, a [200 SPA rewrite](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/) and [response headers](https://docs.netlify.com/manage/routing/headers/). CSP restricts scripts and connections, permits the PDF runtime's WebAssembly and local blob use, and denies framing, plugins and form submissions. Referrer, MIME, framing and permissions protections are configured. Only hashed assets receive a year of immutable caching. Local preview exercises SPA routing and injected CSP. CDN behavior and free-tier capacity under real traffic remain unverified. No paid service was introduced. Operating budget remains ₹0.

## Remaining risks and decision

| Classification | Remaining work and reason |
| --- | --- |
| Release-blocking defects | None confirmed for the defined fictional classroom scope. Publication still requires owner authorization. |
| Non-blocking for education | Independent clinical and educational review remains pending. The app makes no clinical validation claim. Seek qualified review before changing the scope or relying on medical interpretation. |
| Non-blocking for local readiness | Manual screen-reader testing, physical devices, native Safari and comprehensive accessibility conformance remain outstanding. Browser engines and simulated widths give narrower evidence. |
| Non-blocking with documented limits | PDF first-use size, storage quotas, unpersisted work lost on reload and simultaneous nontransactional writes remain. Use one editor per report. |
| Non-blocking until hosting | Confirm the HTTPS address before setting canonical, og:url and absolute social image URLs. Verify live redirects, headers, social previews and free-plan usage after authorization. |
| Owner decision | Project licensing remains open. Preserve dependency notices. No source reuse license or publication approval is implied. |

**Summary.** The release candidate protects saved work, preserves locked drafts, clarifies cutoffs, improves accessible labels and reduces initial JavaScript and preference-update cost. The local build, 159 tests, seven browser suites, 96 accessibility scans and 89 PDF page checks passed.
