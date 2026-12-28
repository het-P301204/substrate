/** Notes: kinds, folders, search, links and export. The notes themselves are kept in `src/lib/store.ts`. */
import { normalise } from '@/lib/text'
import type { Item, Note, NoteKind } from '@/lib/store'
import { isObject } from './read'
import { picturesIn, plainText } from './markdown'

export const noteKinds: Record<NoteKind, { name: string; about: string; template: string }> = {
  quick: { name: 'Quick note', about: 'One thought, before it is gone.', template: 'What I noticed:\n\nWhat I still wonder:\n' },
  explanation: { name: 'Technical explanation', about: 'An idea in your own words, as you would tell it to a friend.', template: '## In one sentence\n\n\n## How it works\n\n1. \n2. \n3. \n\n## An example\n\n\n## Where it stops being true\n\n' },
  formula: { name: 'Engineering formula', about: 'A formula with its symbols, units and one worked example.', template: '$$\nV = I \\cdot R\n$$\n\n| Symbol | Meaning | Unit |\n| --- | --- | --- |\n| $V$ | voltage | V |\n| $I$ | current | A |\n| $R$ | resistance | Ω |\n\n## When it holds\n\n\n## Worked example\n\n' },
  code: { name: 'Code snippet', about: 'A piece of code worth keeping, and why it works.', template: '## What it does\n\n\n```c\n\n```\n\n## What to watch out for\n\n- \n\nTried on: \n' },
  research: { name: 'Research note', about: 'A question, what you found, and where you found it.', template: '## Question\n\n\n## What I found\n\n- \n\n## Sources\n\n- [Title](https://), read on \n\n## Still open\n\n- [ ] \n' },
  troubleshooting: { name: 'Troubleshooting record', about: 'A fault, step by step, so that you find it faster next time.', template: '## What happens\n\n\n## What should happen\n\n\n## What I checked\n\n| Test | Result | It rules out |\n| --- | --- | --- |\n|  |  |  |\n\n## The cause\n\n\n## The repair, and how I know that it holds\n\n' },
  project: { name: 'Project documentation', about: 'What you build, how it is connected, and what you decided.', template: '## Goal\n\n\n## Parts\n\n| Part | Number | Remark |\n| --- | --- | --- |\n|  |  |  |\n\n## How it is connected\n\n```mermaid\nflowchart LR\n  sensor[Sensor] --> board[Controller]\n  board --> output[Output]\n```\n\n## Decisions\n\n- \n\n## Next steps\n\n- [ ] \n' },
  revision: { name: 'Revision note', about: 'The short version, for the day before you need it.', template: '## The three things to remember\n\n1. \n2. \n3. \n\n## What I mix up\n\n- \n\n## Questions to ask myself\n\n- [ ] \n' },
}
export const kindList = Object.keys(noteKinds) as NoteKind[]
export const isKind = (x: unknown): x is NoteKind => typeof x === 'string' && x in noteKinds && kindList.includes(x as NoteKind)

export const noteHref = (id: string) => `/learning/notes?note=${id}`
/** The name of a note: its title, or its first line. */
export function titleOf(n: Pick<Note, 'title' | 'body'>): string { const line = n.title.trim() || plainText(n.body.split('\n').find((x) => plainText(x)) ?? ''); return line.length > 90 ? `${line.slice(0, 88).trimEnd()}…` : line || 'Empty note' }
export function excerpt(n: Pick<Note, 'title' | 'body'>, most = 150): string { const all = plainText(n.body.slice(0, 4000)), title = titleOf(n), rest = !n.title.trim() && all.startsWith(title) ? all.slice(title.length).trim() : all; return rest.length > most ? `${rest.slice(0, most).replace(/\s+\S*$/, '')}…` : rest }
export const noteItem = (n: Note): Item => ({ href: noteHref(n.id), title: titleOf(n), type: 'note' })
export const isEmpty = (n: Pick<Note, 'title' | 'body'>) => !n.title.trim() && !n.body.trim()

