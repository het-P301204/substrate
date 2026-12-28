import { useId, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { domains, type DomainId } from '@/content'
import { dayOf, nameOf } from '@/learning/days'
import { amount, blankGoal, check, goalNow, kindWords, periodWords, single, spanWords, stand, suggestions, type Goal, type GoalErrors } from '@/learning/goals'
import type { Records } from '@/learning/progress'
import { progress } from '@/learning/paths'
import { useRecords } from '@/learning/records'
import { getSkill, skillGroups, skills } from '@/learning/skills'
import { newId, useLearning } from '@/learning/store'
import type { GoalKind, SkillGroup, Span } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Area, Choice, Field, Head, Section } from '@/components/learning/parts'
import { Dialog, Expand, toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import own from './goals.module.css'

const kinds: { name: string; options: { value: GoalKind; label: string }[] }[] = [
  { name: 'Counted for you', options: [{ value: 'lessons', label: 'Lessons finished' }, { value: 'experiments', label: 'Experiments finished' }, { value: 'projects', label: 'Projects finished' }, { value: 'minutes', label: 'Minutes recorded' }, { value: 'revisions', label: 'Cards revised' }, { value: 'questions', label: 'Questions answered' }] },
  { name: 'Reached once', options: [{ value: 'path', label: 'Finish a path' }, { value: 'skill', label: 'Do a skill on your own' }, { value: 'steps', label: 'Steps or milestones of a project' }] },
]
const spans: Span[] = ['day', 'week', 'month', 'long']
const groups: { span: Span; name: string }[] = [{ span: 'day', name: 'Every day' }, { span: 'week', name: 'Every week' }, { span: 'month', name: 'Every month' }, { span: 'long', name: 'Long term' }]
const statusOfProject = { idea: 'an idea', building: 'being built', paused: 'paused', done: 'finished' } as const

/** The form works on a copy. Nothing is kept until it is saved. */
function Form({ start, isNew, r, onSave, onClose }: { start: Goal; isNew: boolean; r: Records; onSave: (g: Goal) => void; onClose: () => void }) {
  const id = useId(), [g, setGoal] = useState(start), [amountText, setAmount] = useState(String(start.target)), [step, setStep] = useState(''), [errors, setErrors] = useState<GoalErrors>({})
  const set = (p: Partial<Goal>) => setGoal((x) => ({ ...x, ...p })), once = single(g.kind), paths = r.paths.filter((p) => p.status !== 'archived' || p.id === g.path)
  const addStep = () => { const text = step.trim(); if (text && g.steps.length < 100) set({ steps: [...g.steps, { id: newId(), text }] }); setStep('') }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const { goal, errors: wrong } = check({ ...g, target: Number(amountText), steps: step.trim() ? [...g.steps, { id: newId(), text: step }] : g.steps })
    setErrors(wrong); if (!Object.keys(wrong).length) onSave(goal)
  }
  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <Field label="Name" value={g.title} maxLength={200} autoFocus onChange={(e) => set({ title: e.target.value })} error={errors.title} />
      <Area label="Why it matters to you (optional)" value={g.why} maxLength={1000} rows={2} style={{ minHeight: 68 }} onChange={(e) => set({ why: e.target.value })} />
      <Choice label="What counts" options={kinds} value={g.kind} onValue={(kind) => set({ kind, ...(single(kind) ? { span: 'long' as const } : {}) })} hint={g.kind === 'minutes' && !r.preferences.time ? 'Recording time is switched off in the preferences, so this would stay at zero.' : g.kind === 'skill' ? 'Reached when you did it without a guide and wrote it down, or showed it in a project.' : undefined} />
      {!once && (
        <div className={s.fields}>
          <Choice label="How often" options={spans.map((value) => ({ value, label: spanWords[value] }))} value={g.span} onValue={(span) => set({ span })} />
          <Field label="How many" type="number" inputMode="numeric" min={1} step={1} value={amountText} onChange={(e) => setAmount(e.target.value)} error={errors.target} />
          <Choice<DomainId | ''> label="Only in one domain" options={[{ value: '', label: 'Everything counts' }, ...domains.map((d) => ({ value: d.id, label: d.name }))]} value={g.domain ?? ''} onValue={(d) => set({ domain: d || undefined })} />
        </div>
      )}
      {g.kind === 'path' && (paths.length ? <Choice label="Path" options={[{ value: '', label: 'Choose a path' }, ...paths.map((p) => ({ value: p.id, label: p.name }))]} value={g.path ?? ''} onValue={(path) => set({ path: path || undefined, title: g.title || `Finish ${paths.find((p) => p.id === path)?.name ?? ''}`.trim() })} error={errors.path} /> : <p className="small muted">You have no path of your own yet. <Go to="/learning/paths" className="link">Choose or build one</Go>, then come back.</p>)}
      {g.kind !== 'path' && paths.length > 0 && <Choice label="Path it belongs to (optional)" options={[{ value: '', label: 'None' }, ...paths.map((p) => ({ value: p.id, label: p.name }))]} value={g.path ?? ''} onValue={(path) => set({ path: path || undefined })} />}
      {g.kind === 'skill' && <Choice label="Skill" options={[{ name: 'Not chosen', options: [{ value: '', label: 'Choose a skill' }] }, ...(Object.keys(skillGroups) as SkillGroup[]).map((k) => ({ name: skillGroups[k], options: skills.filter((x) => x.group === k).map((x) => ({ value: x.id, label: x.name })) }))]} value={g.skill ?? ''} onValue={(skill) => set({ skill: skill || undefined, title: g.title || (getSkill(skill)?.name ?? '') })} error={errors.skill} hint={g.skill && getSkill(g.skill)?.alone} />}
      {g.kind === 'steps' && (
        <>
          {r.portfolio.length > 0 && <Choice label="Project it belongs to (optional)" options={[{ value: '', label: 'None' }, ...r.portfolio.map((p) => ({ value: p.id, label: p.name }))]} value={g.project ?? ''} onValue={(project) => set({ project: project || undefined, title: g.title || (r.portfolio.find((p) => p.id === project)?.name ?? '') })} />}
          <fieldset className={own.group}>
            <legend>Steps</legend>
            {g.steps.map((x, i) => (
              <div key={x.id} className={own.editStep}>
                <input className={s.input} aria-label={`Step ${i + 1}`} value={x.text} maxLength={300} onChange={(e) => set({ steps: g.steps.map((y) => (y.id === x.id ? { ...y, text: e.target.value } : y)) })} />
                <IconButton label={`Remove step ${i + 1}`} onClick={() => set({ steps: g.steps.filter((y) => y.id !== x.id) })}><X size={17} /></IconButton>
              </div>
            ))}
            <div className={own.editStep}>
              <input id={`${id}-step`} className={s.input} aria-label="Next step" placeholder="Next step" value={step} maxLength={300} onChange={(e) => setStep(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && step.trim()) { e.preventDefault(); addStep() } }} />
              <IconButton label="Add this step" onClick={addStep} disabled={!step.trim()}><Plus size={18} /></IconButton>
            </div>
            {errors.steps && <p className={s.error} role="alert">{errors.steps}</p>}
          </fieldset>
        </>
      )}
      {(once || g.span === 'long') && (
        <div className={s.fields}>
          <Field label="From" type="date" value={g.from} onChange={(e) => set({ from: e.target.value })} error={errors.from} hint={once ? undefined : 'Counts from this day on.'} />
          <Field label="Until (optional)" type="date" value={g.until ?? ''} onChange={(e) => set({ until: e.target.value || undefined })} error={errors.until} hint="Appears in the calendar." />
        </div>
      )}
      <div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">{isNew ? 'Add the goal' : 'Save the goal'}</Button></div>
    </form>
  )
}

