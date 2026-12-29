import { useMemo, useState } from 'react'
import { Download, ExternalLink, NotebookPen, Pencil, Printer, Trash2 } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { getLesson, levels } from '@/content'
import { getBuiltIn } from '@/learning/catalogue'
import { nameOf } from '@/learning/days'
import { emptyEntry, entryHref, fileName, finish, notesOf, portfolioFields, saveFile, technologiesOf, toMarkdown, toPage } from '@/learning/portfolio'
import { picturesOf } from '@/learning/portfolio-pictures'
import { isLink } from '@/learning/read'
import { useRecords } from '@/learning/records'
import { getSkill, skillLevel, skillLevels } from '@/learning/skills'
import { useLearning } from '@/learning/store'
import type { PortfolioProject } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { useStore, type Item, type Note } from '@/lib/store'
import { Choice, Head, Section } from '@/components/learning/parts'
import { Picture } from '@/components/learning/Picture'
import { toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Markdown } from '@/components/learning/markdown'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import { Mark, Plate } from './Portfolio'
import { PortfolioForm } from './PortfolioForm'
import l from './learning.module.css'
import s from './portfolio.module.css'

const crumbs = (label: string) => [{ label: 'My learning', to: '/learning' }, { label: 'Portfolio', to: '/learning/portfolio' }, { label }]
const long = (d: string) => nameOf(d, { day: 'numeric', month: 'long', year: 'numeric' }), noteName = (n: Note) => n.title || n.body.trim().split('\n')[0].slice(0, 80) || 'A note without text'

/** Notes that were written about this entry, and a way to connect others. */
function Notes({ p }: { p: PortfolioProject }) {
  const { notes, saveNote } = useStore(), navigate = useNavigate(), [pick, setPick] = useState(''), me: Item = { href: entryHref(p.id), title: p.name, type: 'project' }
  const mine = notesOf(p, notes), rest = notes.filter((n) => !mine.includes(n)), chosen = rest.find((n) => n.id === pick)
  const connect = () => { if (chosen) { saveNote({ id: chosen.id, links: [...chosen.links, me] }); setPick('') } }
  const part = (n: Note) => { const { about, links } = n; saveNote({ id: n.id, about: about?.href === me.href ? undefined : about, links: links.filter((x) => x.href !== me.href) }); toast('Note disconnected', { label: 'Undo', run: () => saveNote({ id: n.id, about, links }) }) }
  const write = () => navigate(`/learning/notes?note=${saveNote({ kind: 'project', about: me })}`, { viewTransition: true })
  return (
    <Section title="Notes" actions={<Button onClick={write}><NotebookPen size={16} strokeWidth={1.75} />Write a note</Button>}>
      {mine.length ? <ul className={l.rows}>{mine.map((n) => <li key={n.id} className={l.row}><Go to={`/learning/notes?note=${n.id}`}><strong>{noteName(n)}</strong></Go><Button variant="quiet" onClick={() => part(n)} aria-label={`Disconnect ${noteName(n)}`}>Disconnect</Button></li>)}</ul> : <p className="muted">No note is connected to this project yet.</p>}
      {rest.length > 0 && <div className={s.connect}><Choice label="Connect a note that you have" value={chosen ? pick : ''} onValue={setPick} options={[{ value: '', label: 'Choose a note' }, ...rest.map((n) => ({ value: n.id, label: noteName(n) }))]} /><Button disabled={!chosen} onClick={connect}>Connect</Button></div>}
    </Section>
  )
}

