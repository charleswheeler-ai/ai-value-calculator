import { useId, useRef, useState } from 'react'
import { cleanTypedNumber } from '../lib/format.js'
import { useMoney } from '../lib/useMoney.js'

const round = (number, decimals) => Number(number.toFixed(decimals))

// One input: a label, a number box with its unit, and a slider that stays in step.
// hint is an optional line of help underneath
export default function InputField({ field, color, value, onChange, hint }) {
  const id = useId()
  const unit = useMoney().formatUnit(field)
  const [draft, setDraft] = useState(null) // the text being typed, or null when not typing
  const valueBeforeTyping = useRef(value)
  const hasThousands = useRef(false) // true while the commas in the box are for thousands

  // Percentages are stored as 0.8 but shown as 80
  const shown = field.percent ? round(value * 100, 2) : value
  const shownText = shown.toLocaleString('en-US')

  function update(number) {
    const limited = Math.min(round(number, field.whole ? 0 : 2), field.max)
    onChange(field.percent ? limited / 100 : limited)
  }

  function startTyping() {
    valueBeforeTyping.current = value
    hasThousands.current = shownText.includes(',')
    setDraft(shownText)
  }

  function handleTyping(event) {
    let typed = event.target.value
    // Boxes with a limit under 1,000 never need a thousands comma, so there 1,125 is 1.125
    const isSmall = field.max < 1000
    // A comma added after 1,200 may start a decimal, so 1,200, becomes 1200, and then 1200,50
    if (/,.*,$/.test(typed)) {
      if (!hasThousands.current) return // a second decimal comma, as in 2,5, is a slip
      typed = `${typed.replaceAll(',', '')},`
    }
    // Deleting a digit from 75,000 leaves 75,00. It was a thousands comma, so that means 7,500, not 75
    const isPaste = event.nativeEvent.inputType === 'insertFromPaste'
    if (isPaste || !typed.includes(',') || typed.endsWith(',')) hasThousands.current = false
    if (!isSmall && /[1-9]\d{0,2},\d{3}/.test(typed)) hasThousands.current = true
    const comma = isSmall ? '.' : ''
    const text = cleanTypedNumber(isSmall || hasThousands.current ? typed.replaceAll(',', comma) : typed)
    if (text === null) return // ignore letters and minus signs
    // Keep the text exactly as typed, commas included, so the cursor doesn't jump. Over the limit, show the limit
    setDraft(Number(text) > field.max ? String(field.max) : typed)
    if (/\d/.test(text)) update(Number(text))
    else onChange(valueBeforeTyping.current) // an empty box goes back to the old number
  }

  const fill = Math.min((shown / field.sliderMax) * 100, 100)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm text-slate-300">
          {field.label}
        </label>
        <div className="flex w-40 shrink-0 items-center rounded-lg border border-field bg-page pr-2.5 transition-colors focus-within:border-benefit hover:border-slate-400">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-describedby={hint ? `${id}-unit ${id}-hint` : `${id}-unit`}
            value={draft ?? shownText}
            onFocus={startTyping}
            onChange={handleTyping}
            onBlur={() => setDraft(null)}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
            className="w-full min-w-0 bg-transparent py-1.5 pl-2.5 pr-2 text-right text-sm font-semibold tabular-nums outline-none"
          />
          <span id={`${id}-unit`} className="shrink-0 whitespace-nowrap text-xs text-slate-400">
            {unit}
          </span>
        </div>
      </div>
      <input
        type="range"
        aria-label={`${field.label} slider`}
        aria-valuetext={`${shownText} ${unit}`}
        min={0}
        max={field.sliderMax}
        step={field.step}
        value={Math.min(shown, field.sliderMax)}
        onChange={(event) => update(Number(event.target.value))}
        className="slider mt-1"
        style={{ '--slider-color': color, '--slider-fill': `${fill}%` }}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-slate-400">
          {hint}
        </p>
      )}
    </div>
  )
}
