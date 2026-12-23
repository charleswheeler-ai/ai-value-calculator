import KpiTile from '../components/KpiTile.jsx'
import RankedList from '../components/RankedList.jsx'
import ScenarioToggle from '../components/ScenarioToggle.jsx'
import ValueChart from '../components/ValueChart.jsx'
import { DEFAULT_SCENARIOS, rankUseCases, summarisePortfolio } from '../lib/calc.js'
import { formatMoney, formatNumber, formatPayback, formatRoi } from '../lib/format.js'

export default function DashboardTab({ useCases, scenario, onScenarioChange }) {
  const multipliers = DEFAULT_SCENARIOS[scenario]
  const portfolio = summarisePortfolio(useCases, multipliers)
  const ranked = rankUseCases(useCases, multipliers)
  const resultColor = portfolio.netValue < 0 ? 'text-negative' : 'text-positive'

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-slate-400">The business case across all use cases. Example data only.</p>
        </div>
        <ScenarioToggle scenario={scenario} onChange={onScenarioChange} />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="3-year net benefit" value={formatMoney(portfolio.netValue)} color={resultColor} />
        <KpiTile label="3-year ROI" value={formatRoi(portfolio.roi)} color={resultColor} />
        <KpiTile label="Payback" value={formatPayback(portfolio)} />
        <KpiTile label="Year 2 hours saved" value={formatNumber(portfolio.hoursSaved[1])} />
      </div>

      <div className="mt-6 grid gap-6">
        <ValueChart summary={portfolio} />
        <RankedList ranked={ranked} />
      </div>
    </>
  )
}
