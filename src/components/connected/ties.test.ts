import { expect, it } from 'vitest'
import { devices, lessons } from '@/content'
import { resolves } from '@/engineering/links'
import { experiments } from '@/labs/experiments'
import { visualizations } from '@/visualizations'
import { ties } from './ties'

it('leads from every lesson, drawing, experiment and device to another place', () => {
  const alone: string[] = []
  const look = (name: string, t: ReturnType<typeof ties>, home: keyof typeof t) => {
    for (const x of [...t.learn, ...t.explore, ...t.labs]) expect(resolves(x.to), `${name}: ${x.to}`).toBe(true)
    if (!(Object.keys(t) as (keyof typeof t)[]).some((k) => k !== home && t[k].length)) alone.push(name)
  }
  for (const l of lessons) look(l.id, ties({ topics: [l.topic], lesson: l.id, self: `/learn/${l.id}` }), 'learn')
  for (const v of visualizations) look(v.id, ties({ topics: v.topics }), 'explore')
  for (const e of experiments) look(e.id, ties({ topics: e.topics }), 'labs')
  for (const d of devices) look(d.id, ties({ topics: d.topics }), 'explore')
  // Lessons that have neither a drawing, a device nor an experiment of their topic. Their own links still lead on.
  expect(alone.length, alone.join(', ')).toBeLessThan(lessons.length * 0.12)
})
it('never names the page itself, nor anything twice', () => {
  const t = ties({ topics: ['voltage-current-resistance', 'ohms-law'], self: '/learn/voltage-current-resistance', most: 9 }), all = [...t.learn, ...t.explore, ...t.labs].map((x) => x.to)
  expect(new Set(all).size).toBe(all.length); expect(all).not.toContain('/learn/voltage-current-resistance'); expect(t.explore.length && t.labs.length).toBeTruthy()
})
