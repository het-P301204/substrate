/** What to do next, and why. Nothing is recommended whose prerequisites are open, unless the learner chose to skip them. */
import { getLesson, getTopic, lessons, lessonsIn, topicHref, topics, unlocks, type LessonSummary, type Topic } from '@/content'
import { builtIn, domainOfExperiment, experiments, experimentsWith, getBuiltIn, itemOf } from './catalogue'
import { dayOf } from './days'
import { goalNow } from './goals'
import { nextItems, type PathItem } from './paths'
import { getSkill } from './skills'
import { blocking, covered, finished, lessonStates, projectBegun, projectDone, weakTopics, type Records } from './progress'
import { isDue, queue } from './revision'
import type { Recommendation } from './types'

const names = (list: string[]) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`)
/** The first thing to learn on the way to a topic: the deepest prerequisite that is open and has nothing open below it. */
export function firstStep(t: Topic, r: Records, seen = new Set<string>()): Topic {
  if (seen.has(t.id)) return t
  seen.add(t.id)
  const open = blocking(t, r).map((p) => getTopic(p.topic)!).sort((a, b) => a.level - b.level)
  return open.length ? firstStep(open[0], r, seen) : t
}
/** A lesson that was begun opens where it was left. */
const intoLesson = (l: LessonSummary, r: Records) => ({ kind: 'lesson' as const, id: l.id, title: l.title, href: r.lessons[l.id]?.seen.length ? `/learn/${l.id}#${r.lessons[l.id].at}` : `/learn/${l.id}`, minutes: l.minutes })
/** The lesson of a topic that comes next, or its page when no lesson is written. */
export function stepInto(t: Topic, r: Records): Pick<Recommendation, 'kind' | 'id' | 'title' | 'href' | 'minutes'> {
  const l = lessonsIn(t.id).find((x) => !r.lessons[x.id]?.done)
  return l ? intoLesson(l, r) : { kind: 'topic', id: t.id, title: t.name, href: topicHref(t), minutes: 10 }
}
/** A way to a topic that respects its prerequisites. Says what it is for, and offers to skip. */
function towards(t: Topic, r: Records, from: Recommendation['from'], why: string, step?: PathItem): Recommendation {
  const first = firstStep(t, r)
  // The path may ask for one lesson of a topic, and that is the one to open.
  if (first.id === t.id) return { ...(step?.kind === 'lesson' ? intoLesson(getLesson(step.ref)!, r) : stepInto(t, r)), from, why }
  const direct = t.prerequisites.find((p) => p.topic === first.id)?.why
  return { ...stepInto(first, r), from: 'prerequisite', skip: [first.id], why: direct ? `“${t.name}” is next, and builds on this: ${direct}.` : `It is the first open step on the way to “${t.name}”, which is next.` }
}

