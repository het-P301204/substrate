import { useMemo } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import { getHandbook, handbook, handbookHref, kinds, loadHandbookEntry, projects, projectHref, questions, type HandbookEntry, type HandbookSummary } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import lessonStyle from '../lesson.module.css'
import s from './engineering.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadHandbookEntry(params.id!)

function Page({ x, summary }: { x: HandbookEntry; summary: HandbookSummary }) {
  const kind = kinds[summary.kind], t = topic(summary.topic), same = handbook.filter((h) => h.kind === summary.kind), next = same[(same.indexOf(summary) + 1) % same.length], lesson = lessonsIn(t.id)[0]
  usePage(summary.name, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Handbook', to: '/engineering/handbook' }, { label: summary.name }], { href: handbookHref(summary), title: summary.name, type: 'handbook' }, 'matter')
  const forms = useMemo(() => shortFormsIn(JSON.stringify([x.answers, x.datasheet?.rows])).filter((f) => abbreviations[f]), [x])
  const links = [...x.see, { label: lesson?.title ?? t.name, to: lesson ? `/learn/${lesson.id}` : topicHref(t) }].filter((l, i, all) => all.findIndex((y) => y.to === l.to) === i)
  const build = projects.filter((p) => p.topics.includes(summary.topic)).slice(0, 2).filter((p) => !links.some((l) => l.to === projectHref(p)))
  return (
    <article data-tone="matter">
      <header className={`wrap ${s.head}`}><p className="muted small"><Go className="link" to={`/engineering/handbook#${summary.kind}`}>{kind.name}</Go></p><h1>{summary.name}</h1><p className="lead">{summary.summary}</p></header>
      <section className="wrap"><dl className={s.answers}>{questions[summary.kind].map((q) => <div key={q.key}><dt>{q.name}</dt><dd><Rich text={x.answers[q.key]} /></dd></div>)}</dl></section>
      {x.datasheet && (
        <section className={`wrap ${c.section}`}>
          <h2 className={c.sectionTitle}>Reading its datasheet</h2>
          <p className="muted" style={{ marginBottom: 'var(--s4)' }}>{x.datasheet.part}. Read from <a className="link" href={x.datasheet.source.url} target="_blank" rel="noreferrer">{x.datasheet.source.title}</a>, {x.datasheet.source.publisher}. {x.datasheet.source.supports}</p>
          <div className={s.scroll} tabIndex={0} role="region" aria-label="Values from the datasheet"><table className={s.table}><thead><tr><th scope="col">Line</th><th scope="col">Value</th><th scope="col">What it means for you</th></tr></thead><tbody>{x.datasheet.rows.map(([name, value, meaning]) => <tr key={name}><th scope="row">{name}</th><td><strong>{value}</strong></td><td>{meaning}</td></tr>)}</tbody></table></div>
        </section>
      )}
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Go on from here</h2>
        <ul className={s.rows}>{links.map((l) => <li key={l.to}><Go to={l.to}><strong>{l.label}</strong></Go></li>)}{build.map((p) => <li key={p.id}><Go to={projectHref(p)}><strong>{p.title}</strong><span>Project</span></Go></li>)}<li><Go to={handbookHref(next)}><strong>{next.name}</strong><span>Next in {kind.name.toLowerCase()}</span></Go></li></ul>
        <div style={{ maxWidth: 820, marginTop: 'var(--s6)' }}>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}{x.references.length > 0 && <Expand title="Sources"><References list={x.references} /></Expand>}</div>
      </section>
      <div className={c.end} />
    </article>
  )
}
export function Component() { const x = useLoaderData<typeof loader>(), summary = x && getHandbook(x.id); return summary ? <Page key={x.id} x={x} summary={summary} /> : <NotFound /> }
