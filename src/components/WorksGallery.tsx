import { useEffect, useRef, useState } from 'react'
import { galleryWorks } from '../lib/galleryWorks'
import { Button } from './Button'
import { Card } from './Card'
import { GalleryImagePair } from './GalleryImagePair'
import { GalleryLightbox } from './GalleryLightbox'

export function WorksGallery() {
  const section = useRef<HTMLElement>(null)
  const [loadImages, setLoadImages] = useState(() => typeof IntersectionObserver !== 'function')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const activeWork = activeIndex === null ? undefined : galleryWorks[activeIndex]

  useEffect(() => {
    if (loadImages || !section.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLoadImages(true)
    }, { rootMargin: '600px 0px' })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [loadImages])

  function closeLightbox() {
    setActiveIndex(null)
    opener.current?.focus({ preventScroll: true })
  }

  return (
    <section
      ref={section}
      id="works"
      aria-labelledby="works-heading"
      tabIndex={-1}
      className="border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12"
    >
      <h2 id="works-heading" className="text-balance">Чистота, которую видно</h2>
      <p className="mt-3 max-w-[54ch] text-pretty">
        Сравните одно и то же помещение до и после уборки. Откройте пару, чтобы рассмотреть детали.
      </p>
      <p className="mt-4 max-w-fit rounded-xl bg-accent-soft px-4 py-2.5 text-heading">
        <strong>Демонстрационные материалы.</strong> Не являются фотографиями реальных работ компании.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {galleryWorks.map((work, index) => (
          <Card key={work.id} className="flex min-w-0 flex-col max-sm:p-4 sm:max-xl:p-5">
            <h3 className="text-balance">{work.title}</h3>
            {work.isDemonstration && <p className="mt-1 text-sm">Сгенерированные изображения</p>}
            <div className="mt-auto pt-4">
              <GalleryImagePair work={work} loadImages={loadImages} />
              <Button
                variant="secondary"
                aria-haspopup="dialog"
                aria-label={`Увеличить фотографии: ${work.title}`}
                className="mt-4 w-full touch-manipulation"
                onClick={(event) => {
                  opener.current = event.currentTarget
                  setActiveIndex(index)
                }}
              >
                Увеличить фотографии
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {activeWork && activeIndex !== null && (
        <GalleryLightbox
          work={activeWork}
          index={activeIndex}
          count={galleryWorks.length}
          onNavigate={setActiveIndex}
          onClose={closeLightbox}
        />
      )}
    </section>
  )
}
