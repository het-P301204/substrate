import { useEffect, useMemo, useState } from 'react'
import { deleteUnused, listPictures } from '@/learning/images'
import { cleanFolder, foldersOf, moveFolder, toFiles, toOneFile, usedPictures } from '@/learning/notes'
import { saveFile } from '@/learning/portfolio'
import { dayOf } from '@/learning/days'
import { useLearning } from '@/learning/store'
import { useStore, type Note } from '@/lib/store'
import { toast } from '@/components/ui/blocks'
import { Button, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Confirm, Field } from '@/components/learning/parts'
import { picturesFor } from './NoteEditor'
import l from './learning.module.css'

export function Export({ notes, filtered, onDone }: { notes: Note[]; filtered: boolean; onDone: () => void }) {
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

export function Rename({ notes, from, onDone }: { notes: Note[]; from: string; onDone: (to?: string) => void }) {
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

export function Pictures({ notes }: { notes: Note[] }) {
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
