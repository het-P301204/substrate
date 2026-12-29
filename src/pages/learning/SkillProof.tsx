import { useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { getLesson, getTopic, topicHref } from '@/content'
import { hasQuestions } from '@/learning/assess'
import { builtIn, itemOf } from '@/learning/catalogue'
import { dayOf, nameOf } from '@/learning/days'
import { entryHref } from '@/learning/portfolio'
import { levelOrder, skillLevels, type SkillProof } from '@/learning/skills'
import { newId, useLearning } from '@/learning/store'
import type { Skill, SkillLevel } from '@/learning/types'
import { Area, Choice } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './skills.module.css'

const LEAST = 30
/** Four steps after "not started". A decoration: the word always stands with it. */
export const Steps = ({ level }: { level: SkillLevel }) => <span className={s.steps} data-level={level} aria-hidden>{levelOrder.slice(1).map((x, i) => <i key={x} data-on={levelOrder.indexOf(level) > i} />)}</span>
const Mark = ({ done, to, children }: { done: boolean; to: string; children: string }) => <li>{done ? <Check size={15} strokeWidth={2.25} aria-hidden /> : <i aria-hidden />}<Go className="link" to={to}>{children}</Go><span className="sr-only">{done ? ', done' : ', open'}</span></li>

/** "I did this on my own": what was done, and a project as proof if there is one. */
function OnMyOwn({ k }: { k: Skill }) {
  const { put, portfolio } = useLearning(), [open, setOpen] = useState(false), [text, setText] = useState(''), [project, setProject] = useState(''), [error, setError] = useState('')
  const close = () => { setOpen(false); setText(''); setProject(''); setError('') }
  const save = () => { const t = text.trim(); if (t.length < LEAST) { setError(`Say a little more: at least ${LEAST} characters. What did you do, and how did you know that it worked?`); return } put('evidence', { id: newId(), skill: k.id, at: Date.now(), text: t, ...(project ? { project } : {}) }); toast('Written down'); close() }
  if (!open) return <div><Button onClick={() => setOpen(true)}><Plus size={16} />I did this on my own</Button></div>
  return (
    <form className={l.form} onSubmit={(e) => { e.preventDefault(); save() }}>
      <Area label="What did you do, without a guide?" hint={`For example: ${k.alone}`} value={text} maxLength={4000} autoFocus error={error} onChange={(e) => { setText(e.target.value); if (error && e.target.value.trim().length >= LEAST) setError('') }} />
      {portfolio.length > 0 && <Choice label="Project that shows it" hint="Optional. A finished project takes the skill to the last step." value={project} onValue={setProject} options={[{ value: '', label: 'None' }, ...portfolio.map((p) => ({ value: p.id, label: `${p.name}${p.status === 'done' ? '' : ' (not finished)'}` }))]} />}
      <div className={l.formEnd}><Button variant="quiet" onClick={close}>Cancel</Button><Button variant="primary" type="submit">Write it down</Button></div>
    </form>
  )
}

/** Everything that shows how well a skill sits, and what the next step asks for. */
export function Proof({ k, p, level }: { k: Skill; p: SkillProof; level: SkillLevel }) {
  const { put, drop, portfolio } = useLearning(), guides = builtIn.filter((b) => k.topics.includes(b.topics[0]) && !p.projects.some((x) => portfolio.find((e) => e.id === x.id)?.project === b.id)).slice(0, 4), unread = p.topics.filter((t) => !p.lessons.some((x) => getLesson(x.id)?.topic === t.id)), ask = k.topics.filter(hasQuestions)
  const remove = (id: string) => { const gone = drop('evidence', id); if (gone) toast('Entry removed', { label: 'Undo', run: () => put('evidence', gone) }) }
  return (
    <div className={s.body}>
      <div className={s.what}><h3>{k.name}</h3><p>{k.about}</p><p className={s.level}><Steps level={level} />{skillLevels[level].name}</p></div>
      <div className={s.next} data-level={level}><p className="small muted">{level === 'demonstrated' ? 'You have reached the last step' : `To reach “${skillLevels[levelOrder[levelOrder.indexOf(level) + 1]].name}”`}</p><p>{skillLevels[level].needs}</p></div>
      <div className={s.proof}>
        <div><h4>Lessons</h4><ul>{p.lessons.map((x) => <Mark key={x.id} done={x.done} to={`/learn/${x.id}`}>{getLesson(x.id)!.title}</Mark>)}{unread.map((t) => { const topic = getTopic(t.id)!; return <Mark key={t.id} done={t.done} to={topicHref(topic)}>{`${topic.name} (topic, no lesson yet)`}</Mark> })}</ul></div>
        {p.experiments.length > 0 && <div><h4>Experiments</h4><ul>{p.experiments.map((x) => { const e = itemOf('experiment', x.id)!; return <Mark key={x.id} done={x.done} to={e.href}>{e.title}</Mark> })}</ul></div>}
        <div><h4>Questions</h4><p>{p.answers.total ? `${Math.round(p.answers.right * 10) / 10} of ${p.answers.total} right. Guesses do not count.` : 'None answered yet.'}</p><ul>{ask.map((t) => <li key={t}><Go className="link" to={`/learning/assessments?kind=topic&ref=${t}`}>Questions about {getTopic(t)!.name}</Go></li>)}</ul></div>
        <div><h4>Projects</h4>{p.projects.length ? <ul>{p.projects.map((x) => <Mark key={x.id} done to={entryHref(x.id)}>{x.name}</Mark>)}</ul> : <p>No finished project shows it yet.</p>}{guides.length > 0 && <><p>With a guide:</p><ul>{guides.map((g) => <Mark key={g.id} done={false} to={g.href}>{g.title}</Mark>)}</ul></>}</div>
      </div>
      {p.evidence.length > 0 && <div><h4>What you did on your own</h4><ul className={s.evidence}>{[...p.evidence].sort((a, b) => b.at - a.at).map((e) => { const project = portfolio.find((x) => x.id === e.project); return <li key={e.id}><div><p>{e.text}</p><span>{nameOf(dayOf(e.at), { day: 'numeric', month: 'long', year: 'numeric' })}{project && <>, shown by <Go className="link" to={entryHref(project.id)}>{project.name}</Go></>}</span></div><IconButton label="Remove this entry" onClick={() => remove(e.id)}><Trash2 size={17} strokeWidth={1.6} /></IconButton></li> })}</ul></div>}
      <OnMyOwn k={k} />
    </div>
  )
}
