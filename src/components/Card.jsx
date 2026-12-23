export default function Card({ children }) {
  return (
    <section className="rounded-xl border border-line bg-card p-6 transition-colors hover:border-slate-600">
      {children}
    </section>
  )
}
