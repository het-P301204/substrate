/** Pictures of notes and projects. They are kept in IndexedDB of this browser, and leave it only in an export that the learner asks for. */
import { useEffect, useState } from 'react'
import { isObject } from './read'

export const PICTURES = 'substrate-files'
const STORE = 'pictures', MOST_BYTES = 8 * 1024 * 1024, LONGEST = 2000
export interface Picture { id: string; type: string; name: string; /** Bytes. */ size: number; created: number; blob: Blob }
export type SavedPicture = Omit<Picture, 'blob'> & { /** Base64. */ data: string }
/** Its message can be shown to the learner. */
export class PictureError extends Error {}

let open: Promise<IDBDatabase> | undefined
function database(): Promise<IDBDatabase> {
  open ??= new Promise<IDBDatabase>((yes, no) => {
    if (typeof indexedDB === 'undefined') return no(new PictureError('This browser does not keep pictures.'))
    const ask = indexedDB.open(PICTURES, 1)
    ask.onupgradeneeded = () => { ask.result.createObjectStore(STORE, { keyPath: 'id' }) }
    // Another tab may delete or upgrade the store: this one lets go of it, and opens it again when it is needed.
    ask.onsuccess = () => { const db = ask.result; db.onversionchange = () => { db.close(); open = undefined }; db.onclose = () => { open = undefined }; yes(db) }
    ask.onerror = () => no(new PictureError('This browser does not keep pictures. A private window often does not.'))
  })
  open.catch(() => { open = undefined })
  return open
}
/** Runs one request, and waits until it is really written. */
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await database()
  return new Promise((yes, no) => {
    const t = db.transaction(STORE, mode), ask = work(t.objectStore(STORE)), fail = () => no(new PictureError((t.error ?? ask.error)?.name === 'QuotaExceededError' ? 'This browser has no room left for pictures.' : 'The picture could not be read or saved.'))
    t.oncomplete = () => yes(ask.result); t.onerror = fail; t.onabort = fail
  })
}

/** What a file really is, by its first bytes. Its name and its declared type can say anything. */
export function typeOf(b: Uint8Array): 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif' | undefined {
  const at = (from: number, ...x: number[]) => x.every((v, i) => b[from + i] === v)
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png'
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (at(0, 0x47, 0x49, 0x46, 0x38) && (b[4] === 0x37 || b[4] === 0x39) && b[5] === 0x61) return 'image/gif'
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'image/webp'
}
export const accepted = 'image/png,image/jpeg,image/webp,image/gif'
/** The size at which a picture is kept. */
export const fit = (w: number, h: number, most = LONGEST): [number, number] => { const k = Math.min(1, most / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))] }
const cleanName = (name: string) => name.replace(/[\u0000-\u001f/\\]/g, '').trim().slice(0, 120) || 'picture'

/** Checks a picture, makes it smaller, and keeps it. Drawing it anew also leaves out what a camera writes into the file, such as the place. Returns its id. */
export async function savePicture(file: Blob & { name?: string }): Promise<string> {
  if (file.size > MOST_BYTES) throw new PictureError('This picture is larger than 8 MB. Make it smaller first.')
  const type = typeOf(new Uint8Array(await file.slice(0, 16).arrayBuffer()))
  if (!type) throw new PictureError('This file is not a PNG, JPEG, WebP or GIF picture.')
  let blob: Blob
  const bitmap = await createImageBitmap(file).catch(() => { throw new PictureError('This picture is damaged, and cannot be opened.') })
  // Drawn anew, a GIF would stand still. It is kept as it is.
  if (type === 'image/gif') blob = new Blob([await file.arrayBuffer()], { type })
  else {
    const [w, h] = fit(bitmap.width, bitmap.height), canvas = document.createElement('canvas'), pen = canvas.getContext('2d')
    canvas.width = w; canvas.height = h
    if (!pen) throw new PictureError('This browser could not prepare the picture.')
    pen.drawImage(bitmap, 0, 0, w, h)
    // A browser that cannot write WebP gives a PNG instead. The type of the result says which.
    const made = await new Promise<Blob | null>((yes) => canvas.toBlob(yes, 'image/webp', 0.88))
    if (!made) throw new PictureError('This browser could not prepare the picture.')
    blob = made
  }
  bitmap.close()
  const id = crypto.randomUUID()
  await run('readwrite', (s) => s.put({ id, type: blob.type, name: cleanName(file.name ?? ''), size: blob.size, created: Date.now(), blob } satisfies Picture))
  return id
}
export const getPicture = (id: string): Promise<Picture | undefined> => run('readonly', (s) => s.get(id) as IDBRequest<Picture | undefined>)
export const listPictures = (): Promise<Picture[]> => run('readonly', (s) => s.getAll() as IDBRequest<Picture[]>)
export const deletePicture = (id: string): Promise<void> => run('readwrite', (s) => s.delete(id) as IDBRequest<undefined>)
/** Takes away every picture that is not in `used`. Returns how many went. */
export async function deleteUnused(used: ReadonlySet<string>): Promise<number> { const gone = (await listPictures()).filter((p) => !used.has(p.id)); for (const p of gone) await deletePicture(p.id); return gone.length }
/** For “delete everything”. */
export const clearPictures = (): Promise<void> => run('readwrite', (s) => s.clear() as IDBRequest<undefined>)

