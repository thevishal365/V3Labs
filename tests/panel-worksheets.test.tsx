import { it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { panelIds, registry } from '../src/core/panels/registry'
import { newPanelReport, templates } from '../src/core/report'
import { Worksheet } from '../src/features/templates/Worksheet'
import { PdfWorksheet } from '../src/features/templates/PdfWorksheet'
import { worksheet, warning, invalid } from '../src/features/templates/content'

for (const panel of panelIds)
  for (const template of templates) {
    it(panel + ' ' + template + ' renders the right worksheet and page count', async () => {
      const report = newPanelReport(panel, undefined, 'within', template)
      const view = worksheet(report)
      const html = renderToStaticMarkup(<Worksheet report={report} />)
      const capacity = template === 'Learning' ? 3 : template === 'Exam' ? 5 : 10
      const count = Math.ceil(view.rows.length / capacity)
      expect(view.pages).toHaveLength(count)
      const lengths = view.pages.map((p) => p.length)
      expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(1)
      expect(html).toContain('paper ' + template.toLowerCase())
      if (template === 'Visual') expect(html).toContain('range-indicator')
      if (template === 'Learning') expect(html).toContain(view.rows[0].source.url)
      if (template === 'Exam') {
        expect(html).toContain('Your answer')
        expect(html).not.toContain('class="flag ')
        const key = renderToStaticMarkup(<Worksheet report={report} answers />)
        expect(key).toContain('Answer key')
        expect(key.split(warning)).toHaveLength(Math.ceil(view.rows.length / 3) + 1)
        const answerPdf = await renderToBuffer(<PdfWorksheet report={report} answers />)
        expect(answerPdf.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(
          Math.ceil(view.rows.length / 3),
        )
      }
      expect(html.split(warning).length - 1).toBe(count)
      expect(html.split(invalid).length - 1).toBe(count)
      expect(html).toContain(registry[panel].title.replace('&', '&amp;'))
      expect(html).toContain(view.profile)
      for (const r of view.rows) {
        expect(html).toContain(r.result)
        expect(html).toContain(r.range.replace('<', '&lt;').replace('>', '&gt;'))
        if (template !== 'Exam') expect(html).toContain(r.flag)
      }
      const buffer = await renderToBuffer(<PdfWorksheet report={report} />)
      expect(buffer.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(count)
    })
  }
