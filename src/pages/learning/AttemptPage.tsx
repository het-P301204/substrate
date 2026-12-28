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
import { usePage } from '@/lib/hooks'
import { Head, Section, Stats } from '@/components/learning/parts'
import { Empty, Expand, Loading, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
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
  if (!a) return <><Head title="Assessment" /><Empty title="This attempt is not here" action={<ButtonLink to="/learning/assessments">All assessments</ButtonLink>}>It was removed, or it was made in another browser.</Empty></>
  const now = result(a), last = before(a, r), then = last && result(last), wrong = wrongOnes(a).filter((x) => questions?.get(x.question) && questions.get(x.question)!.form !== 'lab')
  const remove = () => { const gone = drop('attempts', a.id); navigate('/learning/assessments', { viewTransition: true }); if (gone) toast('Attempt removed', { label: 'Undo', run: () => put('attempts', gone) }) }
  const again = a.scope.kind === 'weak' ? '?kind=weak' : `?kind=${a.scope.kind}&ref=${encodeURIComponent(a.scope.ref)}`
  return (
    <>
      <Head title={a.scope.title} actions={<><ButtonLink variant="primary" to={`/learning/assessments${again}`}>Another one about this</ButtonLink>{wrong.length > 0 && <Button onClick={() => keep(wrong.map((x) => ({ id: x.question, topic: x.topic })))}>{wrong.length === 1 ? 'Keep the wrong one for revision' : `Keep the ${wrong.length} wrong ones for revision`}</Button>}{weak.length > 0 && <ButtonLink variant="quiet" to="/learning/assessments?kind=weak">Practise the weak topics</ButtonLink>}</>}>
        {a.mode === 'timed' ? 'Timed' : 'Practice'}, {nameOf(dayOf(a.at), { day: 'numeric', month: 'long', year: 'numeric' })}.
      </Head>
      <Section title="Result">
        <Stats items={[{ name: 'Right', value: percent(now.score), note: `${now.questions} ${now.questions === 1 ? 'question' : 'questions'}` }, { name: 'Without guesses', value: percent(now.known), note: now.guesses ? `${now.guesses} ${now.guesses === 1 ? 'guess' : 'guesses'}, not counted` : 'no guesses' }, { name: 'Time', value: time(now.seconds), note: a.limit ? `of ${time(a.limit)}` : undefined }]} />
        {last && then && <p className={s.before}>The time before was {inDays(dayOf(last.at))}, with {percent(then.known)} known of {then.questions} {then.questions === 1 ? 'question' : 'questions'}. {now.known - then.known >= 0.1 ? 'This time more was there.' : then.known - now.known >= 0.1 ? 'This time less was there, which also happens when the questions are harder.' : 'About the same as this time.'} The questions were not all the same, so read this as a direction.</p>}
        {now.questions < 5 && <p className={s.before}>{now.questions === 1 ? 'One question says' : 'So few questions say'} little about a whole topic.</p>}
      </Section>
      {now.topics.length > 1 && <Section title="By topic"><ul className={l.rows}>{now.topics.map((t) => <li key={t.topic} className={l.row}><div><strong>{getTopic(t.topic)?.name ?? 'A topic that no longer exists'}</strong><span>{percent(t.score)} known, from {t.answers} {t.answers === 1 ? 'question' : 'questions'}</span></div>{getTopic(t.topic) && <Go to={`/learning/assessments?kind=topic&ref=${t.topic}`} className="link">Practise</Go>}</li>)}</ul></Section>}
      <Section title="The questions again">
        <p className={s.before} style={{ margin: '0 0 var(--s4)' }}>Open one to see its answer and the reasons. What you answered is not kept, only how it went and how sure you were.</p>
        {!questions ? <Loading label="Fetching the questions" /> : a.responses.map((x, i) => {
          const q = questions.get(x.question), state = how(x), lesson = x.lesson ? getLesson(x.lesson) : undefined
          return (
            <Expand key={x.question} title={<span className={s.item}><span>{i + 1}. {q ? q.prompt.replace(/\*\*|`/g, '') : 'This question no longer exists'}</span><small data-state={state}>{words[state]}{state === 'part' ? `, ${percent(x.score)}` : ''}, {certainty[x.sure]}{q ? `. ${formNames[q.form]}` : ''}</small></span>}>
              {q && <><QuestionView question={q} judged seed={1} />{lesson && <p style={{ marginTop: 'var(--s4)' }}><Go to={`/learn/${lesson.id}`} className="link">Lesson: {lesson.title}</Go>{state !== 'right' && <>, or <Go to={askTutor(q)} className="link">ask the tutor</Go></>}</p>}</>}
            </Expand>
          )
        })}
      </Section>
      <Section title="This attempt"><Button variant="quiet" onClick={remove}>Remove it</Button><p className={s.small}>It then no longer counts for your topics and your progress.</p></Section>
    </>
  )
}
