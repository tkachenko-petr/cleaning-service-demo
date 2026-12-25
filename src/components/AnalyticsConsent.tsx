import { useLayoutEffect, useRef } from 'react'
import { choose, snapshot } from '../analytics/consent'
import './AnalyticsConsent.css'

const messages = {
  pending: 'Выбор пока не сделан. Аналитика выключена.',
  granted: 'Вы разрешили аналитику.',
  denied: 'Вы отказались от аналитики.',
  error: 'Аналитика выключена в этой вкладке. Не удалось подтвердить сохранение выбора. В других вкладках и после перезагрузки может действовать прежняя настройка.',
}
const link = 'inline-flex min-h-9 items-center rounded text-heading underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-heading'

export function AnalyticsConsent({ state, settings, close }: {
  state: ReturnType<typeof snapshot>
  settings: boolean
  close: () => void
}) {
  const panel = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const element = panel.current
    if (!element) return
    const root = document.documentElement
    const revealFocus = () => {
      const active = document.activeElement
      if (!(active instanceof HTMLElement) || active === document.body || element.contains(active)) return
      if (getComputedStyle(element).position !== 'fixed') return
      const rect = active.getBoundingClientRect()
      const top = element.getBoundingClientRect().top
      if (rect.height < top && rect.bottom > top - 8 && rect.top < innerHeight) {
        window.scrollBy(0, rect.bottom - top + 8)
      }
    }
    const resize = new ResizeObserver(() => {
      root.style.setProperty('--cookie-height', element.offsetHeight + 'px')
      revealFocus()
    })
    resize.observe(element)
    document.addEventListener('focusin', revealFocus)
    if (settings) {
      element.focus({ preventScroll: true })
      if (getComputedStyle(element).position !== 'fixed') element.scrollIntoView()
    }
    return () => {
      resize.disconnect()
      document.removeEventListener('focusin', revealFocus)
      root.style.removeProperty('--cookie-height')
    }
  }, [settings])

  function decide(decision: 'granted' | 'denied') {
    choose(decision)
    if (snapshot() !== 'error') close()
  }

  return (
    <aside ref={panel} tabIndex={-1} aria-labelledby="cookie-title"
      className="cookie-panel fixed inset-x-0 z-10 mx-auto grid items-center rounded-2xl border border-card-border bg-surface p-3 text-sm leading-snug text-heading focus-visible:outline-2 focus-visible:outline-heading md:px-5">
      <div>
        <p id="cookie-title" className="sr-only">Настройки cookie</p>
        <p><strong>Учебный режим.</strong> Это демонстрационный проект для портфолио. Разрешите учитывать расчёты и заявки без передачи данных внешним сервисам? Отказ не ограничит сайт.</p>
        <div className="flex flex-wrap gap-x-4 font-semibold decoration-accent">
          <a className={link} href={import.meta.env.BASE_URL + 'cookies/'} aria-label="О cookie — правила использования">О cookie</a>
          <a className={link} href={import.meta.env.BASE_URL + 'analytics-consent/'}>Согласие на аналитику</a>
        </div>
        {(settings || state === 'error') && <p role="status" className="mb-2 font-semibold">{messages[state]}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="cookie-choice" onClick={() => decide('granted')}>Разрешить аналитику</button>
        <button type="button" className="cookie-choice" onClick={() => decide('denied')}>{state === 'granted' ? 'Отозвать согласие' : 'Отказаться'}</button>
        {settings && <button type="button" className={link + ' col-span-2 justify-center'} onClick={close}>Закрыть без изменений</button>}
      </div>
    </aside>
  )
}
