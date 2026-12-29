import { useId, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { domains, type DomainId } from '@/content'
import { check, single, spanWords, type Goal, type GoalErrors } from '@/learning/goals'
import type { Records } from '@/learning/progress'
import { getSkill, skillGroups, skills } from '@/learning/skills'
import { newId } from '@/learning/store'
import type { GoalKind, SkillGroup, Span } from '@/learning/types'
import { Area, Choice, Field } from '@/components/learning/parts'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import own from './goals.module.css'

const kinds: { name: string; options: { value: GoalKind; label: string }[] }[] = [
  { name: 'Counted for you', options: [{ value: 'lessons', label: 'Lessons finished' }, { value: 'experiments', label: 'Experiments finished' }, { value: 'projects', label: 'Projects finished' }, { value: 'minutes', label: 'Minutes recorded' }, { value: 'revisions', label: 'Cards revised' }, { value: 'questions', label: 'Questions answered' }] },
  { name: 'Reached once', options: [{ value: 'path', label: 'Finish a path' }, { value: 'skill', label: 'Do a skill on your own' }, { value: 'steps', label: 'Steps or milestones of a project' }] },
]
const spans: Span[] = ['day', 'week', 'month', 'long']

/** The form works on a copy. Nothing is kept until it is saved. */
export function GoalForm({ start, isNew, r, onSave, onClose }: { start: Goal; isNew: boolean; r: Records; onSave: (g: Goal) => void; onClose: () => void }) {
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
