import { DEFAULT_SCENARIOS, DISCOUNT_RATE, WORKING_WEEKS } from './calc.js'
import { DEFAULT_CURRENCY } from './format.js'

// The use cases and their starting values. All numbers are fictional.
// Percentages are fractions, so 80% is 0.8 (this is what calc.js expects).

export const DEFAULT_USE_CASES = [
  {
    id: 'fpa',
    templateId: 'fpa', // which template's hints to show, from src/data/templates.js
    name: 'FP&A and Reporting',
    shortName: 'FP&A',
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
    templateId: 'claims',
    name: 'Claims triage',
    shortName: 'Claims',
    description: 'Sorting and prioritising incoming claims',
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
    templateId: 'contact-centre',
    name: 'Contact centre agent assist',
    shortName: 'Contact centre',
    description: 'Live prompts and suggested answers',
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

// What "Add use case" starts from. useCases.js gives each new one its own id
export const NEW_USE_CASE = {
  name: 'New use case',
  people: 40,
  hoursSavedPerWeek: 3,
  targetAdoption: 0.7,
  year1Ramp: 0.5,
  loadedHourlyCost: 50,
  qualityBenefitPerYear: 40000,
  licencePerUserPerMonth: 40,
  otherRunningCostPerYear: 20000,
  implementationCost: 120000,
}

const BILLION = 1_000_000_000

// How each input looks and behaves on screen.
//   sliderMax: the far end of the slider    max: the most you can type in the box
//   percent: shown as 80, stored as 0.8     whole: no decimals allowed
//   money: the currency symbol goes in front of the unit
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
      { key: 'loadedHourlyCost', label: 'Loaded hourly cost', unit: '/ hr', money: true, sliderMax: 200, step: 1, max: BILLION },
      { key: 'qualityBenefitPerYear', label: 'Quality benefit', unit: '/ yr', money: true, sliderMax: 500_000, step: 5000, max: BILLION },
    ],
  },
  {
    title: 'Costs',
    color: 'var(--color-cost)',
    fields: [
      { key: 'licencePerUserPerMonth', label: 'Licence per user', unit: '/ mo', money: true, sliderMax: 200, step: 1, max: BILLION },
      { key: 'otherRunningCostPerYear', label: 'Other running costs', unit: '/ yr', money: true, sliderMax: 500_000, step: 5000, max: BILLION },
      { key: 'implementationCost', label: 'Implementation (one-off)', unit: '', money: true, sliderMax: 1_000_000, step: 10_000, max: BILLION },
    ],
  },
]

export const INPUT_FIELDS = INPUT_GROUPS.flatMap((group) => group.fields)

// ---------- Settings drawer ----------

// Base isn't here because it always uses the Assumptions as they are
export const DEFAULT_SETTINGS = {
  worst: DEFAULT_SCENARIOS.worst,
  best: DEFAULT_SCENARIOS.best,
  time: { workingWeeks: WORKING_WEEKS },
  discounting: { discountRate: DISCOUNT_RATE },
  display: { currency: DEFAULT_CURRENCY }, // not in SETTINGS_GROUPS, as it isn't a number
}

const MULTIPLIER = { unit: '×', sliderMax: 2, step: 0.05, max: 5 }
const MULTIPLIER_FIELDS = [
  { key: 'hours', label: 'Hours saved', ...MULTIPLIER },
  { key: 'adoption', label: 'Adoption', ...MULTIPLIER },
  { key: 'costs', label: 'Costs', ...MULTIPLIER },
]

export const SETTINGS_GROUPS = [
  { key: 'worst', title: 'Worst case', color: 'var(--color-negative)', fields: MULTIPLIER_FIELDS },
  { key: 'best', title: 'Best case', color: 'var(--color-positive)', fields: MULTIPLIER_FIELDS },
  {
    key: 'time',
    title: 'Working time',
    color: 'var(--color-slate-300)',
    fields: [
      { key: 'workingWeeks', label: 'Working weeks per year', unit: 'weeks', sliderMax: 52, step: 1, max: 52, whole: true },
    ],
  },
  {
    key: 'discounting',
    title: 'Discounting',
    color: 'var(--color-slate-300)',
    fields: [
      { key: 'discountRate', label: 'Discount rate', unit: '%', sliderMax: 25, step: 0.5, max: 25, percent: true },
    ],
  },
]
