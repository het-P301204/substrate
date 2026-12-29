import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { domainsIn, getLesson, lessons, strata, topicsIn, type Domain } from '@/content'
import { DomainArt } from '@/illustrations/DomainArt'
import { timeAgo, usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Doors } from '@/components/shell/Doors'
import { Stage } from '@/components/stage/kit'
import { Meter } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import s from './learn/learn.module.css'

function Entry({ d }: { d: Domain }) {
  const progress = useStore((x) => x.topics), steps = topicsIn(d.id).map((t) => progress[t.id] ?? 'todo'), done = steps.filter((x) => x === 'done').length, written = lessons.filter((l) => l.domain === d.id).length
  return (
    <li><Go to={`/learn/${d.id}`}>
      <DomainArt id={d.id} />
      <span><strong>{d.name}</strong><em>{d.question}</em></span>
      <Meter label={`${d.name}, topics understood`} steps={steps} />
      <small className="data">{written} lessons{done > 0 && `, ${done} of ${steps.length} topics understood`}</small>
    </Go></li>
  )
}

/** The front page of studying: where one stopped, the other ways to study, and all twelve domains at once. */
export function Component() {
  usePage('Learn', [])
  const read = useStore((x) => x.lessons), begun = useMemo(() => Object.entries(read).filter(([id, x]) => !x.done && getLesson(id)).sort((a, b) => b[1].updated - a[1].updated)[0], [read]), lesson = begun ? getLesson(begun[0])! : lessons[0]
  return (
    <>
      <Stage ground="terrain" a="cyan" b="violet" size="low" className={s.top}>
        <div className={s.words}><RisingText>Learn</RisingText><p>Study engineering step by step. Choose a domain, or follow a path. Every lesson says what helps to know first, and comes in simple and in technical words.</p></div>
        <div className={s.go} data-glass="contextual"><p><small className="data">{begun ? 'Continue learning' : 'New here? Begin with'}</small><strong>{lesson.title}</strong>{begun && <span>Last read {timeAgo(begun[1].updated)}</span>}</p><ButtonLink variant="primary" to={`/learn/${lesson.id}${begun ? `#${begun[1].at}` : ''}`}>{begun ? 'Continue' : 'Start'}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></div>
        <div className={s.doors}><Doors of="learn" /></div>
      </Stage>
      <section className={`wrap ${s.domains}`} aria-labelledby="domains">
        <div className={s.head}><h2 id="domains">Twelve domains</h2><p>From the ground up: each layer rests on the ones before it.</p></div>
        <ol>{strata.map((layer) => (
          <li key={layer.id} id={layer.id} className={s.layer} data-tone={layer.id}><div><h3><i aria-hidden />{layer.name}</h3><p>{layer.summary}</p></div><ul>{domainsIn(layer.id).map((d) => <Entry key={d.id} d={d} />)}</ul></li>
        ))}</ol>
      </section>
    </>
  )
}
