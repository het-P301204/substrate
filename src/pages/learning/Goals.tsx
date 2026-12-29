import { useState } from 'react'
import { Archive, Pause, Pencil, Plus } from 'lucide-react'
import { domains } from '@/content'
import { between, dayOf, nameOf } from '@/learning/days'
import { amount, blankGoal, goalNow, kindWords, periodWords, single, spanWords, stand, suggestions, type Goal } from '@/learning/goals'
import type { Records } from '@/learning/progress'
import { progress } from '@/learning/paths'
import { useRecords } from '@/learning/records'
import { getSkill } from '@/learning/skills'
import { newId, useLearning } from '@/learning/store'
import { usePage } from '@/lib/hooks'
import { Head, Section } from '@/components/learning/parts'
import { Ring } from '@/components/learning/Ring'
import { Dialog, Expand, toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { GoalForm } from './GoalForm'
import s from './learning.module.css'
import own from './goals.module.css'

const statusOfProject = { idea: 'an idea', building: 'being built', paused: 'paused', done: 'finished' } as const
const order = { day: 0, week: 1, month: 2, long: 3 }

function Tools({ g, onEdit }: { g: Goal; onEdit: () => void }) {
  const put = useLearning((x) => x.put), status = (to: Goal['status'], said: string) => { put('goals', { ...g, status: to }); toast(said, { label: 'Undo', run: () => put('goals', g) }) }
  return <div className={own.tools}><IconButton label={`Edit ${g.title}`} onClick={onEdit}><Pencil size={16} strokeWidth={1.75} /></IconButton><IconButton label={`Pause ${g.title}`} onClick={() => status('paused', 'Goal paused')}><Pause size={16} strokeWidth={1.75} /></IconButton><IconButton label={`Archive ${g.title}`} onClick={() => status('archived', 'Goal put away')}><Archive size={16} strokeWidth={1.75} /></IconButton></div>
}

/** What a goal hangs on: a path, a project, a skill. */
function Ties({ g, r }: { g: Goal; r: Records }) {
  const path = g.path && r.paths.find((p) => p.id === g.path), project = g.project && r.portfolio.find((p) => p.id === g.project)
  if (!path && !project && !g.skill && g.kind !== 'path') return null
  return (
    <p className="small muted">
      {path && <>{g.kind === 'path' ? 'Follows' : 'Belongs to'} <Go to={`/learning/paths/${path.id}`} className="link">{path.name}</Go>{(() => { const m = progress(path, r).milestones; return m.length ? `, ${m.filter((x) => x.done).length} of ${m.length} milestones reached` : '' })()}</>}
      {g.kind === 'path' && !path && 'The path of this goal was removed. Edit the goal to choose another.'}
      {project && <>Belongs to <Go to={`/learning/portfolio/${project.id}`} className="link">{project.name}</Go>, which is {statusOfProject[project.status]}</>}
      {g.skill && <>See the proof for <Go to={`/learning/skills#${g.skill}`} className="link">{getSkill(g.skill)?.name ?? 'this skill'}</Go></>}
    </p>
  )
}

/** A goal that begins again with every period: an instrument that is read at a glance. */
function Again({ g, r, onEdit }: { g: Goal; r: Records; onEdit: () => void }) {
  const n = goalNow(g, r), text = stand(g, n), domain = g.domain && domains.find((d) => d.id === g.domain)
  return (
    <li className={own.dial}>
      <Ring size={176} share={n.now / n.target} reached={n.reached}><b>{n.now}</b><small>of {n.target}</small></Ring>
      <div>
        <p className="data">{spanWords[g.span]}</p>
        <h3>{g.title}</h3>
        <p>{kindWords[g.kind][n.target === 1 ? 0 : 1]}{domain ? `, in ${domain.name}` : ''}, {periodWords(g, n)}. {text}</p>
        {g.why && <p className={`voice ${own.why}`}>{g.why}</p>}
        <Ties g={g} r={r} />
        <Tools g={g} onEdit={onEdit} />
      </div>
    </li>
  )
}

/** A goal with an end: how far one has come, above the time that has passed. */
function Far({ g, r, onEdit }: { g: Goal; r: Records; onEdit: () => void }) {
  const put = useLearning((x) => x.put), n = goalNow(g, r), text = stand(g, n), today = dayOf(), domain = g.domain && domains.find((d) => d.id === g.domain), whole = g.until ? Math.max(1, between(g.from, g.until)) : 0, gone = whole ? Math.min(1, Math.max(0, between(g.from, today) / whole)) : 0
  return (
    <li className={own.far} data-reached={n.reached}>
      <div className={own.top}><h3>{g.title}</h3><Tools g={g} onEdit={onEdit} /></div>
      {g.why && <p className={`voice ${own.why}`}>{g.why}</p>}
      <div className={own.line}>
        <p><b>{amount(g, n)}{domain ? `, in ${domain.name}` : ''}</b><span>{text}</span></p>
        <div className={own.way}><i style={{ scale: `${Math.min(1, n.now / n.target)} 1` }} />{whole > 0 && gone < 1 && <em style={{ left: `${gone * 100}%` }} title="Today" />}</div>
        <p className={own.dates}><span>{nameOf(g.from, { day: 'numeric', month: 'short' })}</span>{whole > 0 && gone > 0.12 && gone < 0.86 && <span style={{ left: `${gone * 100}%` }}>today</span>}<span>{g.until ? nameOf(g.until, { day: 'numeric', month: 'short', year: 'numeric' }) : 'no date'}</span></p>
      </div>
      {g.kind === 'steps' && <ul className={own.steps}>{g.steps.map((x) => <li key={x.id}><label data-done={!!x.done}><input type="checkbox" checked={!!x.done} onChange={(e) => put('goals', { ...g, steps: g.steps.map((y) => (y.id === x.id ? { ...y, done: e.target.checked ? Date.now() : undefined } : y)) })} /><span>{x.text}</span>{x.done && <small>{nameOf(dayOf(x.done), { day: 'numeric', month: 'short' })}</small>}</label></li>)}</ul>}
      <Ties g={g} r={r} />
    </li>
  )
}

/** Paused and archived goals keep everything, and count nothing. */
function Away({ g, note, onEdit }: { g: Goal; note: string; onEdit: () => void }) {
  const { put, drop } = useLearning()
  return (
    <li className={own.away}>
      <div>{g.title}<span>{note}</span></div>
      <div className={s.actions}>
        <Button variant="quiet" onClick={() => { put('goals', { ...g, status: 'active' }); toast(g.status === 'paused' ? 'Goal resumed' : 'Goal brought back', { label: 'Undo', run: () => put('goals', g) }) }} aria-label={`${g.status === 'paused' ? 'Resume' : 'Bring back'} ${g.title}`}>{g.status === 'paused' ? 'Resume' : 'Bring back'}</Button>
        <Button variant="quiet" onClick={onEdit} aria-label={`Edit ${g.title}`}>Edit</Button>
        <Button variant="quiet" onClick={() => { const gone = drop('goals', g.id); if (gone) toast('Goal deleted', { label: 'Undo', run: () => put('goals', gone) }) }} aria-label={`Delete ${g.title}`}>Delete</Button>
      </div>
    </li>
  )
}

export function Component() {
  usePage('Goals', [{ label: 'My learning', to: '/learning' }, { label: 'Goals' }])
  const r = useRecords(), put = useLearning((x) => x.put), [form, setForm] = useState<{ goal: Goal; isNew: boolean }>()
  const all = r.goals as Goal[], active = all.filter((g) => g.status === 'active'), paused = all.filter((g) => g.status === 'paused'), archived = all.filter((g) => g.status === 'archived')
  const again = active.filter((g) => g.span !== 'long').sort((a, b) => order[a.span] - order[b.span] || a.created - b.created), far = active.filter((g) => g.span === 'long').sort((a, b) => (a.until ?? '9999').localeCompare(b.until ?? '9999') || a.created - b.created)
  const save = (goal: Goal) => { put('goals', goal); toast(form?.isNew ? 'Goal added' : 'Goal saved'); setForm(undefined) }
  const edit = (goal: Goal) => () => setForm({ goal, isNew: false }), create = () => setForm({ goal: blankGoal(), isNew: true })
  const words = (g: Goal) => (single(g.kind) ? amount(g, goalNow(g, r)) : `${g.target} ${kindWords[g.kind][g.target === 1 ? 0 : 1]}, ${spanWords[g.span].toLowerCase()}`)
  return (
    <>
      <Head title="Goals" actions={<Button variant="primary" onClick={create}><Plus size={17} />New goal</Button>}>What you want to reach, at a pace you choose. Daily, weekly and monthly goals begin again with every period, and nothing carries over.</Head>
      {again.length > 0 && <section aria-labelledby="again"><h2 id="again" className="sr-only">Every day, week and month</h2><ul className={own.dials}>{again.map((g) => <Again key={g.id} g={g} r={r} onEdit={edit(g)} />)}</ul></section>}
      {far.length > 0 && <Section title="Long term"><ul className={own.fars}>{far.map((g) => <Far key={g.id} g={g} r={r} onEdit={edit(g)} />)}</ul></Section>}
      {active.length === 0 && (
        <section className={own.first}>
          <div><h2>{all.length ? 'No goal is active' : 'A modest beginning'}</h2><p>One or two goals are enough. These are ideas: choose one, change it as you like, and add it. You can also learn without any goal at all.</p></div>
          <ul>{suggestions(r).map((g) => <li key={g.title}><button type="button" onClick={() => setForm({ goal: { ...g, id: newId() }, isNew: true })}><Ring size={88} share={0}><b>{g.target}</b></Ring><span><strong><span className="sr-only">Look at it: </span>{g.title}</strong><span>{g.kind === 'path' ? 'Every step of the path that you follow.' : `${words(g)}.`}</span></span></button></li>)}</ul>
        </section>
      )}
      {paused.length > 0 && <Section title="Paused"><ul className={s.rows}>{paused.map((g) => <Away key={g.id} g={g} note={words(g)} onEdit={edit(g)} />)}</ul></Section>}
      {archived.length > 0 && <div className={s.section}><Expand title={`Put away (${archived.length})`}><ul className={s.rows}>{archived.map((g) => <Away key={g.id} g={g} note={words(g)} onEdit={edit(g)} />)}</ul></Expand></div>}
      <Dialog title={form?.isNew ? 'New goal' : 'Edit the goal'} open={!!form} onClose={() => setForm(undefined)}>{form && <GoalForm key={form.goal.id} start={form.goal} isNew={form.isNew} r={r} onSave={save} onClose={() => setForm(undefined)} />}</Dialog>
    </>
  )
}
