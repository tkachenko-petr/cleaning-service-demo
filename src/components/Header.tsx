import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { homeHref, homeSectionHref, siteNavigation, type PublicPage } from '../lib/siteNavigation'
import { Button } from './Button'

const linkFocus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading'

function moveFocusFromHiddenControl(focused: Element | null, toggle: HTMLButtonElement | null, nav: HTMLElement | null) {
  if (!toggle || !nav) return
  if (focused === toggle && toggle.getClientRects().length === 0) {
    nav.querySelector('a')?.focus()
  } else if (nav.contains(focused) && nav.getClientRects().length === 0) {
    toggle.focus()
  }
}

export function Header({ page }: { page: PublicPage }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return

    const root = document.documentElement
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize[0].blockSize
      root.style.setProperty('--site-header-height', `${Math.ceil(height)}px`)
    })
    observer.observe(header, { box: 'border-box' })

    return () => {
      observer.disconnect()
      root.style.removeProperty('--site-header-height')
    }
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onBreakpoint = () => {
      moveFocusFromHiddenControl(document.activeElement, toggleRef.current, navRef.current)
      setIsMenuOpen(false)
    }
    desktop.addEventListener('change', onBreakpoint)
    return () => desktop.removeEventListener('change', onBreakpoint)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setIsMenuOpen(false)
    }
    window.addEventListener('pointerdown', outside, true)
    return () => window.removeEventListener('pointerdown', outside, true)
  }, [isMenuOpen])

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-20 border-b border-card-border bg-surface"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsMenuOpen(false)
        } else if (!event.relatedTarget) {
          // A display change can blur the old control before matchMedia dispatches.
          moveFocusFromHiddenControl(event.target, toggleRef.current, navRef.current)
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isMenuOpen && toggleRef.current?.getClientRects().length) {
          setIsMenuOpen(false)
          toggleRef.current.focus()
        }
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8 lg:flex-nowrap lg:px-12">
        <a
          href={homeHref(page)}
          onClick={() => setIsMenuOpen(false)}
          className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-lg font-bold text-heading ${linkFocus}`}
        >
          <span aria-hidden="true" className="h-5 w-1 shrink-0 rounded-full bg-accent" />
          <span className="wrap-anywhere">Чисто и Ясно</span>
        </a>

        <Button
          ref={toggleRef}
          variant="secondary"
          className="ml-auto shrink-0 lg:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          Меню
        </Button>

        <nav
          ref={navRef}
          id="site-navigation"
          aria-label="Основная навигация"
          className={`${isMenuOpen ? 'block' : 'hidden'} absolute inset-x-0 top-full max-h-[calc(100dvh_-_var(--site-header-height,4.5rem))] overflow-y-auto border-b border-card-border bg-surface shadow-card lg:static lg:block lg:max-h-none lg:min-w-0 lg:overflow-visible lg:border-0 lg:shadow-none`}
        >
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-2 sm:px-8 lg:flex-row lg:flex-wrap lg:justify-end lg:p-0">
            {siteNavigation.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={homeSectionHref(page, id)}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-button font-semibold wrap-anywhere text-heading hover:bg-accent-soft ${linkFocus}`}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
