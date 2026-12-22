import { StrictMode, Suspense, lazy, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router'
import { syncTabs, useWorkspace } from './stores/workspace'
import { Shell, learningPages } from './components/Shell'
import { syncLearning } from './stores/learning'
import { metadata } from './metadata'
import { Home } from './pages/Home'
import { Dashboard, HistoryPage, Templates, SettingsPage, Sources, About } from './pages/Workspace'
import './styles/global.css'
import './styles/home.css'
import './styles/workspace.css'
import './styles/worksheet.css'
import './styles/panels.css'

import './styles/advanced.css'
const Generator = lazy(() => import('./features/generator/Generator'))
const Comparison = lazy(() => import('./pages/Comparison'))
const Trends = lazy(() => import('./pages/Trends'))
const Learning = lazy(() => import('./features/learning/Learning'))

function App() {
  const theme = useWorkspace((s) => s.theme)
  const storageError = useWorkspace((s) => s.storageError)
  const { pathname, hash, search } = useLocation()
  useLayoutEffect(() => {
    const { canonical, tags } = metadata(pathname)
    const existing = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) {
      const link = existing ?? document.createElement('link')
      link.rel = 'canonical'
      link.href = canonical
      if (!existing) document.head.append(link)
    } else existing?.remove()
    for (const [key, value] of Object.entries(tags)) {
      const attr = key.startsWith('og:') ? 'property' : 'name'
      const tag =
        document.querySelector<HTMLMetaElement>('meta[' + attr + '="' + key + '"]') ??
        document.createElement('meta')
      tag.setAttribute(attr, key)
      tag.content = value
      if (!tag.isConnected) document.head.append(tag)
    }
  }, [pathname])
  useLayoutEffect(syncTabs, [])
  useLayoutEffect(syncLearning, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
      )
  }, [theme])
  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else {
      window.scrollTo(0, 0)
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [pathname, hash, search])
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {storageError && (
        <div role="alert" className="storage-error">
          Browser storage unavailable. Changes may only last in this tab.
        </div>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<Shell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/generator"
            element={
              <Suspense fallback={<p role="status">Loading generator…</p>}>
                <Generator />
              </Suspense>
            }
          />
          <Route path="/templates" element={<Templates />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route
            path="/comparison"
            element={
              <Suspense fallback={<p role="status">Loading comparison…</p>}>
                <Comparison />
              </Suspense>
            }
          />
          <Route
            path="/trends"
            element={
              <Suspense fallback={<p role="status">Loading trend charts…</p>}>
                <Trends />
              </Suspense>
            }
          />
          <Route path="/settings" element={<SettingsPage />} />
          {learningPages.map((p) => (
            <Route
              key={p.path}
              path={p.path}
              element={
                <Suspense fallback={<p role="status">Loading lessons…</p>}>
                  <Learning key={p.path} path={p.path} />
                </Suspense>
              }
            />
          ))}
          <Route path="/sources" element={<Sources />} />
          <Route path="/about" element={<About />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
