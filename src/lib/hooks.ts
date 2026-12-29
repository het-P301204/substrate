import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { useLocation } from 'react-router'
import { create } from 'zustand'
import { trail, type Crumb } from '@/components/shell/nav'
import type { StratumId } from '@/content'
import { useLearning } from '@/learning/store'
import { useStore, type Item } from './store'

export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => {
      const media = matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => matchMedia(query).matches,
  )
}
/** The system asks for less movement, or the learner does. */
export function useReducedMotion() { const system = useMedia('(prefers-reduced-motion: reduce)'), own = useLearning((s) => s.preferences.motion === 'less'); return system || own }
/** The same, outside of a component. */
export const isStill = () => useLearning.getState().preferences.motion === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches

export function useTheme(): 'dark' | 'light' {
  const choice = useStore((s) => s.theme)
  const systemLight = useMedia('(prefers-color-scheme: light)')
  return choice === 'system' ? (systemLight ? 'light' : 'dark') : choice
}

/** Reads design tokens for canvas, WebGL and chart code, which cannot use CSS variables. */
export function useTokens<K extends string>(names: readonly K[]): Record<K, string> {
  const theme = useTheme(), contrast = useLearning((s) => s.preferences.contrast)
  const read = () => {
    const style = getComputedStyle(document.documentElement)
    return Object.fromEntries(names.map((n) => [n, style.getPropertyValue(`--${n}`).trim()])) as Record<K, string>
  }
  const [tokens, setTokens] = useState(read)
  useLayoutEffect(() => setTokens(read()), [theme, contrast])
  return tokens
}

/** True while the element is on screen (or within `margin` of it). A quick scroll can deliver several entries at once: the last one is current. */
export function useOnScreen(ref: RefObject<Element | null>, margin = '0px') {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => setVisible(entries.at(-1)!.isIntersecting), { rootMargin: margin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, margin])
  return visible
}

/** True once the browser has drawn the page and has nothing more urgent to do. Heavy extras wait for it. */
export function useSettled(later = 0) {
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!window.requestIdleCallback) { const id = setTimeout(() => setSettled(true), 300 + later); return () => clearTimeout(id) }
    let wait = 0
    const id = requestIdleCallback(() => { if (later) wait = window.setTimeout(() => setSettled(true), later); else setSettled(true) }, { timeout: 2000 }); return () => { cancelIdleCallback(id); clearTimeout(wait) }
  }, [later])
  return settled
}

/** Runs `draw` every frame, only while `running`. Draws once when it stops being so. */
export function useFrameLoop(draw: (seconds: number, delta: number) => void, running: boolean) {
  const latest = useRef(draw)
  useLayoutEffect(() => { latest.current = draw })
  useEffect(() => {
    if (!running) return
    let id = 0
    let last = performance.now()
    const tick = (now: number) => {
      latest.current(now / 1000, Math.min(0.05, (now - last) / 1000))
      last = now
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running])
}

export type { Crumb }
interface PageState { crumbs: Crumb[]; item?: Item; stratum?: StratumId }
export const usePageState = create<PageState>(() => ({ crumbs: [] }))

/** Tells the shell where we are. `own` holds the steps below the place that the page has in `nav.ts`, and is empty for a page of that list. Pages that pass an `item` can be saved, noted, and are remembered. */
export function usePage(title: string, own: Crumb[], item?: Item, stratum?: StratumId) {
  const visit = useStore((s) => s.visit)
  const { pathname } = useLocation(), crumbs = trail(pathname, own)
  const key = JSON.stringify([title, crumbs, item, stratum])
  useEffect(() => {
    document.title = title === 'Substrate' ? title : `${title} · Substrate`
    usePageState.setState({ crumbs, item, stratum }, true)
    if (item) visit(item)
  }, [key])
}

/** Scrolls to something that has just opened. Opening changes the page height, and scroll stories then measure again, which would cancel a glide started too early. */
export const glideTo = (find: () => Element | null | undefined, block: ScrollLogicalPosition) =>
  setTimeout(() => find()?.scrollIntoView({ block, behavior: isStill() ? 'auto' : 'smooth' }), 160)

export function timeAgo(then: number) {
  const minutes = Math.round((Date.now() - then) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)} h ago`
  return new Date(then).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** Text typed into a box and also kept in the address. The box leads: the address follows a moment later, and would move the cursor. */
export function useTyped(inAddress: string, send: (text: string) => void) {
  const [text, setText] = useState(inAddress)
  useEffect(() => { if (!inAddress) setText('') }, [inAddress])
  return [text, (next: string) => { setText(next); send(next) }] as const
}