/* ---- Folders ---- 'Work/Boards' lies in 'Work' */
export const cleanFolder = (raw: string) => raw.split('/').map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 60)).filter(Boolean).slice(0, 6).join('/')
export const inFolder = (n: Pick<Note, 'folder'>, folder: string) => n.folder === folder || n.folder.startsWith(`${folder}/`)
export interface Folder { path: string; name: string; depth: number; /** With everything below it. */ count: number }
/** All folders, and those above them, in the order of a tree. */
export function foldersOf(notes: Pick<Note, 'folder'>[]): Folder[] {
  const all = new Map<string, number>()
  for (const n of notes) { const parts = n.folder ? n.folder.split('/') : []; parts.forEach((_, i) => { const p = parts.slice(0, i + 1).join('/'); all.set(p, (all.get(p) ?? 0) + 1) }) }
  const key = (p: string) => p.toLowerCase().replaceAll('/', '\u0001')
  return [...all].map(([path, count]) => ({ path, name: path.split('/').at(-1)!, depth: path.split('/').length - 1, count })).sort((a, b) => (key(a.path) < key(b.path) ? -1 : key(a.path) > key(b.path) ? 1 : 0))
}
/** Renames or moves a folder with everything in it. An empty name takes the folder away and keeps its notes. A folder cannot move into itself. */
export function moveFolder<T extends Pick<Note, 'folder'>>(notes: T[], from: string, to: string): T[] {
  const target = cleanFolder(to); if (!from || target === from || target.startsWith(`${from}/`)) return notes
  return notes.map((n) => (inFolder(n, from) ? { ...n, folder: cleanFolder(`${target}/${n.folder.slice(from.length)}`) } : n))
}
export const tagsOf = (notes: Pick<Note, 'tags'>[]) => { const all = new Map<string, number>(); for (const n of notes) for (const t of n.tags) all.set(t, (all.get(t) ?? 0) + 1); return [...all].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag, count]) => ({ tag, count })) }

/* ---- Search ---- */
export type NoteSort = 'updated' | 'created' | 'title'
export interface NoteFilter { query?: string; kind?: NoteKind; folder?: string; tag?: string; /** Address of a page: notes written on it, or linked to it. */ about?: string; sort?: NoteSort }
/** Every word must be somewhere in the note. Pinned notes come first, and a word in the title counts more than one in the text. */
export function findNotes(notes: Note[], { query = '', kind, folder, tag, about, sort = 'updated' }: NoteFilter): Note[] {
  const words = normalise(query).split(' ').filter(Boolean)
  const hits = notes.flatMap((n) => {
    if ((kind && n.kind !== kind) || (folder && !inFolder(n, folder)) || (tag && !n.tags.includes(tag)) || (about && !linksOf(n).some((x) => x.href === about))) return []
    if (!words.length) return [{ n, in: 0 }]
    const title = normalise(titleOf(n)), rest = normalise([n.body, n.tags.join(' '), n.folder, noteKinds[n.kind].name, ...linksOf(n).map((x) => x.title)].join(' '))
    return words.every((w) => title.includes(w) || rest.includes(w)) ? [{ n, in: words.filter((w) => title.includes(w)).length }] : []
  })
  return hits.sort((a, b) => Number(!!b.n.pinned) - Number(!!a.n.pinned) || b.in - a.in || (sort === 'title' ? titleOf(a.n).localeCompare(titleOf(b.n)) : b.n[sort] - a.n[sort])).map((x) => x.n)
}

/* ---- Links ---- */
/** The page of a note and everything it was connected to, once each. */
export const linksOf = (n: Pick<Note, 'about' | 'links'>): Item[] => [...new Map([...(n.about ? [n.about] : []), ...n.links].map((x) => [x.href, x])).values()]
const inBody = (body: string) => [...body.matchAll(/\]\(\/learning\/notes\?note=([A-Za-z0-9-]+)\)/g)].map((m) => m[1])
/** Notes that point at this one, by a link or in their text. */
export const linkedFrom = (id: string, notes: Note[]) => notes.filter((n) => n.id !== id && (linksOf(n).some((x) => x.href === noteHref(id)) || inBody(n.body).includes(id)))

