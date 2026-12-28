import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useLocation } from 'react-router'
import { getLesson, getTopic, topicHref } from '@/content'
import { hasQuestions } from '@/learning/assess'
import { builtIn, itemOf } from '@/learning/catalogue'
import { dayOf, nameOf } from '@/learning/days'
import { entryHref } from '@/learning/portfolio'
import { useRecords } from '@/learning/records'
import { getSkill, levelFrom, levelOrder, proofOf, skillGroups, skillLevels, skills, type SkillProof } from '@/learning/skills'
import { newId, useLearning } from '@/learning/store'
import type { Skill, SkillGroup, SkillLevel } from '@/learning/types'
import { glideTo, usePage } from '@/lib/hooks'
import { Area, Choice, Head, Section } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './skills.module.css'

const groups = Object.keys(skillGroups) as SkillGroup[], LEAST = 30
/** Four steps after "not started". A decoration: the word always stands with it. */
const Steps = ({ level }: { level: SkillLevel }) => <span className={s.steps} data-level={level} aria-hidden>{levelOrder.slice(1).map((x, i) => <i key={x} data-on={levelOrder.indexOf(level) > i} />)}</span>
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

function Row({ k, p, level, open, onOpen }: { k: Skill; p: SkillProof; level: SkillLevel; open: boolean; onOpen: (on: boolean) => void }) {
  const { put, drop, portfolio } = useLearning(), guides = builtIn.filter((b) => k.topics.includes(b.topics[0]) && !p.projects.some((x) => portfolio.find((e) => e.id === x.id)?.project === b.id)).slice(0, 4), unread = p.topics.filter((t) => !p.lessons.some((x) => getLesson(x.id)?.topic === t.id)), ask = k.topics.filter(hasQuestions)
  const remove = (id: string) => { const gone = drop('evidence', id); if (gone) toast('Entry removed', { label: 'Undo', run: () => put('evidence', gone) }) }
  return (
    <details className={s.skill} id={k.id} open={open} onToggle={(e) => { if (e.target === e.currentTarget) onOpen(e.currentTarget.open) }}>
      <summary><div><strong>{k.name}</strong><span>{k.about}</span></div><span className={s.level}>{skillLevels[level].name}<Steps level={level} /></span><Plus size={18} strokeWidth={1.75} aria-hidden /></summary>
      {open && <div className={s.body}>
        <div className={s.next} data-level={level}><p className="small muted">{level === 'demonstrated' ? 'You have reached the last step' : `To reach “${skillLevels[levelOrder[levelOrder.indexOf(level) + 1]].name}”`}</p><p>{skillLevels[level].needs}</p></div>
        <div className={s.proof}>
          <div><h3>Lessons</h3><ul>{p.lessons.map((x) => <Mark key={x.id} done={x.done} to={`/learn/${x.id}`}>{getLesson(x.id)!.title}</Mark>)}{unread.map((t) => { const topic = getTopic(t.id)!; return <Mark key={t.id} done={t.done} to={topicHref(topic)}>{`${topic.name} (topic, no lesson yet)`}</Mark> })}</ul></div>
          {p.experiments.length > 0 && <div><h3>Experiments</h3><ul>{p.experiments.map((x) => { const e = itemOf('experiment', x.id)!; return <Mark key={x.id} done={x.done} to={e.href}>{e.title}</Mark> })}</ul></div>}
          <div><h3>Questions</h3><p>{p.answers.total ? `${Math.round(p.answers.right * 10) / 10} of ${p.answers.total} right. Guesses do not count.` : 'None answered yet.'}</p><ul>{ask.map((t) => <li key={t}><Go className="link" to={`/learning/assessments?kind=topic&ref=${t}`}>Questions about {getTopic(t)!.name}</Go></li>)}</ul></div>
          <div><h3>Projects</h3>{p.projects.length ? <ul>{p.projects.map((x) => <Mark key={x.id} done to={entryHref(x.id)}>{x.name}</Mark>)}</ul> : <p>No finished project shows it yet.</p>}{guides.length > 0 && <><p>With a guide:</p><ul>{guides.map((g) => <Mark key={g.id} done={false} to={g.href}>{g.title}</Mark>)}</ul></>}</div>
        </div>
        {p.evidence.length > 0 && <div><h3 className="small muted">What you did on your own</h3><ul className={s.evidence}>{[...p.evidence].sort((a, b) => b.at - a.at).map((e) => { const project = portfolio.find((x) => x.id === e.project); return <li key={e.id}><div><p>{e.text}</p><span>{nameOf(dayOf(e.at), { day: 'numeric', month: 'long', year: 'numeric' })}{project && <>, shown by <Go className="link" to={entryHref(project.id)}>{project.name}</Go></>}</span></div><IconButton label="Remove this entry" onClick={() => remove(e.id)}><Trash2 size={17} strokeWidth={1.6} /></IconButton></li> })}</ul></div>}
        <OnMyOwn k={k} />
      </div>}
    </details>
  )
}

export function Component() {
  usePage('Skills', [{ label: 'My learning', to: '/learning' }, { label: 'Skills' }], { href: '/learning/skills', title: 'Skills', type: 'learning' })
  const r = useRecords(), { hash, key } = useLocation(), [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const all = useMemo(() => new Map(skills.map((k) => { const p = proofOf(k.id, r); return [k.id, { p, level: levelFrom(p) }] })), [r])
  const set = (id: string, on: boolean) => setOpen((x) => { if (x.has(id) === on) return x; const n = new Set(x); if (on) n.add(id); else n.delete(id); return n })
  // A link such as /learning/skills#routing opens that skill, also when it is followed twice.
  useEffect(() => { const id = hash.slice(1); if (!getSkill(id)) return; set(id, true); const t = glideTo(() => document.getElementById(id), 'start'); return () => clearTimeout(t) }, [hash, key])
  return (
    <>
      <Head title="Skills">A skill is something you can do, and reading alone does not give it. That is why no step here can be set by hand: each one follows from what you did.</Head>
      <ol className={s.ladder}>{levelOrder.map((x, i) => <li key={x}><strong>{skillLevels[x].name}</strong><span>{i ? skillLevels[levelOrder[i - 1]].needs : 'Where everything begins.'}</span></li>)}</ol>
      <Section title="At a glance">
        <ul className={s.groups}>{groups.map((g) => { const own = skills.filter((k) => k.group === g), n = own.filter((k) => levelOrder.indexOf(all.get(k.id)!.level) >= 3).length, begun = own.filter((k) => all.get(k.id)!.level !== 'none').length; return <li key={g}><Go to={`#group-${g}`}>{skillGroups[g]}</Go><div className={s.marks}>{own.map((k) => <Steps key={k.id} level={all.get(k.id)!.level} />)}</div><span>{begun ? `${begun} of ${own.length} begun${n ? `, ${n} done on your own` : ''}` : `${own.length} skills, none begun`}</span></li> })}</ul>
      </Section>
      {groups.map((g) => <Section key={g} id={`group-${g}`} title={skillGroups[g]}><div>{skills.filter((k) => k.group === g).map((k) => { const x = all.get(k.id)!; return <Row key={k.id} k={k} p={x.p} level={x.level} open={open.has(k.id)} onOpen={(on) => set(k.id, on)} /> })}</div></Section>)}
    </>
  )
}
