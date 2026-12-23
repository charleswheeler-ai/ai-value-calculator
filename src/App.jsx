import { useState } from 'react'
import Header from './components/Header.jsx'
import { DEFAULT_USE_CASES } from './lib/defaults.js'
import { clearSavedUseCases, loadUseCases, saveUseCases } from './lib/storage.js'
import AssumptionsTab from './tabs/AssumptionsTab.jsx'
import DashboardTab from './tabs/DashboardTab.jsx'

export default function App() {
  const [activeTab, setActiveTab] = useState('Assumptions')
  const [scenario, setScenario] = useState('base')
  const [useCases, setUseCases] = useState(() => loadUseCases())

  function changeInput(id, key, value) {
    const updated = useCases.map((useCase) =>
      useCase.id === id ? { ...useCase, [key]: value } : useCase,
    )
    setUseCases(updated)
    saveUseCases(updated)
  }

  function resetInputs() {
    setUseCases(DEFAULT_USE_CASES)
    clearSavedUseCases()
  }

  return (
    <div className="min-h-screen">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'Assumptions' ? (
          <AssumptionsTab useCases={useCases} onChange={changeInput} onReset={resetInputs} />
        ) : (
          <DashboardTab useCases={useCases} scenario={scenario} onScenarioChange={setScenario} />
        )}
      </main>
    </div>
  )
}
