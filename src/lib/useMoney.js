import { createContext, useContext } from 'react'
import { DEFAULT_CURRENCY, formatExactMoney, formatMoney, formatUnit } from './format.js'

// App.jsx puts the currency from Settings in here, so any component can reach it
export const CurrencyContext = createContext(DEFAULT_CURRENCY)

// The money helpers from format.js, already set to the chosen currency
export function useMoney() {
  const currency = useContext(CurrencyContext)
  return {
    formatMoney: (amount) => formatMoney(amount, currency),
    formatExactMoney: (amount) => formatExactMoney(amount, currency),
    formatUnit: (field) => formatUnit(field, currency),
  }
}
