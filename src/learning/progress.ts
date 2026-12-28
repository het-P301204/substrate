/** Progress, worked out from the records each time. Nothing here is stored. */
import { domains, getTopic, lessons, lessonsIn, subjects, topics as allTopics, topicsIn, type DomainId, type Topic } from '@/content'
import type { LessonProgress, Note, TopicStatus } from '@/lib/store'
import type { Run } from '@/labs/persistence/store'
import { builtIn, domainOfExperiment, experiments, getBuiltIn } from './catalogue'
import { dayOf } from './days'
import { settled, weak } from './revision'
import type { LearningData } from './store'
import type { Day, DomainProgress, GroupProgress, ItemKind, LessonState, QuestionResponse, RevisionCard, Share } from './types'

/** All records of the learner, read from their three homes. */
export interface Records extends LearningData {
  lessons: Record<string, LessonProgress>
  topics: Record<string, TopicStatus>
  ticks: Record<string, string[]>
  notes: Note[]
  runs: Record<string, Run>
}
/** A right answer that was a guess proves nothing. */
export const counts = (r: QuestionResponse) => (r.sure === 'guess' ? 0 : r.score)
/** The lesson a card belongs to: questions of a lesson are called `question:<lesson>.<question>`. */
export function lessonOfCard(c: Pick<RevisionCard, 'id' | 'topic'>) {
  if (!c.id.startsWith('question:')) return
  // A question of the bank belongs to a topic. It says something about a lesson only when the topic has just one.
  if (c.id.startsWith('question:bank:')) { const own = lessonsIn(c.topic); return own.length === 1 ? own[0].id : undefined }
  return /^question:([a-z0-9-]+)\./.exec(c.id)?.[1]
}

export interface Proof { lesson: string; answers: number; right: number; /** Different days with answers. */ days: number; cards: number; settled: number; weak: number }
/** What was answered long ago says little about today. Judged are the last ten answers. */
export const RECENT = 10
export function proofs(r: Records): Map<string, Proof> {
  const all = new Map<string, Proof & { on: Set<Day> }>(), of = (id: string) => { let p = all.get(id); if (!p) all.set(id, (p = { lesson: id, answers: 0, right: 0, days: 0, cards: 0, settled: 0, weak: 0, on: new Set() })); return p }
  for (const a of [...r.attempts].sort((x, y) => y.at - x.at)) for (const x of a.responses) if (x.lesson) { const p = of(x.lesson); if (p.answers < RECENT) { p.answers++; p.right += counts(x); p.on.add(dayOf(a.at)) } }
  for (const c of r.cards) { const id = lessonOfCard(c); if (id) { const p = of(id); p.cards++; if (settled(c)) p.settled++; if (weak(c)) p.weak++ } }
  for (const p of all.values()) p.days = p.on.size
  return all
}
/** Read to the end is not the same as understood for good. Mastered asks for proof, on different days:
 *  either five answers of which nearly all were right, spread over two days or more, or three cards that are known over three weeks. And nothing weak. */
export function lessonState(id: string, r: Records, all = proofs(r)): LessonState {
  const l = r.lessons[id], p = all.get(id)
  if (!l?.done) return l && l.seen?.length ? 'started' : 'none'
  if (r.revisit.includes(id)) return 'revise'
  if (p) {
    // One card that was forgotten is ordinary. Two of them, or half of what there is, ask for the lesson again.
    if (p.weak >= 2 || p.weak * 2 >= Math.max(1, p.cards) || (p.answers >= 3 && p.right / p.answers < 0.6)) return 'revise'
    if (p.weak === 0 && ((p.answers >= 5 && p.days >= 2 && p.right / p.answers >= 0.85) || (p.cards >= 3 && p.settled >= 3 && p.settled / p.cards >= 0.75))) return 'mastered'
  }
  return 'done'
}
export const lessonStates = (r: Records): Map<string, LessonState> => { const all = proofs(r); return new Map(lessons.map((l) => [l.id, lessonState(l.id, r, all)])) }
export const finished = (s: LessonState | undefined) => s === 'done' || s === 'revise' || s === 'mastered'

export const experimentDone = (id: string, r: Records) => !!r.runs[id]?.done
/** A project of the app is done when its entry in the portfolio says so. */
export const projectDone = (id: string, r: Records) => r.portfolio.some((p) => p.project === id && p.status === 'done')
export const projectBegun = (id: string, r: Records) => !!r.ticks[id]?.length || r.portfolio.some((p) => p.project === id && p.status !== 'idea')

/** A topic is covered when the learner says that it is understood, or when every written lesson about it is finished. */
export function covered(t: Topic, r: Pick<Records, 'topics' | 'lessons'>) {
  if (r.topics[t.id] === 'done') return true
  const written = lessonsIn(t.id); return written.length > 0 && written.every((l) => r.lessons[l.id]?.done)
}
/** Prerequisites that still stand in the way. Those the learner chose to skip do not. */
export const blocking = (t: Topic, r: Pick<Records, 'topics' | 'lessons' | 'skipped'>) => t.prerequisites.filter((p) => !r.skipped.includes(p.topic) && !covered(getTopic(p.topic)!, r))

/** A lesson also counts as done on a path when the learner says that its topic is understood. */
export function itemDone(kind: ItemKind, ref: string, r: Records) { return kind === 'lesson' ? !!r.lessons[ref]?.done || r.topics[lessons.find((l) => l.id === ref)?.topic ?? ''] === 'done' : kind === 'topic' ? covered(getTopic(ref)!, r) : kind === 'experiment' ? experimentDone(ref, r) : projectDone(ref, r) }

