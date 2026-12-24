const TABS = ['Assumptions', 'Dashboard']

export default function Header({ activeTab, onTabChange, onOpenSettings }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page print:static">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 px-4 sm:h-16 sm:flex-nowrap sm:px-6 print:h-auto print:px-0">
        <p className="py-3 text-lg font-bold tracking-tight print:pt-0 print:pb-1 print:text-sm">AI Value Calculator</p>

        {/* On phones the tabs drop onto their own row below the name */}
        <nav className="order-last flex w-full gap-6 sm:order-none sm:h-full sm:w-auto print:hidden">
          {TABS.map((tab) => {
            const isActive = tab === activeTab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                aria-current={isActive ? 'page' : undefined}
                className={`border-b-2 py-3 text-sm font-semibold uppercase tracking-wide transition-colors ${
                  isActive
                    ? 'border-benefit text-white'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          aria-haspopup="dialog"
          title="Settings"
          className="-mr-3 ml-auto rounded-lg p-3 text-slate-400 transition-colors hover:bg-card hover:text-white print:hidden"
        >
          <GearIcon />
        </button>
      </div>
    </header>
  )
}

function GearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
