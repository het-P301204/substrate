import type { StoreApi } from 'zustand'
import { hold, isWaiting, release, take } from '@/labs/persistence/storage'
import { LEARNING } from './store'

interface Kept extends StoreApi<unknown> { persist: { rehydrate: () => Promise<void> | void } }
/** Fetched when another window writes, so that a visit to one page does not load them all. */
const stores: Record<string, () => Promise<Kept>> = {
  substrate: () => import('@/lib/store').then((m) => m.useStore as unknown as Kept), [LEARNING]: () => import('./store').then((m) => m.useLearning as unknown as Kept),
  'substrate-lab': () => import('@/labs/persistence/store').then((m) => m.useLab as unknown as Kept), 'substrate-security': () => import('@/security/store').then((m) => m.useSecurity as unknown as Kept),
}
/** Another window has written. If this one holds a change that is not written yet, both are joined. Otherwise this window reads again. */
export async function hear(name: string) {
  const find = stores[name]; if (!find) return
  // Nothing of this window is written while the code for joining is fetched, so it cannot go over what the other one has just written.
  hold(name)
  try {
    const store = await find(), keep = isWaiting(name) ? await import('./keep') : undefined, mine = take(name)
    // From here to the end nothing waits: taking, reading and joining are one step.
    if (mine && keep) keep.joinStored(name, mine.base, () => void store.persist.rehydrate()); else void store.persist.rehydrate()
  } catch { /* The code could not be fetched. What waits here is written, as it would be with one window. */ } finally { release(name) }
}
/** Keeps several windows of the app on the same state. Without this, the window that saves last would write over the others. */
export function startTabs() {
  addEventListener('storage', (e) => { if (e.key && e.newValue !== null && e.storageArea === localStorage) void hear(e.key) })
  // A page that the browser had put to sleep hears nothing, so it reads again when it wakes.
  addEventListener('pageshow', (e) => { if (e.persisted) Object.keys(stores).forEach((k) => void hear(k)) })
}
