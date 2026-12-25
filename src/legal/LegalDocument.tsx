import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { assertPreparedLegalDocument, getLegalSectionHeadings, type LegalBlock, type PreparedLegalDocument } from './legalDocumentTypes'
import '../styles/legal.css'

function LegalTable({ block }: { block: Extract<LegalBlock, { type: 'table' }> }) {
  const [header, ...body] = block.rows
  const columns = header.cells.map(cell => cell.children[0].value).join(', ')
  const scrollport = useRef<HTMLDivElement>(null)
  const table = useRef<HTMLTableElement>(null)
  const hintId = useId()
  const [overflows, setOverflows] = useState(false)

  useEffect(() => {
    const region = scrollport.current
    const content = table.current
    if (!region || !content) return

    const measure = () => setOverflows(region.scrollWidth > region.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(region)
    observer.observe(content)
    const fonts = region.ownerDocument.fonts
    fonts.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      fonts.removeEventListener('loadingdone', measure)
    }
  }, [])

  return (
    <div>
      {overflows && <span className="legal-document__table-hint" id={hintId}>Прокрутите таблицу по горизонтали</span>}
      <div
        ref={scrollport}
        className="legal-document__table"
        role="region"
        aria-label={'Таблица: ' + columns}
        aria-describedby={overflows ? hintId : undefined}
        tabIndex={0}
      >
        <table ref={table}>
          <thead>
            <tr>{header.cells.map((cell, index) => <th key={index} scope="col">{cell.children[0].value}</th>)}</tr>
          </thead>
          <tbody>{body.map((row, index) => (
            <tr key={index}>{row.cells.map((cell, cellIndex) => <td key={cellIndex}>{cell.children[0].value}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}

function renderBlock(block: LegalBlock, headingId: string | undefined) {
  switch (block.type) {
    case 'heading': {
      const text = block.children[0].value
      switch (block.level) {
        case 1: return <h1>{text}</h1>
        case 2: return <h2 id={headingId}>{text}</h2>
        case 3: return <h3 id={headingId}>{text}</h3>
      }
      break
    }
    case 'paragraph':
      return <p>{block.children.map((node, index) => node.type === 'hardBreak'
        ? <br key={index} />
        : <Fragment key={index}>{node.value}</Fragment>)}</p>
    case 'unorderedList':
      return <ul>{block.items.map((item, index) => <li key={index}>{item.children[0].value}</li>)}</ul>
    case 'table':
      return <LegalTable block={block} />
  }
}

export function LegalDocument({ document }: { document: PreparedLegalDocument }) {
  assertPreparedLegalDocument(document)
  const headingIds = new Map(getLegalSectionHeadings(document).map(({ blockIndex, id }) => [blockIndex, id]))
  return (
    <div className="legal-document">
      {document.blocks.map((block, index) => <Fragment key={index}>{renderBlock(block, headingIds.get(index))}</Fragment>)}
    </div>
  )
}
