# V3Labs · 1.1.0 local candidate

Generate. Analyze. Learn.

V3Labs helps medical laboratory students and educators practice interpreting fictional reports and prepare classroom exercises. It runs in English as a static browser app with no accounts, patient fields, uploads, analytics, paid services or backend. All inputs must be fictional.

## Product identity

Use the blue-and-teal V3 monogram, adjacent bottom-aligned Labs wordmark and existing favicon. The browser title is **V3Labs - Synthetic Medical Report Generator**. The home footer shows the current year and V3Labs, followed by Created by [Vishal](https://x.com/thevishal365) with LLMs. The [release audit](RELEASE_AUDIT.md) records the local verification scope.

## Report catalog

| Category | Worksheet | Parameters | Scope |
| --- | --- | ---: | --- |
| Hematology | Complete Blood Count | 23 | Basic CBC plus a five-part differential, absolute counts, RDW-SD, PCT and P-LCR |
| Clinical biochemistry | Liver Function Test | 12 | Bilirubin fractions, enzymes including GGT, proteins, A/G and AST/ALT |
| Clinical biochemistry | Kidney Function Test | 8 | Creatinine, BUN, uric acid, blood urea, eGFR at fictional age 40, Na, K and Cl |
| Clinical biochemistry | Lipid Profile | 7 | Three fasting inputs, non-HDL, conditional LDL and two HDL ratios |
| Clinical biochemistry | Blood Glucose | 3 | Separate fasting, random and two-hour post-meal samples |
| Endocrinology | Thyroid Profile | 5 | TSH, free and total T4 and T3 |
| Endocrinology | HbA1c | 1 | Whole blood HbA1c as a percentage |
| Clinical pathology | Urine Routine & Microscopy | 19 | Physical observations, dipstick findings and microscopy including hyaline casts, crystals and yeast |

The eight current profiles or profile families cover 78 parameters. Keep the original profiles as Basic choices. Never add measurements to earlier reports or series. The [scientific source guide](SCIENTIFIC_SOURCES.md) lists the profiles, units, formulas, supported findings and limits for each worksheet. All comparisons are illustrative. Independent clinical and educational review is pending.

## User workflows and acceptance criteria

- The homepage retains a live CBC example. Search by report, parameter or abbreviation, or choose a category on the homepage, Dashboard or inside Report Generator. Selecting a report or profile starts a new synthetic case.
- The collapsible workspace includes Dashboard, Report Generator, Report Templates, Report History, Report Comparison, Trend Simulator, the six learning pages, Scientific Sources, Settings and About. Support light and dark themes, keyboard navigation, narrow screens and visible focus.
- Generate random exercises or require all applicable comparisons to pass. **Within range** checks inclusive intervals. **Meet cutoffs** checks the fasting lipid decision limits. **Expected** checks both numeric and descriptive urine findings.
- Edit numeric inputs in fixed units or choose findings from the listed options. Recalculate dependent rows and update flags immediately. Use text labels for flags. Qualitative findings use Expected or Different. Unavailable LDL and its dependent ratio display a dash and Omitted. Unrated identifies a result without an assigned comparison. Enforce an exact 100% differential. Keep RDW-SD and P-LCR independent.
- Select a result for its explanation and source. Reset restores the unlocked inputs of the generated or opened case. Invalid drafts show errors and block saving and export. The app makes no diagnosis.
- Save a valid worksheet to local history. Open, edit, update or delete it by synthetic ID. Keep Phase 1 CBC cases accessible and isolate unreadable records. Settings can clear this site's V3Labs data. Downloaded files remain on the device.
- Preview and export Classic, Modern, Minimal, Visual, Learning, Exam and Laboratory Letterhead using the same data and page boundaries. Repeat the profile, column labels, **SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY** and the full invalidity notice on every page. Letterhead adds a grouped five-column table, monogram, tagline, department, specimen, watermark and website folio. Use fictional identifiers only. Exclude official branding, signatures, seals, registration numbers and verification credentials.
- Keep calculations, history, fonts and PDF export local. Open educational links only on request. The app must remain compatible with static Netlify hosting at ₹0 operating cost. Version 1.0.0 is live at [v3labs.netlify.app](https://v3labs.netlify.app/). Only the homepage, Scientific Sources and About are intended for indexing.

## Advanced workflows

- Preserve locked inputs through regeneration and reset. Prevent edits until unlocked. Surface conflicting constraints without changing the case. Only independently entered values can be locked.
- Apply layout edits from Settings and Report Templates through the same undo history as the editor. A new edit after undo clears redo. A failed reset preserves the entire draft.
- Keep pending saves in memory during temporary storage failures. A detected newer saved version of an open report prevents a stale update. Keep the editable draft visible and direct the user to Report History.
- Generate automatic seeds locally or accept a user seed. Show the seed, generation context and version. Keep original generation locks separate from subsequent editor locks.
- Allow keyboard and toolbar undo and redo through 50 changes. Starting a different worksheet clears this history. Editing after undo discards the redo branch.
- Offer layout thumbnails, a persistent default, fullscreen preview, zoom, PDF progress, success and failure feedback. Learning pages include clickable references. Exam question sheets have printable answer lines and a separately accessible answer key.
- Comparison requires two saved reports. Show each selected profile and match results by panel, identity, type and unit. Handle zero baselines, unavailable results and changed descriptive findings explicitly.
- Trend Simulator accepts 3–24 samples with 1–365 days between them. Choose an ascending, descending, stable or fluctuating pattern for one numeric result and inspect other parameters from the same samples. Show comparisons, chart tooltips and values as text. Save, reopen or delete series locally.
- Exclude clinical claims from trend and difference labels. The only supported interpretation is comparison against the selected educational profile.

## Educational workflows

- Case Studies includes 17 sourced fictional scenarios across all eight panels. Support search, category and difficulty filters, bookmarks, related resources, learning objectives and two answer reveals per case.
- Mystery Reports accepts panel choice, difficulty and optional replay seed. Hide classifications until submission, then explain scores against the generated profile. Advanced also conceals comparison values.
- Practice Mode offers 87 questions across seven formats. Filter by difficulty and panel, select the number of questions and optionally set a timer. Provide learning and exam feedback, exact scoring, review and retry of missed questions.
- Find the Error uses 21 visibly altered teaching copies with a single deliberate discrepancy. Never save, export or reuse those changes in a normal worksheet.
- Flashcards provides 78 parameter cards with profile comparisons, sources, keyboard controls, shuffle, bookmarks and locally scheduled reviews.
- Learning Progress uses local attempts and review activity only. Include clear empty states and a separate confirmed reset for progress and bookmarks. Preserve reports, series and preferences.

See the [learning guide](LEARNING.md) for scoring, review limits and content authoring.

See [architecture](ARCHITECTURE.md), [verification instructions](../README.md#verification) and [roadmap](ROADMAP.md).
