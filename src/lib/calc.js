// All the maths for the app. Pure functions only: numbers in, numbers out.
// Percentages are fractions, so 80% is 0.8 (the same as Excel).

// The defaults. They can be changed in Settings, so the functions below accept different numbers
export const WORKING_WEEKS = 46
export const DISCOUNT_RATE = 0.1

export const DEFAULT_SCENARIOS = {
  worst: { hours: 0.7, adoption: 0.8, costs: 1.2 },
  base: { hours: 1, adoption: 1, costs: 1 },
  best: { hours: 1.2, adoption: 1.1, costs: 0.9 },
}

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0)

// ---------- One use case, one year (year is 1, 2 or 3) ----------

export function adoption(useCase, year) {
  return year === 1 ? useCase.targetAdoption * useCase.year1Ramp : useCase.targetAdoption
}

export function hoursSaved(useCase, year, workingWeeks = WORKING_WEEKS) {
  return useCase.people * useCase.hoursSavedPerWeek * workingWeeks * adoption(useCase, year)
}

export function labourSaving(useCase, year, workingWeeks = WORKING_WEEKS) {
  return hoursSaved(useCase, year, workingWeeks) * useCase.loadedHourlyCost
}

export function benefit(useCase, year, workingWeeks = WORKING_WEEKS) {
  // No users or no adoption means no benefit (this also avoids dividing by zero)
  if (useCase.people === 0 || useCase.targetAdoption === 0) return 0
  const qualityBenefit =
    (useCase.qualityBenefitPerYear * adoption(useCase, year)) / useCase.targetAdoption
  return labourSaving(useCase, year, workingWeeks) + qualityBenefit
}

// The same every year
export function runningCost(useCase) {
  return useCase.people * useCase.licencePerUserPerMonth * 12 + useCase.otherRunningCostPerYear
}

// Year 0 is the one-off implementation cost
export function net(useCase, year, workingWeeks = WORKING_WEEKS) {
  if (year === 0) return -useCase.implementationCost
  return benefit(useCase, year, workingWeeks) - runningCost(useCase)
}

// ---------- Scenarios ----------

// Returns an adjusted copy of the use case. The original is not changed.
export function applyScenario(useCase, scenario) {
  const targetAdoption = Math.min(useCase.targetAdoption * scenario.adoption, 1)

  // The quality benefit moves with adoption, measured against the original target
  const adoptionChange = useCase.targetAdoption === 0 ? 0 : targetAdoption / useCase.targetAdoption

  return {
    ...useCase,
    hoursSavedPerWeek: useCase.hoursSavedPerWeek * scenario.hours,
    targetAdoption,
    qualityBenefitPerYear: useCase.qualityBenefitPerYear * adoptionChange,
    licencePerUserPerMonth: useCase.licencePerUserPerMonth * scenario.costs,
    otherRunningCostPerYear: useCase.otherRunningCostPerYear * scenario.costs,
    implementationCost: useCase.implementationCost * scenario.costs,
  }
}

// ---------- 3-year results ----------

// 7.05 means 705%. Returns null if there are no costs to compare against.
export function threeYearRoi(totalBenefits, totalCosts) {
  if (totalCosts === 0) return null
  return (totalBenefits - totalCosts) / totalCosts
}

// yearlyNets is [Year 1, Year 2, Year 3]. Returns the first month (1 to 36) where
// the running total reaches zero, or null if it never does ("> 3 yrs" on screen).
export function paybackMonths(implementationCost, yearlyNets) {
  let cumulative = -implementationCost
  for (let month = 1; month <= yearlyNets.length * 12; month++) {
    cumulative += yearlyNets[Math.ceil(month / 12) - 1] / 12
    // Computers store decimals very slightly off, so allow a tiny margin
    if (cumulative >= -0.000001) return month
  }
  return null
}

// The running total: [10, 5, -3] becomes [10, 15, 12]
export function runningTotals(numbers) {
  return numbers.map((_, i) => sum(numbers.slice(0, i + 1)))
}

// Net present value: later years count for less. nets is [Year 0, Year 1, Year 2, Year 3].
// Year 0 is not discounted, so this matches Excel's =NPV(rate, Y1, Y2, Y3) + Y0
export function npv(rate, nets) {
  return sum(nets.map((amount, year) => amount / (1 + rate) ** year))
}

