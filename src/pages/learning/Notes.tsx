import { useEffect, useMemo, useState } from 'react'
import { FileDown, FolderPen, Images, Pin, Plus } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { deleteUnused, listPictures } from '@/learning/images'
import { cleanFolder, excerpt, findNotes, foldersOf, isKind, kindList, linksOf, moveFolder, noteKinds, tagsOf, titleOf, toFiles, toOneFile, usedPictures, type NoteSort } from '@/learning/notes'
import { saveFile } from '@/learning/portfolio'
import { dayOf } from '@/learning/days'
import { useLearning } from '@/learning/store'
import { timeAgo, usePage } from '@/lib/hooks'
import { useStore, type Item, type Note, type NoteKind } from '@/lib/store'
import { Dialog, Empty, toast } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { pageAt } from '@/components/learning/LinkPicker'
import { Choice, Confirm, Field, Head } from '@/components/learning/parts'
import { NoteEditor, picturesFor, type View } from './NoteEditor'
import l from './learning.module.css'
import s from './notes.module.css'

const sorts: { value: NoteSort; label: string }[] = [{ value: 'updated', label: 'Last changed' }, { value: 'created', label: 'Newest' }, { value: 'title', label: 'Title' }]
const STEP = 100

export function Component() {
  const { notes, history, bookmarks } = useStore(), [params, setParams] = useSearchParams(), [view, setView] = useState<View>()
  const id = params.get('note'), wish = params.get('new'), about = params.get('about') ?? '', stored = notes.find((n) => n.id === id), kind: NoteKind = isKind(wish) ? wish : 'quick'
  const page: Item | undefined = useMemo(() => (about ? (pageAt(about) ?? [...notes.flatMap(linksOf), ...history, ...bookmarks].find((x) => x.href === about)) : undefined), [about, notes, history, bookmarks])
  usePage(stored ? titleOf(stored) : 'Notes', [{ label: 'My learning', to: '/learning' }, stored || wish !== null ? { label: 'Notes', to: '/learning/notes' } : { label: 'Notes' }, ...(stored ? [{ label: titleOf(stored) }] : wish !== null ? [{ label: 'New note' }] : [])])
  const change = (set: Record<string, string | undefined>, replace = true) => setParams((p) => { const n = new URLSearchParams(p); for (const [k, v] of Object.entries(set)) if (v) n.set(k, v); else n.delete(k); return n }, { replace, preventScrollReset: replace })
  // A link such as ?new=formula gets its id here. Once the note is kept, the wish is fulfilled and leaves the address.
  useEffect(() => { if (wish !== null && !id) change({ note: crypto.randomUUID() }); else if (wish !== null && stored) change({ new: undefined }) }, [wish, id, !!stored])
  const [born] = useState(() => Date.now())

  if (wish !== null && !id) return null
  if (id && (stored || wish !== null)) {
    const note: Note = stored ?? { id, title: '', kind, body: '', created: born, updated: born, folder: cleanFolder(params.get('folder') ?? ''), tags: [], links: [], images: [], ...(page ? { about: { href: page.href, title: page.title, type: page.type } } : {}) }
    return <NoteEditor key={id} note={note} fresh={!stored} notes={notes} view={view} onView={setView} onKind={(k) => change({ new: k })} onBack={() => change({ note: undefined, new: undefined }, false)} />
  }
  if (id) return <><Head title="Notes" /><Empty title="This note is not here" action={<Button onClick={() => change({ note: undefined })}>All notes</Button>}>It was deleted, or it was written in another browser. A backup of that browser can bring it over.</Empty></>
  return <Shelf notes={notes} params={params} change={change} about={about} page={page} />
}

