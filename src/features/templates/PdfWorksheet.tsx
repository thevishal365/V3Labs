import { indicator } from '../../core/indicator'
import { explainResult, type PanelRow } from '../../core/panels/engine'
import { Document, Page, Link, View, Text, StyleSheet, pdf } from '@react-pdf/renderer'
import type { Report } from '../../core/report'
import { invalid, warning, qualification, question, worksheet } from './content'

const css = StyleSheet.create({
  page: { paddingHorizontal: 40, paddingVertical: 42, color: '#162942', fontSize: 11 },
  mark: { fontFamily: 'Helvetica-Bold', fontSize: 12, textAlign: 'center', padding: 12 },
  head: { paddingVertical: 17 },
  label: { fontFamily: 'Helvetica-Bold', fontSize: 11, marginBottom: 12 },
  title: { fontSize: 26, marginBottom: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
    paddingHorizontal: 12,
    borderBottomWidth: 0.6,
    borderBottomColor: '#cfdae5',
  },
  footer: {
    marginTop: 16,
    borderTopWidth: 1,
    borderColor: '#94a3b8',
    paddingTop: 13,
    lineHeight: 1.55,
    fontSize: 10,
  },
})
function PdfScale({ row }: { row: PanelRow }) {
  const { track } = indicator(row)
  if (!track)
    return (
      <Text style={{ fontSize: 8, color: '#465870' }}>
        {row.flag === 'Omitted'
          ? 'No estimate'
          : row.ref.kind === 'expected'
            ? 'Finding'
            : 'No interval'}
      </Text>
    )
  return (
    <View
      style={{
        position: 'relative',
        height: 5,
        marginTop: 5,
        backgroundColor: '#d9e0eb',
        width: '80%',
      }}
    >
      <View
        style={{
          position: 'absolute',
          height: 5,
          backgroundColor: '#56c3ac',
          left: track.start + '%',
          width: track.width + '%',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: -2,
          left: track.position + '%',
          height: 9,
          width: 3,
          backgroundColor: '#142948',
        }}
      />
    </View>
  )
}
export function PdfWorksheet({ report, answers = false }: { report: Report; answers?: boolean }) {
  const classic = report.template === 'Classic'
  const minimal = report.template === 'Minimal'
  const visual = report.template === 'Visual'
  const {
    pages,
    title,
    heading,
    profile,
    date,
    modern,
    note,
    calculationNote,
    section,
    study,
    questions,
  } = worksheet(report, answers)
  const accent = modern ? '#1d4ed8' : visual || study ? '#096759' : '#1e293b'
  const bold = !classic ? 'Helvetica-Bold' : 'Times-Bold'
  const widths = questions ? ['34%', '33%', '33%'] : ['27%', '27%', '27%', '19%']
  return (
    <Document title={'V3Labs ' + report.id} author="V3Labs">
      {pages.map((rows, page) => (
        <Page
          key={page}
          size="A4"
          style={{ ...css.page, fontFamily: !classic ? 'Helvetica' : 'Times-Roman' }}
          wrap={false}
        >
          <Text
            fixed
            style={{ ...css.mark, backgroundColor: modern ? '#e6f0ff' : '#edf1f4', color: accent }}
          >
            {warning}
          </Text>
          <View style={css.head}>
            <Text style={{ ...css.label, color: accent }}>
              V3Labs / {section} {page + 1} / {pages.length}
            </Text>
            <Text style={{ ...css.title, fontFamily: bold }}>{title}</Text>
            <Text>
              {report.id} | {profile} | {date}
            </Text>
          </View>
          <View
            style={{
              ...css.row,
              backgroundColor: minimal ? '#ffffff' : accent,
              color: minimal ? accent : '#ffffff',
              fontFamily: bold,
            }}
          >
            {['Parameter', 'Result', heading, ...(questions ? [] : ['Status'])].map((label, i) => (
              <Text key={label} style={{ width: widths[i] }}>
                {label}
              </Text>
            ))}
          </View>
          {rows.map((r, index) => (
            <View key={r.id}>
              <View
                style={{
                  ...css.row,
                  minHeight: minimal ? 39 : study || questions ? 27 : visual ? 38 : 34,
                  borderBottomWidth: minimal || study || questions ? 0 : 0.6,
                  backgroundColor: modern && index % 2 === 1 ? '#f4f8fd' : '#ffffff',
                }}
              >
                <Text style={{ width: widths[0], fontFamily: bold }}>
                  {r.abbr}
                  {r.calc ? '*' : ''}
                </Text>
                <Text style={{ width: widths[1] }}>
                  {r.result} {r.result === '—' ? '' : r.unit}
                </Text>
                <View style={{ width: widths[2] }}>
                  <Text>{r.range}</Text>
                  {visual && <PdfScale row={r} />}
                </View>
                {!questions && (
                  <Text
                    style={{
                      width: widths[3],
                      fontFamily: bold,
                      color:
                        modern || visual || study
                          ? {
                              High: '#b42335',
                              Low: '#934500',
                              'In range': '#087765',
                              Expected: '#087765',
                              Meets: '#087765',
                              Outside: '#934500',
                              Different: '#934500',
                              Omitted: '#475569',
                              Unrated: '#475569',
                            }[r.flag]
                          : accent,
                    }}
                  >
                    {r.flag}
                  </Text>
                )}
              </View>
              {study && (
                <View
                  style={{
                    fontSize: 10,
                    lineHeight: 1.3,
                    paddingHorizontal: 12,
                    paddingBottom: 8,
                    borderBottomWidth: 0.6,
                    borderBottomColor: '#cfdae5',
                  }}
                >
                  <Text style={{ fontFamily: bold }}>{r.name}</Text>
                  <Text>{explainResult(r)}</Text>
                  {r.formula && (
                    <Text>
                      {r.abbr} = {r.formula}
                    </Text>
                  )}
                  <Link src={r.source.url} style={{ color: '#194997' }}>
                    {r.source.title}
                  </Link>
                </View>
              )}
              {questions && (
                <View style={{ paddingHorizontal: 12, fontSize: 10, marginBottom: 8 }}>
                  <Text>{question(r)}</Text>
                  <Text
                    style={{
                      color: '#475569',
                      marginTop: 10,
                      paddingBottom: 6,
                      borderBottomWidth: 0.7,
                      borderBottomColor: '#8795a9',
                    }}
                  >
                    Your answer
                  </Text>
                </View>
              )}
            </View>
          ))}
          <View style={{ paddingTop: 16, lineHeight: 1.35, fontSize: 10 }}>
            {calculationNote && <Text>{calculationNote}</Text>}
            <Text>{note}</Text>
            <Text>{qualification}</Text>
          </View>
          <View fixed style={css.footer}>
            <Text style={{ fontFamily: 'Helvetica-Bold' }}>
              V3Labs / Synthetic educational sample
            </Text>
            <Text>{invalid}</Text>
          </View>
        </Page>
      ))}
    </Document>
  )
}

export async function downloadPdf(report: Report, answers = false) {
  const blob = await pdf(<PdfWorksheet report={report} answers={answers} />).toBlob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download =
    'V3Labs-' + report.id + '-' + report.template + (answers ? '-Answers' : '') + '.pdf'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
