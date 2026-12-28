import { describe, expect, it } from 'vitest'
import { getTopic, lessons, lessonsIn, paths as curriculumPaths, topics } from '@/content'
import { getExperiment } from '@/labs/experiments/catalogue'
import { choose, judge, sameText } from './assess'
import { entries, plan, toICS } from './calendar'
import { builtIn, chapterTopics, itemOf } from './catalogue'
import { addDays, between, dayOf, isDay, spanOf, weekOf } from './days'
import { goalNow } from './goals'
import { achievements, byDay, events, months, retention, theoryAndPractice, weeks } from './history'
import { add, build, draftOf, gaps, misplaced, move, nextItems, progress, remove, sorted } from './paths'
import { blocking, covered, lessonOfCard, lessonState, overview, weakTopics, type Records } from './progress'
import { firstStep, recommend } from './recommend'
import { fresh, next, queue, recall, review, settled, streak, weak } from './revision'
import { getSkill, skillLevel, skills } from './skills'
import { emptyLearning, readLearning } from './store'
import { keyOf } from './time'
import { effort, expected, topicsOf, tracks } from './tracks'
import type { AssessmentAttempt, BankQuestion, LearningGoal, PortfolioProject, RevisionCard } from './types'

const nobody = (): Records => ({ ...emptyLearning(), lessons: {}, topics: {}, ticks: {}, notes: [], runs: {} })
const DAY = 864e5, now = Date.now(), today = dayOf(now)
const read = (r: Records, ...ids: string[]) => { for (const id of ids) r.lessons[id] = { at: 'next', seen: ['intro'], updated: now, done: now }; return r }
const know = (r: Records, ...ids: string[]) => { for (const id of ids) r.topics[id] = 'done'; return r }
const attempt = (topic: string, lesson: string | undefined, scores: number[], at = now, sure: 'sure' | 'guess' = 'sure'): AssessmentAttempt => ({ id: crypto.randomUUID(), at, scope: { kind: 'topic', ref: topic, title: topic }, mode: 'practice', seconds: 60, responses: scores.map((score, i) => ({ question: `${lesson}.q${i}`, topic, lesson, score, sure, seconds: 10 })) })
const card = (over: Partial<RevisionCard> = {}): RevisionCard => ({ id: 'term:adc', topic: 'adc-dac', created: now, schedule: fresh(today), history: [], ...over })
const entry = (over: Partial<PortfolioProject> = {}): PortfolioProject => ({ id: crypto.randomUUID(), name: 'A thing', about: '', field: 'electronics', difficulty: 2, technologies: [], hardware: [], software: [], objectives: '', notes: '', challenges: '', results: 'It works, and I measured what I expected.', images: [], links: [], status: 'done', created: now, finished: today, lessons: [], skills: [], ...over })

describe('days', () => {
  it('counts across months, leap days and changes of the clocks', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29'); expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(between('2026-03-01', '2026-04-01')).toBe(31); expect(between('2026-10-20', '2026-11-05')).toBe(16)
    expect(weekOf('2026-12-27')).toBe('2026-12-21'); expect(spanOf('month', '2028-02-10')).toEqual(['2028-02-01', '2028-02-29'])
    expect(isDay('2026-02-30')).toBe(false); expect(isDay('2026-02-28')).toBe(true)
  })
})

