import { useRef } from 'react'
import { useInitialAnchor } from '../hooks/useInitialAnchor'
import { LegalDocument } from './LegalDocument'
import { LegalPageErrorBoundary } from './LegalPageErrorBoundary'
import { LegalTableOfContents } from './LegalTableOfContents'
import { assertPreparedLegalDocument, getLegalSectionHeadings, type PreparedLegalDocument } from './legalDocumentTypes'
import '../styles/legal-page.css'

type LegalPageProps = { document: PreparedLegalDocument }

function articleAnchor(article: HTMLElement, id: string) {
  return id === article.id ? article :
    Array.from(article.querySelectorAll('h2[id], h3[id]')).find(heading => heading.id === id)
}

function LegalPageContent({ document }: LegalPageProps) {
  const articleRef = useRef<HTMLElement>(null)
  assertPreparedLegalDocument(document)
  const headings = getLegalSectionHeadings(document)

  useInitialAnchor(articleRef, articleAnchor)

  return (
    <main id="legal-main" tabIndex={-1} className={headings.length ? 'legal-page' : 'legal-page legal-page--compact'}>
      <a className="legal-page__link" href={import.meta.env.BASE_URL}>Вернуться на главную</a>
      <div className="legal-page__notice">
        <p>Учебная редакция документа. Не вступила в силу и не предназначена для коммерческой эксплуатации.</p>
        <dl><dt>Версия документа</dt><dd>{document.version}</dd></dl>
      </div>
      <div className={'legal-page__layout' + (headings.length ? ' legal-page__layout--with-contents' : '')}>
        <LegalTableOfContents headings={headings} />
        <article ref={articleRef} className="legal-page__article" id="legal-document-start" tabIndex={-1}>
          <LegalDocument document={document} />
          <a className="legal-page__link legal-page__back-to-start" href="#legal-document-start">К началу документа</a>
        </article>
      </div>
    </main>
  )
}

export function LegalPage({ document }: LegalPageProps) {
  return (
    <LegalPageErrorBoundary resetKey={document}>
      <LegalPageContent document={document} />
    </LegalPageErrorBoundary>
  )
}
