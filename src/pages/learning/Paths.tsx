import { useState } from 'react'
import { useNavigate } from 'react-router'
import { formatHours, levels, paths as crossings } from '@/content'
import { usePage } from '@/lib/hooks'
import { hours, nameOf } from '@/learning/days'
import { blank, progress } from '@/learning/paths'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { effort, levelRange, topicsOf, tracks } from '@/learning/tracks'
import type { PersonalPath } from '@/learning/types'
import { Stations } from '@/components/learning/Stations'
import { Area, Field, Head, Section } from '@/components/learning/parts'
import { Dialog, Expand } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import p from './paths.module.css'

function Create({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState(''), [about, setAbout] = useState(''), { put, follow, current } = useLearning(), navigate = useNavigate()
  const save = () => { const made = blank(name.trim(), about.trim()); put('paths', made); if (!current) follow(made.id); onClose(); navigate(`/learning/paths/${made.id}?edit=1`, { viewTransition: true }) }
  return (
    <Dialog title="A path of your own" open={open} onClose={onClose}>
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); if (name.trim()) save() }}>
        <Field label="Name" value={name} maxLength={120} autoFocus required onChange={(e) => setName(e.target.value)} />
        <Area label="What it is for (optional)" value={about} maxLength={1000} onChange={(e) => setAbout(e.target.value)} />
        <div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!name.trim()}>Create it, then add lessons</Button></div>
      </form>
    </Dialog>
  )
}
const statusName: Record<PersonalPath['status'], string> = { active: 'Active', paused: 'Paused', finished: 'Finished', archived: 'Put away' }

export function Component() {
  usePage('My learning paths', [{ label: 'My learning', to: '/learning' }, { label: 'Paths' }], { href: '/learning/paths', title: 'My learning paths', type: 'learning' })
  const r = useRecords(), [making, setMaking] = useState(false), liked = r.preferences.paths
  const mine = [...r.paths].sort((a, b) => Number(b.id === r.current) - Number(a.id === r.current) || b.created - a.created), open = mine.filter((x) => x.status !== 'archived'), away = mine.filter((x) => x.status === 'archived')
  const about = (x: PersonalPath) => { const g = progress(x, r); return `${x.id === r.current ? 'You follow this one. ' : ''}${statusName[x.status]}${g.left > 0 ? `, about ${hours(g.left)} left` : ''}${x.target ? `, until ${nameOf(x.target)}` : ''}` }
  const share = (x: PersonalPath) => { const g = progress(x, r); return g.must.total ? g.must : g.all }
  const row = (x: PersonalPath) => <li key={x.id}><Go to={`/learning/paths/${x.id}`} className={p.mine}><span><strong>{x.name}</strong><span>{about(x)}</span></span><span><Stations path={x} r={r} small /><small>{share(x).done} of {share(x).total} steps</small></span></Go></li>
  const list = [...tracks].sort((a, b) => Number(liked.includes(b.id)) - Number(liked.includes(a.id))), [lead, ...others] = open
  return (
    <>
      <Head title="Learning paths" actions={<Button variant={open.length ? 'secondary' : 'primary'} onClick={() => setMaking(true)}>Create a path</Button>}>A path puts lessons, experiments and projects in order. Begin with one of the fifteen below, or build your own. Several can be open at the same time, and one of them leads the suggestions.</Head>
      {lead && <section className={p.lead} aria-label="The path you follow">
        <div><h2><Go to={`/learning/paths/${lead.id}`}>{lead.name}</Go></h2><p>{about(lead)}</p></div>
        <p className={p.count}><b>{share(lead).done}</b> of {share(lead).total} steps</p>
        <Stations path={lead} r={r} />
      </section>}
      {others.length > 0 && <Section title="Your other paths"><ul className={s.rows}>{others.map(row)}</ul></Section>}
      {away.length > 0 && <Expand title={`Put away (${away.length})`}><ul className={s.rows}>{away.map(row)}</ul></Expand>}
      <Section title="Fifteen paths to start from">
        <ul className={p.tracks}>{list.map((t) => { const e = effort(t), [low, high] = levelRange(t), has = r.paths.some((x) => x.from === t.id && x.status !== 'archived'); return (
          <li key={t.id} data-tone={t.tone}><Go to={`/learning/tracks/${t.id}`}><i aria-hidden /><strong>{t.name}</strong><span>{t.about}</span><small className="data">{topicsOf(t).length} topics, {levels[low].name.toLowerCase()} to {levels[high].name.toLowerCase()}, about {formatHours(e.written + e.practice)} today{has && <em>You have begun it</em>}</small></Go></li>) })}</ul>
      </Section>
      <Section title="Paths that answer one question">
        <p className="muted" style={{ marginBottom: 'var(--s4)', maxWidth: '60ch' }}>These {crossings.length} cross several domains, each with a map of its own. They can be followed here too.</p>
        <ul className={p.short}>{crossings.map((x) => <li key={x.id} data-tone={x.tone}><Go to={`/learning/tracks/${x.id}`}>{x.name}</Go></li>)}</ul>
      </Section>
      <Create open={making} onClose={() => setMaking(false)} />
    </>
  )
}
