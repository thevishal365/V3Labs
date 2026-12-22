# Third-party software in V3Labs 1.0.0

No license has been chosen for V3Labs itself. Third-party license terms apply to their respective components.

## Distribution checklist

- Ship the complete static build. [Vite's license output](https://vite.dev/config/build-options.html#build-license) generates `third-party-licenses.txt` with 88 bundled dependency entries. The About page links to that file and [additional notices](../public/notices.txt). The latter covers the font and dependencies whose published packages omitted standalone license files.
- Preserve copyright, permission and disclaimer text for MIT and ISC software, including React, React Router, Recharts, Radix, Zustand, Zod and React PDF. Retain all applicable notices and the non-endorsement clause for BSD components. Keep Lucide's complete license file, including notices for derived icons.
- Include the [Inter font license](https://openfontlicense.org/open-font-license-official-text/) with the local variable font. Preserve the OFL terms and check reserved names before modifying or renaming fonts.
- Keep the upstream [React PDF](https://github.com/diegomura/react-pdf/blob/master/LICENSE) and [Yoga](https://github.com/facebook/yoga/blob/main/LICENSE) notices. The Brotli decoder contains Google copyright and Apache 2.0 headers even though the npm wrapper declares MIT. The supplemental file includes the Apache license. The hsl-to-hex package declares MIT in its manifest and ISC in its README. Both notices are included.
- On upgrades, compare the lockfile, emitted inventory, missing license bodies, upstream notices and any embedded assets. Retain both distribution files when copying or repackaging the build.

The lockfile lists 122 production package entries including nested dependencies. The declared licenses comprise 103 MIT, 16 ISC, one BSD-3-Clause, one OFL-1.1 and one combined entry. The bundled inventory is smaller because installed packages and bundled modules differ. Local test tools, Playwright browsers and the temporary PDF renderer are excluded from distribution. This inventory does not establish legal clearance.