function Row({ g, r, onEdit }: { g: Goal; r: Records; onEdit: () => void }) {
  const put = useLearning((x) => x.put), n = goalNow(g, r), text = stand(g, n), path = g.path && r.paths.find((p) => p.id === g.path), project = g.project && r.portfolio.find((p) => p.id === g.project), domain = g.domain && domains.find((d) => d.id === g.domain)
  const status = (to: Goal['status'], said: string) => { put('goals', { ...g, status: to }); toast(said, { label: 'Undo', run: () => put('goals', g) }) }
  return (
    <li className={own.goal}>
      <div className={own.top}><h3>{g.title}</h3><span>{periodWords(g, n)}</span></div>
      {g.why && <p className={own.why}>{g.why}</p>}
      <div className={s.share}>
        <div><span>{amount(g, n)}{domain ? `, in ${domain.name}` : ''}</span><span>{text}</span></div>
        <div className={s.track} aria-hidden><i data-part={n.reached ? 'mastered' : undefined} style={{ width: `${Math.min(1, n.now / n.target) * 100}%` }} /></div>
      </div>
      {g.kind === 'steps' && <ul className={own.steps}>{g.steps.map((x) => <li key={x.id}><label data-done={!!x.done}><input type="checkbox" checked={!!x.done} onChange={(e) => put('goals', { ...g, steps: g.steps.map((y) => (y.id === x.id ? { ...y, done: e.target.checked ? Date.now() : undefined } : y)) })} /><span>{x.text}</span>{x.done && <small>{nameOf(dayOf(x.done), { day: 'numeric', month: 'short' })}</small>}</label></li>)}</ul>}
      {(path || project || g.skill || (g.kind === 'path' && !path)) && (
        <p className="small muted">
          {path && <>{g.kind === 'path' ? 'Follows' : 'Belongs to'} <Go to={`/learning/paths/${path.id}`} className="link">{path.name}</Go>{(() => { const m = progress(path, r).milestones; return m.length ? `, ${m.filter((x) => x.done).length} of ${m.length} milestones reached` : '' })()}</>}
          {g.kind === 'path' && !path && 'The path of this goal was removed. Edit the goal to choose another.'}
          {project && <>Belongs to <Go to={`/learning/portfolio/${project.id}`} className="link">{project.name}</Go>, which is {statusOfProject[project.status]}</>}
          {g.skill && <>See the proof for <Go to={`/learning/skills#${g.skill}`} className="link">{getSkill(g.skill)?.name ?? 'this skill'}</Go></>}
        </p>
      )}
      <div className={own.do}>
        <Button variant="quiet" onClick={onEdit} aria-label={`Edit ${g.title}`}>Edit</Button>
        <Button variant="quiet" onClick={() => status('paused', 'Goal paused')} aria-label={`Pause ${g.title}`}>Pause</Button>
        <Button variant="quiet" onClick={() => status('archived', 'Goal put away')} aria-label={`Archive ${g.title}`}>Archive</Button>
      </div>
    </li>
  )
}

