import { RangeIndicator } from '../../components/RangeIndicator'
import { Fragment, useState } from 'react'
import { ArrowDown, ArrowUp, CircleHelp, GraduationCap, ExternalLink } from 'lucide-react'
import type { Report } from '../../core/report'
import { explainResult, type PanelRow } from '../../core/panels/engine'
import { Modal } from '../../components/Modal'
import { Logo } from '../../components/common'
import { invalid, warning, qualification, question, worksheet, parameterLabel } from './content'

export function EducationMark() {
  return (
    <div className="education-mark">
      <GraduationCap size={17} />
      <span>{warning}</span>
    </div>
  )
}
export function Flag({ flag }: { flag: PanelRow['flag'] }) {
  return (
    <span className={'flag ' + flag.split(' ')[0].toLowerCase()}>
      {flag === 'Low' ? <ArrowDown /> : flag === 'High' ? <ArrowUp /> : <i />}
      {flag}
    </span>
  )
}
export function Details({ row, close }: { row: PanelRow; close: () => void }) {
  return (
    <Modal title={row.name + (row.name === row.abbr ? '' : ' (' + row.abbr + ')')} close={close}>
      <div className="modal-body flex flex-col items-start gap-4">
        <div className="flex flex-wrap gap-3 items-center">
          <strong className="text-xl">
            {row.result} {row.result !== '—' && row.unit}
          </strong>
          <Flag flag={row.flag} />
        </div>
        <p>{explainResult(row)}</p>
        {row.formula ? (
          <div className="formula">
            {row.abbr} = {row.formula}
          </div>
        ) : (
          <p className="muted text-sm">Independent input · {row.kind}</p>
        )}
        <p className="muted text-sm">{qualification}</p>
        <a className="text-link" href={row.source.url} target="_blank" rel="noreferrer">
          {row.source.title} <ExternalLink size={15} />
        </a>
      </div>
    </Modal>
  )
}
export function Worksheet({ report, answers = false }: { report: Report; answers?: boolean }) {
  const {
    letterhead,
    website,
    department,
    specimen,
    tagline,
    pages,
    profile,
    title,
    heading,
    study,
    questions,
    section,
    date,
    calculationNote,
    note,
  } = worksheet(report, answers)
  const [selected, setSelected] = useState<PanelRow | null>(null)
  return (
    <div className="papers">
      {pages.map((rows, index) => (
        <article
          key={index}
          className={'paper ' + report.template.toLowerCase().replace(' ', '-')}
          aria-label={title + ' worksheet page ' + (index + 1)}
        >
          <EducationMark />
          <div className="paper-head">
            <div className="paper-label">
              <Logo />
              <span className="paper-section">{letterhead ? tagline : section}</span>
              {!letterhead && pages.length > 1 && (
                <small className="ml-auto">
                  {index + 1} / {pages.length}
                </small>
              )}
            </div>
            {letterhead && (
              <div className="lab-context">
                {department} · {specimen}
              </div>
            )}
            <h2>{title}</h2>
            <div className="meta flex gap-x-3 gap-y-1 flex-wrap">
              <span>{report.id}</span>
              <span>{profile}</span>
              <span>{date}</span>
            </div>
          </div>
          <table className="results" aria-label={title + ' results'}>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Result</th>
                {letterhead && <th>Unit</th>}
                <th>{heading}</th>
                {!questions && <th>Status</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <Fragment key={row.id}>
                  {letterhead && row.group !== rows[i - 1]?.group && (
                    <tr className="lab-group">
                      <th colSpan={5}>{row.group}</th>
                    </tr>
                  )}
                  <tr className="result-line">
                    <th scope="row">
                      {questions ? (
                        <span>
                          {row.abbr}
                          {row.calc ? '*' : ''}
                        </span>
                      ) : (
                        <button
                          aria-label={
                            letterhead
                              ? parameterLabel(row) + ' — Explain'
                              : row.abbr + (row.calc ? '*' : '') + ' — Explain ' + row.name
                          }
                          onClick={() => setSelected(row)}
                        >
                          <span title={row.name}>
                            {letterhead ? parameterLabel(row) : row.abbr + (row.calc ? '*' : '')}
                          </span>
                          <CircleHelp size={13} />
                        </button>
                      )}
                    </th>
                    <td>
                      <strong>{row.result}</strong>
                      {!letterhead && row.unit && row.result !== '—' && (
                        <>
                          {' '}
                          <span className="unit">{row.unit}</span>
                        </>
                      )}
                    </td>
                    {letterhead && <td>{row.unit || '—'}</td>}
                    <td>
                      {row.range}
                      {report.template === 'Visual' && <RangeIndicator row={row} />}
                    </td>
                    {!questions && (
                      <td>
                        <Flag flag={row.flag} />
                      </td>
                    )}
                  </tr>
                  {study && (
                    <tr className="study-row">
                      <td colSpan={4}>
                        <strong>{row.name}</strong>
                        <p>{explainResult(row)}</p>
                        {row.formula && (
                          <p>
                            {row.abbr} = {row.formula}
                          </p>
                        )}
                        <a target="_blank" rel="noreferrer" href={row.source.url}>
                          {row.source.title}
                          <ExternalLink size={12} />
                        </a>
                      </td>
                    </tr>
                  )}
                  {questions && (
                    <tr className="study-row">
                      <td colSpan={3}>
                        <p>{question(row)}</p>
                        <div className="answer-line">Your answer</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
          <footer className="paper-foot">
            {calculationNote && <p>{calculationNote}</p>}
            <p>{note}</p>
            <p>{qualification}</p>
            <p>{invalid}</p>
            {letterhead && (
              <div className="lab-folio">
                <span>{website}</span>
                <span>
                  Page {index + 1} / {pages.length}
                </span>
              </div>
            )}
          </footer>
        </article>
      ))}
      {selected && <Details row={selected} close={() => setSelected(null)} />}
    </div>
  )
}
