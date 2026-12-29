import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { cleanFolder, isKind, linksOf, titleOf } from '@/learning/notes'
import { useMedia, usePage } from '@/lib/hooks'
import { useStore, type Item, type Note, type NoteKind } from '@/lib/store'
import { Button } from '@/components/ui/controls'
import { pageAt } from '@/components/learning/LinkPicker'
import { Head, Nothing } from '@/components/learning/parts'
import { NoteEditor, type View } from './NoteEditor'
import { Shelf } from './NoteShelf'
import s from './notes.module.css'

export function Component() {
  const { notes, history, bookmarks } = useStore(), [params, setParams] = useSearchParams(), [view, setView] = useState<View>(), wide = useMedia('(min-width: 1240px)')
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
    const editor = <NoteEditor key={id} note={note} fresh={!stored} notes={notes} view={view} onView={setView} onKind={(k) => change({ new: k })} onBack={() => change({ note: undefined, new: undefined }, false)} />
    // The list stays beside the note where there is room for both.
    return wide ? <div className={s.desk}><Shelf notes={notes} params={params} change={change} about={about} page={page} current={id} /><div className={s.sheetOnDesk}>{editor}</div></div> : editor
  }
  if (id) return <><Head title="Notes" /><Nothing title="This note is not here" action={<Button onClick={() => change({ note: undefined })}>All notes</Button>}>It was deleted, or it was written in another browser. A backup of that browser can bring it over.</Nothing></>
  return <Shelf notes={notes} params={params} change={change} about={about} page={page} />
}
