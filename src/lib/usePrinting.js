import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

// The space inside a card on A4 landscape, in pixels. The page set-up is in index.css
export const PRINT_CHART_WIDTH = 1016

// True while the page is being printed, from the button or Ctrl+P.
// The charts use it to redraw at paper size, as they can't resize themselves in time
export function usePrinting() {
  const [isPrinting, setIsPrinting] = useState(false)

  useEffect(() => {
    // flushSync updates the page straight away, before the browser takes its copy
    const start = () => flushSync(() => setIsPrinting(true))
    const stop = () => setIsPrinting(false)
    window.addEventListener('beforeprint', start)
    window.addEventListener('afterprint', stop)
    return () => {
      window.removeEventListener('beforeprint', start)
      window.removeEventListener('afterprint', stop)
    }
  }, [])

  return isPrinting
}
