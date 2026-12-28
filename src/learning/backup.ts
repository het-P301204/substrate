/** Copies of everything the learner made: written, checked, joined. No React and no storage in here, see `keep.ts` for those. */
import { getLesson, getTopic } from '@/content'
import { readSaved, type Run, type Save } from '@/labs/persistence/store'
import type { LessonProgress } from '@/lib/store'
import { readKept } from '@/security/store'
import { emptyModel, type ThreatModel } from '@/security/threats'
import { getBuiltIn } from './catalogue'
import { dayOf } from './days'
import { goalNow, kindWords, spanWords } from './goals'
import { read as readPath } from './paths'
import { lessonStates, type Records } from './progress'
import { isInside, isObject, readPlain, type MainData } from './read'
import { getSkill, skillLevels, skills, skillLevel } from './skills'
import { readLearning, type LearningData } from './store'

export { isInside }
export type { MainData }
export interface LabData { runs: Record<string, Run>; saves: Save[] }
export interface SecurityData { model: ThreatModel; watch: Record<string, number[]> }
export interface Data { learning: LearningData; main: MainData; lab: LabData; security: SecurityData; /** Checked one by one when they are put in, by `importPictures`. */ pictures?: unknown[] }
export interface Backup { format: 'substrate-backup'; version: 1; made: number; data: Data }

/* ---- Reading ---- */
const when = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 8.64e15
const only = <T>(x: Record<string, T>, ok: (key: string) => unknown) => Object.fromEntries(Object.entries(x).filter(([k]) => ok(k)))
/** For files: also asks the curriculum, and limits the length of notes. */
export function readMain(raw: unknown): MainData {
  const x = readPlain(raw, true)
  return { ...x, topics: only(x.topics, getTopic), lessons: only(x.lessons, getLesson), answers: only(x.answers, (k) => getLesson(k.slice(0, k.indexOf('.')))), projects: only(x.projects, getBuiltIn) }
}

/** A file larger than this is not opened. */
export const LARGEST = 150_000_000
/** `left`: entries that are in the file and could not be used, by name. */
export type Opened = { ok: true; backup: Backup; left: { name: string; n: number }[] } | { ok: false; why: string }
/** Opens a file somebody chose. Nothing in it is trusted: each entry passes the same checks as the storage of the browser, and what is broken is left out. */
export function open(raw: string): Opened {
  if (raw.length > LARGEST) return { ok: false, why: 'The file is larger than any copy this app makes.' }
  let x: unknown
  // Names that mean something to the language itself are never names of entries.
  try { x = JSON.parse(raw, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v)) } catch { return { ok: false, why: 'The file is damaged, or it is not a copy made by this app.' } }
  if (!isObject(x) || x.format !== 'substrate-backup' || !isObject(x.data)) return { ok: false, why: 'This is not a copy made by this app.' }
  if (typeof x.version !== 'number' || x.version > 1) return { ok: false, why: 'The copy comes from a newer version of the app. Load the newer version first.' }
  if (x.version !== 1) return { ok: false, why: 'The copy has an unknown version.' }
  const d = x.data, learning = readLearning(d.learning)
  const data: Data = { learning: { ...learning, cards: learning.cards.filter((c) => getTopic(c.topic)) }, main: readMain(d.main), lab: readLab(d.lab), security: readKept(d.security), ...(Array.isArray(d.pictures) ? { pictures: d.pictures.filter(isObject).slice(0, 5000) } : {}) }
  return { ok: true, backup: { format: 'substrate-backup', version: 1, made: when(x.made) ? x.made : 0, data }, left: missing(d, data) }
}
/** Compares what the file holds with what passed. */
function missing(raw: Record<string, unknown>, d: Data): { name: string; n: number }[] {
  const at = (area: string, key: string) => { const a = raw[area], x = isObject(a) ? a[key] : undefined; return Array.isArray(x) ? x.length : isObject(x) ? Object.keys(x).length : 0 }, size = (x: object) => (Array.isArray(x) ? x.length : Object.keys(x).length)
  const main = { lessons: 'lessons', topics: 'topics', answers: 'answers in lessons', projects: 'projects with ticks', notes: 'notes', bookmarks: 'bookmarks' } as const, learning = { paths: 'paths', goals: 'goals', sessions: 'calendar entries', time: 'days with recorded time', cards: 'revision cards', attempts: 'assessments', evidence: 'proofs of skills', portfolio: 'portfolio entries' } as const, lab = { runs: 'experiments', saves: 'saved benches' } as const
  const of = <T, K extends keyof T & string>(area: string, names: Record<K, string>, now: T) => (Object.keys(names) as K[]).map((k) => ({ name: names[k], n: at(area, k) - size(now[k] as object) }))
  return [...of('main', main, d.main), ...of('learning', learning, d.learning), ...of('lab', lab, d.lab)].filter((x) => x.n > 0)
}
export const readLab = (x: unknown): LabData => { const { runs, saves } = readSaved(x); return { runs: Object.fromEntries(Object.entries(runs).filter(([k]) => k.length < 120).slice(0, 2000)), saves: saves.slice(0, 2000) } }
export const wrap = (data: Data, made = Date.now()): Backup => ({ format: 'substrate-backup', version: 1, made, data })

