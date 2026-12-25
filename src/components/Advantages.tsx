import { Card } from './Card'

const advantages = [
  {
    title: 'Несколько видов уборки',
    description: 'Поддерживающая, генеральная и уборка после ремонта — выберите подходящий вариант',
    icon: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  },
  {
    title: 'Предварительный расчёт стоимости',
    description: 'Узнайте ориентировочную цену по площади и выбранным услугам',
    icon: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 7h8m-8 4h2m4 0h2m-8 3h2m4 0h2m-8 3h2m4 0h2" />
      </>
    ),
  },
  {
    title: 'Заявка без калькулятора',
    description: 'Если удобнее обсудить детали с менеджером, можно оставить заявку без расчёта',
    icon: <path d="M7 16l-4 4V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7Zm1-7h8m-8 3h5" />,
  },
] as const

export function Advantages() {
  return (
    <section
      id="advantages"
      aria-labelledby="advantages-heading"
      tabIndex={-1}
      className="border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12"
    >
      <h2 id="advantages-heading" className="text-balance">Уборка без лишних сложностей</h2>
      <p className="mt-3 max-w-[52ch] text-pretty">
        На сайте можно будет выбрать вид уборки и решить, как оформить заявку.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {advantages.map(({ title, description, icon }) => (
          <Card key={title} className="min-w-0">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <svg aria-hidden="true" focusable="false" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
            </span>
            <h3 className="mt-4 text-balance">{title}</h3>
            <p className="mt-2">{description}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}
