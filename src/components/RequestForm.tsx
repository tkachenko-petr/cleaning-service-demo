import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { analytics } from '../analytics/consent'
import { callbackTimeOptions, isCallbackTime, type CallbackTime } from '../lib/callbackTime'
import { findCleaningService } from '../lib/cleaningCalculator'
import { cleaningExtras } from '../lib/cleaningExtras'
import { cleaningServices } from '../lib/cleaningServices'
import { mockRequestScenarios, type MockRequestScenario } from '../lib/mockRequestApi'
import { loadRequestConsentVersion } from '../lib/requestConsent'
import { createRequestFlow, hasUnconfirmedRequest, locksRequest, type SubmissionState } from '../lib/requestFlow'
import { formatRequestPrice } from '../lib/requestPresentation'
import type { RequestOrder } from '../lib/requestOrder'
import { prepareRequestData, type RequestExtra } from '../lib/requestSubmission'
import { normalizeName, normalizePhone, validateRequestContacts, type RequestContacts, type RequestContactsResult } from '../lib/requestValidation'
import { Button, ButtonLink } from './Button'
import { Card } from './Card'
import { RequestFeedback } from './RequestFeedback'

const services = [
  { id: '', title: 'Пока не определился' },
  ...cleaningServices,
  { id: 'individual', title: 'Индивидуальный расчёт' },
] as const

const contactFields = [
  { name: 'name', label: 'Имя', type: 'text', hint: 'Как к вам обращаться?' },
  { name: 'phone', label: 'Телефон', type: 'tel', hint: 'Номер можно начать с +7 или 8.' },
] as const

const fieldStyle = 'mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-field-border bg-surface px-3 py-2 text-button text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error'
const extras = [
  { name: 'oven', title: cleaningExtras.oven.title },
  { name: 'standardWindows', title: 'Стандартные створки' },
  { name: 'largeWindows', title: 'Увеличенные створки' },
  { name: 'panoramicWindows', title: cleaningExtras.windows.panoramic.title },
  { name: 'nonstandardWindows', title: cleaningExtras.windows.nonstandard.title },
] as const

type QuickService = Exclude<(typeof services)[number]['id'], 'individual'>
type ValidationAttempt = Extract<RequestContactsResult, { ok: false }>
type RequestFormProps = {
  order: RequestOrder
  previousCalculation: boolean
  onScenarioChange: (kind: 'quick' | 'individual') => void
  onOrderLockChange: (locked: boolean) => void
}
type Calculation = NonNullable<Exclude<RequestOrder, { kind: 'quick' }>['calculation']>

function OrderSummary({ calculation, previousCalculation, onQuickRequest, locked }: {
  calculation: Calculation; previousCalculation: boolean; onQuickRequest: () => void; locked: boolean;
}) {
  const { base, selection, extrasPrices } = calculation
  const chosenExtras = extras.filter(({ name }) => selection[name])
  const estimate = calculation
  const price = calculation.requiresIndividualQuote ? estimate.knownPrice : estimate.totalPrice

  return (
    <section aria-labelledby="request-order-heading" className="mb-6 rounded-xl border border-card-border bg-canvas p-4 sm:p-5">
      <h3 id="request-order-heading">Параметры вашего заказа</h3>
      {previousCalculation && (
        <p id="request-previous-calculation" tabIndex={-1} className="mt-3 rounded-lg border border-error/40 bg-surface p-3 font-semibold text-error focus-visible:outline-2 focus-visible:outline-heading">
          В форме сохранён предыдущий расчёт. Чтобы обновить параметры, снова нажмите «Оставить заявку» в калькуляторе.
        </p>
      )}
      {base && (
        <dl className="mt-3 space-y-2">
          <div><dt className="font-semibold text-heading">Вид уборки</dt><dd>{findCleaningService(base.serviceId)?.title}</dd></div>
          <div className="flex flex-wrap justify-between gap-x-4"><dt>Площадь</dt><dd>{base.area.toLocaleString('ru-RU')} м²</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4"><dt>Базовая стоимость</dt><dd>{formatRequestPrice(base.basePrice)}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4"><dt>Известные доплаты</dt><dd>{formatRequestPrice(extrasPrices.total)}</dd></div>
        </dl>
      )}
      {base?.minimumApplied && <p className="mt-2">Применена минимальная стоимость выбранного вида уборки.</p>}
      <p className="mt-3 font-semibold text-heading">Дополнительные услуги</p>
      {chosenExtras.length > 0 ? (
        <ul className="mt-1 list-disc ps-5">
          {chosenExtras.map(({ name, title }) => (
            <li key={name}>{title}{name !== 'oven' && ` · ${selection[name].toLocaleString('ru-RU')} шт.`}</li>
          ))}
        </ul>
      ) : <p>Не выбраны</p>}
      <div className="mt-4 rounded-lg bg-accent-soft p-3 text-heading">
        <p className="font-semibold">{calculation.requiresIndividualQuote ? 'Известная часть стоимости' : 'Предварительная стоимость'}</p>
        {price !== null && <p className="font-bold tabular-nums text-heading-3">{formatRequestPrice(price)}</p>}
        {calculation.requiresIndividualQuote && <p>Полная цена неизвестна. {calculation.message}</p>}
      </div>
      {!locked && <div className="mt-3 flex flex-wrap gap-2">
        <ButtonLink href="#calculator" variant="secondary" className="w-full sm:w-auto">Изменить расчёт</ButtonLink>
        <Button variant="secondary" className="w-full sm:w-auto" onClick={onQuickRequest}>Перейти к заявке без расчёта</Button>
      </div>}
    </section>
  )
}

