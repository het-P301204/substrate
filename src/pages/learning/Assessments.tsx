import { useEffect, useMemo, useState } from 'react'
import { remember, restore, type Run } from '@/components/learning/question/run'
import { Runner } from '@/components/learning/question/Runner'
import { getTopic } from '@/content'
import { dayOf, nameOf } from '@/learning/days'
import { improvement, scores } from '@/learning/history'
import { strongTopics, weakTopics, type Records } from '@/learning/progress'
import { getQuestion } from '@/learning/questions'
import { useRecords } from '@/learning/records'
import type { BankQuestion } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Head, Section, Stats } from '@/components/learning/parts'
import { Loading, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Setup } from './AssessmentSetup'
import l from './learning.module.css'
import s from './assessments.module.css'

const percent = (x: number) => `${Math.round(x * 100)}%`
const TopicRows = ({ list }: { list: { topic: string; share?: number; note: string }[] }) => <ul className={s.topics}>{list.map((x) => { const t = getTopic(x.topic); return t && <li key={x.topic}><Go to={`/learning/assessments?kind=topic&ref=${t.id}`}><strong>{t.name}</strong><span>{x.share === undefined ? '' : percent(x.share)}</span><i aria-hidden><b style={{ scale: `${x.share ?? 0} 1` }} /></i><small>{x.note}</small></Go></li> })}</ul>

function Overview({ r }: { r: Records }) {
  const [all, showAll] = useState(false), past = useMemo(() => [...scores(r)].reverse(), [r.attempts]), weak = useMemo(() => weakTopics(r), [r]), strong = useMemo(() => strongTopics(r).slice(0, 5), [r.attempts]), better = useMemo(() => improvement(r).filter((x) => x.after - x.before >= 0.1).slice(0, 4), [r.attempts])
  if (!past.length) return null
  const answers = r.attempts.flatMap((a) => a.responses), right = answers.reduce((n, x) => n + x.score, 0) / answers.length, known = answers.reduce((n, x) => n + (x.sure === 'guess' ? 0 : x.score), 0) / answers.length, timed = answers.filter((x) => x.seconds > 0), pace = timed.length ? timed.reduce((n, x) => n + x.seconds, 0) / timed.length : 0
  return (
    <div className={s.past}>
      <Section title="Past attempts">
        <ul className={s.attempts}>{(all ? past : past.slice(0, 8)).map((a) => <li key={a.id}><Go to={`/learning/assessments/${a.id}`}><time dateTime={dayOf(a.at)}>{nameOf(dayOf(a.at), { day: 'numeric', month: 'short' })}</time><strong>{a.title}</strong><span className={s.pair}><i aria-hidden><b style={{ scale: `${a.right} 1` }} /><b style={{ scale: `${a.sure} 1` }} /></i><span>{percent(a.right)} right{a.sure < a.right ? `, ${percent(a.sure)} without guesses` : ''}, {a.questions} {a.questions === 1 ? 'question' : 'questions'}</span></span></Go></li>)}</ul>
        {past.length > 8 && <Button variant="quiet" onClick={() => showAll(!all)}>{all ? 'Show fewer' : `Show all ${past.length}`}</Button>}
        <div className={s.sofar}><Stats items={[{ name: 'Right', value: percent(right), note: `of ${answers.length} answers` }, { name: 'Without guesses', value: percent(known), note: 'what counts as known' }, { name: 'Attempts', value: past.length }, ...(pace ? [{ name: 'Time for a question', value: pace < 90 ? `${Math.round(pace)} s` : `${(pace / 60).toFixed(1)} min`, note: 'on average' }] : [])]} /></div>
      </Section>
      <div>
        {weak.length > 0 && <Section title="Worth another look"><TopicRows list={weak.slice(0, 5).map((topic) => { const own = answers.filter((x) => x.topic === topic), share = own.length ? own.reduce((n, x) => n + (x.sure === 'guess' ? 0 : x.score), 0) / own.length : undefined; return { topic, share, note: own.length ? `known, from ${own.length} ${own.length === 1 ? 'answer' : 'answers'}` : 'Its cards were often forgotten' } })} /></Section>}
        {strong.length > 0 && <Section title="Going well"><TopicRows list={strong.map((x) => ({ topic: x.topic, share: x.score, note: `known, from ${x.answers} answers` }))} /></Section>}
        {better.length > 0 && <Section title="Better than before"><ul className={l.rows}>{better.map((x) => <li key={x.topic} className={l.row}><div><strong>{getTopic(x.topic)?.name}</strong><span>From {percent(x.before)} in the first half of your answers to {percent(x.after)} in the second</span></div></li>)}</ul></Section>}
      </div>
    </div>
  )
}

export function Component() {
  usePage('Assessments', [{ label: 'My learning', to: '/learning' }, { label: 'Assessments' }])
  const r = useRecords(), [run, setRun] = useState<Run | undefined>(restore), [questions, setQuestions] = useState<BankQuestion[]>()
  // After a reload or a visit to the bench: the questions come back by their ids, and the clock of the question starts again.
  useEffect(() => {
    if (!run || questions) return
    let here = true
    Promise.all(run.ids.map((id) => getQuestion(id))).then((all) => {
      if (!here) return
      if (all.every((q) => !!q)) { setQuestions(all as BankQuestion[]); setRun((x) => x && { ...x, since: Date.now() }) } else { setRun(undefined); toast('The questions of your last assessment have changed, so it cannot go on.') }
    }, () => { if (here) { setRun(undefined); toast('The questions could not be fetched.') } })
    return () => { here = false }
  }, [run, questions])
  useEffect(() => { if (run) remember(run) }, [run])
  const stop = () => { remember(); setRun(undefined); setQuestions(undefined) }

  if (run) return (
    <div className={s.exam}>
      <h1>{run.scope.title}</h1>
      {questions ? <Runner key={run.id} run={run} questions={questions} onRun={(f) => setRun((x) => x && f(x))} onStop={stop} /> : <Loading label="Fetching the questions" />}
      <p className={s.quiet}>{run.mode === 'timed' ? 'Timed. Go back and forth as you like until time is up.' : 'Practice. Take the time you need. If you leave this page, it waits for you in this tab.'}</p>
    </div>
  )
  return (
    <>
      <Head title="Assessments">Find out what you know and what only felt familiar. Every answer is explained, and nothing here is a mark or a certificate.</Head>
      <Setup r={r} onStart={(x, q) => { setQuestions(q); setRun(x); scrollTo({ top: 0 }) }} />
      <Overview r={r} />
      {!r.attempts.length && <Section title="How it works"><p className="muted" style={{ maxWidth: '62ch' }}>After each answer you say how sure you were. Right guesses are shown as right, and never counted as known. Once you have answered questions, this page shows which topics are strong and which are worth another look. A lesson counts as mastered only after good answers on different days.</p><p style={{ marginTop: 'var(--s4)' }}><ButtonLink variant="quiet" to="/learning/revision">Revise cards instead</ButtonLink></p></Section>}
    </>
  )
}
