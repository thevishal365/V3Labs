import { useWorkspace } from '../../stores/workspace'
import { generatorVersion } from '../../core/seed'
import { getProfile, registry } from '../../core/panels/registry'

export function Seed() {
  const { base, edit, seedInput } = useWorkspace()
  const { fields } = getProfile(base.panel, base.profile)
  const guided = registry[base.panel].modeLabel ?? 'Within range'
  return (
    <div className="seed-config">
      <label htmlFor="seed">Generation seed</label>
      <div>
        <input
          id="seed"
          placeholder="Automatic"
          maxLength={64}
          value={seedInput}
          onChange={(e) => edit({ seedInput: e.target.value })}
        />
        {seedInput && (
          <button className="text-link" onClick={() => edit({ seedInput: '' })}>
            Auto
          </button>
        )}
      </div>
      <details>
        <summary>{base.seed ? 'Seed used · ' + base.seed : 'How seeds work'}</summary>
        <p className="hint">
          Repeat generated values with the same seed, profile, mode and original locked inputs.
          Manual edits, dates and IDs are separate. Versions can differ.
        </p>
        {base.seed && (
          <>
            <p className="hint">
              Generator {base.generatorVersion} · {base.mode === 'within' ? guided : 'Random'} ·{' '}
              {Object.entries(base.generatedWith ?? {})
                .map(([id, v]) => fields.find((f) => f.id === id)?.abbr + ' ' + v)
                .join(', ') || 'No original locks'}
            </p>
            <button className="text-link" onClick={() => edit({ seedInput: base.seed })}>
              Reuse seed
            </button>
          </>
        )}
        <p className="hint">Current version {generatorVersion}. Use fictional seeds only.</p>
      </details>
    </div>
  )
}
