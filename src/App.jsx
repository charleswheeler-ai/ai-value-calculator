import { useState } from 'react'
import Header from './components/Header.jsx'
import AssumptionsTab from './tabs/AssumptionsTab.jsx'
import DashboardTab from './tabs/DashboardTab.jsx'

export default function App() {
  const [activeTab, setActiveTab] = useState('Assumptions')

  return (
    <div className="min-h-screen">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'Assumptions' ? <AssumptionsTab /> : <DashboardTab />}
      </main>
    </div>
  )
}
