// Builds the text of the CSV export. Plain numbers only, so Excel can use them:
// no currency symbols, no thousands commas, and 80% is written as 80.
import { summarise, summarisePortfolio } from './calc.js'
import { INPUT_FIELDS } from './defaults.js'

const RESULT_HEADINGS = [
  'Use case',
  'Year 0 net',
  'Year 1 net',
  'Year 2 net',
  'Year 3 net',
  '3-year total',
  'ROI (%)',
  'NPV',
  'Payback (months)',
]

// Up to 2 decimals. Adding 0 turns "-0" into "0"
const round = (number) => Number(number.toFixed(2)) + 0

// Excel runs text starting with = + - or @ as a formula. A ' in front stops that
const safeName = (name) => (/^[=+\-@]/.test(name) ? `'${name}` : name)

// Text with a comma, quote or line break has to be wrapped in quotes
function toCell(value) {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

// "Target adoption (%)", "Loaded hourly cost (per hr)", "People"
function inputHeading({ label, unit, percent, money }) {
  if (percent) return `${label} (${unit})`
  if (money && unit) return `${label} (${unit.replace('/', 'per')})`
  return label
}

function inputRow(useCase) {
  const numbers = INPUT_FIELDS.map(({ key, percent }) =>
    round(percent ? useCase[key] * 100 : useCase[key]),
  )
  return [safeName(useCase.name), ...numbers]
}

// ROI and payback are left blank where the screen shows "n/a" or "> 3 yrs"
function resultRow(name, summary) {
  const hasPayback = summary.totalBenefits !== 0 && summary.paybackMonths !== null
  return [
    name,
    ...summary.nets.map(round),
    round(summary.netValue),
    summary.roi === null ? '' : round(summary.roi * 100),
    round(summary.npv),
    hasPayback ? summary.paybackMonths : '',
  ]
}

// scenario is the name to show, e.g. "Base". multipliers are that scenario's numbers.
// The inputs are as entered. The results include the scenario
export function buildCsv({
  useCases,
  scenario,
  multipliers,
  workingWeeks,
  discountRate,
  currency,
  date,
}) {
  const settings = [multipliers, workingWeeks, discountRate]
  const rows = [
    ['Scenario', scenario, 'Discount rate (%)', round(discountRate * 100), 'Currency', currency, 'Date', date],
    [],
    ['Inputs'],
    ['Use case', ...INPUT_FIELDS.map(inputHeading)],
    ...useCases.map(inputRow),
    [],
    ['Results'],
    RESULT_HEADINGS,
    ...useCases.map((useCase) => resultRow(safeName(useCase.name), summarise(useCase, ...settings))),
    resultRow('Portfolio', summarisePortfolio(useCases, ...settings)),
  ]
  return rows.map((row) => row.map(toCell).join(',')).join('\r\n') + '\r\n'
}

// 2026-12-24, using the date where the user is
export function isoDate(date) {
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
