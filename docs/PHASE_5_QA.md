# Phase 5 verification · V3Labs 1.1.0

27 December 2026 · Windows · Node 22.24.0 · Vite 8.4.5 · local production preview

**Local result.** All requested project commands passed. The work remains uncommitted and unpublished. Independent clinical and educational review is pending. No reference PDF was present in the supplied attachment folder. The letterhead uses the written requirements and existing V3Labs brand assets.

[Expanded generator screenshot](screenshots/phase5-generator.png) · [Letterhead screenshot](screenshots/phase5-letterhead.png) · [Implementation plan](PHASE_5_PLAN.md) · [Evidence guide](SCIENTIFIC_SOURCES.md)

## Coverage

| Panel | 1.0.0 | 1.1.0 | Changes |
| --- | ---: | ---: | --- |
| CBC | 10 | 23 | Five differential percentages, five absolute counts, RDW-SD, PCT and P-LCR |
| Liver | 10 | 12 | GGT and AST/ALT |
| Kidney | 3 | 8 | Blood urea, adult creatinine eGFR, sodium, potassium and chloride |
| Lipids | 5 | 7 | TC/HDL and conditional LDL/HDL |
| Thyroid | 3 | 5 | Total T3 and total T4 |
| Glucose | 3 | 3 | Sample protocols, unit feedback and separation of decision points |
| HbA1c | 1 | 1 | HPLC context, percentage validation feedback and interpretation limits |
| Urine | 16 | 19 | Hyaline casts per low-power field, crystals and yeast |
| **Total** | **51** | **78** | Eight panels, 59 editable and 19 calculated results |

## Reproduction and results

