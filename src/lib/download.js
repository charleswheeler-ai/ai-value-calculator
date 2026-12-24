// Saves text as a file on the user's computer. Nothing is sent anywhere
export function downloadCsv(filename, text) {
  // \uFEFF at the start tells Excel to read accents and symbols correctly
  const file = new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // Give the browser time to start the download before tidying up
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
