import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { newReport } from '../src/core/report'
import { Worksheet } from '../src/features/templates/Worksheet'
import { renderToBuffer } from '@react-pdf/renderer'
import { PdfWorksheet } from '../src/features/templates/PdfWorksheet'

for (const template of ['Classic', 'Modern'] as const) {
  it(template + ' worksheet includes both notices, fixed precision and results', async () => {
    const report = newReport('male', 'within', template)
    report.values.hgb = 12
    const markup = renderToStaticMarkup(<Worksheet report={report} />)
    for (const content of [
      'SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY',
      'Invalid for clinical, diagnostic, employment, insurance',
      '12.0',
      '13.2–17.7',
      'Low',
      'g/dL',
      report.id,
    ])
      expect(markup).toContain(content)
    const buffer = await renderToBuffer(<PdfWorksheet report={report} />)
    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-')
    expect(buffer.toString('latin1').match(/\/Type \/Page\b/g)).toHaveLength(1)
  })
}