Started on clean main at `f1a5394`. Baseline 1.0.0 passed lint, type checks, formatting, 159 tests, build, audit and all seven browser scripts. The installed Chromium build was used while the pinned Playwright browsers were restored. The baseline panel run downloaded 56 files. Final results below use 1.1.0 and [README commands](../README.md#verification), with `APP_URL=http://localhost:4173` and `CHECK_PDF=1`.

| Command via npm.cmd | Final result |
| --- | --- |
| run lint, run typecheck, run format:check | Passed |
| test | 186 passing tests across 10 files. Includes the original 26,000 bulk exercises, all current editable locks and numeric trend targets, worked calculations, legacy reports, storage recovery and education. |
| run build | Passed with lazy loading preserved. Build sizes below. |
| audit | Zero reported vulnerabilities in the locked dependency tree at check time |
| run test:browser | Passed local requests, editing, keyboard, history, themes and storage flows |
| run test:panels | Passed all 56 panel and template combinations plus eight separate keys, HTML and PDF parity, search, edits, history, narrow letterheads and accessibility |
| run test:advanced | Passed invalid differential, incompatible profile locks, replay, undo and redo, fullscreen, comparison, saved series, chart keyboard checks and layout preferences |
| run test:learning | Passed six learning flows, 87-item exam with five masked calculations, grading, retry, review, progress and separate reset. Inventory includes 17 cases, 21 errors and 78 cards. |
| run test:preview | Passed local CSP, direct routes at eight widths, keyboard tabs, mobile download, metadata, 50 distinct HTTPS reading links and interrupted route recovery |
| run test:accessibility | Passed all 96 Chromium axe scans, 16 routes × two themes × 320, 768 and 1440 px |
| run test:release | Passed Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2 with letterhead selection, default, zoom, export, saved reopening, stale write guard, locked reset, keyboard and learning flows |

Production width checks used 320, 390, 768, 960, 1024, 1280, 1440 and 1920 px. An additional Chromium pass cycled the expanded CBC through every layout and the key at 320, 390, 768, 1024 and 1440 px. Checked article overflow and both notices. At 320 px the letterhead detail dialog returned keyboard focus to ANC and the additional axe scan reported no violations. These are automated and emulated checks. Physical devices, native Safari, screen readers, physical printing and full WCAG conformance were not verified.

## Worksheet evidence

**SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY**

Invalid for clinical, diagnostic, employment, insurance, or other official purposes.

| Output | Downloads | A4 pages |
| --- | ---: | ---: |
| Classic | 8 | 12 |
| Modern | 8 | 12 |
| Minimal | 8 | 12 |
| Visual | 8 | 12 |
| Learning | 8 | 29 |
| Exam questions | 8 | 19 |
| Separate answer keys | 8 | 29 |
| Laboratory Letterhead | 8 | 12 |
| **Total** | **64** | **137** |

The Chromium download matrix compared extracted text, individual pages, profile, results, questions, sources where displayed and notices with the generated HTML. Tests assert PDF page dimensions and page counts for all layouts and separate keys. A temporary PDFium check in the ignored `.qa` folder independently rendered all 137 pages and checked A4 dimensions, glyph bounds and both full notices per page. Reviewed representative CBC pages in all styles and the key, plus short HbA1c, serum chemistry and long urinalysis letterheads. The CBC letterhead divides 23 results into pages of 10, 5 and 8. Group labels repeat on continuation pages.

## Findings and compatibility

- New behavior tests failed against 1.0.0 before implementation. The new allocator reserves feasible shares for remaining categories and locks. An impossible guided combination identifies the fixed inputs. Bounded sampling can still fail to find a valid combination. Manual drafts stay editable.
- LDL omission now propagates to LDL/HDL, with unrounded dependencies used when available. AST/ALT, urea, eGFR and both lipid ratios have no assigned thresholds. RDW-SD and P-LCR are independent. Sample windows are educational choices. They cannot model physiology or prevalence.
- A new test reproduced an unfamiliar saved template being replaced by a fallback during unrelated edits. Untouched preference values now survive saves, storage events and retries. Separate workspace and learning keys remain unchanged. The baseline report fixture now selects CBC-01 explicitly to avoid dependence on case ordering.
- An isolated comparison compiled the original and updated engines locally. Across 11 original profile choices × 20 seeds × two modes × with and without a fixed input, all 880 original 3.0 records parsed unchanged and replayed identical inputs, units, values, comparisons and flags. All 11 original five-observation series also parsed unchanged. No upgrade writes or inferred historical measurements are needed.
- A text-only check originally missed content-height PDF pages and an overlapping letterhead footer. A failing MediaBox test reproduced the issue. Restoring A4 pagination and reserving a fixed footer area resolved it. The cross-browser history check waits for the lazy editor to mount before counting pages.

## Production footprint

Local Vite size estimates in decimal kB. The entry script measured 463.15 kB or 145.78 kB gzip on the 1.0.0 checkout. The final 21 build files total 2,887,195 bytes. No dependency versions changed. React PDF remains the only chunk above the 500 kB advisory. Vite separately warns about the extensionless metadata import under a future native config loader. Neither warning was suppressed.

| Resource | Raw | Gzip |
| --- | ---: | ---: |
| Entry JavaScript | 476.09 | 150.64 |
| Entry CSS | 52.30 | 12.40 |
| Generator | 11.03 | 4.33 |
| Learning | 60.82 | 20.42 |
| Trends | 424.72 | 119.61 |
| PDF export | 1271.61 | 468.79 |

No live traffic, deployment, hosting capacity or network performance claims are made. Browser storage is local, unencrypted and subject to quotas and nontransactional concurrent writes. Obtain independent laboratory and educator review of methods, composite comparisons and worked answers before expanding educational claims.

## File inventory

Created the plan, this QA record, `docs/panels/CBC.md`, both linked screenshots, `src/core/panels/differential.ts`, `src/core/panels/expanded.ts` and `tests/phase5.test.ts`.

Updated these project files, grouped by directory.

| Directory | Files |
| --- | --- |
| Root | README.md, GLOSSARY.md, package.json, package-lock.json |
| docs | ARCHITECTURE.md, LEARNING.md, PRODUCT_SPEC.md, RELEASE_AUDIT.md, ROADMAP.md, SCIENTIFIC_SOURCES.md, THIRD_PARTY.md |
| docs/panels | CHEMISTRY.md, GLUCOSE.md, LEARNING.md, LIPIDS.md, URINE.md |
| src/core | comparison.ts, report.ts, seed.ts |
| src/core/panels | engine.ts, glucose.ts, model.ts, registry.ts |
| src/core/learning | bank.ts, challenges.ts, items.ts, studies.ts |
| src/features | generator/Generator.tsx, learning/Cards.tsx, learning/Learning.tsx, templates/PdfWorksheet.tsx, templates/Preview.tsx, templates/Worksheet.tsx, templates/content.ts |
| src/pages | Comparison.tsx, Home.tsx, Trends.tsx, Workspace.tsx |
| src/stores | storage.ts, workspace.ts |
| src/styles | advanced.css, panels.css |
| tests | advanced-browser.mjs, advanced.test.ts, learning-browser.mjs, learning.test.ts, panel-browser.mjs, panel-worksheets.test.tsx, panels.test.ts, production.mjs, recovery.test.ts, release.mjs, tools.test.ts |
