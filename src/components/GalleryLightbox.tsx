import { useEffect, useRef, type KeyboardEvent } from 'react'
import type { GalleryWork } from '../lib/galleryWorks'
import { Button } from './Button'
import { GalleryImagePair } from './GalleryImagePair'

type GalleryLightboxProps = {
  work: GalleryWork
  index: number
  count: number
  onNavigate: (index: number) => void
  onClose: () => void
}

export function GalleryLightbox({ work, index, count, onNavigate, onClose }: GalleryLightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) {
      element.showModal()
      closeButton.current?.focus({ preventScroll: true })
    }
  }, [])

  function move(step: -1 | 1) {
    const nextIndex = index + step
    if (nextIndex < 0 || nextIndex >= count) return
    if ((step < 0 && nextIndex === 0) || (step > 0 && nextIndex === count - 1)) {
      closeButton.current?.focus()
    }
    onNavigate(nextIndex)
  }

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return
    const controls = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <dialog
      ref={dialog}
      id="gallery-lightbox"
      aria-labelledby="gallery-lightbox-title"
      aria-describedby={work.isDemonstration ? 'gallery-lightbox-description' : undefined}
      className="@container m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-card border border-card-border bg-surface text-muted shadow-xl backdrop:bg-heading/65"
      onClose={onClose}
      onKeyDown={trapTab}
    >
      <div className="flex flex-col-reverse items-start justify-between gap-2 border-b border-card-border p-4 sm:gap-4 sm:px-6 @min-[17rem]:flex-row">
        <div className="min-w-0">
          <h2 id="gallery-lightbox-title" className="text-heading-3 text-balance">{work.title}</h2>
          {work.isDemonstration && (
            <p id="gallery-lightbox-description" className="mt-1 text-sm">
              Демонстрационный пример. Изображения сгенерированы.
            </p>
          )}
        </div>
        <button
          ref={closeButton}
          type="button"
          aria-label="Закрыть окно галереи"
          className="grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center self-end rounded-xl border border-field-border bg-surface text-heading hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading @min-[17rem]:self-start"
          onClick={() => dialog.current?.close()}
        >
          <span aria-hidden="true" className="text-2xl leading-none">×</span>
        </button>
      </div>

      <div className="p-4 sm:p-6">
        <GalleryImagePair work={work} enlarged />
      </div>

      <div className="grid items-center gap-2 border-t border-card-border p-4 sm:px-6 @min-[17rem]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <p role="status" aria-atomic="true" className="text-center text-sm font-semibold tabular-nums text-heading @min-[17rem]:col-start-2 @min-[17rem]:row-start-1">
          <span className="sr-only">{work.title}. </span>{index + 1} из {count}
        </p>
        <Button
          variant="secondary"
          aria-label="Назад, предыдущий пример"
          className="touch-manipulation max-sm:px-3 @min-[17rem]:col-start-1 @min-[17rem]:row-start-1 @min-[17rem]:justify-self-start"
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          Назад
        </Button>
        <Button
          variant="secondary"
          aria-label="Далее, следующий пример"
          className="touch-manipulation max-sm:px-3 @min-[17rem]:col-start-3 @min-[17rem]:row-start-1 @min-[17rem]:justify-self-end"
          disabled={index === count - 1}
          onClick={() => move(1)}
        >
          Далее
        </Button>
      </div>
    </dialog>
  )
}
