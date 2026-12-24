import { describe, expect, test } from 'vitest'
import {
  DEFAULT_SCENARIOS,
  DISCOUNT_RATE,
  WORKING_WEEKS,
  adoption,
  applyScenario,
  benefit,
  hoursSaved,
  labourSaving,
  net,
  npv,
  paybackMonths,
  rankUseCases,
  runningCost,
  runningTotals,
  sensitivity,
  summarise,
  summarisePortfolio,
  threeYearRoi,
} from './calc.js'
import { DEFAULT_USE_CASES, NEW_USE_CASE } from './defaults.js'

// The main example. The sums in the comments can be typed straight into Excel.
const example = {
  people: 50,
  hoursSavedPerWeek: 3,
  targetAdoption: 0.8,
  year1Ramp: 0.5,
  loadedHourlyCost: 60,
  qualityBenefitPerYear: 20000,
  licencePerUserPerMonth: 30,
  otherRunningCostPerYear: 5000,
  implementationCost: 40000,
}

// A smaller, slower use case, for testing the portfolio
const second = {
  people: 20,
  hoursSavedPerWeek: 2,
  targetAdoption: 0.5,
  year1Ramp: 0.5,
  loadedHourlyCost: 50,
  qualityBenefitPerYear: 10000,
  licencePerUserPerMonth: 20,
  otherRunningCostPerYear: 2000,
  implementationCost: 100000,
}

const { worst, base, best } = DEFAULT_SCENARIOS

describe('fixed values from CLAUDE.md', () => {
  test('working weeks and scenario multipliers', () => {
    expect(WORKING_WEEKS).toBe(46)
    expect(worst).toEqual({ hours: 0.7, adoption: 0.8, costs: 1.2 })
    expect(base).toEqual({ hours: 1, adoption: 1, costs: 1 })
    expect(best).toEqual({ hours: 1.2, adoption: 1.1, costs: 0.9 })
  })
})

describe('one use case, year by year', () => {
  test('adoption: 80% x 50% = 40% in Year 1, then 80%', () => {
    expect(adoption(example, 1)).toBeCloseTo(0.4)
    expect(adoption(example, 2)).toBeCloseTo(0.8)
    expect(adoption(example, 3)).toBeCloseTo(0.8)
  })

  test('hoursSaved: 50 x 3 x 46 x adoption', () => {
    expect(hoursSaved(example, 1)).toBeCloseTo(2760)
    expect(hoursSaved(example, 2)).toBeCloseTo(5520)
    expect(hoursSaved(example, 3)).toBeCloseTo(5520)
  })

  test('labourSaving: hours x $60', () => {
    expect(labourSaving(example, 1)).toBeCloseTo(165600)
    expect(labourSaving(example, 2)).toBeCloseTo(331200)
    expect(labourSaving(example, 3)).toBeCloseTo(331200)
  })

  test('benefit: labour saving + quality ($10,000 in Year 1, then $20,000)', () => {
    expect(benefit(example, 1)).toBeCloseTo(175600)
    expect(benefit(example, 2)).toBeCloseTo(351200)
    expect(benefit(example, 3)).toBeCloseTo(351200)
  })

  test('benefit is 0 when target adoption is 0', () => {
    expect(benefit({ ...example, targetAdoption: 0 }, 1)).toBe(0)
  })

  test('benefit is 0 when there are no people, so only costs are left', () => {
    const nobody = { ...example, people: 0 }
    expect(benefit(nobody, 1)).toBe(0)
    expect(benefit(nobody, 2)).toBe(0)
    // Running cost 0 x $30 x 12 + $5,000 = $5,000 a year
    const result = summarise(nobody)
    expect(result.nets).toEqual([-40000, -5000, -5000, -5000])
    expect(result.roi).toBe(-1) // (0 - 55,000) / 55,000 = -100%
    expect(result.paybackMonths).toBeNull()
  })

  test('runningCost: 50 x $30 x 12 + $5,000 = $23,000', () => {
    expect(runningCost(example)).toBeCloseTo(23000)
  })

  test('net: minus implementation in Year 0, then benefit - running cost', () => {
    expect(net(example, 0)).toBe(-40000)
    expect(net(example, 1)).toBeCloseTo(152600)
    expect(net(example, 2)).toBeCloseTo(328200)
    expect(net(example, 3)).toBeCloseTo(328200)
  })
})

