import type { SubmissionState } from '../lib/requestFlow'

export function RequestFeedback({ state }: { state: SubmissionState }) {
  switch (state.status) {
    case 'sending':
      return <p className="mt-3 font-semibold text-heading">Отправляем заявку…</p>
    case 'registered':
      return (
        <div className="rounded-xl bg-accent-soft px-4 py-3 text-heading">
          <p className="font-semibold">Тестовая заявка зарегистрирована</p>
          <p className="mt-1 break-all font-semibold tabular-nums">{state.requestId}</p>
          <p className="mt-2">Подтверждение сформировано в браузере. Заявка менеджеру не отправлена. Уведомления не отправляются.</p>
        </div>
      )
    case 'rejected':
      return <p className="mt-3 rounded-xl border border-error/40 bg-error/5 px-4 py-3 font-semibold text-error">Тестовая заявка не зарегистрирована. Попробуйте ещё раз.</p>
    case 'unknown':
      return (
        <div className="mt-3 rounded-xl border border-error/40 bg-error/5 px-4 py-3 text-heading">
          <p className="font-semibold text-error">Не удалось получить подтверждение регистрации. Повторите попытку.</p>
          <p className="mt-2">Повтор использует те же данные. Поля останутся заблокированными до подтверждения или явного отказа.</p>
        </div>
      )
  }
}
