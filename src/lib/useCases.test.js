import { describe, expect, test } from 'vitest'
import { DEFAULT_USE_CASES } from './defaults.js'
import { addUseCase, getDetails, removeUseCase, renameUseCase } from './useCases.js'

const names = (useCases) => useCases.map((useCase) => useCase.name)
const ids = (useCases) => useCases.map((useCase) => useCase.id)

describe('addUseCase', () => {
  test('adds to the end and leaves the original list alone', () => {
    const list = addUseCase(DEFAULT_USE_CASES)
    expect(list).toHaveLength(4)
    expect(list[3].name).toBe('New use case')
    expect(DEFAULT_USE_CASES).toHaveLength(3)
  })

  test('gives every new one its own name and id, even after a delete', () => {
    let list = addUseCase(addUseCase(addUseCase(DEFAULT_USE_CASES)))
    expect(names(list).slice(3)).toEqual(['New use case', 'New use case 2', 'New use case 3'])
    list = addUseCase(removeUseCase(list, list[4].id))
    expect(new Set(ids(list)).size).toBe(6)
    expect(new Set(names(list)).size).toBe(6)
  })

  test('stops at 8', () => {
    let list = DEFAULT_USE_CASES
    for (let i = 0; i < 10; i++) list = addUseCase(list)
    expect(list).toHaveLength(8)
  })
})

describe('removeUseCase', () => {
  test('removes only the chosen one', () => {
    expect(ids(removeUseCase(DEFAULT_USE_CASES, 'claims'))).toEqual(['fpa', 'contact-centre'])
  })

  test('never removes the last one', () => {
    const one = [DEFAULT_USE_CASES[0]]
    expect(removeUseCase(one, 'fpa')).toEqual(one)
  })
})

describe('renameUseCase', () => {
  const rename = (name) => renameUseCase(DEFAULT_USE_CASES, 'claims', name)[1].name

  test('changes the name and nothing else', () => {
    const list = renameUseCase(DEFAULT_USE_CASES, 'claims', 'Invoice matching')
    expect(names(list)).toEqual(['FP&A and Reporting', 'Invoice matching', 'Contact centre agent assist'])
    expect(list[1].people).toBe(60)
  })

  test('tidies spaces, ignores an empty name, and stops at 40 characters', () => {
    expect(rename('  Invoice   matching ')).toBe('Invoice matching')
    expect(rename('   ')).toBe('Claims triage')
    expect(rename('x'.repeat(60))).toBe('x'.repeat(40))
  })
})

describe('getDetails', () => {
  test('original names keep their short name and description', () => {
    expect(getDetails(DEFAULT_USE_CASES[0])).toEqual({
      shortName: 'FP&A',
      description: 'Variance analysis and commentary',
    })
  })

  test('renamed and new ones use their own name', () => {
    const [renamed] = renameUseCase(DEFAULT_USE_CASES, 'fpa', 'Budgeting')
    expect(getDetails(renamed)).toEqual({ shortName: 'Budgeting', description: '' })
    expect(getDetails(addUseCase([])[0])).toEqual({ shortName: 'New use case', description: '' })
  })
})
