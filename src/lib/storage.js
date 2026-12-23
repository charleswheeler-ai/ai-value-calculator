// Remembers the inputs and settings in this browser, using localStorage.
import { DEFAULT_SETTINGS, DEFAULT_USE_CASES, INPUT_FIELDS, SETTINGS_GROUPS } from './defaults.js'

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

export function loadUseCases(storage) {
  const saved = read(USE_CASES_KEY, storage)
  return DEFAULT_USE_CASES.map((useCase) => mergeSaved(useCase, saved?.[useCase.id], INPUT_FIELDS))
}

// Saves only the numbers. Names and descriptions always come from defaults.js
export function saveUseCases(useCases, storage) {
  const numbers = Object.fromEntries(
    useCases.map((useCase) => [
      useCase.id,
      Object.fromEntries(INPUT_FIELDS.map(({ key }) => [key, useCase[key]])),
    ]),
  )
  write(USE_CASES_KEY, numbers, storage)
}

export function clearSavedUseCases(storage) {
  remove(USE_CASES_KEY, storage)
}

// ---------- Settings ----------

export function loadSettings(storage) {
  const saved = read(SETTINGS_KEY, storage)
  return Object.fromEntries(
    SETTINGS_GROUPS.map(({ key, fields }) => [
      key,
      mergeSaved(DEFAULT_SETTINGS[key], saved?.[key], fields),
    ]),
  )
}

export function saveSettings(settings, storage) {
  write(SETTINGS_KEY, settings, storage)
}

export function clearSavedSettings(storage) {
  remove(SETTINGS_KEY, storage)
}
