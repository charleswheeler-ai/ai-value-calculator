import Card from '../components/Card.jsx'

const USE_CASES = [
  { name: 'FP&A and Reporting', description: 'Variance analysis and commentary' },
  { name: 'Claims triage' },
  { name: 'Contact centre agent assist' },
]

export default function AssumptionsTab() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Assumptions</h1>
      <p className="mt-1 text-slate-400">The inputs behind each AI use case</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {USE_CASES.map((useCase) => (
          <Card key={useCase.name}>
            <h2 className="text-lg font-bold">{useCase.name}</h2>
            {/* The blank space keeps all three cards lined up */}
            <p className="mt-1 text-sm text-slate-400">{useCase.description ?? '\u00a0'}</p>
            <div className="mt-6 grid h-48 place-items-center rounded-lg border border-dashed border-line text-sm text-slate-400">
              Inputs will go here
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