function Shelf({ notes, params, change, about, page }: { notes: Note[]; params: URLSearchParams; change: (set: Record<string, string | undefined>, replace?: boolean) => void; about: string; page?: Item }) {
  const query = params.get('q') ?? '', kind = isKind(params.get('kind')) ? (params.get('kind') as NoteKind) : undefined, folder = params.get('folder') ?? '', tag = params.get('tag') ?? '', sort = sorts.find((x) => x.value === params.get('sort'))?.value ?? 'updated'
  const [text, setText] = useState(query), [most, setMost] = useState(STEP), [dialog, setDialog] = useState<'export' | 'folder' | 'pictures'>()
  const folders = useMemo(() => foldersOf(notes), [notes]), tags = useMemo(() => tagsOf(notes), [notes]), found = useMemo(() => findNotes(notes, { query, kind, folder, tag, about, sort }), [notes, query, kind, folder, tag, about, sort])
  const add = (k: NoteKind = 'quick') => change({ new: k, note: crypto.randomUUID() }, false), filtered = !!(query || kind || folder || tag || about)
  const open = (id: string) => { const p = new URLSearchParams(params); p.set('note', id); return `?${p}` }, clear = () => { setText(''); change({ q: undefined, kind: undefined, folder: undefined, tag: undefined, about: undefined }) }

  if (!notes.length && !about) return (
    <>
      <Head title="Notes">What you wrote in your own words stays longer. Notes are kept in this browser, and nowhere else.</Head>
      <Empty title="No notes yet" action={<Button variant="primary" onClick={() => add()}><Plus size={17} aria-hidden />Write the first one</Button>}>Begin with one thought, or with a template for a formula, a fault that you found, or a project. The notebook button at the top of every page writes a note about that page.</Empty>
      <div className={l.chips}>{kindList.filter((k) => k !== 'quick').map((k) => <button key={k} type="button" className={l.chip} title={noteKinds[k].about} onClick={() => add(k)}>{noteKinds[k].name}</button>)}</div>
    </>
  )
  return (
    <>
      <Head title="Notes" actions={<><Button variant="primary" onClick={() => add()}><Plus size={17} aria-hidden />New note</Button><Button variant="quiet" disabled={!found.length} onClick={() => setDialog('export')}><FileDown size={17} strokeWidth={1.75} aria-hidden />Export</Button><Button variant="quiet" onClick={() => setDialog('pictures')}><Images size={17} strokeWidth={1.75} aria-hidden />Pictures</Button></>} />
      {about && <p className={s.about}>Notes about {page ? <Go to={page.href} className="link">{page.title}</Go> : 'one page'}. <button type="button" className="link" onClick={() => change({ about: undefined })}>Show all notes</button></p>}
      <div className={s.filters}>
        <Field label="Search" type="search" value={text} onChange={(e) => { setText(e.target.value); setMost(STEP); change({ q: e.target.value }) }} />
        <Choice label="Kind" value={kind ?? ''} options={[{ value: '', label: 'Every kind' }, ...kindList.map((k) => ({ value: k as string, label: noteKinds[k].name }))]} onValue={(k) => change({ kind: k })} />
        <Choice label="Order" value={sort} options={sorts} onValue={(x) => change({ sort: x === 'updated' ? undefined : x })} />
      </div>
      {tags.length > 0 && <div className={`${l.chips} ${s.tags}`} role="group" aria-label="Tags">{[...tags.slice(0, 14), ...tags.slice(14).filter((t) => t.tag === tag)].map((t) => <button key={t.tag} type="button" className={l.chip} aria-pressed={t.tag === tag} onClick={() => change({ tag: t.tag === tag ? undefined : t.tag })}>{t.tag}<small>{t.count}</small></button>)}</div>}
      <div className={s.shelf} data-folders={folders.length > 0}>
        {folders.length > 0 && (
          <nav aria-label="Folders">
            <ul className={s.folders}>
              <li><button type="button" aria-pressed={!folder} onClick={() => change({ folder: undefined })}>All folders<small>{notes.length}</small></button></li>
              {folders.map((f) => <li key={f.path} style={{ paddingLeft: `${f.depth * 14}px` }}><button type="button" aria-pressed={f.path === folder} onClick={() => change({ folder: f.path })}><span>{f.name}</span><small>{f.count}</small></button></li>)}
            </ul>
            {folder && <Button variant="quiet" onClick={() => setDialog('folder')}><FolderPen size={16} strokeWidth={1.75} aria-hidden />Rename or move</Button>}
          </nav>
        )}
        <div>
          <p className={s.count} role="status">{found.length === 1 ? 'One note' : `${found.length} notes`}{filtered && <> found. <button type="button" className="link" onClick={clear}>Clear the filters</button></>}</p>
          <ul className={l.rows}>{found.slice(0, most).map((n) => (
            <li key={n.id}><Go to={open(n.id)} className={s.item}>
              <strong>{n.pinned && <Pin size={14} strokeWidth={1.75} aria-label="Pinned" />}{titleOf(n)}</strong>
              {excerpt(n) && <p>{excerpt(n)}</p>}
              <span>{[noteKinds[n.kind].name, n.folder, n.about?.title, n.tags.map((t) => `#${t}`).join(' '), timeAgo(n.updated)].filter(Boolean).join(' · ')}</span>
            </Go></li>
          ))}</ul>
          {found.length > most && <div className={l.actions} style={{ marginTop: 'var(--s4)' }}><Button onClick={() => setMost(most + STEP)}>Show more</Button></div>}
          {!found.length && <p className={s.none}>{about && !query && !kind && !folder && !tag ? 'No note about this page yet. A new note will be connected to it.' : 'No note fits. A shorter word, or fewer filters, may find it.'}</p>}
        </div>
      </div>
      <Dialog title="Export notes" open={dialog === 'export'} onClose={() => setDialog(undefined)}><Export notes={found} filtered={filtered} onDone={() => setDialog(undefined)} /></Dialog>
      <Dialog title="Rename or move a folder" open={dialog === 'folder'} onClose={() => setDialog(undefined)}><Rename notes={notes} from={folder} onDone={(to) => { setDialog(undefined); if (to !== undefined) change({ folder: to }) }} /></Dialog>
      <Dialog title="Pictures" open={dialog === 'pictures'} onClose={() => setDialog(undefined)}><Pictures notes={notes} /></Dialog>
    </>
  )
}

