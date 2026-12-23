// Turns numbers into the short text shown on screen.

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

// $1.2M, $340K, -$143K
export function formatMoney(amount) {
  const text = shorten(Math.abs(amount), 0)
  return amount < 0 && text !== '0' ? `-$${text}` : `$${text}`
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
