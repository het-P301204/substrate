import { useMemo } from 'react'
import { abbreviations, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import type { Diagram } from '@/content/types'
import { systemLevels, systemPlaces, type SystemProject, type SystemProjectSummary } from '@/systems'
import { usePage } from '@/lib/hooks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { References } from '@/components/lesson/References'
import { KeepProject } from '@/components/learning/KeepProject'
import { Expand } from '@/components/ui/blocks'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Rail, Ticks } from '../engineering/Ticks'
import c from '../common.module.css'
import lessonStyle from '../lesson.module.css'
import s from '../engineering/engineering.module.css'
import own from './systems.module.css'

const contents = (plan: boolean) => [['before', 'Before you begin'], ...(plan ? [['plan', 'What you build']] : []), ['steps', 'Step by step'], ['why', 'Why it works'], ['tests', 'Tests'], ['result', 'What you have now'], ['real', 'The real thing'], ['more', 'Going further']]
/** Network and security projects also say what is required, and draw what is built. Those of security end with a report. */
export type AnyProject = SystemProject & { requirements?: string[]; architecture?: Diagram; report?: string[] }
/** A project page of any hub. `all` is the list it belongs to, `home` the hub. */
export function ProjectView({ p, summary, all, home }: { p: AnyProject; summary: SystemProjectSummary; all: SystemProjectSummary[]; home: { label: string; to: string } }) {
  const href = (x: { id: string }) => `${home.to}/projects/${x.id}`
  usePage(summary.title, [home, { label: 'Projects', to: `${home.to}/projects` }, { label: summary.title }], { href: href(summary), title: summary.title, type: 'project' }, 'code')
  const next = all[(all.indexOf(summary) + 1) % all.length]
  const forms = useMemo(() => shortFormsIn(JSON.stringify(p, (k, v) => (['code', 'output', 'url', 'id'].includes(k) ? undefined : v))).filter((f) => abbreviations[f]), [p])
  return (
    <article data-tone="code">
      <header className={`wrap ${s.head}`}>
        <h1>{summary.title}</h1>
        <p className="lead">{p.objective}</p>
        <div className={s.meta}><span><strong>{systemLevels[summary.level].name}</strong></span><span>{systemPlaces[summary.place].name}</span><span>{summary.tool}</span><span>About {summary.hours} {summary.hours === 1 ? 'hour' : 'hours'}</span><span>Project {summary.number} of {all.length}</span></div>
        {summary.see && <div className={s.buttons}><ButtonLink to={summary.see}>{summary.see.startsWith('/lab') ? 'Open the bench' : summary.see.startsWith('/networks/calculator') ? 'Open the calculator' : /^\/security\/(threat|crypto|soc|risk)/.test(summary.see) ? 'Open the workspace' : 'See the idea first'}</ButtonLink></div>}
        <KeepProject id={p.id} />
      </header>
      <div className={`wrap ${s.body}`}>
        <Rail contents={contents(!!p.architecture)} />
        <div className={s.sections}>
          {p.safety && <aside className={s.safety}><h2>Take care</h2><p><Rich text={p.safety} /></p></aside>}
          <section id="before"><h2>Before you begin</h2>
            <p className="muted" style={{ marginBottom: 'var(--s3)' }}>It helps to know:</p>
            <ul className={s.rows}>{p.prerequisites.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong></Go></li>)}</ul>
            <h3 style={{ marginBlock: 'var(--s5) var(--s3)', fontSize: '1.1rem' }}>What must be there</h3><Ticks id={p.id} group="setup" items={p.setup.map((text) => ({ text }))} />
          </section>
          {p.architecture && <section id="plan"><h2>What you build</h2><div className={own.plan}><DiagramView diagram={p.architecture} /></div>{p.requirements && <><h3 style={{ marginBlock: 'var(--s5) var(--s3)', fontSize: '1.1rem' }}>It is finished when</h3><ul className={s.list}>{p.requirements.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></>}</section>}
          <section id="steps"><h2>Step by step</h2>
            <ol className={own.stepList}>{p.steps.map((x) => <li key={x.title}><h3>{x.title}</h3><p><Rich text={x.text} /></p>{x.code && <CodeBlock {...x.code} />}{x.output && <pre className={own.shell} tabIndex={0} aria-label="What it looks like">{x.output}</pre>}</li>)}</ol>
            <p className={s.checked}><strong>How this was checked.</strong> <Rich text={p.checked} /></p>
          </section>
          <section id="why"><h2>Why it works</h2><ul className={s.list}>{p.explanation.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="tests"><h2>Tests</h2><Ticks id={p.id} group="tests" items={p.tests.map((x) => ({ text: x.do, more: `Expect: ${x.expect}` }))} /></section>
          <section id="result"><h2>What you have now</h2><p style={{ maxWidth: '72ch' }}><Rich text={p.result} /></p>{p.report && <><h3 style={{ marginBlock: 'var(--s5) var(--s3)', fontSize: '1.1rem' }}>What belongs into the report</h3><ol className={s.list}>{p.report.map((x) => <li key={x}><Rich text={x} /></li>)}</ol></>}</section>
          <section id="real"><h2>What the real thing does differently</h2><ul className={s.list}>{p.real.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="more"><KeepProject id={p.id} /><h2 style={{ marginTop: 'var(--s5)' }}>Going further</h2><ul className={s.list}>{p.improvements.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
            <ul className={s.rows} style={{ marginTop: 'var(--s6)' }}>
              {summary.topics.flatMap((t) => lessonsIn(t)).map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
              {summary.topics.filter((t) => !lessonsIn(t).length).map(topic).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
              <li><Go to={href(next)}><strong>{next.title}</strong><span>Next project</span></Go></li>
            </ul>
            <div style={{ marginTop: 'var(--s5)', maxWidth: 820 }}>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}<Expand title="Sources"><References list={p.references} /></Expand></div>
          </section>
        </div>
      </div>
      <div className={c.end} />
    </article>
  )
}
