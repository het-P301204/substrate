import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { Loading } from '@/components/ui/blocks'
import s from './search.module.css'

/** The index covers the whole curriculum, so it loads only when someone searches. */
const SearchPanel = lazy(() => import('./SearchPanel').then((m) => ({ default: m.SearchPanel })))

export const usePalette = create<{ open: boolean; show: () => void; hide: () => void }>((set) => ({
  open: false, show: () => set({ open: true }), hide: () => set({ open: false }),
}))

export function CommandPalette() {
  const { open, show, hide } = usePalette()
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, [contenteditable]')
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        if (usePalette.getState().open) hide()
        else show()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [show, hide])
  useEffect(() => {
    if (open) { setQuery(''); ref.current?.showModal() } else ref.current?.close()
  }, [open])

  return (
    <dialog ref={ref} className={s.palette} data-glass="modal" aria-label="Search" onClose={hide} onClick={(e) => e.target === ref.current && hide()}>
      {open && <Suspense fallback={<Loading />}><SearchPanel query={query} onQuery={setQuery} onOpened={hide} /></Suspense>}
    </dialog>
  )
}