/** Paused and archived goals keep everything, and count nothing. */
function Away({ g, note, onEdit }: { g: Goal; note: string; onEdit: () => void }) {
  const { put, drop } = useLearning()
  return (
    <li className={own.away}>
      <div>{g.title}<span>{note}</span></div>
      <div className={own.do}>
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
  const save = (goal: Goal) => { put('goals', goal); toast(form?.isNew ? 'Goal added' : 'Goal saved'); setForm(undefined) }
  const edit = (goal: Goal) => () => setForm({ goal, isNew: false }), create = () => setForm({ goal: blankGoal(), isNew: true })
  const words = (g: Goal) => (single(g.kind) ? amount(g, goalNow(g, r)) : `${g.target} ${kindWords[g.kind][g.target === 1 ? 0 : 1]}, ${spanWords[g.span].toLowerCase()}`)
  return (
    <>
      <Head title="Goals" actions={<Button variant="primary" onClick={create}><Plus size={17} />New goal</Button>}>What you want to reach, at a pace you choose. Daily, weekly and monthly goals begin again with every period, and nothing carries over.</Head>
      {groups.map(({ span, name }) => { const list = active.filter((g) => g.span === span).sort((a, b) => (a.until ?? '9999').localeCompare(b.until ?? '9999') || a.created - b.created); return list.length > 0 && <Section key={span} title={name}><ul className={s.rows}>{list.map((g) => <Row key={g.id} g={g} r={r} onEdit={edit(g)} />)}</ul></Section> })}
      {active.length === 0 && (
        <Section title={all.length ? 'No goal is active' : 'A modest beginning'}>
          <p className="muted" style={{ maxWidth: '62ch', marginBottom: 'var(--s4)' }}>One or two goals are enough. These are ideas: choose one, change it as you like, and add it. You can also learn without any goal at all.</p>
          <ul className={s.rows}>{suggestions(r).map((g) => <li key={g.title} className={s.row}><div><strong>{g.title}</strong><span>{g.kind === 'path' ? 'Every step of the path that you follow.' : `${words(g)}.`}</span></div><Button onClick={() => setForm({ goal: { ...g, id: newId() }, isNew: true })} aria-label={`Look at it: ${g.title}`}>Look at it</Button></li>)}</ul>
        </Section>
      )}
      {paused.length > 0 && <Section title="Paused"><ul className={s.rows}>{paused.map((g) => <Away key={g.id} g={g} note={words(g)} onEdit={edit(g)} />)}</ul></Section>}
      {archived.length > 0 && <div className={s.section}><Expand title={`Put away (${archived.length})`}><ul className={s.rows}>{archived.map((g) => <Away key={g.id} g={g} note={words(g)} onEdit={edit(g)} />)}</ul></Expand></div>}
      <Dialog title={form?.isNew ? 'New goal' : 'Edit the goal'} open={!!form} onClose={() => setForm(undefined)}>{form && <Form key={form.goal.id} start={form.goal} isNew={form.isNew} r={r} onSave={save} onClose={() => setForm(undefined)} />}</Dialog>
    </>
  )
}
