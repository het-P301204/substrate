import { useMemo } from 'react'
import { Download, Plus, Printer } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { domain, levels, type DomainId } from '@/content'
import { builtIn } from '@/learning/catalogue'
import { hours, nameOf } from '@/learning/days'
import { allMarkdown, dayFor, entryFrom, entryHref, fieldIds, filtered, portfolioFields, portfolioStates, saveFile, stateIds, technologiesOf, timeline, toPage } from '@/learning/portfolio'
import { picturesOf } from '@/learning/portfolio-pictures'
import { useLearning } from '@/learning/store'
import type { PortfolioField, PortfolioProject } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { DomainArt } from '@/illustrations/DomainArt'
import { Picture } from '@/components/learning/Picture'
import { Choice, Head, Nothing, Section } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import l from './learning.module.css'
import s from './portfolio.module.css'

/** Small things that need an evening and few parts, for somebody whose portfolio is still empty. */
const easy = builtIn.filter((p) => p.level === 1).sort((a, b) => a.hours - b.hours).slice(0, 3)
export const Mark = ({ status }: { status: PortfolioProject['status'] }) => <span className={s.mark} data-state={status}><i aria-hidden />{portfolioStates[status]}</span>
const artOf: Record<PortfolioField, DomainId> = { electronics: 'electronics', pcb: 'electronics', embedded: 'embedded', architecture: 'computer-architecture', systems: 'operating-systems', networking: 'networking', iot: 'iot', robotics: 'robotics', 'hardware-security': 'security', cybersecurity: 'security', cloud: 'infrastructure' }
/** The first picture of a project. Without one, the drawing of its field stands in, so that it does not look unfinished. */
export const Plate = ({ p }: { p: PortfolioProject }) => <span className={s.plate} data-tone={domain(artOf[p.field]).stratum} data-drawn={!p.images.length}>{p.images[0] ? <Picture id={p.images[0]} alt="" /> : <DomainArt id={artOf[p.field]} />}</span>

function Tile({ p }: { p: PortfolioProject }) {
  return <li><Go to={entryHref(p.id)} className={s.tile}><Plate p={p} /><span className={s.caption}><small className="data">{portfolioFields[p.field]}</small><strong>{p.name}</strong><span className={s.about}>{p.about || levels[p.difficulty].name}</span><span className={s.side}><Mark status={p.status} /><span>{nameOf(dayFor(p), { month: 'short', year: 'numeric' })}</span></span></span></Go></li>
}
function Row({ p }: { p: PortfolioProject }) {
  return <li><Go to={entryHref(p.id)} className={s.line}><Plate p={p} /><span><strong>{p.name}</strong><span className={s.about}>{p.about || levels[p.difficulty].name}</span></span><span className={s.side}><Mark status={p.status} /><span>{nameOf(dayFor(p))}</span></span></Go></li>
}

