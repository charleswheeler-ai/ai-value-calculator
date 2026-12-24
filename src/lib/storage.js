// Remembers the inputs and settings in this browser, using localStorage.
import {
  DEFAULT_SETTINGS,
  DEFAULT_USE_CASES,
  INPUT_FIELDS,
  NEW_USE_CASE,
  SETTINGS_GROUPS,
} from './defaults.js'
import { CURRENCIES } from './format.js'
import { MAX_USE_CASES, cleanName } from './useCases.js'

const USE_CASES_KEY = 'ai-value-calculator:use-cases'
const SETTINGS_KEY = 'ai-value-calculator:settings'

// Some private browsing modes block storage. The app still works without it,
// so these three simply carry on if something goes wrong.
function read(key, storage) {
  try {
    return JSON.parse((storage ?? window.localStorage).getItem(key))
  } catch {
    return null
  }
}

function write(key, value, storage) {
  try {
    ;(storage ?? window.localStorage).setItem(key, JSON.stringify(value))
  } catch {
    // Not saved
  }
}

function remove(key, storage) {
  try {
    ;(storage ?? window.localStorage).removeItem(key)
  } catch {
    // Nothing to remove
  }
}

function isValid(value, field) {
  const max = field.percent ? field.max / 100 : field.max
  return Number.isFinite(value) && value >= 0 && value <= max
}

// Starts from the defaults and copies in every saved value that makes sense
function mergeSaved(defaults, saved, fields) {
  const result = { ...defaults }
  for (const field of fields) {
    if (isValid(saved?.[field.key], field)) result[field.key] = saved[field.key]
  }
  return result
}

// ---------- Assumptions ----------

// There are two saved formats:
//   v1:  { fpa: { people: 25, ... }, claims: { ... } }   the original three, numbers only
//   now: [{ id: 'fpa', name: '...', people: 25, ... }]   any list, with names
export function loadUseCases(storage) {
  const saved = read(USE_CASES_KEY, storage)

  if (Array.isArray(saved)) {
    const useCases = readList(saved)
    return useCases.length > 0 ? useCases : DEFAULT_USE_CASES
  }

  return DEFAULT_USE_CASES.map((useCase) => mergeSaved(useCase, saved?.[useCase.id], INPUT_FIELDS))
}

// Skips anything without an id and a name, and any repeated id
function readList(saved) {
  const useCases = []
  for (const item of saved) {
    const { id, name } = item ?? {}
    if (typeof id !== 'string' || !id || typeof name !== 'string' || !cleanName(name)) continue
    if (useCases.some((useCase) => useCase.id === id)) continue
    const original = DEFAULT_USE_CASES.find((useCase) => useCase.id === id) ?? NEW_USE_CASE
    // Lists saved before hints existed have no templateId, so the original three use their own
    const templateId = typeof item.templateId === 'string' ? item.templateId : original.templateId
    useCases.push({
      ...mergeSaved(original, item, INPUT_FIELDS),
      id,
      name: cleanName(name),
      templateId,
    })
  }
  return useCases.slice(0, MAX_USE_CASES)
}

export function saveUseCases(useCases, storage) {
  const keys = ['id', 'name', 'templateId', ...INPUT_FIELDS.map((field) => field.key)]
  const list = useCases.map((useCase) =>
    Object.fromEntries(keys.map((key) => [key, useCase[key]])),
  )
  write(USE_CASES_KEY, list, storage)
}

export function clearSavedUseCases(storage) {
  remove(USE_CASES_KEY, storage)
}

// ---------- Settings ----------

export function loadSettings(storage) {
  const saved = read(SETTINGS_KEY, storage)
  const numbers = Object.fromEntries(
    SETTINGS_GROUPS.map(({ key, fields }) => [
      key,
      mergeSaved(DEFAULT_SETTINGS[key], saved?.[key], fields),
    ]),
  )
  const currency = saved?.display?.currency
  const isKnown = Object.keys(CURRENCIES).includes(currency)
  return { ...numbers, display: isKnown ? { currency } : DEFAULT_SETTINGS.display }
}

export function saveSettings(settings, storage) {
  write(SETTINGS_KEY, settings, storage)
}

export function clearSavedSettings(storage) {
  remove(SETTINGS_KEY, storage)
}
