import { useMemo } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import { getSystemProject, loadSystemProject, systemLevels, systemPlaces, systemProjectHref, systemProjects, type SystemProject, type SystemProjectSummary } from '@/systems'
import { usePage } from '@/lib/hooks'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import { Rail, Ticks } from '../engineering/Ticks'
import c from '../common.module.css'
import lessonStyle from '../lesson.module.css'
import s from '../engineering/engineering.module.css'
import own from './systems.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadSystemProject(params.id!)

const contents = [['before', 'Before you begin'], ['steps', 'Step by step'], ['why', 'Why it works'], ['tests', 'Tests'], ['result', 'What you have now'], ['real', 'The real thing'], ['more', 'Going further']]
function Page({ p, summary }: { p: SystemProject; summary: SystemProjectSummary }) {
  usePage(summary.title, [{ label: 'Computers and systems', to: '/systems' }, { label: 'Projects', to: '/systems/projects' }, { label: summary.title }], { href: systemProjectHref(summary), title: summary.title, type: 'project' }, 'code')
  const next = systemProjects[(systemProjects.indexOf(summary) + 1) % systemProjects.length]
  const forms = useMemo(() => shortFormsIn(JSON.stringify(p, (k, v) => (['code', 'output', 'url', 'id'].includes(k) ? undefined : v))).filter((f) => abbreviations[f]), [p])
  return (
    <article data-tone="code">
      <header className={`wrap ${s.head}`}>
        <h1>{summary.title}</h1>
        <p className="lead">{p.objective}</p>
        <div className={s.meta}><span><strong>{systemLevels[summary.level].name}</strong></span><span>{systemPlaces[summary.place].name}</span><span>{summary.tool}</span><span>About {summary.hours} hours</span><span>Project {summary.number} of {systemProjects.length}</span></div>
        {summary.see && <div className={s.buttons}><ButtonLink to={summary.see}>{summary.see.startsWith('/lab') ? 'Open the bench' : 'See the idea first'}</ButtonLink></div>}
      </header>
      <div className={`wrap ${s.body}`}>
        <Rail contents={contents} />
        <div className={s.sections}>
          {p.safety && <aside className={s.safety}><h2>Take care</h2><p><Rich text={p.safety} /></p></aside>}
          <section id="before"><h2>Before you begin</h2>
            <p className="muted" style={{ marginBottom: 'var(--s3)' }}>It helps to know:</p>
            <ul className={s.rows}>{p.prerequisites.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong></Go></li>)}</ul>
            <h3 style={{ marginBlock: 'var(--s5) var(--s3)', fontSize: '1.1rem' }}>What must be there</h3><Ticks id={p.id} group="setup" items={p.setup.map((text) => ({ text }))} />
          </section>
          <section id="steps"><h2>Step by step</h2>
            <ol className={own.stepList}>{p.steps.map((x) => <li key={x.title}><h3>{x.title}</h3><p><Rich text={x.text} /></p>{x.code && <CodeBlock {...x.code} />}{x.output && <pre className={own.shell} tabIndex={0} aria-label="What it looks like">{x.output}</pre>}</li>)}</ol>
            <p className={s.checked}><strong>How this was checked.</strong> <Rich text={p.checked} /></p>
          </section>
          <section id="why"><h2>Why it works</h2><ul className={s.list}>{p.explanation.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="tests"><h2>Tests</h2><Ticks id={p.id} group="tests" items={p.tests.map((x) => ({ text: x.do, more: `Expect: ${x.expect}` }))} /></section>
          <section id="result"><h2>What you have now</h2><p style={{ maxWidth: '72ch' }}><Rich text={p.result} /></p></section>
          <section id="real"><h2>What the real thing does differently</h2><ul className={s.list}>{p.real.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></section>
          <section id="more"><h2>Going further</h2><ul className={s.list}>{p.improvements.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
            <ul className={s.rows} style={{ marginTop: 'var(--s6)' }}>
              {summary.topics.flatMap((t) => lessonsIn(t)).map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
              {summary.topics.filter((t) => !lessonsIn(t).length).map(topic).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
              <li><Go to={systemProjectHref(next)}><strong>{next.title}</strong><span>Next project</span></Go></li>
            </ul>
            <div style={{ marginTop: 'var(--s5)', maxWidth: 820 }}>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}<Expand title="Sources"><References list={p.references} /></Expand></div>
          </section>
        </div>
      </div>
      <div className={c.end} />
    </article>
  )
}
export function Component() { const p = useLoaderData<typeof loader>(), summary = p && getSystemProject(p.id); return summary ? <Page key={p.id} p={p} summary={summary} /> : <NotFound /> }
