/** What the command center says, worked out from the records. Nothing here is guessed: where a record is missing, the part is missing too. */
import { getLesson, getSubject, getTopic, domain, lessons, sectionTitles, topicsIn, type DomainId, type LessonSummary, type SectionId } from '@/content'
import { discoveries, type Discovery } from '@/content/discoveries'
import type { LabRoomId } from '@/labs/experiments'
import type { Item } from '@/lib/store'
import { entries } from './calendar'
import { builtIn, domainOfExperiment, experiments, experimentsWith, itemOf } from './catalogue'
import { addDays, dayOf } from './days'
import { active, byDay, events } from './history'
import { current, goalNow } from './goals'
import { nextItems } from './paths'
import { covered, projectBegun, projectDone, type Records } from './progress'
import { recommend } from './recommend'
import { isDue, queue } from './revision'
import type { LearningEvent, Recommendation } from './types'

type Visit = Item & { at: number }
/** The lesson that was read last and is not finished. */
export interface Resume { lesson: LessonSummary; domain: DomainId; chapter: string; at?: SectionId; parts: { id: SectionId; name: string; seen: boolean }[]; seen: number; updated: number; /** Estimated from the length of the lesson. */ left: number }
export function resume(r: Records): Resume | undefined {
  const found = Object.entries(r.lessons).filter(([id, x]) => !x.done && x.seen.length > 0 && getLesson(id)).sort((a, b) => b[1].updated - a[1].updated)[0]; if (!found) return
  const lesson = getLesson(found[0])!, x = found[1], t = getTopic(lesson.topic)!, parts = lesson.sections.map((id) => ({ id, name: sectionTitles[id], seen: x.seen.includes(id) })), seen = parts.filter((p) => p.seen).length
  return { lesson, domain: lesson.domain, chapter: getSubject(t.subject)?.chapters.find((c) => c.id === t.chapter)?.name ?? t.name, at: lesson.sections.includes(x.at as SectionId) ? (x.at as SectionId) : undefined, parts, seen, updated: x.updated, left: Math.max(1, Math.round(lesson.minutes * (1 - seen / parts.length))) }
}
/** The lesson that was finished last. */
export const lastDone = (r: Records) => Object.entries(r.lessons).filter(([id, x]) => x.done && getLesson(id)).sort((a, b) => b[1].done! - a[1].done!).map(([id]) => getLesson(id)!)[0]

/** Somebody who has just arrived. */
export const isNew = (r: Records) => !Object.keys(r.lessons).length && !Object.values(r.runs).some((x) => x.done || x.steps.length) && !r.paths.length && !r.notes.length && !Object.keys(r.topics).length
export const FIRST = 'what-is-electricity'
/** Suggestions, without the lesson that stands under “Continue” already. */
export const suggestions = (r: Records, most = 5): Recommendation[] => { const now = resume(r)?.lesson.id ?? (isNew(r) ? FIRST : undefined); return recommend(r, most + 1).filter((x) => !(x.kind === 'lesson' && x.id === now)).slice(0, most) }
export const basis: Record<Recommendation['from'], string> = { path: 'From your path', prerequisite: 'Needed first', revision: 'Before you forget it', weak: 'From your answers', goal: 'For your goal', project: 'From your projects', curriculum: 'From what you know' }

export interface Brief { /** Where one stands. */ now: string; next?: string; /** What today holds. Only what is there. */ today: { text: string; to: string }[] }
export function brief(r: Records, today = dayOf()): Brief {
  const on = resume(r), done = lastDone(r), first = suggestions(r, 1)[0], path = r.paths.find((p) => p.id === r.current && p.status === 'active')
  const now = on ? `You are in the middle of “${on.lesson.title}”, in ${domain(on.domain).name}.` : done ? `You last finished “${done.title}”, in ${domain(done.domain).name}.` : path ? `You follow “${path.name}”.` : 'This page will know where you are, once you have begun. Here is a good place.'
  const due = queue(r.cards, r.preferences.revision.most).length, list: Brief['today'] = []
  if (due) list.push({ text: due === 1 ? 'One card is due for revision' : `${due} cards are due for revision`, to: '/learning/revision' })
  for (const e of entries(r, today, 1).filter((x) => x.session && !x.done).slice(0, 2)) list.push({ text: `Planned${e.at ? ` for ${e.at}` : ' for today'}: ${e.title}`, to: e.href ?? '/learning/calendar' })
  for (const g of current(r, today).filter((x) => x.span === 'day' || x.span === 'week').slice(0, 2)) { const n = goalNow(g, r, today); if (!n.reached) list.push({ text: `“${g.title}”: ${n.now} of ${n.target}`, to: '/learning/goals' }) }
  return { now, next: first && !on && !isNew(r) ? `Next: “${first.title}”.` : undefined, today: list }
}

