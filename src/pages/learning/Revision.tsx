import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { getLesson, getTopic, glossary, lessons, loadLesson } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { cardsOf, termCard } from '@/learning/cards'
import { addDays, dayOf, nameOf } from '@/learning/days'
import { byDay, retention } from '@/learning/history'
import { finished, lessonStates, weakTopics } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { fresh, isDue, next, queue, settled, streak, weak } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import type { RevisionCard } from '@/learning/types'
import { Choice, Confirm, Head, Nothing, Section, Stats } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { CardRow, OwnCard, useFace } from './RevisionCards'
import { grades, Sitting } from './Sitting'
import s from './learning.module.css'
import v from './revision.module.css'

const views = { due: 'Due', upcoming: 'Upcoming', weak: 'Weak', settled: 'Recently mastered', hard: 'Saved as difficult', all: 'All cards' } as const
type View = keyof typeof views

/** The pile on the desk: how many wait, and the question that lies on top. */
function Pile({ now, due, most, weakCards, onStart }: { now: RevisionCard[]; due: RevisionCard[]; most: number; weakCards: RevisionCard[]; onStart: (ids: string[]) => void }) {
  const face = useFace(now[0]), ids = (l: RevisionCard[]) => l.map((c) => c.id)
  return (
    <section className={v.pile} data-some={now.length > 0} aria-label="Due today">
      <div>
        <p className={v.big}><b>{now.length}</b>{now.length ? (now.length === 1 ? 'card for today' : 'cards for today') : due.length ? 'Today’s limit is reached' : 'Nothing is due'}</p>
        {now.length > 0 && <blockquote className="voice">{face ? <Rich text={face.front.split('\n')[0]} /> : ' '}</blockquote>}
        <div className={s.actions}>
          {now.length > 0 && <Button variant="primary" onClick={() => onStart(ids(now))}>{`Revise ${now.length === 1 ? 'one card' : `${now.length} cards`}`}<ArrowRight size={17} strokeWidth={2} aria-hidden /></Button>}
          {!now.length && due.length > 0 && <Button onClick={() => onStart(ids(due.slice(0, most)))}>Go on anyway, {due.length === 1 ? 'one waits' : `${due.length} wait`}</Button>}
          {!now.length && weakCards.length > 0 && <Button onClick={() => onStart(ids(weakCards.slice(0, 20)))}>Practise the weak ones</Button>}
        </div>
      </div>
    </section>
  )
}

