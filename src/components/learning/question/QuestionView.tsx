import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { formNames, judge, sameText } from '@/learning/assess'
import { itemOf } from '@/learning/catalogue'
import type { BankQuestion, Given } from '@/learning/types'
import { useLab } from '@/labs/persistence/store'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Figure } from '@/components/ui/blocks'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { mixed, muddled } from './mix'
import s from './question.module.css'

type Of<F extends BankQuestion['form']> = Extract<BankQuestion, { form: F }>
interface Common { given?: Given; onGiven: (g: Given) => void; judged: boolean; seed: number }

const Tag = ({ state, children }: { state: 'right' | 'wrong' | 'missed'; children: ReactNode }) => <em className={s.tag} data-state={state}>{children}</em>

function Picks({ q, given, onGiven, judged, seed }: Common & { q: Of<'single' | 'scenario' | 'multi' | 'trouble'> }) {
  const name = useId(), many = q.form === 'multi', picks = given?.form === 'pick' ? given.picks : []
  const pick = (i: number) => onGiven({ form: 'pick', picks: many ? (picks.includes(i) ? picks.filter((x) => x !== i) : [...picks, i]) : [i] })
  return (
    <fieldset className={s.options} data-judged={judged}>
      <legend className="sr-only">{q.form === 'trouble' ? 'What is the cause?' : 'Answers'}</legend>
      {mixed(q.answers.length, seed, q.id).map((i) => {
        const a = q.answers[i], mine = picks.includes(i), state = !judged ? undefined : a.right ? (mine ? 'right' : 'missed') : mine ? 'wrong' : 'other'
        return (
          <label key={i} data-state={state}>
            <input type={many ? 'checkbox' : 'radio'} name={name} checked={mine} disabled={judged} onChange={() => pick(i)} />
            <span>
              <span className={s.text}><Rich text={a.text} />{state === 'right' && <Tag state="right">Your answer, right</Tag>}{state === 'wrong' && <Tag state="wrong">Your answer, not right</Tag>}{state === 'missed' && <Tag state="missed">{many ? 'Belongs to the answer' : 'The right answer'}</Tag>}</span>
              {judged && <span className={s.why}><Rich text={a.why} /></span>}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

function Flag({ q, given, onGiven, judged }: Common & { q: Of<'truefalse'> }) {
  const name = useId(), mine = given?.form === 'flag' ? given.value : undefined
  return (
    <fieldset className={s.options} data-judged={judged}>
      <legend className="sr-only">True or false</legend>
      {[true, false].map((v) => {
        const state = !judged ? undefined : v === q.right ? (mine === v ? 'right' : 'missed') : mine === v ? 'wrong' : 'other'
        return <label key={String(v)} data-state={state}><input type="radio" name={name} checked={mine === v} disabled={judged} onChange={() => onGiven({ form: 'flag', value: v })} /><span className={s.text}>{v ? 'True' : 'False'}{state === 'right' && <Tag state="right">Your answer, right</Tag>}{state === 'wrong' && <Tag state="wrong">Your answer, not right</Tag>}{state === 'missed' && <Tag state="missed">The right answer</Tag>}</span></label>
      })}
    </fieldset>
  )
}

function Gaps({ q, given, onGiven, judged }: Common & { q: Of<'blanks'> }) {
  const solved = judged && !given, texts = given?.form === 'texts' ? given.texts : solved ? q.gaps.map((x) => x[0]) : [], pieces = q.text.split('___')
  const write = (i: number, text: string) => onGiven({ form: 'texts', texts: q.gaps.map((_, n) => (n === i ? text : texts[n] ?? '')) })
  return (
    <div className={s.gaps}>
      <p>{pieces.map((piece, i) => {
        const gap = q.gaps[i], ok = gap && sameText(texts[i] ?? '', gap), size = gap && Math.max(8, ...gap.map((x) => x.length)) + 2
        return <span key={i}><Rich text={piece} />{gap && <input className={s.gap} style={{ width: `min(100%, ${size}ch)` }} value={texts[i] ?? ''} disabled={judged} data-state={judged && !solved ? (ok ? 'right' : 'wrong') : undefined} onChange={(e) => write(i, e.target.value)} aria-label={`Gap ${i + 1} of ${q.gaps.length}`} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={120} />}</span>
      })}</p>
      {judged && !solved && <ol className={s.checked}>{q.gaps.map((gap, i) => { const ok = sameText(texts[i] ?? '', gap); return <li key={i}><Tag state={ok ? 'right' : 'wrong'}>{ok ? 'Right' : 'Not right'}</Tag> Gap {i + 1}: <strong>{gap[0]}</strong></li> })}</ol>}
    </div>
  )
}

function Match({ q, given, onGiven, judged, seed }: Common & { q: Of<'match'> }) {
  const id = useId(), solved = judged && !given, places = given?.form === 'places' ? given.places : solved ? q.pairs.map((_, i) => i) : [], shown = mixed(q.pairs.length, seed, q.id)
  return (
    <ul className={s.pairs}>
      {q.pairs.map(([left, right], i) => {
        const at = places[i] ?? -1, ok = q.pairs[at]?.[1] === right
        return (
          <li key={left} data-state={judged && !solved ? (ok ? 'right' : 'wrong') : undefined}>
            <label htmlFor={`${id}-${i}`}><Rich text={left} /></label>
            <select id={`${id}-${i}`} value={at} disabled={judged} onChange={(e) => onGiven({ form: 'places', places: q.pairs.map((_, n) => (n === i ? Number(e.target.value) : places[n] ?? -1)) })}>
              <option value={-1}>Choose</option>
              {shown.map((n) => <option key={n} value={n}>{q.pairs[n][1]}{!judged && n !== at && places.includes(n) ? ' (used)' : ''}</option>)}
            </select>
            {judged && !solved && <p className={s.why}><Tag state={ok ? 'right' : 'wrong'}>{ok ? 'Right' : 'Not right'}</Tag>{!ok && <> It belongs to <strong>{right}</strong>.</>}</p>}
          </li>
        )
      })}
    </ul>
  )
}

function Order({ q, given, onGiven, judged, seed }: Common & { q: Of<'order'> }) {
  const solved = judged && !given, places = given?.form === 'places' && given.places.length === q.items.length ? given.places : solved ? q.items.map((_, i) => i) : muddled(q.items.length, seed, q.id)
  const list = useRef<HTMLOListElement>(null), moved = useRef<{ item: number; by: -1 | 1 } | null>(null), [said, say] = useState('')
  const move = (at: number, by: -1 | 1) => { const to = at + by, next = [...places]; [next[at], next[to]] = [next[to], next[at]]; moved.current = { item: places[at], by }; say(`${q.items[places[at]]}: now number ${to + 1} of ${places.length}`); onGiven({ form: 'places', places: next }) }
  // The button travels with its row. At either end it is switched off, and the other one takes over.
  useEffect(() => {
    const m = moved.current; if (!m) return
    moved.current = null
    const of = (by: number) => list.current?.querySelector<HTMLButtonElement>(`[data-move="${m.item}:${by}"]:not(:disabled)`); (of(m.by) ?? of(-m.by))?.focus()
  }, [places])
  return (
    <>
      <ol ref={list} className={s.order}>
        {places.map((i, at) => (
          <li key={i} data-state={judged && !solved ? (i === at ? 'right' : 'wrong') : undefined}>
            <b>{at + 1}</b><span><Rich text={q.items[i]} />{judged && !solved && <Tag state={i === at ? 'right' : 'wrong'}>{i === at ? 'In its place' : `Belongs at ${i + 1}`}</Tag>}</span>
            {!judged && <span className={s.moves}><IconButton label={`Move up: ${q.items[i]}`} data-move={`${i}:-1`} disabled={at === 0} onClick={() => move(at, -1)}><ArrowUp size={18} strokeWidth={1.75} /></IconButton><IconButton label={`Move down: ${q.items[i]}`} data-move={`${i}:1`} disabled={at === places.length - 1} onClick={() => move(at, 1)}><ArrowDown size={18} strokeWidth={1.75} /></IconButton></span>}
          </li>
        ))}
      </ol>
      {!judged && !given && <p className={s.hint}>The order you see is not the right one.</p>}
      <p className="sr-only" role="status">{said}</p>
    </>
  )
}

const scales = [{ score: 1, label: 'Mine says the same' }, { score: 0.5, label: 'Partly' }, { score: 0, label: 'Not yet' }] as const
function Short({ q, given, onGiven, judged }: Common & { q: Of<'short'> }) {
  const id = useId(), mine = given?.form === 'judged' ? given : undefined, [chosen, setChosen] = useState<number | undefined>(mine && mine.score > 0 ? mine.score : undefined)
  if (!judged) return <div className={s.write}><label htmlFor={id}>Your answer, in a few sentences</label><textarea id={id} value={mine?.text ?? ''} maxLength={4000} onChange={(e) => onGiven({ form: 'judged', text: e.target.value, score: 0 })} /></div>
  return (
    <div className={s.compare}>
      {mine?.text.trim() && <div><h4>Your answer</h4><p className={s.own}>{mine.text}</p></div>}
      <div><h4>A good answer</h4><p><Rich text={q.model} /></p></div>
      {q.must.length > 0 && <div><h4>These ideas belong in it</h4><ul>{q.must.map((m) => <li key={m}><Rich text={m} /></li>)}</ul></div>}
      {mine?.text.trim() && <fieldset className={s.scale}><legend>Compare the two. How well does yours match?</legend><div>{scales.map((x) => <Button key={x.score} aria-pressed={chosen === x.score} onClick={() => { setChosen(x.score); onGiven({ ...mine, score: x.score }) }}>{x.label}</Button>)}</div></fieldset>}
    </div>
  )
}

function Find({ q, given, onGiven, judged }: Common & { q: Of<'diagram'> }) {
  const mine = given?.form === 'node' ? given.node : undefined, name = (id: string) => q.diagram.nodes[id]?.[0]
  return (
    <div className={s.find}>
      <Figure caption={judged ? undefined : 'Choose a box in the drawing.'}><DiagramView diagram={q.diagram} selected={mine} lit={judged ? [q.right] : undefined} onPick={judged ? undefined : (node) => onGiven({ form: 'node', node })} /></Figure>
      <p role="status">{judged ? <>{mine && (mine === q.right ? <Tag state="right">Your choice, right</Tag> : <><Tag state="wrong">Not right</Tag> You chose {name(mine)}. </>)} {mine !== q.right && <>It is <strong>{name(q.right)}</strong>.</>}</> : mine && <>Chosen: <strong>{name(mine)}</strong></>}</p>
    </div>
  )
}

function Trouble(p: Common & { q: Of<'trouble'> }) {
  const { q, given, judged } = p, [open, setOpen] = useState(0), [ready, setReady] = useState(false), all = judged || !!given, shown = all ? q.tests.length : open, causes = all || ready || open >= q.tests.length
  return (
    <div className={s.trouble}>
      <ol aria-live="polite">{q.tests.slice(0, shown).map((t) => <li key={t.do}><strong><Rich text={t.do} /></strong><span><Rich text={t.shows} /></span></li>)}</ol>
      {!all && shown < q.tests.length && <div className={s.buttons}><Button onClick={() => setOpen(shown + 1)}>Test: {q.tests[shown].do.replace(/[`*]/g, '')}</Button>{shown > 0 && !ready && <Button variant="quiet" onClick={() => setReady(true)}>I know the cause already</Button>}</div>}
      {causes && <><h4>What is the cause?</h4><Picks {...p} q={q} /></>}
    </div>
  )
}

function Bench({ q, given, onGiven, judged }: Common & { q: Of<'lab'> }) {
  const run = useLab((x) => x.runs[q.experiment]), item = itemOf('experiment', q.experiment)
  if (!item) return <p>This experiment no longer exists.</p>
  return (
    <div className={s.bench}>
      <p><strong>{item.title}</strong>, about {item.minutes} minutes. {run?.done ? `You finished it on ${new Date(run.done).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : 'It counts as soon as you have finished it. This page waits for you, and you can come back to it.'}</p>
      {!judged && <div className={s.buttons}>{run?.done ? <Button aria-pressed={given?.form === 'bench'} onClick={() => onGiven({ form: 'bench' })}>{given ? 'Taken as your answer' : 'Take it as my answer'}</Button> : null}<ButtonLink variant={run?.done ? 'quiet' : 'secondary'} to={item.href}>{run?.done ? 'Look at it again' : 'Open the experiment'}</ButtonLink></div>}
    </div>
  )
}

const bench = (id: string) => !!useLab.getState().runs[id]?.done
/** Any question of the bank. `given` always speaks of the original order, whatever order is shown.
 *  With `judged` it can no longer be changed and explains every answer. Only a written answer is then judged by the learner, through `onGiven`. */
export function QuestionView({ question: q, given, onGiven, judged = false, seed = 1, showWhy = true }: { question: BankQuestion; given?: Given; onGiven?: (g: Given) => void; judged?: boolean; /** The same seed shows the same order. */ seed?: number; showWhy?: boolean }) {
  const p = { given, onGiven: onGiven ?? (() => {}), judged, seed }, score = judged && given && q.form !== 'short' ? judge(q, given, bench) : undefined
  return (
    <div className={s.question}>
      <p className={s.kind}>{formNames[q.form]}</p>
      <h3 className={s.prompt}><Rich text={q.prompt} /></h3>
      {q.form === 'truefalse' ? <Flag {...p} q={q} /> : q.form === 'blanks' ? <Gaps {...p} q={q} /> : q.form === 'match' ? <Match {...p} q={q} /> : q.form === 'order' ? <Order {...p} q={q} /> : q.form === 'short' ? <Short key={q.id} {...p} q={q} /> : q.form === 'diagram' ? <Find {...p} q={q} /> : q.form === 'trouble' ? <Trouble key={q.id} {...p} q={q} /> : q.form === 'lab' ? <Bench {...p} q={q} /> : <Picks {...p} q={q} />}
      {judged && showWhy && (q.form !== 'short' || q.why !== q.model) && <div id="question-result" tabIndex={-1} role="group" aria-label="Result" className={s.reason} data-state={score === undefined ? undefined : score === 1 ? 'right' : score > 0 ? 'part' : 'wrong'}>{score !== undefined && <strong>{score === 1 ? 'Right.' : score > 0 ? `Partly right, ${Math.round(score * 100)}%.` : 'Not right.'}</strong>} <Rich text={q.why} /></div>}
    </div>
  )
}
