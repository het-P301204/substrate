/** Carries data between the stores and a copy. Also the last copy before something was replaced, which waits in IndexedDB. */
import { flush } from '@/labs/persistence/storage'
import { useLab } from '@/labs/persistence/store'
import { useStore } from '@/lib/store'
import { readKept, useSecurity } from '@/security/store'
import { emptyModel } from '@/security/threats'
import { joinThree, merge, open, readLab, readMain, wrap, type Backup, type Data } from './backup'
import { emptyLearning, readLearning, useLearning } from './store'

/** Everything as it is now, without the pictures. */
export function now(): Data {
  const m = useStore.getState(), l = useLab.getState(), s = useSecurity.getState(), learning = useLearning.getState() as unknown as Record<string, unknown>, keys = [...Object.keys(emptyLearning()), 'current']
  return {
    learning: Object.fromEntries(keys.map((k) => [k, learning[k]])) as unknown as Data['learning'],
    main: { theme: m.theme, mode: m.mode, bookmarks: m.bookmarks, notes: m.notes, history: m.history, topics: m.topics, lessons: m.lessons, answers: m.answers, projects: m.projects },
    lab: { runs: l.runs, saves: l.saves }, security: { model: s.model, watch: s.watch },
  }
}
/** Puts data in the place of everything that is here. */
export function use(d: Data) { useLearning.setState({ ...emptyLearning(), current: undefined, ...d.learning }); useStore.setState(d.main); useLab.setState(d.lab); useSecurity.setState(d.security) }
/** The same, but only if the browser takes all of it. Otherwise everything is as before, and the answer is false. */
export function put(d: Data): boolean {
  const before = now()
  try { use(d); if (flush()) return true } catch { /* put back below */ }
  use(before); flush(); return false
}

/* ---- Parts that can be deleted ---- */
export type Part = 'time' | 'assessments' | 'revision' | 'notes' | 'portfolio' | 'goals' | 'paths' | 'history' | 'lessons' | 'lab' | 'saved'
export const parts: Record<Part, { name: string; what: string; count: (d: Data) => number }> = {
  lessons: { name: 'Lesson progress', what: 'How far you read, what you finished, answers in lessons, topics you marked and ticks on projects.', count: (d) => Object.keys(d.main.lessons).length + Object.keys(d.main.topics).length + Object.keys(d.main.answers).length + Object.values(d.main.projects).filter((x) => x.length).length },
  lab: { name: 'Laboratory and workspaces', what: 'Experiments, saved benches, the threat model and the decisions of the watch room.', count: (d) => Object.keys(d.lab.runs).length + d.lab.saves.length + Object.keys(d.security.watch).length + d.security.model.assets.length + d.security.model.threats.length },
  time: { name: 'Recorded time', what: 'Minutes for each day and page.', count: (d) => Object.keys(d.learning.time).length },
  assessments: { name: 'Assessments', what: 'Every attempt and its answers. Mastery that rests on them goes too.', count: (d) => d.learning.attempts.length },
  revision: { name: 'Revision', what: 'All cards, your own ones included, and their history.', count: (d) => d.learning.cards.length },
  notes: { name: 'Notes', what: 'All notes. Pictures in them stay until you delete the pictures.', count: (d) => d.main.notes.length },
  portfolio: { name: 'Portfolio and skills', what: 'Projects, their completion, and the proofs of your skills.', count: (d) => d.learning.portfolio.length + d.learning.evidence.length },
  goals: { name: 'Goals and calendar', what: 'Goals and everything you planned.', count: (d) => d.learning.goals.length + d.learning.sessions.length },
  paths: { name: 'Paths', what: 'Your paths, and the topics you chose to skip.', count: (d) => d.learning.paths.length + d.learning.skipped.length },
  saved: { name: 'Bookmarks', what: 'Pages you saved to the library.', count: (d) => d.main.bookmarks.length },
  history: { name: 'History', what: 'Pages you visited, and your searches.', count: (d) => d.main.history.length + d.learning.searches.length },
}
/** Returns the data without one part. */
export function without(d: Data, part: Part): Data {
  const L = (x: Partial<Data['learning']>): Data => ({ ...d, learning: { ...d.learning, ...x } }), M = (x: Partial<Data['main']>): Data => ({ ...d, main: { ...d.main, ...x } })
  switch (part) {
    case 'time': return L({ time: {} })
    case 'assessments': return L({ attempts: [] })
    case 'revision': return L({ cards: [], revisit: [] })
    case 'notes': return M({ notes: [] })
    case 'portfolio': return L({ portfolio: [], evidence: [] })
    case 'goals': return L({ goals: [], sessions: [] })
    case 'paths': return L({ paths: [], current: undefined, skipped: [] })
    case 'saved': return M({ bookmarks: [] })
    case 'history': return { ...M({ history: [] }), learning: { ...d.learning, searches: [] } }
    case 'lessons': return M({ lessons: {}, topics: {}, answers: {}, projects: {} })
    case 'lab': return { ...d, lab: { runs: {}, saves: [] }, security: { model: emptyModel, watch: {} } }
  }
}
export const nothing = (d: Data): Data => { const bare = (Object.keys(parts) as Part[]).reduce(without, d); return { ...bare, learning: emptyLearning() } }

