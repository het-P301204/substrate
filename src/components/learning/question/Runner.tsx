import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useLab } from '@/labs/persistence/store'
import { cardFor } from '@/learning/cards'
import { useLearning } from '@/learning/store'
import { judge } from '@/learning/assess'
import { askTutor } from './ask'
import type { BankQuestion, Sure } from '@/learning/types'
import { Dialog, Meter, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { complete } from './mix'
import { QuestionView } from './QuestionView'
import { answered, attemptOf, certain, end, give, go, left, over, pass, remember, settled, waiting, type Run } from './run'
import s from './runner.module.css'

const sures: { value: Sure; label: string }[] = [{ value: 'sure', label: 'Sure' }, { value: 'unsure', label: 'Not sure' }, { value: 'guess', label: 'I guessed' }]
export const clock = (seconds: number) => { const n = Math.ceil(seconds); return n > 120 ? `${Math.ceil(n / 60)} min left` : `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')} left` }

/** Saves a question for revision. One that is there already is marked as difficult. */
export function keep(list: Pick<BankQuestion, 'id' | 'topic'>[]) {
  const { cards, learn, put } = useLearning.getState(), want = list.map((q) => cardFor(q, true)), added = learn(want)
  for (const c of cards) if (!c.hard && want.some((w) => w.id === c.id)) put('cards', { ...c, hard: true })
  toast(added ? (added === 1 ? 'Kept for revision' : `${added} questions kept for revision`) : 'Already in your revision')
}

function Timer({ run }: { run: Run }) {
  const [now, tick] = useState(Date.now); useEffect(() => { const t = setInterval(() => tick(Date.now()), 1000); return () => clearInterval(t) }, [])
  const seconds = left(run, now)
  return <><span className={s.clock} role="timer">{clock(seconds)}</span><span className="sr-only" role="status">{seconds > 0 && seconds <= 60 ? 'Less than a minute is left' : ''}</span></>
}

export function Runner({ run, questions, onRun, onStop }: { run: Run; questions: BankQuestion[]; onRun: (change: (r: Run) => Run) => void; onStop: () => void }) {
  const navigate = useNavigate(), put = useLearning((x) => x.put), kept = useLearning((x) => x.cards), saved = useRef(false), box = useRef<HTMLDivElement>(null), shown = useRef(`${run.at}:${run.ended === undefined}`)
  const [asking, ask] = useState(false)
  const q = questions[run.at], step = run.steps[run.at], practice = run.mode === 'practice', last = run.at === questions.length - 1, open = useMemo(() => waiting(run, questions), [run, questions])
  const save = (r: Run) => {
    if (saved.current) return
    const a = attemptOf(r, questions, Date.now(), (id) => !!useLab.getState().runs[id]?.done)
    if (!a) { onStop(); return }
    saved.current = true; put('attempts', a); remember(); navigate(`/learning/assessments/${a.id}`, { viewTransition: true, replace: true })
  }
  /** Timed: no more answers. Written ones are compared first, everything else is kept at once. */
  const close = () => { const r = end(run, Date.now()); if (waiting(r, questions).length) onRun((x) => end(x, Date.now())); else save(r) }
  useEffect(() => {
    if (practice || run.ended !== undefined) return
    const check = () => { if (over(run, Date.now())) close() }
    check(); const t = setInterval(check, 500); return () => clearInterval(t)
  })
  // The question in front takes the focus, so a screen reader reads it. Not on arrival: the page heading comes first.
  useEffect(() => { const here = `${run.at}:${run.ended === undefined}`; if (shown.current === here) return; shown.current = here; box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [run.at, run.ended === undefined])
  // The buttons that were pressed are gone. The focus goes to the question with its result.
  const said = step.checked ? run.at : -1
  useEffect(() => { if (practice && said >= 0) document.getElementById('question-result')?.focus({ preventScroll: true }) }, [said])

  if (run.ended !== undefined) return (
    <div className={s.runner} ref={box} tabIndex={-1}>
      <h2>Compare your written answers</h2>
      <p className={s.note}>Time has stopped. Only you can say how well a written answer matches. The result follows.</p>
      {questions.map((x, i) => (x.form === 'short' && complete(x, run.steps[i].given) ? <div key={x.id} className={s.later}><QuestionView question={x} given={run.steps[i].given} judged seed={run.seed} onGiven={(g) => onRun((r) => give(r, i, g))} /></div> : null))}
      <div className={s.foot}><Button variant="primary" disabled={open.length > 0} onClick={() => save(run)}>See the result</Button>{open.length > 0 && <span className={s.note}>{open.length === 1 ? 'One answer is' : `${open.length} answers are`} still to be compared.</span>}</div>
    </div>
  )

  const ready = complete(q, step.given), done = answered(run, questions), mayGo = settled(run, q), here = kept.some((c) => c.id === `question:${q.id}` && c.hard)
  const wrongHere = practice && !!step.checked && q.form !== 'lab' && q.form !== 'short' && judge(q, step.given) < 1
  const next = () => (last ? save(run) : onRun((r) => go(r, r.at + 1, Date.now())))
  return (
    <div className={s.runner}>
      <div className={s.top}>
        <h2>Question {run.at + 1} of {questions.length}</h2>
        {!practice && <Timer run={run} />}
        <Button variant="quiet" onClick={() => ask(true)}>Stop</Button>
      </div>
      {practice
        ? <Meter label="Questions" steps={run.steps.map((x, i) => (x.checked ? 'done' : i === run.at ? 'started' : 'todo'))} />
        : <ol className={s.strip} aria-label="Questions">{questions.map((x, i) => { const has = complete(x, run.steps[i].given); return <li key={x.id}><button type="button" aria-current={i === run.at ? 'step' : undefined} data-has={has} aria-label={`Question ${i + 1}, ${has ? 'answered' : 'open'}`} onClick={() => onRun((r) => go(r, i, Date.now()))}>{i + 1}</button></li> })}</ol>}
      <div ref={box} tabIndex={-1} className={s.stage}>
        <QuestionView key={q.id} question={q} given={step.given} judged={practice && !!step.checked} seed={run.seed} onGiven={(g) => onRun((r) => give(r, r.at, g))} />
      </div>
      {!(practice && step.checked) && (
        <fieldset className={s.sure} disabled={!ready}>
          <legend>How sure are you?</legend>
          <div>{sures.map((x) => <Button key={x.value} aria-pressed={step.sure === x.value} disabled={!ready} onClick={() => onRun((r) => certain(r, x.value, Date.now()))}>{x.label}</Button>)}</div>
          <p>{!ready ? 'Answer first, then say how sure you are.' : practice ? 'Then you see the result. A right guess is shown as right, and never counts as something you know.' : 'A right guess never counts as something you know. The results come at the end.'}</p>
        </fieldset>
      )}
      <div className={s.foot}>
        {practice ? (step.checked
          ? <><Button variant="primary" disabled={!mayGo} onClick={next}>{last ? 'See the result' : 'Next question'}</Button>{q.form !== 'lab' && <Button disabled={here} onClick={() => keep([q])}>{here ? 'Kept for revision' : 'Keep for revision'}</Button>}{q.lesson && <ButtonLink variant="quiet" to={`/learn/${q.lesson}`}>Open the lesson</ButtonLink>}{wrongHere && <ButtonLink variant="quiet" to={askTutor(q, step.given)}>Ask the tutor why</ButtonLink>}{!mayGo && <span className={s.note}>Compare your answer first.</span>}</>
          : <Button variant="quiet" onClick={() => onRun((r) => pass(r, Date.now()))}>I do not know</Button>)
          : <><Button disabled={run.at === 0} onClick={() => onRun((r) => go(r, r.at - 1, Date.now()))}>Back</Button>{last ? <Button variant="primary" onClick={() => (done < questions.length ? ask(true) : close())}>Finish</Button> : <Button variant="primary" onClick={next}>Next</Button>}</>}
      </div>
      <Dialog title={practice ? 'Stop here?' : 'Finish now?'} open={asking} onClose={() => ask(false)}>
        <div className={s.stop}>
          <p>{done === 0 ? 'Nothing is answered yet, so there is nothing to keep.' : practice ? `You answered ${done} of ${questions.length}. They can be kept as an attempt of their own. The rest leaves no trace.` : `You answered ${done} of ${questions.length}. What is open counts as not known.`}</p>
          <div><Button variant="quiet" onClick={() => ask(false)}>Go on</Button><Button onClick={() => { ask(false); onStop() }}>Leave without a result</Button>{done > 0 && <Button variant="primary" onClick={() => { ask(false); if (practice) save(run); else close() }}>{practice ? 'Keep what I answered' : 'Finish'}</Button>}</div>
        </div>
      </Dialog>
    </div>
  )
}
