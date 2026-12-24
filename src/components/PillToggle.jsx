// A row of pill buttons where one is always selected.
// options looks like [{ key: 'worst', label: 'Worst' }, ...]
export default function PillToggle({ label, options, selected, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit flex-wrap gap-1 rounded-3xl border border-line bg-card p-1"
    >
      {options.map((option) => {
        const isActive = option.key === selected
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={isActive}
            title={option.label}
            onClick={() => onChange(option.key)}
            className={`max-w-52 truncate rounded-full px-2.5 py-2.5 text-sm font-semibold transition-colors sm:px-5 sm:py-1.5 ${
              isActive ? 'bg-benefit/25 text-blue-200' : 'text-slate-400 hover:text-white'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