function Entry({ p, onEdit }: { p: PortfolioProject; onEdit: () => void }) {
  usePage(p.name, crumbs(p.name), { href: entryHref(p.id), title: p.name, type: 'project' })
  const r = useRecords(), { put, drop, profile } = useLearning(), navigate = useNavigate(), b = p.project ? getBuiltIn(p.project) : undefined
  const remove = () => { const gone = drop('portfolio', p.id); navigate('/learning/portfolio', { viewTransition: true }); if (gone) toast('Project removed', { label: 'Undo', run: () => put('portfolio', gone) }) }
  const page = async () => { try { saveFile(fileName(p.name, 'html'), toPage([p], { notes: r.notes, name: profile.name, pictures: await picturesOf([p]) }), 'text/html') } catch { toast('The page could not be made. The text file still works.') } }
  const done = () => { put('portfolio', finish(p)); toast('Marked as finished', { label: 'Undo', run: () => put('portfolio', p) }) }
  const facts: [string, string | undefined][] = [['Category', portfolioFields[p.field]], ['Difficulty', levels[p.difficulty].name], ['Started', p.started && long(p.started)], ['Finished', p.status === 'done' && p.finished ? long(p.finished) : undefined], ['Technologies', p.technologies.join(', ')], ['Hardware', p.hardware.join(', ')], ['Software', p.software.join(', ')]]
  const texts = ([['Objectives', p.objectives], ['Build notes', p.notes], ['Challenges', p.challenges], ['Results', p.results]] as const).filter(([, t]) => t.trim()), read = p.lessons.flatMap((id) => getLesson(id) ?? []), shows = p.skills.flatMap((id) => getSkill(id) ?? [])
  return (
    <article>
      <header className={s.hero}>
        <div>
          <Mark status={p.status} />
          <h1 className={s.name}>{p.name}</h1>
          {p.about ? <p className={`lead ${s.pre}`}>{p.about}</p> : <p className="muted">No description yet. Two or three sentences for somebody who has never seen it are enough.</p>}
          {b && <p>Built after the guide <Go className="link" to={b.href}>{b.title}</Go>.</p>}
          <div className={l.actions}><Button variant="primary" onClick={onEdit}><Pencil size={16} strokeWidth={1.75} />Edit</Button>{p.status !== 'done' && <Button onClick={done}>Mark as finished</Button>}<Button variant="quiet" onClick={remove}><Trash2 size={16} strokeWidth={1.75} />Remove</Button></div>
        </div>
        {p.images[0] ? <Picture id={p.images[0]} alt={`Picture 1 of ${p.name}`} /> : <Plate p={p} />}
      </header>
      <div className={s.story}>
        <div>
          {texts.map(([t, x]) => <Section key={t} title={t}><div className={s.text}><Markdown text={x} /></div></Section>)}
          {p.images.length > 1 && <Section title="More pictures"><div className={s.pictures}>{p.images.slice(1).map((id, i) => <Picture key={id} id={id} alt={`Picture ${i + 2} of ${p.name}`} />)}</div></Section>}
          <Notes p={p} />
        </div>
        <aside>
          <Section title="In short"><dl className={s.facts}>{facts.filter(([, v]) => v).map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl></Section>
          {p.links.length > 0 && <Section title="Documentation"><ul className={s.links}>{p.links.filter((x) => isLink(x.url)).map((x, i) => <li key={i}><a className="link" href={x.url} target="_blank" rel="noopener noreferrer">{x.label}<ExternalLink size={14} aria-hidden style={{ marginLeft: 6 }} /><span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul></Section>}
          {shows.length > 0 && <Section title={p.status === 'done' ? 'Skills it shows' : 'Skills it will show once it is finished'}><ul className={s.tied}>{shows.map((k) => <li key={k.id}><Go to={`/learning/skills#${k.id}`}><strong>{k.name}</strong><span>{skillLevels[skillLevel(k.id, r)].name}</span></Go></li>)}</ul></Section>}
          {read.length > 0 && <Section title="Lessons behind it"><ul className={s.tied}>{read.map((x) => <li key={x.id}><Go to={`/learn/${x.id}`}><strong>{x.title}</strong><span>{r.lessons[x.id]?.done ? 'Completed' : r.lessons[x.id] ? 'In progress' : 'Not started'}</span></Go></li>)}</ul></Section>}
          <Section title="Take it with you"><p className="muted small" style={{ marginBottom: 'var(--s4)' }}>The page is a single file with the pictures inside. Any browser opens it, and can print it or save it as a PDF.</p><div className={l.actions}><Button onClick={() => void page()}><Printer size={16} strokeWidth={1.75} />Printable page</Button><Button onClick={() => saveFile(fileName(p.name, 'md'), toMarkdown(p, r.notes), 'text/markdown')}><Download size={16} strokeWidth={1.75} />Text as Markdown</Button></div></Section>
        </aside>
      </div>
    </article>
  )
}
function New() {
  usePage('New project', crumbs('New project'))
  const { portfolio, put } = useLearning(), navigate = useNavigate(), start = useMemo(emptyEntry, []), words = useMemo(() => technologiesOf(portfolio), [portfolio])
  return <><Head title="A new project">Only the name is needed. Everything else can wait until you know it.</Head><PortfolioForm start={start} fresh words={words} onCancel={() => navigate('/learning/portfolio')} onSave={(p) => { put('portfolio', p); toast('Added to your portfolio'); navigate(entryHref(p.id), { replace: true, viewTransition: true }) }} /></>
}
function Edit({ p, onDone }: { p: PortfolioProject; onDone: () => void }) {
  usePage(`Edit ${p.name}`, crumbs(p.name))
  const { portfolio, put } = useLearning(), words = useMemo(() => technologiesOf(portfolio), [portfolio]), [start] = useState(p)
  return <><Head title={<span className={s.name}>Edit {p.name}</span>} /><PortfolioForm start={start} fresh={false} words={words} onCancel={onDone} onSave={(x) => { put('portfolio', x); toast('Saved'); onDone() }} /></>
}
export function Component() {
  const { id = '' } = useParams(), [params, setParams] = useSearchParams(), p = useLearning((x) => x.portfolio.find((y) => y.id === id))
  if (id === 'new') return <New />
  if (!p) return <NotFound />
  return params.has('edit') ? <Edit key={id} p={p} onDone={() => setParams({}, { replace: true })} /> : <Entry key={id} p={p} onEdit={() => setParams({ edit: '1' })} />
}
