import { assertPreparedLegalDocument, type PreparedLegalDocument } from './legalDocumentTypes'

const pageRoutes = new Map([
  ['privacy-policy', '/privacy'],
  ['request-consent', '/consent'],
  ['personal-data-requests', '/personal-data-requests'],
  ['cookie-policy', '/cookies'],
  ['analytics-consent', '/analytics-consent'],
])

export function selectPageDocument(
  documents: readonly PreparedLegalDocument[],
  documentType: string | undefined,
  pathname: string,
): PreparedLegalDocument | undefined {
  if (!documentType) return
  const route = pageRoutes.get(documentType)
  if (!route || (pathname !== route && pathname !== route + '/' && pathname !== route + '/index.html')) return

  const matches = documents.filter(document => document.documentType === documentType &&
    document.version === '0.1' && document.publicPath === route)
  if (matches.length !== 1) return
  const [document] = matches
  assertPreparedLegalDocument(document)
  return document
}
