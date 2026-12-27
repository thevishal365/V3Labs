import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  CirclePlay,
  FileDown,
  FileText,
  FlaskConical,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  RefreshCw,
  ShieldCheck,
  Shuffle,
} from 'lucide-react'
import { Link } from 'react-router'
import { Brand, ThemeButton } from '../components/common'
import { Modal } from '../components/Modal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { panelIds, parameterCount } from '../core/panels/registry'
import { createReport, newReport, templates } from '../core/report'
import { type PanelRow, panelRows } from '../core/panels/engine'
import { PanelDirectory } from '../components/PanelDirectory'
import { Details, EducationMark, Flag, Worksheet } from '../features/templates/Worksheet'
import { invalid, panelTitle } from '../features/templates/content'
import { useWorkspace } from '../stores/workspace'
import { Wave } from '../components/Wave'

const sampleValues = { hgb: 14.2, rbc: 4.85, wbc: 11.8, plt: 245, hct: 39.2, rdw: 12.1, mpv: 10.4 }
const features = [
  { icon: FlaskConical, name: 'Synthetic samples', text: 'No patient data needed' },
  { icon: ChartNoAxesCombined, name: 'Live analysis', text: 'Instant high and low flags' },
  { icon: FileDown, name: 'PDF export', text: templates.length + ' worksheet styles' },
  { icon: LockKeyhole, name: 'Private by design', text: 'Data stays in your browser' },
]
const uses = [
  [
    'Students',
    'Practice reading a CBC',
    'Pick a result to learn what it measures. Compare it with the selected interval and see what changes when you edit a value.',
  ],
  [
    'Educators',
    'Build a classroom exercise',
    'Start with an in-range sample. Change one measurement and ask your class to predict which calculated indices will move. Export the exercise as a PDF.',
  ],
]
function Links({ close }: { close?: () => void }) {
  return (
    <nav aria-label="Main" className="home-links" onClick={close}>
      <a href="#overview">Overview</a>
      <a href="#features">Features</a>
      <a href="#how-it-works">How it works</a>
      <Link to="/sources">Scientific sources</Link>
    </nav>
  )
}

