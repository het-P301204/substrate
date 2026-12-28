/** Personal paths: made from a track, from a path of the curriculum, or from nothing. */
import { allBefore, getTopic, lessonsIn, paths as curriculumPaths, type Topic } from '@/content'
import { itemOf, type Item } from './catalogue'
import { addDays, between, dayOf } from './days'
import { blocking, covered, itemDone, type Records } from './progress'
import { newId } from './store'
import { getTrack, practiceFor, projectsFor } from './tracks'
import type { Day, LearningPathItem, Milestone, Pace, PersonalPath, Share } from './types'

export interface Draft { from?: string; name: string; about: string; modules: { title: string; topics: string[] }[] }
/** Tracks and the paths of the curriculum, in the same shape. */
export function draftOf(id: string): Draft | undefined {
  const t = getTrack(id); if (t) return { from: t.id, name: t.name, about: t.about, modules: t.modules }
  const p = curriculumPaths.find((x) => x.id === id); return p && { from: p.id, name: p.name, about: p.promise, modules: p.modules }
}
const item = (kind: LearningPathItem['kind'], ref: string, optional?: true): LearningPathItem => ({ id: newId(), kind, ref, ...(optional ? { optional } : {}) })
/** The items for one topic: its written lessons, or the topic itself while no lesson exists. */
export const itemsFor = (topic: string): LearningPathItem[] => { const written = lessonsIn(topic); return written.length ? written.map((l) => item('lesson', l.id)) : [item('topic', topic)] }
/** Gentle keeps practice to the easier experiments and leaves out projects. Steep asks for everything. */
export function build(draft: Draft, difficulty: Pace, with_: { practice: boolean; projects: boolean } = { practice: true, projects: true }): PersonalPath {
  const items: LearningPathItem[] = [], milestones: Milestone[] = [], used = new Set<string>(), all = draft.modules.flatMap((m) => m.topics)
  const once = (kind: 'experiment' | 'project', id: string) => { const k = `${kind}:${id}`; if (used.has(k)) return false; used.add(k); return true }
  const projects = projectsFor(all), optional = difficulty === 'steep' ? undefined : true
  const teaches = new Set(all), taught = new Set<string>(), practice = practiceFor(all).filter((e) => difficulty !== 'gentle' || e.level <= 2)
  for (const m of draft.modules) {
    for (const t of m.topics) {
      items.push(...itemsFor(t)); taught.add(t)
      // An experiment waits until every topic of the path that it touches has been there.
      if (with_.practice) for (const e of practice) if (e.topics.every((x) => taught.has(x) || !teaches.has(x)) && once('experiment', e.id)) items.push(item('experiment', e.id, optional))
    }
    const known = new Set([...taught, ...[...taught].flatMap((t) => [...allBefore(t)].filter((x) => !teaches.has(x)))])
    if (with_.projects && difficulty !== 'gentle') for (const p of projects.filter((x) => m.topics.includes(x.topics[0]) && x.topics.every((t) => known.has(t))).slice(0, difficulty === 'steep' ? 4 : 2)) if (once('project', p.id)) items.push(item('project', p.id, optional))
    const last = items.at(-1); if (last) milestones.push({ id: newId(), title: m.title, after: last.id })
  }
  return { id: newId(), from: draft.from, name: draft.name, about: draft.about, status: 'active', difficulty, created: Date.now(), items, milestones }
}
export const blank = (name: string, about = ''): PersonalPath => ({ id: newId(), name, about, status: 'active', difficulty: 'steady', created: Date.now(), items: [], milestones: [] })