describe('applyScenario', () => {
  test('worst: hours x0.7, adoption x0.8, costs x1.2', () => {
    const result = applyScenario(example, worst)
    expect(result.hoursSavedPerWeek).toBeCloseTo(2.1)
    expect(result.targetAdoption).toBeCloseTo(0.64)
    expect(result.qualityBenefitPerYear).toBeCloseTo(16000)
    expect(result.licencePerUserPerMonth).toBeCloseTo(36)
    expect(result.otherRunningCostPerYear).toBeCloseTo(6000)
    expect(result.implementationCost).toBeCloseTo(48000)
  })

  test('leaves everything else, and the original, unchanged', () => {
    const original = { ...example }
    const result = applyScenario(example, worst)
    expect(result.people).toBe(50)
    expect(result.year1Ramp).toBe(0.5)
    expect(result.loadedHourlyCost).toBe(60)
    expect(example).toEqual(original)
  })

  test('adoption is capped at 100%, and quality follows the capped figure', () => {
    // 95% x 1.1 = 104.5%, capped to 100%. Quality = 19,000 x 100% / 95% = 20,000
    const result = applyScenario(
      { ...example, targetAdoption: 0.95, qualityBenefitPerYear: 19000 },
      best,
    )
    expect(result.targetAdoption).toBe(1)
    expect(result.qualityBenefitPerYear).toBeCloseTo(20000)
  })

  test('copes with a target adoption of 0', () => {
    expect(applyScenario({ ...example, targetAdoption: 0 }, best).qualityBenefitPerYear).toBe(0)
  })
})

describe('runningTotals', () => {
  test('10, then 10 + 5, then 10 + 5 - 3', () => {
    expect(runningTotals([10, 5, -3])).toEqual([10, 15, 12])
  })
})

describe('threeYearRoi', () => {
  test('(878,000 - 109,000) / 109,000 = 705.5%', () => {
    expect(threeYearRoi(878000, 109000)).toBeCloseTo(7.055, 3)
  })

  test('is null when there are no costs', () => {
    expect(threeYearRoi(1000, 0)).toBeNull()
  })
})

describe('paybackMonths', () => {
  // Year 1 net of 152,600 / 12 = 12,716.67 a month
  const nets = [152600, 328200, 328200]

  test('40,000 / 12,716.67 = 3.1, so month 4', () => {
    expect(paybackMonths(40000, nets)).toBe(4)
  })

  test('landing exactly on zero counts: 3 months x 12,716.67 = 38,150', () => {
    expect(paybackMonths(38150, nets)).toBe(3)
    expect(paybackMonths(38151, nets)).toBe(4)
  })

  test('month 36 still counts, but one dollar more is never (null)', () => {
    // 152,600 + 328,200 + 328,200 = 809,000
    expect(paybackMonths(809000, nets)).toBe(36)
    expect(paybackMonths(809001, nets)).toBeNull()
  })
})

describe('summarise (3-year results for the example)', () => {
  test('base', () => {
    const result = summarise(example)
    expect(result.implementationCost).toBeCloseTo(40000)
    ;[175600, 351200, 351200].forEach((n, i) => expect(result.benefits[i]).toBeCloseTo(n))
    ;[23000, 23000, 23000].forEach((n, i) => expect(result.runningCosts[i]).toBeCloseTo(n))
    ;[-40000, 152600, 328200, 328200].forEach((n, i) => expect(result.nets[i]).toBeCloseTo(n))
    ;[2760, 5520, 5520].forEach((n, i) => expect(result.hoursSaved[i]).toBeCloseTo(n))
    // -40,000 + 152,600 = 112,600, then + 328,200 each year
    ;[-40000, 112600, 440800, 769000].forEach((n, i) =>
      expect(result.cumulativeNets[i]).toBeCloseTo(n),
    )
    expect(result.totalBenefits).toBeCloseTo(878000)
    expect(result.totalCosts).toBeCloseTo(109000)
    expect(result.netValue).toBeCloseTo(769000)
    expect(result.roi).toBeCloseTo(7.055, 3)
    expect(result.paybackMonths).toBe(4)
  })

  test('worst', () => {
    const result = summarise(example, worst)
    expect(result.totalBenefits).toBeCloseTo(503680)
    expect(result.totalCosts).toBeCloseTo(130800)
    expect(result.netValue).toBeCloseTo(372880)
    expect(result.roi).toBeCloseTo(2.851, 3)
    expect(result.paybackMonths).toBe(8)
  })

  test('best', () => {
    const result = summarise(example, best)
    expect(result.totalBenefits).toBeCloseTo(1147960)
    expect(result.totalCosts).toBeCloseTo(98100)
    expect(result.netValue).toBeCloseTo(1049860)
    expect(result.roi).toBeCloseTo(10.702, 3)
    expect(result.paybackMonths).toBe(3)
  })

  test('never pays back when implementation costs $1,000,000', () => {
    expect(summarise({ ...example, implementationCost: 1000000 }).paybackMonths).toBeNull()
  })
})