export interface Figure { id: string; value: string; name: string; to: string }
/** At most six, and only those that have a record behind them. */
export function figures(r: Records, history: Pick<Visit, 'href'>[] = [], today = dayOf()): Figure[] {
  const read = Object.values(r.lessons).filter((x) => x.done).length, seen = explored(r, history).length, paths = r.paths.filter((p) => p.status === 'active').length, due = r.cards.filter((c) => isDue(c, today)).length, building = projectsNow(r).length, days = byDay(r, addDays(today, -13), 14).filter(active).length, tried = Object.values(r.runs).filter((x) => x.done).length
  const all: [string, number, string, string][] = [['lessons', read, read === 1 ? 'lesson finished' : 'lessons finished', '/learning/analytics'], ['domains', seen, seen === 1 ? 'domain explored' : 'domains explored', '/learn'], ['experiments', tried, tried === 1 ? 'experiment finished' : 'experiments finished', '/lab/experiments'], ['paths', paths, paths === 1 ? 'path you follow' : 'paths you follow', '/learning/paths'], ['due', due, due === 1 ? 'card to revise' : 'cards to revise', '/learning/revision'], ['projects', building, building === 1 ? 'project in progress' : 'projects in progress', '/learning/portfolio'], ['days', days, days === 1 ? 'active day in the last two weeks' : 'active days in the last two weeks', '/learning/calendar']]
  return all.filter(([, n]) => n > 0).slice(0, 6).map(([id, n, name, to]) => ({ id, value: String(n), name, to }))
}
export const projectsNow = (r: Records) => [...r.portfolio.filter((p) => p.status === 'building').map((p) => ({ id: p.id, name: p.name, to: `/learning/portfolio/${p.id}` })), ...builtIn.filter((p) => projectBegun(p.id, r) && !projectDone(p.id, r) && !r.portfolio.some((x) => x.project === p.id)).map((p) => ({ id: p.id, name: p.title, to: p.href }))]

export interface Ground { id: DomainId; done: number; total: number; begun: number; /** What is open there: begun lessons first, then those whose prerequisites are there. */ open: LessonSummary[] }
/** The domains in which anything was read, marked, tried or opened, the fullest first. */
export function explored(r: Records, history: Pick<Visit, 'href'>[] = []): Ground[] {
  const met = new Set<string>()
  for (const id of Object.keys(r.lessons)) { const l = getLesson(id); if (l && (r.lessons[id].done || r.lessons[id].seen.length)) met.add(l.domain) }
  for (const id of Object.keys(r.topics)) { const t = getTopic(id); if (t) met.add(t.domain) }
  for (const id of Object.keys(r.runs)) { const d = r.runs[id].done || r.runs[id].steps?.length ? domainOfExperiment(id) : undefined; if (d) met.add(d) }
  for (const h of history) { const d = /^\/learn\/([a-z-]+)(?:\/|$)/.exec(h.href)?.[1]; if (d && topicsIn(d as DomainId).length) met.add(d) }
  return [...met].map((id) => {
    const all = lessons.filter((l) => l.domain === id), ready = (l: LessonSummary) => getTopic(l.topic)!.prerequisites.every((p) => r.skipped.includes(p.topic) || covered(getTopic(p.topic)!, r))
    const left = all.filter((l) => !r.lessons[l.id]?.done), begun = left.filter((l) => r.lessons[l.id]?.seen.length).sort((a, b) => r.lessons[b.id].updated - r.lessons[a.id].updated)
    return { id: id as DomainId, done: all.length - left.length, total: all.length, begun: begun.length, open: [...begun, ...left.filter((l) => !begun.includes(l) && ready(l))].slice(0, 3) }
  }).sort((a, b) => b.done / b.total - a.done / a.total || b.begun - a.begun)
}