describe('revision', () => {
  it('spaces good answers out, and starts again after a lapse', () => {
    let s = fresh('2026-01-01'); const seen: number[] = []
    for (let i = 0; i < 5; i++) { s = next(s, 'good', s.due); seen.push(s.interval) }
    expect(seen).toEqual([1, 6, 15, 38, 95])
    const lost = next(s, 'again', s.due); expect(lost).toMatchObject({ interval: 0, reps: 0, lapses: 1, due: s.due }); expect(lost.ease).toBeLessThan(s.ease)
  })
  it('orders the grades: hard comes back before good, good before easy', () => {
    const s = { due: '2026-01-20', interval: 10, ease: 2.5, reps: 3, lapses: 0 }, on = (g: 'hard' | 'good' | 'easy') => next(s, g, s.due).interval
    expect(on('hard')).toBeLessThan(on('good')); expect(on('good')).toBeLessThan(on('easy')); expect(on('hard')).toBeGreaterThan(10)
  })
  it('never leaves its limits', () => {
    let s = fresh('2026-01-01'); for (let i = 0; i < 40; i++) s = next(s, 'easy', s.due, 2); expect(s.interval).toBe(365); expect(s.ease).toBe(3)
    for (let i = 0; i < 40; i++) s = next(s, 'again', s.due); expect(s.ease).toBe(1.3)
  })
  it('puts weak cards first and keeps the daily limit', () => {
    const weakOne = card({ id: 'term:a', schedule: { ...fresh(today), lapses: 3, reps: 1 }, history: [{ at: now - DAY, grade: 'hard', after: 1 }] }), old = card({ id: 'term:b', schedule: { ...fresh(addDays(today, -4)), reps: 2 }, history: [{ at: now - 5 * DAY, grade: 'good', after: 1 }] }), fresh_ = card({ id: 'term:c' })
    expect(queue([fresh_, old, weakOne], 9).map((c) => c.id)).toEqual(['term:a', 'term:b', 'term:c']); expect(queue([fresh_, old, weakOne], 2)).toHaveLength(2)
    const done = review(old, 'good', now); expect(done.schedule.due > today).toBe(true); expect(queue([fresh_, done, weakOne], 2)).toHaveLength(1)
    expect(weak(weakOne)).toBe(true); const long = (days: number) => settled(card({ schedule: { ...fresh(today), interval: 30, reps: 4 }, history: [{ at: now - days * DAY, grade: 'good', after: 0 }, { at: now, grade: 'good', after: days }] })); expect([long(30), long(5)]).toEqual([true, false])
  })
  it('estimates recall, and only for cards that were seen', () => {
    expect(recall(card())).toBeUndefined()
    const c = card({ schedule: { ...fresh(today), interval: 10, reps: 3 }, history: [{ at: now - 10 * DAY, grade: 'good', after: 4 }] }); expect(recall(c)).toBeCloseTo(0.9, 5)
  })
  it('counts days in a row, and forgives that today is not over', () => {
    const on = (...ago: number[]) => [card({ history: ago.map((d) => ({ at: now - d * DAY, grade: 'good' as const, after: 1 })) })]
    expect(streak(on(0, 1, 2))).toBe(3); expect(streak(on(1, 2))).toBe(2); expect(streak(on(2, 3))).toBe(0)
  })
})

describe('progress', () => {
  const id = 'subnetting'
  it('tells finished from mastered', () => {
    const r = nobody(); expect(lessonState(id, r)).toBe('none')
    r.lessons[id] = { at: 'deep', seen: ['intro'], updated: now }; expect(lessonState(id, r)).toBe('started')
    read(r, id); expect(lessonState(id, r)).toBe('done')
    r.attempts = [attempt('subnetting', id, [1, 1, 1, 1, 1])]; expect(lessonState(id, r)).toBe('done')
    r.attempts.push(attempt('subnetting', id, [1], now - DAY)); expect(lessonState(id, r)).toBe('mastered')
    r.revisit = [id]; expect(lessonState(id, r)).toBe('revise')
  })
  it('does not accept guesses as proof', () => {
    const r = read(nobody(), id); r.attempts = [attempt('subnetting', id, [1, 1, 1], now, 'guess'), attempt('subnetting', id, [1, 1, 1], now - DAY, 'guess')]
    expect(lessonState(id, r)).toBe('revise'); expect(weakTopics(r)).toEqual(['subnetting'])
  })
  it('knows the lesson of a card', () => {
    expect(lessonOfCard({ id: 'question:kirchhoff-laws.joint', topic: 'circuit-analysis' })).toBe('kirchhoff-laws'); expect(lessonOfCard({ id: 'term:adc', topic: 'adc-dac' })).toBeUndefined()
    expect(lessonOfCard({ id: 'question:bank:subnetting.mask', topic: 'subnetting' })).toBe('subnetting'); expect(lessonOfCard({ id: 'question:bank:c-memory.x', topic: 'dynamic-routing' })).toBe('dynamic-routing-protocols')
  })
  it('adds up', () => { const o = overview(read(nobody(), id)); expect(o).toMatchObject({ lessons: { done: 1, total: lessons.length }, started: 0, mastered: 0 }); expect(o.accuracy).toBeUndefined() })
})

