import { Header } from './components/Header'
import { ModelViewer } from './components/ModelViewer'
import { ConfiguratorSidebar } from './components/ConfiguratorSidebar'

export default function App() {
  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <div aria-hidden className="h-1 shrink-0 bg-linear-to-r from-accent to-orange" />
      <Header />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <div className="h-[56vh] shrink-0 lg:h-auto lg:min-w-0 lg:flex-1">
          <ModelViewer />
        </div>
        <ConfiguratorSidebar />
      </main>
    </div>
  )
}
