import { useEffect, useRef, type RefObject } from 'react'

const scrollKeys = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'])

export function useInitialAnchor(scope: RefObject<HTMLElement | null>, findTarget: (scope: HTMLElement, id: string) => Element | undefined) {
  const initialAnchorHandled = useRef(false)
  useEffect(() => {
    const container = scope.current
    if (!container || initialAnchorHandled.current) return
    const hash = window.location.hash

    let id: string
    try {
      id = decodeURIComponent(hash.slice(1))
    } catch {
      return
    }
    if (!id) return
    const target = findTarget(container, id)
    if (!target) return

    const pending = new AbortController()
    const viewport = container.ownerDocument.documentElement
    const listeners = { signal: pending.signal, capture: true, passive: true }
    let frame: number | undefined
    const cancel = () => {
      initialAnchorHandled.current = true
      pending.abort()
    }

    window.addEventListener('wheel', cancel, listeners)
    window.addEventListener('touchmove', cancel, listeners)
    window.addEventListener('keydown', event => {
      if (scrollKeys.has(event.key)) cancel()
    }, listeners)
    window.addEventListener('pointerdown', event => {
      if (event.target === viewport || event.clientX >= viewport.clientWidth) cancel()
    }, listeners)
    window.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) cancel()
    }, listeners)
    window.addEventListener('hashchange', cancel, listeners)
    window.addEventListener('popstate', cancel, listeners)

    // Resolve layout first so ready includes the faces requested by the mounted content.
    target.getBoundingClientRect()
    void container.ownerDocument.fonts.ready.then(() => {
      if (pending.signal.aborted) return
      frame = window.requestAnimationFrame(() => {
        if (pending.signal.aborted) return
        cancel()
        if (window.location.hash === hash && container.contains(target)) {
          target.scrollIntoView({ block: 'start', behavior: 'instant' })
        }
      })
    })

    return () => {
      pending.abort()
      if (frame !== undefined) window.cancelAnimationFrame(frame)
    }
  }, [scope, findTarget])
}
