const legalRoutes = {
  'privacy-policy': '/privacy',
  'request-consent': '/consent',
  'personal-data-requests': '/personal-data-requests',
  'cookie-policy': '/cookies',
  'analytics-consent': '/analytics-consent',
} as const

type LegalDocumentType = keyof typeof legalRoutes

export type LegalText = Readonly<{ type: 'text'; value: string }>
export type LegalInline = LegalText | Readonly<{ type: 'hardBreak' }>
type TextChildren = readonly [LegalText]
export type LegalHeading = Readonly<{ type: 'heading'; level: 1 | 2 | 3; children: TextChildren }>
export type LegalParagraph = Readonly<{ type: 'paragraph'; children: readonly LegalInline[] }>
export type LegalListItem = Readonly<{ type: 'listItem'; children: TextChildren }>
export type LegalList = Readonly<{ type: 'unorderedList'; items: readonly LegalListItem[] }>
export type LegalTableCell = Readonly<{ type: 'tableCell'; header: boolean; children: TextChildren }>
export type LegalTableRow = Readonly<{ type: 'tableRow'; cells: readonly LegalTableCell[] }>
export type LegalTable = Readonly<{ type: 'table'; rows: readonly LegalTableRow[] }>
export type LegalBlock = LegalHeading | LegalParagraph | LegalList | LegalTable

export type PreparedLegalDocument = {
  [Type in LegalDocumentType]: Readonly<{
    documentType: Type
    version: string
    publicPath: (typeof legalRoutes)[Type]
    title: string
    status: 'training_approved'
    scope: 'training'
    sha256: string
    blocks: readonly LegalBlock[]
  }>
}[LegalDocumentType]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function hasFields(value: Record<string, unknown>, fields: readonly string[]) {
  return Reflect.ownKeys(value).length === fields.length && fields.every(field => Object.hasOwn(value, field))
}

function listOf(value: unknown, check: (entry: unknown, index: number) => boolean, minimum = 1): boolean {
  if (!Array.isArray(value) || value.length < minimum) return false
  for (const [index, entry] of value.entries()) {
    if (!check(entry, index)) return false
  }
  return true
}

function isText(value: unknown): value is LegalText {
  return isRecord(value) && value.type === 'text' && hasFields(value, ['type', 'value']) &&
    typeof value.value === 'string' && value.value.length > 0
}

function hasTextChild(value: unknown) {
  return Array.isArray(value) && value.length === 1 && isText(value[0])
}

function isTable(value: Record<string, unknown>) {
  let width = 0
  return hasFields(value, ['type', 'rows']) && listOf(value.rows, (row, index) => {
    if (!isRecord(row) || row.type !== 'tableRow' || !hasFields(row, ['type', 'cells']) ||
        !Array.isArray(row.cells)) return false
    if (index === 0) width = row.cells.length
    return row.cells.length === width && listOf(row.cells, cell => isRecord(cell) &&
      cell.type === 'tableCell' && hasFields(cell, ['type', 'header', 'children']) &&
      cell.header === (index === 0) && hasTextChild(cell.children))
  }, 2)
}

function isBlock(value: unknown, index: number) {
  if (!isRecord(value)) return false
  if (index === 0 && (value.type !== 'heading' || value.level !== 1)) return false
  switch (value.type) {
    case 'heading':
      return hasFields(value, ['type', 'level', 'children']) && hasTextChild(value.children) &&
        (index === 0 || value.level === 2 || value.level === 3)
    case 'paragraph':
      return hasFields(value, ['type', 'children']) && Array.isArray(value.children) &&
        value.children.length % 2 === 1 && listOf(value.children, (node, position) => position % 2 === 0
          ? isText(node)
          : isRecord(node) && node.type === 'hardBreak' && hasFields(node, ['type']))
    case 'unorderedList':
      return hasFields(value, ['type', 'items']) && listOf(value.items, item => isRecord(item) &&
        item.type === 'listItem' && hasFields(item, ['type', 'children']) && hasTextChild(item.children))
    case 'table':
      return isTable(value)
    default:
      return false
  }
}

export function assertPreparedLegalDocument(value: unknown): asserts value is PreparedLegalDocument {
  if (!isRecord(value) || !hasFields(value, ['documentType', 'version', 'publicPath', 'title', 'status', 'scope', 'sha256', 'blocks']) ||
      typeof value.documentType !== 'string' || !Object.hasOwn(legalRoutes, value.documentType) ||
      value.publicPath !== legalRoutes[value.documentType as LegalDocumentType] ||
      typeof value.version !== 'string' || !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*))?$/.test(value.version) ||
      typeof value.title !== 'string' || !value.title.trim() ||
      value.status !== 'training_approved' || value.scope !== 'training' ||
      typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(value.sha256)) {
    throw new Error('Некорректный формат юридического документа')
  }
  if (!listOf(value.blocks, isBlock)) {
    throw new Error('Некорректная структура юридического документа')
  }
}

/** Call with a validated document. The ordinal is shared by H2 and H3. */
export function getLegalSectionHeadings({ documentType, version, blocks }: PreparedLegalDocument) {
  const prefix = 'legal-' + documentType + '-v' + version.replaceAll('.', '-') + '-section-'
  let ordinal = 0
  return blocks.flatMap((block, blockIndex) => block.type === 'heading' && block.level !== 1
    ? [{ blockIndex, id: prefix + ++ordinal, level: block.level, text: block.children[0].value }]
    : [])
}
