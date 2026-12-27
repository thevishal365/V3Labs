# Roadmap

## Implemented

- **Phase 1** introduced the adult CBC, Classic and Modern templates, live editing, explanations, local history and browser PDF export.
- **Phase 2** added liver, kidney, lipid, thyroid, glucose, HbA1c and urine worksheets. All eight share a searchable catalog, a registry of profiles, type-specific validation and paginated templates. Existing CBC records remain readable. Independent clinical review is pending.
- **Phase 3** added locking, versioned seeded generation, undo and redo, fullscreen preview, zoom and four additional templates. The workspace now compares saved worksheets and simulates local trends. Exam answer keys export separately.
- **Phase 4** added [Case Studies, Mystery Reports, Practice Mode, Find the Error, Flashcards and Learning Progress](LEARNING.md). The initial content includes 16 cases, 80 questions, 20 deliberate-error exercises and 51 parameter cards. Learning activity is local and can be cleared separately.
- **Phase 5** prepares 1.1.0 locally. Eight panels now cover 78 parameters with versioned profiles, a five-part differential, additional chemistry and microscopy, and seven layouts including Laboratory Letterhead. Learning now includes 17 cases, 87 questions, 21 error exercises and 78 cards. See [Phase 5 QA](PHASE_5_QA.md).

## Proposed work

The [1.0.0 audit](RELEASE_AUDIT.md) records the verified local build. Before claiming wider accessibility or device support, complete hands-on screen-reader, physical phone and tablet checks. Recheck live headers and redirects only after an authorized release.

- **Scientific review.** Have qualified reviewers assess each profile, formula, population, method and comparison. Version reference changes and test old records before introducing new populations, units or panels.
- **Teaching tools.** Seek independent review of cases and distractors. Assess clarity, difficulty and physiological plausibility with educators. Add new examples only with traceable evidence and worked answers.
- **Offline use.** Explore opt-in caching, including safe updates to source tables and a way to remove cached data.

These proposals have no release date. GitHub publication and Netlify deployment require separate authorization.
