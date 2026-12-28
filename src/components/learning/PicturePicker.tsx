import { useId, useRef, useState, type ClipboardEvent, type DragEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { accepted, PictureError, savePicture } from '@/learning/images'
import { Button, IconButton } from '@/components/ui/controls'
import { toast } from '@/components/ui/blocks'
import { Picture } from './Picture'
import s from './notes-parts.module.css'

/** Saves files one after the other, and says what went wrong with the others. */
export async function keepPictures(files: Iterable<File>): Promise<{ id: string; name: string }[]> {
  const out: { id: string; name: string }[] = []
  for (const f of files) try { out.push({ id: await savePicture(f), name: f.name }) } catch (e) { toast(`${f.name || 'Picture'}: ${e instanceof PictureError ? e.message : 'it could not be saved.'}`) }
  return out
}
export const filesOf = (data: DataTransfer | null) => [...(data?.files ?? [])].filter((f) => f.type.startsWith('image/'))

/** Pictures from a file, by dropping them, or from the clipboard. Taking one out only removes it here: it stays in the browser until unused pictures are cleaned up. */
export function PicturePicker({ value, onValue, label = 'Add pictures', most = 12 }: { value: string[]; onValue: (ids: string[]) => void; label?: string; most?: number }) {
  const id = useId(), input = useRef<HTMLInputElement>(null), latest = useRef(value), [busy, setBusy] = useState(false), [over, setOver] = useState(false)
  latest.current = value
  const add = async (files: File[]) => {
    const room = most - latest.current.length; if (!files.length) return
    if (files.length > room) toast(room > 0 ? `Only ${room} more fit here.` : `At most ${most} pictures fit here.`)
    if (room <= 0) return
    setBusy(true); const made = await keepPictures(files.slice(0, room)); setBusy(false)
    if (made.length) onValue([...latest.current, ...made.map((m) => m.id)])
  }
  const drop = (e: DragEvent) => { const files = filesOf(e.dataTransfer); setOver(false); if (files.length) { e.preventDefault(); void add(files) } }
  const paste = (e: ClipboardEvent) => { const files = filesOf(e.clipboardData); if (files.length) { e.preventDefault(); void add(files) } }
  return (
    <div className={s.picker}>
      {value.length > 0 && <ul>{value.map((p, i) => <li key={p}><Picture id={p} alt={`Picture ${i + 1}`} /><IconButton label={`Take out picture ${i + 1}`} onClick={() => onValue(value.filter((x) => x !== p))}><X size={16} aria-hidden /></IconButton></li>)}</ul>}
      <div className={s.drop} data-over={over} onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }} onDragLeave={() => setOver(false)} onDrop={drop} onPaste={paste}>
        <input ref={input} id={id} type="file" accept={accepted} multiple hidden onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = '' }} />
        <Button disabled={busy || value.length >= most} onClick={() => input.current?.click()}><ImagePlus size={17} strokeWidth={1.75} aria-hidden />{busy ? 'Saving' : label}</Button>
        <p>Or drop them here, or paste them while this button has the focus. PNG, JPEG, WebP or GIF up to 8 MB. They stay in this browser.</p>
      </div>
    </div>
  )
}
