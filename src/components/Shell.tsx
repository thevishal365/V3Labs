import { Component, useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import {
  BookOpen,
  BookMarked,
  ScanSearch,
  ListChecks,
  FileSearch,
  Layers,
  ChartColumn,
  ChartLine,
  Columns2,
  FlaskConical,
  History,
  House,
  Info,
  LayoutDashboard,
  Menu,
  PanelsTopLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react'
import { useWorkspace } from '../stores/workspace'
import { Brand, ThemeButton } from './common'
import { Modal } from './Modal'

export const learningPages = [
  { path: '/cases', name: 'Case Studies', icon: BookMarked },
  { path: '/mystery', name: 'Mystery Reports', icon: ScanSearch },
  { path: '/practice', name: 'Practice Mode', icon: ListChecks },
  { path: '/find-error', name: 'Find the Error', icon: FileSearch },
  { path: '/flashcards', name: 'Flashcards', icon: Layers },
  { path: '/progress', name: 'Learning Progress', icon: ChartColumn },
]
export const pages = [
  { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { path: '/generator', name: 'Report Generator', icon: FlaskConical },
  { path: '/templates', name: 'Report Templates', icon: PanelsTopLeft },
  { path: '/history', name: 'Report History', icon: History },
  { path: '/comparison', name: 'Report Comparison', icon: Columns2 },
  { path: '/trends', name: 'Trend Simulator', icon: ChartLine },
  ...learningPages,
  { path: '/sources', name: 'Scientific Sources', icon: BookOpen },
  { path: '/settings', name: 'Settings', icon: Settings },
  { path: '/about', name: 'About', icon: Info },
]

function Navigation({ close, compact = false }: { close?: () => void; compact?: boolean }) {
  return (
    <nav aria-label="Workspace" className="side-links">
      {pages.map(({ path, name, icon: Icon }) => (
        <NavLink key={path} onClick={close} to={path} aria-label={name} title={name}>
          <Icon size={19} />
          {!compact && name}
        </NavLink>
      ))}
    </nav>
  )
}
class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section className="panel prose" role="alert">
        <h1>Could not load this page</h1>
        <p>Check your connection or choose another page. Reloading discards unsaved edits.</p>
        <button className="btn primary" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </section>
    )
  }
}
export function Shell() {
  const collapsed = useWorkspace((s) => s.collapsed)
  const update = useWorkspace((s) => s.update)
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const title = pages.find((p) => p.path === pathname)?.name
  return (
    <div className={'shell ' + (collapsed ? 'collapsed' : '')}>
      <aside className="sidebar">
        <Brand compact={collapsed} />
        <Navigation compact={collapsed} />
        <button
          className="collapse-link"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => update({ collapsed: !collapsed })}
        >
          {collapsed ? (
            <PanelLeftOpen />
          ) : (
            <>
              <PanelLeftClose /> Collapse sidebar
            </>
          )}
        </button>
      </aside>
      <div className="workspace">
        <header className="topbar flex items-center justify-between">
          <button
            className="icon-btn mobile-menu"
            aria-label="Open navigation"
            aria-expanded={menu}
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
          <div className="crumbs">
            <House size={16} /> Workspace <span>/</span> <strong>{title}</strong>
          </div>
          <div className="small-brand">
            <Brand />
          </div>
          <ThemeButton />
        </header>
        <main tabIndex={-1} id="main" className="page">
          <PageBoundary key={pathname}>
            <Outlet />
          </PageBoundary>
        </main>
      </div>
      {menu && (
        <Modal title="Workspace" kind="drawer" close={() => setMenu(false)}>
          <Navigation close={() => setMenu(false)} />
        </Modal>
      )}
    </div>
  )
}
