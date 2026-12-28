/** The past: timeline, achievements, and the numbers behind the analytics. All of it is read from the records. */
import { domains, getTopic, lessons, topicHref, type DomainId, type Level } from '@/content'
import { getExperiment } from '@/labs/experiments/catalogue'
import { builtIn, domainOfExperiment, experiments, getBuiltIn, itemOf } from './catalogue'
import { addDays, between, dayOf, daysFrom, spanOf, weekOf } from './days'
import { domainOfKey, experimentDone, lessonStates, minutes, topicScores, type Records } from './progress'
import { share } from './revision'
import { getSkill } from './skills'
import type { Achievement, Day, LearningEvent, RevisionCard } from './types'

/** Newest first. Reviews of one day are one line. */
export function events(r: Records): LearningEvent[] {
  const out: LearningEvent[] = []
  for (const l of lessons) { const at = r.lessons[l.id]?.done; if (at) out.push({ at, kind: 'lesson', ref: l.id, title: l.title, href: `/learn/${l.id}`, domain: l.domain }) }
  for (const e of experiments) { const at = r.runs[e.id]?.done; if (at) out.push({ at, kind: 'experiment', ref: e.id, title: e.title, href: itemOf('experiment', e.id)!.href, domain: domainOfExperiment(e.id) }) }
  for (const p of r.portfolio) if (p.status === 'done' && p.finished) out.push({ at: new Date(`${p.finished}T12:00`).getTime(), kind: 'project', ref: p.id, title: p.name, href: `/learning/portfolio/${p.id}`, domain: p.project ? getTopic(getBuiltIn(p.project)?.topics[0] ?? '')?.domain : undefined })
  for (const a of r.attempts) out.push({ at: a.at, kind: 'assessment', ref: a.id, title: a.scope.title, href: `/learning/assessments/${a.id}`, detail: `${Math.round((a.responses.reduce((n, x) => n + x.score, 0) / Math.max(1, a.responses.length)) * 100)}% of ${a.responses.length} right` })
  for (const [d, x] of reviewsByDay(r.cards)) out.push({ at: x.last, kind: 'review', ref: d, title: x.n === 1 ? 'Revised one card' : `Revised ${x.n} cards`, href: '/learning/revision' })
  for (const n of r.notes) out.push({ at: n.created ?? n.updated, kind: 'note', ref: n.id, title: n.title || n.body.trim().split('\n')[0].slice(0, 80) || 'A note', href: `/learning/notes?note=${n.id}` })
  for (const e of r.evidence) out.push({ at: e.at, kind: 'skill', ref: e.id, title: `${getSkill(e.skill)?.name ?? 'A skill'}, on your own`, href: `/learning/skills#${e.skill}` })
  return out.sort((a, b) => b.at - a.at)
}