/** An address for an `<img>`. It is given back when the picture leaves the page. */
export function usePictureUrl(id: string): { url?: string; name?: string; missing: boolean } {
  const [state, set] = useState<{ id: string; url?: string; name?: string; missing: boolean }>({ id, missing: false })
  useEffect(() => {
    let live = true, url: string | undefined
    getPicture(id).then((p) => { if (!live) return; if (p) url = URL.createObjectURL(p.blob); set({ id, url, name: p?.name, missing: !p }) }, () => { if (live) set({ id, missing: true }) })
    return () => { live = false; if (url) URL.revokeObjectURL(url) }
  }, [id])
  return state.id === id ? state : { missing: false }
}

/* ---- For the backup ---- */
export async function toBase64(blob: Blob): Promise<string> { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s) }
export const dataUrl = async (p: Picture) => `data:${p.type};base64,${await toBase64(p.blob)}`
/** One picture as a data address, or nothing when it is gone or cannot be read. */
export const pictureData = async (id: string) => { const p = await getPicture(id).catch(() => undefined); return p && dataUrl(p) }
/** All pictures, or some of them, as text. */
export async function exportPictures(ids?: ReadonlySet<string>): Promise<SavedPicture[]> {
  const out: SavedPicture[] = []; for (const { blob, ...rest } of await listPictures()) if (!ids || ids.has(rest.id)) out.push({ ...rest, data: await toBase64(blob) }); return out
}
/** Checks one entry of a file. The bytes decide what it is. */
export function readPicture(x: unknown): Picture | undefined {
  if (!isObject(x) || typeof x.id !== 'string' || !/^[A-Za-z0-9-]{1,80}$/.test(x.id) || typeof x.data !== 'string' || x.data.length > (MOST_BYTES * 4) / 3 + 4) return
  let bytes: Uint8Array<ArrayBuffer>
  try { const s = atob(x.data); bytes = Uint8Array.from(s, (c) => c.charCodeAt(0)) } catch { return }
  const type = typeOf(bytes); if (!type) return
  return { id: x.id, type, name: cleanName(typeof x.name === 'string' ? x.name : ''), size: bytes.length, created: typeof x.created === 'number' && x.created >= 0 && x.created < 8.64e15 ? x.created : Date.now(), blob: new Blob([bytes], { type }) }
}
/** Adds the pictures of a backup. One that is there already stays as it is. */
export async function importPictures(raw: unknown): Promise<{ added: number; there: number; broken: number }> {
  const have = new Set((await listPictures()).map((p) => p.id)), n = { added: 0, there: 0, broken: 0 }
  for (const x of Array.isArray(raw) ? raw.slice(0, 5000) : []) {
    const p = readPicture(x)
    if (!p) n.broken++; else if (have.has(p.id)) n.there++; else { await run('readwrite', (s) => s.put(p)); have.add(p.id); n.added++ }
  }
  return n
}
