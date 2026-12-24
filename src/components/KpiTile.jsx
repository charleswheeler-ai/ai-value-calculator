import Card from './Card.jsx'

export default function KpiTile({ label, value, color = 'text-white' }) {
  return (
    <Card compact>
      {/* mt-auto keeps the numbers level when a label wraps onto two lines */}
      <div className="flex h-full flex-col">
        <h2 className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</h2>
        <p className={`mt-auto break-words pt-2 text-2xl font-bold tracking-tight sm:pt-3 sm:text-4xl xl:text-3xl print:pt-1 print:text-xl ${color}`}>
          {value}
        </p>
      </div>
    </Card>
  )
}
