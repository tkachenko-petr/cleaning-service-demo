import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { PublicLayout } from '../components/PublicLayout'
import { LegalPage } from './LegalPage'
import { LegalPageUnavailable } from './LegalPageErrorBoundary'
import { selectPageDocument } from './selectPageDocument'
import '../index.css'

async function start(host: HTMLElement) {
  const root = createRoot(host)
  const pathname = window.location.pathname.slice(import.meta.env.BASE_URL.length - 1)
  const render = (content: ReactNode) => {
    root.render(<StrictMode><PublicLayout page="legal" pathname={pathname}>{content}</PublicLayout></StrictMode>)
  }
  render(<main id="legal-main" tabIndex={-1} className="legal-page" aria-busy="true">
    <p role="status">Документ загружается…</p>
  </main>)
  try {
    const { legalDocuments } = await import('virtual:legal-documents')
    const document = selectPageDocument(legalDocuments, host.dataset.documentType, pathname)
    if (document) {
      render(<LegalPage document={document} />)
      return
    }
  } catch {
    // Import and selection can fail before the page's error boundary mounts.
  }
  render(<LegalPageUnavailable />)
}

const host = document.getElementById('legal-root')
if (host) void start(host)