export function recommend(r: Records, most = 6): Recommendation[] {
  const out: Recommendation[] = [], have = new Set<string>(), add = (x?: Recommendation) => { if (x && !have.has(`${x.kind}:${x.id}`)) { have.add(`${x.kind}:${x.id}`); out.push(x) } }
  const known = (ids: string[]) => ids.every((id) => r.skipped.includes(id) || covered(getTopic(id)!, r))
  const states = lessonStates(r), reach = { gentle: 0, steady: 1, steep: 2 }[r.preferences.difficulty]

  // 1. The path that the learner follows leads.
  const path = r.paths.find((p) => p.id === r.current && p.status === 'active')
  // The next step that is asked for comes first. An offer that stands before it follows, and never holds the path up.
  const steps = path ? nextItems(path, r, Infinity) : [], must = steps.findIndex((x) => !x.optional), chosen = must < 0 ? steps.slice(0, 2) : [steps[must], ...steps.slice(0, must).slice(-1)]
  if (path) for (const x of chosen) {
    const i = x.item!, t = getTopic(i.topics[0])
    if (x.kind === 'lesson' || x.kind === 'topic') add(t && towards(t, r, 'path', `It is the next step of “${path.name}”.`, x))
    else { const open = i.topics.map((id) => getTopic(id)!).filter((y) => !covered(y, r) && !r.skipped.includes(y.id)); if (open.length) add(towards(open.sort((a, b) => a.level - b.level)[0], r, 'path', `“${i.title}” is next on “${path.name}”, and uses it.`)); else add({ kind: x.kind, id: x.ref, title: i.title, href: i.href, minutes: i.minutes, from: 'path', why: `It puts into practice what “${path.name}” has covered so far.` }) }
  }
  // 2. A lesson that was begun and left.
  const begun = Object.entries(r.lessons).filter(([id, l]) => !l.done && l.seen.length && states.has(id)).sort((a, b) => b[1].updated - a[1].updated)[0]
  if (begun) { const l = lessons.find((x) => x.id === begun[0])!, open = blocking(getTopic(l.topic)!, r); if (!open.length) add({ kind: 'lesson', id: l.id, title: l.title, href: `/learn/${l.id}#${begun[1].at}`, minutes: l.minutes, from: 'curriculum', why: `You read ${begun[1].seen.length} of ${l.sections.length} parts, and can go on where you stopped.` }) }
  // 3. Revision that is due.
  const due = queue(r.cards, r.preferences.revision.most)
  if (due.length) add({ kind: 'revision', id: 'due', title: due.length === 1 ? 'Revise one card' : `Revise ${due.length} cards`, href: '/learning/revision', minutes: Math.max(1, Math.round(due.length * 0.5)), from: 'revision', why: 'They are due today. A short look now takes less time than learning them again.' })
  // Lessons that the learner marked, one at a time.
  const marked = r.revisit.flatMap((id) => (r.lessons[id]?.done ? lessons.filter((l) => l.id === id) : []))[0]
  if (marked) add({ kind: 'lesson', id: marked.id, title: marked.title, href: `/learn/${marked.id}`, minutes: marked.minutes, from: 'revision', why: 'You marked it for another look.' })
  // 4. What went badly.
  for (const id of weakTopics(r).slice(0, 2)) {
    const t = getTopic(id)!, l = lessonsIn(id)[0], e = experimentsWith(id).find((x) => !r.runs[x.id]?.done && known(x.topics))
    if (l && finished(states.get(l.id))) add({ kind: 'lesson', id: l.id, title: l.title, href: `/learn/${l.id}`, minutes: l.minutes, from: 'weak', why: `Your answers about ${t.name} were often wrong or guessed. Reading it once more will help most.` })
    else if (e && covered(t, r)) add({ kind: 'experiment', id: e.id, title: e.title, href: itemOf('experiment', e.id)!.href, minutes: e.minutes, from: 'weak', why: `${t.name} is weak at the moment, and trying it out often helps more than reading.` })
    else add(towards(t, r, 'weak', `Your answers about ${t.name} were often wrong or guessed.`))
  }
  // 5. Goals: the next step of a path, what a skill still lacks, an open experiment, or a lesson in a domain.
  for (const g of r.goals.filter((x) => { if (x.status !== 'active' || x.from > dayOf()) return false; const n = goalNow(x, r); return !n.reached && !n.over }).slice(0, 4)) {
    const why = `It counts towards your goal “${g.title}”.`, bench = (list: { id: string; topics: string[] }[]) => { const e = list.find((x) => !r.runs[x.id]?.done && known(x.topics)), i = e && itemOf('experiment', e.id); if (i) add({ kind: 'experiment', id: i.ref, title: i.title, href: i.href, minutes: i.minutes, from: 'goal', why }); return !!i }
    if (g.kind === 'path') { const p = r.paths.find((x) => x.id === g.path && x.id !== path?.id && x.status === 'active'), n = p && nextItems(p, r, Infinity).find((x) => !x.optional && (x.kind === 'lesson' || x.kind === 'topic')); if (n) add(towards(getTopic(n.item!.topics[0])!, r, 'goal', why, n)); continue }
    if (g.kind === 'skill') { const k = getSkill(g.skill ?? ''), t = k?.topics.map((x) => getTopic(x)!).find((x) => !covered(x, r)); if (t) add(towards(t, r, 'goal', why)); else if (k) bench(experiments.filter((e) => k.experiments.includes(e.id))); continue }
    if (g.kind === 'experiments') { bench(experiments.filter((e) => !g.domain || domainOfExperiment(e.id) === g.domain)); continue }
    if (!g.domain || (g.kind !== 'lessons' && g.kind !== 'minutes')) continue
    const t = topics.filter((x) => x.domain === g.domain && lessonsIn(x.id).length && !covered(x, r)).sort((a, b) => a.level - b.level)[0]; if (t) add(towards(t, r, 'goal', why))
  }
  // 6. Projects: one that was begun, and one that everything is there for.
  const begunProject = builtIn.find((p) => projectBegun(p.id, r) && !projectDone(p.id, r) && !r.portfolio.some((x) => x.project === p.id && x.status === 'paused'))
  if (begunProject) add({ kind: 'project', id: begunProject.id, title: begunProject.title, href: begunProject.href, minutes: begunProject.hours * 60, from: 'project', why: 'You have begun this project, and it is not finished yet.' })
  const ready = builtIn.find((p) => !projectBegun(p.id, r) && !projectDone(p.id, r) && p.topics.every((t) => covered(getTopic(t)!, r)))
  if (ready) add({ kind: 'project', id: ready.id, title: ready.title, href: ready.href, minutes: ready.hours * 60, from: 'project', why: `You know ${names(ready.topics.map((t) => getTopic(t)!.name))}, which is all it needs.` })
  // 7. New lessons that are open. How far ahead they reach is the learner's choice.
  const learnt = topics.filter((t) => covered(t, r)), top = learnt.length ? Math.max(...learnt.map((t) => t.level)) : 1, last = [...lessons].filter((l) => r.lessons[l.id]?.done).sort((a, b) => r.lessons[b.id].done! - r.lessons[a.id].done!)[0]
  const open = topics.filter((t) => lessonsIn(t.id).length && !covered(t, r) && !blocking(t, r).length && t.level <= Math.max(1, top + reach))
  const near = new Set(last ? unlocks(last.topic).map((t) => t.id) : [])
  for (const t of open.sort((a, b) => Number(near.has(b.id)) - Number(near.has(a.id)) || Number(b.domain === last?.domain) - Number(a.domain === last?.domain) || a.level - b.level)) {
    if (out.length >= most) break
    const built = t.prerequisites.map((p) => getTopic(p.topic)!).filter((p) => covered(p, r)).map((p) => p.name)
    add({ ...stepInto(t, r), from: 'curriculum', why: near.has(t.id) && last ? `“${last.title}” opened it up.` : built.length ? `You already know ${names(built.slice(0, 2))}, which it builds on.` : 'It needs nothing before it, so it is a good place to begin.' })
  }
  return out.slice(0, most)
}
/** Topics that stand in the way of the most others, among those that something already begun needs. */
export function knowledgeGaps(r: Records): { topic: Topic; for: Topic[] }[] {
  const wanted = topics.filter((t) => covered(t, r) || r.topics[t.id] === 'started' || lessonsIn(t.id).some((l) => r.lessons[l.id]?.seen.length)), all = new Map<string, Topic[]>()
  for (const t of wanted) for (const p of t.prerequisites) { const q = getTopic(p.topic)!; if (!covered(q, r)) all.set(q.id, [...(all.get(q.id) ?? []), t]) }
  return [...all].map(([id, list]) => ({ topic: getTopic(id)!, for: list })).sort((a, b) => b.for.length - a.for.length || a.topic.level - b.topic.level)
}
export const dueCards = (r: Records) => r.cards.filter((c) => isDue(c))
export const titleOfProject = (id: string) => getBuiltIn(id)?.title
