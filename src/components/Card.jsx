export default function Card({ children, compact = false }) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-line bg-card transition-colors hover:border-slate-600 ${
        compact ? 'p-4 sm:p-6' : 'p-6'
      }`}
    >
      {children}
    </section>
  )
}
