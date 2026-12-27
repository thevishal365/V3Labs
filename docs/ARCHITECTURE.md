# Architecture

## Browser application

Vite builds a static React application with strict TypeScript. React Router renders the landing page and fifteen workspace routes. The Netlify rewrite supports direct links. Tailwind utilities complement CSS tokens, local Inter, Lucide and Radix tabs. A native modal dialog handles focus and Escape. Below 960 px the generator uses Configure and Preview tabs in place of the split view.

The homepage, Dashboard and generator share `PanelDirectory` for category filtering and parameter search. Scientific Sources, Trend Simulator and Report Templates use `PanelSelect` to change the example without replacing the editor draft. The app makes no runtime requests for clinical data. Reading links open on user action.

The generator, comparison, trends and lessons load on demand. The PDF renderer is a separate export-time import. A page error boundary keeps navigation available if a workspace module fails to load. Reloading discards transient work. App, navigation and theme controls subscribe only to the store values they display.

## Panel definitions and calculation

1. `src/core/panels/model.ts` defines the panel, profile, field, comparison, source and calculation types. The registry in `registry.ts` maps stable panel IDs to categories, profile lists, scientific notes, review status and optional validation. Each profile holds an ordered list of fields.
2. `chemistry.ts`, `glucose.ts`, `lipid.ts` and `urine.ts` supply the original non-CBC definitions. The CBC adapter reuses `parameters.ts`, `profiles.ts`, the integer-ratio arithmetic in `calculations.ts` and the existing generation and validation modules.
3. `panels/engine.ts` selects numeric inputs or predefined choices. The field kind distinguishes numeric, categorical, qualitative, semi-quantitative and microscopy data. Microscopy accepts either whole counts or named findings as specified by its field. The comparison type independently identifies intervals, limits, expected findings or no comparison.
4. `parseDraft` converts editor strings in catalog units. `checkValues` rejects mismatched fields, unsupported findings, non-finite numbers, incorrect precision and violations of panel rules. Numeric inputs default to one positive display step through 9999, with explicit overrides such as zero for cell counts and a maximum of 100 for HbA1c. These are input safeguards. `report.ts` also validates the complete record with a strict Zod schema.
5. `panelRows` validates inputs, resolves calculation dependencies in profile order, rounds for display and applies the comparison. An inapplicable formula returns null, displayed as a dash with an Omitted status. The results include units, explanation text, source links and formulas. Components do not compute laboratory results.

## Generation

`core/seed.ts` initializes Mulberry32 using FNV-1a over the seed's UTF-16 code units. This deterministic sampling stream is only for practice data. Automatic seeds use a fragment of a locally generated UUID. Case IDs and dates are generated separately. The `5.0` version, seed, mode and original fixed inputs travel with the report. Exact replay requires the same definitions, version, panel, profile, mode, seed and fixed inputs.

`generatePanel` accepts a random number source and an optional map of locked values. Unlocked Basic CBC generation retains the original sampler. With locks, the common sampler draws only free fields and applies the same validators and calculations as manual entry. It checks every comparison in guided mode. The sampler tries up to 128 draws normally or 1,024 with locks, then a midpoint example. Failure returns an actionable error without replacing the draft. This bounded search does not prove that a solution is impossible. See the [scientific guide](SCIENTIFIC_SOURCES.md) for the simulation assumptions.

The default expanded CBC draws the seven original editable values and independent RDW-SD and P-LCR. The allocator in `panels/differential.ts` restricts the possible next whole percentage using the sum still available, future shares, locks and, in guided mode, rounded absolute-count comparisons. The last share consumes the remainder. Check the percentage total and physical percentage ceilings before rendering. Guided mode allows Unrated values and checks all applicable comparisons. The [CBC notes](panels/CBC.md) document the arithmetic.

## Rendering

`src/features/templates/content.ts` formats one worksheet and splits it into balanced groups of at most ten rows for Classic, Modern, Minimal and Visual, five rows for Exam questions or three rows for Learning and Exam answers. Letterhead also allows up to ten rows, preferring section boundaries within that budget. Long groups repeat their headings on continuation pages. React PDF pagination stays enabled so the final MediaBox uses A4 height even on short worksheets. Tests assert exact page counts and dimensions. Both HTML and React PDF renderers consume the same page groups, metadata and notices. For example, Visual urinalysis uses two pages of ten and nine rows on the expanded profile. Classic uses a serif title and monochrome table. Modern adds blue headings, striped rows and color-coded text. Every page repeats the educational warning and invalidity notice. Status labels remain readable without color. PDF export loads the renderer on demand, creates A4 pages locally and revokes the download URL.

Visual uses `core/indicator.ts` for screen and print positions. The HTML view adds a focusable label and tooltip. Exam questions omit status cells and answer explanations. A separate view and download show the answer key and source links. The preview supports 75–175% zoom and a fullscreen dialog. Zoom, fullscreen and answer visibility stay out of saved data.

## Comparison and simulation

`core/comparison.ts` pairs matching rows by panel and field ID. It verifies kinds and units and computes the difference from displayed values. Each profile is classified separately. Qualitative changes use string equality. An unavailable estimate yields no difference.

`core/trends.ts` creates a pool of complete, validated samples. It orders distinct numeric target results and selects ranks to produce ascending, descending, stable or alternating low and high observations. Stable repeats the same sample. Discrete targets may repeat a rank. Missing estimates are excluded for the target, and other results stay attached to their original inputs. The simulator cannot model time-dependent processes. Days are the index times the spacing.

