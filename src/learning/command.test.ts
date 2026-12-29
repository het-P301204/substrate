import { describe, expect, it } from 'vitest'
import { getDevice, getLesson, getTopic } from '@/content'
import { discoveries } from '@/content/discoveries'
import { arranged, moved, optional } from '@/pages/learning/command/parts'
import { getVisualization } from '@/visualizations'
import { bench, brief, discovery, explored, figures, FIRST, isNew, moments, resume, suggestions } from './command'
import { dayOf } from './days'
import type { Records } from './progress'
import { readPreferences } from './read'
import { emptyLearning } from './store'

const now = new Date(`${dayOf()}T15:00`).getTime(), hour = 36e5
const records = (over: Partial<Records> = {}): Records => ({ ...emptyLearning(), lessons: {}, topics: {}, ticks: {}, notes: [], runs: {}, ...over }) as Records
const reading = (id: string, parts: number, updated: number, done?: number) => ({ [id]: { at: getLesson(id)!.sections[Math.max(0, parts - 1)], seen: getLesson(id)!.sections.slice(0, parts), updated, ...(done ? { done } : {}) } })
const visit = (href: string, title: string, type: string, at: number) => ({ href, title, type, at }) as never

describe('the command center', () => {
  it('invents nothing for somebody new, and still knows where to begin', () => {
    const r = records(); expect(isNew(r)).toBe(true); expect(resume(r)).toBeUndefined(); expect(figures(r)).toEqual([]); expect(explored(r)).toEqual([]); expect(moments(r, [])).toEqual([])
    expect(brief(r)).toMatchObject({ next: undefined, today: [] }); expect(suggestions(r).map((x) => x.id)).not.toContain(FIRST); expect(suggestions(r).length).toBeGreaterThan(1)
    const b = bench(r); expect(b.why).toMatch(/good first/i)
  })
  it('goes on with the lesson read last, and counts its parts as they were read', () => {
    const r = records({ lessons: { ...reading('how-dns-works', 4, now - hour), ...reading('what-is-electricity', 2, now - 9 * hour), ...reading('understanding-binary', 13, now, now) } }), on = resume(r)!
    expect(on.lesson.id).toBe('how-dns-works'); expect(on.seen).toBe(4); expect(on.parts.filter((p) => p.seen)).toHaveLength(4); expect(on.parts).toHaveLength(getLesson('how-dns-works')!.sections.length); expect(on.left).toBeLessThan(getLesson('how-dns-works')!.minutes); expect(on.chapter.length).toBeGreaterThan(2)
    // The same lesson is not offered a second time beside it.
    expect(suggestions(r).map((x) => x.id)).not.toContain('how-dns-works'); expect(brief(r).now).toContain('How a name is looked up'); expect(bench(r).why).toMatch(/you are reading/)
  })
  it('never suggests a lesson whose prerequisites are open', () => {
    for (const lessons of [{}, reading('what-is-electricity', 13, now, now), { ...reading('what-is-electricity', 13, now, now), ...reading('how-dns-works', 3, now) }]) {
      const r = records({ lessons }), known = (id: string) => Object.keys(r.lessons).some((l) => r.lessons[l].done && getLesson(l)!.topic === id)
      for (const s of suggestions(r, 5)) if (s.kind === 'lesson') for (const p of getTopic(getLesson(s.id)!.topic)!.prerequisites) expect(known(p.topic), `${s.id} needs ${p.topic}`).toBe(true)
    }
  })
  it('shows only numbers that have a record, and they agree with it', () => {
    const r = records({ lessons: { ...reading('what-is-electricity', 13, now, now), ...reading('how-dns-works', 3, now) }, runs: { 'led-circuit': { config: null, steps: [0], tried: [], updated: now, done: now } } }), f = Object.fromEntries(figures(r).map((x) => [x.id, x.value]))
    expect(f).toEqual({ lessons: '1', domains: '2', experiments: '1', days: '1' }); expect(figures(r).length).toBeLessThanOrEqual(6)
    const e = explored(r).find((x) => x.id === 'electronics')!; expect(e.done).toBe(1); expect(e.open.map((l) => l.id)).not.toContain('what-is-electricity'); expect(explored(r).find((x) => x.id === 'networking')!.open[0].id).toBe('how-dns-works')
  })
  it('tells today only what is there', () => {
    const r = records({ cards: [{ id: 'own:1', kind: 'own', topic: 'ohms-law', front: 'a', back: 'b', created: now, schedule: { due: dayOf(), interval: 0, ease: 2.5, reps: 0, lapses: 0 }, history: [] }] as never, sessions: [{ id: 's', day: dayOf(), at: '18:00', minutes: 30, kind: 'study', title: 'Read about DNS' }] as never })
    expect(brief(r).today.map((x) => x.text)).toEqual(['One card is due for revision', 'Planned for 18:00: Read about DNS'])
  })
  it('lists what was done and what was opened once, the newest first', () => {
    const r = records({ lessons: reading('what-is-electricity', 13, now - hour, now - hour) }), list = moments(r, [visit('/learn/what-is-electricity', 'What is electricity?', 'lesson', now), visit('/how-things-work/smartwatch', 'Smartwatch', 'device', now - 2 * hour), visit('/learning', 'My Learning', 'learning', now)])
    expect(list.map((m) => `${m.what}: ${m.title}`)).toEqual(['Finished a lesson: What is electricity?', 'Explored: Smartwatch']); expect(moments(r, Array.from({ length: 20 }, (_, i) => visit(`/learn/x${i}`, 'x', 'topic', now - i)))).toHaveLength(6)
  })
  it('has a real drawing, lesson and device for every question, and shows known ones last', () => {
    for (const d of discoveries) { expect(getVisualization(d.visual), d.id).toBeTruthy(); expect(getVisualization(d.visual)!.kind, `${d.id} runs without 3D`).not.toBe('model'); expect(getLesson(d.lesson), d.id).toBeTruthy(); expect(getDevice(d.device), d.id).toBeTruthy(); expect(getLesson(d.lesson)!.domain === d.domain || d.id === 'memory' || d.id === 'ssd', d.id).toBe(true) }
    const today = discovery([]), known = [visit(`/learn/${today.lesson}`, 'x', 'lesson', now)]; expect(discovery(known).id).not.toBe(today.id); expect(new Set(discoveries.map((_, i) => discovery([], i).id)).size).toBe(discoveries.length); expect(discovery([], -1)).toBeTruthy()
  })
  it('keeps the order somebody chose, and mends one that is damaged', () => {
    const ids = optional.map((p) => p.id); expect(arranged([]).map((p) => p.id)).toEqual(ids); expect(arranged(['lab', 'nonsense', 'lab']).map((p) => p.id)).toEqual(['lab', ...ids.filter((x) => x !== 'lab')])
    expect(moved([], ids[1], -1).slice(0, 2)).toEqual([ids[1], ids[0]]); expect(moved([], ids[0], -1)).toEqual(ids); expect(moved(moved([], 'lab', 1), 'lab', -1)).toEqual(ids)
    expect(readPreferences({ order: ['lab'] }).order).toEqual(['lab']); expect(readPreferences({ order: 7 }).order).toEqual([]); expect(readPreferences({}).order).toEqual([])
  })
})
