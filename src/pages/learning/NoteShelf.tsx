import { useMemo, useState } from 'react'
import { FileDown, FolderPen, Images, Pencil, Pin, Plus } from 'lucide-react'
import { excerpt, findNotes, foldersOf, isKind, kindList, noteKinds, tagsOf, titleOf, type NoteSort } from '@/learning/notes'
import { timeAgo, useMedia } from '@/lib/hooks'
import type { Item, Note, NoteKind } from '@/lib/store'
import { Dialog } from '@/components/ui/blocks'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Markdown } from '@/components/learning/markdown'
import { Choice, Field, Head } from '@/components/learning/parts'
import { Export, Pictures, Rename } from './NoteDialogs'
import s from './notes.module.css'

const sorts: { value: NoteSort; label: string }[] = [{ value: 'updated', label: 'Last changed' }, { value: 'created', label: 'Newest' }, { value: 'title', label: 'Title' }]
const STEP = 100

/** The desk without a note: folders, the list, and the first note of the list to read. With `current` only the list is left, beside the note. */
export function Shelf({ notes, params, change, about, page, current }: { notes: Note[]; params: URLSearchParams; change: (set: Record<string, string | undefined>, replace?: boolean) => void; about: string; page?: Item; current?: string }) {
  const query = params.get('q') ?? '', kind = isKind(params.get('kind')) ? (params.get('kind') as NoteKind) : undefined, folder = params.get('folder') ?? '', tag = params.get('tag') ?? '', sort = sorts.find((x) => x.value === params.get('sort'))?.value ?? 'updated'
  const [text, setText] = useState(query), [most, setMost] = useState(STEP), [dialog, setDialog] = useState<'export' | 'folder' | 'pictures'>(), wide = useMedia('(min-width: 1240px)')
  const folders = useMemo(() => foldersOf(notes), [notes]), tags = useMemo(() => tagsOf(notes), [notes]), found = useMemo(() => findNotes(notes, { query, kind, folder, tag, about, sort }), [notes, query, kind, folder, tag, about, sort])
  const add = (k: NoteKind = 'quick') => change({ new: k, note: crypto.randomUUID() }, false), filtered = !!(query || kind || folder || tag || about)
  const open = (id: string) => { const p = new URLSearchParams(params); p.delete('new'); p.set('note', id); return `?${p}` }, clear = () => { setText(''); change({ q: undefined, kind: undefined, folder: undefined, tag: undefined, about: undefined }) }

  if (!notes.length && !about) return current ? null : (
    <>
      <Head title="Notes">What you wrote in your own words stays longer. Notes are kept in this browser, and nowhere else.</Head>
      <div className={s.blank}>
        <button type="button" className={s.page} onClick={() => add()}><span className="voice">One thought is enough to begin.</span><b><Plus size={18} aria-hidden />Write the first one</b></button>
        <div><h2>Or begin with a template</h2><ul>{kindList.filter((k) => k !== 'quick').map((k) => <li key={k}><button type="button" onClick={() => add(k)}><strong>{noteKinds[k].name}</strong><span>{noteKinds[k].about}</span></button></li>)}</ul><p>The notebook button at the top of every page writes a note about that page.</p></div>
      </div>
    </>
  )
  const search = <Field label="Search" type="search" value={text} onChange={(e) => { setText(e.target.value); setMost(STEP); change({ q: e.target.value }) }} />
  const list = (
    <div className={s.list}>
      <p className={s.count} role="status">{found.length === 1 ? 'One note' : `${found.length} notes`}{filtered && <> found. <button type="button" className="link" onClick={clear}>Clear the filters</button></>}</p>
      <ul>{found.slice(0, most).map((n) => (
        <li key={n.id}><Go to={open(n.id)} className={s.item} aria-current={n.id === current ? 'true' : undefined}>
          <strong>{n.pinned && <Pin size={14} strokeWidth={1.75} aria-label="Pinned" />}{titleOf(n)}</strong>
          {excerpt(n) && <p>{excerpt(n)}</p>}
          <span>{[noteKinds[n.kind].name, n.folder, n.about?.title, n.tags.map((t) => `#${t}`).join(' '), timeAgo(n.updated)].filter(Boolean).join(' · ')}</span>
        </Go></li>
      ))}</ul>
      {found.length > most && <Button onClick={() => setMost(most + STEP)}>Show more</Button>}
      {!found.length && <p className={s.none}>{about && !query && !kind && !folder && !tag ? 'No note about this page yet. A new note will be connected to it.' : 'No note fits. A shorter word, or fewer filters, may find it.'}</p>}
    </div>
  )
  if (current) return <nav className={s.beside} aria-label="Notes"><div className={s.find}>{search}<IconButton label="New note" onClick={() => add()}><Plus size={19} /></IconButton></div>{list}</nav>
  const first = wide ? found[0] : undefined
  return (
    <>
      <Head title="Notes" actions={<><Button variant="quiet" disabled={!found.length} onClick={() => setDialog('export')}><FileDown size={17} strokeWidth={1.75} aria-hidden />Export</Button><Button variant="quiet" onClick={() => setDialog('pictures')}><Images size={17} strokeWidth={1.75} aria-hidden />Pictures</Button><Button variant="primary" onClick={() => add()}><Plus size={17} aria-hidden />New note</Button></>} />
      {about && <p className={s.about}>Notes about {page ? <Go to={page.href} className="link">{page.title}</Go> : 'one page'}. <button type="button" className="link" onClick={() => change({ about: undefined })}>Show all notes</button></p>}
      <div className={s.shelf} data-read={!!first}>
        <div className={s.order}>
          {search}
          {folders.length > 0 && <nav aria-label="Folders">
            <ul className={s.folders}>
              <li><button type="button" aria-pressed={!folder} onClick={() => change({ folder: undefined })}>All folders<small>{notes.length}</small></button></li>
              {folders.map((f) => <li key={f.path} style={{ paddingLeft: `${f.depth * 14}px` }}><button type="button" aria-pressed={f.path === folder} onClick={() => change({ folder: f.path })}><span>{f.name}</span><small>{f.count}</small></button></li>)}
            </ul>
            {folder && <Button variant="quiet" onClick={() => setDialog('folder')}><FolderPen size={16} strokeWidth={1.75} aria-hidden />Rename or move</Button>}
          </nav>}
          {tags.length > 0 && <div className={s.tags} role="group" aria-label="Tags">{[...tags.slice(0, 14), ...tags.slice(14).filter((t) => t.tag === tag)].map((t) => <button key={t.tag} type="button" aria-pressed={t.tag === tag} onClick={() => change({ tag: t.tag === tag ? undefined : t.tag })}>#{t.tag}<small>{t.count}</small></button>)}</div>}
          <div className={s.selects}>
            <Choice label="Kind" value={kind ?? ''} options={[{ value: '', label: 'Every kind' }, ...kindList.map((k) => ({ value: k as string, label: noteKinds[k].name }))]} onValue={(k) => change({ kind: k })} />
            <Choice label="Order" value={sort} options={sorts} onValue={(x) => change({ sort: x === 'updated' ? undefined : x })} />
          </div>
        </div>
        {list}
        {first && (
          <article className={s.reading} aria-label={`To read: ${titleOf(first)}`}>
            <div><p className="data">{[noteKinds[first.kind].name, timeAgo(first.updated)].join(', ')}</p><ButtonLink to={open(first.id)}><Pencil size={15} strokeWidth={1.75} aria-hidden />Write on</ButtonLink></div>
            <h2>{titleOf(first)}</h2>
            {first.about && <p className="small muted">Written on <Go to={first.about.href} className="link">{first.about.title}</Go></p>}
            <Markdown text={first.body} />
          </article>
        )}
      </div>
      <Dialog title="Export notes" open={dialog === 'export'} onClose={() => setDialog(undefined)}><Export notes={found} filtered={filtered} onDone={() => setDialog(undefined)} /></Dialog>
      <Dialog title="Rename or move a folder" open={dialog === 'folder'} onClose={() => setDialog(undefined)}><Rename notes={notes} from={folder} onDone={(to) => { setDialog(undefined); if (to !== undefined) change({ folder: to }) }} /></Dialog>
      <Dialog title="Pictures" open={dialog === 'pictures'} onClose={() => setDialog(undefined)}><Pictures notes={notes} /></Dialog>
    </>
  )
}