// Turns yearly figures into totals, ROI, payback and NPV
function buildSummary(implementationCost, benefits, runningCosts, hours, discountRate) {
  const nets = benefits.map((b, i) => b - runningCosts[i])
  const totalBenefits = sum(benefits)
  const totalCosts = sum(runningCosts) + implementationCost
  return {
    implementationCost,
    benefits, // [Year 1, Year 2, Year 3]
    runningCosts, // [Year 1, Year 2, Year 3]
    hoursSaved: hours, // [Year 1, Year 2, Year 3]
    nets: [-implementationCost, ...nets], // [Year 0, Year 1, Year 2, Year 3]
    cumulativeNets: runningTotals([-implementationCost, ...nets]), // [Year 0 to Year 3]
    totalBenefits,
    totalCosts,
    netValue: totalBenefits - totalCosts,
    roi: threeYearRoi(totalBenefits, totalCosts),
    paybackMonths: paybackMonths(implementationCost, nets),
    npv: npv(discountRate, [-implementationCost, ...nets]),
  }
}

export function summarise(
  useCase,
  scenario = DEFAULT_SCENARIOS.base,
  workingWeeks = WORKING_WEEKS,
  discountRate = DISCOUNT_RATE,
) {
  return summarisePortfolio([useCase], scenario, workingWeeks, discountRate)
}

// Adds up all the use cases first, then works out ROI, payback and NPV on the totals
export function summarisePortfolio(
  useCases,
  scenario = DEFAULT_SCENARIOS.base,
  workingWeeks = WORKING_WEEKS,
  discountRate = DISCOUNT_RATE,
) {
  const adjusted = useCases.map((useCase) => applyScenario(useCase, scenario))
  const years = [1, 2, 3]
  return buildSummary(
    sum(adjusted.map((useCase) => useCase.implementationCost)),
    years.map((year) => sum(adjusted.map((useCase) => benefit(useCase, year, workingWeeks)))),
    years.map(() => sum(adjusted.map((useCase) => runningCost(useCase)))),
    years.map((year) => sum(adjusted.map((useCase) => hoursSaved(useCase, year, workingWeeks)))),
    discountRate,
  )
}

// ---------- Sensitivity ----------

const FLEXED_INPUTS = [
  'targetAdoption',
  'hoursSavedPerWeek',
  'loadedHourlyCost',
  'people',
  'licencePerUserPerMonth',
  'qualityBenefitPerYear',
  'implementationCost',
  'otherRunningCostPerYear',
]

// A copy with one input multiplied, e.g. by 0.8 for 20% lower
function flexInput(useCase, key, multiplier) {
  // Adoption takes the quality benefit with it and stops at 100%, just like a scenario
  if (key === 'targetAdoption') {
    return applyScenario(useCase, { ...DEFAULT_SCENARIOS.base, adoption: multiplier })
  }
  return { ...useCase, [key]: useCase[key] * multiplier }
}

// Moves one input at a time down and up by "flex" (0.2 is 20%), leaving the others alone.
// down and up are the 3-year net value each time. Biggest swing first; ties keep the order above.
export function sensitivity(
  useCase,
  scenario = DEFAULT_SCENARIOS.base,
  workingWeeks = WORKING_WEEKS,
  flex = 0.2,
) {
  const adjusted = applyScenario(useCase, scenario)
  const netValueWith = (key, multiplier) =>
    summarise(flexInput(adjusted, key, multiplier), DEFAULT_SCENARIOS.base, workingWeeks).netValue

  return FLEXED_INPUTS.map((key) => {
    const down = netValueWith(key, 1 - flex)
    const up = netValueWith(key, 1 + flex)
    return { key, down, up, swing: Math.abs(up - down) }
  }).sort((a, b) => Math.round(b.swing) - Math.round(a.swing)) // whole dollars, so ties stay ties
}

// ---------- Ranking ----------

// Each use case with its results, highest 3-year net value first
export function rankUseCases(
  useCases,
  scenario = DEFAULT_SCENARIOS.base,
  workingWeeks = WORKING_WEEKS,
  discountRate = DISCOUNT_RATE,
) {
  return useCases
    .map((useCase) => ({
      id: useCase.id,
      name: useCase.name,
      ...summarise(useCase, scenario, workingWeeks, discountRate),
    }))
    .sort((a, b) => b.netValue - a.netValue)
}
