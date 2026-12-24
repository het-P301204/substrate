import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/lib/hooks'
import s from './diagrams.module.css'

gsap.registerPlugin(ScrollTrigger)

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
    const context = gsap.context(() => {
      const articles = gsap.utils.toArray<HTMLElement>('[data-step]')
      const line = innerWidth <= 860 ? '72%' : '55%'
      articles.forEach((article, i) => {
        ScrollTrigger.create({
          trigger: article, start: `top ${line}`, end: `bottom ${line}`,
          onToggle: ({ isActive }) => {
            if (!isActive) return
            setStep(i)
            if (reduced) report.current?.(i)
          },
        })
      })
      if (reduced) return
      const camera = { p: 0 }
      gsap.to(camera, {
        p: articles.length - 1, ease: 'none',
        onUpdate: () => report.current?.(settle(camera.p)),
        scrollTrigger: { trigger: articles[0], start: `center ${line}`, endTrigger: articles.at(-1), end: `center ${line}`, scrub: 0.5 },
      })
    }, root)
    // Lazy images, fonts and 3D stages above can move this section after it is measured.
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(document.body)
    return () => { observer.disconnect(); context.revert() }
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
