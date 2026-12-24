import { expect, test } from 'vitest'
import {
  cleanTypedNumber,
  formatExactMoney,
  formatMoney,
  formatNumber,
  formatPayback,
  formatRoi,
  formatUnit,
} from './format.js'

test.each([
  ['USD', '$1.2M', '-$143K', '$343,120', '-$1,234', '$0'],
  ['GBP', '£1.2M', '-£143K', '£343,120', '-£1,234', '£0'],
  ['EUR', '€1.2M', '-€143K', '€343,120', '-€1,234', '€0'],
])('%s changes the symbol but not the value', (currency, big, negative, exact, exactNegative, zero) => {
  expect(formatMoney(1234567, currency)).toBe(big)
  expect(formatMoney(-142594, currency)).toBe(negative)
  expect(formatExactMoney(343120.4, currency)).toBe(exact)
  expect(formatExactMoney(-1234, currency)).toBe(exactNegative)
  expect(formatExactMoney(-0.2, currency)).toBe(zero)
})

test('units: money fields get the symbol, others do not', () => {
  expect(formatUnit({ unit: '/ hr', money: true }, 'GBP')).toBe('£ / hr')
  expect(formatUnit({ unit: '', money: true }, 'EUR')).toBe('€')
  expect(formatUnit({ unit: 'people' }, 'GBP')).toBe('people')
})

test.each([
  ['$1,200', '1200'],
  ['£1,200.50', '1200.50'],
  ['€ 75', '75'],
  ['80%', '80'],
  // A comma before 1 or 2 digits is a decimal point
  ['2,5', '2.5'],
  ['2,75', '2.75'],
  ['0,125', '0.125'],
  [',125', '.125'],
  ['€ 1.200,50', '1200.50'],
  ['1 200,50', '1200.50'],
  // A comma before 3 digits is for thousands
  ['2,500', '2500'],
  ['1,234,567', '1234567'],
  ['2.5', '2.5'],
  ['', ''],
  ['-5', null],
  ['12x', null],
])('typing "%s" is read as %s', (typed, text) => {
  expect(cleanTypedNumber(typed)).toBe(text)
})

test.each([
  [0, '$0'],
  [-0.2, '$0'],
  [950, '$950'],
  [999.7, '$1K'],
  [340000, '$340K'],
  [-142594, '-$143K'],
  [999499, '$999K'],
  [999999, '$1M'],
  [1234567, '$1.2M'],
  [2000000, '$2M'],
  [-1044000, '-$1M'],
  [3450000000, '$3.5B'],
  [7200000000000, '$7.2T'],
])('formatMoney %s is %s', (amount, text) => {
  expect(formatMoney(amount)).toBe(text)
})

test.each([
  [0, '0'],
  [920, '920'],
  [22413.5, '22.4K'],
  [999999, '1M'],
  [1500000, '1.5M'],
])('formatNumber %s is %s', (number, text) => {
  expect(formatNumber(number)).toBe(text)
})

test.each([
  [0.8047, '80%'],
  [-0.0671, '-7%'],
  [-0.001, '0%'],
  [10.702, '1,070%'],
  [null, 'n/a'],
])('formatRoi %s is %s', (roi, text) => {
  expect(formatRoi(roi)).toBe(text)
})

test.each([
  // months, total benefits, text
  [1, 5000, '1 month'],
  [19, 5000, '19 months'],
  [null, 5000, '> 3 yrs'],
  [1, 0, 'n/a'], // no benefits and no costs
  [null, 0, 'n/a'], // costs but no benefits
])('formatPayback %s with benefits of %s is %s', (paybackMonths, totalBenefits, text) => {
  expect(formatPayback({ paybackMonths, totalBenefits })).toBe(text)
})
