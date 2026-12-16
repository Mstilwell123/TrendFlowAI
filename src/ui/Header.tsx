import { RotateCcw } from 'lucide-react'
import { useDemo } from '../demo/DemoProvider'
import { cn } from '../demo/format'

function Logo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="#0e6e68" />
      <rect x="8" y="18" width="4" height="10" rx="2" fill="#fffdf9" />
      <rect x="15" y="13" width="4" height="15" rx="2" fill="#fffdf9" />
      <rect x="22" y="8" width="4" height="20" rx="2" fill="#f0c7a8" />
    </svg>
  )
}

export function Header() {
  const { mode, setMode, resetDemo } = useDemo()

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-[#fffdf9]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <p className="font-serif text-lg leading-none tracking-tight text-ink">TrendFlow</p>
              <p className="mt-1 text-xs text-ink-soft">Version 3.1</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <p
              className={cn(
                'hidden text-xs sm:block',
                mode === 'simple' ? 'text-ink-soft' : 'font-medium text-teal-deep',
              )}
            >
              Demo Mode · Simulated Data
            </p>
            <button
              type="button"
              data-testid="reset-demo"
              onClick={resetDemo}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink hover:bg-paper"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Demo
            </button>
          </div>
        </div>
        <div
          className="mx-auto grid w-full max-w-md grid-cols-2 rounded-full bg-[#efeae2] p-1"
          role="tablist"
          aria-label="Choose a view"
        >
          <button
            type="button"
            role="tab"
            id="tab-simple"
            aria-selected={mode === 'simple'}
            aria-controls="main"
            data-testid="mode-simple"
            onClick={() => setMode('simple')}
            className={cn(
              'rounded-full px-4 py-3 text-base font-semibold',
              mode === 'simple' ? 'bg-ink text-white shadow-sm' : 'text-ink-soft hover:text-ink',
            )}
          >
            Simple
          </button>
          <button
            type="button"
            role="tab"
            id="tab-advanced"
            aria-selected={mode === 'advanced'}
            aria-controls="main"
            data-testid="mode-advanced"
            onClick={() => setMode('advanced')}
            className={cn(
              'rounded-full px-4 py-3 text-base font-semibold',
              mode === 'advanced' ? 'bg-ink text-white shadow-sm' : 'text-ink-soft hover:text-ink',
            )}
          >
            Advanced
          </button>
        </div>
        <p className="text-center text-xs text-ink-soft sm:hidden">Demo Mode · Simulated Data</p>
      </div>
    </header>
  )
}
