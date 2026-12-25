import { useRef, useState, type MouseEvent } from 'react'
import { Advantages } from '../components/Advantages'
import { Calculator } from '../components/Calculator'
import { Hero } from '../components/Hero'
import { RequestForm } from '../components/RequestForm'
import { Reviews } from '../components/Reviews'
import { Services } from '../components/Services'
import { WorksGallery } from '../components/WorksGallery'
import { useInitialAnchor } from '../hooks/useInitialAnchor'
import { useCleaningCalculator } from '../hooks/useCleaningCalculator'
import { createRequestOrder, hasPreviousCalculation, type RequestOrder, type RequestSource } from '../lib/requestOrder'

function homeAnchor(main: HTMLElement, id: string) {
  return id === main.id ? main : Array.from(main.querySelectorAll('[id]')).find(element => element.id === id)
}

export default function HomePage() {
  const mainRef = useRef<HTMLElement>(null)
  useInitialAnchor(mainRef, homeAnchor)
  const { details, serviceId, result, updateDetails, selectService, followServiceLink } = useCleaningCalculator()
  const [order, setOrder] = useState<RequestOrder>({ kind: 'quick' })
  const orderLocked = useRef(false)

  function openRequest(event: MouseEvent<HTMLAnchorElement>, source: RequestSource) {
    if (orderLocked.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    setOrder(createRequestOrder(source))
  }

  return (
    <main ref={mainRef} id="top" tabIndex={-1} className="mx-auto min-h-screen max-w-6xl px-5 py-10 wrap-anywhere sm:px-8 sm:py-14 lg:px-12 lg:py-20">
      <Hero onRequest={(event) => openRequest(event, { kind: 'quick' })} />

      <div className="mt-10 sm:mt-14">
        <Advantages />
        <Services onCalculatorLinkClick={followServiceLink} onIndividualRequest={(event) => openRequest(event, { kind: 'individual' })} />
        <Calculator details={details} serviceId={serviceId} result={result} onDetailsChange={updateDetails} onServiceChange={selectService} onRequest={(event) => openRequest(event, { kind: 'calculator', result })} />
        <WorksGallery />
        <Reviews />
        <RequestForm
          order={order}
          previousCalculation={hasPreviousCalculation(order, result)}
          onScenarioChange={(kind) => { if (!orderLocked.current) setOrder(createRequestOrder({ kind })) }}
          onOrderLockChange={(locked) => { orderLocked.current = locked }}
        />
      </div>
    </main>
  )
}
