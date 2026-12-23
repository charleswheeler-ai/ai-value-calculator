import Card from './Card.jsx'

export default function KpiTile({ label, value, color = 'text-white' }) {
  return (
    <Card>
      <h2 className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</h2>
      <p className={`mt-3 break-words text-4xl font-bold tracking-tight ${color}`}>{value}</p>
    </Card>
  )
}
