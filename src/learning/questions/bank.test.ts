import { describe, expect, it } from 'vitest'
import { abbreviations, getLesson, getTopic, lessons, lessonsIn, shortFormsIn, type DomainId } from '@/content'
import { getExperiment } from '@/labs/experiments/catalogue'
import { judge } from '../assess'
import { answerText } from '../cards'
import type { BankQuestion, QuestionForm } from '../types'

const files = import.meta.glob<BankQuestion[]>('./bank/*.ts', { import: 'default', eager: true })
const all = Object.values(files).flat()

describe.each(Object.entries(files))('%s', (file, list) => {
  const domain = /([a-z-]+)\.ts$/.exec(file)![1] as DomainId
  it('belongs to its domain, with ids of its own', () => {
    for (const q of list) { expect(q.id).toMatch(new RegExp(`^bank:${q.topic}\\.[a-z0-9-]+$`)); expect(getTopic(q.topic)?.domain, q.id).toBe(domain); if (q.lesson) expect(getLesson(q.lesson)?.topic, q.id).toBe(q.topic); else expect(lessonsIn(q.topic), `${q.id} should name its lesson`).toEqual([]) }
  })
  it('asks about every written lesson, in more than one way', () => {
    const own = lessons.filter((l) => l.domain === domain); for (const l of own) expect(new Set(list.filter((q) => q.lesson === l.id).map((q) => q.form)).size, l.id).toBeGreaterThanOrEqual(2)
  })
  it.each(list.map((q) => [q.id, q] as const))('%s holds together', (_, q) => {
    expect(q.prompt.length).toBeGreaterThan(8); expect(q.why.length, 'says why').toBeGreaterThan(30); expect(answerText(q)).not.toBe('')
    if (q.form === 'single' || q.form === 'scenario' || q.form === 'trouble' || q.form === 'multi') {
      const right = q.answers.filter((a) => a.right).length; expect(q.answers.length).toBeGreaterThanOrEqual(3); expect(new Set(q.answers.map((a) => a.text)).size).toBe(q.answers.length); for (const a of q.answers) expect(a.why.length, a.text).toBeGreaterThan(12)
      if (q.form === 'multi') { expect(right).toBeGreaterThanOrEqual(2); expect(right).toBeLessThan(q.answers.length) } else expect(right).toBe(1)
      // The right answer must not give itself away by being the longest by far.
      if (q.form !== 'multi') { const long = [...q.answers].sort((a, b) => b.text.length - a.text.length); expect(!!long[0].right && long[0].text.length > long[1].text.length * 1.6, 'right answer is far longer').toBe(false) }
    }
    if (q.form === 'trouble') { expect(q.tests.length).toBeGreaterThanOrEqual(2); for (const t of q.tests) expect(t.shows.length).toBeGreaterThan(3) }
    if (q.form === 'blanks') { expect(q.text.split('___')).toHaveLength(q.gaps.length + 1); for (const g of q.gaps) { expect(g.length).toBeGreaterThan(0); for (const x of g) expect(x.trim().length).toBeGreaterThan(0) } expect(judge(q, { form: 'texts', texts: q.gaps.map((g) => g[0]) })).toBe(1) }
    if (q.form === 'match') { expect(q.pairs.length).toBeGreaterThanOrEqual(3); expect(new Set(q.pairs.map((p) => p[0])).size).toBe(q.pairs.length); expect(new Set(q.pairs.map((p) => p[1])).size).toBe(q.pairs.length) }
    if (q.form === 'order') { expect(q.items.length).toBeGreaterThanOrEqual(4); expect(new Set(q.items).size).toBe(q.items.length) }
    if (q.form === 'short') { expect(q.model.length).toBeGreaterThan(60); expect(q.must.length).toBeGreaterThanOrEqual(2) }
    if (q.form === 'diagram') { const ids = Object.keys(q.diagram.nodes); expect(ids).toContain(q.right); expect(ids.length).toBeGreaterThanOrEqual(4); expect(q.prompt.toLowerCase()).not.toContain(q.diagram.nodes[q.right][0].toLowerCase()); for (const l of q.diagram.links) for (const id of l.split(':')[0].split(/<?>/)) expect(ids, l).toContain(id.trim()) }
    if (q.form === 'lab') expect(getExperiment(q.experiment), q.experiment).toBeDefined()
    expect(shortFormsIn(JSON.stringify(q)).filter((f) => !abbreviations[f]), 'short forms without a meaning').toEqual([])
  })
})
it('has every kind of question, and ids that are used once', () => {
  expect(new Set(all.map((q) => q.id)).size).toBe(all.length)
  const kinds: QuestionForm[] = ['single', 'multi', 'truefalse', 'blanks', 'match', 'order', 'short', 'diagram', 'scenario', 'trouble', 'lab']; for (const k of kinds) expect(all.filter((q) => q.form === k).length, k).toBeGreaterThan(0)
  const flags = all.filter((q) => q.form === 'truefalse'); expect(flags.filter((q) => q.right).length / flags.length).toBeGreaterThan(0.3); expect(flags.filter((q) => q.right).length / flags.length).toBeLessThan(0.7)
})
