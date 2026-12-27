# V3Labs

**[Live Demo](https://v3labs.netlify.app/)**

**Generate. Analyze. Learn.**

V3Labs is a browser-only synthetic medical report generator for medical laboratory students and educators. Create a fictional worksheet, change one measurement and see how the calculated results respond. Compare two saved cases, follow a simulated trend or prepare an exam with a separate answer key.

**Version 1.1.0 · local candidate** · [Phase 5 QA](docs/PHASE_5_QA.md) · [Release audit](docs/RELEASE_AUDIT.md) · [Scientific sources](docs/SCIENTIFIC_SOURCES.md) · [Learning guide](docs/LEARNING.md)

**SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY**

Invalid for clinical, diagnostic, employment, insurance, or other official purposes. Do not enter real patient information.

Independent clinical and educational review is pending. The tests check how the software implements the selected rules. They cannot establish medical validity.

## Screenshots

[Expanded CBC generator](docs/screenshots/phase5-generator.png) · [Laboratory Letterhead preview](docs/screenshots/phase5-letterhead.png)

![Educational letterhead and first CBC section](docs/screenshots/phase5-letterhead.png)

### Earlier workflow examples

![V3Labs homepage with an interactive fictional CBC and the educational notices](docs/screenshots/home.png)

| Edit and preview a report | Explore fictional cases in dark mode |
| --- | --- |
| [![Visual worksheet with a seeded CBC, locks and reference indicators](docs/screenshots/generator.png)](docs/screenshots/generator.png) | [![Case Studies with filters and bookmarks](docs/screenshots/cases.png)](docs/screenshots/cases.png) |

## Features

- **Generate** any of eight panels with 78 supported parameters in total. Enter fictional values, generate examples, lock measurements or replay a seed.
- **Analyze** differences between saved worksheets and inspect simulated trends. Each comparison identifies the selected profile, units and applicable limits.
- **Learn** with 17 cases, Mystery Reports, 87 quiz questions, 21 error exercises and 78 flashcards. Bookmarks and progress stay in the browser.
- **Teach** with seven printable layouts, a fullscreen preview and a separate Exam answer key.

## Architecture and tools

Vite builds static files from React 19 and strict TypeScript. React Router handles the 16 routes. Zustand manages local state and Zod checks stored data and teaching content. Tailwind CSS, local Inter, Lucide and Radix tabs support the interface.

The framework-independent engine in [src/core](src/core) validates inputs and produces the rows used in both the HTML preview and the PDF. Recharts loads with Trends. React PDF loads on the first export. [Architecture](docs/ARCHITECTURE.md) covers the data model, calculation order and browser storage.

## Run locally

Use Node.js 22.13+ on the 22.x line with npm. Development was checked with Node 22.24.0. In PowerShell, from the project directory, run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:5173/](http://localhost:5173/). If dependencies are already installed, just run `npm.cmd run dev`. The port is fixed so that browser storage stays on the same origin. Other shells can use `npm` in place of `npm.cmd`.

No environment variables, API keys, credentials or paid services are needed. The development server only serves the app. Report processing, storage, fonts and PDF creation are local to the browser.

## Choose a report

| Report | Parameters | Editable | Calculated results |
| --- | ---: | ---: | --- |
| [Complete Blood Count](docs/panels/CBC.md) | 23 | 14 | MCV, MCH, MCHC, ANC, ALC, AEC, AMC, ABC, PCT |
| [Liver Function Test](docs/panels/CHEMISTRY.md) | 12 | 8 | Indirect bilirubin, globulin, A/G and AST/ALT ratios |
| [Kidney Function Test](docs/panels/CHEMISTRY.md) | 8 | 6 | Blood urea and CKD-EPI 2021 creatinine eGFR |
| [Lipid Profile](docs/panels/LIPIDS.md) | 7 | 3 | Non-HDL, conditional LDL, TC/HDL and conditional LDL/HDL |
| [Thyroid Profile](docs/panels/CHEMISTRY.md) | 5 | 5 | — |
| [Blood Glucose](docs/panels/GLUCOSE.md) | 3 | 3 | — |
| [HbA1c](docs/panels/GLUCOSE.md) | 1 | 1 | — |
| [Urine Routine & Microscopy](docs/panels/URINE.md) | 19 | 19 | — |

The table describes the default profiles. Choose **Basic** in Reference profile to use the original field set of an expanded panel. Existing history and trend series retain their original profiles. Changing profiles creates a new sample. Unlock fields that are absent from the destination before switching.

In CBC with differential, enter five whole percentages totaling 100. A live total helps balance edits. The absolute counts use WBC and those shares. RDW-SD and P-LCR require their own values. Unrated means there is no selected comparator. Omitted means a calculation is unavailable.

## Try a worksheet

1. Search by report or parameter and filter by category on the homepage, Dashboard or in the generator. Choosing a report or changing the reference profile starts a new case.
2. Select **Random** or the guided option and press **Generate report**. Guided generation uses **Within range** for interval profiles, **Meet cutoffs** for fasting lipids and **Expected** for urine. Manual edits can move results outside those comparisons.
3. Enter fictional numbers in the displayed units or select a finding. Calculated rows have an asterisk and update automatically. Select a parameter in the preview for an explanation and source. Use **Reset** to restore the original generated or opened inputs.
4. Choose a layout using the seven thumbnails. Zoom or open the fullscreen preview for a closer view. Choose **Save report** to retain a local copy or **Export PDF** to download one. Export does not save to history.
5. Reopen a case from Report History. Saving edits to that case updates its existing entry. A fresh case gets a new synthetic identifier.

Unsaved drafts live in memory and are replaced when a case is opened, generated or the page reloads. Reports and preferences are stored unencrypted in localStorage for this site and browser profile. Existing Phase 1–4 records open directly on the same origin. Use **Settings → Clear local data** on shared computers. It does not erase downloaded PDFs. Private browsing, storage permissions and site-data deletion can affect retention.

## Advanced practice

- **Locks and seeds.** Enter a fictional seed or leave it blank for automatic generation. Lock individual inputs or use Lock all and Unlock all. Generate report keeps locked values and recalculates dependent rows. When every input is locked, unlock at least one before generating. Reset restores only unlocked values. If they conflict with a locked value, the editor keeps your draft and explains how to continue.
- **Replay.** Expand Seed used to see the version, mode and original locked inputs. Recreate those settings, choose Reuse seed, then generate. The same version, panel, profile, mode, locked input values and seed reproduce generated measurements. Later manual edits, the synthetic ID and time are separate. The current generator version is 5.0. The 3.0 records keep their original metadata and basic profiles. Different versions may give different values.
- **Undo and redo.** Use the toolbar, Ctrl/⌘ Z and Ctrl/⌘ Shift Z. Ctrl Y also redoes. The editor retains 50 changes including regeneration and reset. Opening a saved case, switching reports or reloading clears the edit stack. Saving and downloading are separate actions.
- **Layouts.** Classic and Modern retain their original styles. Minimal reduces borders. Visual adds position indicators and text flags. Learning includes explanations and source links. Exam leaves room for handwritten answers. Choose Show answers to view and export the separate answer key. Set as default applies the preferred layout to new reports. Saved reports retain their own layout.
- **Laboratory Letterhead.** Choose the seventh thumbnail for a grouped five-column worksheet with the V3Labs monogram, department, specimen, fictional case details and page numbers. Each A4 page includes the permanent educational markings.
- **[Report Comparison](https://v3labs.netlify.app/comparison).** Save two separate cases of the same panel. Pick A and B to see their profiles, values, statuses, absolute differences and signed percentage changes. Swap reports to change the baseline.
- **[Trend Simulator](https://v3labs.netlify.app/trends).** Choose a panel, numeric parameter and pattern, then generate 3–24 observations spaced 1–365 days apart. Select additional measurements or findings to inspect alongside the chosen pattern. Save a series to reopen it in this browser. The charts and underlying data describe a fictional exercise.

## Learn and review

| Page | How to use it |
| --- | --- |
| [Case Studies](https://v3labs.netlify.app/cases) | Search 17 fictional cases. Filter by category or level, bookmark cases and reveal the two explanations to complete each one. |
| [Mystery Reports](https://v3labs.netlify.app/mystery) | Pick a panel or a random challenge. Classify findings and check the explanations. Reuse the same choice, difficulty and seed to replay. |
| [Practice Mode](https://v3labs.netlify.app/practice) | Choose from 87 questions by panel, difficulty and length. Get immediate or end-of-quiz feedback, set an optional timer and retry missed items. |
| [Find the Error](https://v3labs.netlify.app/find-error) | Identify the parameter and error type on a marked teaching copy. The 21 exercises leave saved and generated reports untouched. |
| [Flashcards](https://v3labs.netlify.app/flashcards) | Review 78 parameter cards. Use the arrows and Space outside controls, shuffle, bookmark and rate recall to schedule a review. |
| [Learning Progress](https://v3labs.netlify.app/progress) | Inspect actual attempts, accuracy, missed questions, case and quiz completion, due cards and recent activity. |

**Reset learning progress** removes activity, bookmarks and card schedules while preserving reports, series and preferences. **Settings → Clear local data** clears both workspace and learning data. Unsubmitted quiz responses are temporary. See the [learning guide](docs/LEARNING.md) for scoring, storage, authoring and limitations. The [evidence notes](docs/panels/LEARNING.md) document the source checks. Independent clinical review is pending.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run format:check
npm.cmd test
npm.cmd audit
npm.cmd run build
npm.cmd run preview -- --strictPort
```

The bulk tests exercise 26,000 worksheets across both modes. The original CBC suite generates 10,000 and the registry suite generates 2,000 per panel, including CBC. For the release checks, keep the production preview running and use a second shell. Install a UTF-8 capable `pdftotext` on PATH for PDF text comparisons.

```powershell
npx.cmd playwright install chromium firefox webkit
$env:APP_URL='http://localhost:4173'
$env:CHECK_PDF='1'
npm.cmd run test:browser
npm.cmd run test:panels
npm.cmd run test:advanced
npm.cmd run test:learning
npm.cmd run test:preview
npm.cmd run test:accessibility
npm.cmd run test:release
```

To reuse an installed Chromium, set `CHROMIUM_PATH` to its executable path. The tests use isolated browser contexts and write evidence to the ignored `.qa/` folder. The accessibility suite checks the 16 routes at three widths in both themes. The release suite exercises critical workflows in all three browser engines.

The panel suite checks search, edits, history and all 56 panel and layout combinations. With `CHECK_PDF=1`, it compares rows, metadata and educational notices across 64 PDFs and 137 pages, including eight separate Exam answer keys. Advanced and learning suites cover editor, analysis and study workflows. The preview suite applies the configured content security policy locally, checks keyboard tabs, mobile export and recovery from an interrupted route download, and exercises all routes at eight widths from 320 to 1920 px.

## Static hosting

[`netlify.toml`](netlify.toml) selects Node 22, runs `npm run build` and serves `dist/` with SPA routing and response headers. No functions or paid services are required. [V3Labs v1.0.0](https://v3labs.netlify.app/) is live on Netlify. Pushes to the GitHub main branch trigger production builds.

The [sitemap](https://v3labs.netlify.app/sitemap.xml) lists the homepage, [Scientific Sources](https://v3labs.netlify.app/sources) and [About](https://v3labs.netlify.app/about). Each has a canonical URL and its own sharing title. Workspace and interactive learning views use `noindex,follow` and share the homepage URL. [robots.txt](https://v3labs.netlify.app/robots.txt) allows crawlers to read those directives. All routes use the same [social preview image](https://v3labs.netlify.app/v3labs-share.png).

Run `node tests/metadata.mjs --live` after deployment to check the public HTML, sitemap and robots file.

## Scope and limitations

- Each worksheet uses a named educational profile. The flags compare results with specific intervals, decision limits or expected findings. Some profiles combine sources. Independent clinical review is pending. Generation does not model disease, prevalence or physiological relationships between independent inputs.
- Expanded kidney reports estimate eGFR using the profile coefficient and a fixed fictional age of 40. Basic reports omit eGFR. The fasting lipid worksheet omits the LDL estimate and LDL/HDL ratio at triglycerides of 400 mg/dL or more. The three glucose rows represent different sample contexts. See the linked panel notes for population and method limits.
- The browser loads Recharts when Trends opens and the bundled React PDF code on first export. That chunk is large and Vite may warn about its size. Keep the server available while working. Offline support is planned.
- Local history is for single-user practice. Use one tab per report. If a newer version is detected, the editor keeps your draft and asks you to reopen the saved report. Concurrent writes have no transactional guarantee. There is no backup or synchronization service.

See the [product specification](docs/PRODUCT_SPEC.md), [roadmap](docs/ROADMAP.md), [earlier verification record](docs/PHASE_4_QA.md) and [contributor guidance](AGENTS.md).

## Credits and licensing

Created by [Vishal](https://x.com/thevishal365) with LLMs. The app footer displays the current copyright year.

No license has been selected for the V3Labs source. See [third-party notices](docs/THIRD_PARTY.md) for the software, icons and fonts distributed with the app.
