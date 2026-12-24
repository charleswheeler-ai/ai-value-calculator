import { useEffect, useRef, useState } from 'react'
import TemplatePicker from '../components/TemplatePicker.jsx'
import UseCaseCard from '../components/UseCaseCard.jsx'
import { MAX_USE_CASES, MIN_USE_CASES } from '../lib/useCases.js'

const BUTTON =
  'rounded-lg border px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed'

export default function AssumptionsTab({ useCases, onChange, onAdd, onRename, onDelete, onReset }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const heading = useRef(null)
  const list = useRef(null)
  const justAdded = useRef(false)
  const isFull = useCases.length >= MAX_USE_CASES

  // Once a new card is on the page, scroll to it
  useEffect(() => {
    if (!justAdded.current) return
    justAdded.current = false
    const card = list.current.lastElementChild
    card.scrollIntoView({ block: 'start' })
    card.querySelector('button').focus({ preventScroll: true })
  }, [useCases])

  function handleChoose(template) {
    justAdded.current = true
    setIsPickerOpen(false)
    onAdd(template)
  }

  function handleDelete(id) {
    onDelete(id)
    // The button just pressed is gone, so give the keyboard somewhere to continue from
    heading.current.focus({ preventScroll: true })
  }

  function handleReset() {
    const question =
      'Reset to the original three use cases? Their names and numbers go back to the defaults, and any you added are removed. This cannot be undone.'
    if (window.confirm(question)) onReset()
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">
            Assumptions
          </h1>
          <p className="mt-1 text-slate-400">The inputs behind each AI use case. Example data only.</p>
        </div>
        <div className="flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            aria-haspopup="dialog"
            disabled={isFull}
            className={`${BUTTON} border-benefit/50 bg-benefit/25 text-blue-200 enabled:hover:border-benefit enabled:hover:text-white disabled:border-line disabled:bg-card disabled:text-slate-400`}
          >
            {isFull ? `Maximum of ${MAX_USE_CASES} reached` : 'Add use case'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`${BUTTON} border-line bg-card text-slate-300 hover:border-slate-600 hover:text-white`}
          >
            Reset to defaults
          </button>
        </div>
      </div>

      <div ref={list} className="mt-8 grid gap-6 *:scroll-mt-28 xl:grid-cols-3">
        {useCases.map((useCase) => (
          <UseCaseCard
            key={useCase.id}
            useCase={useCase}
            onChange={(key, value) => onChange(useCase.id, key, value)}
            onRename={(name) => onRename(useCase.id, name)}
            onDelete={() => handleDelete(useCase.id)}
            canDelete={useCases.length > MIN_USE_CASES}
          />
        ))}
      </div>

      <TemplatePicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onChoose={handleChoose}
      />
    </>
  )
}