/* ---- Achievements ---- marks along the way, for looking back. None of them asks for a daily visit. */
const at = (times: number[], goal: number) => (times.length >= goal ? times.sort((a, b) => a - b)[goal - 1] : undefined)
export function achievements(r: Records): Achievement[] {
  const read = (ok: (l: (typeof lessons)[number]) => boolean) => lessons.filter(ok).flatMap((l) => r.lessons[l.id]?.done ?? []), of = (...topics: string[]) => read((l) => topics.includes(l.topic)), domain = (...d: DomainId[]) => read((l) => d.includes(l.domain))
  const lab = experiments.flatMap((e) => r.runs[e.id]?.done ?? []), done = r.portfolio.filter((p) => p.status === 'done' && p.finished), projects = done.map((p) => new Date(`${p.finished}T12:00`).getTime())
  const make = (id: string, name: string, about: string, times: number[], goal: number): Achievement => ({ id, name, about, now: Math.min(goal, times.length), goal, at: at(times, goal) })
  const first = domains.flatMap((d) => { const all = domain(d.id); return all.length ? [Math.min(...all)] : [] }), some = domains.filter((d) => lessons.some((l) => l.domain === d.id)).length
  const mastery = [...read(() => true)], half = Math.ceil(lessons.length / 2)
  return [
    make('first-lesson', 'First Lesson Completed', 'You read one lesson to its end.', read(() => true), 1),
    make('electronics-explorer', 'Electronics Explorer', 'Six lessons about electronics.', domain('electronics'), 6),
    make('binary-foundations', 'Binary Foundations', 'The lessons about counting, and about numbers in a computer.', of('number-bases', 'number-conversions', 'data-representation'), 4),
    make('cpu-explorer', 'CPU Architecture Explorer', 'Six lessons about processors and memory.', domain('computer-architecture'), 6),
    make('networking-basics', 'Networking Fundamentals', 'Eight lessons about networks.', domain('networking'), 8),
    make('first-lab', 'First Virtual Lab', 'You finished one experiment on a bench.', lab, 1),
    make('first-project', 'First Engineering Project', 'You finished something that you can show.', projects, 1),
    make('embedded-beginner', 'Embedded Systems Beginner', 'Five lessons about small computers and their software.', domain('embedded'), 5),
    make('linux-explorer', 'Linux Explorer', 'The lessons about Linux: its inside, its tools and its protection.', of('linux-internals', 'linux-terminal', 'linux-security'), 3),
    make('hardware-security', 'Hardware Security Researcher', 'Six lessons about trust in hardware and firmware.', of('hardware-security', 'attack-surfaces', 'root-of-trust', 'secure-boot', 'firmware-security', 'side-channels', 'hardware-reverse-engineering', 'defensive-analysis', 'supply-chain-security', 'cpu-vulnerabilities'), 6),
    make('security-basics', 'Cybersecurity Foundations', 'The first lessons about security: principles, threats, risk and cryptography.', of('cybersecurity-basics', 'hardware-threat-modelling', 'risk-governance', 'symmetric-encryption', 'public-key-cryptography', 'hashing-passwords'), 5),
    make('every-layer', 'All Around', `A lesson in every domain that has one, which is ${some} of them.`, first, some),
    (() => { const reached = mastery.length >= half && lab.length >= 40 && projects.length >= 5, share_ = Math.min(1, mastery.length / half) + Math.min(1, lab.length / 40) + Math.min(1, projects.length / 5); return { id: 'mastery', name: 'Engineering Mastery Milestone', about: `Half of all lessons (${half}), forty experiments and five projects. A mark of breadth. It does not replace a degree or experience.`, now: Math.floor((share_ / 3) * 100), goal: 100, at: reached ? Math.max(at(mastery, half)!, at(lab, 40)!, at(projects, 5)!) : undefined } })(),
  ]
}