/* ---- Changes ---- each returns a new path */
/** A milestone whose item goes away moves to the item before it. */
export function remove(p: PersonalPath, id: string): PersonalPath {
  const i = p.items.findIndex((x) => x.id === id); if (i < 0) return p
  const before = p.items[i - 1], items = p.items.filter((x) => x.id !== id)
  return { ...p, items, milestones: p.milestones.flatMap((m) => (m.after !== id ? [m] : before && !p.milestones.some((x) => x.after === before.id) ? [{ ...m, after: before.id }] : [])) }
}
export function move(p: PersonalPath, id: string, to: number): PersonalPath {
  const i = p.items.findIndex((x) => x.id === id); if (i < 0) return p
  const goal = Math.max(0, Math.min(p.items.length - 1, to)); if (goal === i) return p
  // A milestone closes a part, and does not hang on one item. So it stays where it is, and the item crosses it.
  const ends = p.milestones.map((m) => ({ m, at: p.items.findIndex((x) => x.id === m.after) })), marks = ends.map((e) => e.at).filter((n) => n >= 0).sort((a, b) => a - b), start = (marks.filter((n) => n < i).at(-1) ?? -1) + 1, end = marks.find((n) => n >= i) ?? p.items.length - 1
  // The only item of its part changes places with its neighbour, or the part would be empty.
  const alone = start === end, border = !alone && Math.abs(goal - i) === 1 && (goal > i ? end === i : start === i && i > 0)
  const place = (at: number) => (at < 0 || alone ? at : border ? (goal > i ? (at === i ? i - 1 : at) : at === i - 1 ? i : at) : at >= i && at < goal ? at - 1 : at < i && at >= goal ? at + 1 : at)
  // One step across a border moves only the border.
  const items = p.items.filter((x) => x.id !== id); items.splice(border ? i : goal, 0, p.items[i])
  return { ...p, items, milestones: ends.map(({ m, at }) => (items[place(at)] ? { ...m, after: items[place(at)].id } : m)) }
}
export const has = (p: PersonalPath, kind: string, ref: string) => p.items.some((x) => x.kind === kind && x.ref === ref)
/** Puts something new where it belongs: after the last item that it needs, and otherwise at the end. */
export function add(p: PersonalPath, kind: LearningPathItem['kind'], ref: string): PersonalPath {
  if (has(p, kind, ref)) return p
  const topics = itemOf(kind, ref)?.topics ?? [], needs = new Set([...topics.flatMap((t) => [...allBefore(t)]), ...(kind === 'experiment' || kind === 'project' ? topics : [])])
  const of = (x: LearningPathItem) => itemOf(x.kind, x.ref)?.topics ?? [], study = (x: LearningPathItem) => x.kind === 'lesson' || x.kind === 'topic', items = [...p.items]
  // An earlier lesson of the same topic comes first as well.
  const siblings = kind === 'lesson' ? lessonsIn(topics[0] ?? '').map((l) => l.id) : [], earlier = new Set(siblings.slice(0, siblings.indexOf(ref))), later = new Set(siblings.slice(siblings.indexOf(ref) + 1))
  const last = items.findLastIndex((x) => study(x) && (of(x).some((t) => needs.has(t)) || (x.kind === 'lesson' && earlier.has(x.ref))))
  // Without anything it needs, it goes right before the first thing that needs it.
  const user = last < 0 && (kind === 'lesson' || kind === 'topic') ? items.findIndex((x) => (x.kind === 'lesson' && later.has(x.ref)) || of(x).some((t) => topics.some((n) => allBefore(t).has(n) || (!study(x) && t === n)))) : -1
  const made = item(kind, ref); items.splice(last >= 0 ? last + 1 : user >= 0 ? user : items.length, 0, made)
  // Practice that uses the new topic, and stood before it, moves behind it.
  let out: PersonalPath = { ...p, items }
  if (study(made)) for (const x of items.slice(0, items.indexOf(made))) if (!study(x) && of(x).some((t) => topics.includes(t))) out = move(out, x.id, out.items.findIndex((y) => y.id === made.id))
  return out
}
/** Sorts by prerequisites and otherwise keeps the order. Experiments and projects follow the last topic they need. */
export function sorted(p: PersonalPath): PersonalPath {
  const of = (i: LearningPathItem) => itemOf(i.kind, i.ref)?.topics ?? [], study = (i: LearningPathItem) => i.kind === 'lesson' || i.kind === 'topic'
  const left = [...p.items], out: LearningPathItem[] = []
  while (left.length) {
    const open = new Set(left.filter(study).flatMap(of)), k = left.findIndex((i) => { const own = new Set(of(i)); return ![...own].some((t) => [...allBefore(t)].some((b) => open.has(b) && !own.has(b)) || (!study(i) && open.has(t))) })
    out.push(...left.splice(Math.max(0, k), 1))
  }
  return { ...p, items: out }
}

