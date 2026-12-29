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
import { Plate } from './frame'
import { Table } from './Guide'
import lessonStyle from '../lesson.module.css'
import s from './handbook.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadHandbookEntry(params.id!)

/** One part on one page: questions with their answers in the middle, its numbers below, and the rest of its drawer beside it. */
function Page({ x, summary }: { x: HandbookEntry; summary: HandbookSummary }) {
  const kind = kinds[summary.kind], t = topic(summary.topic), same = handbook.filter((h) => h.kind === summary.kind), next = same[(same.indexOf(summary) + 1) % same.length], lesson = lessonsIn(t.id)[0]
  usePage(summary.name, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Handbook', to: '/engineering/handbook' }, { label: summary.name }], { href: handbookHref(summary), title: summary.name, type: 'handbook' }, 'matter')
  const forms = useMemo(() => shortFormsIn(JSON.stringify([x.answers, x.datasheet?.rows])).filter((f) => abbreviations[f]), [x])
  const links = [...x.see, { label: lesson?.title ?? t.name, to: lesson ? `/learn/${lesson.id}` : topicHref(t) }].filter((l, i, all) => all.findIndex((y) => y.to === l.to) === i)
  const build = projects.filter((p) => p.topics.includes(summary.topic)).slice(0, 2).filter((p) => !links.some((l) => l.to === projectHref(p)))
  return (
    <article data-tone="matter">
      <Plate title={summary.name} over={<Go className={s.kind} to={`/engineering/handbook#${summary.kind}`}>{kind.name}</Go>}><p className={s.summary}>{summary.summary}</p></Plate>
      <div className={`wrap ${s.body}`}>
        <div className={s.main}>
          <dl className={s.answers}>{questions[summary.kind].map((q) => <div key={q.key}><dt className="voice">{q.name}</dt><dd><Rich text={x.answers[q.key]} /></dd></div>)}</dl>
          {x.datasheet && (
            <section className={s.sheet}>
              <h2>Reading its datasheet</h2>
              <p>{x.datasheet.part}. Read from <a className="link" href={x.datasheet.source.url} target="_blank" rel="noreferrer">{x.datasheet.source.title}</a>, {x.datasheet.source.publisher}. {x.datasheet.source.supports}</p>
              <Table label="Values from the datasheet" head={['Line', 'Value', 'What it means for you']} rows={x.datasheet.rows.map(([name, value, meaning]) => ({ key: name, cells: [name, <strong key="v">{value}</strong>, meaning] }))} />
            </section>
          )}
          <div>{forms.length > 0 && <Expand title="Short forms used here"><dl className={lessonStyle.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}{x.references.length > 0 && <Expand title="Sources"><References list={x.references} /></Expand>}</div>
        </div>
        <div className={s.aside}>
          <section><h2>Go on from here</h2><ul>{links.map((l) => <li key={l.to}><Go to={l.to}><strong>{l.label}</strong></Go></li>)}{build.map((p) => <li key={p.id}><Go to={projectHref(p)}><strong>{p.title}</strong><span>Project</span></Go></li>)}<li><Go to={handbookHref(next)}><strong>{next.name}</strong><span>Next in {kind.name.toLowerCase()}</span></Go></li></ul></section>
          <nav aria-label={kind.name}><h2>{kind.name}</h2><ul className={s.drawer}>{same.map((h) => <li key={h.id}><Go to={handbookHref(h)} aria-current={h === summary ? 'page' : undefined}>{h.name}</Go></li>)}</ul></nav>
        </div>
      </div>
    </article>
  )
}
export function Component() { const x = useLoaderData<typeof loader>(), summary = x && getHandbook(x.id); return summary ? <Page key={x.id} x={x} summary={summary} /> : <NotFound /> }
