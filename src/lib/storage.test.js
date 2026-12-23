import { describe, expect, test } from 'vitest'
import { DEFAULT_SCENARIOS, summarise } from './calc.js'
import { DEFAULT_SETTINGS, DEFAULT_USE_CASES } from './defaults.js'
import {
  clearSavedSettings,
  clearSavedUseCases,
  loadSettings,
  loadUseCases,
  saveSettings,
  saveUseCases,
} from './storage.js'

// A stand-in for the browser's localStorage. It returns "text" until something is saved
function fakeStorage(text = null) {
  return {
    getItem: () => text,
    setItem: (key, value) => (text = value),
    removeItem: () => (text = null),
  }
}

describe('saving and loading', () => {
  test('uses the defaults when nothing is saved', () => {
    expect(loadUseCases(fakeStorage())).toEqual(DEFAULT_USE_CASES)
  })

  test('a changed value is saved, loaded, then cleared', () => {
    const storage = fakeStorage()
    const changed = DEFAULT_USE_CASES.map((u) => (u.id === 'claims' ? { ...u, people: 99 } : u))
    saveUseCases(changed, storage)
    expect(loadUseCases(storage)).toEqual(changed)
    clearSavedUseCases(storage)
    expect(loadUseCases(storage)).toEqual(DEFAULT_USE_CASES)
  })

  test.each(['not json', 'null', '[]', '5', '{"fpa":null}'])('damaged data (%s) gives the defaults', (text) => {
    expect(loadUseCases(fakeStorage(text))).toEqual(DEFAULT_USE_CASES)
  })

  test('keeps good values and ignores bad ones', () => {
    const saved = { fpa: { people: 30, hoursSavedPerWeek: -1, targetAdoption: 80, year1Ramp: 'x' } }
    const [fpa] = loadUseCases(fakeStorage(JSON.stringify(saved)))
    expect(fpa).toEqual({ ...DEFAULT_USE_CASES[0], people: 30 })
  })

  test('does not crash when the browser blocks storage', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    const storage = { getItem: blocked, setItem: blocked, removeItem: blocked }
    expect(loadUseCases(storage)).toEqual(DEFAULT_USE_CASES)
    expect(() => saveUseCases(DEFAULT_USE_CASES, storage)).not.toThrow()
    expect(() => clearSavedUseCases(storage)).not.toThrow()
  })
})

describe('the default use cases tell a varied story', () => {
  test.each([
    // id, 3-year benefits, 3-year costs, ROI, payback month
    ['fpa', 815000, 201000, 3.055, 11],
    ['claims', 1169400, 499600, 1.341, 16],
    ['contact-centre', 1466400, 830000, 0.767, 17],
  ])('%s', (id, benefits, costs, roi, payback) => {
    const result = summarise(DEFAULT_USE_CASES.find((u) => u.id === id))
    expect(result.totalBenefits).toBeCloseTo(benefits)
    expect(result.totalCosts).toBeCloseTo(costs)
    expect(result.roi).toBeCloseTo(roi, 3)
    expect(result.paybackMonths).toBe(payback)
  })

  test('all pay back within 18 months in Base, but Worst still shows some risk', () => {
    const paybacks = (scenario) => DEFAULT_USE_CASES.map((u) => summarise(u, scenario).paybackMonths)
    paybacks(DEFAULT_SCENARIOS.base).forEach((months) => expect(months).toBeLessThanOrEqual(18))
    // null means it never pays back within 3 years
    expect(paybacks(DEFAULT_SCENARIOS.worst)).toEqual([18, 28, null])
  })
})

describe('settings', () => {
  test('start at the CLAUDE.md values', () => {
    expect(loadSettings(fakeStorage())).toEqual({
      worst: { hours: 0.7, adoption: 0.8, costs: 1.2 },
      best: { hours: 1.2, adoption: 1.1, costs: 0.9 },
      time: { workingWeeks: 46 },
    })
  })

  test('a changed value is saved, loaded, then cleared', () => {
    const storage = fakeStorage()
    const changed = { ...DEFAULT_SETTINGS, time: { workingWeeks: 40 } }
    saveSettings(changed, storage)
    expect(loadSettings(storage)).toEqual(changed)
    clearSavedSettings(storage)
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS)
  })

  test('damaged or impossible values fall back to the defaults', () => {
    expect(loadSettings(fakeStorage('not json'))).toEqual(DEFAULT_SETTINGS)
    const saved = { worst: { hours: 0.5, costs: 99 }, best: null, time: { workingWeeks: 60 } }
    expect(loadSettings(fakeStorage(JSON.stringify(saved)))).toEqual({
      ...DEFAULT_SETTINGS,
      worst: { ...DEFAULT_SETTINGS.worst, hours: 0.5 },
    })
  })
})