/* ---- Numbers ---- */
export interface DayFacts { day: Day; minutes: number; lessons: number; experiments: number; reviews: number; questions: number; projects: number }
/** Reviews by day. A card counts once a day, by its first answer of that day, however often it came back in one sitting. Worked out once for each list of cards. */
interface Reviews { n: number; last: number; recalled: number; forgotten: number; first: number }
const reviewed = new WeakMap<RevisionCard[], Map<Day, Reviews>>()
export function reviewsByDay(cards: RevisionCard[]): Map<Day, Reviews> {
  let out = reviewed.get(cards); if (out) return out
  out = new Map()
  for (const c of cards) { let day = ''; for (const h of c.history) { const d = dayOf(h.at); let x = out.get(d); if (!x) out.set(d, (x = { n: 0, last: 0, recalled: 0, forgotten: 0, first: 0 })); x.last = Math.max(x.last, h.at); if (d !== day) { day = d; x.n++; if (h.after === 0) x.first++; else if (h.grade === 'again') x.forgotten++; else x.recalled++ } } }
  reviewed.set(cards, out); return out
}
const kindOfTime = (key: string): 'theory' | 'practice' | 'other' => { const kind = key.slice(0, key.indexOf(':')); return kind === 'lesson' || kind === 'topic' || kind === 'visualization' ? 'theory' : kind === 'experiment' || kind === 'project' || kind === 'assessment' ? 'practice' : 'other' }
const emptyDay = (day: Day): DayFacts => ({ day, minutes: 0, lessons: 0, experiments: 0, reviews: 0, questions: 0, projects: 0 })
/** Everything that happened, by day, for one set of records. */
const facts = new WeakMap<Records, Map<Day, DayFacts>>()
function allDays(r: Records): Map<Day, DayFacts> {
  let days = facts.get(r); if (days) return days
  days = new Map()
  const put = (when: number | Day | undefined, key: keyof Omit<DayFacts, 'day'>, n = 1) => { if (when === undefined) return; const day = typeof when === 'number' ? dayOf(when) : when; let d = days!.get(day); if (!d) days!.set(day, (d = emptyDay(day))); d[key] += n }
  for (const [d, all] of Object.entries(r.time)) put(d, 'minutes', Object.values(all).reduce<number>((n, s) => n + s!, 0) / 60)
  for (const l of lessons) put(r.lessons[l.id]?.done, 'lessons')
  for (const e of experiments) put(r.runs[e.id]?.done, 'experiments')
  for (const [d, x] of reviewsByDay(r.cards)) put(d, 'reviews', x.n)
  for (const a of r.attempts) put(a.at, 'questions', a.responses.length)
  for (const p of r.portfolio) if (p.status === 'done') put(p.finished, 'projects')
  facts.set(r, days); return days
}
export const byDay = (r: Records, from: Day, count: number): DayFacts[] => { const all = allDays(r); return daysFrom(from, count).map((day) => all.get(day) ?? emptyDay(day)) }
export const active = (d: DayFacts) => d.minutes >= 1 || d.lessons + d.experiments + d.reviews + d.questions + d.projects > 0
const sum = (list: DayFacts[]): Omit<DayFacts, 'day'> => list.reduce((n, d) => ({ minutes: n.minutes + d.minutes, lessons: n.lessons + d.lessons, experiments: n.experiments + d.experiments, reviews: n.reviews + d.reviews, questions: n.questions + d.questions, projects: n.projects + d.projects }), { minutes: 0, lessons: 0, experiments: 0, reviews: 0, questions: 0, projects: 0 })
export const total = sum
export const weeks = (r: Records, count: number, today: Day = dayOf()) => { const first = addDays(weekOf(today), -7 * (count - 1)); return Array.from({ length: count }, (_, i) => { const from = addDays(first, 7 * i), list = byDay(r, from, 7); return { from, ...sum(list), days: list.filter(active).length } }) }
export const months = (r: Records, count: number, today: Day = dayOf()) => { const d = new Date(`${today}T12:00`); return Array.from({ length: count }, (_, i) => { const [from, to] = spanOf('month', dayOf(new Date(d.getFullYear(), d.getMonth() - (count - 1 - i), 1, 12))), n = Number(to.slice(8)), list = byDay(r, from, n); return { from, to, ...sum(list), days: list.filter(active).length } }) }

