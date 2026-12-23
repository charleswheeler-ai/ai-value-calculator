// Remembers the inputs in this browser, using localStorage.
import { DEFAULT_USE_CASES, INPUT_FIELDS } from './defaults.js'

const STORAGE_KEY = 'ai-value-calculator:use-cases'

function isValid(value, field) {
  const max = field.percent ? field.max / 100 : field.max
  return Number.isFinite(value) && value >= 0 && value <= max
}

// Starts from the defaults and copies in every saved value that makes sense
export function loadUseCases(storage) {
  let saved = null
  try {
    saved = JSON.parse((storage ?? window.localStorage).getItem(STORAGE_KEY))
  } catch {
    // Nothing readable was saved, so the defaults are used
  }

  return DEFAULT_USE_CASES.map((useCase) => {
    const result = { ...useCase }
    for (const field of INPUT_FIELDS) {
      const value = saved?.[useCase.id]?.[field.key]
      if (isValid(value, field)) result[field.key] = value
    }
    return result
  })
}

// Saves only the numbers. Names and descriptions always come from defaults.js
export function saveUseCases(useCases, storage) {
  const numbers = Object.fromEntries(
    useCases.map((useCase) => [
      useCase.id,
      Object.fromEntries(INPUT_FIELDS.map(({ key }) => [key, useCase[key]])),
    ]),
  )
  try {
    ;(storage ?? window.localStorage).setItem(STORAGE_KEY, JSON.stringify(numbers))
  } catch {
    // Some private browsing modes block saving. The app still works without it
  }
}

export function clearSavedUseCases(storage) {
  try {
    ;(storage ?? window.localStorage).removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear if storage is blocked
  }
}