/* ---- Export ---- */
const date = (at: number) => new Date(at).toISOString().slice(0, 10), quoted = (x: string) => JSON.stringify(x)
/** Pictures move to the end of the file as data, so that the text stays readable and the file complete. */
function withPictures(body: string, pictures: ReadonlyMap<string, string>, prefix = 'picture'): string {
  const used = picturesIn(body), name = (id: string) => `${prefix}-${used.indexOf(id) + 1}`
  const text = body.replace(/!\[([^\]]*)\]\(\s*picture:([A-Za-z0-9-]+)\s*\)/g, (_, alt: string, id: string) => (pictures.has(id) ? `![${alt}][${name(id)}]` : alt ? `*Picture: ${alt}*` : '*Picture*'))
  const refs = used.filter((id) => pictures.has(id)).map((id) => `[${name(id)}]: ${pictures.get(id)}`)
  return refs.length ? `${text.trimEnd()}\n\n${refs.join('\n')}\n` : text
}
const list = (n: Note) => linksOf(n).map((x) => `- ${x.title} (${x.href})`)
/** One note as a file of its own. What is not text stands at the top, in the form that other programs read (YAML). */
export function toMarkdown(n: Note, pictures: ReadonlyMap<string, string> = new Map()): string {
  const links = list(n)
  return ['---', `title: ${quoted(titleOf(n))}`, `kind: ${quoted(noteKinds[n.kind].name)}`, ...(n.folder ? [`folder: ${quoted(n.folder)}`] : []), ...(n.tags.length ? [`tags: [${n.tags.map(quoted).join(', ')}]`] : []), `created: ${date(n.created)}`, `updated: ${date(n.updated)}`, '---', '', `# ${titleOf(n)}`, '',
    withPictures(n.body, pictures).trimEnd(), ...(links.length ? ['', '## Connected to', '', ...links] : []), ''].join('\n')
}
/** Many notes in one file, with a list of what is in it. */
export function toOneFile(notes: Note[], pictures: ReadonlyMap<string, string> = new Map(), now = Date.now()): string {
  return [`# Notes`, '', `${notes.length === 1 ? 'One note' : `${notes.length} notes`}, exported on ${date(now)}.`, '', ...notes.map((n, i) => `${i + 1}. ${titleOf(n)}`), '',
    ...notes.flatMap((n, i) => ['---', '', `# ${titleOf(n)}`, '', `*${[noteKinds[n.kind].name, n.folder, n.tags.map((t) => `#${t.replaceAll(' ', '-')}`).join(' '), `changed ${date(n.updated)}`].filter(Boolean).join(', ')}*`, '', withPictures(n.body, pictures, `note-${i + 1}-picture`).trimEnd(), '', ...(linksOf(n).length ? ['Connected to:', '', ...list(n), ''] : [])])].join('\n')
}
/** A name that every system accepts, and that is used once. */
export function fileNames(notes: Note[]): string[] {
  const used = new Set<string>(['con', 'prn', 'aux', 'nul'])
  return notes.map((n) => { const base = titleOf(n).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'note'; let name = base, i = 2; while (used.has(name)) name = `${base}-${i++}`; used.add(name); return `${name}.md` })
}
/** Separate files in one: folder and name, and the text of each. */
export const toFiles = (notes: Note[], pictures: ReadonlyMap<string, string> = new Map(), now = Date.now()) => { const names = fileNames(notes); return JSON.stringify({ format: 'substrate-notes', version: 1, exported: new Date(now).toISOString(), files: notes.map((n, i) => ({ path: n.folder ? `${n.folder.replace(/[\\:*?"<>|]/g, '-')}/${names[i]}` : names[i], content: toMarkdown(n, pictures) })) }, null, 2) }

/** Every picture that a note or a portfolio entry still shows. */
export function usedPictures(notes: Pick<Note, 'body' | 'images'>[], portfolio: unknown[]): Set<string> {
  const out = new Set<string>(notes.flatMap((n) => [...n.images, ...picturesIn(n.body)]))
  for (const p of portfolio) if (isObject(p)) { for (const id of Array.isArray(p.images) ? p.images : []) if (typeof id === 'string') out.add(id); for (const v of Object.values(p)) if (typeof v === 'string') for (const id of picturesIn(v)) out.add(id) }
  return out
}
