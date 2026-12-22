# Phase 3 verification

21 December 2026 · V3Labs · Windows · local Chromium

The Phase 2 baseline passed 75 tests before implementation. The final production build passed lint, strict TypeScript and all 133 tests across seven files. The original bulk checks still exercise 26,000 fictional worksheets. Recharts loads on the Trend Simulator route. Vite reports the existing PDF chunk size warning on the optional export path.

## Browser and design review

All four Playwright suites passed on the production preview with isolated browser storage. The responsive route check covered widths of 320, 390, 768, 960, 1024, 1280 and 1440 pixels. These checks exercise the local SPA with the Netlify content security policy applied to document responses. They do not verify a deployed site.

- Reviewed the desktop editor with locks and range tracks, the comparison columns, the trend form and chart, Learning pages, and compact dark-mode previews.
- Checked report navigation, form validation, automatic and specified seeds, lock conflicts, keyboard undo and redo, answer-key visibility, fullscreen zoom, focus return, template defaults, local history and save failures.
- Tested saved series after reload, keyboard chart tooltips and a second descriptive finding alongside the numeric chart. In a separate touch-enabled 320 px session, tested the six layouts and answer key using locked urine protein, then switched reports and verified the undo stack reset.
- Automated accessibility checks covered selected routes and states. No violations were reported for the tested rules. Visual checks used simulated viewport sizes. Other browsers, physical devices and manual screen-reader testing remain unverified.

## Review findings

| Finding | Resolution and verification |
| --- | --- |
| Learning pages could leave a single result at the end of CBC, liver or urine worksheets. | Balanced page sizes with a maximum difference of one row. Rechecked all HTML and PDF page counts. |
| A malformed series list could hide valid report history. | Read history separately and refuse writes over the unknown collection. Added a regression test with a legacy envelope. |
| The full six-layout gallery required long scrolling on phones. | Added a selected-layout view with thumbnails and an explicit option to show all. Rechecked both views. |
| A layout-aware text extractor grouped some Exam reference cells out of row order. | Checked the rendered layout and compared the new styles using content-stream order, including line-wrapped words. Kept the original extraction mode for Classic and Modern. |

## Download matrix

| Layout | Files | Pages |
| --- | ---: | ---: |
| Classic | 8 | 9 |
| Modern | 8 | 9 |
| Minimal | 8 | 9 |
| Visual | 8 | 9 |
| Learning | 8 | 20 |
| Exam questions | 8 | 13 |
| Separate answer keys | 8 | 20 |
| **Total** | **56** | **89** |

The browser suite checked every panel and layout, comparing titles, profile metadata, result rows, educational text and notices against extracted PDF text. A separate temporary PDFium check rendered every page, confirmed the notices and checked glyph bounds. Representative rendered pages were inspected visually. The temporary renderer was removed. The ignored `.qa/` folder retains local evidence.

See the [verification commands](../README.md#verification). These checks verify software behavior and layout. They cannot establish clinical validity or physiological plausibility.