export function Component() {
  usePage('Project portfolio', [{ label: 'My learning', to: '/learning' }, { label: 'Portfolio' }], { href: '/learning/portfolio', title: 'Project portfolio', type: 'learning' })
  const { portfolio, put, profile } = useLearning(), { notes, projects: ticks } = useStore(), navigate = useNavigate(), [params, setParams] = useSearchParams()
  const at = (k: string) => params.get(k) ?? '', to = (k: string, v: string) => setParams((x) => { if (v) x.set(k, v); else x.delete(k); return x }, { replace: true, preventScrollReset: true })
  const view = at('view') === 'time' ? 'time' : 'shelves', filter = { field: at('field'), status: at('status'), technology: at('with') }, shown = useMemo(() => filtered(portfolio, filter), [portfolio, filter.field, filter.status, filter.technology])
  // The newest finished project with a picture leads. The others follow by category.
  const lead = [...shown].filter((p) => p.images.length).sort((a, b) => Number(b.status === 'done') - Number(a.status === 'done') || dayFor(b).localeCompare(dayFor(a)))[0], wall = [...(lead ? [lead] : []), ...fieldIds.flatMap((f) => shown.filter((p) => p.field === f && p !== lead).sort((a, b) => dayFor(b).localeCompare(dayFor(a))))]
  const words = useMemo(() => technologiesOf(portfolio), [portfolio]), narrowed = !!(filter.field || filter.status || filter.technology)
  const begun = builtIn.filter((p) => ticks[p.id]?.length && !portfolio.some((x) => x.project === p.id)).slice(0, 5)
  const keep = (id: string) => { const e = entryFrom(builtIn.find((p) => p.id === id)!); put('portfolio', e); navigate(entryHref(e.id), { viewTransition: true }) }
  const page = async () => { try { saveFile('portfolio.html', toPage(portfolio, { notes, name: profile.name, pictures: await picturesOf(portfolio) }), 'text/html') } catch { toast('The page could not be made. The text file still works.') } }
  const waiting = begun.length > 0 && <Section title="Begun, but not in your portfolio"><ul className={l.rows}>{begun.map((p) => <li key={p.id} className={l.row}><div><Go to={p.href}><strong>{p.title}</strong></Go><span>{p.summary}</span></div><Button onClick={() => keep(p.id)}>Add it</Button></li>)}</ul></Section>
  const head = <Head title="Project portfolio" actions={<ButtonLink variant="primary" to="/learning/portfolio/new"><Plus size={17} />Add a project</ButtonLink>}>What you built, how, and what it taught you. A lesson shows that you read something. A project shows that you can do it.</Head>
  if (!portfolio.length) return (
    <>
      {head}
      <div className={s.blank}>
        <Nothing title="Nothing here yet" action={<ButtonLink to="/engineering/projects">See projects with a guide</ButtonLink>}>Add something that you made, however small. Or open one of the {builtIn.length} projects with a guide and choose “Add to my portfolio” there.</Nothing>
        <ul>{easy.map((p) => <li key={p.id}><Go to={p.href} className={s.tile}><Plate p={entryFrom(p)} /><span className={s.caption}><strong>{p.title}</strong><span className={s.about}>{p.summary}</span><small className="data">about {hours(p.hours * 60)}</small></span></Go></li>)}</ul>
      </div>
      {waiting}
    </>
  )
  return (
    <>
      {head}
      <div className={s.filters}>
        <Segmented label="Arrange by" value={view} options={[{ value: 'shelves', label: 'By category' }, { value: 'time', label: 'By time' }]} onChange={(v) => to('view', v === 'time' ? 'time' : '')} />
        <Choice label="Category" value={filter.field} onValue={(v) => to('field', v)} options={[{ value: '', label: 'All categories' }, ...fieldIds.map((f) => ({ value: f as string, label: `${portfolioFields[f]} (${portfolio.filter((p) => p.field === f).length})` }))]} />
        <Choice label="Status" value={filter.status} onValue={(v) => to('status', v)} options={[{ value: '', label: 'Any status' }, ...stateIds.map((x) => ({ value: x as string, label: portfolioStates[x] }))]} />
        {words.length > 0 && <Choice label="Made with" value={words.find((w) => w.toLowerCase() === filter.technology.toLowerCase()) ?? ''} onValue={(v) => to('with', v)} options={[{ value: '', label: 'Anything' }, ...words.map((w) => ({ value: w, label: w }))]} />}
      </div>
      <p className="sr-only" role="status">{shown.length} of {portfolio.length} projects shown</p>
      {!shown.length && <Nothing title="No project fits" action={<Button onClick={() => setParams(view === 'time' ? { view } : {}, { replace: true, preventScrollReset: true })}>Show all</Button>}>None of your {portfolio.length} projects fits these filters.</Nothing>}
      {view === 'shelves'
        ? <ul className={s.wall} data-lead={!!lead}>{wall.map((p) => <Tile key={p.id} p={p} />)}</ul>
        : timeline(shown).map((y) => <section key={y.year} className={s.year}><h2>{y.year}</h2><div>{y.months.map((m) => <div key={m.month} className={s.month}><h3>{m.name}</h3><ul>{m.projects.map((p) => <Row key={p.id} p={p} />)}</ul></div>)}</div></section>)}
      {!narrowed && waiting}
      <Section title="Take it with you">
        <p className="muted small" style={{ maxWidth: '64ch', marginBottom: 'var(--s4)' }}>Both files hold all {portfolio.length === 1 ? 'of it' : `${portfolio.length} projects`}, whatever is filtered above. The page is a single file with the pictures inside. Any browser opens it, and can print it or save it as a PDF.</p>
        <div className={l.actions}><Button onClick={() => void page()}><Printer size={16} strokeWidth={1.75} />Printable page</Button><Button onClick={() => saveFile('portfolio.md', allMarkdown(portfolio, notes, profile.name), 'text/markdown')}><Download size={16} strokeWidth={1.75} />Text as Markdown</Button></div>
      </Section>
    </>
  )
}
