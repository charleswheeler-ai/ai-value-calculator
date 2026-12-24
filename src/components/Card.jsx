export default function Card({ children, compact = false }) {
  return (
    <section
      className={`min-w-0 break-inside-avoid rounded-xl border border-line bg-card transition-colors hover:border-slate-600 ${
        compact ? 'p-4 sm:p-6' : 'p-6'
      } print:p-3`}
    >
      {children}
    </section>
  )
}