function Sample() {
  const [report, setReport] = useState(() => createReport('male', sampleValues, 'Modern'))
  const [full, setFull] = useState(false)
  const [selected, setSelected] = useState<PanelRow | null>(null)
  const open = useWorkspace((s) => s.open)
  return (
    <div className="sample" aria-label="Interactive CBC preview" role="region">
      <div className="sample-head flex items-center">
        <div className="sample-icon">
          <FileText size={24} />
        </div>
        <div className="flex-1">
          <h2>{panelTitle}</h2>
          <p aria-live="polite">
            {report.id} <span>·</span> Adult male <span className="long">· Iowa 18+</span>
          </p>
        </div>
        <button
          aria-label="New sample"
          className="btn shuffle"
          title="New sample"
          onClick={() => setReport(newReport('male', 'random', 'Modern'))}
        >
          <RefreshCw size={15} />
          <span>New sample</span>
        </button>
      </div>
      <EducationMark />
      <div className="sample-table">
        <table className="results" aria-label="Sample of five CBC results">
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Result</th>
              <th>Reference</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {panelRows(report.panel, report.profile, report.values)
              .slice(0, 5)
              .map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <button onClick={() => setSelected(row)} title={'Explain ' + row.name}>
                      <span className="long">{row.name}</span>
                      <span className="short">{row.abbr}</span>
                    </button>
                  </th>
                  <td>
                    <strong>{row.result}</strong> <span className="unit">{row.unit}</span>
                  </td>
                  <td>{row.range}</td>
                  <td>
                    <Flag flag={row.flag} />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <button className="text-link full-report" onClick={() => setFull(true)}>
        View full report <ArrowRight size={16} />
      </button>
      <p className="sample-notice">{invalid}</p>
      {selected && <Details row={selected} close={() => setSelected(null)} />}
      {full && (
        <Modal title="Sample report" kind="wide" close={() => setFull(false)}>
          <Worksheet report={report} />
          <div className="modal-actions">
            <Link className="btn primary" to="/generator" onClick={() => open(report)}>
              Open in generator <ArrowUpRight size={16} />
            </Link>
          </div>
        </Modal>
      )}
    </div>
  )
}
export function Home() {
  const [menu, setMenu] = useState(false)
  return (
    <div id="overview">
      <header className="home-header">
        <div className="wrap flex items-center justify-between">
          <Brand />
          <Links />
          <div className="flex items-center home-actions">
            <ThemeButton />
            <Link className="btn dashboard-btn" to="/dashboard">
              <LayoutDashboard size={17} />
              Dashboard
            </Link>
            <button
              className="icon-btn mobile-menu"
              aria-label="Open navigation"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Modal title="V3Labs" kind="drawer" close={() => setMenu(false)}>
          <Links close={() => setMenu(false)} />
        </Modal>
      )}
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <Wave />
          <div className="wrap hero-inner">
            <div className="intro">
              <div className="eyebrow">
                <span />
                Synthetic Medical Report Generator
              </div>
              <h1>
                Generate. <span>Analyze.</span> <span>Learn.</span>
              </h1>
              <p>
                Medical laboratory students and educators can create fictional reports and practice
                interpreting results across {panelIds.length} interactive panels.
              </p>
              <div className="hero-actions flex flex-wrap">
                <Link to="/generator" className="btn primary">
                  Launch Generator <ArrowRight size={19} />
                </Link>
                <a href="#how-it-works" className="btn">
                  <CirclePlay size={19} /> How it works
                </a>
              </div>
            </div>
            <Sample />
          </div>
        </section>
        <div id="features">
          <div className="wrap features">
            {features.map(({ icon: Icon, name, text }) => (
              <div key={name} className="feature">
                <div>
                  <Icon size={23} />
                </div>
                <div>
                  <h2>{name}</h2>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <section className="wrap home-directory" id="reports">
          <div className="eyebrow">
            <span />
            Report library
          </div>
          <h2>Choose a lab panel</h2>
          <p>
            Explore {parameterCount} parameters across {panelIds.length} panels. Choose one to start
            a fictional case.
          </p>
          <PanelDirectory />
        </section>
        <section id="how-it-works" className="wrap explainer">
          <div>
            <div className="eyebrow">
              <span />
              How it works
            </div>
            <h2>From a sample to a worksheet</h2>
            <p>
              Each panel includes a sample context, source links and explanations for individual
              results.
            </p>
            <Link className="text-link" to="/sources">
              Explore scientific sources <ChevronRight size={17} />
            </Link>
          </div>
          <ol>
            {(
              [
                [
                  Shuffle,
                  'Generate a fictional report',
                  'Choose a random sample or practice with values that meet the selected comparisons.',
                ],
                [
                  BookOpen,
                  'Explore the results',
                  'Select a parameter for an explanation. Change a value to see related calculations and flags update.',
                ],
                [
                  FileDown,
                  'Keep a copy',
                  'Save the report in this browser or download one of ' +
                    templates.length +
                    ' PDF layouts.',
                ],
              ] as const
            ).map(([Icon, title, text]) => (
              <li key={String(title)}>
                <div className="step-icon">
                  <Icon size={21} />
                </div>
                <div>
                  <h3>{String(title)}</h3>
                  <p>{String(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="audience">
          <Tabs defaultValue="Students" className="wrap">
            <div>
              <div className="eyebrow">
                <span />
                Educational use
              </div>
              <h2>In class and in practice</h2>
              <TabsList aria-label="Use cases">
                {uses.map(([name]) => (
                  <TabsTrigger key={name} value={name}>
                    {name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {uses.map(([name, title, body]) => (
              <TabsContent key={name} value={name}>
                <h3>{title}</h3>
                <p>{body}</p>
              </TabsContent>
            ))}
          </Tabs>
        </section>
        <div className="wrap privacy">
          <ShieldCheck size={24} />
          <p>
            V3Labs keeps reports on your device. Use fictional values only. Worksheets are for
            educational purposes and have no clinical or official validity.
          </p>
        </div>
      </main>
      <footer className="home-footer">
        <div className="wrap footer-main flex items-center justify-between flex-wrap">
          <Brand />
          <Link to="/about">About V3Labs</Link>
          <Link to="/sources">Scientific sources</Link>
          <Link to="/settings">Privacy settings</Link>
        </div>
        <div className="wrap footer-bottom">
          <p>© {new Date().getFullYear()} V3Labs</p>
          <p>
            Created by{' '}
            <a href="https://x.com/thevishal365" target="_blank" rel="noopener noreferrer">
              Vishal
            </a>{' '}
            with LLMs
          </p>
        </div>
      </footer>
    </div>
  )
}
