import { useMemo, useState } from 'react'
import { useStore } from '@/lib/store'
import { dayOf, hours, nameOf } from '@/learning/days'
import { add, has } from '@/learning/paths'
import { lessonState, minutes } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Confirm, State } from './parts'
import s from './record.module.css'

/** What is recorded about one lesson, and what can be done with it. */
export function LessonRecord({ id, topic }: { id: string; topic: string }) {
  const r = useRecords(), { mark, put } = useLearning(), reset = useStore((x) => x.resetLesson), [ask, setAsk] = useState(false)
  const state = useMemo(() => lessonState(id, r), [id, r]), spent = useMemo(() => minutes(r).get(`lesson:${id}`) ?? 0, [id, r]), done = r.lessons[id]?.done, marked = r.revisit.includes(id), path = r.paths.find((p) => p.id === r.current && p.status === 'active'), cards = r.cards.filter((c) => c.id.startsWith(`question:${id}.`)).length
  const why = state === 'mastered' ? 'Your answers or cards show that it stayed.' : state === 'done' ? 'Mastered comes later, when answers on different days or cards over three weeks show that it stayed.' : state === 'revise' ? (marked ? 'You marked it for another look.' : 'Some answers or cards about it went wrong lately.') : ''
  return (
    <section className={s.record} aria-label="Your record of this lesson">
      <p><State state={state} />{done && <span>Finished on {nameOf(dayOf(done), { day: 'numeric', month: 'long', year: 'numeric' })}</span>}{spent >= 1 && <span>{hours(spent)} recorded here</span>}{cards > 0 && <span>{cards} {cards === 1 ? 'card' : 'cards'} in your revision</span>}</p>
      {why && <p className="small muted">{why}</p>}
      <div className={s.tools}>
        {done && <Button variant="quiet" aria-pressed={marked} onClick={() => { mark(id, !marked); toast(marked ? 'No longer marked' : 'Marked for another look') }}>{marked ? 'I looked at it again' : 'Needs another look'}</Button>}
        <ButtonLink variant="quiet" to={`/learning/assessments?kind=topic&ref=${topic}`}>Questions about this topic</ButtonLink>
        <ButtonLink variant="quiet" to={`/learning/tutor?about=/learn/${id}`}>Ask the tutor</ButtonLink>
        {path && !has(path, 'lesson', id) && <Button variant="quiet" onClick={() => { put('paths', add(path, 'lesson', id)); toast(`Added to “${path.name}”`, { label: 'Undo', run: () => put('paths', path) }) }}>Add to my path</Button>}
        {r.lessons[id] && <Button variant="quiet" onClick={() => setAsk(true)}>Start over</Button>}
      </div>
      <Confirm title="Start this lesson over?" open={ask} action="Start over" onClose={() => setAsk(false)} onYes={() => { const s_ = useStore.getState(), old = { lessons: s_.lessons, answers: s_.answers }; reset(id); mark(id, false); scrollTo({ top: 0 }); toast('The lesson is unread again', { label: 'Undo', run: () => { useStore.setState(old); mark(id, marked) } }) }}><p>What you read and answered in it is forgotten, and so is the date you finished it. Notes, cards, recorded time and assessments stay.</p></Confirm>
    </section>
  )
}
