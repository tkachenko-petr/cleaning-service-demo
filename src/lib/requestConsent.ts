export type RequestConsent = Readonly<{ granted: true; version: string }>

let edition: string | undefined
let loading: Promise<string | undefined> | undefined

export function isConsentVersion(value: unknown): value is string {
  return typeof value === 'string' && /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*))?$/.test(value)
}

export function readRequestConsentVersion(metadata: unknown): string | undefined {
  if (!metadata || typeof metadata !== 'object' || !('publicPath' in metadata) || metadata.publicPath !== '/consent' ||
      !('version' in metadata) || !isConsentVersion(metadata.version)) return
  return metadata.version
}

export function loadRequestConsentVersion() {
  loading ??= import('virtual:request-consent')
    .then(({ requestConsent }) => { edition = readRequestConsentVersion(requestConsent); return edition })
    .catch(() => undefined)
  return loading
}

export function currentRequestConsentVersion() {
  return edition
}
