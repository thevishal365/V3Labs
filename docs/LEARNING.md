# V3Labs learning system

The six learning pages share the existing eight panel definitions. They work in the browser without accounts, uploads or remote scoring. The examples, sample histories and teaching situations are fictional. A correct answer means agreement with the named teaching profile or the documented scientific concept. It does not demonstrate clinical competence.

## Content and evidence

There are 17 case studies, three for CBC and two per other panel. The 87 questions include 34 case questions. CBC has 12 questions, glucose and HbA1c have ten each and the other panels have 11 each. Each case pairs one engine-derived finding or calculation with one authored interpretation question. Further items per panel cover concepts, units, limitations and relationships. The bank supports single choice, multiple select, true or false, parameter identification, calculation, reference comparison and case questions. Calculations use selectable results in the displayed precision and units.

The [evidence notes](panels/LEARNING.md) link claims to primary laboratory handbooks, scientific publications and public health references. The [panel guide](SCIENTIFIC_SOURCES.md) lists profile applicability and arithmetic. The app includes the same reading lists and links in explanations. **Independent clinical and educational review is pending.** The case inputs meet the software checks. Neither the combinations of results nor the difficulty labels have been clinically or psychometrically validated. The exercises exclude diagnostic and treatment recommendations.

## Architecture

- `src/core/learning/model.ts` contains Zod schemas, difficulty levels, question formats, exact matching, scoring and sampling. This layer uses no React components.
- `studies.ts` holds the fictional scenarios and editable inputs. `items.ts` holds authored questions. `bank.ts` resolves source links, builds questions from `panelRows`, validates the combined bank and creates one flashcard per field from the first profile. Cards show the comparisons from the current profiles for that field.
- `challenges.ts` creates seeded mystery tasks. Its 21 error exercises change one displayed result, unit, status or reference on a fresh copy. The six categories include incorrect calculations, impossible percentages and missing information. The exercise stays outside the editor, report schema, history, trends and PDF renderers. Every teaching sheet carries the synthetic marking and invalidity notice. Each altered sheet has a further deliberate-error warning.
- `src/features/learning` renders the six routes. The browser loads these pages and content together on first use. Shared controls display worksheets, references, native answer controls, feedback and bookmark states. Neither the generator seed nor the current worksheet changes when opening a lesson.
- `src/stores/learning.ts` provides a validated Zustand store with a separate browser key. The existing workspace store handles the all-data reset.

## How scoring works

1. **Case Studies** records the first reveal of each explanation. Reviewing both completes the case. Hiding a solution again preserves progress. Reveals and bookmarks do not affect accuracy. The same questions in Practice Mode require explicit responses.
2. **Mystery Reports** uses the panel choice, including Random panel, difficulty, seed and generator version. The generator chooses a profile and computes real worksheet comparisons. Beginner asks about one row. Intermediate asks about up to three. Advanced asks about all rows and hides the references until submission. On a one-row panel the first two levels have the same length. Each submitted row counts once. Try again repeats the same worksheet. Exact replay across versions of the generator or content is not guaranteed.
3. **Practice Mode** samples matching questions without replacement. One point requires exactly the correct set, regardless of order. There is no partial credit. Learning mode records each checked question immediately. Exam mode allows revisiting answered items and records only at submission. An optional 1–120 minute timer runs across the whole quiz. Expiry grades the current selections. Unanswered items receive zero on the final score and remain available for retry. They do not enter attempted-question or accuracy totals. Finishing or timing out counts as a completed quiz. Retry incorrect starts a new session with missed and unanswered questions. Leaving a session drops unsubmitted answers.
4. **Find the Error** scores one attempt for the combination of parameter and error type. Both must match. The profile aid shows reference values, formulas and units. Feedback explains the correct entry. The shuffled set repeats after the last exercise.
5. **Flashcards** starts with 78 new cards due immediately. Space flips outside interactive controls. Arrow keys move between cards outside select menus. Rating the back records a review. Again schedules 10 minutes and resets the step. Good advances one step and Easy two through 1, 3, 7, 14 and 30 days, capped at 30 days. The schedule uses elapsed time on the device. These intervals are product choices. They are not a validated learning model.
6. **Learning Progress** aggregates submitted quiz, mystery and error answers. Accuracy is rounded correct answers divided by attempted questions, with a dash when no one has answered. The dashboard shows totals by panel and up to five questions with the most cumulative misses. Repeated mystery findings are grouped by panel and field. Flashcard self-ratings and case reveals appear separately from scored work.

## Local data and compatibility

The key `v3labs.learning.v1` contains the following versioned fields.

| Field | Stored value |
| --- | --- |
| version | 1 |
| quizzes | Completed quiz count |
| stats | Stable question or challenge identifier, panel, attempts and misses |
| recent | Up to 25 activity descriptions with device timestamps, newest first |
| bookmarks | Case and card identifiers |
| revealed | Reviewed case question identifiers |
| cards | Card identifier mapped to step, due timestamp and review count |

The original `v3labs.v1` records need no conversion. Existing question, case, card and exercise IDs remain stable. The new CBC-03 case, six authored items, its generated finding, ANC error and 27 additional cards begin without fabricated progress. Mysteries use the expanded profiles under generator 5.0. The [Phase 5 teaching checks](panels/LEARNING.md#phase-5-teaching-checks--27-december-2026) show the new worked example. A missing learning key starts empty. Invalid or future learning records stay protected against ordinary writes. A warning indicates when progress may last only in the current tab. **Reset learning progress** removes just the learning key after confirmation. **Settings → Clear local data** resets both keys. Browser storage events update open tabs, but simultaneous writes are not transactional. There is no cross-device synchronization, session recovery, encryption or backup service. Clearing site data removes local progress. Use only fictional information and seeds.

When a storage read or write fails, the active tab keeps pending learning actions in memory. A later action retries them against the latest readable state. Ordinary storage events retain pending activity. An explicit reset clears it. Refreshing or closing the tab loses unpersisted actions. Avoid using several tabs for simultaneous study sessions. The [release checks](RELEASE_AUDIT.md) include failed reads, recovery and the separate reset.

## Adding a case or question

1. Check the exact claim, population, measurement unit and method in an authoritative source. Update the panel reading list in `src/core/panels` and the evidence notes. Keep existing source order stable because authored items use zero-based indices. Review the affected questions if changing any list.
2. In `studies.ts`, call `study` with a unique stable ID, panel and profile IDs, level, title, fictional background, objectives, focus field and complete editable values. Use the field's native units. Omit calculated fields. Select a focus with a comparison or a supported calculation. For calculation choices, ensure the rounded distractors are distinct. Check the answer independently.
3. Add an entry to the matching panel in `items.ts`. Supply a stable key, kind, level, reading-list indices, prompt, options joined by `|`, rationale and optional case ID. Prefix each correct option with `+`. The compiler removes these markers and gives options a stable order for that ID. Boolean options must be True then False. Multiple select needs at least two correct answers and a distractor. Other formats require one answer.
4. For a new case, include one linked item of kind `case`. The engine supplies its companion question automatically. Maintain stable IDs for existing topics. A change that alters what an ID measures needs a new identifier or an explicit data migration.
5. Run `npm.cmd test -- tests/learning.test.ts`. Add independent worked answers, adjust inventory assertions and verify sources, boundaries, scoring and display. The validator rejects unknown profiles, missing or mismatched references, invalid worksheets, duplicate identifiers, unsupported answer sets and missing explanations. It cannot determine scientific truth or confirm that external pages remain online. Follow the [verification checklist](../README.md#verification) and inspect feedback in both themes.