/** What is in a copy, in words. */
export const inside = (d: Data): { name: string; n: number }[] => [
  { name: 'Lessons begun or finished', n: Object.keys(d.main.lessons).length }, { name: 'Notes', n: d.main.notes.length }, { name: 'Bookmarks', n: d.main.bookmarks.length }, { name: 'Experiments and saved benches', n: Object.keys(d.lab.runs).length + d.lab.saves.length },
  { name: 'Paths', n: d.learning.paths.length }, { name: 'Goals', n: d.learning.goals.length }, { name: 'Calendar entries', n: d.learning.sessions.length }, { name: 'Revision cards', n: d.learning.cards.length }, { name: 'Assessments', n: d.learning.attempts.length },
  { name: 'Portfolio entries', n: d.learning.portfolio.length }, { name: 'Proofs of skills', n: d.learning.evidence.length }, { name: 'Days with recorded time', n: Object.keys(d.learning.time).length }, { name: 'Pictures', n: d.pictures?.length ?? 0 },
]

/* ---- Joining ---- */
/** Entries of both sides. Where both have the same one, `better` decides, and without a reason to change, what is here stays. */
function join<T>(here: T[], there: T[], key: (x: T) => string, better: (h: T, t: T) => T = (h) => h): T[] { const all = new Map(here.map((x) => [key(x), x])); for (const t of there) { const k = key(t), h = all.get(k); all.set(k, h ? better(h, t) : t) } return [...all.values()] }
const id = (x: { id: string }) => x.id
const both = (a: string[], b: string[]) => [...new Set([...a, ...b])]
const newer = <T extends { updated: number }>(h: T, t: T) => (t.updated > h.updated ? t : h)
const keys = <T>(a: Record<string, T>, b: Record<string, T>, one: (h: T, t: T) => T) => { const out = { ...a }; for (const [k, t] of Object.entries(b)) out[k] = Object.hasOwn(out, k) ? one(out[k], t) : t; return out }
const first = (a?: number, b?: number) => (a === undefined ? b : b === undefined ? a : Math.min(a, b))
/** Pictures are not here: `importPictures` adds those that are missing. Progress only grows: whatever is finished on one side is finished. Preferences, theme and the current path stay as they are here. */
export function merge(h: Data, t: Data): Data {
  const lesson = (a: LessonProgress, b: LessonProgress): LessonProgress => { const done = first(a.done, b.done); return { at: newer(a, b).at, seen: both(a.seen, b.seen), updated: Math.max(a.updated, b.updated), ...(done ? { done } : {}) } }
  const run = (a: Run, b: Run): Run => { const done = first(a.done, b.done); return { ...newer(a, b), ...(done ? { done } : {}) } }
  // The side that was revised last knows best when a card is due.
  const seen = (c: LearningData['cards'][number]) => c.history.at(-1)?.at ?? 0
  return {
    main: {
      ...h.main, bookmarks: join(h.main.bookmarks, t.main.bookmarks, (x) => x.href), history: join(h.main.history, t.main.history, (x) => x.href, (a, b) => (b.at > a.at ? b : a)).sort((a, b) => b.at - a.at).slice(0, 60), notes: join(h.main.notes, t.main.notes, id, newer).sort((a, b) => b.updated - a.updated),
      topics: keys(h.main.topics, t.main.topics, (a, b) => (a === 'done' ? a : b)), lessons: keys(h.main.lessons, t.main.lessons, lesson), answers: { ...t.main.answers, ...h.main.answers }, projects: keys(h.main.projects, t.main.projects, both),
    },
    learning: {
      ...h.learning, current: h.learning.current ?? t.learning.current, profile: { name: h.learning.profile.name || t.learning.profile.name, started: Math.min(h.learning.profile.started, t.learning.profile.started) },
      paths: join(h.learning.paths, t.learning.paths, id), goals: join(h.learning.goals, t.learning.goals, id), sessions: join(h.learning.sessions, t.learning.sessions, id), evidence: join(h.learning.evidence, t.learning.evidence, id), portfolio: join(h.learning.portfolio, t.learning.portfolio, id), attempts: join(h.learning.attempts, t.learning.attempts, id), cards: join(h.learning.cards, t.learning.cards, id, (a, b) => (seen(b) > seen(a) ? b : a)),
      skipped: both(h.learning.skipped, t.learning.skipped), revisit: both(h.learning.revisit, t.learning.revisit), searches: both(h.learning.searches, t.learning.searches).slice(0, 12),
      // A copy of this device holds the same minutes again, so the larger number counts and not the sum.
      time: keys(h.learning.time, t.learning.time, (a, b) => keys(a as Record<string, number>, b as Record<string, number>, Math.max)),
    },
    lab: { runs: keys(h.lab.runs, t.lab.runs, run), saves: join(h.lab.saves, t.lab.saves, id, newer) },
    security: { model: JSON.stringify(h.security.model) === JSON.stringify(emptyModel) ? t.security.model : h.security.model, watch: { ...t.security.watch, ...h.security.watch } },
  }
}