describe('tracks', () => {
  it('are the fifteen that were asked for', () => expect(tracks.map((t) => t.name)).toEqual(['Complete Electronics Beginner to Advanced', 'Computer Hardware Engineering', 'Computer Architecture', 'Operating Systems Internals', 'Networking from Fundamentals to Advanced', 'Internet Infrastructure Engineering', 'Embedded Systems Engineering', 'IoT Engineering', 'Robotics and Automation', 'Hardware Security Engineering', 'Cybersecurity Engineering', 'Firmware Reverse Engineering', 'Cloud and Infrastructure Engineering', 'Post-Quantum Cryptography Foundations', 'Complete Engineering Mastery']))
  it.each(tracks.map((t) => [t.id, t] as const))('%s has its topics once and in order', (_, t) => {
    const ids = topicsOf(t); expect(new Set(ids).size).toBe(ids.length); expect(ids.filter((x) => !getTopic(x))).toEqual([])
    ids.forEach((x, i) => { for (const p of getTopic(x)!.prerequisites) { const at = ids.indexOf(p.topic); if (at >= 0) expect(at, `${p.topic} before ${x}`).toBeLessThan(i) } })
    expect(t.objectives.length).toBeGreaterThan(2); expect(t.completion.length).toBeGreaterThan(2); const e = effort(t); expect(e.written).toBeGreaterThan(0); expect(e.planned).toBeGreaterThanOrEqual(e.written); expect(e.practice).toBeGreaterThan(0); expect(e.projects).toBeGreaterThan(0)
  })
  it('leave nothing out of the complete one', () => { const t = tracks.at(-1)!; expect(topicsOf(t)).toHaveLength(topics.length); expect(expected(t)).toEqual([]) })
  it('do not share ids with the paths of the curriculum', () => expect(tracks.filter((t) => curriculumPaths.some((p) => p.id === t.id)).map((t) => t.id)).toEqual([]))
})

describe('paths', () => {
  const p = build(draftOf('post-quantum')!, 'steady')
  it.each([...tracks.map((t) => t.id), ...curriculumPaths.map((x) => x.id)])('%s becomes a path without gaps in its order', (id) => {
    const made = build(draftOf(id)!, 'steep'); expect(made.items.filter((i) => !itemOf(i.kind, i.ref))).toEqual([]); expect(new Set(made.items.map((i) => `${i.kind}:${i.ref}`)).size).toBe(made.items.length)
    expect([...misplaced(made).values()].map((l) => l.map((t) => t.id))).toEqual([]); expect(made.milestones.length).toBeGreaterThan(2)
  })
  it('keeps its milestones when an item goes', () => { const m = p.milestones[0], q = remove(p, m.after); expect(q.items).toHaveLength(p.items.length - 1); expect(q.milestones).toHaveLength(p.milestones.length); expect(q.items.some((i) => i.id === q.milestones[0].after)).toBe(true) })
  it('notices a wrong order and repairs it', () => {
    const last = p.items.find((i) => i.ref === 'post-quantum-cryptography')!, q = move(p, last.id, 0); expect(q.items[0].id).toBe(last.id); expect(misplaced(q).has(last.id)).toBe(true)
    const fixed = sorted(q); expect(misplaced(fixed).size).toBe(0); expect(fixed.items).toHaveLength(p.items.length)
  })
  it('puts something new behind what it needs', () => { const q = add({ ...p, items: p.items.filter((i) => i.ref !== 'tls-and-certificates') }, 'lesson', 'tls-and-certificates'); expect(misplaced(q).size).toBe(0); expect(add(q, 'lesson', 'tls-and-certificates')).toBe(q) })
  it('counts what is done and says what is missing', () => {
    const r = read(nobody(), 'understanding-binary'); r.paths = [p]; expect(progress(p, r).all.done).toBe(1); expect(nextItems(p, r)[0].ref).not.toBe('understanding-binary'); expect(gaps(p, nobody()).length).toBeGreaterThan(0)
    for (const i of p.items) if (i.kind === 'lesson') read(r, i.ref); else if (i.kind === 'topic') know(r, i.ref); expect(progress(p, r).finished).toBe(true); expect(progress(p, r).left).toBe(0)
  })
})

