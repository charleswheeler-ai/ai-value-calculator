// Turns numbers into the short text shown on screen.
//
// All money goes through this file. Components should call useMoney() from useMoney.js,
// which fills in the currency chosen in Settings.

// Only the symbol changes. Values are never converted
export const CURRENCIES = {
  USD: '$',
  GBP: '£',
  EUR: '€',
}
export const DEFAULT_CURRENCY = 'USD'

const UNITS = [
  { size: 1, letter: '' },
  { size: 1e3, letter: 'K' },
  { size: 1e6, letter: 'M' },
  { size: 1e9, letter: 'B' },
  { size: 1e12, letter: 'T' },
]

// 1234567 becomes "1.2M". thousandsDecimals is how exact the K figures are
function shorten(positiveNumber, thousandsDecimals) {
  const round = ({ size, letter }) => {
    const decimals = { '': 0, K: thousandsDecimals }[letter] ?? 1
    return Number((positiveNumber / size).toFixed(decimals))
  }
  // Use the first unit that keeps the rounded figure below 1,000,
  // so 950 stays 950 but 999,999 becomes 1M rather than 1,000K
  const unit = UNITS.find((u) => round(u) < 1000) ?? UNITS.at(-1)
  return `${round(unit).toLocaleString('en-US')}${unit.letter}`
}

// Puts the symbol in front, and the minus sign before it: -$143K. There is no "-$0"
function addSymbol(amount, text, currency) {
  const minus = amount < 0 && text !== '0' ? '-' : ''
  return `${minus}${CURRENCIES[currency]}${text}`
}

// $1.2M, £340K, -€143K
export function formatMoney(amount, currency = DEFAULT_CURRENCY) {
  return addSymbol(amount, shorten(Math.abs(amount), 0), currency)
}

// To the nearest whole dollar, pound or euro: $343,120
export function formatExactMoney(amount, currency = DEFAULT_CURRENCY) {
  return addSymbol(amount, Math.round(Math.abs(amount)).toLocaleString('en-US'), currency)
}

// The unit beside an input. Money fields get the symbol: "£ / hr", "£". Others stay as they are
export function formatUnit({ unit, money }, currency = DEFAULT_CURRENCY) {
  return money ? `${CURRENCIES[currency]} ${unit}`.trim() : unit
}

// Up to 2 digits after a single comma: 2,5 or 1.200,50. Or any number below 1, like 0,125 or ,125.
// But 1,200 has 3 digits after it, so that comma is for thousands
const DECIMAL_COMMA = /^(\d*(\.\d{3})*,\d{0,2}|0?,\d*)$/

// Reads what someone typed, ignoring symbols, spaces and thousands commas. A decimal comma
// becomes a point. Returns null for letters or minus signs, and '' for an empty box
export function cleanTypedNumber(typed) {
  const symbols = Object.values(CURRENCIES).join('')
  const typedNumber = typed.replace(new RegExp(`[${symbols}%\\s]`, 'g'), '')
  const text = DECIMAL_COMMA.test(typedNumber)
    ? typedNumber.replaceAll('.', '').replace(',', '.')
    : typedNumber.replaceAll(',', '')
  return /^\d*\.?\d*$/.test(text) ? text : null
}

// 22.4K
export function formatNumber(number) {
  return shorten(number, 1)
}

// 0.8 becomes 80%. There is no ROI when there are no costs
export function formatRoi(roi) {
  if (roi === null) return 'n/a'
  return `${(Math.round(roi * 100) || 0).toLocaleString('en-US')}%`
}

// Takes a summary from calc.js. With no benefit there is nothing to pay back the cost
export function formatPayback({ totalBenefits, paybackMonths: months }) {
  if (totalBenefits === 0) return 'n/a'
  if (months === null) return '> 3 yrs'
  return months === 1 ? '1 month' : `${months} months`
}