/** Recorded minutes by domain. Time outside of any domain (dashboard, notes, revision) stands under 'other'. */
export function minutesByDomain(r: Records, from?: Day, to?: Day) { const out = new Map<DomainId | 'other', number>(); for (const [k, m] of minutes(r, from, to)) { const d = domainOfKey(k) ?? 'other'; out.set(d, (out.get(d) ?? 0) + m) } return out }
/** Reading against doing. Doing is experiments, projects and assessments. */
export function theoryAndPractice(r: Records, from?: Day, to?: Day) {
  let theory = 0, practice = 0, other = 0
  for (const [k, m] of minutes(r, from, to)) { const kind = kindOfTime(k); if (kind === 'theory') theory += m; else if (kind === 'practice') practice += m; else other += m }
  return { theory, practice, other }
}
/** From beginner to expert: how much of each level is covered, over the lessons that exist. */
export const byLevel = (r: Records, states = lessonStates(r)) => ([1, 2, 3, 4] as Level[]).map((level) => { const ls = lessons.filter((l) => getTopic(l.topic)!.level === level), es = experiments.filter((e) => e.level === level), ps = builtIn.filter((p) => p.level === level); return { level, lessons: { done: ls.filter((l) => r.lessons[l.id]?.done).length, total: ls.length }, experiments: { done: es.filter((e) => experimentDone(e.id, r)).length, total: es.length }, mastered: ls.filter((l) => states.get(l.id) === 'mastered').length, projects: { done: ps.filter((p) => r.portfolio.some((x) => x.project === p.id && x.status === 'done')).length, total: ps.length } } })
/** Assessments over time: right answers, and those that were right without guessing. */
export const scores = (r: Records) => [...r.attempts].sort((a, b) => a.at - b.at).map((a) => { const n = Math.max(1, a.responses.length); return { id: a.id, at: a.at, title: a.scope.title, right: a.responses.reduce((x, y) => x + y.score, 0) / n, sure: a.responses.reduce((x, y) => x + (y.sure === 'guess' ? 0 : y.score), 0) / n, questions: a.responses.length, seconds: a.seconds } })
/** First half against second half of the answers of a topic, from six answers on. */
export function improvement(r: Records) {
  const all = new Map<string, number[]>(); for (const a of [...r.attempts].sort((x, y) => x.at - y.at)) for (const x of a.responses) all.set(x.topic, [...(all.get(x.topic) ?? []), x.sure === 'guess' ? 0 : x.score])
  const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
  return [...all].filter(([, l]) => l.length >= 6).map(([topic, l]) => { const h = Math.floor(l.length / 2); return { topic, before: mean(l.slice(0, h)), after: mean(l.slice(h)) } }).sort((a, b) => b.after - b.before - (a.after - a.before))
}
/** Share of revisions, at least a day after the last one, that were still known. Undefined below ten: too few to say anything. */
export function retention(r: Records, days = 60) { const x = share(r.cards, Date.now() - days * 864e5); return x.total >= 10 ? { ...x, share: x.known / x.total } : undefined }
export { topicScores, topicHref, getExperiment }

/* ---- Periods ---- */
export type Period = '4w' | '12w' | '12m'
/** One column of a chart: a day, a week or a month. Reviews are split by how they went. The first look at a card says nothing about memory. */
export interface Bucket extends Omit<DayFacts, 'day'> { from: Day; to: Day; /** Days on which something was recorded. */ days: number; theory: number; practice: number; other: number; recalled: number; forgotten: number; firstLooks: number }
export function bucket(r: Records, from: Day, to: Day): Bucket {
  const list = byDay(r, from, between(from, to) + 1), looks = reviewsByDay(r.cards), split = { theory: 0, practice: 0, other: 0, recalled: 0, forgotten: 0, firstLooks: 0 }
  for (const { day } of list) { const x = looks.get(day); if (x) { split.recalled += x.recalled; split.forgotten += x.forgotten; split.firstLooks += x.first } for (const [k, s] of Object.entries(r.time[day] ?? {})) split[kindOfTime(k)] += s! / 60 }
  return { from, to, ...sum(list), days: list.filter(active).length, ...split }
}
export function buckets(r: Records, period: Period, today: Day = dayOf()): Bucket[] {
  if (period === '4w') return daysFrom(addDays(today, -27), 28).map((d) => bucket(r, d, d))
  if (period === '12w') { const first = addDays(weekOf(today), -77); return Array.from({ length: 12 }, (_, i) => bucket(r, addDays(first, 7 * i), addDays(first, 7 * i + 6))) }
  const d = new Date(`${today}T12:00`); return Array.from({ length: 12 }, (_, i) => { const [from, to] = spanOf('month', dayOf(new Date(d.getFullYear(), d.getMonth() - (11 - i), 1, 12))); return bucket(r, from, to) })
}
/** Lessons finished in a period: what they were estimated at, next to all the time that was recorded with them. */
export function estimateAndRecord(r: Records, from: Day, to: Day) {
  const spent = minutes(r)
  return lessons.flatMap((l) => { const done = r.lessons[l.id]?.done, day = done && dayOf(done); return day && day >= from && day <= to ? [{ id: l.id, title: l.title, done, estimated: l.minutes, recorded: spent.get(`lesson:${l.id}`) ?? 0 }] : [] }).sort((a, b) => b.done - a.done)
}
