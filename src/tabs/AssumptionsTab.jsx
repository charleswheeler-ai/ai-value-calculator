import UseCaseCard from '../components/UseCaseCard.jsx'

export default function AssumptionsTab({ useCases, onChange, onReset }) {
  function handleReset() {
    if (window.confirm('Reset all three use cases to their default values? This cannot be undone.')) {
      onReset()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Assumptions</h1>
          <p className="mt-1 text-slate-400">The inputs behind each AI use case. Example data only.</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
        >
          Reset to defaults
        </button>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        {useCases.map((useCase) => (
          <UseCaseCard
            key={useCase.id}
            useCase={useCase}
            onChange={(key, value) => onChange(useCase.id, key, value)}
          />
        ))}
      </div>
    </>
  )
}