The lazy Trend Simulator route loads Recharts with its React peer dependency. Selected measurements have individual axes, shaded intervals or single-sided cutoff lines and text equivalents. Categorical findings use a sequence of labels. Charts are derived from the saved inputs and panel definitions. Additional chart selections are transient.

## Education

The six learning routes share a lazy React module, separate from the PDF templates called Learning and Exam. The framework-independent registry in `src/core/learning` validates authored cases and questions with Zod, resolves links to panel sources and derives answer keys from validated worksheet rows. Mysteries share the seeded sampler. Error exercises alter only a fresh display copy. The learning UI cannot send a challenge into the generator or export it as a report.

The separate `v3labs.learning.v1` key stores validated counters, recent events, case reveals, bookmarks and card review schedules. The app starts with no learning activity when upgrading from an older workspace. Quiz selections and timer state are transient. The [learning guide](LEARNING.md) documents exact grading, schema fields and extension rules. Learning Progress can reset this key independently.

## State and compatibility

Zustand holds a baseline report and a transient string draft. A bounded undo and redo stack contains the baseline, string draft, mode, locks and typed seed for up to 50 changes. Reset restores unlocked baseline values. Regeneration and profile changes are undoable. Starting another worksheet or reopening a saved report clears both stacks. Undo does not reverse storage actions or downloads. Saving validates a snapshot and moves it to the front of history, replacing an existing entry with the same synthetic ID. The generator changes the layout of the active case. Settings and Report Templates also set the default for new cases. Reopening a case restores its saved layout without changing that default.

The localStorage key remains `v3labs.v1`. It contains history, theme, sidebar state, preferred template and an optional series array. Each series stores a synthetic ID, creation time, panel, profile, parameter, pattern, count, spacing and all editable sample values. Records carry `id`, `created`, `panel`, `profile`, `template` and editable `values`. Optional `locks`, `seed`, `generatorVersion`, `mode` and `generatedWith` fields extend this shape. Locks describe current editor state. The generatedWith snapshot describes the inputs held fixed when the seed ran. Older cases keep their stored values without an invented seed. The Phase 1 panel discriminator and CBC field IDs already fit this format, so no destructive migration is needed. Calculated rows are recomputed. Future changes to units, profile meaning or formulas require a versioned profile or an explicit migration.

`src/stores/storage.ts` parses each record independently, defaults invalid preferences and preserves unreadable entries on ordinary writes. A malformed series collection leaves history accessible and blocks writes. An unreadable envelope loads defaults and blocks overwriting the stored value. A failed save stays in memory with a warning and a retry option. Clear local data removes both V3Labs keys and resets the current tab even if removal fails. Other tabs listen for storage events. Simultaneous writes are not transactional. There is no remote backup.

### Write failures and concurrent tabs

Preference-only updates parse the stored envelope, validate the preference patch and carry forward the report and series collections. They skip per-record calculation checks on this path. Stored records still pass individual validation before use. A failed read cannot authorize a write from empty defaults.

Report and series changes run against freshly read collections. Pending operations live in memory and replay over the next readable snapshot. A storage event for an explicit clear also resets pending operations. An open report retains its last known saved version in the transient editor history. A conflicting newer version prevents replacement. A successful save updates the tracked version across undo snapshots for that report. This is an optimistic check. localStorage provides no transaction around a read followed by a write. Avoid editing the same report in multiple tabs.

### Phase 5 compatibility

The registry applies `expanded.ts` to six panels. Their original profile IDs still accept exactly the original inputs and remain selectable as Basic. The new default profiles append `-v2` to the corresponding ID. The kidney profile fixes fictional age at 40 and selects the equation coefficients by profile. Glucose and HbA1c keep their original IDs and numeric comparisons. No write-time migration or new keys are necessary. Old 3.0 records keep their original seed, mode, fixed inputs and profile. New records use generator 5.0. Basic generation retains the old sampling order. Never infer a missing historical measurement.

Runtime dependencies pass unrounded operands and propagate null to dependent calculations. This matters for LDL/HDL. Rounding and classification happen at display precision. Existing A/G arithmetic still uses an exact scaled difference. Reports and trends persist editable values only. Comparison joins matching identities, kinds and units. When a trend changes profile, a missing target is replaced with the first available numeric choice in the new form. This cannot edit a saved series.

The persisted template enum now accepts Laboratory Letterhead. Read fallbacks for unknown preferences stay in memory. Preference writes carry the unmodified envelope forward and report or series saves preserve unknown preference values unless explicitly edited, including through retry. Learning identifiers and the separate progress key are unchanged.

## Static delivery

Netlify serves the built files at the origin root. Only hashed files under `/assets/` receive the year-long immutable cache directive. HTML and the stable icon, social card and notice paths retain the host defaults. The preview tests inject the configured CSP on document responses. They do not exercise a live CDN. See [release evidence](RELEASE_AUDIT.md).

## Extending the catalog

Add a stable registry entry and document its profile and sources. Keep shared field IDs, units and order consistent and version additions. Place calculated rows after their dependencies. Provide explicit simulation windows for one-sided limits. Cover boundary values, missing inputs, generated examples, old records, all seven layouts and per-page warnings. The [verification instructions](../README.md#verification) include browser checks and downloaded PDF comparisons.
