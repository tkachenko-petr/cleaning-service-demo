import { useState, type MouseEventHandler, type ReactNode } from 'react'
import { type CalculatorDetails } from '../lib/calculatorDraft'
import { findCleaningService, normalizeArea } from '../lib/cleaningCalculator'
import { cleaningExtras } from '../lib/cleaningExtras'
import { type CleaningOrderResult } from '../lib/cleaningOrder'
import { cleaningServices } from '../lib/cleaningServices'
import { ButtonLink } from './Button'
import { Card } from './Card'

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })
const focusStyle = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading'
const fieldStyle = `mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-field-border bg-surface px-3 py-2 text-button text-heading aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error ${focusStyle}`
const errorPanel = 'border border-error/40 bg-error/5 text-error'
const { windows, oven } = cleaningExtras

const windowGroups = [
  {
    title: 'Створки с фиксированным тарифом',
    hint: `До ${windows.maximumPricedQuantity} створок суммарно. Пустое поле или 0 означает, что этот вид не выбран.`,
    fields: [
      { name: 'standardWindows', label: 'Стандартные створки', hint: `До ${decimal.format(windows.standard.maxArea)} м² · ${rubles.format(windows.standard.pricePerSash)} за створку` },
      { name: 'largeWindows', label: 'Увеличенные створки', hint: `Свыше ${decimal.format(windows.large.minAreaExclusive)} до ${decimal.format(windows.large.maxArea)} м² · ${rubles.format(windows.large.pricePerSash)} за створку` },
    ],
  },
  {
    title: 'Окна с индивидуальной стоимостью',
    hint: 'Если такие окна есть, укажите их количество для согласования цены с менеджером.',
    fields: [
      { name: 'panoramicWindows', label: windows.panoramic.title, hint: '' },
      { name: 'nonstandardWindows', label: windows.nonstandard.title, hint: '' },
    ],
  },
] as const

type CalculatorProps = {
  details: CalculatorDetails
  serviceId: string
  result: CleaningOrderResult
  onDetailsChange: (changes: Partial<CalculatorDetails>) => void
  onServiceChange: (serviceId: string) => void
  onRequest: MouseEventHandler<HTMLAnchorElement>
}

function ValidationMessage({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} className={`flex items-start gap-2 font-semibold text-error ${className}`}>
      <span aria-hidden="true" className="mt-1 inline-grid size-4 shrink-0 place-items-center rounded-full border border-current text-xs leading-none">!</span>
      <span>{children}</span>
    </p>
  )
}

function CalculatorResult({ result, serviceTitle, showWarning, onRequest }: { result: CleaningOrderResult; serviceTitle?: string; showWarning: boolean; onRequest: MouseEventHandler<HTMLAnchorElement> }) {
  const price = result.ok ? result.totalPrice ?? result.knownPrice : null

  return (
    <Card className="min-w-0 self-start">
      <h3>Расчёт стоимости</h3>
      <div role="status" aria-atomic="true" className={`mt-4 rounded-xl p-4 sm:p-5 ${showWarning ? errorPanel : 'bg-accent-soft text-heading'}`}>
        {result.ok ? (
          <>
            <p className="font-semibold">{result.requiresIndividualQuote ? 'Известная часть стоимости' : 'Полная предварительная стоимость'}</p>
            {price !== null && <p className="mt-1 font-bold tabular-nums text-heading-2">{rubles.format(price)}</p>}
            {result.requiresIndividualQuote && <p className="mt-2">Полная цена неизвестна. {result.message}</p>}
          </>
        ) : (
          <p className={showWarning ? 'font-semibold' : undefined}>
            {showWarning ? 'Исправьте ошибки в выделенных полях, чтобы увидеть стоимость.' : 'Укажите площадь, чтобы увидеть расчёт.'}
          </p>
        )}
      </div>

      {result.ok && result.base && (
        <>
          <dl className="mt-5 space-y-3">
            <div><dt className="font-semibold text-heading">Вид уборки</dt><dd>{serviceTitle}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4"><dt>Площадь</dt><dd>{decimal.format(result.base.area)} м²</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4"><dt>Базовая стоимость</dt><dd>{rubles.format(result.base.basePrice)}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4">
              <dt>{result.requiresIndividualQuote ? 'Дополнительные услуги с известной ценой' : 'Дополнительные услуги'}</dt>
              <dd>{rubles.format(result.extrasPrices.total)}</dd>
            </div>
          </dl>
          {result.base.minimumApplied && <p className="mt-4">Применена минимальная стоимость выбранного вида уборки.</p>}
          <p className="mt-4">Расчёт предварительный.</p>
        </>
      )}

      <ButtonLink href="#contacts" onClick={onRequest} className="mt-5 w-full touch-manipulation sm:w-auto">
        {result.ok ? 'Оставить заявку' : 'Оставить заявку без расчёта'}
      </ButtonLink>
    </Card>
  )
}

