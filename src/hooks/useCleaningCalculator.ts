import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { analytics } from '../analytics/consent'
import { calculateDraft, emptyCalculatorDetails, serviceFromSearch, type CalculatorDetails } from '../lib/calculatorDraft'

export function useCleaningCalculator() {
  const [details, setDetails] = useState(emptyCalculatorDetails)
  const [serviceId, setServiceId] = useState(() => serviceFromSearch(window.location.search))
  const edited = useRef(false)
  const result = calculateDraft(serviceId, details)

  useLayoutEffect(() => {
    if (!edited.current) return
    edited.current = false
    if (result.ok && result.totalPrice !== null) analytics.track('calculator_complete')
  }, [result])

  useEffect(() => {
    const syncService = () => setServiceId(serviceFromSearch(window.location.search))
    window.addEventListener('popstate', syncService)
    return () => window.removeEventListener('popstate', syncService)
  }, [])

  function updateDetails(changes: Partial<CalculatorDetails>) {
    edited.current = true
    setDetails((current) => ({ ...current, ...changes }))
  }

  function selectService(id: string) {
    edited.current = id !== serviceId
    const url = new URL(window.location.href)
    url.searchParams.set('service', id)
    window.history.replaceState(window.history.state, '', url)
    setServiceId(id)
  }

  function followServiceLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    const url = new URL(event.currentTarget.href)
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
    const next = serviceFromSearch(url.search)
    edited.current = next !== serviceId
    setServiceId(next)

    const calculator = document.getElementById('calculator')
    calculator?.focus({ preventScroll: true })
    calculator?.scrollIntoView()
  }

  return { details, serviceId, result, updateDetails, selectService, followServiceLink }
}
