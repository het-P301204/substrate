import { useCallback, useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Bold, ChartNetwork, Code, FileDown, Heading, ImagePlus, Link2, List, ListTodo, Pin, Printer, Sigma, Table2, Trash2, X } from 'lucide-react'
import { accepted, pictureData } from '@/learning/images'
import { picturesIn, tick } from '@/learning/markdown'
import { cleanFolder, fileNames, kindList, linkedFrom, linksOf, noteHref, noteKinds, titleOf, toMarkdown } from '@/learning/notes'
import { saveFile } from '@/learning/portfolio'
import { useUnsaved } from '@/labs/persistence/storage'
import { LONGEST_NOTE } from '@/learning/read'
import { timeAgo, useMedia } from '@/lib/hooks'
import { useStore, type Item, type Note, type NoteKind } from '@/lib/store'
import { Dialog, toast } from '@/components/ui/blocks'
import { Button, IconButton, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { LinkPicker, typeName } from '@/components/learning/LinkPicker'
import { Markdown } from '@/components/learning/markdown'
import { Choice, Field, Section, Words } from '@/components/learning/parts'
import { filesOf, keepPictures } from '@/components/learning/PicturePicker'
import l from './learning.module.css'
import s from './notes.module.css'

export type View = 'write' | 'both' | 'read'
/** Pictures of some texts, ready to go into a file. */
export async function picturesFor(notes: Note[]): Promise<Map<string, string>> { const out = new Map<string, string>(); for (const id of new Set(notes.flatMap((n) => picturesIn(n.body)))) { const d = await pictureData(id); if (d) out.set(id, d) } return out }

/** `fresh`: not kept yet. It is kept with the first word, so that an empty note leaves nothing behind. */
export function NoteEditor({ note, fresh, notes, view, onView, onKind, onBack }: { note: Note; fresh: boolean; notes: Note[]; view?: View; onView: (v: View) => void; onKind: (k: NoteKind) => void; onBack: () => void }) {
  const { saveNote, deleteNote } = useStore(), wide = useMedia('(min-width: 1180px)')
  const [title, setTitle] = useState(note.title), [body, setBody] = useState(note.body), [shown, setShown] = useState(note.body), [state, setState] = useState<'saved' | 'waiting'>('saved'), unsaved = useUnsaved((x) => x.names.includes('substrate'))
  const [folder, setFolder] = useState(note.folder), [picking, setPicking] = useState<'link' | 'text'>(), [printing, setPrinting] = useState(false), [over, setOver] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null), file = useRef<HTMLInputElement>(null), timer = useRef(0), dirty = useRef<{ title?: string; body?: string }>({}), gone = useRef(false), at = useRef(note), list = useId()
  at.current = note
  const mode: View = view === 'both' && !wide ? 'write' : (view ?? (wide ? 'both' : note.body ? 'read' : 'write'))

  const keep = useCallback((change: Partial<Note>) => {
    if (gone.current) return
    const n = at.current, known = useStore.getState().notes.some((x) => x.id === n.id)
    // A browser without room keeps it in memory only. `unsaved` says so.
    saveNote({ ...(known ? {} : { kind: n.kind, about: n.about, folder: n.folder }), ...change, id: n.id, ...(change.body !== undefined ? { images: picturesIn(change.body) } : {}) }); setState('saved')
  }, [saveNote])
  const flush = useCallback(() => { clearTimeout(timer.current); const d = dirty.current; dirty.current = {}; if (Object.keys(d).length) keep(d) }, [keep])
  const later = (change: { title?: string; body?: string }) => { dirty.current = { ...dirty.current, ...change }; setState('waiting'); clearTimeout(timer.current); timer.current = window.setTimeout(flush, 500) }
  const write = (text: string) => { const next = text.slice(0, LONGEST_NOTE); if (next.length < text.length) toast('A note ends at one million characters. Begin another one.'); setBody(next); later({ body: next }) }
  useEffect(() => { const hide = () => { if (document.visibilityState === 'hidden') flush() }; addEventListener('pagehide', flush); document.addEventListener('visibilitychange', hide); return () => { removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', hide); flush() } }, [flush])
  // Changed somewhere else, for example in another tab: shown here unless something is being written.
  useEffect(() => { if (dirty.current.body === undefined) setBody(note.body); if (dirty.current.title === undefined) setTitle(note.title) }, [note.body, note.title])
  useEffect(() => { setFolder(note.folder) }, [note.folder])
  // The reading side follows a moment later, so that formulas and diagrams are not drawn for every letter.
  useEffect(() => { const t = setTimeout(() => setShown(body), 250); return () => clearTimeout(t) }, [body])

  /* ---- Writing ---- */
  /** Puts text in the place of the selection, in a way the browser can undo. `pick` selects a part of it. */
  const insert = (text: string, pick?: [from: number, to: number]) => {
    const el = area.current; if (!el) { write(`${body}${text}`); return }
    el.focus(); const from = el.selectionStart
    if (!document.execCommand('insertText', false, text)) { el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end'); write(el.value) }
    if (pick) el.setSelectionRange(from + pick[0], from + pick[1])
  }
  const chosen = () => { const el = area.current; return el ? el.value.slice(el.selectionStart, el.selectionEnd) : '' }
  const wrap = (mark: string, word: string) => { const t = chosen() || word; insert(`${mark}${t}${mark}`, [mark.length, mark.length + t.length]) }
  const lines = (mark: string) => { const el = area.current; if (!el) return; const from = el.value.lastIndexOf('\n', el.selectionStart - 1) + 1, to = el.value.indexOf('\n', el.selectionEnd); el.setSelectionRange(from, to < 0 ? el.value.length : to); insert(chosen().split('\n').map((x) => `${mark}${x}`).join('\n')) }
  /** A part that stands alone, with an empty line before and after it. */
  const block = (text: string, pick: string) => { const el = area.current, before = el ? el.value.slice(0, el.selectionStart) : body, gap = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n', i = text.indexOf(pick); insert(`${gap}${text}\n`, [gap.length + i, gap.length + i + pick.length]) }
  const pictures = async (files: File[]) => { const made = await keepPictures(files); if (made.length) insert(made.map((m) => `![${m.name.replace(/\.[a-z0-9]+$/i, '').replace(/[[\]\\]/g, '')}](picture:${m.id})`).join('\n')) }
  const paste = (e: ClipboardEvent) => { const files = filesOf(e.clipboardData); if (files.length && !e.clipboardData.types.includes('text/plain')) { e.preventDefault(); void pictures(files) } }
  const drop = (e: DragEvent) => { const files = filesOf(e.dataTransfer); setOver(false); if (files.length) { e.preventDefault(); void pictures(files) } }
  const keys = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return; const k = e.key.toLowerCase(); if (k === 'b') { e.preventDefault(); wrap('**', 'text') } else if (k === 'i') { e.preventDefault(); wrap('*', 'text') } else if (k === 's') { e.preventDefault(); flush() } }
  const tools = [
    { label: 'Headline', icon: Heading, run: () => lines('## ') }, { label: 'Bold (Ctrl B)', icon: Bold, run: () => wrap('**', 'text') }, { label: 'List', icon: List, run: () => lines('- ') }, { label: 'Tasks', icon: ListTodo, run: () => lines('- [ ] ') },
    { label: 'Code', icon: Code, run: () => { const t = chosen(); if (t && !t.includes('\n')) wrap('`', t); else block(`\`\`\`c\n${t || 'your code'}\n\`\`\``, t || 'your code') } }, { label: 'Formula', icon: Sigma, run: () => block('$$\nP = U \\cdot I\n$$', 'P = U \\cdot I') },
    { label: 'Table', icon: Table2, run: () => block('| Name | Value |\n| --- | --- |\n| first | 1 |', 'Name') }, { label: 'Diagram', icon: ChartNetwork, run: () => block('```mermaid\nflowchart LR\n  a[Input] --> b[Output]\n```', 'a[Input] --> b[Output]') },
    { label: 'Picture', icon: ImagePlus, run: () => file.current?.click() }, { label: 'Link to a page', icon: Link2, run: () => setPicking('text') },
  ]

  /* ---- Actions ---- */
  const now = (): Note => ({ ...note, title, body })
  const remove = () => {
    clearTimeout(timer.current); dirty.current = {}; gone.current = true
    const old = now(); deleteNote(note.id); onBack()
    if (!fresh) toast('Note deleted', { label: 'Undo', run: () => useStore.setState((x) => (x.notes.some((n) => n.id === old.id) ? {} : { notes: [old, ...x.notes] })) })
  }
  const download = async () => { flush(); const n = now(); saveFile(fileNames([n])[0], toMarkdown(n, await picturesFor([n])), 'text/markdown') }
  const pick = (x: Item) => { if (picking === 'text') { setPicking(undefined); setTimeout(() => insert(`[${chosen() || x.title.replace(/[[\]]/g, '')}](${x.href})`), 60) } else { keep({ links: [...note.links, x] }); setPicking(undefined); toast(`Connected to ${x.title}`) } }
  const unlink = (x: Item) => keep({ ...(note.about?.href === x.href ? { about: undefined } : {}), links: note.links.filter((y) => y.href !== x.href) })
  const links = linksOf(note), from = linkedFrom(note.id, notes), folders = [...new Set(notes.map((n) => n.folder).filter(Boolean))].sort(), tags = [...new Set(notes.flatMap((n) => n.tags))].sort()

  return (
    <article className={s.note}>
      <h1 className="sr-only">{fresh ? 'New note' : titleOf(note)}</h1>
      <div className={s.top}>
        <Button variant="quiet" onClick={onBack}><ArrowLeft size={17} strokeWidth={1.75} aria-hidden />All notes</Button>
        <p className={s.saved} role="status" data-failed={unsaved}>{unsaved ? 'Not saved: this browser has no room left. Copy your text, or export and delete something.' : state === 'waiting' ? 'Saving' : fresh ? 'Kept once you write something' : `Saved ${timeAgo(note.updated)}`}</p>
        <div className={l.actions}>
          <IconButton label={note.pinned ? 'Unpin' : 'Pin to the top'} aria-pressed={!!note.pinned} disabled={fresh} onClick={() => keep({ pinned: !note.pinned })}><Pin size={18} strokeWidth={1.6} /></IconButton>
          <IconButton label="Save as a Markdown file" onClick={() => void download()}><FileDown size={18} strokeWidth={1.6} /></IconButton>
          <IconButton label="Print this note" onClick={() => { flush(); setPrinting(true) }}><Printer size={18} strokeWidth={1.6} /></IconButton>
          <IconButton label="Delete note" onClick={remove}><Trash2 size={18} strokeWidth={1.6} /></IconButton>
        </div>
      </div>
      <input className={s.title} value={title} aria-label="Title" placeholder="Title" maxLength={200} autoFocus={fresh} onChange={(e) => { setTitle(e.target.value); later({ title: e.target.value }) }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); area.current?.focus() } }} />
      <div className={s.tools}>
        {mode !== 'read' && <div role="group" aria-label="Insert">{tools.map(({ label, icon: Icon, run }) => <IconButton key={label} label={label} onMouseDown={(e) => e.preventDefault()} onClick={run}><Icon size={17} strokeWidth={1.7} /></IconButton>)}</div>}
        <Segmented label="View" value={mode} onChange={onView} options={[{ value: 'write', label: 'Write' }, ...(wide ? [{ value: 'both' as const, label: 'Both' }] : []), { value: 'read', label: 'Read' }]} />
        <input ref={file} type="file" accept={accepted} multiple hidden onChange={(e) => { void pictures([...(e.target.files ?? [])]); e.target.value = '' }} />
      </div>
      {!body.trim() && mode !== 'read' && (
        <div className={s.templates}><p>{noteKinds[note.kind].about} You can begin with a template:</p>
          <div className={l.chips}>{kindList.map((k) => <button key={k} type="button" className={l.chip} data-on={note.kind === k} title={noteKinds[k].about} onClick={() => { write(noteKinds[k].template); if (fresh) onKind(k); else keep({ kind: k }); area.current?.focus() }}>{noteKinds[k].name}</button>)}</div>
        </div>
      )}
      <div className={s.sides} data-mode={mode}>
        {mode !== 'read' && <textarea ref={area} className={s.write} data-over={over} value={body} aria-label="Note text" placeholder="In your own words" spellCheck onChange={(e) => write(e.target.value)} onKeyDown={keys} onPaste={paste} onDrop={drop} onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }} onDragLeave={() => setOver(false)} />}
        {mode !== 'write' && <div className={s.read} role="region" aria-label="Note as it reads">{shown.trim() ? <Markdown text={shown} onTick={(n) => write(tick(body, n))} /> : <p className="muted">Nothing written yet.</p>}</div>}
      </div>
      {mode !== 'read' && <p className={s.hint}>Written in Markdown: <code>## headline</code>, <code>- list</code>, <code>- [ ] task</code>, <code>**bold**</code>, <code>$formula$</code>. Paste or drop a picture into the text.</p>}

      <div className={s.around}>
      <Section title="Where it belongs">
        <div className={l.fields}>
          <Choice label="Kind" value={note.kind} options={kindList.map((k) => ({ value: k, label: noteKinds[k].name }))} onValue={(k) => (fresh ? onKind(k) : keep({ kind: k }))} />
          <div><Field label="Folder" hint="A slash makes a folder inside a folder: Work/Boards" list={list} value={folder} onChange={(e) => setFolder(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} onBlur={() => { const f = cleanFolder(folder); setFolder(f); if (f !== note.folder) keep({ folder: f }) }} /><datalist id={list}>{folders.map((f) => <option key={f} value={f} />)}</datalist></div>
          <Words label="Tags" hint="Enter or a comma adds one" value={note.tags} suggest={tags} onValue={(t) => keep({ tags: t.slice(0, 30) })} />
        </div>
      </Section>
      <Section title="Connected to" actions={<Button onClick={() => setPicking('link')}><Link2 size={16} strokeWidth={1.75} aria-hidden />Connect</Button>}>
        {links.length ? <ul className={l.rows}>{links.map((x) => <li key={x.href} className={l.row}><Go to={x.href}><strong>{x.title}</strong><span>{note.about?.href === x.href ? 'Written on this page' : typeName(x.type)}</span></Go><IconButton label={`Disconnect ${x.title}`} onClick={() => unlink(x)}><X size={17} strokeWidth={1.75} /></IconButton></li>)}</ul> : <p className="muted small">A lesson, a project, an experiment, or another note.</p>}
      </Section>
      {from.length > 0 && <Section title="Linked from"><ul className={l.rows}>{from.map((n) => <li key={n.id}><Go className={l.row} to={noteHref(n.id)}><div><strong>{titleOf(n)}</strong><span>{noteKinds[n.kind].name}</span></div></Go></li>)}</ul></Section>}
      </div>

      <Dialog title={picking === 'text' ? 'Link to a page' : 'Connect this note'} open={!!picking} onClose={() => setPicking(undefined)}><LinkPicker onPick={pick} not={picking === 'link' ? [noteHref(note.id), ...links.map((x) => x.href)] : [noteHref(note.id)]} action={picking === 'text' ? 'Insert' : 'Connect'} /></Dialog>
      {printing && <Sheet note={now()} onDone={() => setPrinting(false)} />}
    </article>
  )
}

/** The note alone on paper. It is laid out beside the page, in the light theme, and printed when its formulas, diagrams and pictures are there. */
function Sheet({ note, onDone }: { note: Note; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null), done = useRef(onDone), [ready, setReady] = useState(false)
  done.current = onDone
  useEffect(() => {
    const root = document.documentElement, theme = root.dataset.theme; root.dataset.theme = 'light'; root.dataset.print = 'note'; setReady(true)
    const end = () => done.current(), begun = Date.now()
    addEventListener('afterprint', end, { once: true })
    const look = setInterval(() => {
      const el = ref.current; if (!el || Date.now() - begun < 400) return
      const waiting = el.querySelector('[data-wait], [role="status"]') || [...el.querySelectorAll('img')].some((i) => !i.complete)
      if (!waiting || Date.now() - begun > 6000) { clearInterval(look); print() }
    }, 100)
    return () => { clearInterval(look); removeEventListener('afterprint', end); root.dataset.theme = theme; delete root.dataset.print }
  }, [])
  const links = linksOf(note)
  return createPortal(
    <div ref={ref} className={s.sheet} aria-hidden inert>
      <h1>{titleOf(note)}</h1>
      <p>{[noteKinds[note.kind].name, note.folder, note.tags.join(', '), `changed ${new Date(note.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`].filter(Boolean).join(' · ')}</p>
      {ready && <Markdown text={note.body} />}
      {links.length > 0 && <p>Connected to: {links.map((x) => x.title).join(', ')}</p>}
    </div>, document.body)
}