describe('summarisePortfolio', () => {
  test('the second use case alone pays back in month 32', () => {
    expect(summarise(second).paybackMonths).toBe(32)
  })

  test('adds up both use cases, then recalculates ROI and payback', () => {
    const result = summarisePortfolio([example, second])
    expect(result.implementationCost).toBeCloseTo(140000)
    expect(result.hoursSaved[1]).toBeCloseTo(6440) // 5,520 + 920
    expect(result.totalBenefits).toBeCloseTo(1018000) // 878,000 + 140,000
    expect(result.totalCosts).toBeCloseTo(229400) // 109,000 + 120,400
    expect(result.netValue).toBeCloseTo(788600)
    expect(result.roi).toBeCloseTo(3.438, 3)
    expect(result.paybackMonths).toBe(10)
  })
})

describe('portfolio totals with 1, 3 and 4 use cases (Base)', () => {
  // Each use case on its own:  benefits     costs
  //   FP&A                      815,000     201,000
  //   Claims                  1,169,400     499,600
  //   Contact centre          1,466,400     830,000
  //   New use case              583,000     237,600
  const one = DEFAULT_USE_CASES.slice(0, 1)
  const three = DEFAULT_USE_CASES
  const four = [...DEFAULT_USE_CASES, { ...NEW_USE_CASE, id: 'custom' }]

  test.each([
    // how many, use cases, benefits, costs, net benefit, ROI, payback month
    [1, one, 815000, 201000, 614000, 3.055, 11],
    [3, three, 3450800, 1530600, 1920200, 1.255, 15],
    [4, four, 4033800, 1768200, 2265600, 1.281, 15],
  ])('%i', (count, useCases, benefits, costs, netValue, roi, payback) => {
    expect(useCases).toHaveLength(count)
    const result = summarisePortfolio(useCases)
    expect(result.totalBenefits).toBeCloseTo(benefits)
    expect(result.totalCosts).toBeCloseTo(costs)
    expect(result.netValue).toBeCloseTo(netValue)
    expect(result.roi).toBeCloseTo(roi, 3)
    expect(result.paybackMonths).toBe(payback)
    expect(rankUseCases(useCases)).toHaveLength(count)
  })
})

describe('npv', () => {
  // In Excel: =NPV(10%, 152600, 328200, 328200) - 40000
  const nets = [-40000, 152600, 328200, 328200]

  test.each([
    [0, 769000], // no discounting, so the same as the net benefit
    [0.08, 643211],
    [0.1, 616548],
  ])('at a rate of %d it is %i', (rate, expected) => {
    expect(Math.round(npv(rate, nets))).toBe(expected)
  })

  test('the default rate is 10%, and the main example has these nets', () => {
    expect(DISCOUNT_RATE).toBe(0.1)
    expect(Math.round(summarise(example).npv)).toBe(616548)
  })

  test('a different rate reaches one use case, the portfolio and the ranked list', () => {
    expect(Math.round(summarise(example, base, 46, 0.08).npv)).toBe(643211)
    expect(Math.round(summarisePortfolio([example], base, 46, 0.08).npv)).toBe(643211)
    expect(Math.round(rankUseCases([example], base, 46, 0.08)[0].npv)).toBe(643211)
  })

  test('the default use cases, and a portfolio that equals their sum', () => {
    const each = DEFAULT_USE_CASES.map((useCase) => summarise(useCase).npv)
    expect(each.map(Math.round)).toEqual([475387, 493726, 454729])
    const portfolio = summarisePortfolio(DEFAULT_USE_CASES).npv
    expect(Math.round(portfolio)).toBe(1423841)
    expect(portfolio).toBeCloseTo(each[0] + each[1] + each[2])
  })
})