export function RequestForm({ order, previousCalculation, onScenarioChange, onOrderLockChange }: RequestFormProps) {
  const [contacts, setContacts] = useState<RequestContacts>({ name: '', phone: '' })
  const [quickServiceId, setQuickServiceId] = useState<QuickService>('')
  const [quickExtras, setQuickExtras] = useState<Partial<Record<RequestExtra, boolean>>>({})
  const [attempt, setAttempt] = useState<ValidationAttempt | null>(null)
  const [scenario, setScenario] = useState<MockRequestScenario>('success')
  const [submission, setSubmission] = useState<SubmissionState>({ status: 'idle' })
  const [consentVersion, setConsentVersion] = useState<string | null | undefined>(null)
  const [callbackTime, setCallbackTime] = useState<CallbackTime>(null)
  const [consent, setConsent] = useState({ draft: '', checked: false, error: false })
  const consentRef = useRef<HTMLInputElement>(null)
  const registrationSeen = useRef(false)
  useLayoutEffect(() => {
    if (submission.status !== 'registered' || registrationSeen.current) return
    // Consume this confirmation even if the visitor declined analytics.
    registrationSeen.current = true
    analytics.track('request_success')
  }, [submission.status])

  const [flow] = useState(() => createRequestFlow({
    publish(next) {
      onOrderLockChange(locksRequest(next))
      setSubmission(next)
    },
  }))
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const focusNameAfterReset = useRef(false)
  const calculation = order.kind === 'quick' ? null : order.calculation
  const serviceId = order.kind === 'individual' ? 'individual' : quickServiceId

  const sending = submission.status === 'sending'
  const locked = locksRequest(submission)
  const currentValidation = attempt ? validateRequestContacts(contacts) : null
  const errors = currentValidation?.ok === false ? currentValidation.errors : undefined
  const phone = normalizePhone(contacts.phone)
  const draft = JSON.stringify([consentVersion, callbackTime, normalizeName(contacts.name), phone.ok ? phone.value : contacts.phone,
    order, previousCalculation, order.kind === 'quick' ? quickServiceId : null,
    order.kind === 'quick' ? extras.filter(({ name }) => quickExtras[name]).map(({ name }) => name) : []])
  const choice = consent.draft === draft ? consent : { draft, checked: false, error: false }
  if (consent.draft !== draft) setConsent(choice)

  useEffect(() => {
    let active = true
    void loadRequestConsentVersion().then(version => { if (active) setConsentVersion(version) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!attempt) return

    const field = attempt.errors.name ? nameRef.current : phoneRef.current
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'nearest' })
  }, [attempt])

  useEffect(() => {
    if (submission.status === 'idle' && focusNameAfterReset.current) {
      focusNameAfterReset.current = false
      nameRef.current?.focus()
    }
    if (submission.status === 'idle' || submission.status === 'sending') return
    if (document.activeElement === document.body || statusRef.current?.closest('#contacts')?.contains(document.activeElement)) {
      statusRef.current?.focus()
    }
  }, [submission])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const state = flow.state()
    if (hasUnconfirmedRequest(state)) {
      void flow.retry(scenario)
      return
    }
    if (locksRequest(state)) return
    if (!consentVersion) return

    const prepared = prepareRequestData(contacts, order, previousCalculation, {
      serviceId: quickServiceId,
      extras: extras.filter(({ name }) => quickExtras[name]).map(({ name }) => name),
    })
    if (prepared.kind === 'invalid') {
      setAttempt(prepared.validation)
      return
    }
    if (prepared.kind === 'stale') {
      const warning = document.getElementById('request-previous-calculation')
      warning?.focus({ preventScroll: true })
      warning?.scrollIntoView({ block: 'nearest' })
      return
    }
    setAttempt(null)
    if (!choice.checked) {
      setConsent({ ...choice, error: true })
      consentRef.current?.focus()
      return
    }
    void flow.submit({ ...prepared.data, callbackTime, consent: { granted: true, version: consentVersion } }, scenario)
  }

  function startNewRequest() {
    if (!flow.reset()) return
    registrationSeen.current = false
    setContacts({ name: '', phone: '' })
    setQuickServiceId('')
    setQuickExtras({})
    setCallbackTime(null)
    setConsent({ draft, checked: false, error: false })
    focusNameAfterReset.current = true
    onScenarioChange('quick')
  }

  return (
    <section id="contacts" aria-labelledby="contacts-heading" tabIndex={-1} className="grid gap-6 border-t border-card-border py-8 focus-visible:outline-2 focus-visible:outline-heading sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12">
      <div className="min-w-0 max-w-lg">
        <h2 id="contacts-heading" className="text-balance">Оставьте заявку на уборку</h2>
        <p className="mt-3 max-w-[43ch] text-pretty">Укажите контактные данные для согласования деталей заказа.</p>
        <p className="mt-5 rounded-xl border border-card-border bg-accent-soft px-4 py-3 text-heading">
          <strong>Демонстрационный режим.</strong>{' '}
          Используйте только вымышленные данные. Отправка заявки и регистрация согласия имитируются. Реальные заказы не принимаются.
        </p>
        {import.meta.env.DEV && (
          <details className="mt-5 rounded-xl border border-dashed border-field-border px-4 py-3">
            <summary className="cursor-pointer font-semibold text-heading focus-visible:outline-2 focus-visible:outline-heading">Тестирование Mock API · только разработка</summary>
            <p className="mt-3">Чтобы проверить восстановление после сбоя, выберите «Успех / успешный повтор» перед повторной попыткой.</p>
            <label htmlFor="request-mock-scenario" className="mt-3 block">Ответ на следующую попытку</label>
            <select id="request-mock-scenario" className={fieldStyle} disabled={sending} value={scenario} onChange={(event) => {
              const choice = mockRequestScenarios.find(({ id }) => id === event.currentTarget.value)
              if (choice) setScenario(choice.id)
            }}>
              {mockRequestScenarios.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </details>
        )}
      </div>

      <Card className="min-w-0 self-start max-[22.5rem]:p-4">
        {calculation && (
          <OrderSummary calculation={calculation} previousCalculation={previousCalculation && !locked} locked={locked}
            onQuickRequest={() => {
            flow.clearRejection()
            onScenarioChange('quick')
            document.getElementById('contacts')?.focus()
          }} />
        )}
        <form method="post" aria-labelledby="contacts-heading" noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-5">
          {order.kind === 'quick' && <p>Можно оставить заявку без предварительного расчёта.</p>}
          <p>* Обязательные поля</p>
          <fieldset disabled={locked} aria-busy={sending} className="min-w-0 space-y-5">
            <legend className="sr-only">Контакты и параметры заявки</legend>
            {contactFields.map(({ name, label, type, hint }) => {
              const id = `request-${name}`
              const error = errors?.[name]?.message

              return (
                <div key={name}>
                  <label htmlFor={id} className="font-semibold text-heading">{label} <span aria-hidden="true">*</span></label>
                  <input
                    ref={name === 'name' ? nameRef : phoneRef}
                    id={id}
                    name={name}
                    type={type}
                    inputMode={type === 'tel' ? 'tel' : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    required
                    className={fieldStyle}
                    value={contacts[name]}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error ${id}-hint` : `${id}-hint`}
                    onChange={(event) => {
                      const value = event.currentTarget.value
                      setContacts((current) => ({ ...current, [name]: value }))
                      flow.clearRejection()
                    }}
                  />
                  {error && (
                    <p id={`${id}-error`} className="mt-2 flex items-start gap-2 font-semibold text-error">
                      <span aria-hidden="true" className="mt-1 inline-grid size-4 shrink-0 place-items-center rounded-full border border-current text-xs leading-none">!</span>
                      <span>{error}</span>
                    </p>
                  )}
                  <p id={`${id}-hint`} className="mt-2">{hint}</p>
                </div>
              )
            })}

            {!calculation && <div>
              <label htmlFor="request-service" className="font-semibold text-heading">Вид уборки</label>
              <select
                id="request-service"
                name="service"
                className={`${fieldStyle} max-[22.5rem]:px-2`}
                value={serviceId}
                aria-describedby={serviceId === 'individual' ? 'request-service-hint' : undefined}
                onChange={(event) => {
                  const choice = services.find(({ id }) => id === event.currentTarget.value)
                  if (!choice) return

                  if (choice.id === 'individual') {
                    onScenarioChange('individual')
                  } else {
                    setQuickServiceId(choice.id)
                    if (order.kind !== 'quick') onScenarioChange('quick')
                  }
                  flow.clearRejection()
                }}
              >
                {services.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
              </select>
              {serviceId === 'individual' && <p id="request-service-hint" className="mt-2">Стоимость определяет менеджер.</p>}
            </div>}

            {order.kind === 'quick' && (
              <fieldset className="min-w-0 rounded-xl border border-card-border px-3 py-2">
                <legend className="px-1 font-semibold text-heading">Дополнительные услуги (необязательно)</legend>
                {extras.map(({ name, title }) => (
                  <label key={name} className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-heading">
                    <input type="checkbox" name={name} checked={quickExtras[name] ?? false}
                      className="size-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
                      onChange={(event) => {
                        const checked = event.currentTarget.checked
                        setQuickExtras((current) => ({ ...current, [name]: checked }))
                        flow.clearRejection()
                      }} />
                    <span>{title}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </fieldset>

          {submission.status !== 'registered' && (
            <div>
              <label htmlFor="request-callback-time" className="font-semibold text-heading">
                Время обратного звонка (необязательно)
              </label>
              <select id="request-callback-time" className={fieldStyle} value={callbackTime ?? ''}
                aria-describedby="request-callback-time-hint" disabled={locked}
                onChange={event => {
                  const value = event.currentTarget.value === '' ? null : event.currentTarget.value
                  if (isCallbackTime(value) && value !== callbackTime) {
                    setCallbackTime(value)
                    flow.clearRejection()
                  }
                }}>
                {callbackTimeOptions.map(({ value, label }) => (
                  <option key={value ?? ''} value={value ?? ''}>{label}</option>
                ))}
              </select>
              <p id="request-callback-time-hint" className="mt-2 text-sm">Время указано по Казани. Это ваше пожелание к обратному звонку.</p>
            </div>
          )}

          {submission.status !== 'registered' && (
            <fieldset disabled={locked || !consentVersion} className="min-w-0 space-y-2 rounded-xl border border-card-border bg-canvas p-4">
              <label className="flex min-h-11 cursor-pointer items-start gap-3 text-heading">
                <input ref={consentRef} type="checkbox" checked={choice.checked}
                  aria-invalid={choice.error || undefined}
                  aria-describedby={choice.error ? 'request-consent-links request-consent-error' : 'request-consent-links'}
                  onChange={event => setConsent({ draft, checked: event.currentTarget.checked, error: false })}
                  className="mt-1 size-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading" />
                <span>Я даю согласие на обработку персональных данных для рассмотрения заявки.</span>
              </label>
              <p id="request-consent-links" className="wrap-anywhere text-sm">
                <a href={import.meta.env.BASE_URL + 'consent/'} target="_blank" rel="noopener noreferrer" className="rounded-sm text-heading underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading">Текст согласия (новая вкладка)</a>
                {' · '}
                <a href={import.meta.env.BASE_URL + 'privacy/'} target="_blank" rel="noopener noreferrer" className="rounded-sm text-heading underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading">Политика обработки данных (новая вкладка)</a>
                {consentVersion && <span className="mt-1 block">Редакция согласия {consentVersion}</span>}
              </p>
              {choice.error && <p id="request-consent-error" role="alert" className="font-semibold text-error">Отметьте согласие, чтобы отправить тестовую заявку.</p>}
              {!consentVersion && <p role="status">{consentVersion === null ? 'Проверяем редакцию согласия…' : 'Допустимая редакция согласия недоступна. Отправка приостановлена.'}</p>}
            </fieldset>
          )}
          <div>
            {submission.status !== 'registered' && (
              <Button
                type="submit"
                disabled={sending || (!hasUnconfirmedRequest(submission) && !consentVersion)}
                aria-describedby={!locked && previousCalculation ? 'request-previous-calculation' : undefined}
                className="w-full touch-manipulation gap-2 sm:w-auto"
              >
                {sending && <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />}
                {sending ? 'Отправляем заявку…' : submission.status === 'unknown' || submission.status === 'rejected' ?
                  'Повторить попытку' : 'Отправить тестовую заявку'}
              </Button>
            )}
            <div ref={statusRef} role="status" aria-atomic="true" tabIndex={-1} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading">
              <RequestFeedback state={submission} />
            </div>
            {submission.status === 'registered' && (
              <Button onClick={startNewRequest} className="mt-4 w-full sm:w-auto">Создать новую заявку</Button>
            )}
          </div>
        </form>
      </Card>
    </section>
  )
}