export function Calculator({ details, serviceId, result, onDetailsChange, onServiceChange, onRequest }: CalculatorProps) {
  const [areaEdited, setAreaEdited] = useState(false)
  const service = findCleaningService(serviceId)
  const area = normalizeArea(details.area)
  const areaError = areaEdited && !area.ok ? area.message : ''
  const windowErrors = !result.ok && 'windowErrors' in result ? result.windowErrors : undefined
  const limitError = windowErrors?.limit
  const showWarning = !result.ok && (areaEdited || result.code !== 'area_required')

  return (
    <section id="calculator" aria-labelledby="calculator-heading" tabIndex={-1} className="border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12">
      <h2 id="calculator-heading" className="text-balance">Калькулятор стоимости уборки</h2>
      <p className="mt-3 max-w-[55ch] text-pretty">Выберите вид уборки, укажите площадь и добавьте нужные услуги.</p>

      <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="min-w-0 space-y-6 max-[22.5rem]:p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="calculator-service" className="font-semibold text-heading">Вид уборки</label>
              <select id="calculator-service" name="service" value={service?.id ?? ''} onChange={(event) => onServiceChange(event.target.value)} className={`${fieldStyle} max-[22.5rem]:px-2`} required aria-invalid={!service} aria-describedby={service ? undefined : 'calculator-service-error'}>
                <option value="" disabled>Выберите вид уборки</option>
                {cleaningServices.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
              </select>
              {!service && <ValidationMessage id="calculator-service-error" className="mt-2">Выберите доступный вид уборки.</ValidationMessage>}
            </div>

            <div className="min-w-0">
              <label htmlFor="calculator-area" className="font-semibold text-heading">Площадь, м²</label>
              <input
                id="calculator-area" name="area" type="text" inputMode="decimal" autoComplete="off" required
                value={details.area} className={fieldStyle} aria-invalid={!!areaError}
                aria-describedby={areaError ? 'calculator-area-error calculator-area-hint' : 'calculator-area-hint'}
                onChange={(event) => {
                  setAreaEdited(true)
                  onDetailsChange({ area: event.target.value })
                }}
                onBlur={() => setAreaEdited(true)}
              />
              {areaError && <ValidationMessage id="calculator-area-error" className="mt-2">{areaError}</ValidationMessage>}
              <p id="calculator-area-hint" className="mt-2">От 1 до 300 м², например 27,3.</p>
            </div>
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-card-border px-3 py-2 font-semibold text-heading">
            <input name="oven" type="checkbox" checked={details.oven} onChange={(event) => onDetailsChange({ oven: event.target.checked })} className={`size-5 shrink-0 accent-accent ${focusStyle}`} />
            <span>{oven.title} · {rubles.format(oven.price)}</span>
          </label>

          {windowGroups.map(({ title, hint, fields }, index) => (
            <fieldset key={title} className="min-w-0 space-y-3">
              <legend className="font-semibold text-heading">{title}</legend>
              <p id={`calculator-windows-hint-${index}`}>{hint}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(({ name, label, hint: fieldHint }) => {
                  const id = `calculator-${name}`
                  const error = windowErrors?.fields[name]
                  const sharesLimitError = index === 0 && !!limitError
                  const describedBy = [
                    error && `${id}-error`,
                    sharesLimitError && 'calculator-window-limit-error',
                    `calculator-windows-hint-${index}`,
                    fieldHint && `${id}-hint`,
                  ].filter(Boolean).join(' ')

                  return (
                    <div key={name} className="flex min-w-0 flex-col">
                      <label htmlFor={id} className="font-semibold text-heading">{label}</label>
                      {fieldHint && <p id={`${id}-hint`} className="mt-1 flex-1">{fieldHint}</p>}
                      <input
                        id={id} name={name} type="text" inputMode="numeric" autoComplete="off" placeholder="0"
                        className={fieldStyle} value={details[name]} aria-describedby={describedBy} aria-invalid={!!error || sharesLimitError}
                        onChange={(event) => onDetailsChange({ [name]: event.target.value })}
                      />
                      {error && <ValidationMessage id={`${id}-error`} className="mt-2">{error}</ValidationMessage>}
                    </div>
                  )
                })}
              </div>
              {index === 0 && limitError && (
                <ValidationMessage id="calculator-window-limit-error" className={`rounded-lg p-3 ${errorPanel}`}>
                  {limitError}
                </ValidationMessage>
              )}
            </fieldset>
          ))}
        </Card>
        <CalculatorResult result={result} serviceTitle={service?.title} showWarning={showWarning} onRequest={onRequest} />
      </div>
    </section>
  )
}