export interface Bench { id: string; title: string; href: string; minutes: number; why: string; question: string; lab: LabRoomId }
/** An experiment that belongs to what one is learning, and that is not finished. */
export function bench(r: Records): Bench {
  const on = resume(r), done = lastDone(r), path = r.paths.find((p) => p.id === r.current && p.status === 'active'), next = path && nextItems(path, r, Infinity).find((x) => x.kind === 'experiment')
  const make = (id: string, why: string): Bench | undefined => { const e = experiments.find((x) => x.id === id), i = e && itemOf('experiment', id); return e && i ? { id, title: e.title, href: i.href, minutes: e.minutes, why, question: e.question, lab: e.lab } : undefined }
  const open = (topic: string | undefined) => (topic ? experimentsWith(topic).filter((e) => !r.runs[e.id]?.done).sort((a, b) => a.topics.indexOf(topic) - b.topics.indexOf(topic) || a.level - b.level)[0] : undefined)
  const begun = Object.entries(r.runs).filter(([id, x]) => !x.done && x.steps.length > 0 && itemOf('experiment', id)).sort((a, b) => b[1].updated - a[1].updated)[0]
  if (begun) { const b = make(begun[0], 'You began it, and it is not finished.'); if (b) return b }
  for (const [l, why] of [[on?.lesson, 'It belongs to the lesson you are reading.'], [done, `It puts “${done?.title}” into practice.`]] as const) { const e = open(l?.topic), b = e && make(e.id, why); if (b) return b }
  if (next) { const b = make(next.ref, `It is a step of “${path!.name}”.`); if (b) return b }
  const place = on?.domain ?? done?.domain, near = place && experiments.filter((e) => domainOfExperiment(e.id) === place && !r.runs[e.id]?.done).sort((a, b) => a.level - b.level)[0]
  return (near && make(near.id, `It belongs to ${domain(place).name}, where you are learning.`)) ?? make((experiments.find((e) => !r.runs[e.id]?.done && e.level === 1) ?? experiments[0]).id, 'A good first one. It needs nothing before it.')!
}

/** One curated question for each day. What was opened already comes last. `turn` moves on from there. */
export function discovery(history: Pick<Visit, 'href'>[], turn = 0, today = dayOf()): Discovery {
  const known = (d: Discovery) => history.some((h) => h.href === `/visualizations/${d.visual}` || h.href === `/learn/${d.lesson}`), day = Math.floor(new Date(`${today}T12:00`).getTime() / 864e5), n = discoveries.length, turned = discoveries.map((_, i) => discoveries[(i + day) % n])
  return [...turned.filter((d) => !known(d)), ...turned.filter(known)][((turn % n) + n) % n]
}

const visitKinds = { lesson: 'visited', topic: 'explored', device: 'explored', visualization: 'explored', domain: 'explored', lab: 'visited', experiment: 'visited', project: 'visited' } as const
export interface Moment { key: string; at: number; what: string; title: string; to: string; domain?: DomainId }
const said: Record<LearningEvent['kind'], string> = { lesson: 'Finished a lesson', experiment: 'Finished an experiment', project: 'Finished a project', assessment: 'Tested yourself', review: 'Revised', note: 'Wrote a note', skill: 'Proved a skill', topic: 'Understood a topic', achievement: 'Reached a mark' }
/** What was done and what was opened, newest first. A page counts once, by the strongest thing that happened to it. */
export function moments(r: Records, history: Pick<Visit, 'href' | 'title' | 'type' | 'at'>[], most = 6): Moment[] {
  const did: Moment[] = events(r).map((e) => ({ key: `${e.kind}:${e.ref}`, at: e.at, what: said[e.kind], title: e.title, to: e.href, domain: e.domain })), have = new Set(did.map((m) => m.to))
  const seen: Moment[] = history.flatMap((h) => { const kind = visitKinds[h.type as keyof typeof visitKinds]; return kind && !have.has(h.href) ? [{ key: `visit:${h.href}`, at: h.at, what: kind === 'explored' ? 'Explored' : 'Opened', title: h.title, to: h.href }] : [] })
  const built: Moment[] = r.portfolio.filter((p) => p.status !== 'done').map((p) => ({ key: `project:${p.id}`, at: p.created, what: 'Added a project', title: p.name, to: `/learning/portfolio/${p.id}` }))
  return [...did, ...seen, ...built].sort((a, b) => b.at - a.at).slice(0, most)
}