/* ---- Two windows ---- */
type Tree = Record<string, unknown>
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const keyOf = (x: unknown) => (isObject(x) ? (typeof x.id === 'string' ? x.id : typeof x.href === 'string' ? x.href : undefined) : typeof x === 'string' ? x : undefined)
const lastSeen = (x: Tree) => { const h = x.history, l = Array.isArray(h) ? (h.at(-1) as { at?: number } | undefined) : undefined; return l?.at ?? 0 }
/** Joins two states that began as the same one. What only one side changed is taken from that side, and something that is gone on one side stays gone, unless the other side has changed it meanwhile.
 *  Where both changed the same value, this window wins, because its change is the later one. */
function three(base: unknown, mine: unknown, theirs: unknown, sums = false): unknown {
  if (same(mine, theirs) || same(theirs, base)) return mine
  if (same(mine, base)) return theirs
  if (sums && typeof mine === 'number' && typeof theirs === 'number') return mine + theirs - (typeof base === 'number' ? base : 0)
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [], all = [...mine, ...theirs, ...b]; if (!all.every((x) => keyOf(x) !== undefined)) return mine
    const map = (l: unknown[]) => new Map(l.map((x) => [keyOf(x)!, x])), B = map(b), M = map(mine), T = map(theirs), out = new Map<string, unknown>()
    const put = (k: string) => { if (!out.has(k)) { const x = entry(B, M, T, k); if (x !== undefined) out.set(k, x) } }
    // New ones of this window stand first where they stood first, and otherwise last.
    for (const k of M.keys()) { if (B.has(k) || T.has(k)) break; put(k) }
    for (const k of [...T.keys(), ...M.keys()]) put(k)
    return [...out.values()]
  }
  if (isObject(mine) && isObject(theirs)) {
    // A card and its history belong together, and so do the parts of a note or a bench that was changed on both sides.
    if ('schedule' in mine && 'schedule' in theirs) return lastSeen(theirs) > lastSeen(mine) ? theirs : mine
    if (typeof mine.updated === 'number' && typeof theirs.updated === 'number' && !('seen' in mine)) return theirs.updated > mine.updated ? theirs : mine
    const b = isObject(base) ? base : {}, side = (x: Tree) => new Map(Object.entries(x).filter(([, v]) => v !== undefined)), B = side(b), M = side(mine), T = side(theirs)
    return Object.fromEntries([...new Set([...M.keys(), ...T.keys()])].flatMap((k) => { const x = entry(B, M, T, k, sums || k === 'time'); return x === undefined ? [] : [[k, x]] }))
  }
  return mine
}
function entry(B: Map<string, unknown>, M: Map<string, unknown>, T: Map<string, unknown>, k: string, sums = false) {
  if (M.has(k) && T.has(k)) return three(B.get(k), M.get(k), T.get(k), sums)
  const left = M.has(k) ? M.get(k) : T.get(k); return B.has(k) && same(left, B.get(k)) ? undefined : left
}
export const joinThree = <T extends object>(base: T, mine: T, theirs: T): T => { const plain = (x: T): unknown => JSON.parse(JSON.stringify(x, (_, v) => (isObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))); return three(plain(base), plain(mine), plain(theirs)) as T }

