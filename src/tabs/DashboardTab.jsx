import { useRef } from 'react'
import KpiTile from '../components/KpiTile.jsx'
import PillToggle from '../components/PillToggle.jsx'
import RankedList from '../components/RankedList.jsx'
import TornadoChart from '../components/TornadoChart.jsx'
import ValueChart from '../components/ValueChart.jsx'
import {
  DEFAULT_SCENARIOS,
  rankUseCases,
  sensitivity,
  summarise,
  summarisePortfolio,
} from '../lib/calc.js'
import { formatNumber, formatPayback, formatRoi } from '../lib/format.js'
import { getDetails } from '../lib/useCases.js'
import { useMoney } from '../lib/useMoney.js'

const SCENARIOS = [
  { key: 'worst', label: 'Worst' },
  { key: 'base', label: 'Base' },
  { key: 'best', label: 'Best' },
]

// view is 'portfolio' or the id of one use case
export default function DashboardTab({
  useCases,
  settings,
  view,
  onViewChange,
  scenario,
  onScenarioChange,
}) {
  const { formatMoney } = useMoney()
  const heading = useRef(null)
  const views = [
    { key: 'portfolio', label: 'Portfolio' },
    ...useCases.map((useCase) => ({ key: useCase.id, label: getDetails(useCase).shortName })),
  ]

  // Worst and Best can be edited in Settings. Base is fixed
  const multipliers = scenario === 'base' ? DEFAULT_SCENARIOS.base : settings[scenario]
  const { workingWeeks } = settings.time
  const { discountRate } = settings.discounting

  // undefined when the view is the whole portfolio
  const selected = useCases.find((useCase) => useCase.id === view)
  const summary = selected
    ? summarise(selected, multipliers, workingWeeks, discountRate)
    : summarisePortfolio(useCases, multipliers, workingWeeks, discountRate)
  const colorOf = (value) => (value < 0 ? 'text-negative' : 'text-positive')
  const resultColor = colorOf(summary.netValue)
  const ratePercent = Number((discountRate * 100).toFixed(2))

  function openFromList(id) {
    onViewChange(id)
    // The list is about to disappear, so go back up to the new heading
    window.scrollTo({ top: 0 })
    heading.current.focus({ preventScroll: true })
  }

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-slate-400">The business case for AI. Example data only.</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <PillToggle label="View" options={views} selected={view} onChange={onViewChange} />
        <PillToggle label="Scenario" options={SCENARIOS} selected={scenario} onChange={onScenarioChange} />
      </div>

      <h2 ref={heading} tabIndex={-1} className="mt-8 text-xl font-bold tracking-tight outline-none wrap-anywhere">
        {selected ? selected.name : 'All use cases'}
      </h2>

      {/* Below "xl" the tiles sit in pairs, with NPV across the top */}
      <div className="mt-4 grid grid-cols-2 gap-3 *:first:col-span-2 sm:gap-6 xl:grid-cols-5 xl:*:first:col-span-1">
        <KpiTile label={`NPV at ${ratePercent}%`} value={formatMoney(summary.npv)} color={colorOf(summary.npv)} />
        <KpiTile label="3-year net benefit" value={formatMoney(summary.netValue)} color={resultColor} />
        <KpiTile label="3-year ROI" value={formatRoi(summary.roi)} color={resultColor} />
        <KpiTile label="Payback" value={formatPayback(summary)} />
        <KpiTile label="Year 2 hours saved" value={formatNumber(summary.hoursSaved[1])} />
      </div>

      <div className="mt-6 grid gap-6">
        <ValueChart summary={summary} />
        {!selected && (
          <RankedList
            ranked={rankUseCases(useCases, multipliers, workingWeeks, discountRate)}
            onSelect={openFromList}
          />
        )}
        <TornadoChart
          items={selected && sensitivity(selected, multipliers, workingWeeks)}
          netValue={summary.netValue}
        />
      </div>
    </>
  )
}