/* ---- The copy before a change ---- */
const base = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('substrate-undo', 1); r.onupgradeneeded = () => r.result.createObjectStore('copy'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
async function ask<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> { const db = await base(); try { return await new Promise<T>((ok, no) => { const t = db.transaction('copy', mode), r = run(t.objectStore('copy')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error) }) } finally { db.close() } }
const store = (raw: string) => ask('readwrite', (s) => s.put(raw, 'last')), stored = () => ask<unknown>('readonly', (s) => s.get('last')).catch(() => undefined)
export async function lastCopy(): Promise<Backup | undefined> { const raw = await stored(), x = typeof raw === 'string' ? open(raw) : undefined; return x?.ok ? x.backup : undefined }
export const dropCopy = () => ask('readwrite', (s) => s.delete('last')).catch(() => undefined)

/** Changes over to other data, and keeps the present state as the copy to go back to. If the new data does not fit, nothing changes, the older copy included. */
export async function exchange(d: Data): Promise<{ ok: boolean; before: Data }> {
  const before = now(), text = JSON.stringify(wrap(before)), old = await stored()
  let safe = true
  // Without a safe place for the present state, it is handed out as a file before anything changes.
  try { await store(text) } catch { safe = false; download(`substrate-before-${new Date().toISOString().slice(0, 10)}.json`, text, 'application/json') }
  const ok = put(d)
  if (!ok && safe) await (typeof old === 'string' ? store(old) : dropCopy()).catch(() => undefined)
  return { ok, before }
}

/** Hands a text or a picture to the browser as a file. */
export function download(name: string, content: BlobPart, type: string) { const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10_000) }

/** Joins what this window has not written yet with what another one has written, and writes the result. `base` is the text from which this window began. */
export function joinStored(name: string, base: string | undefined, reread: () => void) {
  const mine = now(); reread()
  const theirs = now(), from = (() => { try { return (JSON.parse(base ?? '') as { state?: unknown }).state } catch { return undefined } })(), part = <T extends object>(read: (raw: unknown) => T, key: 'learning' | 'main' | 'lab' | 'security'): T => read(from ? joinThree(read(from), read(mine[key]), read(theirs[key])) : merge(mine, theirs)[key])
  if (name === 'substrate') useStore.setState(part(readMain, 'main')); else if (name === 'substrate-learning') useLearning.setState(part(readLearning, 'learning')); else if (name === 'substrate-lab') useLab.setState(part(readLab, 'lab')); else if (name === 'substrate-security') useSecurity.setState(part(readKept, 'security'))
}