describe('sensitivity: one input at a time, 20% down and 20% up', () => {
  const find = (rows, key) => rows.find((row) => row.key === key)
  const rounded = ({ down, up }) => [Math.round(down), Math.round(up)]

  test('main example (net 769,000), biggest swing first', () => {
    // 3-year labour savings are 828,000, so hours +20% adds 165,600.
    // Adoption moves the quality benefit too: 878,000 x 20% = 175,600.
    const rows = sensitivity(example)
    expect(rows.map((row) => [row.key, ...rounded(row), Math.round(row.swing)])).toEqual([
      ['targetAdoption', 593400, 944600, 351200],
      ['hoursSavedPerWeek', 603400, 934600, 331200],
      ['loadedHourlyCost', 603400, 934600, 331200],
      ['people', 614200, 923800, 309600],
      ['licencePerUserPerMonth', 779800, 758200, 21600],
      ['qualityBenefitPerYear', 759000, 779000, 20000],
      ['implementationCost', 777000, 761000, 16000],
      ['otherRunningCostPerYear', 772000, 766000, 6000],
    ])
  })

  test('starts from the chosen scenario: Worst is 372,880 before flexing', () => {
    const rows = sensitivity(example, worst)
    expect(rounded(find(rows, 'hoursSavedPerWeek'))).toEqual([280144, 465616])
    expect(rounded(find(rows, 'targetAdoption'))).toEqual([272144, 473616])
  })

  test('adoption stops at 100%: Best is 88%, and 88% x 1.2 would be 105.6%', () => {
    expect(rounded(find(sensitivity(example, best), 'targetAdoption'))).toEqual([820268, 1206400])
  })

  test('uses the working weeks and the size of the change it is given', () => {
    // At 40 weeks the net is 661,000 and labour savings are 720,000
    expect(rounded(find(sensitivity(example, base, 40), 'hoursSavedPerWeek'))).toEqual([517000, 805000])
    // 10% of 828,000 is 82,800
    expect(rounded(find(sensitivity(example, base, 46, 0.1), 'hoursSavedPerWeek'))).toEqual([686200, 851800])
  })

  test.each(['people', 'targetAdoption', 'implementationCost'])('zero %s gives real numbers', (key) => {
    const rows = sensitivity({ ...example, [key]: 0 })
    expect(rows).toHaveLength(8)
    expect(rows.flatMap(({ down, up, swing }) => [down, up, swing]).every(Number.isFinite)).toBe(true)
    expect(find(rows, key).swing).toBe(0)
  })

  test('does not change the original use case', () => {
    const copy = { ...example }
    sensitivity(example, best)
    expect(example).toEqual(copy)
  })
})

describe('rankUseCases', () => {
  const useCases = [
    { ...second, id: 'small', name: 'Small' },
    { ...example, id: 'big', name: 'Big' },
  ]

  test('puts the highest net value first: 769,000 then 19,600', () => {
    const ranked = rankUseCases(useCases)
    expect(ranked.map((r) => r.name)).toEqual(['Big', 'Small'])
    expect(ranked[0].netValue).toBeCloseTo(769000)
    expect(ranked[1].netValue).toBeCloseTo(19600)
  })

  test('uses the chosen scenario and leaves the original order alone', () => {
    expect(rankUseCases(useCases, worst)[0].netValue).toBeCloseTo(372880)
    expect(useCases[0].id).toBe('small')
  })
})

describe('a different number of working weeks (40 instead of 46)', () => {
  test('hours, labour saving, benefit and net all follow', () => {
    expect(hoursSaved(example, 2, 40)).toBeCloseTo(4800) // 50 x 3 x 40 x 80%
    expect(labourSaving(example, 2, 40)).toBeCloseTo(288000) // x $60
    expect(benefit(example, 2, 40)).toBeCloseTo(308000) // + $20,000
    expect(net(example, 2, 40)).toBeCloseTo(285000) // - $23,000
  })

  test('so do the 3-year results', () => {
    // Benefits 154,000 + 308,000 + 308,000 = 770,000, less costs of 109,000
    const result = summarise(example, base, 40)
    expect(result.hoursSaved[1]).toBeCloseTo(4800)
    expect(result.netValue).toBeCloseTo(661000)
    expect(summarisePortfolio([example], base, 40).netValue).toBeCloseTo(661000)
    expect(rankUseCases([example], base, 40)[0].netValue).toBeCloseTo(661000)
  })
})
