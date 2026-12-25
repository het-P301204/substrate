import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Mode } from '@/content'
import { useStore } from '@/lib/store'
import s from '@/pages/lesson.module.css'

interface Entry { id: string; title: string }

/** Follows the section being read, and keeps it in place when the mode changes its length. Sections carry `data-section`. */
export function useReading(sections: readonly Entry[], onSee?: (section: string) => void) {
  const { mode, setMode } = useStore()
  const [current, setCurrent] = useState(sections[0].id)
  const anchor = useRef<{ id: string; top: number } | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) {
        const section = (entry.target as HTMLElement).dataset.section!
        setCurrent(section)
        onSee?.(section)
      }
    }, { rootMargin: '-35% 0px -64% 0px' })
    document.querySelectorAll('[data-section]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [onSee])

  const change = useCallback((next: Mode) => {
    const el = document.getElementById(current)
    anchor.current = el && { id: current, top: el.getBoundingClientRect().top }
    setMode(next)
  }, [current, setMode])

  useLayoutEffect(() => {
    const held = anchor.current
    if (!held) return
    anchor.current = null
    const box = document.getElementById(held.id)!.getBoundingClientRect()
    // Hold the heading where it was, unless the new version is too short to reach that far down.
    const top = Math.max(held.top, Math.min(0, innerHeight * 0.45 - box.height))
    scrollBy({ top: box.top - top, behavior: 'instant' })
  }, [mode])

  return { mode, change, current }
}

export function Contents({ sections, seen = [], current, onPick }: { sections: readonly Entry[]; seen?: string[]; current: string; onPick?: () => void }) {
  return (
    <ol className={s.contents}>
      {sections.map((section) => (
        <li key={section.id} data-seen={seen.includes(section.id)}>
          <a href={`#${section.id}`} aria-current={section.id === current ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); onPick?.(); document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' }); history.replaceState(history.state, '', `#${section.id}`) }}>{section.title}</a>
        </li>
      ))}
    </ol>
  )
}
