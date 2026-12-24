import { useState } from 'react'
import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useMoney } from '../lib/useMoney.js'
import { PRINT_CHART_WIDTH, usePrinting } from '../lib/usePrinting.js'
import Card from './Card.jsx'

const LABELS = {
  people: 'People',
  hoursSavedPerWeek: 'Hours saved',
  loadedHourlyCost: 'Hourly cost',
  targetAdoption: 'Target adoption',
  qualityBenefitPerYear: 'Quality benefit',
  licencePerUserPerMonth: 'Licence cost',
  otherRunningCostPerYear: 'Other running costs',
  implementationCost: 'Implementation cost',
}
const AXIS_TEXT = { fill: 'var(--color-slate-400)', fontSize: 12 }
const NAME_TEXT = { fill: 'var(--color-slate-300)', fontSize: 13 }

// items comes from sensitivity() in calc.js. Leave it out to show the "pick a use case" message
export default function TornadoChart({ items, netValue }) {
  const { formatMoney } = useMoney()
  const isPrinting = usePrinting()
  // On phones the bars need the room, so the values only show when a row is tapped
  const [isSmallScreen, setIsSmallScreen] = useState(false)
  const isNarrow = isSmallScreen && !isPrinting

  if (!items) {
    return (
      <div className="print:hidden">
        <Card>
          <Title />
          <p className="mt-1 text-sm text-slate-400">
            Pick a use case to see what moves its result most.
          </p>
        </Card>
      </div>
    )
  }

  // Bars are drawn as the difference from today's result, which keeps it in the middle
  const rows = items.map(({ key, down, up }) => ({
    name: LABELS[key],
    down,
    up,
    downside: Math.min(down, up) - netValue,
    upside: Math.max(down, up) - netValue,
  }))
  // How far the axis reaches each way. The 1 is for when nothing moves
  const edge = Math.max(...rows.flatMap((row) => [-row.downside, row.upside])) || 1
  const showMoney = (difference) => formatMoney(netValue + difference)

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <Title />
          <p className="mt-1 text-sm text-slate-400 print:mt-0 print:text-xs">
            3-year net benefit if one input is 20% lower or higher.
            {isNarrow && ' Tap a row for its values.'}
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
          <li className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-negative" />
            Downside
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-positive" />
            Upside
          </li>
        </ul>
      </div>

      <div className="mt-6 h-96 print:mt-1 print:h-auto">
        <ResponsiveContainer
          width={isPrinting ? PRINT_CHART_WIDTH : '100%'}
          height={isPrinting ? 200 : '100%'}
          onResize={(width) => setIsSmallScreen(width < 480)}
        >
          <BarChart
            data={rows}
            layout="vertical"
            stackOffset="sign"
            margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          >
            {/* The padding leaves room for the values at the ends of the bars */}
            <XAxis
              type="number"
              domain={[-edge, edge]}
              ticks={[0]}
              interval={0}
              padding={isNarrow ? { left: 4, right: 4 } : { left: 56, right: 56 }}
              tick={AXIS_TEXT}
              tickFormatter={showMoney}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={isPrinting ? 150 : 104}
              interval={0}
              tick={NAME_TEXT}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(255 255 255 / 0.04)', stroke: 'none' }} />
            <Bar
              dataKey="downside"
              stackId="swing"
              fill="var(--color-negative)"
              maxBarSize={24}
              radius={[0, 4, 4, 0]}
              label={!isNarrow && <EndValue showMoney={showMoney} />}
              isAnimationActive={!isPrinting}
              animationDuration={400}
            />
            <Bar
              dataKey="upside"
              stackId="swing"
              fill="var(--color-positive)"
              maxBarSize={24}
              radius={[0, 4, 4, 0]}
              label={!isNarrow && <EndValue showMoney={showMoney} isUpside />}
              isAnimationActive={!isPrinting}
              animationDuration={400}
            />
            <ReferenceLine x={0} stroke="var(--color-slate-400)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* The same numbers as a table, for people using a screen reader */}
      <div className="sr-only">
        <table>
          <caption>3-year net benefit when each input changes by 20%, biggest effect first</caption>
          <thead>
            <tr>
              <th scope="col">Input</th>
              <th scope="col">20% lower</th>
              <th scope="col">20% higher</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td>{formatMoney(row.down)}</td>
                <td>{formatMoney(row.up)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Title() {
  return <h2 className="text-lg font-bold print:text-sm">What moves the result most</h2>
}

// The value just past the end of a bar. Recharts fills in the position and size
function EndValue({ x, y, width, height, index, value, isUpside = false, showMoney }) {
  const difference = Array.isArray(value) ? value[isUpside ? 1 : 0] : value
  if (index === undefined || !Math.round(difference)) return null
  const end = isUpside ? Math.max(x, x + width) + 6 : Math.min(x, x + width) - 6
  return (
    <text
      x={end}
      y={y + height / 2}
      dy="0.35em"
      textAnchor={isUpside ? 'start' : 'end'}
      fill="var(--color-slate-300)"
      fontSize={12}
      fontWeight={600}
    >
      {showMoney(difference)}
    </text>
  )
}

// Recharts fills in "active" and "payload" when the mouse is over a row
function ChartTooltip({ active, payload }) {
  const { formatExactMoney } = useMoney()
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-600 bg-page px-4 py-3 text-sm shadow-xl">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{row.name}</p>
      <ul className="mt-2 space-y-1">
        {[
          ['20% lower', row.down],
          ['20% higher', row.up],
        ].map(([label, result]) => (
          <li key={label} className="flex justify-between gap-6">
            <span className="text-slate-400">{label}</span>
            <span className="font-bold tabular-nums">{formatExactMoney(result)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
