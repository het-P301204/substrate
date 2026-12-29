import { useEffect, useRef, useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { Meter } from '@/components/ui/blocks'
import { Rich } from '@/components/ui/Prose'
import { isStill } from '@/lib/hooks'
import StatusMark from '@/reactbits/StatusMark/StatusMark'
import type { Step } from './types'
import s from './steps.module.css'

/** A list of things to do. Most tick themselves when the bench shows the result. The mark is StatusMark of React Bits: a broken ring that closes and gets its tick. */
export function Steps({ title, list, done, onTick, showSolution, free }: { title: string; list: Step<never>[]; done: number[]; onTick: (index: number, on: boolean) => void; showSolution?: () => void; /** Any order, all visible at once. */ free?: boolean }) {
  const [hints, setHints] = useState<number[]>([]), rows = useRef<HTMLOListElement>(null)
  const next = list.findIndex((_, n) => !done.includes(n)), before = useRef(next)
  // Where the steps scroll by themselves, the next one comes into view. The page never moves.
  useEffect(() => {
    const pane = rows.current?.closest<HTMLElement>('[data-guide]'), row = rows.current?.children[next] as HTMLElement | undefined
    if (before.current !== next && pane && row && pane.scrollHeight > pane.clientHeight + 1) pane.scrollBy({ top: row.getBoundingClientRect().top - pane.getBoundingClientRect().top - pane.clientHeight / 3, behavior: isStill() ? 'auto' : 'smooth' })
    before.current = next
  }, [next])
  return (
    <section className={s.steps} data-free={free} aria-label={title}>
      <h3>{title}<span>{done.length} of {list.length}</span></h3>
      {!free && <Meter label={title} steps={list.map((_, n) => (done.includes(n) ? 'done' : 'todo'))} />}
      <ol ref={rows}>
        {list.map((step, n) => {
          const state = done.includes(n) ? 'done' : free || n === next ? 'now' : 'later'
          return (
            <li key={step.text} data-state={state} aria-current={!free && n === next ? 'step' : undefined}>
              <button type="button" className={s.mark} role="checkbox" aria-checked={state === 'done'} aria-label={`${state === 'done' ? 'Done' : 'Mark as done'}: step ${n + 1}`} onClick={() => onTick(n, state !== 'done')}><span aria-hidden><StatusMark status={state === 'done' ? 'done' : 'pending'} size={26} strokeWidth={1.7} dashes={10} color="currentColor" doneColor="var(--mint)" fillOpacity={0.16} />{state !== 'done' && <b>{n + 1}</b>}</span></button>
              <div>
                <p><Rich text={step.text} /></p>
                {state === 'now' && step.hint && (hints.includes(n) ? <p className={s.hint}><Rich text={step.hint} /></p> : <button type="button" className={s.ask} onClick={() => setHints([...hints, n])}><Lightbulb size={14} strokeWidth={1.75} aria-hidden />Hint</button>)}
              </div>
            </li>
          )
        })}
      </ol>
      {next < 0 && !free && <p className={s.all} role="status">All steps done. Read below why it works, or go on with a challenge.</p>}
      {next >= 0 && showSolution && <button type="button" className={s.ask} onClick={showSolution}>Show me a finished one</button>}
    </section>
  )
}
