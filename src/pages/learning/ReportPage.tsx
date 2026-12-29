import { useEffect, useMemo } from 'react'
import { Download, Printer } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'
import { useRecords } from '@/learning/records'
import { nameOf } from '@/learning/days'
import { fileName, isReport, report, reportList, tablesOf, toCSV, toMarkdown, type Part, type ReportId } from '@/learning/reports'
import { usePage } from '@/lib/hooks'
import { Head } from '@/components/learning/parts'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import s from './report.module.css'

function save(name: string, text: string, type: string) {
  // The mark at the start tells spreadsheets that the file is Unicode.
  const url = URL.createObjectURL(new Blob([type === 'text/csv' ? '\ufeff' : '', text], { type: `${type};charset=utf-8` })), a = document.createElement('a')
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000); toast(`Saved as ${name}`)
}
/** Only the bold names that the report itself writes. Text of the learner stays as it was typed. */
const Words = ({ text }: { text: string }) => { const m = /^\*\*([^*]+)\*\* ([\s\S]*)$/.exec(text); return <p className={s.text}>{m ? <><strong>{m[1]}</strong> {m[2]}</> : text}</p> }
function PartView({ part }: { part: Part }) {
  if (part.type === 'text') return <Words text={part.text} />
  if (part.type === 'list') return <ul className={s.list}>{part.items.map((x, i) => <li key={i}>{x.href ? <Go to={x.href}>{x.text}</Go> : x.text}</li>)}</ul>
  return <div className={s.scroll} tabIndex={0} role="group" aria-label={`Table: ${part.name}`}><table className={s.table}><thead><tr>{part.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{part.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j} data-number={typeof c === 'number' || undefined}>{c}</td>))}</tr>)}</tbody></table></div>
}

function Page({ id }: { id: ReportId }) {
  const r = useRecords(), [params] = useSearchParams(), of = params.get('of'), x = useMemo(() => report(id, r, of), [id, r, of]), about = reportList.find((y) => y.id === id)!, tables = tablesOf(x)
  usePage(x.title, [{ label: 'My learning', to: '/learning' }, { label: 'Analytics', to: '/learning/analytics' }, { label: about.name }])
  useEffect(() => {
    // Paper is white, so a report is printed in the light theme, whichever one is on the screen.
    const root = document.documentElement; let was: string | undefined
    const before = () => { was = root.dataset.theme; root.dataset.theme = 'light' }, after = () => { if (was) root.dataset.theme = was }
    addEventListener('beforeprint', before); addEventListener('afterprint', after)
    return () => { removeEventListener('beforeprint', before); removeEventListener('afterprint', after) }
  }, [])
  const unit = about.period === 'week' ? 'week' : 'month'
  return (
    <article className={s.report} data-report>
      <Head title={x.title} actions={<div className={s.tools}>
        <Button variant="primary" onClick={() => print()}><Printer size={17} strokeWidth={1.75} />Print or save as PDF</Button>
        <Button onClick={() => save(`${fileName(x)}.md`, toMarkdown(x), 'text/markdown')}><Download size={17} strokeWidth={1.75} />Markdown</Button>
      </div>}>{x.covers}</Head>
      <div className={s.paper}>
      {x.span && <nav className={s.turn} aria-label={`Other ${unit}s`}><ButtonLink variant="quiet" to={`?of=${x.span.before}`}>Previous {unit}</ButtonLink>{x.span.after && <ButtonLink variant="quiet" to={`?of=${x.span.after}`}>Next {unit}</ButtonLink>}</nav>}
      <p className={s.intro}>{x.intro}</p>
      {x.sections.map((y, i) => <section key={i} className={s.section}><h2>{y.title}</h2>{y.parts.map((p, j) => <PartView key={j} part={p} />)}</section>)}
      <p className={s.end}>Written on {nameOf(x.made, { day: 'numeric', month: 'long', year: 'numeric' })} from the records in this browser.</p>
      </div>
      <div className={s.tools} style={{ display: 'block' }}>
        {tables.length > 0 && <Expand title="Tables for a spreadsheet"><p style={{ marginBottom: 'var(--s3)' }}>Each table as a file of comma-separated values.</p><div className={s.files}>{tables.map((t, i) => <Button key={i} onClick={() => save(`${fileName(x, t.name)}.csv`, toCSV(t), 'text/csv')}><Download size={16} strokeWidth={1.75} />{t.name}</Button>)}</div></Expand>}
        <h2 className={s.others}>Other reports</h2>
        <ul className={s.links}>{reportList.filter((y) => y.id !== id).map((y) => <li key={y.id}><Go className="link" to={`/learning/reports/${y.id}`}>{y.name}</Go></li>)}</ul>
      </div>
    </article>
  )
}
export function Component() { const { id } = useParams(); return isReport(id) ? <Page key={id} id={id} /> : <NotFound /> }
