import { useMemo } from 'react'
import { Download, Plus, Printer } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { levels } from '@/content'
import { builtIn } from '@/learning/catalogue'
import { nameOf } from '@/learning/days'
import { allMarkdown, dayFor, entryFrom, entryHref, fieldIds, filtered, portfolioFields, portfolioStates, saveFile, stateIds, technologiesOf, timeline, toPage } from '@/learning/portfolio'
import { picturesOf } from '@/learning/portfolio-pictures'
import { useLearning } from '@/learning/store'
import type { PortfolioProject } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Choice, Head, Section } from '@/components/learning/parts'
import { Empty, toast } from '@/components/ui/blocks'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './portfolio.module.css'

export const Mark = ({ status }: { status: PortfolioProject['status'] }) => <span className={s.mark} data-state={status}><i aria-hidden />{portfolioStates[status]}</span>
function Row({ p, day }: { p: PortfolioProject; day?: boolean }) {
  return <li><Go to={entryHref(p.id)} className={l.row}><div><strong>{p.name}</strong><span className={s.about}>{p.about || levels[p.difficulty].name}</span></div><div className={s.side}><Mark status={p.status} /><span>{day ? nameOf(dayFor(p)) : nameOf(dayFor(p), { month: 'short', year: 'numeric' })}</span></div></Go></li>
}

export function Component() {
  usePage('Project portfolio', [{ label: 'My learning', to: '/learning' }, { label: 'Portfolio' }], { href: '/learning/portfolio', title: 'Project portfolio', type: 'learning' })
  const { portfolio, put, profile } = useLearning(), { notes, projects: ticks } = useStore(), navigate = useNavigate(), [params, setParams] = useSearchParams()
  const at = (k: string) => params.get(k) ?? '', to = (k: string, v: string) => setParams((x) => { if (v) x.set(k, v); else x.delete(k); return x }, { replace: true, preventScrollReset: true })
  const view = at('view') === 'time' ? 'time' : 'shelves', filter = { field: at('field'), status: at('status'), technology: at('with') }, shown = useMemo(() => filtered(portfolio, filter), [portfolio, filter.field, filter.status, filter.technology])
  const words = useMemo(() => technologiesOf(portfolio), [portfolio]), narrowed = !!(filter.field || filter.status || filter.technology)
  const begun = builtIn.filter((p) => ticks[p.id]?.length && !portfolio.some((x) => x.project === p.id)).slice(0, 5)
  const keep = (id: string) => { const e = entryFrom(builtIn.find((p) => p.id === id)!); put('portfolio', e); navigate(entryHref(e.id), { viewTransition: true }) }
  const page = async () => { try { saveFile('portfolio.html', toPage(portfolio, { notes, name: profile.name, pictures: await picturesOf(portfolio) }), 'text/html') } catch { toast('The page could not be made. The text file still works.') } }
  const waiting = begun.length > 0 && <Section title="Begun, but not in your portfolio"><ul className={l.rows}>{begun.map((p) => <li key={p.id} className={l.row}><div><Go to={p.href}><strong>{p.title}</strong></Go><span>{p.summary}</span></div><Button onClick={() => keep(p.id)}>Add it</Button></li>)}</ul></Section>
  const head = <Head title="Project portfolio" actions={<ButtonLink variant="primary" to="/learning/portfolio/new"><Plus size={17} />Add a project</ButtonLink>}>What you built, how, and what it taught you. A lesson shows that you read something. A project shows that you can do it.</Head>
  if (!portfolio.length) return <>{head}<Empty title="Nothing here yet" action={<ButtonLink to="/engineering/projects">See projects with a guide</ButtonLink>}>Add something that you made, however small. Or open one of the {builtIn.length} projects with a guide and choose “Add to my portfolio” there.</Empty>{waiting}</>
  return (
    <>
      {head}
      <Segmented label="Arrange by" value={view} options={[{ value: 'shelves', label: 'By category' }, { value: 'time', label: 'By time' }]} onChange={(v) => to('view', v === 'time' ? 'time' : '')} />
      <div className={s.filters}>
        <Choice label="Category" value={filter.field} onValue={(v) => to('field', v)} options={[{ value: '', label: 'All categories' }, ...fieldIds.map((f) => ({ value: f as string, label: `${portfolioFields[f]} (${portfolio.filter((p) => p.field === f).length})` }))]} />
        <Choice label="Status" value={filter.status} onValue={(v) => to('status', v)} options={[{ value: '', label: 'Any status' }, ...stateIds.map((x) => ({ value: x as string, label: portfolioStates[x] }))]} />
        {words.length > 0 && <Choice label="Made with" value={words.find((w) => w.toLowerCase() === filter.technology.toLowerCase()) ?? ''} onValue={(v) => to('with', v)} options={[{ value: '', label: 'Anything' }, ...words.map((w) => ({ value: w, label: w }))]} />}
      </div>
      <p className="sr-only" role="status">{shown.length} of {portfolio.length} projects shown</p>
      {!shown.length && <Empty title="No project fits" action={<Button onClick={() => setParams(view === 'time' ? { view } : {}, { replace: true, preventScrollReset: true })}>Show all</Button>}>None of your {portfolio.length} projects fits these filters.</Empty>}
      {view === 'shelves'
        ? fieldIds.map((f) => { const own = shown.filter((p) => p.field === f).sort((a, b) => dayFor(b).localeCompare(dayFor(a))); return own.length > 0 && <section key={f} className={s.shelf}><h2>{portfolioFields[f]}</h2><ul className={l.rows}>{own.map((p) => <Row key={p.id} p={p} />)}</ul></section> })
        : timeline(shown).map((y) => <section key={y.year} className={s.year}><h2>{y.year}</h2><div>{y.months.map((m) => <div key={m.month} className={s.month}><h3>{m.name}</h3><ul className={l.rows}>{m.projects.map((p) => <Row key={p.id} p={p} day />)}</ul></div>)}</div></section>)}
      {!narrowed && waiting}
      <Section title="Take it with you">
        <p className="muted small" style={{ maxWidth: '64ch', marginBottom: 'var(--s4)' }}>Both files hold all {portfolio.length === 1 ? 'of it' : `${portfolio.length} projects`}, whatever is filtered above. The page is a single file with the pictures inside. Any browser opens it, and can print it or save it as a PDF.</p>
        <div className={l.actions}><Button onClick={() => void page()}><Printer size={16} strokeWidth={1.75} />Printable page</Button><Button onClick={() => saveFile('portfolio.md', allMarkdown(portfolio, notes, profile.name), 'text/markdown')}><Download size={16} strokeWidth={1.75} />Text as Markdown</Button></div>
      </Section>
    </>
  )
}
