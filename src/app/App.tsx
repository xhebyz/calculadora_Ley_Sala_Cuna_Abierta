import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Brand, Header } from '../components/layout/Header'
import { Hero } from '../components/layout/Hero'
import { Algorithm } from '../features/algorithm/Algorithm'
import { Legislation } from '../features/legislation/Legislation'
import { Scenarios } from '../features/scenarios/Scenarios'
import { Simulator } from '../features/simulator/Simulator'
import { readSimulation, type Simulation } from '../features/simulator/state'
import { Sources } from '../features/sources/Sources'
import { Territorial } from '../features/territorial-data/Territorial'

export function App() {
  const [initial] = useState(() => readSimulation(window.location.hash.split('?')[1] ?? ''))
  const [simulation, setSimulation] = useState<Simulation | null>(initial)
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <div className="shell">
          <Simulator initial={initial} onChange={setSimulation} />
          <Legislation />
          <Algorithm input={simulation} />
          <Scenarios input={simulation} />
          <Territorial />
          <Sources />
        </div>
      </main>
      <footer className="footer">
        <div className="shell">
          <Brand />
          <p>Datos abiertos y transparencia legislativa · Chile</p>
          <a href="#inicio">
            Volver arriba <ArrowUp size={16} />
          </a>
        </div>
      </footer>
    </>
  )
}
