/** The page's side of working without a connection. The worker itself is written by the build, see `plugin.ts`. */
import { create } from 'zustand'
import { toast } from '@/components/ui/blocks'
import { ALL, VISITED } from './files'

interface Offline {
  online: boolean
  /** 'none': this browser has no service workers, or this is the development server. */
  worker: 'none' | 'starting' | 'ready'
  /** A newer version waits. */
  waiting: boolean
  /** Files of the lessons: how many there are, how many are kept, and their size in bytes. */
  lessons?: { files: number; kept: number; bytes: number; keptBytes: number }
  /** The learner asked for all lessons once. They are renewed with every version. */
  all?: boolean
  /** While lessons are being saved. */
  saving?: { done: number; total: number }
}
export const useOffline = create<Offline>(() => ({ online: typeof navigator === 'undefined' || navigator.onLine !== false, worker: 'none', waiting: false }))
const can = () => typeof caches !== 'undefined' && useOffline.getState().worker !== 'none'

let next: ServiceWorker | undefined, going = false
/** Goes over to the new version. The page loads again when it has taken over, or at once when another window was faster. */
export function update(reload = () => location.reload()) { if (!next || next.state === 'activated' || next.state === 'redundant') return reload(); going = true; next.postMessage('go') }
/** Watches who serves this page. */
export function watch(workers: Pick<ServiceWorkerContainer, 'controller' | 'addEventListener'>, reload = () => location.reload()) {
  let had = !!workers.controller
  workers.addEventListener('controllerchange', () => {
    if (going) return reload()
    // The very first worker takes over a page that is new already.
    if (!had) { had = true; return }
    next = undefined; useOffline.setState({ waiting: true }); toast('The app was updated in another window', { label: 'Load it', run: () => update() })
  })
}
export const offer = (w: ServiceWorker) => { next = w; going = false; useOffline.setState({ waiting: true }); toast('A new version is ready', { label: 'Load it', run: () => update() }) }

export function startOffline() {
  addEventListener('online', () => useOffline.setState({ online: true })); addEventListener('offline', () => useOffline.setState({ online: false }))
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  useOffline.setState({ worker: 'starting' })
  watch(navigator.serviceWorker)
  const found = (w: ServiceWorker | null) => { if (w && navigator.serviceWorker.controller) offer(w) }
  const start = async () => {
    try {
      const r = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
      found(r.waiting)
      r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') found(w) }) })
      // Looks for a new version when the app comes back to the front, at most once an hour.
      let last = Date.now(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - last > 36e5) { last = Date.now(); r.update().catch(() => undefined) } })
      const ready = await navigator.serviceWorker.ready
      // Everything that was loaded before the worker was there.
      ready.active?.postMessage({ seen: performance.getEntriesByType('resource').flatMap((e) => { const u = new URL(e.name, location.href); return u.origin === location.origin ? [u.pathname] : [] }) })
      useOffline.setState({ worker: 'ready' }); await count(); await renew()
      addEventListener('online', () => void renew())
    } catch { useOffline.setState({ worker: 'none' }) }
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true })
}

type Listed = [url: string, bytes: number]
async function list(): Promise<Listed[]> { const r = await fetch(`${import.meta.env.BASE_URL}offline.json`); if (!r.ok) throw new Error('no list'); return ((await r.json()) as { lessons: Listed[] }).lessons }
const keptNow = async () => new Set((await (await caches.open(VISITED)).keys()).map((r) => new URL(r.url).pathname))
/** Counts what is kept, so that the page never promises more than is there. */
export async function count() {
  if (!can()) return
  try { const [all, kept] = await Promise.all([list(), keptNow()]), have = all.filter(([u]) => kept.has(u)), sum = (l: Listed[]) => l.reduce((n, [, b]) => n + b, 0); useOffline.setState({ all: await caches.has(ALL), lessons: { files: all.length, kept: have.length, bytes: sum(all), keptBytes: sum(have) } }) } catch { /* the list comes with the first complete visit */ }
}
/** Fetches what an update could not. */
async function renew() { const { all, lessons, online } = useOffline.getState(); if (all && online && lessons && lessons.kept < lessons.files) await saveLessons() }
/** Saves every lesson with its drawings. Returns how many files could not be fetched. */
export async function saveLessons(): Promise<number> {
  if (!can() || useOffline.getState().saving) return 0
  let failed = 0
  try {
    await caches.open(ALL)
    const all = await list(), kept = await keptNow(), left = all.filter(([u]) => !kept.has(u)), store = await caches.open(VISITED), total = left.length
    let done = 0; useOffline.setState({ saving: { done, total } })
    const one = async () => { for (let x = left.pop(); x; x = left.pop()) { try { const r = await fetch(x[0]); if (r.ok && !(r.headers.get('content-type') ?? '').includes('text/html')) await store.put(x[0], r); else failed++ } catch { failed++ } useOffline.setState({ saving: { done: ++done, total } }) } }
    await Promise.all(Array.from({ length: 6 }, one))
  } catch { failed = failed || 1 } finally { useOffline.setState({ saving: undefined }); await count() }
  return failed
}
export async function removeLessons() { if (can()) { await caches.delete(ALL); await caches.delete(VISITED); await count() } }
