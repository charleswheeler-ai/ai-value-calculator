const SCENARIOS = [
  { key: 'worst', label: 'Worst' },
  { key: 'base', label: 'Base' },
  { key: 'best', label: 'Best' },
]

export default function ScenarioToggle({ scenario, onChange }) {
  return (
    <div
      role="group"
      aria-label="Scenario"
      className="flex gap-1 rounded-full border border-line bg-card p-1"
    >
      {SCENARIOS.map(({ key, label }) => {
        const isActive = key === scenario
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(key)}
            className={`rounded-full px-5 py-1.5 text-sm font-semibold transition-colors ${
              isActive ? 'bg-benefit/25 text-blue-200' : 'text-slate-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
