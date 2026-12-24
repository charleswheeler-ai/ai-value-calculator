import { describe, expect, test } from 'vitest'
import { DEFAULT_SCENARIOS } from './calc.js'
import { buildCsv, isoDate } from './csv.js'
import { DEFAULT_USE_CASES, NEW_USE_CASE } from './defaults.js'

const build = (changes = {}) =>
  buildCsv({
    useCases: DEFAULT_USE_CASES,
    scenario: 'Base',
    multipliers: DEFAULT_SCENARIOS.base,
    workingWeeks: 46,
    discountRate: 0.1,
    currency: 'USD',
    date: '2026-12-24',
    ...changes,
  })
const lines = (changes) => build(changes).split('\r\n')
const results = (changes) => lines(changes).slice(lines(changes).indexOf('Results') + 2, -1)

describe('buildCsv', () => {
  test('the original three use cases in Base', () => {
    expect(lines()).toEqual([
      'Scenario,Base,Discount rate (%),10,Currency,USD,Date,2026-12-24',
      '',
      'Inputs',
      'Use case,People,Hours saved per person per week,Target adoption (%),Year 1 ramp-up (% of target),Loaded hourly cost (per hr),Quality benefit (per yr),Licence per user (per mo),Other running costs (per yr),Implementation (one-off)',
      'FP&A and Reporting,25,4,80,50,75,50000,40,15000,120000',
      'Claims triage,60,4,70,50,45,120000,60,40000,250000',
      'Contact centre agent assist,150,2.5,75,60,32,150000,50,80000,320000',
      '',
      'Results',
      'Use case,Year 0 net,Year 1 net,Year 2 net,Year 3 net,3-year total,ROI (%),NPV,Payback (months)',
      'FP&A and Reporting,-120000,136000,299000,299000,614000,305.47,475386.93,11',
      'Claims triage,-250000,150680,384560,384560,669800,134.07,493725.62,16',
      'Contact centre agent assist,-320000,168400,394000,394000,636400,76.67,454728.78,17',
      'Portfolio,-690000,455080,1077560,1077560,1920200,125.45,1423841.32,15',
      '',
    ])
  })

  test('Worst changes the results but not the inputs. Never paying back is blank', () => {
    const worst = { scenario: 'Worst', multipliers: DEFAULT_SCENARIOS.worst }
    expect(lines(worst)[0]).toContain('Scenario,Worst,')
    expect(lines(worst).slice(1, 7)).toEqual(lines().slice(1, 7))
    expect(results(worst)).toEqual([
      'FP&A and Reporting,-144000,64880,162160,162160,245200,101.66,170831.56,18',
      'Claims triage,-300000,45532.8,190905.6,190905.6,127344,21.24,42596.88,28',
      'Contact centre agent assist,-384000,7104,147840,147840,-81216,-8.15,-144285.62,',
      'Portfolio,-828000,117516.8,500905.6,500905.6,291328,15.86,69142.82,30',
    ])
  })

  test('discount rate, currency and working weeks come from Settings', () => {
    const csv = build({ discountRate: 0.0825, currency: 'GBP', workingWeeks: 40 })
    expect(csv).toContain('Discount rate (%),8.25,Currency,GBP')
    expect(csv).not.toMatch(/[$£€]/)
    // FP&A at 40 weeks: 25 x 4 x 40 x 80% x $75 + 50,000 - 27,000 = 263,000 in Year 2
    expect(csv).toContain('FP&A and Reporting,-120000,118000,263000,263000,524000')
  })

  test('awkward names are quoted, and cannot run as formulas', () => {
    const named = (name) => results({ useCases: [{ ...NEW_USE_CASE, id: 'x', name }] })[0]
    expect(named('Claims, "motor"')).toMatch(/^"Claims, ""motor""",-120000,/)
    expect(named('=1+1')).toMatch(/^'=1\+1,-120000,/)
    expect(named('@home')).toMatch(/^'@home,/)
  })

  test('no costs gives a blank ROI, no benefit a blank payback, and never NaN', () => {
    const zero = Object.fromEntries(Object.keys(NEW_USE_CASE).map((key) => [key, 0]))
    expect(results({ useCases: [{ ...zero, name: 'Empty' }] })).toEqual([
      'Empty,0,0,0,0,0,,0,',
      'Portfolio,0,0,0,0,0,,0,',
    ])
  })

  test.each([1, 8])('%i use cases, plus the portfolio', (count) => {
    const useCases = Array.from({ length: count }, (_, i) => ({ ...NEW_USE_CASE, name: `Number ${i}` }))
    const rows = results({ useCases })
    expect(rows).toHaveLength(count + 1)
    expect(rows.every((row) => row.split(',').length === 9)).toBe(true)
  })
})

test('isoDate uses the local date', () => {
  expect(isoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})
