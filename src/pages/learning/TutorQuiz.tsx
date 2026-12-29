import { useEffect, useMemo, useRef, useState } from 'react'
import { getTopic } from '@/content'
import { cardFor } from '@/learning/cards'
import { judge } from '@/learning/assess'
import type { Records } from '@/learning/progress'
import { useLearning } from '@/learning/store'
import type { About } from '@/learning/tutor/context'
import { quiz, quizTopics } from '@/learning/tutor/quiz'
import type { BankQuestion, Given } from '@/learning/types'
import { complete, seeded } from '@/components/learning/question/mix'
import { QuestionView } from '@/components/learning/question/QuestionView'
import { Loading, toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './tutor.module.css'

/** Questions from the lessons, for the two modes that ask. */
export function Quiz({ kind, about, records }: { kind: 'ask' | 'revision'; about?: About; records: Records }) {
  const learn = useLearning((x) => x.learn)
  // The questions stay as they are while somebody answers, whatever else changes in the records.
  const now = useRef(records); now.current = records
  const [round, again] = useState(0), topics = useMemo(() => quizTopics(kind, now.current, about), [kind, about, round]), key = topics.join(' ')
  const [list, setList] = useState<BankQuestion[] | 'failed'>(), [at, setAt] = useState(0), [given, give] = useState<Given>(), [judged, setJudged] = useState(false), [scores, setScores] = useState<number[]>([]), [skipped, skip] = useState(false), box = useRef<HTMLDivElement>(null), said = useRef<HTMLParagraphElement>(null), seed = useMemo(() => Math.floor(seeded(round + 1, key)() * 1e6), [round, key])
  useEffect(() => { let on = true; setList(undefined); setAt(0); give(undefined); setJudged(false); skip(false); setScores([]); began.current = false; quiz(topics, now.current).then((q) => on && setList(q), () => on && setList('failed')); return () => { on = false } }, [key, round])
  // The button that was pressed goes away, so the focus moves on: to the result, and then to the next question.
  const began = useRef(false)
  useEffect(() => { if (judged) { began.current = true; said.current?.focus({ preventScroll: true }) } }, [judged])
  useEffect(() => { if (at > 0 && began.current) box.current?.focus({ preventScroll: true }) }, [at])
  if (!topics.length) return <p className="muted">Choose a lesson above, and the tutor asks you about it. Once you have read a few, it finds something by itself.</p>
  if (!list) return <Loading label="Looking for questions" />
  if (list === 'failed') return <div className={l.form}><p>The questions could not be loaded. Check your connection.</p><div><Button onClick={() => again((n) => n + 1)}>Try again</Button></div></div>
  if (!list.length) return <p className="muted">There are no questions about this yet.</p>
  const q = list[at]
  if (!q) return (
    <div className={`${l.form} ${s.end}`} ref={box} tabIndex={-1}>
      <p>That was the last one. {scores.filter((x) => x === 1).length} of {list.length} were right{scores.some((x) => x > 0 && x < 1) ? `, and ${scores.filter((x) => x > 0 && x < 1).length} partly` : ''}.</p>
      <div className={l.actions}><Button variant="primary" onClick={() => again((n) => n + 1)}>Ask me more</Button><Go className="link" to="/learning/assessments">Take an assessment that is recorded</Go></div>
    </div>
  )
  const short = q.form === 'short', compared = !short || (given?.form === 'judged' && scores[at] !== undefined)
  const score = (g: Given) => setScores((x) => { const n = [...x]; n[at] = judge(q, g); return n })
  return (
    <div className={s.quiz} ref={box} tabIndex={-1}>
      <p className="small muted">Question {at + 1} of {list.length}, about {[...new Set(topics)].map((t) => getTopic(t)!.name).join(', ')}. For practice only: nothing here is recorded.</p>
      <QuestionView key={q.id} question={q} given={given} judged={judged} seed={seed} onGiven={(g) => { give(g); if (judged) score(g) }} />
      {judged && <p ref={said} tabIndex={-1} className={s.said}>{short ? (given ? 'Compare your answer with the one above.' : 'A good answer stands above.') : !given || skipped ? 'The right answer is marked above.' : scores[at] === 1 ? 'Right. The reason stands above.' : scores[at] > 0 ? 'Partly right. The rest is marked above.' : 'Not right. The right answer and the reason stand above.'}</p>}
      <div className={l.actions}>
        {!judged && <Button variant="primary" disabled={!complete(q, given)} onClick={() => { setJudged(true); if (!short) score(given!) }}>Check</Button>}
        {!judged && <Button variant="quiet" onClick={() => { skip(true); setJudged(true); setScores((x) => { const n = [...x]; n[at] = 0; return n }) }}>Show the answer</Button>}
        {judged && <Button variant="primary" disabled={!compared} onClick={() => { setAt(at + 1); give(undefined); setJudged(false); skip(false) }}>{at + 1 < list.length ? 'Next question' : 'Finish'}</Button>}
        {judged && <Button variant="quiet" onClick={() => toast(learn([cardFor(q, true)]) ? 'Kept for revision' : 'Already in your revision')}>Keep for revision</Button>}
        {judged && short && !compared && <span className="small muted">Compare the two first.</span>}
      </div>
    </div>
  )
}
