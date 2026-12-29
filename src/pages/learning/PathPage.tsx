import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Flag, Trash2 } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { getTopic, topicHref } from '@/content'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { dayOf, hours, inDays, nameOf } from '@/learning/days'
import { adapt, add, endAt, gaps, has, misplaced, move, paceFor, paceNames, parts, progress, read, remove, sorted, type PathItem } from '@/learning/paths'
import { blocking, lessonStates } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { newId, useLearning } from '@/learning/store'
import type { Milestone, Pace, PersonalPath } from '@/learning/types'
import { Area, Choice, Confirm, DateField, Field, Head, Section, State } from '@/components/learning/parts'
import { Stations } from '@/components/learning/Stations'
import { kindNames, Picker } from '@/components/learning/Picker'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, ButtonLink, IconButton, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import s from './learning.module.css'
import p from './paths.module.css'

function Row({ x, path, at, edit, late, state, now, onChange }: { x: PathItem; path: PersonalPath; at: number; edit: boolean; late?: string; state: React.ReactNode; now: boolean; onChange: (next: PersonalPath) => void }) {
  const t = x.item && getTopic(x.item.topics[0]), mark = path.milestones.some((m) => m.after === x.id)
  if (!x.item) return <li className={s.row}><span className="muted">This step points at something that no longer exists.</span><Button onClick={() => onChange(remove(path, x.id))}>Remove</Button></li>
  return (
    <li className={p.item} data-done={x.done} data-now={now}>
      <div>
        <Go to={x.item.href}><strong>{x.item.title}</strong></Go>
        <span>{kindNames[x.kind]}{x.kind === 'topic' ? ', outline only so far' : `, about ${hours(x.item.minutes)}`}{x.optional ? ', optional' : ''}</span>
        {late && <span className={p.late}>{late}</span>}
      </div>
      {edit ? (
        <div className={p.tools}>
          <IconButton label={`Move ${x.item.title} up`} disabled={at === 0} onClick={() => onChange(move(path, x.id, at - 1))}><ArrowUp size={16} /></IconButton>
          <IconButton label={`Move ${x.item.title} down`} disabled={at === path.items.length - 1} onClick={() => onChange(move(path, x.id, at + 1))}><ArrowDown size={16} /></IconButton>
          <button type="button" className={s.chip} aria-pressed={!!x.optional} onClick={() => onChange({ ...path, items: path.items.map((i) => { if (i.id !== x.id) return i; const { optional, ...rest } = i; return optional ? rest : { ...rest, optional: true } }) })}>Optional</button>
          <IconButton label={mark ? `A milestone stands after ${x.item.title}` : `Set a milestone after ${x.item.title}`} disabled={mark} onClick={() => onChange({ ...path, milestones: [...path.milestones, { id: newId(), title: `After ${x.item!.title}`.slice(0, 120), after: x.id }] })}><Flag size={16} /></IconButton>
          <IconButton label={`Remove ${x.item.title}`} onClick={() => { onChange(remove(path, x.id)); toast('Step removed', { label: 'Undo', run: () => onChange(path) }) }}><Trash2 size={16} /></IconButton>
        </div>
      ) : <div className={p.right}>{state}{t && t.prerequisites.length > 0 && <Go className="link small" to={`/learning/map?topic=${t.id}`}>Dependencies<span className="sr-only"> of {t.name}</span></Go>}</div>}
    </li>
  )
}
/** A name cannot be empty: an empty box keeps the last one. */
function Named({ label, value, onValue }: { label: string; value: string; onValue: (v: string) => void }) {
  const [text, setText] = useState(value)
  return <Field label={label} value={text} maxLength={120} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) onValue(e.target.value) }} onBlur={() => setText(value)} />
}
function MilestoneRow({ m, path, onChange }: { m: Milestone; path: PersonalPath; onChange: (next: PersonalPath) => void }) {
  const set = (c: Partial<Milestone>) => onChange({ ...path, milestones: path.milestones.map((x) => (x.id === m.id ? { ...x, ...c } : x)) })
  return <div className={p.milestone}><Named label="Milestone" value={m.title} onValue={(title) => set({ title })} /><DateField label="Date (optional)" value={m.due} onDay={(due) => set({ due })} /><IconButton label={`Remove the milestone ${m.title}`} onClick={() => onChange({ ...path, milestones: path.milestones.filter((x) => x.id !== m.id) })}><Trash2 size={16} /></IconButton></div>
}