export function Component() {
  usePage('Revision', [{ label: 'My learning', to: '/learning' }, { label: 'Revision' }], { href: '/learning/revision', title: 'Revision', type: 'learning' })
  const all = useRecords(), r = useMemo(() => ({ ...all, cards: all.cards.filter((c) => getTopic(c.topic)) }), [all]), learn = useLearning((x) => x.learn), seen = useStore((x) => x.lessons), [params, setParams] = useSearchParams(), today = dayOf(), most = r.preferences.revision.most
  const [sitting, setSitting] = useState<string[]>(), [making, setMaking] = useState(false), [editing, setEditing] = useState<RevisionCard>(), [more, setMore] = useState(14), [adding, setAdding] = useState(false), [ask, setAsk] = useState(false)
  const view = (params.get('view') ?? 'due') as View, topic = params.get('topic') ?? '', active = r.cards.filter((c) => !c.paused), due = active.filter((c) => isDue(c, today)), now = queue(r.cards, most, today), late = due.filter((c) => c.history.length && c.schedule.due < today)
  const recent = active.filter((c) => settled(c)).sort((a, b) => (b.history.at(-1)?.at ?? 0) - (a.history.at(-1)?.at ?? 0))
  const lists: Record<View, RevisionCard[]> = useMemo(() => ({ due, upcoming: active.filter((c) => c.schedule.due > today).sort((a, b) => a.schedule.due.localeCompare(b.schedule.due)), weak: r.cards.filter(weak), settled: recent, hard: r.cards.filter((c) => c.hard), all: [...r.cards].sort((a, b) => b.created - a.created) }), [r.cards, today])
  const list = (lists[view] ?? lists.due).filter((c) => !topic || c.topic === topic), known = retention(r), row = streak(r.cards, today), weakOnes = weakTopics(r), done = useMemo(() => { const st = lessonStates(r); return lessons.filter((l) => finished(st.get(l.id))) }, [seen])
  const has = new Set(r.cards.map((c) => c.id)), waiting = done.filter((l) => !r.cards.some((c) => c.id.startsWith(`question:${l.id}.`)))
  const own = [...new Set(r.cards.map((c) => c.topic))].sort((a, b) => getTopic(a)!.name.localeCompare(getTopic(b)!.name)), set = (k: string, x: string) => { const n = new URLSearchParams(params); if (x) n.set(k, x); else n.delete(k); setParams(n, { replace: true, preventScrollReset: true }); setMore(14) }
  const addLessons = async () => { setAdding(true); try { const all = await Promise.all(waiting.map(async (l) => { const x = await loadLesson(l.id); return x ? cardsOf(x, getLesson(l.id)!.topic) : [] })); const n = learn(all.flat()); toast(`${n} cards added`) } catch { toast('Some lessons could not be loaded. Try again with a connection.') } finally { setAdding(false) } }
  const plan = byDays(active, today), top = Math.max(1, ...plan.map((y) => y.n)), again = useMemo(() => { const st = lessonStates(r); return lessons.filter((l) => st.get(l.id) === 'revise') }, [r])
  const start = (ids: string[]) => { setSitting(ids); scrollTo({ top: 0 }) }
  if (sitting) return <><h1 className="sr-only">Revision</h1><Sitting first={sitting} onEnd={() => setSitting(undefined)} /></>
  return (
    <>
      <Head title="Revision" actions={r.cards.length > 0 && <Button variant="quiet" onClick={() => setMaking(true)}>Write a card</Button>}>Cards come back shortly before you are likely to forget them.</Head>
      {!r.cards.length && again.length > 0 && <Lessons list={again} marked={r.revisit} />}
      {!r.cards.length ? <div className={v.none}><Nothing title="No cards yet" action={<div className={s.actions}>{waiting.length > 0 ? <Button variant="primary" disabled={adding} onClick={() => void addLessons()}>{`Add the cards of ${waiting.length === 1 ? 'your finished lesson' : `your ${waiting.length} finished lessons`}`}</Button> : <ButtonLink variant="primary" to="/learning">Find a lesson</ButtonLink>}<Button onClick={() => setMaking(true)}>Write a card</Button></div>}>{r.preferences.revision.auto ? 'When you finish a lesson, its questions and new words become cards.' : 'You switched off automatic cards. You can still add them here, or write your own.'}</Nothing><Distances pace={r.preferences.revision.pace} /></div> : (
        <>
          <div className={v.desk}>
            <Pile now={now} due={due} most={most} weakCards={lists.weak} onStart={start} />
            <section className={v.ahead}>
              <h2>The next two weeks</h2>
              <ol>{plan.map((x, i) => <li key={x.day} data-today={i === 0}><b>{x.n || ''}</b><i aria-hidden style={{ blockSize: `calc((100% - 14px) * ${x.n / top})` }} /><span aria-hidden>{nameOf(x.day, { weekday: 'narrow' })}<br />{Number(x.day.slice(8))}</span><span className="sr-only">{nameOf(x.day, { weekday: 'long', day: 'numeric', month: 'long' })}: {x.n} cards</span></li>)}</ol>
            </section>
          </div>
          <Stats items={[{ name: 'Due today', value: due.length, note: due.length > now.length ? (now.length ? `${now.length} more today, the rest later` : 'Today’s limit is reached') : undefined }, { name: 'Overdue', value: late.length, note: late.length ? 'They wait, nothing is lost' : undefined }, { name: 'In the next 7 days', value: lists.upcoming.filter((c) => c.schedule.due <= addDays(today, 7)).length }, { name: 'Known for three weeks', value: recent.length }, { name: 'Weak', value: lists.weak.length }, { name: 'Days in a row', value: row, note: 'A day off changes nothing in your cards' }, { name: 'Recalled', value: known ? `${Math.round(known.share * 100)}%` : 'Too early', note: known ? `${known.known} of ${known.total} answers in 60 days` : 'From ten repeated cards on' }]} />
          <div className={v.columns}>
            <Section title="Your cards" actions={<Button variant="quiet" onClick={() => setAsk(true)}>Add all words of the glossary</Button>}>
              <div className={v.filters}><div className={v.views}><Segmented label="Which cards" value={view} onChange={(x) => set('view', x === 'due' ? '' : x)} options={(Object.keys(views) as View[]).map((k) => ({ value: k, label: `${views[k]} (${lists[k].length})` }))} /></div><Choice label="Topic" value={topic} onValue={(x) => set('topic', x)} options={[{ value: '', label: 'Every topic' }, ...own.map((id) => ({ value: id, label: getTopic(id)!.name }))]} /></div>
              {list.length ? <ul className={s.rows}>{list.slice(0, more).map((c) => <CardRow key={c.id} c={c} onEdit={() => setEditing(c)} />)}</ul> : <p className="muted">No cards here.</p>}
              {list.length > more && <Button variant="quiet" onClick={() => setMore(more + 50)}>Show more</Button>}
            </Section>
            <div>
              {waiting.length > 0 && <div className={v.offer}><p>{waiting.length === 1 ? 'One finished lesson has' : `${waiting.length} finished lessons have`} no cards yet.</p><Button disabled={adding} onClick={() => void addLessons()}>{adding ? 'Adding' : 'Add them'}</Button></div>}
              {weakOnes.length > 0 && <Section title="Weak concepts"><p className="muted small">From your cards and your assessments together.</p><ul className={s.rows}>{weakOnes.slice(0, 6).map((id) => { const t = getTopic(id)!, cs = r.cards.filter((c) => c.topic === id); return <li key={id} className={v.weak}><strong>{t.name}</strong><span>{cs.length} {cs.length === 1 ? 'card' : 'cards'}, {cs.filter(weak).length} weak</span><div>{cs.length > 0 && <button type="button" className="link small" onClick={() => start(cs.slice(0, 20).map((c) => c.id))}>Revise it</button>}<Go className="link small" to={`/learning/assessments?kind=topic&ref=${id}`}>Questions</Go></div></li> })}</ul></Section>}
              {again.length > 0 && <Lessons list={again} marked={r.revisit} />}
              <Section title="What you did"><History r={r} today={today} /></Section>
            </div>
          </div>
          <p className={v.how}>The times follow your answers, by a rule in the manner of SM-2. It is a good habit, not a measurement of what you know.</p>
        </>
      )}
      {making && <OwnCard open onClose={() => setMaking(false)} />}
      {editing && <OwnCard key={editing.id} card={editing} open onClose={() => setEditing(undefined)} />}
      <Confirm title="Add every word of the glossary?" open={ask} action="Add them" onClose={() => setAsk(false)} onYes={() => toast(`${learn(glossary.flatMap((t) => termCard(t.id) ?? []))} cards added`)}><p>That is {glossary.filter((t) => !has.has(`term:${t.id}`)).length} new cards, from every domain. At {most} a day they need about {Math.ceil(glossary.filter((t) => !has.has(`term:${t.id}`)).length / most)} days to be seen once. Finishing lessons adds the words that you met, which is usually better.</p></Confirm>
    </>
  )
}
/** How the days between two looks grow, worked out by the same rule that plans the cards. */
function Distances({ pace }: { pace: number }) {
  const today = dayOf(), stops = useMemo(() => { const out: number[] = []; let c = fresh(today), at = 0; for (let i = 0; i < 5; i++) { c = next(c, 'good', addDays(today, at), pace); at += c.interval; out.push(at) } return out }, [today, pace]), last = stops.at(-1)!
  return (
    <figure className={v.distances}>
      <figcaption>One card, if you know it each time</figcaption>
      <ol>{[0, ...stops].map((d, i) => <li key={d} style={{ left: `${(d / last) ** 0.38 * 100}%` }}><i aria-hidden /><b>{d ? `day ${d}` : 'today'}</b>{i > 0 && <span className="sr-only">look number {i + 1}</span>}</li>)}</ol>
    </figure>
  )
}
/** Lessons to read again: marked by hand, or because answers went wrong. */
function Lessons({ list, marked }: { list: { id: string; title: string; minutes: number }[]; marked: string[] }) {
  const mark = useLearning((x) => x.mark)
  return <Section title="Lessons for another look" id="lessons"><ul className={s.rows}>{list.slice(0, 12).map((l) => <li key={l.id} className={s.row}><span><Go to={`/learn/${l.id}`}><strong>{l.title}</strong></Go><span>{marked.includes(l.id) ? 'You marked it.' : 'Answers or cards about it went wrong lately.'} About {l.minutes} min.</span></span>{marked.includes(l.id) && <Button variant="quiet" onClick={() => { mark(l.id, false); toast('No longer marked', { label: 'Undo', run: () => mark(l.id, true) }) }}>I looked at it</Button>}</li>)}</ul></Section>
}
const byDays = (cards: RevisionCard[], today: string) => Array.from({ length: 14 }, (_, i) => { const day = addDays(today, i); return { day, n: cards.filter((c) => (i === 0 ? c.schedule.due <= day : c.schedule.due === day)).length } })
/** The last sittings, each as a line in the proportions of its answers. */
function History({ r, today }: { r: ReturnType<typeof useRecords>; today: string }) {
  const days = byDay(r, addDays(today, -27), 28).filter((d) => d.reviews).reverse().slice(0, 8), most = Math.max(1, ...days.map((d) => d.reviews))
  return days.length ? <ul className={v.did}>{days.map((d) => { const all = r.cards.flatMap((c) => c.history.filter((h) => dayOf(h.at) === d.day)), by = grades.map((g) => ({ g, n: all.filter((h) => h.grade === g.id).length })).filter((x) => x.n); return <li key={d.day}><strong>{nameOf(d.day, { weekday: 'short', day: 'numeric', month: 'short' })}</strong><span className={v.mix} style={{ inlineSize: `${(d.reviews / most) * 100}%` }} aria-hidden>{by.map((x) => <i key={x.g.id} data-grade={x.g.id} style={{ flexGrow: x.n }} />)}</span><span>{by.map((x) => `${x.n} ${x.g.name.toLowerCase()}`).join(', ')}</span></li> })}</ul> : <p className="muted">Your sittings of the last four weeks will be listed here.</p>
}