describe('recommendations', () => {
  const allowed = (r: Records) => { for (const x of recommend(r, 12)) { const t = x.kind === 'lesson' ? itemOf('lesson', x.id)!.topics[0] : x.kind === 'topic' ? x.id : undefined; if (t && x.from !== 'weak') expect(blocking(getTopic(t)!, r).map((p) => p.topic), x.title).toEqual([]); expect(x.why.length).toBeGreaterThan(20) } }
  it('begin at the beginning for a new learner', () => { const r = nobody(), all = recommend(r); expect(all.length).toBeGreaterThan(2); allowed(r); for (const x of all) expect(getTopic(itemOf(x.kind as 'lesson', x.id)!.topics[0])!.level).toBe(1) })
  it.each(tracks.map((t) => t.id))('never jump over a prerequisite on %s', (id) => {
    const r = nobody(), p = build(draftOf(id)!, 'steady'); r.paths = [p]; r.current = p.id
    // Follows the advice thirty times, and asks each time whether it was allowed.
    for (let i = 0; i < 30; i++) { allowed(r); const x = recommend(r, 1)[0]; if (!x) break; if (x.kind === 'lesson') read(r, x.id); else if (x.kind === 'topic') know(r, x.id); else if (x.kind === 'experiment') r.runs[x.id] = { config: null, steps: [], tried: [], updated: now, done: now }; else r.portfolio.push(entry({ project: x.id })) }
    expect(progress(p, r).all.done).toBeGreaterThan(0)
  })
  it('lets the learner skip', () => {
    const r = nobody(), t = getTopic('subnetting')!, p = add({ ...build(draftOf('post-quantum')!, 'steady'), items: [] }, 'lesson', 'subnetting'); r.paths = [p]; r.current = p.id
    expect(firstStep(t, r).id).not.toBe('subnetting'); const x = recommend(r)[0]; expect(x).toMatchObject({ from: 'prerequisite' }); expect(x.skip).toEqual([firstStep(t, r).id])
    // Each click passes exactly what is shown. In the end the wanted lesson is there, and nothing counts as known.
    for (let i = 0; i < 40 && recommend(r)[0].skip; i++) r.skipped = [...r.skipped, ...recommend(r)[0].skip!]
    expect(recommend(r)[0]).toMatchObject({ id: 'subnetting', from: 'path' }); expect(covered(getTopic(x.skip![0])!, r)).toBe(false)
  })
})

describe('skills', () => {
  it('are the 32 of the plan, and point at things that exist', () => {
    expect(skills).toHaveLength(32); expect(new Set(skills.map((s) => s.id)).size).toBe(32)
    for (const s of skills) { expect(s.topics.filter((t) => !getTopic(t)), s.id).toEqual([]); expect(s.experiments.filter((e) => !getExperiment(e)), s.id).toEqual([]); expect(s.topics.some((t) => lessonsIn(t).length), s.id).toBe(true) }
  })
  it('need proof for each step', () => {
    const r = nobody(), id = 'subnetting'; expect(skillLevel(id, r)).toBe('none'); read(r, 'subnetting'); expect(skillLevel(id, r)).toBe('learning')
    r.runs.subnetting = { config: null, steps: [], tried: [], updated: now, done: now }; expect(skillLevel(id, r)).toBe('practising')
    r.evidence = [{ id: 'e', skill: id, at: now, text: 'Planned the network of a club.' }]; expect(skillLevel(id, r)).toBe('independent')
    r.portfolio = [entry({ skills: [id], status: 'building' })]; expect(skillLevel(id, r)).toBe('independent'); r.portfolio = [entry({ skills: [id] })]; expect(skillLevel(id, r)).toBe('demonstrated')
    const only = nobody(); only.portfolio = [entry({ skills: [id] })]; expect(skillLevel(id, only)).toBe('none'); expect(getSkill('nothing')).toBeUndefined()
  })
})