function Page({ path }: { path: PersonalPath }) {
  usePage(path.name, [{ label: 'My learning', to: '/learning' }, { label: 'Paths', to: '/learning/paths' }, { label: path.name }], { href: `/learning/paths/${path.id}`, title: path.name, type: 'path' })
  const r = useRecords(), { put, drop, follow, skip } = useLearning(), setTopic = useStore((x) => x.setTopic), navigate = useNavigate(), [params, setParams] = useSearchParams(), edit = params.get('edit') === '1', [gone, setGone] = useState(false), [every, setEvery] = useState(false)
  const items = useMemo(() => new Map(read(path, r).map((x) => [x.id, x])), [path, r]), g = useMemo(() => progress(path, r), [path, r]), wrong = useMemo(() => misplaced(path), [path]), open = useMemo(() => gaps(path, r), [path, r]), states = useMemo(() => lessonStates(r), [r])
  const save = (next: PersonalPath) => put('paths', next), leads = r.current === path.id, next = [...items.values()].find((x) => x.item && !x.done && !x.optional) ?? [...items.values()].find((x) => x.item && !x.done), pace = path.target && paceFor(g.left, path.target), usual = g.left > 0 ? endAt(g.left, r.preferences.days.length * r.preferences.minutes) : undefined
  const status = (x: PathItem) => (x.kind === 'lesson' && x.done && !r.lessons[x.ref]?.done ? <span className="small muted">You know it</span> : x.kind === 'lesson' ? <State state={states.get(x.ref) ?? 'none'} /> : <State state={x.done ? 'done' : (x.kind === 'topic' ? r.topics[x.ref] === 'started' : x.kind === 'experiment' ? !!r.runs[x.ref]?.steps.length : !!r.ticks[x.ref]?.length) ? 'started' : 'none'} />)
  const share = g.must.total ? g.must : g.all, groups = parts(path), nextId = next?.id, blocked = next?.item ? [...new Map(next.item.topics.slice(0, 1).flatMap((t) => blocking(getTopic(t)!, r)).map((x) => [x.topic, x])).values()] : []
  const known = (id: string) => { setTopic(id, 'done'); toast(`Marked “${getTopic(id)!.name}” as understood`, { label: 'Undo', run: () => setTopic(id) }) }
  return (
    <>
      <Head title={path.name} actions={<>
        {!edit && next?.item && path.status !== 'archived' && <ButtonLink variant="primary" to={next.item.href}>Go on: {next.item.title}</ButtonLink>}
        {path.status === 'active' && !leads && <Button onClick={() => follow(path.id)}>Let it lead the suggestions</Button>}
        {path.status === 'active' ? <Button variant="quiet" onClick={() => save({ ...path, status: 'paused' })}>Pause</Button> : <Button onClick={() => { save({ ...path, status: 'active' }); if (!r.current) follow(path.id) }}>{path.status === 'paused' ? 'Go on with it' : 'Bring it back'}</Button>}
        {g.finished && path.status === 'active' && <Button onClick={() => save({ ...path, status: 'finished' })}>Close it as finished</Button>}
      </>}>{path.about}</Head>
      {path.items.length > 0 && <div className={p.lead} data-quiet><Stations path={path} r={r} /></div>}
      <div className={p.outline} data-edit={edit}>
        <div>
      <div className={s.bar}>
        <Segmented label="What you want to do" value={edit ? 'edit' : 'follow'} onChange={(v) => setParams(v === 'edit' ? { edit: '1' } : {}, { replace: true, preventScrollReset: true })} options={[{ value: 'follow', label: 'Follow' }, { value: 'edit', label: 'Change' }]} />
        <Go className="link small" to={`/learning/map?path=${path.id}`}>See it as a graph</Go>
      </div>
      {!edit && blocked.length > 0 && next?.item && <aside className={p.gap}><h2>Before “{next.item.title}”</h2><p>It builds on {blocked.length === 1 ? 'something' : 'some things'} you have not covered yet.</p><ul className={s.rows}>{blocked.map((b) => { const t = getTopic(b.topic)!; return <li key={t.id} className={s.row}><span><Go to={topicHref(t)}><strong>{t.name}</strong></Go><span>Needed because {b.why}.</span></span><Button onClick={() => known(t.id)}>I know this</Button><Button variant="quiet" onClick={() => { skip(t.id, true); toast('Skipped', { label: 'Undo', run: () => skip(t.id, false) }) }}>Skip</Button></li> })}</ul></aside>}
      {wrong.size > 0 && <aside className={p.gap}><h2>{wrong.size === 1 ? 'One step comes' : `${wrong.size} steps come`} before something {wrong.size === 1 ? 'it needs' : 'they need'}</h2><p>You may leave it like this. Sorting moves only what has to move.</p><div className={s.actions}><Button onClick={() => { save(sorted(path)); toast('Sorted by what builds on what', { label: 'Undo', run: () => save(path) }) }}>Sort the path</Button></div></aside>}
      <Section title={path.items.length ? `${path.items.length} steps` : 'Steps'}>
        {!path.items.length && <p className="muted">This path is empty. {edit ? 'Search above for the first lesson.' : <Button onClick={() => setParams({ edit: '1' }, { replace: true })}>Add the first step</Button>}</p>}
        {groups.map((part, i) => {
          const done = part.items.filter((x) => items.get(x.id)?.done).length, now = part.items.some((x) => x.id === nextId), body = (
            <>
              <ol>{part.items.map((x) => <Row key={x.id} x={items.get(x.id)!} path={path} at={path.items.indexOf(x)} edit={edit} state={status(items.get(x.id)!)} now={!edit && x.id === nextId} late={wrong.has(x.id) ? `Needs ${wrong.get(x.id)!.map((t) => t.name).join(', ')}, which comes later.` : undefined} onChange={save} />)}</ol>
              {edit && part.milestone && <MilestoneRow m={part.milestone} path={path} onChange={save} />}
            </>)
          return <Expand key={part.milestone?.id ?? 'rest'} open={now || (edit && groups.length < 3) || groups.length === 1} title={<span className={p.module}><strong>{part.milestone?.title ?? (i ? 'After the last milestone' : 'All steps')}</strong><span>{done} of {part.items.length}{part.milestone?.due ? `, ${inDays(part.milestone.due)}` : ''}</span></span>}>{body}</Expand>
        })}
      </Section>
        </div>
        <aside>
      <div className={p.overview}>
        <p className={p.count}><b>{share.done}</b> of {share.total} steps{leads && path.status === 'active' ? '. It leads your suggestions' : ''}</p>
        <p>{g.left > 0 ? `About ${hours(g.left)} left, an estimate.` : path.items.length ? 'Everything that is not optional is done.' : 'No steps yet.'}{path.target ? ` Target: ${nameOf(path.target, { day: 'numeric', month: 'long', year: 'numeric' })}.${pace ? ` That is about ${hours(pace)} a week.` : g.left > 0 && path.target < dayOf() ? ' The date has passed. You can move it, or take it away.' : ''}` : ''}{usual && !path.target ? ` At your usual ${hours(r.preferences.minutes)} on ${r.preferences.days.length} ${r.preferences.days.length === 1 ? 'day' : 'days'} a week it would end around ${nameOf(usual, { month: 'long', year: 'numeric' })}.` : ''}</p>
      </div>
      {edit && <Section title="About this path">
        <div className={s.form}>
          <Named label="Name" value={path.name} onValue={(name) => save({ ...path, name })} />
          <Area label="What it is for" value={path.about} maxLength={1000} onChange={(e) => save({ ...path, about: e.target.value })} />
          <div className={s.fields}>
            <Choice label="How much practice" value={path.difficulty} onValue={(v: Pace) => { save(adapt(path, v, r)); toast(`Changed to ${paceNames[v].name.toLowerCase()}`, { label: 'Undo', run: () => save(path) }) }} options={(Object.keys(paceNames) as Pace[]).map((k) => ({ value: k, label: paceNames[k].name }))} hint={`${paceNames[path.difficulty].about} Changing it adds or takes away experiments and projects.`} />
            <DateField label="Target date" value={path.target} onDay={(target) => save({ ...path, target })} />
          </div>
        </div>
      </Section>}
      {edit && <Section title="Add a step"><Picker label="Lesson, experiment, project or topic" taken={(k, ref) => has(path, k, ref)} onPick={(k, ref) => { save(add(path, k, ref)); toast('Added after what it needs') }} /></Section>}
      {!edit && open.length > 0 && <Section title="What this path takes for granted"><p className="muted small" style={{ marginBottom: 'var(--s3)', maxWidth: '62ch' }}>Topics that it uses and does not contain. Mark what you know, or add the rest to the path.</p><ul className={p.granted}>{open.slice(0, every ? 40 : 5).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>{t.summary}</span></Go><div><button type="button" className="link small" onClick={() => known(t.id)}>I know this</button><button type="button" className="link small" onClick={() => { save(add(path, 'topic', t.id)); toast('Added to the path') }} disabled={has(path, 'topic', t.id)}>Add</button></div></li>)}</ul>{open.length > 5 && !every && <Button variant="quiet" onClick={() => setEvery(true)}>Show all {open.length}</Button>}</Section>}
      <div className={s.actions} style={{ marginTop: 'var(--s4)', marginLeft: 'calc(-1 * var(--s3))' }}>
        {path.status !== 'archived' && <Button variant="quiet" onClick={() => { save({ ...path, status: 'archived' }); if (leads) follow(); toast('Put away', { label: 'Undo', run: () => { save(path); if (leads) follow(path.id) } }) }}>Put it away</Button>}
        <Button variant="quiet" onClick={() => setGone(true)}>Delete the path</Button>
      </div>
        </aside>
      </div>
      <Confirm title={`Delete “${path.name}”?`} open={gone} action="Delete it" onClose={() => setGone(false)} onYes={() => { const old = drop('paths', path.id); navigate('/learning/paths'); if (old) toast('Path deleted', { label: 'Undo', run: () => { put('paths', old); if (leads) follow(old.id) } }) }}><p>Its order, milestones and dates go. The lessons, experiments and projects that you finished stay finished.</p></Confirm>
    </>
  )
}
export function Component() { const { id } = useParams(), path = useLearning((x) => x.paths.find((y) => y.id === id)); return path ? <Page key={path.id} path={path} /> : <NotFound /> }
