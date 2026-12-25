import type { getLegalSectionHeadings } from './legalDocumentTypes'

type Heading = ReturnType<typeof getLegalSectionHeadings>[number]
type Entry = { heading: Heading; children: Heading[] }

function SectionLinks({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul className="legal-page__sections">
      {entries.map(({ heading, children }) => (
        <li key={heading.id}>
          <a href={'#' + heading.id}>{heading.text}</a>
          {children.length > 0 && (
            <ul>
              {children.map(child => <li key={child.id}><a href={'#' + child.id}>{child.text}</a></li>)}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

export function LegalTableOfContents({ headings }: { headings: readonly Heading[] }) {
  if (headings.length === 0) return null

  const entries: Entry[] = []
  let section: Entry | undefined
  for (const heading of headings) {
    if (heading.level === 2) {
      section = { heading, children: [] }
      entries.push(section)
    } else if (section) {
      section.children.push(heading)
    } else {
      entries.push({ heading, children: [] })
    }
  }

  return (
    <div className="legal-page__contents">
      <details className="legal-page__contents-mobile">
        <summary>Оглавление</summary>
        <nav aria-label="Оглавление"><SectionLinks entries={entries} /></nav>
      </details>
      <nav className="legal-page__contents-desktop" aria-label="Оглавление">
        <p>Оглавление</p>
        <SectionLinks entries={entries} />
      </nav>
    </div>
  )
}
