import type { StateStorage } from 'zustand/middleware'
import { toast } from '@/components/ui/blocks'

/** Where experiments are kept. Today that is this browser. A server could take its place by offering the same three functions. */
export const labStorage: StateStorage = (() => {
  const waiting = new Map<string, string>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let warned = false
  const flush = () => {
    for (const [name, value] of waiting) {
      try { localStorage.setItem(name, value) }
      catch { if (!warned) { warned = true; toast('This browser has no room left. Your latest changes are not saved.') } }
    }
    waiting.clear()
  }
  // Boards change many times a second while something is dragged, so writing waits for a pause.
  if (typeof addEventListener === 'function') { addEventListener('pagehide', flush); addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush() }) }
  return {
    getItem: (name) => waiting.get(name) ?? localStorage.getItem(name),
    setItem: (name, value) => { waiting.set(name, value); clearTimeout(timer); timer = setTimeout(flush, 400) },
    removeItem: (name) => { waiting.delete(name); localStorage.removeItem(name) },
  }
})()
