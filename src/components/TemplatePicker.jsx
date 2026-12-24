import { useEffect, useRef } from 'react'
import { TEMPLATES } from '../data/templates.js'

const OPTION =
  'flex flex-col rounded-lg border border-line bg-page p-4 text-left transition-colors hover:border-benefit hover:bg-benefit/10'

// The window behind "Add use case". onChoose gets a template, or nothing for Blank
export default function TemplatePicker({ isOpen, onClose, onChoose }) {
  const dialog = useRef(null)

  // <dialog> is the browser's own pop-up: it handles Esc and keyboard focus for us
  useEffect(() => {
    if (isOpen && !dialog.current.open) dialog.current.showModal()
    if (!isOpen && dialog.current.open) dialog.current.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="picker-title"
      onClose={onClose}
      // The dimmed page behind counts as the dialog itself, so this means "clicked outside"
      onMouseDown={(event) => event.target === dialog.current && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-xl border border-line bg-card text-white shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div>
            <h2 id="picker-title" className="text-lg font-bold">Add a use case</h2>
            <p className="mt-1 text-sm text-slate-400">
              Pick a starting point, then edit anything. All numbers are fictional and illustrative only.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mr-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-page hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="grid gap-3 overflow-y-auto overscroll-contain p-6 sm:grid-cols-2">
          <button type="button" onClick={() => onChoose()} className={`${OPTION} sm:col-span-2`}>
            <span className="font-semibold">Blank</span>
            <span className="mt-1 text-sm text-slate-300">
              A new use case with general example numbers to replace
            </span>
          </button>

          {TEMPLATES.map((template) => (
            <button
              key={template.name}
              type="button"
              onClick={() => onChoose(template)}
              className={OPTION}
            >
              <span className="font-semibold">{template.name}</span>
              <span className="mt-1 text-sm text-slate-300">{template.description}</span>
              <span className="mt-3 text-xs leading-relaxed text-slate-400">
                <span className="font-semibold text-slate-300">Why these numbers: </span>
                {template.why}
              </span>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}
