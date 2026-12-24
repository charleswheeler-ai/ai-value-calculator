import { useEffect, useRef, useState } from 'react'
import { MAX_NAME_LENGTH } from '../lib/useCases.js'
import Icon from './Icon.jsx'

const PENCIL = 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4'
const BIN = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'

// The top of a use case card: click the name to rename it, or the bin to delete it
export default function UseCaseTitle({ name, onRename, onDelete, canDelete }) {
  const [mode, setMode] = useState('view') // or 'rename' or 'delete'
  const nameButton = useRef(null)
  const binButton = useRef(null)
  const returnFocusTo = useRef(null)

  // After Enter, Esc or Cancel, keyboard users go back to the button they started from
  useEffect(() => {
    if (mode !== 'view') return
    returnFocusTo.current?.current?.focus()
    returnFocusTo.current = null
  }, [mode])

  function close(button = null) {
    returnFocusTo.current = button
    setMode('view')
  }

  function handleRenameKey(event) {
    if (event.key === 'Enter') {
      event.preventDefault() // or the same key press would click the name and reopen the box
      onRename(event.currentTarget.value)
      close(nameButton)
    }
    if (event.key === 'Escape') close(nameButton)
  }

  // Clicking away also saves. Ignored if Enter or Esc has already closed the box
  function handleRenameBlur(event) {
    if (returnFocusTo.current) return
    onRename(event.currentTarget.value)
    close()
  }

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 text-lg font-bold">
          {mode === 'rename' ? (
            <input
              type="text"
              aria-label="Use case name"
              autoComplete="off"
              autoFocus
              defaultValue={name}
              maxLength={MAX_NAME_LENGTH}
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={handleRenameKey}
              onBlur={handleRenameBlur}
              className="-my-1 -ml-2 w-full rounded-lg border border-field bg-page px-2 py-0.5 outline-none focus:border-benefit"
            />
          ) : (
            <button
              ref={nameButton}
              type="button"
              title="Rename"
              onClick={() => setMode('rename')}
              className="group rounded text-left wrap-anywhere"
            >
              {name}
              <Icon
                path={PENCIL}
                className="ml-2 inline print:hidden size-3.5 text-slate-400 transition-colors group-hover:text-white"
              />
            </button>
          )}
        </h2>
        <button
          ref={binButton}
          type="button"
          aria-label={`Delete ${name}`}
          title={canDelete ? 'Delete' : 'You need at least one use case'}
          disabled={!canDelete}
          onClick={() => setMode('delete')}
          className="-m-1.5 shrink-0 rounded-lg p-2 print:hidden text-slate-400 transition-colors enabled:hover:bg-white/5 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon path={BIN} className="size-4" />
        </button>
      </div>

      {mode === 'delete' && canDelete && (
        <div
          role="group"
          aria-label={`Delete ${name}?`}
          onKeyDown={(event) => event.key === 'Escape' && close(binButton)}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 print:hidden rounded-lg border border-negative/50 bg-negative/10 p-3"
        >
          <p className="text-sm font-semibold">Delete this use case?</p>
          <div className="flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => close(binButton)}
              className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </>
  )
}
