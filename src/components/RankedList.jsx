import { formatPayback, formatRoi } from '../lib/format.js'
import { useMoney } from '../lib/useMoney.js'
import Card from './Card.jsx'
import Icon from './Icon.jsx'

// On small screens NPV, ROI and payback drop below the bar. From "lg" up, it's one row of columns
const COLUMNS =
  'grid grid-cols-[1.25rem_1fr_auto_1rem] items-center gap-x-4 gap-y-2 lg:grid-cols-[1.25rem_minmax(8rem,14rem)_4.5rem_1fr_4.5rem_4.5rem_5.5rem_1rem]'
const HEADING = 'text-xs font-medium uppercase tracking-wider text-slate-400'

export default function RankedList({ ranked, onSelect }) {
  const { formatMoney } = useMoney()

  // The scale always includes zero, so negative bars can point left from it
  const values = ranked.map((item) => item.netValue)
  const lowest = Math.min(0, ...values)
  const range = Math.max(0, ...values) - lowest || 1
  const zeroAt = (-lowest / range) * 100

  return (
    <Card>
      <h2 className="text-lg font-bold">Use cases ranked</h2>
      <p className="mt-1 text-sm text-slate-400">By 3-year net benefit. Select one to see its details.</p>

      <div aria-hidden="true" className={`${COLUMNS} mt-6 hidden border-b border-line pb-2 lg:grid ${HEADING}`}>
        <span />
        <span>Use case</span>
        <span className="col-span-2 flex items-center gap-1.5">
          Net benefit
          <Icon path="M12 5v14M6 13l6 6 6-6" className="size-3" />
        </span>
        <span className="text-right">NPV</span>
        <span className="text-right">ROI</span>
        <span className="text-right">Payback</span>
        <span />
      </div>

      <ol className="mt-4 lg:mt-0">
        {ranked.map((item, i) => {
          const isNegative = item.netValue < 0
          const width = (Math.abs(item.netValue) / range) * 100
          return (
            <li
              key={item.id}
              className={`${COLUMNS} group relative border-b border-line py-4 transition-colors last:border-0 hover:bg-white/[0.03]`}
            >
              <span className="text-sm text-slate-400">{i + 1}</span>
              {/* The button's invisible "after" layer covers the row, so all of it is clickable */}
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className="text-left font-semibold wrap-anywhere outline-none after:absolute after:inset-0 after:z-10 after:rounded focus-visible:after:outline-2 focus-visible:after:outline-benefit"
              >
                {item.name}
              </button>
              <span className="text-right font-bold tabular-nums lg:text-left">
                <span className="sr-only">Net benefit </span>
                {formatMoney(item.netValue)}
              </span>

              <Icon
                path="M9 6l6 6-6 6"
                className="size-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white lg:order-last"
              />

              <span className="relative col-span-4 h-6 rounded bg-page lg:col-span-1">
                <span
                  className={`absolute inset-y-0 opacity-80 transition-all duration-300 group-hover:opacity-100 ${
                    isNegative ? 'rounded-l bg-negative' : 'rounded-r bg-positive'
                  }`}
                  style={{ left: `${isNegative ? zeroAt - width : zeroAt}%`, width: `${width}%` }}
                />
                {lowest < 0 && (
                  <span className="absolute -inset-y-1 w-px bg-slate-400" style={{ left: `${zeroAt}%` }} />
                )}
              </span>

              <span className="col-span-4 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums lg:contents">
                <span className="lg:text-right">
                  <span className="text-slate-400 lg:sr-only">NPV </span>
                  {formatMoney(item.npv)}
                </span>
                <span className="lg:text-right">
                  <span className="text-slate-400 lg:sr-only">ROI </span>
                  {formatRoi(item.roi)}
                </span>
                <span className="lg:text-right">
                  <span className="text-slate-400 lg:sr-only">Payback </span>
                  {formatPayback(item)}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
