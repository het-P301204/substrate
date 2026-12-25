import { useCallback, useRef, useState } from 'react'

/** Keeps earlier versions of a value. Quick changes to the same thing, such as a slider being dragged, count as one. */
export function useUndo<T>(value: T, set: (next: T) => void) {
  const past = useRef<T[]>([]), future = useRef<T[]>([])
  const last = useRef({ key: '', at: 0 })
  const [, redraw] = useState(0)
  const current = useRef(value)
  current.current = value
  const change = useCallback((next: T, key = '') => {
    if (next === current.current) return
    const now = Date.now()
    if (!key || key !== last.current.key || now - last.current.at > 800) { past.current = [...past.current.slice(-60), current.current]; redraw((n) => n + 1) }
    last.current = { key, at: now }
    future.current = []
    current.current = next
    set(next)
  }, [set])
  const move = (from: typeof past, to: typeof past) => () => {
    const next = from.current.pop()
    if (next === undefined) return
    to.current.push(current.current)
    last.current.key = ''
    current.current = next
    set(next)
    redraw((n) => n + 1)
  }
  return { change, undo: past.current.length ? move(past, future) : undefined, redo: future.current.length ? move(future, past) : undefined }
}
