import { useState } from 'react'
import { useNavigate } from 'react-router'
import { usePageState } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { useUnsaved } from '@/labs/persistence/storage'
import { Dialog, toast } from '../ui/blocks'
import { Button } from '../ui/controls'
import s from './header.module.css'

/** The browser took the last change. Otherwise the notice under the header says what is wrong. */
export const isSafe = () => !useUnsaved.getState().names.includes('substrate')
/** What is typed but not saved survives a reload, for as long as the tab is open. */
const DRAFT = 'substrate-draft'
const readDraft = () => { try { return sessionStorage.getItem(DRAFT) ?? '' } catch { return '' } }
const keepDraft = (text: string) => { try { if (text.trim()) sessionStorage.setItem(DRAFT, text); else sessionStorage.removeItem(DRAFT) } catch { /* Then it lives only in the open page. */ } }

export function QuickNote({ open, onClose }: { open: boolean; onClose: () => void }) {
  const item = usePageState((p) => p.item)
  const saveNote = useStore((state) => state.saveNote)
  const navigate = useNavigate()
  const [body, setText] = useState(readDraft)
  const setBody = (text: string) => { setText(text); keepDraft(text) }
  const save = () => {
    const id = saveNote({ body: body.trim(), about: item })
    setBody('')
    onClose()
    toast(isSafe() ? 'Note saved' : 'This note is only in this window', { label: 'Open it', run: () => navigate(`/learning/notes?note=${id}`, { viewTransition: true }) })
  }
  return (
    <Dialog title={item ? `Note on ${item.title}` : 'New note'} open={open} onClose={onClose}>
      <textarea className={s.noteArea} autoFocus value={body} aria-label="Note" placeholder="What clicked? What is still unclear?"
        onChange={(e) => setBody(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.ctrlKey || e.metaKey) && body.trim() && save()} />
      <div className={s.noteFoot}>
        <span className="small muted">Kept in this browser.</span>
        <Button variant="primary" disabled={!body.trim()} onClick={save}>Save note</Button>
      </div>
    </Dialog>
  )
}
