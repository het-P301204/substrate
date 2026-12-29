import { useMemo, useState } from 'react'
import { FlaskConical } from 'lucide-react'
import { useLoaderData, useNavigate, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, shortFormsIn } from '@/content'
import { getHandbook, getProject, handbookHref, loadProject, projectHref, projectLevels, projectModes, projects, type Project, type ProjectSummary } from '@/engineering'
import { experimentHref, getExperiment } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { usePage } from '@/lib/hooks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { readLink } from '@/components/lesson/links'
import { References } from '@/components/lesson/References'
import { KeepProject } from '@/components/learning/KeepProject'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import { Checked, GuideBody, GuideHead, Onward, Part, Points, Safety, Table, Ticks } from './Guide'
import s from './guide.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadProject(params.id!)

function Plan({ p }: { p: Project }) {
  const [open, setOpen] = useState<string>()
  const near = open && [open, ...p.diagram.links.map(readLink).flatMap((l) => (l.from === open ? [l.to] : l.to === open ? [l.from] : []))]
  const pick = (id: string) => setOpen(id === open ? undefined : id)
  return (
    <div className={s.plan}>
      <DiagramView diagram={p.diagram} selected={open} lit={near || undefined} onPick={pick} />
      <ul className={s.blocks}>{p.blocks.map((b) => <li key={b.id}><button type="button" aria-pressed={open === b.id} onClick={() => pick(b.id)}><strong>{b.name}</strong><span>{b.purpose} {b.how}</span></button></li>)}</ul>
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
  return <Button variant="primary" onClick={open}><FlaskConical size={17} strokeWidth={1.75} aria-hidden />Open it in the lab</Button>
}

/** The name of a part, with the way to its page in the handbook. */
const PartName = ({ x }: { x: Project['parts'][number] }) => { const h = x.entry ? getHandbook(x.entry) : undefined; return h ? <Go to={handbookHref(h)}>{x.name}</Go> : <>{x.name}</> }

function Page({ p, summary }: { p: Project; summary: ProjectSummary }) {
  usePage(summary.title, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Projects', to: '/engineering/projects' }, { label: summary.title }], { href: projectHref(summary), title: summary.title, type: 'project' }, 'matter')
  const experiment = summary.experiment ? getExperiment(summary.experiment) : undefined, next = projects[(projects.indexOf(summary) + 1) % projects.length]
  const forms = useMemo(() => shortFormsIn(JSON.stringify(p, (k, v) => (['code', 'bench', 'url', 'id'].includes(k) ? undefined : v))).filter((f) => abbreviations[f]), [p])
  const sheets = p.parts.flatMap((x) => (x.source ? [x.source] : [])).filter((x, i, all) => all.findIndex((y) => y.url === x.url) === i)
  return (
    <article data-tone="matter">
      <GuideHead title={summary.title} objective={p.objective} facts={[['Level', projectLevels[summary.level].name], ['Time', `About ${summary.hours} ${summary.hours === 1 ? 'hour' : 'hours'}`], ['Board', summary.board], ['How', projectModes[summary.mode].name], ['Number', `${summary.number} of ${projects.length}`]]}
        kit={{ title: 'What you need', body: <ul className={s.bag}>{p.parts.map((x) => <li key={x.name}><b>{x.count}×</b><span><PartName x={x} /></span></li>)}</ul> }}>
        {(p.bench || experiment) && <div className={s.actions}>{p.bench && <OpenInLab p={p} title={summary.title} />}{experiment && <ButtonLink to={experimentHref(experiment)}>First try: {experiment.title}</ButtonLink>}</div>}
        <KeepProject id={p.id} />
        {p.virtual && <p className={s.note}>What the lab version leaves out: {p.virtual}</p>}
      </GuideHead>
      <GuideBody id={p.id} counts={{ goal: p.requirements.length, assembly: p.assembly.length, tests: p.tests.length }} contents={[['goal', 'Goal and requirements'], ['plan', 'Block diagram'], ['parts', 'Parts'], ['circuit', 'Circuit'], ['sums', 'Calculations'], ['pins', 'Pins'], ['firmware', 'Firmware'], ['assembly', 'Assembly'], ['tests', 'Tests'], ['faults', 'When it does not work'], ['security', 'Security'], ['more', 'Going further']]}>
        {p.safety && <Safety title="Before you begin">{p.safety}</Safety>}
        <Part id="goal" title="What it must do" lead="Each can be checked at the end. Tick it when you have proven it."><Ticks id={p.id} group="goal" items={p.requirements.map((text) => ({ text }))} /></Part>
        <Part id="plan" title="Block diagram" look><Plan p={p} /></Part>
        <Part id="parts" title="Parts and datasheets">
          <Table label="Parts" head={['Part', 'Number', 'What to look for']} rows={p.parts.map((x) => ({ key: x.name, cells: [<PartName key="n" x={x} />, x.count, x.what] }))} />
          {sheets.length > 0 && <><h3>Datasheets</h3><References list={sheets} /></>}
        </Part>
        <Part id="circuit" title="Circuit"><Points list={p.circuit} /></Part>
        <Part id="sums" title="Calculations"><Table label="Calculations" head={['What', 'Sum', 'Result']} rows={p.sums.map((x) => ({ key: x.name, cells: [x.name, x.sum, <strong key="r">{x.result}</strong>] }))} /></Part>
        <Part id="pins" title="Pins and connections"><Table label="Pins" head={['Pin', 'Goes to', 'Note']} rows={p.pins.map((x) => ({ key: x.pin, cells: [x.pin, x.to, x.note] }))} /></Part>
        <Part id="firmware" title={p.code.length ? 'Firmware' : 'No firmware'}>
          <Points list={p.architecture} />
          {p.code.length > 0 && <div className={s.code}>{p.code.map((x) => <CodeBlock key={x.title} {...x} />)}</div>}
          <Checked>{p.checked}</Checked>
        </Part>
        <Part id="assembly" title="Assembly"><Ticks id={p.id} group="assembly" items={p.assembly.map((text) => ({ text }))} /></Part>
        <Part id="tests" title="Tests" look><Ticks id={p.id} group="tests" items={p.tests.map((x) => ({ text: x.do, more: `Expect: ${x.expect}` }))} /></Part>
        <Part id="faults" title="When it does not work"><dl className={s.faults}>{p.debugging.map((x) => <div key={x.symptom}><dt>{x.symptom}</dt><dd><Rich text={x.check} /></dd></div>)}</dl></Part>
        <Part id="security" title="Security"><Points list={p.security} /></Part>
        <Onward id={p.id} improvements={p.improvements} topics={summary.topics} forms={forms} references={p.references} next={{ title: next.title, href: projectHref(next), summary: next.summary }} />
      </GuideBody>
    </article>
  )
}
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && getProject(p.id); return summary ? <Page key={p.id} p={p} summary={summary} /> : <NotFound /> }
