import { useState } from 'react'
import Header from './components/Header.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import { DEFAULT_SETTINGS, DEFAULT_USE_CASES } from './lib/defaults.js'
import {
  clearSavedSettings,
  clearSavedUseCases,
  loadSettings,
  loadUseCases,
  saveSettings,
  saveUseCases,
} from './lib/storage.js'
import { addUseCase, removeUseCase, renameUseCase } from './lib/useCases.js'
import { CurrencyContext } from './lib/useMoney.js'
import AssumptionsTab from './tabs/AssumptionsTab.jsx'
import DashboardTab from './tabs/DashboardTab.jsx'

export default function App() {
  const [activeTab, setActiveTab] = useState('Assumptions')
  const [view, setView] = useState('portfolio') // or the id of one use case
  const [scenario, setScenario] = useState('base')
  const [useCases, setUseCases] = useState(() => loadUseCases())
  const [settings, setSettings] = useState(() => loadSettings())
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  function showUseCases(updated) {
    setUseCases(updated)
    // If the Dashboard was on a use case that has gone, go back to the portfolio
    if (!updated.some((useCase) => useCase.id === view)) setView('portfolio')
  }

  function updateUseCases(updated) {
    showUseCases(updated)
    saveUseCases(updated)
  }

  function changeInput(id, key, value) {
    updateUseCases(
      useCases.map((useCase) => (useCase.id === id ? { ...useCase, [key]: value } : useCase)),
    )
  }

  function resetInputs() {
    showUseCases(DEFAULT_USE_CASES)
    clearSavedUseCases()
  }

  function changeSetting(group, key, value) {
    const updated = { ...settings, [group]: { ...settings[group], [key]: value } }
    setSettings(updated)
    saveSettings(updated)
  }

  function resetSettings() {
    setSettings(DEFAULT_SETTINGS)
    clearSavedSettings()
  }

  return (
    <CurrencyContext value={settings.display.currency}>
      <div className="min-h-screen">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:px-0 print:py-2">
          {activeTab === 'Assumptions' ? (
            <AssumptionsTab
              useCases={useCases}
              onChange={changeInput}
              onAdd={(template) => updateUseCases(addUseCase(useCases, template))}
              onRename={(id, name) => updateUseCases(renameUseCase(useCases, id, name))}
              onDelete={(id) => updateUseCases(removeUseCase(useCases, id))}
              onReset={resetInputs}
            />
          ) : (
            <DashboardTab
              useCases={useCases}
              settings={settings}
              view={view}
              onViewChange={setView}
              scenario={scenario}
              onScenarioChange={setScenario}
            />
          )}
        </main>
        <SettingsDrawer
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onChange={changeSetting}
          onReset={resetSettings}
        />
      </div>
    </CurrencyContext>
  )
}
