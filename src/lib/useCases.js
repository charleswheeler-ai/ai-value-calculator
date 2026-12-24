// The rules for adding, removing and renaming use cases.
// Each function returns a new list and leaves the original alone.
import { DEFAULT_USE_CASES, NEW_USE_CASE } from './defaults.js'

export const MIN_USE_CASES = 1
export const MAX_USE_CASES = 8
export const MAX_NAME_LENGTH = 40

// The first of "x", "x 2", "x 3"... that isn't taken
function firstFree(text, separator, taken) {
  let candidate = text
  for (let n = 2; taken.includes(candidate); n++) candidate = `${text}${separator}${n}`
  return candidate
}

export function addUseCase(useCases) {
  if (useCases.length >= MAX_USE_CASES) return useCases
  const id = firstFree('custom', '-', useCases.map((useCase) => useCase.id))
  const name = firstFree(NEW_USE_CASE.name, ' ', useCases.map((useCase) => useCase.name))
  return [...useCases, { ...NEW_USE_CASE, id, name }]
}

export function removeUseCase(useCases, id) {
  if (useCases.length <= MIN_USE_CASES) return useCases
  return useCases.filter((useCase) => useCase.id !== id)
}

// Tidies spaces and limits the length
export function cleanName(name) {
  return name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH).trim()
}

// An empty name is ignored, so the old one stays
export function renameUseCase(useCases, id, newName) {
  const name = cleanName(newName)
  if (!name) return useCases
  return useCases.map((useCase) => (useCase.id === id ? { ...useCase, name } : useCase))
}

// The short name and description only fit the original names,
// so a renamed use case shows its new name and no description
export function getDetails({ id, name }) {
  const original = DEFAULT_USE_CASES.find((useCase) => useCase.id === id && useCase.name === name)
  return { shortName: original?.shortName ?? name, description: original?.description ?? '' }
}
