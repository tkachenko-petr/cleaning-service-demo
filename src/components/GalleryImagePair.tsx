import { useState } from 'react'
import type { GalleryImage, GalleryWork } from '../lib/galleryWorks'

const lightboxSizes = '(min-width: 64rem) 29rem, (min-width: 40rem) calc(50vw - 3rem), calc(100vw - 4rem)'

function GalleryFigure({ image, label, enlarged, loadImages }: { image: GalleryImage; label: 'До' | 'После'; enlarged: boolean; loadImages: boolean }) {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="min-w-0 overflow-hidden rounded-xl border border-card-border bg-canvas">
      {!loadImages ? (
        <div className="aspect-4/3" role="img" aria-label={image.alt} />
      ) : failed ? (
        <div className="grid aspect-4/3 place-items-center px-2 text-center text-sm leading-tight" role="img" aria-label={`Не удалось загрузить изображение. ${image.alt}`}>
          Изображение недоступно
        </div>
      ) : (
        <img
          src={enlarged ? image.full : image.thumbnail}
          srcSet={enlarged ? `${image.thumbnail} 400w, ${image.full} 1024w` : undefined}
          sizes={enlarged ? lightboxSizes : undefined}
          alt={image.alt}
          width={enlarged ? 1024 : 400}
          height={enlarged ? 768 : 300}
          loading={enlarged ? 'eager' : 'lazy'}
          decoding="async"
          className="aspect-4/3 w-full object-contain"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption className={`px-2.5 py-1.5 text-sm font-semibold text-heading ${label === 'После' ? 'bg-accent-soft' : 'bg-canvas'}`}>
        {label}
      </figcaption>
    </figure>
  )
}

export function GalleryImagePair({ work, enlarged = false, loadImages = true }: { work: GalleryWork; enlarged?: boolean; loadImages?: boolean }) {
  return (
    <div className={enlarged ? 'grid gap-4 sm:grid-cols-2' : 'grid grid-cols-2 gap-2'}>
      <GalleryFigure key={`${work.id}-before`} image={work.before} label="До" enlarged={enlarged} loadImages={loadImages} />
      <GalleryFigure key={`${work.id}-after`} image={work.after} label="После" enlarged={enlarged} loadImages={loadImages} />
    </div>
  )
}
