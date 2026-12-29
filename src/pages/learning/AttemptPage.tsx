import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { askTutor } from '@/components/learning/question/ask'
import { QuestionView } from '@/components/learning/question/QuestionView'
import { keep } from '@/components/learning/question/Runner'
import { getLesson, getTopic } from '@/content'
import { before, formNames, result, wrongOnes } from '@/learning/assess'
import { dayOf, hours, inDays, nameOf } from '@/learning/days'
import { weakTopics } from '@/learning/progress'
import { getQuestion } from '@/learning/questions'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import type { BankQuestion, QuestionResponse, Sure } from '@/learning/types'
import { glideTo, usePage } from '@/lib/hooks'
import { Head, Nothing, Section, Stats } from '@/components/learning/parts'
import { Expand, Loading, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import CountUp from '@/reactbits/CountUp/CountUp'
import l from './learning.module.css'
import s from './assessments.module.css'

const percent = (x: number) => `${Math.round(x * 100)}%`
const time = (seconds: number) => (seconds < 90 ? `${Math.round(seconds)} s` : hours(seconds / 60))
const how = (x: QuestionResponse) => (x.score >= 0.99 ? 'right' : x.score > 0 ? 'part' : 'wrong')
const words = { right: 'Right', part: 'Partly right', wrong: 'Not right' }, certainty: Record<Sure, string> = { sure: 'you were sure', unsure: 'you were not sure', guess: 'a guess' }

export function Component() {
  const { id } = useParams(), r = useRecords(), put = useLearning((x) => x.put), drop = useLearning((x) => x.drop), navigate = useNavigate()
  const a = r.attempts.find((x) => x.id === id), [questions, setQuestions] = useState<Map<string, BankQuestion | undefined>>()
  usePage(a ? `Result: ${a.scope.title}` : 'Assessment', [{ label: 'My learning', to: '/learning' }, { label: 'Assessments', to: '/learning/assessments' }, { label: a?.scope.title ?? 'Not found' }])
  useEffect(() => {
    if (!a) return
    let here = true
    // One lesson that cannot be fetched must not hide the others.
    Promise.all(a.responses.map(async (x) => [x.question, await getQuestion(x.question).catch(() => undefined)] as const)).then((all) => here && setQuestions(new Map(all)))
    return () => { here = false }
  }, [a?.id])
  const weak = useMemo(() => weakTopics(r), [r])
  if (!a) return <><Head title="Assessment" /><Nothing title="This attempt is not here" action={<ButtonLink to="/learning/assessments">All assessments</ButtonLink>}>It was removed, or it was made in another browser.</Nothing></>
  const now = result(a), last = before(a, r), then = last && result(last), wrong = wrongOnes(a).filter((x) => questions?.get(x.question) && questions.get(x.question)!.form !== 'lab')
  const remove = () => { const gone = drop('attempts', a.id); navigate('/learning/assessments', { viewTransition: true }); if (gone) toast('Attempt removed', { label: 'Undo', run: () => put('attempts', gone) }) }
  const again = a.scope.kind === 'weak' ? '?kind=weak' : `?kind=${a.scope.kind}&ref=${encodeURIComponent(a.scope.ref)}`
  const long = { day: 'numeric', month: 'long', year: 'numeric' } as const, open = (i: number) => { const el = document.getElementById(`answer-${i + 1}`)?.querySelector('details'); if (el) { el.open = true; el.querySelector('summary')?.focus({ preventScroll: true }); glideTo(() => el, 'start') } }
  return (
    <>
      <Head title={a.scope.title} actions={<ButtonLink variant="primary" to={`/learning/assessments${again}`}>Another one about this</ButtonLink>}>{a.mode === 'timed' ? 'Timed' : 'Practice'}, {nameOf(dayOf(a.at), long)}.</Head>
      <section className={s.result} aria-labelledby="result">
        <h2 id="result" className="sr-only">Result</h2>
        <p className={s.score}><b><CountUp to={Math.round(now.score * 100)} suffix="%" duration={0.8} /></b><span>right</span></p>
        <div className={s.answers}>
          <nav className={s.marks} aria-label="Each question, and how it went">{a.responses.map((x, i) => <a key={x.question} href={`#answer-${i + 1}`} data-state={how(x)} data-sure={x.sure} aria-label={`${i + 1}: ${words[how(x)]}, ${certainty[x.sure]}`} title={`${words[how(x)]}, ${certainty[x.sure]}`} onClick={(e) => { e.preventDefault(); open(i) }}>{i + 1}</a>)}</nav>
          <Stats items={[{ name: 'Without guesses', value: percent(now.known), note: now.guesses ? `${now.guesses} ${now.guesses === 1 ? 'guess' : 'guesses'}, not counted` : 'no guesses' }, { name: 'Questions', value: now.questions }, { name: 'Time', value: time(now.seconds), note: a.limit ? `of ${time(a.limit)}` : undefined }]} />
          {last && then && <p className={s.before}>The time before was {inDays(dayOf(last.at))}, with {percent(then.known)} known of {then.questions} {then.questions === 1 ? 'question' : 'questions'}. {now.known - then.known >= 0.1 ? 'This time more was there.' : then.known - now.known >= 0.1 ? 'This time less was there, which also happens when the questions are harder.' : 'About the same as this time.'} The questions were not all the same, so read this as a direction.</p>}
          {now.questions < 5 && <p className={s.before}>{now.questions === 1 ? 'One question says' : 'So few questions say'} little about a whole topic.</p>}
          {(wrong.length > 0 || weak.length > 0) && <div className={l.actions}>{wrong.length > 0 && <Button onClick={() => keep(wrong.map((x) => ({ id: x.question, topic: x.topic })))}>{wrong.length === 1 ? 'Keep the wrong one for revision' : `Keep the ${wrong.length} wrong ones for revision`}</Button>}{weak.length > 0 && <ButtonLink variant="quiet" to="/learning/assessments?kind=weak">Practise the weak topics</ButtonLink>}</div>}
        </div>
      </section>
      <div className={s.detail} data-one={now.topics.length < 2}>
      <Section title="The questions again">
        <p className="muted small" style={{ marginBottom: 'var(--s4)' }}>Open one to see its answer and the reasons. What you answered is not kept, only how it went and how sure you were.</p>
        {!questions ? <Loading label="Fetching the questions" /> : a.responses.map((x, i) => {
          const q = questions.get(x.question), state = how(x), lesson = x.lesson ? getLesson(x.lesson) : undefined
          return (
            <div key={x.question} id={`answer-${i + 1}`}><Expand title={<span className={s.item}><span>{i + 1}. {q ? q.prompt.replace(/\*\*|`/g, '') : 'This question no longer exists'}</span><small data-state={state}>{words[state]}{state === 'part' ? `, ${percent(x.score)}` : ''}, {certainty[x.sure]}{q ? `. ${formNames[q.form]}` : ''}</small></span>}>
              {q && <><QuestionView question={q} judged seed={1} />{lesson && <p style={{ marginTop: 'var(--s4)' }}><Go to={`/learn/${lesson.id}`} className="link">Lesson: {lesson.title}</Go>{state !== 'right' && <>, or <Go to={askTutor(q)} className="link">ask the tutor</Go></>}</p>}</>}
            </Expand></div>
          )
        })}
      </Section>
        {now.topics.length > 1 && <Section title="By topic"><ul className={s.topics}>{now.topics.map((t) => { const known = getTopic(t.topic), body = <><strong>{known?.name ?? 'A topic that no longer exists'}</strong><span>{percent(t.score)}</span><i aria-hidden><b style={{ scale: `${t.score} 1` }} /></i><small>known, from {t.answers} {t.answers === 1 ? 'question' : 'questions'}{known ? '. Practise it' : ''}</small></>; return <li key={t.topic}>{known ? <Go to={`/learning/assessments?kind=topic&ref=${t.topic}`}>{body}</Go> : body}</li> })}</ul></Section>}
      </div>
      <div className={s.away}><Button variant="quiet" onClick={remove}>Remove this attempt</Button><p className={s.small}>It then no longer counts for your topics and your progress.</p></div>
    </>
  )
}
