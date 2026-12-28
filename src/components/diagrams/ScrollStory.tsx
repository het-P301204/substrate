import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/hooks'
import s from './diagrams.module.css'

/** Rests on whole numbers and moves briskly between them, so every step gets a still moment. */
const settle = (p: number) => {
  const t = Math.min(1, Math.max(0, ((p % 1) - 0.18) / 0.64))
  return Math.floor(p) + t * t * (3 - 2 * t)
}

/** Text scrolls past a pinned visual. The visual gets the current step, and optionally smooth progress. */
export function ScrollStory({ steps, side = 'right', compact, onProgress, children }: {
  steps: { title: string; body: string; meta?: string; tone?: string }[]
  side?: 'left' | 'right'
  compact?: boolean
  onProgress?: (progress: number) => void
  children: (step: number) => ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const reduced = useReducedMotion()
  const report = useRef(onProgress)
  report.current = onProgress

  useEffect(() => {
    const articles = [...root.current!.querySelectorAll('[data-step]')]
    let frame = 0, last = 0, camera = 0, shown = -1
    // Positions are read anew on every frame, so nothing goes stale when fonts or pictures move the page.
    const draw = (now: number) => {
      frame = 0
      const line = innerHeight * (innerWidth <= 860 ? 0.72 : 0.55), boxes = articles.map((x) => x.getBoundingClientRect())
      const at = boxes.findIndex((x) => x.top <= line && x.bottom > line)
      if (at >= 0 && at !== shown) { shown = at; setStep(at); if (reduced) report.current?.(at) }
      if (reduced) return
      const middle = (x: DOMRect) => (x.top + x.bottom) / 2, first = middle(boxes[0]), end = middle(boxes.at(-1)!)
      const target = Math.min(1, Math.max(0, (line - first) / (end - first || 1))) * (boxes.length - 1)
      // The picture follows the page with a short delay, and rests when it has caught up.
      camera += (target - camera) * (1 - Math.exp(-Math.min(100, Math.max(0, now - last)) / 150)); last = now
      if (Math.abs(target - camera) < 0.002) camera = target
      report.current?.(settle(camera))
      if (camera !== target) frame = requestAnimationFrame(draw)
    }
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw) } }
    wake(); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake)
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', wake); removeEventListener('resize', wake) }
  }, [steps.length, reduced])

  return (
    <div ref={root} className={`${s.story} ${compact ? s.compact : ''}`} data-side={side}>
      <div className={s.steps}>
        {steps.map((item, i) => (
          <article key={i} data-step className={s.step} data-active={i === step} data-tone={item.tone}>
            {item.meta && <span className={s.meta}>{item.meta}</span>}
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
      <div className={s.storyStage}>{children(step)}</div>
    </div>
  )
}