/* ---- Reading a path ---- */
export interface PathItem extends LearningPathItem { item?: Item; done: boolean }
export const read = (p: PersonalPath, r: Records): PathItem[] => p.items.map((x) => { const i = itemOf(x.kind, x.ref); return { ...x, item: i, done: !!i && itemDone(x.kind, x.ref, r) } })
/** Items that come before something they need, with the topics that come later. */
export function misplaced(p: PersonalPath): Map<string, Topic[]> {
  const out = new Map<string, Topic[]>(), study = p.items.map((x) => (x.kind === 'lesson' || x.kind === 'topic' ? itemOf(x.kind, x.ref)?.topics[0] : undefined)), last = new Map<string, number>()
  study.forEach((t, i) => t && last.set(t, i))
  p.items.forEach((x, i) => { const own = itemOf(x.kind, x.ref)?.topics ?? [], needs = [...new Set(study[i] ? own.flatMap((t) => getTopic(t)?.prerequisites.map((n) => n.topic) ?? []) : own)].filter((n) => !(study[i] && own.includes(n)) && (last.get(n) ?? -1) > i); if (needs.length) out.set(x.id, needs.map((n) => getTopic(n)!)) })
  return out
}
/** Topics a path needs, does not teach, and the learner has not covered. */
export function gaps(p: PersonalPath, r: Records): Topic[] {
  const of = (study: boolean) => p.items.filter((x) => (x.kind === 'lesson' || x.kind === 'topic') === study).flatMap((x) => itemOf(x.kind, x.ref)?.topics ?? []), own = new Set(of(true))
  // An experiment or project uses its topics without teaching them.
  const used = of(false).filter((t) => !own.has(t) && !r.skipped.includes(t) && getTopic(t) && !covered(getTopic(t)!, r))
  return [...new Set([...[...own].flatMap((t) => (getTopic(t) ? blocking(getTopic(t)!, r).map((x) => x.topic) : [])), ...used])].filter((t) => !own.has(t)).map((t) => getTopic(t)!)
}
export interface PathProgress { all: Share; must: Share; /** Estimated minutes of what is left, optional parts left out. */ left: number; milestones: { m: Milestone; done: boolean; share: Share }[]; finished: boolean }
export function progress(p: PersonalPath, r: Records): PathProgress {
  const items = read(p, r).filter((x) => x.item), must = items.filter((x) => !x.optional), of = (l: PathItem[]): Share => ({ done: l.filter((x) => x.done).length, total: l.length })
  // Reached means this part and everything before it. A part that holds only offers needs one of them.
  let from = 0, so = true
  const milestones = [...p.milestones].map((m) => ({ m, at: p.items.findIndex((x) => x.id === m.after) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map(({ m, at }) => { const ids = new Set(p.items.slice(from, at + 1).map((x) => x.id)), share = of(must.filter((x) => ids.has(x.id))); from = at + 1; so &&= share.done === share.total && items.some((x) => ids.has(x.id) && (x.done || !x.optional)); return { m, done: so, share } })
  return { all: of(items), must: of(must), left: must.filter((x) => !x.done).reduce((n, x) => n + x.item!.minutes, 0), milestones, finished: must.length > 0 && must.every((x) => x.done) }
}
/** The first things that are open, in the order of the path. */
export const nextItems = (p: PersonalPath, r: Records, most = 3) => read(p, r).filter((x) => x.item && !x.done).slice(0, most)
/** What a target date asks for, in minutes a week. An estimate. */
export function paceFor(left: number, target: Day, today: Day = dayOf()) { const days = between(today, target); return days <= 0 ? undefined : (left / days) * 7 }
/** When a path would end at this many minutes a week. */
export const endAt = (left: number, week: number, today: Day = dayOf()): Day | undefined => (week > 0 ? addDays(today, Math.ceil((left / week) * 7)) : undefined)
/** Changes how much practice a path asks for. What is done stays, and so does everything the learner put in order. */
export function adapt(p: PersonalPath, difficulty: Pace, r: Records): PersonalPath {
  const practical = (i: LearningPathItem) => i.kind === 'experiment' || i.kind === 'project', draft = p.from ? draftOf(p.from) : undefined
  // Only practice for topics that are still on the path. What the learner took away stays away.
  const teaches = new Set(p.items.filter((i) => !practical(i)).flatMap((i) => itemOf(i.kind, i.ref)?.topics ?? []))
  let out: PersonalPath = { ...p, difficulty }
  if (difficulty === 'gentle') for (const i of p.items) if (practical(i) && !itemDone(i.kind, i.ref, r) && (i.kind === 'project' || (itemOf(i.kind, i.ref)?.level ?? 1) > 2)) out = remove(out, i.id)
  if (difficulty !== 'gentle' && draft) for (const i of build(draft, difficulty).items) if (practical(i) && teaches.has(itemOf(i.kind, i.ref)?.topics[0] ?? '')) out = add(out, i.kind, i.ref)
  return { ...out, items: out.items.map((i) => { if (!practical(i)) return i; const { optional: _, ...rest } = i; return difficulty === 'steep' ? rest : { ...rest, optional: true } }) }
}
export const paceNames: Record<Pace, { name: string; about: string }> = {
  gentle: { name: 'Gentle', about: 'Lessons and the easier experiments. No projects.' },
  steady: { name: 'Steady', about: 'Lessons, with experiments and projects as an offer.' },
  steep: { name: 'Steep', about: 'Experiments and projects belong to it, and more of them.' },
}
/** Items by milestone, so that a long path reads in parts. What comes after the last one stands at the end. */
export function parts(p: PersonalPath): { milestone?: Milestone; items: LearningPathItem[] }[] {
  const ends = new Map(p.milestones.map((m) => [m.after, m])), out: { milestone?: Milestone; items: LearningPathItem[] }[] = []
  let now: LearningPathItem[] = []
  for (const i of p.items) { now.push(i); const m = ends.get(i.id); if (m) { out.push({ milestone: m, items: now }); now = [] } }
  return now.length ? [...out, { items: now }] : out
}
