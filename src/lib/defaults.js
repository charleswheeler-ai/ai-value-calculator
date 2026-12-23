// The use cases and their starting values. All numbers are fictional.
// Percentages are fractions, so 80% is 0.8 (this is what calc.js expects).

export const DEFAULT_USE_CASES = [
  {
    id: 'fpa',
    name: 'FP&A and Reporting',
    description: 'Variance analysis and commentary',
    people: 25,
    hoursSavedPerWeek: 4,
    targetAdoption: 0.8,
    year1Ramp: 0.5,
    loadedHourlyCost: 75,
    qualityBenefitPerYear: 50000,
    licencePerUserPerMonth: 40,
    otherRunningCostPerYear: 15000,
    implementationCost: 120000,
  },
  {
    id: 'claims',
    name: 'Claims triage',
    people: 60,
    hoursSavedPerWeek: 4,
    targetAdoption: 0.7,
    year1Ramp: 0.5,
    loadedHourlyCost: 45,
    qualityBenefitPerYear: 120000,
    licencePerUserPerMonth: 60,
    otherRunningCostPerYear: 40000,
    implementationCost: 250000,
  },
  {
    id: 'contact-centre',
    name: 'Contact centre agent assist',
    people: 150,
    hoursSavedPerWeek: 2.5,
    targetAdoption: 0.75,
    year1Ramp: 0.6,
    loadedHourlyCost: 32,
    qualityBenefitPerYear: 150000,
    licencePerUserPerMonth: 50,
    otherRunningCostPerYear: 80000,
    implementationCost: 320000,
  },
]

const BILLION = 1_000_000_000

// How each input looks and behaves on screen.
//   sliderMax: the far end of the slider    max: the most you can type in the box
//   percent: shown as 80, stored as 0.8     whole: no decimals allowed
export const INPUT_GROUPS = [
  {
    title: 'People & time',
    color: 'var(--color-slate-300)',
    fields: [
      { key: 'people', label: 'People', unit: 'people', sliderMax: 500, step: 1, max: 1_000_000, whole: true },
      { key: 'hoursSavedPerWeek', label: 'Hours saved per person per week', unit: 'hrs', sliderMax: 20, step: 0.1, max: 40 },
      { key: 'targetAdoption', label: 'Target adoption', unit: '%', sliderMax: 100, step: 1, max: 100, percent: true },
      { key: 'year1Ramp', label: 'Year 1 ramp-up', unit: '% of target', sliderMax: 100, step: 1, max: 100, percent: true },
    ],
  },
  {
    title: 'Benefits',
    color: 'var(--color-benefit)',
    fields: [
      { key: 'loadedHourlyCost', label: 'Loaded hourly cost', unit: '$ / hr', sliderMax: 200, step: 1, max: BILLION },
      { key: 'qualityBenefitPerYear', label: 'Quality benefit', unit: '$ / yr', sliderMax: 500_000, step: 5000, max: BILLION },
    ],
  },
  {
    title: 'Costs',
    color: 'var(--color-cost)',
    fields: [
      { key: 'licencePerUserPerMonth', label: 'Licence per user', unit: '$ / mo', sliderMax: 200, step: 1, max: BILLION },
      { key: 'otherRunningCostPerYear', label: 'Other running costs', unit: '$ / yr', sliderMax: 500_000, step: 5000, max: BILLION },
      { key: 'implementationCost', label: 'Implementation (one-off)', unit: '$', sliderMax: 1_000_000, step: 10_000, max: BILLION },
    ],
  },
]

export const INPUT_FIELDS = INPUT_GROUPS.flatMap((group) => group.fields)
