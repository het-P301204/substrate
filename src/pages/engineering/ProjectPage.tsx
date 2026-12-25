import { useMemo, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { useLoaderData, useNavigate, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import { getHandbook, getProject, handbookHref, loadProject, projectHref, projectLevels, projectModes, projects, type Project, type ProjectSummary } from '@/engineering'
import { experimentHref, getExperiment } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { usePage, useReducedMotion } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { DiagramView } from '@/components/lesson/DiagramView'
import { readLink } from '@/components/lesson/links'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import lessonStyle from '../lesson.module.css'
import s from './engineering.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadProject(params.id!)

function Ticks({ id, group, items }: { id: string; group: string; items: { text: string; more?: string }[] }) {
  const done = useStore((state) => state.projects[id]), tick = useStore((state) => state.tick)
  return <ul className={s.ticks}>{items.map((x) => { const key = `${group}: ${x.text.slice(0, 60)}`; return <li key={key}><label><input type="checkbox" checked={!!done?.includes(key)} onChange={(e) => tick(id, key, e.target.checked)} /><span><Rich text={x.text} />{x.more && <small><Rich text={x.more} /></small>}</span></label></li> })}</ul>
}

function Plan({ p }: { p: Project }) {
  const [open, setOpen] = useState<string>()
  const near = open && [open, ...p.diagram.links.map(readLink).flatMap((l) => (l.from === open ? [l.to] : l.to === open ? [l.from] : []))]
  const pick = (id: string) => setOpen(id === open ? undefined : id)
  return (
    <div className={s.plan}>
      <DiagramView diagram={p.diagram} selected={open} lit={near || undefined} onPick={pick} />
      <div className={s.blocks}>{p.blocks.map((b) => <button key={b.id} type="button" aria-pressed={open === b.id} onClick={() => pick(b.id)}><strong>{b.name}</strong><span>{b.purpose} {b.how}</span></button>)}</div>
    </div>
  )
}

/** Puts the finished circuit and program on the open bench, as a saved copy, and goes there. */
function OpenInLab({ p, title }: { p: Project; title: string }) {
  const navigate = useNavigate(), { saves, save, overwrite } = useLab(), b = p.bench!
  const open = () => {
    const known = saves.find((x) => x.lab === b.lab && x.experiment === 'bench' && x.name === title)
    const id = known?.id ?? save({ experiment: 'bench', lab: b.lab, sim: b.lab === 'electronics' ? 'circuit' : 'micro', name: title, config: b.config })
    // The page may have been corrected since. Named copies are never changed by hand, so nothing is lost.
    if (known) overwrite(known.id, b.config)
    navigate(`/lab/${b.lab}/bench?save=${id}`, { viewTransition: true })
  }
  return <Button variant="primary" onClick={open}><FlaskConical size={17} strokeWidth={1.75} />Open it in the lab</Button>
}

function Page({ p, summary }: { p: Project; summary: ProjectSummary }) {
  usePage(summary.title, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Projects', to: '/engineering/projects' }, { label: summary.title }], { href: projectHref(summary), title: summary.title, type: 'project' }, 'matter')
  const still = useReducedMotion()
  const experiment = summary.experiment ? getExperiment(summary.experiment) : undefined, next = projects[(projects.indexOf(summary) + 1) % projects.length]
  const forms = useMemo(() => shortFormsIn(JSON.stringify(p, (k, v) => (['code', 'bench', 'url', 'id'].includes(k) ? undefined : v))).filter((f) => abbreviations[f]), [p])
  const reading = summary.topics.flatMap((t) => lessonsIn(t))
  const sheets = p.parts.flatMap((x) => (x.source ? [x.source] : [])).filter((x, i, all) => all.findIndex((y) => y.url === x.url) === i)
  const contents = [['goal', 'Goal and requirements'], ['plan', 'Block diagram'], ['parts', 'Parts'], ['circuit', 'Circuit'], ['sums', 'Calculations'], ['pins', 'Pins'], ['firmware', 'Firmware'], ['assembly', 'Assembly'], ['tests', 'Tests'], ['faults', 'When it does not work'], ['security', 'Security'], ['more', 'Going further']]
  return (
    <article data-tone="matter">
      <header className={`wrap ${s.head}`}>
        <h1>{summary.title}</h1>
        <p className="lead">{p.objective}</p>
        <div className={s.meta}><span><strong>{projectLevels[summary.level].name}</strong></span><span>{projectModes[summary.mode].name}</span><span>{summary.board}</span><span>About {summary.hours} hours</span><span>Project {summary.number} of {projects.length}</span></div>
        <div className={s.buttons}>{p.bench && <OpenInLab p={p} title={summary.title} />}{experiment && <ButtonLink to={experimentHref(experiment)}>First try: {experiment.title}</ButtonLink>}</div>
        {p.virtual && <p className="muted small" style={{ maxWidth: '70ch' }}>What the lab version leaves out: {p.virtual}</p>}
      </header>
      <div className={`wrap ${s.body}`}>
        <nav className={s.rail} aria-label="On this page">{contents.map(([id, name]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); history.replaceState(history.state, '', `#${id}`) }}>{name}</a>)}</nav>
        <div className={s.sections}>
          {p.safety && <aside className={s.safety}><h2>Before you begin</h2><p>{p.safety}</p></aside>}
          <section id="goal"><h2>What it must do</h2><p className="muted" style={{ marginBottom: 'var(--s3)' }}>Each can be checked at the end. Tick it when you have proven it.</p><Ticks id={p.id} group="goal" items={p.requirements.map((text) => ({ text }))} /></section>
          <section id="plan"><h2>Block diagram</h2><Plan p={p} /></section>
          <section id="parts"><h2>Parts and datasheets</h2>
            <div className={s.scroll} tabIndex={0} role="region" aria-label="Parts"><table className={s.table}><thead><tr><th scope="col">Part</th><th scope="col">Number</th><th scope="col">What to look for</th></tr></thead><tbody>{p.parts.map((x) => { const h = x.entry ? getHandbook(x.entry) : undefined; return <tr key={x.name}><th scope="row">{h ? <Go className="link" to={handbookHref(h)}>{x.name}</Go> : x.name}</th><td>{x.count}</td><td>{x.what}</td></tr> })}</tbody></table></div>
            {sheets.length > 0 && <><h3 style={{ marginBlock: 'var(--s5) var(--s3)', fontSize: '1.1rem' }}>Datasheets</h3><References list={sheets} /></>}
          </section>
          <section id="circuit"><h2>Circuit</h2><ul className={s.list}>{p.circuit.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="sums"><h2>Calculations</h2><div className={s.scroll} tabIndex={0} role="region" aria-label="Calculations"><table className={s.table}><thead><tr><th scope="col">What</th><th scope="col">Sum</th><th scope="col">Result</th></tr></thead><tbody>{p.sums.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td>{x.sum}</td><td><strong>{x.result}</strong></td></tr>)}</tbody></table></div></section>
          <section id="pins"><h2>Pins and connections</h2><div className={s.scroll} tabIndex={0} role="region" aria-label="Pins"><table className={s.table}><thead><tr><th scope="col">Pin</th><th scope="col">Goes to</th><th scope="col">Note</th></tr></thead><tbody>{p.pins.map((x) => <tr key={x.pin}><th scope="row">{x.pin}</th><td>{x.to}</td><td>{x.note}</td></tr>)}</tbody></table></div></section>
          <section id="firmware"><h2>{p.code.length ? 'Firmware' : 'No firmware'}</h2>
            <ul className={s.list}>{p.architecture.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
            {p.code.length > 0 && <div className={s.code} style={{ marginTop: 'var(--s5)' }}>{p.code.map((x) => <CodeBlock key={x.title} {...x} />)}</div>}
            <p className={s.checked}><strong>How this was checked.</strong> {p.checked}</p>
          </section>
          <section id="assembly"><h2>Assembly</h2><Ticks id={p.id} group="assembly" items={p.assembly.map((text) => ({ text }))} /></section>
          <section id="tests"><h2>Tests</h2><Ticks id={p.id} group="tests" items={p.tests.map((x) => ({ text: x.do, more: `Expect: ${x.expect}` }))} /></section>
          <section id="faults"><h2>When it does not work</h2><dl className={s.papers} style={{ maxWidth: 820 }}>{p.debugging.map((x) => <div key={x.symptom}><dt>{x.symptom}</dt><dd><Rich text={x.check} /></dd></div>)}</dl></section>
          <section id="security"><h2>Security</h2><ul className={s.list}>{p.security.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="more"><h2>Going further</h2><ul className={s.list}>{p.improvements.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
            <ul className={s.rows} style={{ marginTop: 'var(--s6)' }}>
              {reading.map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
              {summary.topics.filter((t) => !lessonsIn(t).length).map(topic).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
              <li><Go to={projectHref(next)}><strong>{next.title}</strong><span>Next project</span></Go></li>
            </ul>
            <div style={{ marginTop: 'var(--s5)', maxWidth: 820 }}>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}<Expand title="Sources"><References list={p.references} /></Expand></div>
          </section>
        </div>
      </div>
      <div className={c.end} />
    </article>
  )
}
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && getProject(p.id); return summary ? <Page key={p.id} p={p} summary={summary} /> : <NotFound /> }
