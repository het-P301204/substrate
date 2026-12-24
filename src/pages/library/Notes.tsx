import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { usePage, timeAgo } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Empty, toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './library.module.css'

export function Component() {
  usePage('Notes', [{ label: 'Library', to: '/library' }, { label: 'Notes' }])
  const { notes, saveNote, deleteNote } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const note = notes.find((n) => n.id === params.get('note')) ?? notes[0]
  const open = (id?: string) => setParams(id ? { note: id } : {}, { replace: true, preventScrollReset: true })
  const add = () => open(saveNote({ body: '' }))
  if (!note) return <Empty title="No notes yet" action={<Button variant="primary" onClick={add}><Plus size={17} />Write the first one</Button>}>Writing something in your own words is the best test of whether you understand it. You can also use the notebook button at the top of any page.</Empty>
  const shown = notes.filter((n) => `${n.body} ${n.about?.title ?? ''}`.toLowerCase().includes(query.toLowerCase()))
  const remove = () => {
    const removed = note
    deleteNote(note.id)
    open()
    toast('Note deleted', { label: 'Undo', run: () => useStore.setState((state) => ({ notes: [removed, ...state.notes] })) })
  }
  return (
    <div className={s.notes}>
      <div className={s.noteList}>
        <div className={s.noteTools}>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" />
          <IconButton label="New note" onClick={add}><Plus size={19} strokeWidth={1.75} /></IconButton>
        </div>
        <ul>
          {shown.map((n) => (
            <li key={n.id}><button type="button" aria-pressed={n.id === note.id} onClick={() => open(n.id)}><strong>{n.body.split('\n')[0].slice(0, 70) || 'Empty note'}</strong><span>{n.about ? `${n.about.title}, ` : ''}{timeAgo(n.updated)}</span></button></li>
          ))}
          {!shown.length && <li className="muted small" style={{ padding: 12 }}>No note contains “{query}”.</li>}
        </ul>
      </div>
      <div className={s.editor}>
        <div className={s.editorHead}>
          {note.about ? <span>About <Go to={note.about.href} className="link">{note.about.title}</Go></span> : <span>Not linked to a page</span>}
          <IconButton label="Delete note" onClick={remove}><Trash2 size={17} strokeWidth={1.6} /></IconButton>
        </div>
        <textarea key={note.id} defaultValue={note.body} autoFocus={!note.body} aria-label="Note text" placeholder="In your own words…" onChange={(e) => { open(note.id); saveNote({ id: note.id, body: e.target.value }) }} />
        <p className="small muted">Saved in this browser as you type.</p>
      </div>
    </div>
  )
}
