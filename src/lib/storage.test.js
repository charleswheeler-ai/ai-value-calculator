import { describe, expect, test } from 'vitest'
import { DEFAULT_SCENARIOS, summarise } from './calc.js'
import { DEFAULT_SETTINGS, DEFAULT_USE_CASES, NEW_USE_CASE } from './defaults.js'
import {
  clearSavedSettings,
  clearSavedUseCases,
  loadSettings,
  loadUseCases,
  saveSettings,
  saveUseCases,
} from './storage.js'
import { addUseCase, removeUseCase, renameUseCase } from './useCases.js'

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

  test('a list with added, renamed and removed use cases is saved and loaded', () => {
    const storage = fakeStorage()
    let list = removeUseCase(addUseCase(DEFAULT_USE_CASES), 'contact-centre')
    list = renameUseCase(list, 'claims', 'Invoice matching')
    saveUseCases(list, storage)
    expect(loadUseCases(storage)).toEqual(list)
  })

  test('data saved by v1 still loads, and survives being saved in the new format', () => {
    // Exactly what v1.0 stored: no names, and one entry per original use case
    const v1 =
      '{"fpa":{"people":13,"hoursSavedPerWeek":2.75,"targetAdoption":0.57,"year1Ramp":0.5,"loadedHourlyCost":75,"qualityBenefitPerYear":50000,"licencePerUserPerMonth":40,"otherRunningCostPerYear":15000,"implementationCost":2500000},"claims":{"people":77,"hoursSavedPerWeek":4,"targetAdoption":0.7,"year1Ramp":0.5,"loadedHourlyCost":45,"qualityBenefitPerYear":120000,"licencePerUserPerMonth":60,"otherRunningCostPerYear":40000,"implementationCost":250000},"contact-centre":{"people":150,"hoursSavedPerWeek":2.5,"targetAdoption":0.75,"year1Ramp":0.6,"loadedHourlyCost":32,"qualityBenefitPerYear":150000,"licencePerUserPerMonth":50,"otherRunningCostPerYear":80000,"implementationCost":320000}}'
    const storage = fakeStorage(v1)
    const loaded = loadUseCases(storage)
    expect(loaded.map((u) => u.name)).toEqual(DEFAULT_USE_CASES.map((u) => u.name))
    expect(loaded[0]).toMatchObject({ people: 13, targetAdoption: 0.57, implementationCost: 2500000 })
    expect(loaded[1].people).toBe(77)
    saveUseCases(loaded, storage)
    expect(loadUseCases(storage)).toEqual(loaded)
  })

  test('remembers which template a use case came from', () => {
    const storage = fakeStorage()
    saveUseCases(addUseCase(DEFAULT_USE_CASES, { ...NEW_USE_CASE, id: 'kyc', name: 'KYC' }), storage)
    expect(loadUseCases(storage).map((u) => u.templateId)).toEqual(['fpa', 'claims', 'contact-centre', 'kyc'])
  })

  test('lists saved before hints existed: the original three still get theirs', () => {
    const saved = [{ id: 'claims', name: 'Motor claims' }, { id: 'custom', name: 'Mine' }, { id: 'fpa', name: 'X', templateId: 5 }]
    const loaded = loadUseCases(fakeStorage(JSON.stringify(saved)))
    expect(loaded.map((u) => u.templateId)).toEqual(['claims', undefined, 'fpa'])
  })

  test('skips damaged entries in a list, and never loads more than 8', () => {
    const good = { id: 'custom', name: 'Good', people: 5, hoursSavedPerWeek: 'x' }
    const saved = [null, 7, {}, { id: 'a' }, { id: 'b', name: '  ' }, good, { ...good, name: 'Repeat' }]
    const loaded = loadUseCases(fakeStorage(JSON.stringify(saved)))
    expect(loaded).toEqual([{ ...NEW_USE_CASE, id: 'custom', name: 'Good', people: 5 }])

    const many = Array.from({ length: 12 }, (_, i) => ({ id: `u${i}`, name: `Use case ${i}` }))
    expect(loadUseCases(fakeStorage(JSON.stringify(many)))).toHaveLength(8)
    expect(loadUseCases(fakeStorage('[null]'))).toEqual(DEFAULT_USE_CASES)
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
      discounting: { discountRate: 0.1 },
      display: { currency: 'USD' },
    })
  })

  test('the currency is saved, and anything unknown becomes USD', () => {
    const load = (currency) => {
      const storage = fakeStorage()
      saveSettings({ ...DEFAULT_SETTINGS, display: { currency } }, storage)
      return loadSettings(storage).display.currency
    }
    expect(['USD', 'GBP', 'EUR'].map(load)).toEqual(['USD', 'GBP', 'EUR'])
    expect(['JPY', 'toString', 5, null].map(load)).toEqual(['USD', 'USD', 'USD', 'USD'])
  })

  test('the discount rate is saved, and must be between 0% and 25%', () => {
    const load = (discountRate) => {
      const storage = fakeStorage()
      saveSettings({ ...DEFAULT_SETTINGS, discounting: { discountRate } }, storage)
      return loadSettings(storage).discounting.discountRate
    }
    expect([0, 0.08, 0.25].map(load)).toEqual([0, 0.08, 0.25])
    expect([-0.01, 0.26, 'x'].map(load)).toEqual([0.1, 0.1, 0.1])
  })

  test('settings saved before the discount rate and currency existed still load', () => {
    const old = { worst: { hours: 0.5, adoption: 0.8, costs: 1.2 }, best: DEFAULT_SETTINGS.best, time: { workingWeeks: 40 } }
    expect(loadSettings(fakeStorage(JSON.stringify(old)))).toEqual({
      ...old,
      discounting: { discountRate: 0.1 },
      display: { currency: 'USD' },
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
