# V3Labs project guidance

Work in this workspace. Read README.md and docs/PRODUCT_SPEC.md for the current product scope. The project began as an empty folder without Git metadata. Keep local work separate from publishing. Do not deploy or publish without explicit authorization.

## Non-negotiable product behavior

- Keep report processing in the browser. No analytics, third-party runtime assets, uploaded results, patient identity fields, external AI, accounts or API keys. Only user-initiated links may open educational sources.
- Every report and preview must visibly include **SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY** plus the full invalidity notice. Make both permanent. Keep fictional identifiers and educational branding. Never add signatures, credentials, seals or real institutional branding.
- Verify scientific changes against authoritative sources first. Update docs/SCIENTIFIC_SOURCES.md and the in-app reading list together. Label limitations and review status honestly. Defer unverified medical rules.

## Working conventions

- Preserve the finalized identity in docs/PRODUCT_SPEC.md. Keep the project focused on laboratory students and educators. Keep production URLs unset until the owner confirms the origin.
- Read docs/RELEASE_AUDIT.md for the 1.0.0 baseline. Run `npm.cmd run format:check` and use the release commands in README.md, including `test:accessibility` and `test:release` for release checks. Review docs/THIRD_PARTY.md after dependency changes.
- Keep changes to preferences independent of saved report and series edits. Test transient read failures, retries and storage events. Never persist fallback defaults over unreadable data.

- Use npm and the lockfile. Use `npm.cmd` on PowerShell. Never hand-edit built output or installed libraries.
- Keep `src/core` framework independent. Register panels in `src/core/panels/registry.ts`. Define each field's type, unit, precision, source and comparison in its profile. Document formulas and order calculated fields after their dependencies. Store only editable values.
- Separate inclusive intervals, decision limits, expected findings and simulation settings. Validate precision, denominators and formula applicability before producing rows. Keep the original CBC profile IDs and arithmetic compatible. Feed both renderers the same formatted rows and page boundaries.
- Use strict TypeScript, semantic HTML, local Inter, Lucide icons, existing color variables, responsive styles, visible focus and reduced-motion support. Check 320, 390, 768, 1024 and 1440 px.
- Preserve saved records or explicitly migrate the versioned local schema. Clear only V3Labs-owned keys. Avoid storing unvalidated drafts.
- Write failing behavioral tests before fixes. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the relevant browser checks described in README.md. Include `npm run test:panels` with `CHECK_PDF=1` for changes to reports. Run `npm run test:advanced` for editor and analysis changes. Inspect all six styles and separate exam keys. Verify markings and overflow on every page.
- Keep seed replay deterministic. Bump the generator version when sampling changes. Never silently replace locked inputs. Preserve unseeded cases, unknown history entries and saved series. Keep edit snapshots transient.
- Compare matching report fields and units only. Generate trends from complete validated observations. Keep variation patterns independent of clinical interpretation and keep chart code lazy-loaded.
- Keep educational content in `src/core/learning` and follow docs/LEARNING.md for new cases and items. Keep deliberate errors in the display layer. Grade only submitted work. Preserve the separate learning key and test that educational reset leaves workspace data intact. Run `npm.cmd run test:learning` for changes to study flows.
- Update docs when scope, reference data, workflows or storage change. Future items in docs/ROADMAP.md are plans only.
