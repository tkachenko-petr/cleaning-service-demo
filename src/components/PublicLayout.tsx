import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { analytics, snapshot, subscribe } from '../analytics/consent'
import { AnalyticsConsent } from './AnalyticsConsent'
import type { PublicPage } from '../lib/siteNavigation'
import { Footer } from './Footer'
import { Header } from './Header'

export function PublicLayout({ page, pathname, children }: { page: PublicPage; pathname?: string; children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, snapshot, () => 'pending' as const)
  const [settings, setSettings] = useState(false)
  useEffect(() => {
    function interaction(event: Event) {
      if (!(event.target instanceof Element)) return
      if (event instanceof MouseEvent && (event.button !== 0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey)) return
      const link = event.type === 'click' ? event.target.closest('a') : null
      const control = event.target.closest('input, select, button, textarea')
      if (link?.hash === '#calculator' || control?.closest('#calculator')) analytics.track('calculator_open')
      if (link?.hash === '#contacts' || control?.closest('#contacts')) analytics.track('request_form_open')
    }
    document.addEventListener('click', interaction, true)
    document.addEventListener('input', interaction, true)
    return () => {
      document.removeEventListener('click', interaction, true)
      document.removeEventListener('input', interaction, true)
    }
  }, [])
  function close() {
    setSettings(false)
    document.getElementById(settings ? 'cookie-settings' : page === 'home' ? 'top' : 'legal-main')?.focus()
  }
  return (
    <>
      <a href={page === 'home' ? '#top' : '#legal-main'} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-5 focus:z-30 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-heading focus:outline-2 focus:outline-heading">
        Перейти к содержимому
      </a>
      <Header page={page} />
      {!settings && (state === 'pending' || state === 'error') && <AnalyticsConsent state={state} settings={false} close={close} />}
      {children}
      {settings && <AnalyticsConsent state={state} settings close={close} />}
      <Footer page={page} pathname={pathname} onSettings={() => setSettings(true)} />
    </>
  )
}
