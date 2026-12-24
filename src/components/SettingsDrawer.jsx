import { useEffect, useRef } from 'react'
import { SETTINGS_GROUPS } from '../lib/defaults.js'
import { CURRENCIES } from '../lib/format.js'
import InputField from './InputField.jsx'
import PillToggle from './PillToggle.jsx'

const CURRENCY_OPTIONS = Object.entries(CURRENCIES).map(([code, symbol]) => ({
  key: code,
  label: `${code} (${symbol})`,
}))

export default function SettingsDrawer({ isOpen, onClose, settings, onChange, onReset }) {
  const dialog = useRef(null)

  // <dialog> is the browser's own pop-up: it handles Esc and keyboard focus for us
  useEffect(() => {
    if (isOpen && !dialog.current.open) dialog.current.showModal()
    if (!isOpen && dialog.current.open) dialog.current.close()
  }, [isOpen])

  function handleReset() {
    if (
      window.confirm(
        'Reset all settings to their defaults? Your Assumptions values will not change. This cannot be undone.',
      )
    ) {
      onReset()
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="settings-title"
      onClose={onClose}
      // The dimmed page behind counts as the dialog itself, so this means "clicked outside".
      // Using mouse down means letting go of a slider out there doesn't close the drawer
      onMouseDown={(event) => event.target === dialog.current && onClose()}
      className="drawer ml-auto h-dvh max-h-none w-full max-w-md border-l border-line bg-card text-white shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="settings-title" className="text-lg font-bold">Settings</h2>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="-mr-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-page hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto overscroll-contain px-6 py-6">
          <p className="text-sm text-slate-400">
            Worst and Best multiply your Assumptions by these numbers. Base always uses them as they
            are (×1). Adoption never goes above 100%.
          </p>

          {SETTINGS_GROUPS.map((group) => (
            <fieldset key={group.key} className="min-w-0">
              <GroupTitle color={group.color}>{group.title}</GroupTitle>
              <div className="mt-4 space-y-4">
                {group.fields.map((field) => (
                  <InputField
                    key={field.key}
                    field={field}
                    color={group.color}
                    value={settings[group.key][field.key]}
                    onChange={(value) => onChange(group.key, field.key, value)}
                  />
                ))}
              </div>
            </fieldset>
          ))}

          <fieldset className="min-w-0">
            <GroupTitle color="var(--color-slate-300)">Currency</GroupTitle>
            <div className="mt-4">
              <PillToggle
                label="Currency"
                options={CURRENCY_OPTIONS}
                selected={settings.display.currency}
                onChange={(currency) => onChange('display', 'currency', currency)}
              />
              <p className="mt-3 text-xs text-slate-400">
                Values are not converted. Enter assumptions in the chosen currency.
              </p>
            </div>
          </fieldset>
        </div>

        <div className="border-t border-line px-6 py-4">
          <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-lg border border-line bg-page px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            Reset all to defaults
          </button>
        </div>
      </div>
    </dialog>
  )
}

function GroupTitle({ color, children }) {
  return (
    <legend className="flex w-full items-center gap-2 border-b border-line pb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
      {children}
    </legend>
  )
}
