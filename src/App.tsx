import { useEffect } from 'react'
import { AdvancedView } from './advanced/AdvancedView'
import { DemoProvider, useDemo } from './demo/DemoProvider'
import { SimpleView } from './simple/SimpleView'
import { Header } from './ui/Header'

export default function App() {
  return (
    <DemoProvider>
      <Shell />
    </DemoProvider>
  )
}

function Shell() {
  const { mode, step } = useDemo()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [mode, step])

  return (
    <div className={mode === 'advanced' ? 'min-h-screen bg-studio text-studio-text' : 'min-h-screen bg-paper text-ink'}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" role="tabpanel" aria-labelledby={mode === 'simple' ? 'tab-simple' : 'tab-advanced'}>
        {mode === 'simple' ? <SimpleView /> : <AdvancedView />}
      </main>
    </div>
  )
}
