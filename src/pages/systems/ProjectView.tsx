import { useMemo } from 'react'
import { abbreviations, shortFormsIn, type StratumId } from '@/content'
import type { Diagram } from '@/content/types'
import { systemLevels, systemPlaces, type SystemProject, type SystemProjectSummary } from '@/systems'
import { usePage } from '@/lib/hooks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { KeepProject } from '@/components/learning/KeepProject'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Checked, GuideBody, GuideHead, Onward, Part, Points, Safety, Ticks } from '../engineering/Guide'
import s from '../engineering/guide.module.css'

/** Network and security projects also say what is required, and draw what is built. Those of security end with a report. */
export type AnyProject = SystemProject & { requirements?: string[]; architecture?: Diagram; report?: string[] }
const doorOf = (see: string) => (see.startsWith('/lab') ? 'Open the bench' : see.startsWith('/networks/calculator') ? 'Open the calculator' : /^\/security\/(threat|crypto|soc|risk)/.test(see) ? 'Open the workspace' : 'See the idea first')
const projectsOf: Record<string, string> = { '/systems': 'Computer projects', '/networks': 'Network projects', '/security': 'Security projects' }
/** A project page of any hub. `all` is the list it belongs to, `home` the hub. */
export function ProjectView({ p, summary, all, home, tone = 'code' }: { p: AnyProject; summary: SystemProjectSummary; all: SystemProjectSummary[]; home: { label: string; to: string }; tone?: StratumId }) {
  const href = (x: { id: string }) => `${home.to}/projects/${x.id}`
  usePage(summary.title, [{ label: projectsOf[home.to], to: `${home.to}/projects` }, { label: summary.title }], { href: href(summary), title: summary.title, type: 'project' }, tone)
  const next = all[(all.indexOf(summary) + 1) % all.length]
  const forms = useMemo(() => shortFormsIn(JSON.stringify(p, (k, v) => (['code', 'output', 'url', 'id'].includes(k) ? undefined : v))).filter((f) => abbreviations[f]), [p])
  return (
    <article data-tone={tone}>
      <GuideHead title={summary.title} objective={p.objective} facts={[['Level', systemLevels[summary.level].name], ['Time', `About ${summary.hours} ${summary.hours === 1 ? 'hour' : 'hours'}`], ['With', summary.tool], ['Where', systemPlaces[summary.place].name], ['Number', `${summary.number} of ${all.length}`]]}
        kit={{ title: 'What must be there', body: <Ticks id={p.id} group="setup" items={p.setup.map((text) => ({ text }))} /> }}>
        {summary.see && <div className={s.actions}><ButtonLink variant="primary" to={summary.see}>{doorOf(summary.see)}</ButtonLink></div>}
        <KeepProject id={p.id} />
      </GuideHead>
      <GuideBody id={p.id} counts={{ tests: p.tests.length }} contents={[['before', 'Before you begin'], ...(p.architecture ? [['plan', 'What you build'] as [string, string]] : []), ['steps', 'Step by step'], ['why', 'Why it works'], ['tests', 'Tests'], ['result', 'What you have now'], ['real', 'The real thing'], ['more', 'Going further']]}>
        {p.safety && <Safety title="Take care"><Rich text={p.safety} /></Safety>}
        <Part id="before" title="Before you begin" lead="It helps to know:"><ul className={s.links} style={{ margin: 0 }}>{p.prerequisites.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong></Go></li>)}</ul></Part>
        {p.architecture && <Part id="plan" title="What you build" look><div className={s.diagram}><DiagramView diagram={p.architecture} /></div>{p.requirements && <><h3>It is finished when</h3><Points list={p.requirements} /></>}</Part>}
        <Part id="steps" title="Step by step">
          <ol className={s.steps}>{p.steps.map((x) => <li key={x.title}><h3>{x.title}</h3><p><Rich text={x.text} /></p>{x.code && <CodeBlock {...x.code} />}{x.output && <pre className={s.shell} tabIndex={0} aria-label="What it looks like">{x.output}</pre>}</li>)}</ol>
          <Checked><Rich text={p.checked} /></Checked>
        </Part>
        <Part id="why" title="Why it works"><Points list={p.explanation} /></Part>
        <Part id="tests" title="Tests" look><Ticks id={p.id} group="tests" items={p.tests.map((x) => ({ text: x.do, more: `Expect: ${x.expect}` }))} /></Part>
        <Part id="result" title="What you have now"><p style={{ maxWidth: '72ch' }}><Rich text={p.result} /></p>{p.report && <><h3>What belongs into the report</h3><Points list={p.report} ordered /></>}</Part>
        <Part id="real" title="What the real thing does differently"><Points list={p.real} /></Part>
        <Onward id={p.id} improvements={p.improvements} topics={summary.topics} forms={forms} references={p.references} next={{ title: next.title, href: href(next), summary: next.summary }} />
      </GuideBody>
    </article>
  )
}
