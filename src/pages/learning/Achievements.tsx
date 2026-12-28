import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { domain, domains, type DomainId } from '@/content'
import { dayOf, monthOf, nameOf } from '@/learning/days'
import { achievements, events } from '@/learning/history'
import { useRecords } from '@/learning/records'
import type { EventKind, LearningEvent } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Choice, Head, Section } from '@/components/learning/parts'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './achievements.module.css'

const kinds: Record<EventKind, [one: string, many: string]> = { achievement: ['Mark reached', 'Marks'], lesson: ['Lesson finished', 'Lessons'], experiment: ['Experiment finished', 'Experiments'], project: ['Project finished', 'Projects'], assessment: ['Assessment', 'Assessments'], review: ['Revision', 'Revision'], note: ['Note', 'Notes'], skill: ['Skill', 'Skills'], topic: ['Topic', 'Topics'] }
const shown: EventKind[] = ['lesson', 'experiment', 'project', 'assessment', 'review', 'note', 'skill', 'achievement'], long = { day: 'numeric', month: 'long', year: 'numeric' } as const, PAGE = 40

function Timeline({ all, started }: { all: LearningEvent[]; started: number }) {
  const [params, setParams] = useSearchParams(), [most, setMost] = useState(PAGE), kind = shown.find((k) => k === params.get('kind')), of = domains.find((d) => d.id === params.get('domain'))?.id
  const found = useMemo(() => all.filter((e) => (!kind || e.kind === kind) && (!of || e.domain === of)), [all, kind, of]), months = useMemo(() => { const out = new Map<string, LearningEvent[]>(); for (const e of found.slice(0, most)) { const m = monthOf(dayOf(e.at)); out.set(m, [...(out.get(m) ?? []), e]) } return [...out] }, [found, most])
  const set = (key: string, value: string) => { setMost(PAGE); setParams((p) => { const n = new URLSearchParams(p); if (value) n.set(key, value); else n.delete(key); return n }, { replace: true, preventScrollReset: true }) }
  if (!all.length) return <p className="muted">Your timeline fills by itself: with each lesson, experiment, project, assessment and note. <Go className="link" to="/learning">See what you could begin with</Go>.</p>
  return (
    <>
      <div className={s.filters}>
        <Choice<string> label="Show" value={kind ?? ''} onValue={(v) => set('kind', v)} options={[{ value: '', label: 'Everything' }, ...shown.map((k) => ({ value: k, label: kinds[k][1] }))]} />
        <Choice<DomainId | ''> label="Domain" value={of ?? ''} onValue={(v) => set('domain', v)} options={[{ value: '', label: 'All domains' }, ...domains.map((d) => ({ value: d.id, label: d.name }))]} hint={of ? 'Assessments, revision, notes and skills belong to no single domain.' : undefined} />
      </div>
      <p className="muted small" role="status">{found.length === 1 ? 'One entry' : `${found.length} entries`}</p>
      {months.map(([m, list]) => (
        <section key={m} className={s.month} aria-label={nameOf(`${m}-01`, { month: 'long', year: 'numeric' })}>
          <h3>{nameOf(`${m}-01`, { month: 'long', year: 'numeric' })}</h3>
          <ol className={l.rows}>{list.map((e, i) => { const d = dayOf(e.at); return <li key={`${e.kind}:${e.ref}`}><Go to={e.href} className={s.event} data-tone={e.domain && domain(e.domain).stratum}><time dateTime={d}>{i === 0 || dayOf(list[i - 1].at) !== d ? nameOf(d, { weekday: 'short', day: 'numeric' }) : <span className="sr-only">{nameOf(d, { weekday: 'short', day: 'numeric' })}</span>}</time><div><strong>{e.title}</strong><span>{[kinds[e.kind][0], e.domain && domain(e.domain).name, e.detail].filter(Boolean).join(', ')}</span></div></Go></li> })}</ol>
        </section>
      ))}
      {found.length > most ? <Button onClick={() => setMost(most + PAGE)}>Show {Math.min(PAGE, found.length - most)} more</Button> : !kind && !of && <p className="muted small">You began on {nameOf(dayOf(Math.min(started, all.at(-1)!.at)), long)}.</p>}
    </>
  )
}

export function Component() {
  usePage('Achievements', [{ label: 'My learning', to: '/learning' }, { label: 'Achievements' }])
  const r = useRecords(), marks = useMemo(() => achievements(r), [r]), all = useMemo(() => [...events(r), ...marks.flatMap((a): LearningEvent[] => (a.at ? [{ at: a.at, kind: 'achievement', ref: a.id, title: a.name, href: '/learning/achievements', detail: a.about }] : []))].sort((a, b) => b.at - a.at), [r, marks]), reached = marks.filter((a) => a.at).sort((a, b) => b.at! - a.at!), open = marks.filter((a) => !a.at).sort((a, b) => b.now / b.goal - a.now / a.goal)
  return (
    <>
      <Head title="Achievements and timeline">A few marks along the way, for looking back. None of them asks for a daily visit, and none can be lost by taking a break.</Head>
      {reached.length > 0 && <Section title="Reached"><ul className={l.rows}>{reached.map((a) => <li key={a.id} className={s.mark} data-reached><i aria-hidden /><div><strong>{a.name}</strong><span>{a.about}</span></div><time dateTime={dayOf(a.at)}>{nameOf(dayOf(a.at), long)}</time></li>)}</ul></Section>}
      {open.length > 0 && <Section title={reached.length ? 'On the way' : 'Marks along the way'}><ul className={l.rows}>{open.map((a) => <li key={a.id} className={s.mark}><i aria-hidden /><div><strong>{a.name}</strong><span>{a.about}</span></div><span className={s.count}>{a.goal === 100 ? `${a.now}%` : `${a.now} of ${a.goal}`}</span></li>)}</ul></Section>}
      <Section title="Your timeline"><div className={s.timeline}><Timeline all={all} started={r.profile.started} /></div></Section>
    </>
  )
}