/** Recorded minutes for each key, over all days or some of them. */
export function minutes(r: Pick<Records, 'time'>, from?: Day, to?: Day): Map<string, number> {
  const all = new Map<string, number>()
  for (const [day, keys] of Object.entries(r.time)) if ((!from || day >= from) && (!to || day <= to)) for (const [k, s] of Object.entries(keys)) all.set(k, (all.get(k) ?? 0) + s! / 60)
  return all
}
export function domainOfKey(key: string): DomainId | undefined {
  const [kind, id] = key.split(':')
  if (kind === 'lesson') return lessons.find((l) => l.id === id)?.domain
  if (kind === 'topic') return getTopic(id)?.domain
  if (kind === 'experiment') return domainOfExperiment(id)
  return kind === 'project' ? getTopic(getBuiltIn(id)?.topics[0] ?? '')?.domain : undefined
}
const share = <T>(all: T[], ok: (x: T) => boolean): Share => ({ done: all.filter(ok).length, total: all.length })
/** Progress of any set of topics: a chapter, a subject, a domain, a path. */
export function groupOf(topics: Topic[], r: Records, states = lessonStates(r), spent = minutes(r)): GroupProgress {
  const ids = new Set(topics.map((t) => t.id)), own = lessons.filter((l) => ids.has(l.topic)), labs = experiments.filter((e) => ids.has(e.topics[0]))
  return { lessons: share(own, (l) => finished(states.get(l.id))), mastered: own.filter((l) => states.get(l.id) === 'mastered').length, experiments: share(labs, (e) => experimentDone(e.id, r)), topics: share(topics, (t) => covered(t, r)),
    minutes: [...own.map((l) => `lesson:${l.id}`), ...labs.map((e) => `experiment:${e.id}`), ...topics.map((t) => `topic:${t.id}`)].reduce((n, k) => n + (spent.get(k) ?? 0), 0) }
}
export function domainProgress(r: Records): DomainProgress[] { const states = lessonStates(r), spent = minutes(r); return domains.map((d) => ({ id: d.id, ...groupOf(topicsIn(d.id), r, states, spent) })) }

/** Subjects in the order of the curriculum, those without a written lesson left out. */
export function subjectProgress(r: Records) { const states = lessonStates(r), spent = minutes(r); return subjects.map((x) => ({ id: x.id, name: x.name, domain: x.domain, ...groupOf(x.chapters.flatMap((c) => c.topics), r, states, spent) })).filter((x) => x.lessons.total > 0) }
export interface Overview { minutes: number; lessons: Share; started: number; mastered: number; revise: number; topics: { explored: number; covered: number; total: number }; domains: Share; experiments: Share; projects: Share; own: number; attempts: number; accuracy?: number }
export function overview(r: Records): Overview {
  const states = lessonStates(r), all = [...states.values()], groups = domainProgress(r), answers = r.attempts.flatMap((a) => a.responses)
  const explored = new Set([...Object.keys(r.topics), ...Object.entries(r.lessons).filter(([, l]) => l.seen.length).flatMap(([id]) => lessons.find((l) => l.id === id)?.topic ?? []), ...Object.entries(r.runs).filter(([, x]) => x.steps.length || x.done).flatMap(([id]) => experiments.find((e) => e.id === id)?.topics[0] ?? [])].filter((id) => getTopic(id)))
  return {
    minutes: [...minutes(r).values()].reduce((a, b) => a + b, 0), lessons: share(all, finished), started: all.filter((s) => s === 'started').length, mastered: all.filter((s) => s === 'mastered').length, revise: all.filter((s) => s === 'revise').length,
    topics: { explored: explored.size, covered: allTopics.filter((t) => covered(t, r)).length, total: allTopics.length },
    // A domain without written lessons cannot be completed yet, and is not counted.
    domains: { done: groups.filter((g) => g.lessons.total > 0 && g.lessons.done === g.lessons.total).length, total: groups.filter((g) => g.lessons.total > 0).length },
    experiments: share(experiments, (e) => experimentDone(e.id, r)), projects: share(builtIn, (p) => projectDone(p.id, r)), own: r.portfolio.filter((p) => !p.project && p.status === 'done').length,
    attempts: r.attempts.length, accuracy: answers.length ? answers.reduce((n, x) => n + x.score, 0) / answers.length : undefined,
  }
}

/** How each topic went in assessments. Guesses do not help. Judged from three answers on. */
export interface TopicScore { topic: string; answers: number; score: number }
export function topicScores(r: Pick<Records, 'attempts'>, from = 0, most = Infinity): TopicScore[] {
  const all = new Map<string, { n: number; s: number }>()
  for (const a of [...r.attempts].sort((x, y) => y.at - x.at)) if (a.at >= from) for (const x of a.responses) { const t = all.get(x.topic) ?? { n: 0, s: 0 }; if (t.n < most) { t.n++; t.s += counts(x) } all.set(x.topic, t) }
  return [...all].map(([topic, { n, s }]) => ({ topic, answers: n, score: s / n })).sort((a, b) => a.score - b.score)
}
export const weakTopics = (r: Pick<Records, 'attempts' | 'cards'>): string[] => {
  const cards = new Map<string, number>(); for (const c of r.cards) if (weak(c)) cards.set(c.topic, (cards.get(c.topic) ?? 0) + 1)
  return [...new Set([...topicScores(r, 0, RECENT).filter((t) => t.answers >= 3 && t.score < 0.6).map((t) => t.topic), ...[...cards].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([t]) => t)])].filter((id) => getTopic(id))
}
export const strongTopics = (r: Pick<Records, 'attempts'>) => topicScores(r, 0, RECENT).filter((t) => t.answers >= 3 && t.score >= 0.85).reverse()
