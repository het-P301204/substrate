import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Diagram, WalkStep } from '@/content'
import { useStore } from '@/lib/store'
import { Figure } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { DiagramView } from './DiagramView'
import s from './diagram.module.css'

/** One process, one stage at a time. The boxes taking part light up as you go. */
export function Walk({ title, diagram, steps }: { title: string; diagram: Diagram; steps: WalkStep[] }) {
  const mode = useStore((state) => state.mode)
  const [at, setAt] = useState(0)
  return (
    <Figure>
      <div className={s.walk}>
        <DiagramView diagram={diagram} lit={steps[at].at} />
        <div className={s.say}>
          <h3>{title}</h3>
          <ol className={s.steps} aria-live="polite">
            {steps.map((step, i) => <li key={step.title} data-here={i === at}><h4>{step.title}</h4><p><Rich text={(mode === 'technical' && step.technical) || step.body} /></p></li>)}
          </ol>
          <div>
            <div className={s.turn}>
              <span>Step {at + 1} of {steps.length}</span>
              <div>
                <Button aria-label="Previous step" disabled={!at} onClick={() => setAt(at - 1)}><ArrowLeft size={17} strokeWidth={1.75} /></Button>
                {at < steps.length - 1
                  ? <Button variant="primary" onClick={() => setAt(at + 1)}>Next<ArrowRight size={17} strokeWidth={1.75} /></Button>
                  : <Button onClick={() => setAt(0)}>Start again</Button>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={s.bar} aria-hidden>{steps.map((_, i) => <i key={i} data-done={i <= at} />)}</div>
    </Figure>
  )
}
