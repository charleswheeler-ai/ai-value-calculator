import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useMoney } from '../lib/useMoney.js'
import { PRINT_CHART_WIDTH, usePrinting } from '../lib/usePrinting.js'
import Card from './Card.jsx'

const SERIES = [
  { key: 'benefits', label: 'Benefits', color: 'var(--color-benefit)' },
  { key: 'costs', label: 'Costs', color: 'var(--color-cost)' },
  { key: 'cumulative', label: 'Cumulative net', color: 'var(--color-positive)', isLine: true },
]
const [BENEFITS, COSTS, CUMULATIVE] = SERIES
const AXIS_TEXT = { fill: 'var(--color-slate-400)', fontSize: 12 }

export default function ValueChart({ summary }) {
  const { formatMoney } = useMoney()
  const isPrinting = usePrinting()

  // Year 0 has no benefits, and its only cost is implementation
  const benefits = [0, ...summary.benefits]
  const costs = [summary.implementationCost, ...summary.runningCosts]
  const rows = summary.cumulativeNets.map((cumulative, year) => ({
    year: `Year ${year}`,
    benefits: benefits[year],
    costs: costs[year],
    cumulative,
  }))

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className="text-lg font-bold print:text-sm">Benefits vs costs</h2>
          <p className="mt-1 text-sm text-slate-400 print:mt-0 print:text-xs">
            Year 0 is the one-off implementation cost
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
          {SERIES.map(({ key, label, color, isLine }) => (
            <li key={key} className="flex items-center gap-2">
              <span
                className={isLine ? 'h-0.5 w-4 rounded-full' : 'size-2.5 rounded-sm'}
                style={{ backgroundColor: color }}
              />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 h-80 print:mt-1 print:h-auto">
        <ResponsiveContainer
          width={isPrinting ? PRINT_CHART_WIDTH : '100%'}
          height={isPrinting ? 160 : '100%'}
        >
          <ComposedChart data={rows} barGap={2} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis dataKey="year" tick={AXIS_TEXT} tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis tick={AXIS_TEXT} tickLine={false} axisLine={false} tickFormatter={formatMoney} width={60} />
            <ReferenceLine y={0} stroke="var(--color-slate-500)" />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--color-slate-600)' }} />
            <Bar dataKey="benefits" fill={BENEFITS.color} maxBarSize={32} radius={[4, 4, 0, 0]} isAnimationActive={!isPrinting} animationDuration={400} />
            <Bar dataKey="costs" fill={COSTS.color} maxBarSize={32} radius={[4, 4, 0, 0]} isAnimationActive={!isPrinting} animationDuration={400} />
            <Line
              dataKey="cumulative"
              stroke={CUMULATIVE.color}
              strokeWidth={2}
              dot={{ r: 5, fill: CUMULATIVE.color, stroke: 'var(--color-card)', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: CUMULATIVE.color, stroke: 'var(--color-card)', strokeWidth: 2 }}
              isAnimationActive={!isPrinting} animationDuration={400}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* The same numbers as a table, for people using a screen reader */}
      <div className="sr-only">
        <table>
          <caption>Benefits, costs and cumulative net by year</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              {SERIES.map(({ key, label }) => (
                <th key={key} scope="col">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.year}>
                <th scope="row">{row.year}</th>
                {SERIES.map(({ key }) => (
                  <td key={key}>{formatMoney(row[key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

// Recharts fills in "active" and "payload" when the mouse is over a year
function ChartTooltip({ active, payload }) {
  const { formatMoney } = useMoney()
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-600 bg-page px-4 py-3 text-sm shadow-xl">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{row.year}</p>
      <ul className="mt-2 space-y-1">
        {SERIES.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-slate-400">{label}</span>
            <span className="ml-auto pl-6 font-bold tabular-nums">{formatMoney(row[key])}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
