import { useEffect, useState } from 'react'
import { getTopic, topics } from '@/content'
import { readCard, type Face } from '@/learning/cards'
import { dayOf, inDays, nameOf } from '@/learning/days'
import { recall, weak } from '@/learning/revision'
import { newId, useLearning } from '@/learning/store'
import type { RevisionCard } from '@/learning/types'
import { Area, Choice } from '@/components/learning/parts'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { grades, lines } from './Sitting'
import s from './learning.module.css'
import v from './revision.module.css'

export function OwnCard({ card, open, onClose }: { card?: RevisionCard; open: boolean; onClose: () => void }) {
  const { learn, put } = useLearning(), [front, setFront] = useState(card?.front ?? ''), [back, setBack] = useState(card?.back ?? ''), [topic, setTopic] = useState(card?.topic ?? topics[0].id)
  const save = () => { if (card) put('cards', { ...card, front: front.trim(), back: back.trim(), topic }); else learn([{ id: `own:${newId()}`, topic, front: front.trim(), back: back.trim() }]); toast(card ? 'Card changed' : 'Card added. It is due today.'); onClose() }
  return (
    <Dialog title={card ? 'Change the card' : 'A card of your own'} open={open} onClose={onClose}>
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); if (front.trim() && back.trim()) save() }}>
        <Area label="Front: one question" value={front} maxLength={2000} autoFocus required onChange={(e) => setFront(e.target.value)} />
        <Area label="Back: the answer, as short as it can be" value={back} maxLength={4000} required onChange={(e) => setBack(e.target.value)} />
        <Choice label="Topic" value={topic} onValue={setTopic} options={topics.map((t) => ({ value: t.id, label: t.name })).sort((a, b) => a.label.localeCompare(b.label))} />
        <div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!front.trim() || !back.trim()}>{card ? 'Save' : 'Add the card'}</Button></div>
      </form>
    </Dialog>
  )
}

/** The text of a card, fetched when it is needed. Undefined while it is on its way, null when there is none. */
export function useFace(c?: RevisionCard) {
  const [face, setFace] = useState<Face | null>()
  useEffect(() => { if (!c) return; let on = true; readCard(c).then((f) => on && setFace(f ?? null), () => on && setFace(null)); return () => { on = false } }, [c?.id, c?.front, c?.back])
  return face
}

export function CardRow({ c, onEdit }: { c: RevisionCard; onEdit: () => void }) {
  const face = useFace(c), { put, drop } = useLearning(), guess = recall(c)
  return (
    <li className={v.row}>
      <details>
        <summary><span><strong>{face === undefined ? 'Loading' : face ? <Rich text={face.front.split('\n')[0]} /> : 'A question that no longer exists'}</strong><span>{getTopic(c.topic)?.name}</span></span><span className={v.when}>{c.paused ? 'Paused' : c.history.length ? `Due ${inDays(c.schedule.due)}` : 'New'}{weak(c) && <em>weak</em>}</span></summary>
        <div className={v.more}>
          {face && <div>{lines(face.back)}</div>}
          <p className="small muted">{c.history.length ? `Seen ${c.history.length === 60 ? 'at least 60' : c.history.length} ${c.history.length === 1 ? 'time' : 'times'}, forgotten ${c.schedule.lapses} ${c.schedule.lapses === 1 ? 'time' : 'times'}, now every ${Math.max(1, c.schedule.interval)} ${c.schedule.interval <= 1 ? 'day' : 'days'}.${guess !== undefined ? ` A rough guess is that you still know it with ${Math.round(guess * 100)}%. It comes from the interval alone.` : ''}` : 'Not seen yet.'}</p>
          {c.history.length > 0 && <ol className={v.history} aria-label="Last answers">{c.history.slice(-8).map((h, i) => <li key={i}><span>{nameOf(dayOf(h.at), { day: 'numeric', month: 'short' })}</span>{grades.find((g) => g.id === h.grade)!.name}</li>)}</ol>}
          <div className={s.actions}>
            {face?.href && <ButtonLink variant="quiet" to={face.href}>Read about it</ButtonLink>}
            {c.id.startsWith('own:') && <Button variant="quiet" onClick={onEdit}>Change</Button>}
            <Button variant="quiet" aria-pressed={!!c.hard} onClick={() => put('cards', { ...c, hard: !c.hard })}>{c.hard ? 'No longer difficult' : 'Save as difficult'}</Button>
            <Button variant="quiet" onClick={() => put('cards', { ...c, paused: !c.paused })}>{c.paused ? 'Bring it back' : 'Pause'}</Button>
            <Button variant="quiet" onClick={() => { const gone = drop('cards', c.id); if (gone) toast('Card removed', { label: 'Undo', run: () => put('cards', gone) }) }}>Remove</Button>
          </div>
        </div>
      </details>
    </li>
  )
}
