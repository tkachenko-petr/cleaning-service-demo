import type { MouseEventHandler } from 'react'
import interiorCompact from '../assets/hero/interior-768.webp'
import interiorFull from '../assets/hero/interior-1374.webp'
import { ButtonLink } from './Button'

// Keep the slot sizes in sync with the responsive preload in index.html.
const heroImageSizes = '(min-width: 80rem) 27.8rem, (min-width: 72rem) 28.2rem, (min-width: 64rem) calc((100vw - 8.5rem) / 2.25), (min-width: 38.5rem) 36rem, calc(100vw - 2.5rem)'

function HeroVisual() {
  return (
    <figure className="w-full max-w-xl lg:max-w-none">
      <img
        src={interiorCompact}
        srcSet={`${interiorCompact} 768w, ${interiorFull} 1374w`}
        sizes={heroImageSizes}
        alt="Светлая гостиная с бежевым диваном, бирюзовыми подушками и деревянным полом"
        width={1374}
        height={1145}
        loading="eager"
        fetchPriority="high"
        className="block aspect-[4/3] w-full rounded-card border border-card-border bg-accent-soft object-cover object-[50%_60%] shadow-card lg:aspect-[6/5]"
      />
      <figcaption className="mt-2 text-right text-sm">Иллюстративное изображение</figcaption>
    </figure>
  )
}

export function Hero({ onRequest }: { onRequest: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <section aria-labelledby="hero-heading" className="grid items-center gap-8 sm:gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-14">
      <div className="min-w-0">
        <p className="mb-4 inline-block rounded-full bg-accent-soft px-3 py-1.5 font-semibold text-heading">
          Клининг в Казани
        </p>
        <h1 id="hero-heading" className="text-balance font-bold tracking-tight max-[22.5rem]:text-[length:calc(var(--text-heading-1)*0.9)]">
          Профессиональная уборка квартир в Казани
        </h1>
        <p className="mt-5 max-w-[44ch] text-pretty">
          Поддерживающая, генеральная и уборка после ремонта. Рассчитайте предварительную стоимость и оставьте заявку
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-4">
          <ButtonLink href="#calculator" className="touch-manipulation">
            Рассчитать стоимость
          </ButtonLink>
          <ButtonLink href="#contacts" onClick={onRequest} variant="secondary" className="touch-manipulation">
            Оставить заявку
          </ButtonLink>
        </div>
        <p className="mt-[1.125rem] w-fit rounded-xl bg-[#e0f3f1] px-3.5 py-2 text-[0.94rem] leading-[1.35] font-semibold text-balance text-[#0c686b]">
          Демоверсия · Реальные заказы не принимаются
        </p>
      </div>

      <HeroVisual />
    </section>
  )
}
