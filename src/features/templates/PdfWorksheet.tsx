import { indicator } from '../../core/indicator'
import { explainResult, type PanelRow } from '../../core/panels/engine'
import {
  Svg,
  Path,
  Circle,
  Document,
  Page,
  Link,
  View,
  Text,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer'
import type { Report } from '../../core/report'
import { invalid, warning, qualification, question, worksheet, parameterLabel } from './content'

function Monogram() {
  return (
    <Svg viewBox="0 0 64 54" width={40} height={34}>
      <Path d="M4 10h11l10.5 27L36 10H47L31 49H20Z" fill="#2563EB" />
      <Path
        d="M44 10h6c14 0 16 14 8.1 19C67 35 63.5 49 50 49H35l3.6-9H50c5.1 0 5.1-7 0-7h-8.5l3.2-8h5.1c4.6 0 4.6-6 0-6h-9.5Z"
        fill="#0D9488"
      />
      <Circle cx={23} cy={7} r={3.9} fill="#0D9488" />
      <Circle cx={29} cy={15.5} r={2.6} fill="#2563EB" />
      <Circle cx={24} cy={22} r={1.8} fill="#0D9488" />
    </Svg>
  )
}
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
    letterhead,
    website,
    department,
    specimen,
    tagline,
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
  const accent = letterhead
    ? '#163968'
    : modern
      ? '#1d4ed8'
      : visual || study
        ? '#096759'
        : '#1e293b'
  const bold = !classic ? 'Helvetica-Bold' : 'Times-Bold'
  const widths = letterhead
    ? ['40%', '13%', '15%', '17%', '15%']
    : questions
      ? ['34%', '33%', '33%']
      : ['27%', '27%', '27%', '19%']
  return (
    <Document title={'V3Labs ' + report.id} author="V3Labs">
      {pages.map((rows, page) => (
        <Page
          key={page}
          size="A4"
          style={{ ...css.page, fontFamily: !classic ? 'Helvetica' : 'Times-Roman' }}
        >
          <Text
            fixed
            style={{ ...css.mark, backgroundColor: modern ? '#e6f0ff' : '#edf1f4', color: accent }}
          >
            {warning}
          </Text>
          {letterhead ? (
            <>
              <Text
                style={{
                  position: 'absolute',
                  top: 343,
                  left: 116,
                  fontSize: 104,
                  fontFamily: bold,
                  color: '#f1f6fb',
                  transform: 'rotate(-24deg)',
                }}
              >
                V3Labs
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderBottomWidth: 1.6,
                  borderBottomColor: '#0d9488',
                  paddingVertical: 10,
                }}
              >
                <Monogram />
                <Text style={{ fontFamily: bold, fontSize: 22, marginTop: 8 }}>Labs</Text>
                <Text style={{ marginLeft: 'auto', fontSize: 10, color: accent }}>{tagline}</Text>
              </View>
              <View style={{ paddingTop: 12, paddingBottom: 14 }}>
                <Text style={{ color: '#08695e', fontFamily: bold, fontSize: 10 }}>
                  {department} · {specimen}
                </Text>
                <Text style={{ fontFamily: bold, fontSize: 22, marginVertical: 6 }}>{title}</Text>
                <Text style={{ fontSize: 10, color: '#435974' }}>
                  {report.id} | {profile} | {date}
                </Text>
              </View>
            </>
          ) : (
            <View style={css.head}>
              <Text style={{ ...css.label, color: accent }}>
                V3Labs / {section} {page + 1} / {pages.length}
              </Text>
              <Text style={{ ...css.title, fontFamily: bold }}>{title}</Text>
              <Text>
                {report.id} | {profile} | {date}
              </Text>
            </View>
          )}
          <View
            style={{
              ...css.row,
              backgroundColor: minimal ? '#ffffff' : accent,
              color: minimal ? accent : '#ffffff',
              fontFamily: bold,
            }}
          >
            {[
              'Parameter',
              'Result',
              ...(letterhead ? ['Unit'] : []),
              heading,
              ...(questions ? [] : ['Status']),
            ].map((label, i) => (
              <Text key={label} style={{ width: widths[i] }}>
                {label}
              </Text>
            ))}
          </View>
          {rows.map((r, index) => (
            <View key={r.id}>
              {letterhead && r.group !== rows[index - 1]?.group && (
                <Text
                  style={{
                    backgroundColor: '#e6f5f3',
                    color: '#065e56',
                    fontFamily: bold,
                    fontSize: 10,
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                  }}
                >
                  {r.group}
                </Text>
              )}
              <View
                style={{
                  ...css.row,
                  fontSize: letterhead ? 9.5 : 11,
                  minHeight: letterhead
                    ? 34
                    : minimal
                      ? 39
                      : study || questions
                        ? 27
                        : visual
                          ? 38
                          : 34,
                  borderBottomWidth: minimal || study || questions ? 0 : 0.6,
                  backgroundColor: letterhead
                    ? 'transparent'
                    : modern && index % 2 === 1
                      ? '#f4f8fd'
                      : '#ffffff',
                }}
              >
                <Text
                  style={{ width: widths[0], fontFamily: bold, paddingRight: letterhead ? 7 : 0 }}
                >
                  {letterhead ? parameterLabel(r) : r.abbr + (r.calc ? '*' : '')}
                </Text>
                <Text style={{ width: widths[1] }}>
                  {r.result} {letterhead || r.result === '—' ? '' : r.unit}
                </Text>
                {letterhead && (
                  <Text style={{ width: widths[2], paddingRight: 4 }}>{r.unit || '—'}</Text>
                )}
                <View style={{ width: widths[letterhead ? 3 : 2] }}>
                  <Text>{r.range}</Text>
                  {visual && <PdfScale row={r} />}
                </View>
                {!questions && (
                  <Text
                    style={{
                      width: widths[letterhead ? 4 : 3],
                      fontFamily: bold,
                      color:
                        letterhead || modern || visual || study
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
          <View
            fixed
            style={
              letterhead
                ? {
                    ...css.footer,
                    position: 'absolute',
                    top: 732,
                    left: 40,
                    right: 40,
                    borderColor: '#0d9488',
                  }
                : css.footer
            }
          >
            <Text style={{ fontFamily: 'Helvetica-Bold' }}>
              {letterhead
                ? website + '     /     Page ' + (page + 1) + ' / ' + pages.length
                : 'V3Labs / Synthetic educational sample'}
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
