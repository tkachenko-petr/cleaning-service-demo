import { Component, type ReactNode } from 'react'

export function LegalPageUnavailable() {
  return (
    <main id="legal-main" tabIndex={-1} className="legal-page">
      <div className="legal-page__error">
        <h1>Документ временно недоступен</h1>
        <p>Не удалось корректно отобразить документ. Попробуйте обновить страницу позднее.</p>
        <a className="legal-page__link" href={import.meta.env.BASE_URL}>Вернуться на главную</a>
      </div>
    </main>
  )
}

type Props = { resetKey: unknown; children: ReactNode }
type State = { resetKey: unknown; failed: boolean }

export class LegalPageErrorBoundary extends Component<Props, State> {
  state: State = { resetKey: this.props.resetKey, failed: false }

  static getDerivedStateFromProps({ resetKey }: Props, state: State) {
    return Object.is(resetKey, state.resetKey) ? null : { resetKey, failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <LegalPageUnavailable /> : this.props.children
  }
}
