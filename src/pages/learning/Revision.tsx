import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { domain, getLesson, getTopic, glossary, lessons, loadLesson, topics } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { cardsOf, readCard, termCard, type Face } from '@/learning/cards'
import { addDays, dayOf, inDays, nameOf } from '@/learning/days'
import { byDay, retention } from '@/learning/history'
import { finished, lessonStates, weakTopics } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { isDue, next, queue, recall, settled, streak, weak } from '@/learning/revision'
import { newId, useLearning } from '@/learning/store'
import type { Grade, RevisionCard } from '@/learning/types'
import { Area, Choice, Confirm, Head, Section, Stats } from '@/components/learning/parts'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Dialog, Empty, Figure, Loading, toast } from '@/components/ui/blocks'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import s from './learning.module.css'
import v from './revision.module.css'

const grades: { id: Grade; name: string; about: string }[] = [{ id: 'again', name: 'Again', about: 'I did not know it' }, { id: 'hard', name: 'Hard', about: 'With effort, or in part' }, { id: 'good', name: 'Good', about: 'I knew it' }, { id: 'easy', name: 'Easy', about: 'At once' }]
const lines = (text: string) => text.split('\n').map((x, i) => <p key={i}><Rich text={x} /></p>)

/** One sitting. The cards are chosen when it begins, and a card that was forgotten comes back at the end of it. */
function Sitting({ first, onEnd }: { first: string[]; onEnd: (seen: number) => void }) {
  const { cards, grade, put, preferences } = useLearning(), [ids, setIds] = useState(first), [at, setAt] = useState(0), [shown, setShown] = useState(false), [face, setFace] = useState<Face | null>(), [undo, setUndo] = useState<{ card: RevisionCard; ids: string[]; at: number }>(), box = useRef<HTMLDivElement>(null), answer = useRef<HTMLDivElement>(null)
  const card = cards.find((c) => c.id === ids[at])
  useEffect(() => { let on = true; setFace(undefined); setShown(false); if (card) readCard(card).then((f) => on && setFace(f ?? null), () => on && setFace(null)); return () => { on = false } }, [card?.id, at])
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, [at])
  // The button that was pressed is gone, so the focus goes to what it opened.
  useEffect(() => { if (shown) answer.current?.focus({ preventScroll: true }) }, [shown])
  const forward = () => setAt((n) => n + 1)
  const give = (g: Grade) => { if (!card || !shown) return; setUndo({ card, ids, at }); grade(card.id, g); if (g === 'again') setIds((l) => [...l, card.id]); forward() }
  const back = () => { if (!undo) return; put('cards', undo.card); setIds(undo.ids); setAt(undo.at); setUndo(undefined) }
  useEffect(() => { if (at >= ids.length) return; const key = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, select, dialog')) return; const n = Number(e.key); if (shown && n >= 1 && n <= 4) { e.preventDefault(); give(grades[n - 1].id) } else if (!shown && face && e.key === ' ' && !(e.target as HTMLElement).closest('button, a')) { e.preventDefault(); setShown(true) } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key) })
  if (at >= ids.length || !card) return <div className={v.done}><h2>That is all for now</h2><p className="muted">You looked at {new Set(ids.slice(0, at)).size === 1 ? 'one card' : `${new Set(ids.slice(0, at)).size} cards`}. Each comes back when it is likely to need another look.</p><div className={s.actions}><Button variant="primary" onClick={() => onEnd(at)}>Finish</Button>{undo && <Button variant="quiet" onClick={back}>Take back the last answer</Button>}</div></div>
  const today = dayOf()
  return (
    <div className={v.sitting} ref={box} tabIndex={-1} role="group" aria-label="Revision card">
      <div className={v.top}><span className="small muted">{ids.length - at} to go{card.hard ? ', saved as difficult' : ''}</span><div className={s.actions}>{undo && <Button variant="quiet" onClick={back}>Take back</Button>}<Button variant="quiet" onClick={() => onEnd(at)}>Stop here</Button></div></div>
      {face === undefined ? <Loading label="Fetching the card" /> : face === null ? <div className={v.card}><p>This card points at a question that no longer exists, or it could not be loaded without a connection.</p><div className={s.actions}><Button onClick={forward}>Next card</Button><Button variant="quiet" onClick={() => { const gone = useLearning.getState().drop('cards', card.id); forward(); if (gone) toast('Card removed', { label: 'Undo', run: () => put('cards', gone) }) }}>Remove it</Button></div></div> : (
        <div className={v.card} data-tone={domain(getTopic(card.topic)!.domain).stratum}>
          <p className="small muted">{face.from}</p>
          <div className={v.front}>{lines(face.front)}</div>
          {face.diagram && <Figure><DiagramView diagram={face.diagram} lit={shown && face.right ? [face.right] : undefined} /></Figure>}
          {face.options && !shown && <ul className={v.options}>{face.options.map((o) => <li key={o}><Rich text={o} /></li>)}</ul>}
          {!shown ? <div><p className="small muted">Answer in your head or aloud first.</p><Button variant="primary" onClick={() => setShown(true)}>Show the answer</Button></div> : (
            <>
              <div className={v.back} ref={answer} tabIndex={-1} role="group" aria-label="The answer">{lines(face.back)}{face.why && <p className="muted"><Rich text={face.why} /></p>}{face.href && <Go className="link small" to={face.href}>Read about it</Go>}</div>
              <fieldset className={v.grades}><legend>How well did you know it?</legend>{grades.map((g, i) => { const n = next(card.schedule, g.id, today, preferences.revision.pace); return <button key={g.id} type="button" data-grade={g.id} onClick={() => give(g.id)}><strong>{g.name}</strong><span>{g.about}</span><small>{n.interval === 0 ? 'again in this sitting' : n.interval === 1 ? 'tomorrow' : `in ${n.interval} days`}<kbd aria-hidden>{i + 1}</kbd></small></button> })}</fieldset>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function OwnCard({ card, open, onClose }: { card?: RevisionCard; open: boolean; onClose: () => void }) {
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
const views = { due: 'Due', upcoming: 'Upcoming', weak: 'Weak', settled: 'Recently mastered', hard: 'Saved as difficult', all: 'All cards' } as const
type View = keyof typeof views

function CardRow({ c, onEdit }: { c: RevisionCard; onEdit: () => void }) {
  const [face, setFace] = useState<Face | null>(), { put, drop } = useLearning(), guess = recall(c)
  useEffect(() => { let on = true; readCard(c).then((f) => on && setFace(f ?? null), () => on && setFace(null)); return () => { on = false } }, [c.id, c.front, c.back])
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

export function Component() {
  usePage('Revision', [{ label: 'My learning', to: '/learning' }, { label: 'Revision' }], { href: '/learning/revision', title: 'Revision', type: 'learning' })
  const all = useRecords(), r = useMemo(() => ({ ...all, cards: all.cards.filter((c) => getTopic(c.topic)) }), [all]), learn = useLearning((x) => x.learn), seen = useStore((x) => x.lessons), [params, setParams] = useSearchParams(), today = dayOf(), most = r.preferences.revision.most
  const [sitting, setSitting] = useState<string[]>(), [making, setMaking] = useState(false), [editing, setEditing] = useState<RevisionCard>(), [more, setMore] = useState(25), [adding, setAdding] = useState(false), [ask, setAsk] = useState(false)
  const view = (params.get('view') ?? 'due') as View, topic = params.get('topic') ?? '', active = r.cards.filter((c) => !c.paused), due = active.filter((c) => isDue(c, today)), now = queue(r.cards, most, today), late = due.filter((c) => c.history.length && c.schedule.due < today)
  const recent = active.filter((c) => settled(c)).sort((a, b) => (b.history.at(-1)?.at ?? 0) - (a.history.at(-1)?.at ?? 0))
  const lists: Record<View, RevisionCard[]> = useMemo(() => ({ due, upcoming: active.filter((c) => c.schedule.due > today).sort((a, b) => a.schedule.due.localeCompare(b.schedule.due)), weak: r.cards.filter(weak), settled: recent, hard: r.cards.filter((c) => c.hard), all: [...r.cards].sort((a, b) => b.created - a.created) }), [r.cards, today])
  const list = (lists[view] ?? lists.due).filter((c) => !topic || c.topic === topic), known = retention(r), row = streak(r.cards, today), weakOnes = weakTopics(r), done = useMemo(() => { const st = lessonStates(r); return lessons.filter((l) => finished(st.get(l.id))) }, [seen])
  const has = new Set(r.cards.map((c) => c.id)), waiting = done.filter((l) => !r.cards.some((c) => c.id.startsWith(`question:${l.id}.`)))
  const own = [...new Set(r.cards.map((c) => c.topic))].sort((a, b) => getTopic(a)!.name.localeCompare(getTopic(b)!.name)), set = (k: string, x: string) => { const n = new URLSearchParams(params); if (x) n.set(k, x); else n.delete(k); setParams(n, { replace: true, preventScrollReset: true }); setMore(25) }
  const addLessons = async () => { setAdding(true); try { const all = await Promise.all(waiting.map(async (l) => { const x = await loadLesson(l.id); return x ? cardsOf(x, getLesson(l.id)!.topic) : [] })); const n = learn(all.flat()); toast(`${n} cards added`) } catch { toast('Some lessons could not be loaded. Try again with a connection.') } finally { setAdding(false) } }
  const plan = byDays(active, today), again = useMemo(() => { const st = lessonStates(r); return lessons.filter((l) => st.get(l.id) === 'revise') }, [r])
  if (sitting) return <><h1 className="sr-only">Revision</h1><Sitting first={sitting} onEnd={() => setSitting(undefined)} /></>
  return (
    <>
      <Head title="Revision" actions={r.cards.length > 0 && <><Button variant="primary" disabled={!now.length} onClick={() => setSitting(now.map((c) => c.id))}>{now.length ? `Revise ${now.length === 1 ? 'one card' : `${now.length} cards`}` : due.length ? 'Today’s limit is reached' : 'Nothing is due'}</Button>{!now.length && due.length > 0 && <Button onClick={() => setSitting(due.slice(0, most).map((c) => c.id))}>Go on anyway, {due.length === 1 ? 'one waits' : `${due.length} wait`}</Button>}{!now.length && lists.weak.length > 0 && <Button onClick={() => setSitting(lists.weak.slice(0, 20).map((c) => c.id))}>Practise the weak ones</Button>}<Button variant="quiet" onClick={() => setMaking(true)}>Write a card</Button></>}>Cards come back shortly before you are likely to forget them. The times follow your answers, by a rule in the manner of SM-2. It is a good habit, not a measurement of what you know.</Head>
      {!r.cards.length && again.length > 0 && <Lessons list={again} marked={r.revisit} />}
      {!r.cards.length ? <Empty title="No cards yet" action={<div className={s.actions}>{waiting.length > 0 ? <Button variant="primary" disabled={adding} onClick={() => void addLessons()}>{`Add the cards of ${waiting.length === 1 ? 'your finished lesson' : `your ${waiting.length} finished lessons`}`}</Button> : <ButtonLink variant="primary" to="/learning">Find a lesson</ButtonLink>}<Button onClick={() => setMaking(true)}>Write a card</Button></div>}>{r.preferences.revision.auto ? 'When you finish a lesson, its questions and new words become cards.' : 'You switched off automatic cards. You can still add them here, or write your own.'}</Empty> : (
        <>
          <Stats items={[{ name: 'Due today', value: due.length, note: due.length > now.length ? (now.length ? `${now.length} more today, the rest later` : 'Today’s limit is reached') : undefined }, { name: 'Overdue', value: late.length, note: late.length ? 'They wait, nothing is lost' : undefined }, { name: 'In the next 7 days', value: lists.upcoming.filter((c) => c.schedule.due <= addDays(today, 7)).length }, { name: 'Known for three weeks', value: recent.length }, { name: 'Weak', value: lists.weak.length }, { name: 'Days in a row', value: row, note: 'A day off changes nothing in your cards' }, { name: 'Recalled', value: known ? `${Math.round(known.share * 100)}%` : 'Too early', note: known ? `${known.known} of ${known.total} answers in 60 days` : 'From ten repeated cards on' }]} />
          <Section title="The next two weeks"><ol className={v.plan}>{plan.map((x) => <li key={x.day}><span>{nameOf(x.day, { weekday: 'short', day: 'numeric' })}</span><i aria-hidden style={{ inlineSize: `${(x.n / Math.max(1, ...plan.map((y) => y.n))) * 100}%` }} /><b>{x.n}</b></li>)}</ol></Section>
          {again.length > 0 && <Lessons list={again} marked={r.revisit} />}
          {weakOnes.length > 0 && <Section title="Weak concepts"><p className="muted small" style={{ marginBottom: 'var(--s3)' }}>From your cards and your assessments together.</p><ul className={s.rows}>{weakOnes.slice(0, 6).map((id) => { const t = getTopic(id)!, cs = r.cards.filter((c) => c.topic === id); return <li key={id} className={s.row}><span><strong>{t.name}</strong><span>{cs.length} {cs.length === 1 ? 'card' : 'cards'}, {cs.filter(weak).length} weak</span></span>{cs.length > 0 && <Button onClick={() => setSitting(cs.slice(0, 20).map((c) => c.id))}>Revise it</Button>}<ButtonLink variant="quiet" to={`/learning/assessments?kind=topic&ref=${id}`}>Questions</ButtonLink></li> })}</ul></Section>}
          {waiting.length > 0 && <p className={v.offer}><span>{waiting.length === 1 ? 'One finished lesson has' : `${waiting.length} finished lessons have`} no cards yet.</span><Button disabled={adding} onClick={() => void addLessons()}>{adding ? 'Adding' : 'Add them'}</Button></p>}
          <Section title="Your cards" actions={<Button variant="quiet" onClick={() => setAsk(true)}>Add all words of the glossary</Button>}>
            <div className={v.filters}><Segmented label="Which cards" value={view} onChange={(x) => set('view', x === 'due' ? '' : x)} options={(Object.keys(views) as View[]).map((k) => ({ value: k, label: `${views[k]} (${lists[k].length})` }))} /><Choice label="Topic" value={topic} onValue={(x) => set('topic', x)} options={[{ value: '', label: 'Every topic' }, ...own.map((id) => ({ value: id, label: getTopic(id)!.name }))]} /></div>
            {list.length ? <ul className={s.rows}>{list.slice(0, more).map((c) => <CardRow key={c.id} c={c} onEdit={() => setEditing(c)} />)}</ul> : <p className="muted">No cards here.</p>}
            {list.length > more && <Button variant="quiet" onClick={() => setMore(more + 50)}>Show more</Button>}
          </Section>
          <Section title="What you did"><History r={r} today={today} /></Section>
        </>
      )}
      {making && <OwnCard open onClose={() => setMaking(false)} />}
      {editing && <OwnCard key={editing.id} card={editing} open onClose={() => setEditing(undefined)} />}
      <Confirm title="Add every word of the glossary?" open={ask} action="Add them" onClose={() => setAsk(false)} onYes={() => toast(`${learn(glossary.flatMap((t) => termCard(t.id) ?? []))} cards added`)}><p>That is {glossary.filter((t) => !has.has(`term:${t.id}`)).length} new cards, from every domain. At {most} a day they need about {Math.ceil(glossary.filter((t) => !has.has(`term:${t.id}`)).length / most)} days to be seen once. Finishing lessons adds the words that you met, which is usually better.</p></Confirm>
    </>
  )
}
/** Lessons to read again: marked by hand, or because answers went wrong. */
function Lessons({ list, marked }: { list: { id: string; title: string; minutes: number }[]; marked: string[] }) {
  const mark = useLearning((x) => x.mark)
  return <Section title="Lessons for another look" id="lessons"><ul className={s.rows}>{list.slice(0, 12).map((l) => <li key={l.id} className={s.row}><span><Go to={`/learn/${l.id}`}><strong>{l.title}</strong></Go><span>{marked.includes(l.id) ? 'You marked it.' : 'Answers or cards about it went wrong lately.'} About {l.minutes} min.</span></span>{marked.includes(l.id) && <Button variant="quiet" onClick={() => { mark(l.id, false); toast('No longer marked', { label: 'Undo', run: () => mark(l.id, true) }) }}>I looked at it</Button>}</li>)}</ul></Section>
}
const byDays = (cards: RevisionCard[], today: string) => Array.from({ length: 14 }, (_, i) => { const day = addDays(today, i); return { day, n: cards.filter((c) => (i === 0 ? c.schedule.due <= day : c.schedule.due === day)).length } })
function History({ r, today }: { r: ReturnType<typeof useRecords>; today: string }) {
  const days = byDay(r, addDays(today, -27), 28).filter((d) => d.reviews).reverse()
  return days.length ? <ul className={s.rows}>{days.slice(0, 10).map((d) => { const all = r.cards.flatMap((c) => c.history.filter((h) => dayOf(h.at) === d.day)); return <li key={d.day} className={s.row}><span><strong>{nameOf(d.day, { weekday: 'long', day: 'numeric', month: 'long' })}</strong><span>{grades.map((g) => ({ g, n: all.filter((h) => h.grade === g.id).length })).filter((x) => x.n).map((x) => `${x.n} ${x.g.name.toLowerCase()}`).join(', ')}</span></span><span>{d.reviews === 1 ? 'One card' : `${d.reviews} answers`}</span></li> })}</ul> : <p className="muted">Your sittings of the last four weeks will be listed here.</p>
}
