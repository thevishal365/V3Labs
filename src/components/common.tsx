import { Moon, Sun } from 'lucide-react'
import { Link } from 'react-router'
import { useWorkspace } from '../stores/workspace'

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-logo" role="img" aria-label="V3Labs">
      <img src="/favicon.svg" alt="" width={64} height={54} />
      {!compact && <span>Labs</span>}
    </span>
  )
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="V3 Labs home">
      <Logo compact={compact} />
    </Link>
  )
}
export function ThemeButton() {
  const theme = useWorkspace((s) => s.theme)
  const update = useWorkspace((s) => s.update)
  const next = theme === 'light' ? 'dark' : 'light'
  return (
    <button
      className="icon-btn"
      onClick={() => update({ theme: next })}
      aria-label={'Switch to ' + next + ' theme'}
      title={'Switch to ' + next + ' theme'}
    >
      {theme === 'light' ? <Moon /> : <Sun />}
    </button>
  )
}
export function Choice<T extends string>({
  label,
  value,
  options,
  change,
}: {
  label: string
  value: T
  options: readonly T[]
  change: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="choice">
      {options.map((o) => (
        <button type="button" key={o} onClick={() => change(o)} aria-pressed={o === value}>
          {o}
        </button>
      ))}
    </div>
  )
}