function Export({ notes, filtered, onDone }: { notes: Note[]; filtered: boolean; onDone: () => void }) {
  const [inside, setInside] = useState(true), [busy, setBusy] = useState(false)
  const go = async (one: boolean) => { setBusy(true); const pictures = inside ? await picturesFor(notes) : new Map<string, string>(), name = `notes-${dayOf()}`; if (one) saveFile(`${name}.md`, toOneFile(notes, pictures), 'text/markdown'); else saveFile(`${name}.json`, toFiles(notes, pictures), 'application/json'); setBusy(false); onDone() }
  return (
    <div className={l.form}>
      <p className="muted">{notes.length === 1 ? 'One note' : `${notes.length} notes`}{filtered ? ', those that fit the filters now.' : ', all of them.'} To move everything to another browser, use the backup under <Go to="/learning/data" className="link">Your data</Go>.</p>
      <Switch label="Put pictures inside the file" checked={inside} onChange={setInside} />
      <div className={l.formEnd}><Button disabled={busy} onClick={() => void go(false)}>Separate files, in one JSON</Button><Button variant="primary" disabled={busy} onClick={() => void go(true)}>One Markdown file</Button></div>
    </div>
  )
}

function Rename({ notes, from, onDone }: { notes: Note[]; from: string; onDone: (to?: string) => void }) {
  const [to, setTo] = useState(from), clean = cleanFolder(to), inside = clean.startsWith(`${from}/`), there = clean !== from && foldersOf(notes).some((f) => f.path === clean)
  const save = () => {
    const before = new Map(notes.map((n) => [n.id, n.folder])), put = (f: (n: Note) => string) => useStore.setState((x) => ({ notes: x.notes.map((n) => { const next = f(n); return next === n.folder ? n : { ...n, folder: next } }) }))
    const after = new Map(moveFolder(notes, from, clean).map((n) => [n.id, n.folder])); put((n) => after.get(n.id) ?? n.folder)
    onDone(clean); toast(clean ? `Folder is now ${clean}` : 'Folder removed, its notes stay', { label: 'Undo', run: () => { put((n) => before.get(n.id) ?? n.folder); onDone(from) } })
  }
  return (
    <form className={l.form} onSubmit={(e) => { e.preventDefault(); if (clean !== from && !inside) save() }}>
      <Field label="Name and place" autoFocus value={to} onChange={(e) => setTo(e.target.value)} hint="Work/Boards puts Boards inside Work. Leave it empty to remove the folder and keep its notes." error={inside ? 'A folder cannot move into itself.' : undefined} />
      {there && <p className="muted small">This folder exists. Its notes and these will lie together.</p>}
      <div className={l.formEnd}><Button variant="quiet" onClick={() => onDone()}>Cancel</Button><Button variant="primary" type="submit" disabled={clean === from || inside}>Save</Button></div>
    </form>
  )
}

