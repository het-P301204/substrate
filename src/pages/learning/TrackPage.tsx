import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { assumed, formatHours, getTopic, lessonsIn, levels, paths as crossings, topicHref } from '@/content'
import { usePage } from '@/lib/hooks'
import { hours, isDay } from '@/learning/days'
import { build, draftOf, paceNames } from '@/learning/paths'
import { covered } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { effort, getTrack, practiceFor, projectsFor, topicsOf } from '@/learning/tracks'
import type { Pace, Track } from '@/learning/types'
import { itemOf } from '@/learning/catalogue'
import { Choice, Field, Section } from '@/components/learning/parts'
import { Expand } from '@/components/ui/blocks'
import { Button, ButtonLink, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import s from './learning.module.css'
import p from './paths.module.css'

/** A path of the curriculum in the same shape as a track. */
const asTrack = (id: string): Track | undefined => { const x = crossings.find((y) => y.id === id); return x && { id: x.id, name: x.name, tone: x.tone, about: x.promise, objectives: x.objectives, completion: x.completion, modules: x.modules } }

function Start({ t }: { t: Track }) {
  const r = useRecords(), { put, follow } = useLearning(), navigate = useNavigate()
  const [difficulty, setDifficulty] = useState<Pace>(r.preferences.difficulty), [practice, setPractice] = useState(true), [projects, setProjects] = useState(true), [target, setTarget] = useState(''), [lead, setLead] = useState(true)
  const begin = () => { const made = { ...build(draftOf(t.id)!, difficulty, { practice, projects }), ...(isDay(target) ? { target } : {}) }; put('paths', made); if (lead) follow(made.id); navigate(`/learning/paths/${made.id}`, { viewTransition: true }) }
  const there = r.paths.find((x) => x.from === t.id && x.status !== 'archived')
  return (
    <section className={p.start} aria-label="Start this path">
      {there && <p className="small">You follow a copy of this path already. <Go className="link" to={`/learning/paths/${there.id}`}>Open it</Go>, or begin a second one.</p>}
      <div className={s.fields}>
        <Choice label="How much practice" value={difficulty} onValue={setDifficulty} options={(Object.keys(paceNames) as Pace[]).map((k) => ({ value: k, label: paceNames[k].name }))} hint={paceNames[difficulty].about} />
        <Field label="Target date (optional)" type="date" value={target} onChange={(e) => setTarget(e.target.value)} hint="Only for you. Nothing happens when it passes." />
      </div>
      <Switch label="With experiments" checked={practice} onChange={setPractice} />
      {difficulty !== 'gentle' && <Switch label="With projects" checked={projects} onChange={setProjects} />}
      <Switch label="Let it lead the suggestions" checked={lead} onChange={setLead} />
      <div><Button variant="primary" onClick={begin}>Start this path</Button></div>
    </section>
  )
}

function Page({ t }: { t: Track }) {
  usePage(t.name, [{ label: 'My learning', to: '/learning' }, { label: 'Paths', to: '/learning/paths' }, { label: t.name }], { href: `/learning/tracks/${t.id}`, title: t.name, type: 'path' }, t.tone)
  const r = useRecords(), ids = topicsOf(t), e = effort(t), needs = assumed(ids), labs = practiceFor(ids), projects = projectsFor(ids), written = ids.filter((x) => lessonsIn(x).length).length
  return (
    <div data-tone={t.tone}>
      <header className={p.plate}>
        <div>
          <h1>{t.name}</h1>
          <p className="voice">{t.about}</p>
          <dl className={p.facts}>
            <div><dt>Lessons to read today</dt><dd>{formatHours(e.written)}<small>for {written} of {ids.length} topics</small></dd></div>
            <div><dt>Once every lesson is written</dt><dd>{formatHours(e.planned)}<small>as planned</small></dd></div>
            <div><dt>Experiments</dt><dd>{formatHours(e.practice)}<small>{labs.length} of them</small></dd></div>
            <div><dt>Projects, if you did them all</dt><dd>{formatHours(e.projects)}<small>{projects.length} of them</small></dd></div>
          </dl>
          <p className={p.estimate}>These are estimates from the length of the texts and the size of the tasks. People differ a lot, and going slowly is no sign of doing it wrong.</p>
        </div>
        <Start t={t} />
      </header>
      <div className={p.outline}>
        <Section title={`${t.modules.length} modules, in order`}>
        <ol className={p.modules}>{t.modules.map((m) => { const done = m.topics.filter((x) => covered(getTopic(x)!, r)).length, own = practiceFor(m.topics); return (
          <li key={m.title}><Expand title={<span className={p.module}><strong>{m.title}</strong><span>{m.topics.length} {m.topics.length === 1 ? 'topic' : 'topics'}{done ? `, ${done} covered` : ''}</span></span>}>
            <p className="muted">{m.objective}.</p>
            <ul className={p.topics}>{m.topics.map((x) => { const y = getTopic(x)!, ls = lessonsIn(x); return <li key={x}><Go className="link" to={ls[0] ? `/learn/${ls[0].id}` : topicHref(y)}>{y.name}</Go><span>{levels[y.level].name}{ls.length ? '' : ', outline only so far'}</span></li> })}</ul>
            {own.length > 0 && <p className="small">Experiments: {own.map((x, i) => <span key={x.id}>{i > 0 && ', '}<Go className="link" to={itemOf('experiment', x.id)!.href}>{x.title}</Go></span>)}</p>}
          </Expand></li>) })}</ol>
          <ButtonLink to={`/learning/map?path=${t.id}`}>See how its topics depend on each other</ButtonLink>
        </Section>
        <aside>
          <Section title="What you will be able to do"><ul className={p.points}>{t.objectives.map((x) => <li key={x}>{x}</li>)}</ul></Section>
          <Section title="Before you start">{needs.length ? <><p className="muted small" style={{ marginBottom: 'var(--s2)' }}>The path does not teach these. Where one of them is really needed, you are taken there first, unless you skip it.</p><ul className={p.needs}>{needs.map((x) => <li key={x.id}><Go className="link" to={topicHref(x)}>{x.name}</Go>{covered(x, r) && <span className="muted small"> (you know it)</span>}</li>)}</ul></> : <p>Nothing. This path teaches everything it uses.</p>}</Section>
          <Section title="You are finished when you can"><ul className={p.points}>{t.completion.map((x) => <li key={x}>{x}</li>)}</ul></Section>
        </aside>
      </div>
      {projects.length > 0 && <Section title="Projects on the way"><ul className={s.rows}>{projects.slice(0, 12).map((x) => <li key={x.id}><Go to={x.href} className={s.row}><span><strong>{x.title}</strong><span>{x.summary}</span></span><span>about {hours(x.hours * 60)}</span></Go></li>)}</ul>{projects.length > 12 && <p className="muted small" style={{ marginTop: 'var(--s3)' }}>And {projects.length - 12} more, which you can add to your path.</p>}</Section>}
    </div>
  )
}
export function Component() { const { id } = useParams(), t = getTrack(id!) ?? asTrack(id!); return t ? <Page key={t.id} t={t} /> : <NotFound /> }
