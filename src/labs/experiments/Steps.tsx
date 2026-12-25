import { useState } from 'react'
import { Check, Lightbulb } from 'lucide-react'
import { Rich } from '@/components/ui/Prose'
import type { Step } from './types'
import s from './steps.module.css'

/** A list of things to do. Most tick themselves when the bench shows the result. */
export function Steps({ title, list, done, onTick, showSolution, free }: { title: string; list: Step<never>[]; done: number[]; onTick: (index: number, on: boolean) => void; showSolution?: () => void; /** Any order, all visible at once. */ free?: boolean }) {
  const [hints, setHints] = useState<number[]>([])
  const next = list.findIndex((_, n) => !done.includes(n))
  return (
    <section className={s.steps} data-free={free} aria-label={title}>
      <h3>{title}<span>{done.length} of {list.length}</span></h3>
      <ol>
        {list.map((step, n) => {
          const state = done.includes(n) ? 'done' : free || n === next ? 'now' : 'later'
          return (
            <li key={step.text} data-state={state} aria-current={!free && n === next ? 'step' : undefined}>
              <button type="button" className={s.mark} role="checkbox" aria-checked={state === 'done'} aria-label={`${state === 'done' ? 'Done' : 'Mark as done'}: step ${n + 1}`} onClick={() => onTick(n, state !== 'done')}>{state === 'done' ? <Check size={13} strokeWidth={3} aria-hidden /> : n + 1}</button>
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