/* ---- Tables ---- */
type Cell = string | number | undefined
/** A cell that begins like a formula would be run by a spreadsheet. A quotation mark in front keeps it text. */
export const cell = (x: Cell) => { if (x === undefined) return ''; if (typeof x === 'number') return String(Math.round(x * 100) / 100); const safe = /^[\s]*[=+\-@\t\r]/.test(x) ? `'${x}` : x; return /[",\r\n;]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe }
export const csv = (head: string[], rows: Cell[][]) => [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'
const iso = (at?: number) => (at ? new Date(at).toISOString() : undefined)
export const tables: { id: string; name: string; about: string; make: (r: Records) => string }[] = [
  { id: 'progress', name: 'Progress', about: 'Each lesson that was begun, with its state and dates', make: (r) => { const states = lessonStates(r); return csv(['lesson', 'title', 'domain', 'topic', 'state', 'last read', 'finished'], Object.entries(r.lessons).flatMap(([k, l]) => { const x = getLesson(k); return x ? [[k, x.title, x.domain, x.topic, states.get(k), iso(l.updated), iso(l.done)]] : [] })) } },
  { id: 'time', name: 'Recorded time', about: 'Minutes for each day and page', make: (r) => csv(['day', 'page', 'minutes'], Object.entries(r.time).sort().flatMap(([d, all]) => Object.entries(all).map(([k, s]) => [d, k, (s ?? 0) / 60]))) },
  { id: 'cards', name: 'Revision cards', about: 'Every card with its plan', make: (r) => csv(['card', 'topic', 'front', 'back', 'due', 'interval in days', 'ease', 'times in a row', 'forgotten', 'reviews'], r.cards.map((c) => [c.id, c.topic, c.front, c.back, c.schedule.due, c.schedule.interval, c.schedule.ease, c.schedule.reps, c.schedule.lapses, c.history.length])) },
  { id: 'assessments', name: 'Assessments', about: 'Every answer, with how sure you were', make: (r) => csv(['date', 'assessment', 'mode', 'question', 'topic', 'score', 'sure', 'seconds'], r.attempts.flatMap((a) => a.responses.map((x) => [iso(a.at), a.scope.title, a.mode, x.question, x.topic, x.score, x.sure, x.seconds]))) },
  { id: 'goals', name: 'Goals', about: 'What you set yourself, and where it stands', make: (r) => csv(['goal', 'why', 'period', 'counts', 'now', 'target', 'from', 'until', 'status'], r.goals.map((g) => { const n = goalNow(g, r); return [g.title, g.why, spanWords[g.span], kindWords[g.kind][1], n.now, n.target, g.from, g.until, g.status] })) },
  { id: 'skills', name: 'Skills', about: 'Levels, and the proofs you wrote', make: (r) => csv(['skill', 'level', 'date', 'proof'], skills.flatMap((s): Cell[][] => { const own = r.evidence.filter((e) => e.skill === s.id), level = skillLevels[skillLevel(s.id, r)].name; return own.length ? own.map((e) => [s.name, level, iso(e.at), e.text]) : [[s.name, level, undefined, undefined]] })) },
  { id: 'portfolio', name: 'Portfolio', about: 'Your projects', make: (r) => csv(['project', 'field', 'status', 'started', 'finished', 'technologies', 'hardware', 'software', 'about', 'results', 'links'], r.portfolio.map((p) => [p.name, p.field, p.status, p.started, p.finished, p.technologies.join('; '), p.hardware.join('; '), p.software.join('; '), p.about, p.results, p.links.map((l) => l.url).join(' ')])) },
]

/* ---- One text to read ---- */
const line = (x: string) => x.replace(/\s+/g, ' ').trim()
export function toMarkdown(r: Records, today = dayOf()): string {
  const out: string[] = [`# My learning, ${today}`, ''], add = (title: string, lines: string[]) => { if (lines.length) out.push(`## ${title}`, '', ...lines, '') }
  const states = lessonStates(r), names = { none: 'not started', started: 'in progress', done: 'completed', revise: 'needs revision', mastered: 'mastered' }
  add('Lessons', Object.entries(r.lessons).sort((a, b) => (a[1].done ?? Infinity) - (b[1].done ?? Infinity)).flatMap(([k, l]) => { const x = getLesson(k); return x ? [`- ${x.title}: ${names[states.get(k)!]}${l.done ? `, finished ${dayOf(l.done)}` : ''}`] : [] }))
  add('Paths', r.paths.flatMap((p) => [`### ${line(p.name)}`, '', ...(p.about ? [p.about, ''] : []), ...readPath(p, r).map((x) => `- [${x.done ? 'x' : ' '}] ${x.item?.title ?? x.ref}${x.optional ? ' (optional)' : ''}`), '']))
  add('Goals', r.goals.map((g) => { const n = goalNow(g, r); return `- ${line(g.title)}: ${n.now} of ${n.target}, ${spanWords[g.span].toLowerCase()}${g.until ? `, until ${g.until}` : ''}${g.status === 'active' ? '' : ` (${g.status})`}${g.why ? `. ${line(g.why)}` : ''}` }))
  add('Calendar', [...r.sessions].sort((a, b) => a.day.localeCompare(b.day)).map((s) => `- [${s.done ? 'x' : ' '}] ${s.day}${s.at ? ` ${s.at}` : ''} ${line(s.title)}`))
  add('Skills', skills.flatMap((s) => { const own = r.evidence.filter((e) => e.skill === s.id), level = skillLevel(s.id, r); return level === 'none' ? [] : [`- ${s.name}: ${skillLevels[level].name}`, ...own.map((e) => `  - ${dayOf(e.at)}: ${line(e.text)}`)] }))
  add('Portfolio', r.portfolio.flatMap((p) => [`### ${line(p.name)}`, '', ...([['About', p.about], ['Goals', p.objectives], ['Notes', p.notes], ['Difficulties', p.challenges], ['Results', p.results]] as const).flatMap(([k, v]) => (v.trim() ? [`**${k}.** ${v}`, ''] : [])), ...(p.skills.length ? [`Skills: ${p.skills.map((x) => getSkill(x)?.name ?? x).join(', ')}`, ''] : []), ...p.links.map((l) => `- [${line(l.label) || l.url}](${l.url})`), '']))
  add('Assessments', [...r.attempts].sort((a, b) => a.at - b.at).map((a) => `- ${dayOf(a.at)} ${line(a.scope.title)}: ${Math.round((a.responses.reduce((n, x) => n + x.score, 0) / Math.max(1, a.responses.length)) * 100)}% of ${a.responses.length} questions`))
  add('My own revision cards', r.cards.filter((c) => c.front !== undefined).flatMap((c) => [`- **${line(c.front!)}**`, `  ${line(c.back ?? '')}`]))
  add('Notes', r.notes.flatMap((n) => [`### ${line(n.title || n.body.split('\n')[0].slice(0, 80)) || 'A note'}`, '', ...(n.tags.length || n.folder ? [`*${[n.folder, ...n.tags.map((x) => `#${x}`)].filter(Boolean).join(' ')}*`, ''] : []), n.body, ...(n.about ? ['', `Written on: ${n.about.title}`] : []), '']))
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'
}