function Pictures({ notes }: { notes: Note[] }) {
  const portfolio = useLearning((x) => x.portfolio), used = useMemo(() => usedPictures(notes, portfolio), [notes, portfolio])
  const [all, setAll] = useState<{ id: string; size: number }[]>(), [failed, setFailed] = useState(false), [asking, setAsking] = useState(false), [turn, setTurn] = useState(0)
  useEffect(() => { let live = true; listPictures().then((x) => { if (live) setAll(x.map(({ id, size }) => ({ id, size }))) }, () => { if (live) setFailed(true) }); return () => { live = false } }, [turn])
  // The state before a copy was opened can come back, and then needs its pictures.
  const [kept, setKept] = useState<Set<string>>()
  useEffect(() => { let live = true; import('@/learning/keep').then((m) => m.lastCopy()).then((c) => { if (live) setKept(new Set(c ? usedPictures(c.data.main.notes, c.data.learning.portfolio) : [])) }, () => { if (live) setFailed(true) }); return () => { live = false } }, [turn])
  if (failed) return <p className="muted">This browser does not give access to its picture store. A private window often does not.</p>
  if (!all || !kept) return <p className="muted" role="status">Counting</p>
  const mb = (n: number) => `${(n / 1048576).toLocaleString('en-GB', { maximumFractionDigits: 1 })} MB`, spare = all.filter((x) => !used.has(x.id) && !kept.has(x.id)), sum = (x: { size: number }[]) => x.reduce((n, y) => n + y.size, 0)
  return (
    <div className={l.form}>
      <p>{all.length === 1 ? 'One picture is' : `${all.length} pictures are`} kept in this browser, {mb(sum(all))} together.</p>
      <p className="muted">{spare.length ? `${spare.length === 1 ? 'One of them is' : `${spare.length} of them are`} in no note and no project any more.` : 'Each of them is used in a note or a project, or belongs to the state that you can go back to under “Your data”.'}</p>
      {spare.length > 0 && <div className={l.formEnd}><Button onClick={() => setAsking(true)}>Remove what is unused</Button></div>}
      <Confirm title="Remove unused pictures" open={asking} action="Remove" onClose={() => setAsking(false)} onYes={() => { deleteUnused(new Set([...used, ...kept])).then((n) => { toast(n === 1 ? 'One picture removed' : `${n} pictures removed`); setTurn(turn + 1) }, () => toast('The pictures could not be removed.')) }}>{spare.length === 1 ? 'One picture' : `${spare.length} pictures`} of {mb(sum(spare))} will be deleted from this browser. This cannot be undone.</Confirm>
    </div>
  )
}