describe('goals, calendar and history', () => {
  const goal = (over: Partial<LearningGoal>): LearningGoal => ({ id: 'g', title: 'Read', why: '', span: 'week', kind: 'lessons', target: 2, steps: [], from: today, status: 'active', created: now, ...over })
  it('counts within its period', () => {
    const r = read(nobody(), 'subnetting', 'ipv6'); r.lessons.ipv6.done = now - 40 * DAY; expect(goalNow(goal({}), r)).toMatchObject({ now: 1, reached: false }); expect(goalNow(goal({ domain: 'security' }), r).now).toBe(0); expect(goalNow(goal({ span: 'long', from: addDays(today, -60), until: addDays(today, -1) }), r)).toMatchObject({ now: 1, over: true, left: 0 })
    r.time = { [today]: { 'lesson:subnetting': 900, 'page:learning': 300 } }; expect(goalNow(goal({ kind: 'minutes', target: 20 }), r)).toMatchObject({ now: 20, reached: true }); expect(goalNow(goal({ kind: 'minutes', domain: 'networking' }), r).now).toBe(15)
  })
  it('plans only on the chosen days, along the path', () => {
    const r = nobody(), p = build(draftOf('post-quantum')!, 'steady'); r.paths = [p]; r.current = p.id
    const s = plan(r, { from: '2026-12-28', weeks: 2, days: [1, 4], minutes: 45, at: '18:30', revision: true }); expect(s.map((x) => x.day)).toEqual(['2026-12-28', '2026-12-31', '2027-01-04', '2027-01-07']); expect(s[0].title).toContain(itemOf(p.items[0].kind, p.items[0].ref)!.title)
    r.sessions = s; expect(entries(r, '2026-12-28', 7).filter((e) => e.session)).toHaveLength(2); r.sessions = []; expect(plan({ ...r, current: undefined }, { from: '2026-12-28', weeks: 1, days: [1], minutes: 30, revision: false })[0].title).toBe('Study')
  })
  it('writes a calendar file that others can read', () => {
    const ics = toICS([{ id: 'a', day: '2026-12-28', at: '18:30', minutes: 45, kind: 'study', title: `Ohm’s law, series; parallel ${'and more '.repeat(12)}` }, { id: 'b', day: '2026-12-31', minutes: 0, kind: 'deadline', title: 'Done' }], new Date('2026-12-26T10:00:00Z'))
    expect(ics).toContain('DTSTART:20261228T183000\r\nDTEND:20261228T191500'); expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101'); expect(ics).toContain('Ohm’s law\\, series\\; parallel'); expect(ics).toContain('DTSTAMP:20261226T100000Z')
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
  it('remembers what happened, newest first', () => {
    const r = read(nobody(), 'subnetting'); r.attempts = [attempt('subnetting', 'subnetting', [1, 0], now + 5)]; r.cards = [card({ history: [{ at: now + 9, grade: 'good', after: 1 }, { at: now + 8, grade: 'good', after: 1 }] })]
    expect(events(r).map((e) => e.kind)).toEqual(['review', 'assessment', 'lesson']); expect(byDay({ ...r }, today, 1)[0]).toMatchObject({ lessons: 1, reviews: 1, questions: 2 }); expect(weeks({ ...r }, 4).at(-1)).toMatchObject({ days: 1, lessons: 1 }); expect(months(r, 3)).toHaveLength(3); expect(retention(r)).toBeUndefined()
    r.time = { [today]: { 'lesson:subnetting': 600, 'experiment:subnetting': 300, 'page:home': 60 } }; expect(theoryAndPractice(r)).toEqual({ theory: 10, practice: 5, other: 1 })
  })
  it('has achievements that can be reached', () => {
    expect(achievements(nobody()).filter((a) => a.at)).toEqual([]); const all = nobody(); read(all, ...lessons.map((l) => l.id)); for (const b of builtIn) all.portfolio.push(entry({ project: b.id })); for (const [i, e] of tracks.flatMap((t) => build(draftOf(t.id)!, 'steep').items).filter((x) => x.kind === 'experiment').entries()) all.runs[e.ref] = { config: null, steps: [], tried: [], updated: now + i, done: now + i }
    expect(achievements(all).filter((a) => !a.at).map((a) => a.id)).toEqual([]); expect(achievements(nobody()).map((a) => a.name)).toEqual(expect.arrayContaining(['First Lesson Completed', 'Electronics Explorer', 'Binary Foundations', 'CPU Architecture Explorer', 'Networking Fundamentals', 'First Virtual Lab', 'First Engineering Project', 'Embedded Systems Beginner', 'Linux Explorer', 'Hardware Security Researcher', 'Cybersecurity Foundations', 'Engineering Mastery Milestone']))
  })
})

describe('assessment', () => {
  const base = { id: 'x', topic: 'dns', level: 1 as const, prompt: '', why: '' }, wrong = { text: 'w', why: '' }, right = { text: 'r', why: '', right: true as const }
  it('gives nothing for picking everything, and part for part', () => {
    const q: BankQuestion = { ...base, form: 'multi', answers: [right, right, wrong, wrong] }, on = (...picks: number[]) => judge(q, { form: 'pick', picks })
    expect([on(0, 1), on(0), on(0, 2), on(0, 1, 2, 3), on()]).toEqual([1, 0.5, 0, 0, 0])
    expect(judge({ ...base, form: 'single', answers: [wrong, right] }, { form: 'pick', picks: [0, 1] })).toBe(0)
  })
  it('judges order by pairs, and gaps by meaning of the letters', () => {
    const q: BankQuestion = { ...base, form: 'order', items: ['a', 'b', 'c', 'd'] }; expect(judge(q, { form: 'places', places: [0, 1, 2, 3] })).toBe(1); expect(judge(q, { form: 'places', places: [3, 2, 1, 0] })).toBe(0); expect(judge(q, { form: 'places', places: [1, 0, 2, 3] })).toBe(0.67)
    expect(sameText(' 3,3 ', ['3.3'])).toBe(true); expect(sameText('Three way handshake.', ['three-way handshake'])).toBe(true); expect(sameText('', [''])).toBe(false); expect(sameText('35', ['3.5'])).toBe(false); expect([sameText('.5', ['0.5']), sameText('0.50', ['0.5']), sameText('-77', ['−77']), sameText('77', ['-77']), sameText('2', ['2000', '2,000']), sameText('2,000', ['2']), sameText('Nine', ['9']), sameText('a hundred', ['100']), sameText('ten', ['1'])]).toEqual([true, true, true, false, false, false, true, true, false])
  })
  it('asks again what went wrong, and spreads over topics', () => {
    const all = Array.from({ length: 12 }, (_, i): BankQuestion => ({ ...base, id: `q${i}`, topic: i % 2 ? 'dns' : 'nat', form: 'truefalse', right: true })), r = { attempts: [{ ...attempt('dns', undefined, [0]), responses: [{ question: 'q7', topic: 'dns', score: 0, sure: 'sure' as const, seconds: 1 }] }] }
    const got = choose(all, 6, r, {}, () => 0.4); expect(got[0].id).toBe('q7'); expect(got.filter((q) => q.topic === 'nat')).toHaveLength(3); expect(choose(all, 50, r)).toHaveLength(12)
  })
})

describe('storage', () => {
  it('drops what is broken and keeps the rest', () => {
    const p = build(draftOf('post-quantum')!, 'steady'), saved = JSON.parse(JSON.stringify({ paths: [p, { id: 1 }], current: p.id, cards: [card(), { id: 'term:x', topic: 'nowhere' }], portfolio: [entry({ links: [{ label: 'x', url: 'javascript:alert(1)' }] }), entry()], time: { [today]: { a: 5, b: -1 }, nonsense: { a: 1 } }, preferences: { minutes: 9999, text: 1.25 } }))
    const got = readLearning(saved); expect(got.paths).toEqual([p]); expect(got.current).toBe(p.id); expect(got.cards).toHaveLength(1); expect(got.portfolio).toHaveLength(1); expect(got.time).toEqual({ [today]: { a: 5 } }); expect(got.preferences).toMatchObject({ minutes: 30, text: 1.25 }); expect(readLearning('x').paths).toEqual([])
  })
  it('names the time on every kind of page', () => expect(['/learn/ipv6', '/explore/networking/dns', '/lab/iot/bench', '/lab/iot/mqtt-messaging', '/security/projects/linux-hardening', '/learning/revision', '/', '/networks/tables'].map(keyOf)).toEqual(['lesson:ipv6', 'topic:dns', 'page:lab', 'experiment:mqtt-messaging', 'project:linux-hardening', 'revision:cards', 'page:home', 'page:networks']))
  it('finds chapters by subject', () => expect(chapterTopics('addressing/addresses').map((t) => t.id)).toEqual(['ip-addressing', 'ipv4-ipv6', 'subnetting']))
})

describe('what the reviews found', () => {
  const steady = (id: string) => build(draftOf(id)!, 'steady')
  it('answers on one day neither stretch a card nor prove anything', () => {
    let c = card(); for (let i = 0; i < 4; i++) c = review(c, 'good', now + i * 1000); expect(c.schedule).toMatchObject({ interval: 1, reps: 1 }); expect(settled(c)).toBe(false)
    const early = next({ due: '2026-02-10', interval: 40, ease: 2.5, reps: 4, lapses: 0 }, 'good', '2026-01-05'); expect(early.due >= '2026-02-10').toBe(true)
  })
  it('a card recovers from old lapses', () => { const c = card({ schedule: { due: today, interval: 60, ease: 1.7, reps: 6, lapses: 3 }, history: [{ at: now - 40 * DAY, grade: 'again', after: 3 }, { at: now - 39 * DAY, grade: 'good', after: 1 }, { at: now, grade: 'good', after: 39 }] }); expect(weak(c)).toBe(false); expect(settled(c)).toBe(true) })
  it('practice before its time leaves the daily limit alone', () => { const early = Array.from({ length: 5 }, (_, i) => review(card({ id: `term:e${i}`, schedule: { ...fresh(addDays(today, 9)), interval: 10, reps: 3 }, history: [{ at: now - DAY, grade: 'good', after: 4 }] }), 'good', now)); expect(queue([...early, card({ id: 'term:x' })], 3)).toHaveLength(1) })
  it('old mistakes fade', () => { const r = read(nobody(), 'subnetting'); r.attempts = [attempt('subnetting', 'subnetting', Array(10).fill(0), now - 300 * DAY), attempt('subnetting', 'subnetting', Array(8).fill(1), now - 3 * DAY), attempt('subnetting', 'subnetting', Array(6).fill(1))]; expect(weakTopics(r)).toEqual([]); expect(lessonState('subnetting', r)).toBe('mastered') })
  it('an offer never holds the path up', () => { const r = nobody(), p = steady('complete-electronics'); r.paths = [p]; r.current = p.id; for (let i = 0; i < 60; i++) { const x = recommend(r, 1)[0]; if (x.kind === 'lesson') read(r, x.id); else if (x.kind === 'topic') know(r, x.id); else break } expect(progress(p, r).must).toMatchObject({ done: progress(p, r).must.total }) })
  it('unknown topics do no harm', () => { const r = nobody(); r.attempts = [attempt('gone', undefined, [0, 0, 0])]; r.cards = [card({ topic: 'gone', schedule: { ...fresh(today), lapses: 3 }, history: [{ at: now, grade: 'again', after: 1 }] })]; expect(() => recommend(r)).not.toThrow() })
  it('knowing a topic finishes its step', () => { const r = nobody(), p = steady('post-quantum'); for (const i of p.items) for (const t of itemOf(i.kind, i.ref)!.topics) know(r, t); expect(progress(p, r).finished).toBe(true) })
  it('steps cross a milestone, and no part gets lost', () => {
    const p = steady('networking-complete'), sizes = (q: typeof p) => { const at = q.milestones.map((m) => q.items.findIndex((i) => i.id === m.after)).sort((a, b) => a - b); return at.map((n, i) => n - (at[i - 1] ?? -1)) }, first = sizes(p), last = p.items[first[0] - 1].id
    const up = move(p, last, first[0] - 2); expect(sizes(up)).toEqual(first); const down = move(p, last, first[0]); expect(sizes(down).slice(0, 2)).toEqual([first[0] - 1, first[1] + 1]); expect(down.items.map((i) => i.id)).toEqual(p.items.map((i) => i.id)); expect(sizes(move(down, last, first[0] - 2))).toEqual(first)
    let q = p; for (let i = 0; i < 40; i++) q = move(q, last, q.items.findIndex((x) => x.id === last) + 1); expect(q.milestones).toHaveLength(p.milestones.length); expect(sizes(q).every((n) => n > 0)).toBe(true); expect(new Set(q.items.map((i) => i.id)).size).toBe(p.items.length)
  })
  it.each(tracks.slice(0, 14).map((t) => t.id))('%s: what is missing can be added behind what it needs, and sorting solves the rest', (id) => { const p = steady(id), r = nobody(); for (const t of gaps(p, r)) { const l = lessonsIn(t.id)[0], q = add(p, l ? 'lesson' : 'topic', l?.id ?? t.id), at = q.items.findIndex((i) => i.ref === (l?.id ?? t.id)); expect(at).toBeGreaterThanOrEqual(0); expect(misplaced(q).has(q.items[at].id), `${t.id} stands behind what it needs`).toBe(false); if ([...misplaced(q).values()].flat().some((x) => x.id === t.id)) expect(misplaced(sorted(q)).size, t.id).toBe(0) } })
  it('monthly goals stand in the calendar', () => { const r = nobody(); r.goals = [{ id: 'm', title: 'Four lessons', why: '', span: 'month', kind: 'lessons', target: 4, steps: [], from: '2026-12-01', status: 'active', created: now }]; expect(entries(r, '2026-12-01', 62, '2026-12-26').map((e) => e.day)).toEqual(['2026-12-31', '2027-01-31']) })
  it('a click on finished is no proof of a skill', () => { const r = read(nobody(), 'what-is-a-transistor'); r.portfolio = [entry({ project: 'led-circuit', skills: ['component-identification'], results: '' })]; expect(skillLevel('component-identification', r)).toBe('learning'); r.portfolio = [entry({ project: 'led-circuit', skills: ['component-identification'] })]; expect(skillLevel('component-identification', r)).toBe('demonstrated') })
  it('does the numbers of a long life quickly', () => {
    const r = nobody(); r.cards = Array.from({ length: 4000 }, (_, i) => card({ id: `term:${i}`, history: Array.from({ length: 12 }, (_, k) => ({ at: now - (k * 50 + (i % 40)) * DAY, grade: 'good' as const, after: 50 })) })); for (let d = 0; d < 730; d++) r.time[addDays(today, -d)] = { 'lesson:subnetting': 900, 'experiment:subnetting': 300, 'page:home': 60 }
    const t = performance.now(); months(r, 12); events(r); weeks(r, 12); expect(performance.now() - t).toBeLessThan(400)
  })
})
