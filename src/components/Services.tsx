import type { MouseEventHandler } from 'react'
import { cleaningServices } from '../lib/cleaningServices'
import { ButtonLink } from './Button'
import { Card } from './Card'

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

type ServicesProps = {
  onCalculatorLinkClick: MouseEventHandler<HTMLAnchorElement>
  onIndividualRequest: MouseEventHandler<HTMLAnchorElement>
}

export function Services({ onCalculatorLinkClick, onIndividualRequest }: ServicesProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      tabIndex={-1}
      className="border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12"
    >
      <h2 id="services-heading" className="text-balance">Услуги и цены</h2>
      <p className="mt-3 max-w-[55ch] text-pretty">
        Сравните виды уборки, тарифы за квадратный метр и минимальную стоимость заказа.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cleaningServices.map(({ id, title, description, pricePerSquareMeter, minimumPrice }) => (
          <Card key={id} className="flex min-w-0 flex-col">
            <h3 className="text-balance">{title}</h3>
            <p className="mt-2">{description}</p>

            <div className="mt-auto pt-5">
              <p className="font-semibold tabular-nums text-heading-2 text-heading">
                {rubles.format(pricePerSquareMeter)}
                <span className="text-body font-medium text-muted">/м²</span>
              </p>
              <p className="mt-1 tabular-nums">Минимальный заказ — {rubles.format(minimumPrice)}</p>
              <ButtonLink
                href={`?service=${id}#calculator`}
                onClick={onCalculatorLinkClick}
                aria-label={`Рассчитать стоимость: ${title}`}
                className="mt-5 w-full touch-manipulation"
              >
                Рассчитать стоимость
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-4">Стоимость предварительная и зависит от площади и выбранных дополнительных услуг.</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card bg-accent-soft p-5 sm:p-6">
        <p className="max-w-[52ch] text-heading">
          Нужна уборка офиса или нестандартные работы? Стоимость согласовывается индивидуально.
        </p>
        <ButtonLink href="#contacts" onClick={onIndividualRequest} variant="secondary" className="w-full touch-manipulation sm:w-auto">
          Оставить заявку
        </ButtonLink>
      </div>
    </section>
  )
}
