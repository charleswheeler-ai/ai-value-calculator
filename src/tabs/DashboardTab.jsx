import Card from '../components/Card.jsx'

const KPIS = ['3-year net value', '3-year ROI', 'Payback', 'Total benefits']
const CHARTS = ['Benefits vs costs', 'Use cases ranked by value']

export default function DashboardTab() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-slate-400">The business case across all use cases</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {KPIS.map((label) => (
          <Card key={label}>
            <h2 className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</h2>
            <p className="mt-3 text-4xl font-bold">—</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {CHARTS.map((title) => (
          <Card key={title}>
            <h2 className="text-lg font-bold">{title}</h2>
            <div className="mt-6 grid h-64 place-items-center rounded-lg border border-dashed border-line text-sm text-slate-400">
              Chart will go here
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
