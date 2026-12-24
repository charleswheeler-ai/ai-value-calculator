import { describe, expect, test } from 'vitest'
import { DEFAULT_SCENARIOS, summarise } from '../lib/calc.js'
import { DEFAULT_USE_CASES, INPUT_FIELDS } from '../lib/defaults.js'
import { MAX_NAME_LENGTH } from '../lib/useCases.js'
import { TEMPLATES } from './templates.js'

test('there are 8 templates, each with its own name and id', () => {
  expect(TEMPLATES).toHaveLength(8)
  expect(new Set(TEMPLATES.map((template) => template.name)).size).toBe(8)
  expect(new Set(TEMPLATES.map((template) => template.id)).size).toBe(8)
})

describe.each(TEMPLATES)('$name', (template) => {
  test('has a name that fits, a description and a note', () => {
    expect(template.name.length).toBeLessThanOrEqual(MAX_NAME_LENGTH)
    expect(template.description).toBeTruthy()
    expect(template.why).toBeTruthy()
  })

  test('has the five hints, for real inputs, short enough for one line', () => {
    expect(Object.keys(template.hints)).toEqual([
      'people',
      'hoursSavedPerWeek',
      'qualityBenefitPerYear',
      'otherRunningCostPerYear',
      'implementationCost',
    ])
    for (const [key, hint] of Object.entries(template.hints)) {
      expect(INPUT_FIELDS.map((field) => field.key)).toContain(key)
      expect(hint).toBeTruthy()
      expect(hint.length).toBeLessThanOrEqual(45)
    }
  })

  test.each(INPUT_FIELDS)('$key is within reach of its slider', ({ key, sliderMax, percent }) => {
    expect(template[key]).toBeGreaterThan(0)
    expect(template[key]).toBeLessThanOrEqual(percent ? 1 : sliderMax)
  })
})

test('the first three use the same numbers as the original use cases', () => {
  const numbers = (useCase) => INPUT_FIELDS.map(({ key }) => useCase[key])
  expect(TEMPLATES.slice(0, 3).map(numbers)).toEqual(DEFAULT_USE_CASES.map(numbers))
})

test.each([
  // name, 3-year benefits, 3-year costs, payback month, net benefit in Worst
  ['KYC document review', 1040062.5, 573400, 19, -51645],
  ['Underwriting submission summary', 1159632, 455800, 16, 160034],
  ['Complaints classification', 483225.6, 198600, 14, 69726],
  ['Policy wording Q&A', 621800, 406200, 21, -109232],
  ['Regulatory change monitoring', 684300, 238880, 13, 141552],
])('results for %s', (name, benefits, costs, payback, worstNet) => {
  const template = TEMPLATES.find((item) => item.name === name)
  const result = summarise(template)
  expect(result.totalBenefits).toBeCloseTo(benefits)
  expect(result.totalCosts).toBeCloseTo(costs)
  expect(result.paybackMonths).toBe(payback)
  expect(Math.round(summarise(template, DEFAULT_SCENARIOS.worst).netValue)).toBe(worstNet)
})
