/** A short list of faults, kept in this browser and sent nowhere. It holds what somebody needs to report a fault, and nothing that was typed. */
export interface Fault { at: number; page: string; version: string; text: string }

export const LOG = 'substrate-log'
export const MOST = 20
const LONG = 300
/** Noise of browsers and extensions, and pages that are merely offline. */
const harmless = /ResizeObserver loop|^Script error\.?$|AbortError|extension:\/\//

/** One line without addresses of files, codes and keys. What a person typed can only appear if an error repeats it, so quoted parts are cut out. */
export const clean = (text: string) => text.replace(/\s+/g, ' ').replace(/\bsk-[\w-]+/g, '[key]').replace(/https?:\/\/[^\s"')]+/g, (url) => url.split(/[?#]/)[0].split('/').at(-1) || '[address]').replace(/"[^"]{25,}"/g, '"…"').trim().slice(0, LONG)

export function add(list: Fault[], next: Fault): Fault[] {
  const last = list.at(-1)
  // The same fault again and again is one fault.
  if (last && last.text === next.text && last.page === next.page) return [...list.slice(0, -1), next]
  return [...list, next].slice(-MOST)
}

export function faults(): Fault[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(LOG) ?? '[]')
    return Array.isArray(list) ? list.filter((x): x is Fault => !!x && typeof x.at === 'number' && typeof x.text === 'string' && typeof x.page === 'string' && typeof x.version === 'string').slice(-MOST) : []
  } catch { return [] }
}
export const forget = () => { try { localStorage.removeItem(LOG) } catch { /* Nothing was kept then. */ } }

export function report(error: unknown) {
  const text = clean(error instanceof Error ? `${error.name}: ${error.message}` : String(error))
  if (!text || harmless.test(text)) return
  try { localStorage.setItem(LOG, JSON.stringify(add(faults(), { at: Date.now(), page: location.pathname, version: __VERSION__, text }))) } catch { /* Without room there is no log, and the app goes on. */ }
}
export function startDiagnostics() {
  addEventListener('error', (e) => report(e.error ?? e.message))
  addEventListener('unhandledrejection', (e) => report(e.reason))
}
/** Ready to paste into a report. */
export const asText = (list: Fault[], browser: string) => [`Substrate, ${list.length === 1 ? 'one fault' : `${list.length} faults`}`, `Browser: ${browser}`, ...list.map((x) => `${new Date(x.at).toISOString()} | ${x.version} | ${x.page} | ${x.text}`)].join('\n')
