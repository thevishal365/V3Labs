# Phase 4 verification

This historical record predates the [1.0.0 release audit](RELEASE_AUDIT.md), which adds storage recovery tests, broader accessibility checks and Firefox and WebKit smoke tests.

22 December 2026 · V3Labs · Windows · Node 22.24.0 · local Chromium

## Checks

The Phase 3 baseline passed 133 tests. After Phase 4, ESLint and strict TypeScript passed, and Vitest passed 155 tests across eight files. The 22 new tests cover content validation, answers, actual attempts, exact multiple select grading, sampling, all sixteen worked findings, mystery replay, all twenty error exercises, flashcard scheduling, version handling and preserving an older unseeded CBC workspace.

The Vite production build passed. Learning code is a separate lazy chunk. Vite continues to warn about the existing React PDF chunk of approximately 1.27 MB before compression. It loads on export. No site was published.

## Browser and design review

All five Playwright suites ran against the local production preview with fresh, isolated storage.

| Suite | Evidence |
| --- | --- |
| `test:learning` | Checked all six routes, search and filters, bookmarks, answer reveals, feedback timing, exam navigation, expiry, incorrect-only review, retry, seeded replay, error exercises, card ratings, due lists, keyboard shortcuts, progress, reset across tabs and report preservation. A full 80-item exam at 320 px checked review and all four calculation masks. |
| `test:browser` | Checked existing report flows, layout, browser-only requests, storage failure, navigation and accessibility. |
| `test:advanced` | Verified locks, seeds, undo, fullscreen, answer keys, comparison, trends and saved preferences. |
| `test:panels` | Checked the eight panels and six report layouts. With `CHECK_PDF=1`, compared 56 downloaded PDFs across 89 pages to live results, metadata and the two educational notices. This includes all eight Exam answer keys. |
| `test:preview` | Applied the Netlify content security policy to local document responses. Checked all sixteen routes at 320, 390, 768, 960, 1024, 1280 and 1440 px, plus mobile PDF download and keyboard navigation. |

The learning suite captured 37 screens across desktop, tablet and phone widths in both themes. The tested axe rules for WCAG 2 A, AA and 2.1 AA reported no violations on these screens. Additional browser checks exercised a protected future storage version and blocked localStorage. Visual review covered the case library, detailed worksheets, answer controls, progress summaries, phone flashcards, the six report layouts and a separate answer key.

## Findings resolved

- Choosing Exam submitted the configuration form. Feedback selectors now use non-submit buttons.
- Changing a question could restart the countdown. A timed retry now checks that elapsed time carries over, including a partially answered quiz.
- Rendering a calculation could read the mode before initialization. The complete exam test now exercises every item, including case pairs whose worksheet could otherwise disclose an answer.
- Long source lists pushed card controls down the phone screen. Expandable references keep them reachable. Space on the disclosure now uses its native behavior.
- A reset in a second tab could leave an explanation open after the counter cleared. Case answers now follow the stored reveals. Unreadable timestamps cannot reach the activity renderer.
- Advanced mysteries bring the score into view on submission. Their hidden references reappear alongside the graded results.

## Limits

Browser tests emulate screen sizes and touch in Chromium. Physical devices, other browser engines, manual screen-reader testing and live hosting have not been verified. Local browser storage provides no remote backup. The [source checks](panels/LEARNING.md) and automated answer checks do not replace independent clinical or educational review.
