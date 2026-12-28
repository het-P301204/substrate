import type { StateStorage } from 'zustand/middleware'
import { create } from 'zustand'
import { toast } from '@/components/ui/blocks'

/** What the browser did not take, by name, and since when. Empty when everything is safe. */
export const useUnsaved = create<{ names: string[]; since?: number }>(() => ({ names: [] }))

/** Values on their way to the browser. One that does not fit stays here and is tried again with every later change. */
const waiting = new Map<string, string>()
/** What this window last read or wrote. With it, two windows can tell what each of them changed. */
const last = new Map<string, string>()
/** Names that another window has just written. Nothing is written over them until both are joined. */
const held = new Set<string>()
let timer: ReturnType<typeof setTimeout> | undefined, warned = false

/** Writes what waits. Says whether everything is safe now. */
export function flush(): boolean {
  clearTimeout(timer)
  // One value may only fit after another has become smaller, so it goes round until nothing moves.
  for (let moved = true; moved;) {
    moved = false
    for (const [name, value] of [...waiting]) if (!held.has(name)) try { localStorage.setItem(name, value); last.set(name, value); waiting.delete(name); moved = true } catch { /* stays */ }
  }
  const names = [...waiting.keys()].filter((x) => !held.has(x)), now = useUnsaved.getState()
  if (names.join() !== now.names.join()) useUnsaved.setState({ names, since: names.length ? (now.since ?? Date.now()) : undefined })
  if (!names.length) warned = false
  else if (!warned) { warned = true; toast('This browser has no room left. Your latest changes are not saved.') }
  return waiting.size === 0
}
// Boards change many times a second while something is dragged, so writing waits for a pause.
if (typeof addEventListener === 'function') { addEventListener('pagehide', flush); addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() }) }

const storage = (set: (name: string) => void): StateStorage => ({
  getItem: (name) => { const w = waiting.get(name); if (w !== undefined) return w; const x = localStorage.getItem(name); if (x === null) last.delete(name); else last.set(name, x); return x },
  setItem: (name, value) => { waiting.set(name, value); set(name) },
  removeItem: (name) => { waiting.delete(name); last.delete(name); localStorage.removeItem(name) },
})
/** Where experiments and everything about learning are kept. Today that is this browser. A server could take its place by offering the same three functions. */
export const labStorage = storage(() => { clearTimeout(timer); timer = setTimeout(flush, 400) })
/** The same, written at once. */
export const mainStorage = storage(flush)

/* ---- Two windows ---- */
export const hold = (name: string) => void held.add(name)
export const release = (name: string) => { held.delete(name); if (waiting.has(name)) flush() }
export const isWaiting = (name: string) => waiting.has(name)
/** Takes away a change that is not written yet. Gives back what this window started from, or undefined when nothing was waiting. */
export function take(name: string): { base?: string } | undefined { return waiting.delete(name) ? { base: last.get(name) } : undefined }
