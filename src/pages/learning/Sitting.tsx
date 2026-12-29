import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { domain, getTopic } from '@/content'
import { useReducedMotion } from '@/lib/hooks'
import { readCard, type Face } from '@/learning/cards'
import { dayOf } from '@/learning/days'
import { next } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import type { Grade, RevisionCard } from '@/learning/types'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Figure, Loading, toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import CountUp from '@/reactbits/CountUp/CountUp'
import s from './learning.module.css'
import v from './sitting.module.css'

export const grades: { id: Grade; name: string; about: string }[] = [{ id: 'again', name: 'Again', about: 'I did not know it' }, { id: 'hard', name: 'Hard', about: 'With effort, or in part' }, { id: 'good', name: 'Good', about: 'I knew it' }, { id: 'easy', name: 'Easy', about: 'At once' }]
export const lines = (text: string) => text.split('\n').map((x, i) => <p key={i}><Rich text={x} /></p>)

/** The sitting at a glance: one mark for each card, in the colour of its answer. */
const Queue = ({ total, at, given }: { total: number; at: number; given: Grade[] }) => <div className={v.queue} role="img" aria-label={`Card ${Math.min(at + 1, total)} of ${total}`}>{Array.from({ length: total }, (_, i) => <i key={i} data-grade={i < at ? given[i] ?? 'none' : undefined} data-now={i === at} />)}</div>

/** A card with two sides, after FlipCard of React Bits. That one is a single button with everything inside, so its text could not be read aloud, marked or followed. Here both sides are plain text, and the one that is turned away can be reached by nobody. */
function Card({ face, shown, onShow }: { face: Face; shown: boolean; onShow: () => void }) {
  const still = useReducedMotion(), answer = useRef<HTMLDivElement>(null)
  // The button that was pressed is gone, so the focus goes to what it opened.
  useEffect(() => { if (shown) answer.current?.focus({ preventScroll: true }) }, [shown])
  return (
    <div className={v.stage}>
      <motion.div className={v.card} data-still={still} data-shown={shown} initial={false} animate={still ? undefined : { rotateY: shown ? 180 : 0 }} transition={{ type: 'spring', stiffness: 130, damping: 19 }}>
        <div className={v.front} inert={shown} onClick={(e) => { if (!(e.target as HTMLElement).closest('a, button') && !getSelection()?.toString()) onShow() }}>
          <p className="data">{face.from}</p>
          <div className={`voice ${v.question}`}>{lines(face.front)}</div>
          {face.diagram && <Figure><DiagramView diagram={face.diagram} /></Figure>}
          {face.options && <ul className={v.options}>{face.options.map((o) => <li key={o}><Rich text={o} /></li>)}</ul>}
          <div className={v.show}><Button variant="primary" onClick={onShow}>Show the answer</Button><span>Answer in your head or aloud first.</span></div>
        </div>
        <div className={v.back} inert={!shown} ref={answer} tabIndex={-1} role="group" aria-label="The answer">
          <div className={v.asked}>{lines(face.front)}</div>
          <div className={v.answer}>{lines(face.back)}</div>
          {shown && face.diagram && <Figure><DiagramView diagram={face.diagram} lit={face.right ? [face.right] : undefined} /></Figure>}
          {face.why && <p className={v.why}><Rich text={face.why} /></p>}
          {face.href && <p className={v.read}><Go className="link small" to={face.href}>Read about it</Go></p>}
        </div>
      </motion.div>
    </div>
  )
}

/** One sitting. The cards are chosen when it begins, and a card that was forgotten comes back at the end of it. */
export function Sitting({ first, onEnd }: { first: string[]; onEnd: (seen: number) => void }) {
  const { cards, grade, put, preferences } = useLearning(), [ids, setIds] = useState(first), [at, setAt] = useState(0), [given, setGiven] = useState<Grade[]>([]), [shown, setShown] = useState(false), [face, setFace] = useState<Face | null>(), [undo, setUndo] = useState<{ card: RevisionCard; ids: string[]; at: number }>(), box = useRef<HTMLDivElement>(null)
  const card = cards.find((c) => c.id === ids[at])
  useEffect(() => { let on = true; setFace(undefined); setShown(false); if (card) readCard(card).then((f) => on && setFace(f ?? null), () => on && setFace(null)); return () => { on = false } }, [card?.id, at])
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, [at])
  const forward = () => setAt((n) => n + 1)
  const give = (g: Grade) => { if (!card || !shown) return; setUndo({ card, ids, at }); setGiven((l) => { const n = [...l]; n[at] = g; return n }); grade(card.id, g); if (g === 'again') setIds((l) => [...l, card.id]); forward() }
  const back = () => { if (!undo) return; put('cards', undo.card); setIds(undo.ids); setAt(undo.at); setUndo(undefined) }
  useEffect(() => { if (at >= ids.length) return; const key = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, select, dialog')) return; const n = Number(e.key); if (shown && n >= 1 && n <= 4) { e.preventDefault(); give(grades[n - 1].id) } else if (!shown && face && e.key === ' ' && !(e.target as HTMLElement).closest('button, a')) { e.preventDefault(); setShown(true) } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key) })
  const seen = new Set(ids.slice(0, at)).size
  if (at >= ids.length || !card) return (
    <div className={v.done}>
      <p className={v.number}><span className="sr-only">{seen}</span><span aria-hidden><CountUp to={seen} duration={0.8} /></span></p>
      <h2>That is all for now</h2>
      <Queue total={ids.length} at={at} given={given} />
      <p className="muted">You looked at {seen === 1 ? 'one card' : `${seen} cards`}. Each comes back when it is likely to need another look.</p>
      <div className={s.actions}><Button variant="primary" onClick={() => onEnd(at)}>Finish</Button>{undo && <Button variant="quiet" onClick={back}>Take back the last answer</Button>}</div>
    </div>
  )
  const today = dayOf(), left = ids.length - at
  return (
    <div className={v.sitting} ref={box} tabIndex={-1} role="group" aria-label="Revision card" data-tone={domain(getTopic(card.topic)!.domain).stratum}>
      <div className={v.top}><Queue total={ids.length} at={at} given={given} /><span>{left} to go{card.hard ? ', saved as difficult' : ''}</span>{undo && <Button variant="quiet" onClick={back}>Take back</Button>}<Button variant="quiet" onClick={() => onEnd(at)}>Stop here</Button></div>
      <div className={v.pile} data-left={Math.min(3, left)}>
        {face === undefined ? <div className={v.plain}><Loading label="Fetching the card" /></div> : face === null ? <div className={v.plain}><p>This card points at a question that no longer exists, or it could not be loaded without a connection.</p><div className={s.actions}><Button onClick={forward}>Next card</Button><Button variant="quiet" onClick={() => { const gone = useLearning.getState().drop('cards', card.id); forward(); if (gone) toast('Card removed', { label: 'Undo', run: () => put('cards', gone) }) }}>Remove it</Button></div></div>
          : <Card key={at} face={face} shown={shown} onShow={() => setShown(true)} />}
      </div>
      {shown && face && <fieldset className={v.grades}><legend>How well did you know it?</legend>{grades.map((g, i) => { const n = next(card.schedule, g.id, today, preferences.revision.pace); return <button key={g.id} type="button" data-grade={g.id} onClick={() => give(g.id)}><strong>{g.name}</strong><span>{g.about}</span><small>{n.interval === 0 ? 'again in this sitting' : n.interval === 1 ? 'tomorrow' : `in ${n.interval} days`}<kbd aria-hidden>{i + 1}</kbd></small></button> })}</fieldset>}
    </div>
  )
}
