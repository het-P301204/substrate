/** Checks at the border: whatever comes from storage or from a file passes here before it is used. Broken entries are left out, and never take the rest down.
 *  Every page loads this file, so it does not know the curriculum: `backup.ts` checks topics when a file is opened. */
import type { Mode } from '@/content'
import type { Item, ItemType, LessonProgress, Note, NoteKind, ThemeChoice, TopicStatus } from '@/lib/store'
import { isDay } from './days'
import type { AssessmentAttempt, LearningGoal, LearningSession, PersonalPath, PortfolioProject, RevisionCard, SkillEvidence, TimeRecord, UserPreferences, UserProfile } from './types'

type Obj = Record<string, unknown>
export const isObject = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
const text = (x: unknown, most = 400): x is string => typeof x === 'string' && x.length <= most
/** Only pages of this app: no other address, no script. A browser drops tabs and line breaks, so "/\t/x" would lead away. */
export const isInside = (x: unknown): x is string => text(x, 400) && /^\/(?![/\\])[^\s\\]*$/.test(x)
/** The longest note and folder that are kept. The editor stops at the same length. */
export const LONGEST_NOTE = 1_000_000, LONGEST_FOLDER = 400
const num = (x: unknown, from: number, to: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= from && x <= to
const one = <T extends string>(x: unknown, ...all: T[]): x is T => all.includes(x as T)
const at = (x: unknown): x is number => num(x, 0, 8.64e15)
const maybe = (x: unknown, ok: (x: unknown) => boolean) => x === undefined || ok(x)
const texts = (x: unknown, most = 60, long = 200): x is string[] => Array.isArray(x) && x.length <= most && x.every((y) => text(y, long))
/** Keeps the entries that are whole. */
export const list = <T>(x: unknown, ok: (y: Obj) => boolean, most = 20000): T[] => (Array.isArray(x) ? x.filter((y) => isObject(y) && ok(y)).slice(0, most) : []) as T[]

export const defaults: UserPreferences = { difficulty: 'steady', density: 'comfortable', motion: 'system', contrast: 'normal', text: 1, days: [], minutes: 30, revision: { most: 20, pace: 1, auto: true }, time: true, notify: { revision: false, sessions: false }, hidden: [], order: [], paths: [] }
export function readPreferences(x: unknown): UserPreferences {
  if (!isObject(x)) return defaults
  const r = isObject(x.revision) ? x.revision : {}, n = isObject(x.notify) ? x.notify : {}, d = defaults, pick = <T>(v: unknown, ok: boolean, or: T) => (ok ? (v as T) : or)
  return {
    difficulty: pick(x.difficulty, one(x.difficulty, 'gentle', 'steady', 'steep'), d.difficulty), density: pick(x.density, one(x.density, 'comfortable', 'compact'), d.density), motion: pick(x.motion, one(x.motion, 'system', 'less'), d.motion), contrast: pick(x.contrast, one(x.contrast, 'normal', 'more'), d.contrast),
    text: pick(x.text, [1, 1.125, 1.25].includes(x.text as number), d.text), days: pick(x.days, Array.isArray(x.days) && x.days.length <= 7 && x.days.every((v) => num(v, 0, 6) && Number.isInteger(v)), d.days), minutes: pick(x.minutes, num(x.minutes, 5, 600), d.minutes),
    revision: { most: pick(r.most, num(r.most, 1, 500), d.revision.most), pace: pick(r.pace, num(r.pace, 0.5, 2), d.revision.pace), auto: pick(r.auto, typeof r.auto === 'boolean', d.revision.auto) },
    time: pick(x.time, typeof x.time === 'boolean', d.time), notify: { revision: n.revision === true, sessions: n.sessions === true }, hidden: pick(x.hidden, texts(x.hidden), d.hidden), order: pick(x.order, texts(x.order), d.order), paths: pick(x.paths, texts(x.paths), d.paths),
  }
}
export const readProfile = (x: unknown): UserProfile => (isObject(x) && text(x.name, 80) && at(x.started) ? { name: x.name, started: x.started } : { name: '', started: Date.now() })

const kinds = ['lesson', 'topic', 'experiment', 'project'] as const
export const readPaths = (x: unknown) => list<PersonalPath>(x, (p) => text(p.id, 80) && text(p.name, 200) && text(p.about, 2000) && maybe(p.from, (y) => text(y, 80)) && one(p.status, 'active', 'paused', 'finished', 'archived') && one(p.difficulty, 'gentle', 'steady', 'steep') && at(p.created) && maybe(p.target, isDay)
  && Array.isArray(p.items) && p.items.length <= 2000 && p.items.every((i) => isObject(i) && text(i.id, 80) && one(i.kind, ...kinds) && text(i.ref, 120) && maybe(i.optional, (y) => typeof y === 'boolean'))
  && Array.isArray(p.milestones) && p.milestones.length <= 200 && p.milestones.every((m) => isObject(m) && text(m.id, 80) && text(m.title, 200) && text(m.after, 80) && maybe(m.due, isDay)), 200)
export const readGoals = (x: unknown) => list<LearningGoal>(x, (g) => text(g.id, 80) && text(g.title, 200) && text(g.why, 1000) && one(g.span, 'day', 'week', 'month', 'long') && one(g.kind, 'lessons', 'experiments', 'projects', 'minutes', 'revisions', 'questions', 'path', 'skill', 'steps') && num(g.target, 1, 100000)
  && maybe(g.domain, (y) => text(y, 40)) && maybe(g.path, (y) => text(y, 80)) && maybe(g.skill, (y) => text(y, 80)) && maybe(g.project, (y) => text(y, 80)) && Array.isArray(g.steps) && g.steps.length <= 100 && g.steps.every((s) => isObject(s) && text(s.id, 80) && text(s.text, 300) && maybe(s.done, at)) && isDay(g.from) && maybe(g.until, isDay) && one(g.status, 'active', 'paused', 'archived') && at(g.created), 1000)
export const readSessions = (x: unknown) => list<LearningSession>(x, (s) => text(s.id, 80) && isDay(s.day) && maybe(s.at, (y) => typeof y === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(y)) && num(s.minutes, 0, 1440) && one(s.kind, 'study', 'revision', 'assessment', 'deadline', 'milestone') && text(s.title, 200) && maybe(s.href, isInside) && maybe(s.done, at), 5000)
export function readTime(x: unknown): TimeRecord {
  if (!isObject(x)) return {}
  return Object.fromEntries(Object.entries(x).flatMap(([day, all]) => (isDay(day) && isObject(all) ? [[day, Object.fromEntries(Object.entries(all).filter(([k, v]) => k.length < 200 && num(v, 0, 86400)))]] : []))) as TimeRecord
}
export const readCards = (x: unknown) => list<RevisionCard>(x, (c) => text(c.id, 200) && text(c.topic, 80) && maybe(c.front, (y) => text(y, 4000)) && maybe(c.back, (y) => text(y, 8000)) && at(c.created) && isObject(c.schedule) && isDay(c.schedule.due) && num(c.schedule.interval, 0, 365) && num(c.schedule.ease, 1.3, 3) && num(c.schedule.reps, 0, 1e5) && num(c.schedule.lapses, 0, 1e5)
  && Array.isArray(c.history) && c.history.length <= 60 && c.history.every((h) => isObject(h) && at(h.at) && one(h.grade, 'again', 'hard', 'good', 'easy') && num(h.after, 0, 1e5)) && maybe(c.hard, (y) => typeof y === 'boolean') && maybe(c.paused, (y) => typeof y === 'boolean') && (!String(c.id).startsWith('own:') || (text(c.front, 4000) && text(c.back, 8000))))
export const readAttempts = (x: unknown) => list<AssessmentAttempt>(x, (a) => text(a.id, 80) && at(a.at) && isObject(a.scope) && one(a.scope.kind, 'topic', 'chapter', 'domain', 'path', 'weak', 'lesson') && text(a.scope.ref, 120) && text(a.scope.title, 200) && one(a.mode, 'practice', 'timed') && maybe(a.limit, (y) => num(y, 1, 86400)) && num(a.seconds, 0, 1e6)
  && Array.isArray(a.responses) && a.responses.length <= 300 && a.responses.every((r) => isObject(r) && text(r.question, 200) && text(r.topic, 80) && maybe(r.lesson, (y) => text(y, 80)) && num(r.score, 0, 1) && one(r.sure, 'sure', 'unsure', 'guess') && num(r.seconds, 0, 1e5)), 5000)
export const readEvidence = (x: unknown) => list<SkillEvidence>(x, (e) => text(e.id, 80) && text(e.skill, 80) && at(e.at) && text(e.text, 4000) && maybe(e.project, (y) => text(y, 80)), 5000)
/** Only addresses that a browser may open: no `javascript:` from a file. */
export const isLink = (x: unknown): x is string => text(x, 1000) && /^https?:\/\/[^\s]+$/i.test(x)
export const readPortfolio = (x: unknown) => list<PortfolioProject>(x, (p) => Number.isInteger(p.difficulty) && text(p.id, 80) && text(p.name, 200) && text(p.about, 8000) && one(p.field, 'electronics', 'pcb', 'embedded', 'architecture', 'systems', 'networking', 'iot', 'robotics', 'hardware-security', 'cybersecurity', 'cloud') && num(p.difficulty, 1, 4) && texts(p.technologies) && texts(p.hardware) && texts(p.software)
  && [p.objectives, p.notes, p.challenges, p.results].every((y) => text(y, 40000)) && texts(p.images) && Array.isArray(p.links) && p.links.length <= 60 && p.links.every((l) => isObject(l) && text(l.label, 200) && isLink(l.url)) && one(p.status, 'idea', 'building', 'paused', 'done') && at(p.created) && maybe(p.started, isDay) && maybe(p.finished, isDay) && maybe(p.project, (y) => text(y, 80)) && texts(p.lessons, 200) && texts(p.skills), 2000)

/* ---- The main store: lessons, notes and what else began before there was "My learning" ---- */
export interface MainData { theme: ThemeChoice; mode: Mode; bookmarks: Item[]; notes: Note[]; history: (Item & { at: number })[]; topics: Record<string, TopicStatus>; lessons: Record<string, LessonProgress>; answers: Record<string, number>; projects: Record<string, string[]> }
const words = (x: unknown, most: number, long = 200): string[] => (Array.isArray(x) ? [...new Set(x.filter((y): y is string => text(y, long)))].slice(0, most) : [])
const itemTypes: Record<ItemType, true> = { lesson: true, domain: true, topic: true, device: true, lab: true, term: true, diagram: true, path: true, visualization: true, project: true, handbook: true, engineering: true, experiment: true, note: true, learning: true }
const noteKinds: Record<NoteKind, true> = { quick: true, explanation: true, formula: true, code: true, research: true, troubleshooting: true, project: true, revision: true }
const isItem = (x: unknown) => isObject(x) && isInside(x.href) && text(x.title, 300) && typeof x.type === 'string' && Object.hasOwn(itemTypes, x.type)
const item = (x: Item): Item => ({ href: x.href, title: x.title, type: x.type })
const items = (x: unknown, most: number): Item[] => list<Item>(x, isItem, most).map(item)
const table = <T>(x: unknown, read: (value: unknown) => T | undefined): Record<string, T> => Object.fromEntries(Object.entries(isObject(x) ? x : {}).flatMap(([k, v]) => { const y = k.length < 200 ? read(v) : undefined; return y === undefined ? [] : [[k, y] as const] }))
function lesson(v: unknown): LessonProgress | undefined {
  if (!isObject(v)) return
  const seen = words(v.seen, 30, 40), done = at(v.done) && v.done > 0 ? v.done : undefined, updated = at(v.updated) ? v.updated : seen.length || done ? (done ?? 0) : undefined
  return updated === undefined ? undefined : { at: text(v.at, 40) ? v.at : 'intro', seen, updated, ...(done ? { done } : {}) }
}
/** Repairs what can be repaired and leaves out the rest. Does not know the curriculum. `strict` is for files: there, a note has a longest length. What is in the browser already is never dropped for being long. */
export function readPlain(raw: unknown, strict = false): MainData {
  const x = isObject(raw) ? raw : {}, body = strict ? LONGEST_NOTE : Infinity, folder = strict ? LONGEST_FOLDER : Infinity
  return {
    theme: x.theme === 'light' || x.theme === 'system' ? x.theme : 'dark', mode: x.mode === 'technical' ? 'technical' : 'simple', bookmarks: items(x.bookmarks, 5000),
    history: list<Item & { at: number }>(x.history, (h) => isItem(h) && at(h.at), 60).map((h) => ({ ...item(h), at: h.at })),
    notes: [...new Map(list<Note>(x.notes, (n) => text(n.id, 80) && text(n.body, body)).map((n): [string, Note] => { const created = at(n.created) ? n.created : at(n.updated) ? n.updated : 0; return [n.id, {
      id: n.id, title: text(n.title, 300) ? n.title : '', kind: Object.hasOwn(noteKinds, String(n.kind)) ? n.kind : 'quick', body: n.body, created, updated: at(n.updated) ? n.updated : created, links: items(n.links, 1000), folder: text(n.folder, folder) ? n.folder : '', tags: words(n.tags, 200, 60), images: words(n.images, 500, 80),
      ...(isItem(n.about) ? { about: item(n.about!) } : {}), ...(n.pinned === true ? { pinned: true } : {}),
    }] })).values()],
    topics: table(x.topics, (v) => (v === 'started' || v === 'done' ? v : undefined)), lessons: table(x.lessons, lesson),
    answers: table(x.answers, (v) => (num(v, 0, 19) && Number.isInteger(v) ? v : undefined)), projects: table(x.projects, (v) => (Array.isArray(v) ? words(v, 200) : undefined)),
  }
}
