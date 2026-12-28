import { getSecurityTable } from '@/security/tables'
import { getNetworkTable } from '@/networks/tables'
import { getTable } from '@/systems/tables'
import { beforeAll, describe, expect, it } from 'vitest'
import { abbreviations, allBefore, comparisons, getComparison, getDevice, getLesson, getTerm, getTopic, glossary, lessonPlans, lessons, loadLesson, sectionsOf, sectionTitles, shortFormsIn, topic, type Block, type Diagram, type Lesson, type Mode } from '.'
import { catalogue } from './lessons/catalogue'
import { crossings } from '@/components/lesson/crossings'
import { readLink } from '@/components/lesson/links'
import { resolves } from '@/engineering/links'
import { adcCode, averageCurrent, drainCurrent, tmp36 } from '@/lib/physics'
import { upgradeLessons, upgradeVisuals } from '@/lib/store'
import { si } from '@/lib/units'

const texts: Lesson[] = []
beforeAll(async () => {
  for (const l of lessons) texts.push((await loadLesson(l.id))!)
})

type Full = Exclude<Block, string>
const blocksOf = (l: Lesson) => sectionsOf(l).flatMap((s) => s.blocks)
const full = (blocks: Block[]) => blocks.filter((b): b is Full => typeof b !== 'string')
const everyBlock = () => texts.flatMap((l) => full(blocksOf(l)).map((b) => ({ at: l.id, b })))

/** Everything a reader would read in one mode. */
function words(value: unknown): number {
  if (typeof value === 'string') return value.split(/\s+/).length
  if (Array.isArray(value)) return value.reduce((n, v) => n + words(v), 0)
  if (value && typeof value === 'object') return Object.entries(value).reduce((n, [k, v]) => n + (['id', 'type', 'in', 'visual', 'term', 'topic', 'to', 'diagram', 'code', 'tex', 'url', 'at', 'references', 'related', 'label', 'language'].includes(k) ? 0 : words(v)), 0)
  return 0
}
const inMode = (l: Lesson, mode: Mode) => words([l.intro, l.takeaways, l.check, blocksOf(l).filter((b) => typeof b === 'string' || !b.in || b.in === mode)])

describe('lessons', () => {
  it('has the fifteen lessons of Phase 3, the thirty-four of Phase 7, the thirty-nine of Phase 8, the thirty-seven of Phase 9, the thirty-nine of Phase 10 and the seventeen of Phase 12, each with its text', () => {
    expect(lessons).toHaveLength(181)
    expect(Object.keys(catalogue).sort()).toEqual(lessons.map((l) => l.id).sort())
    expect(texts.map((t) => t?.id)).toEqual(lessons.map((l) => l.id))
  })
  it('gives each one the standard sections, in order, with something in every one', () => {
    const order = Object.keys(sectionTitles)
    for (const l of texts) {
      const ids = sectionsOf(l).map((s) => s.id)
      expect(ids, l.id).toEqual(getLesson(l.id)!.sections)
      expect(ids, l.id).toEqual(order.filter((id) => ids.includes(id as never)))
      for (const s of sectionsOf(l)) if (!['intro', 'visual', 'takeaways', 'check', 'next'].includes(s.id)) expect(s.blocks.length, `${l.id} ${s.id}`).toBeGreaterThan(0)
      for (const answer of Object.values(l.intro)) expect(answer.length, l.id).toBeGreaterThan(80)
      expect(l.takeaways.length, l.id).toBeGreaterThanOrEqual(4)
    }
  })
  it('explains everything both ways, at real length', () => {
    for (const l of texts) for (const mode of ['simple', 'technical'] as const) {
      expect(full(blocksOf(l)).some((b) => b.in === mode), `${l.id} ${mode}`).toBe(true)
      expect(inMode(l, mode), `${l.id} ${mode}`).toBeGreaterThan(1500)
    }
  })
  it('states a fair reading time', () => {
    // A careful 150 words a minute, and half a minute for each thing to try or answer.
    const estimate = (l: Lesson, mode: Mode) => inMode(l, mode) / 150 + 0.5 * (l.check.questions.length + full(blocksOf(l)).filter((b) => (!b.in || b.in === mode) && ['visual', 'walk', 'explorer', 'formula', 'mermaid', 'compare', 'code'].includes(b.type)).length)
    const report = texts.map((l) => [l.id, getLesson(l.id)!.minutes, Math.round((estimate(l, 'simple') + estimate(l, 'technical')) / 2)] as const)
    for (const [id, said, fair] of report) expect(Math.abs(said - fair), `${id}: says ${said}, reads as ${fair}`).toBeLessThanOrEqual(3)
  })
  it('comes after the written lessons it builds on', () => {
    lessons.forEach((l, i) => lessons.slice(i + 1).forEach((later) => { if (later.domain === l.domain) expect(allBefore(l.topic).has(later.topic), `${l.id} before ${later.id}`).toBe(false) }))
  })
})

describe('questions', () => {
  it('cover all four kinds, and explain every answer', () => {
    for (const l of texts) {
      const list = l.check.questions
      expect(new Set(list.map((q) => q.id)).size, l.id).toBe(list.length)
      expect(new Set(list.map((q) => q.kind)), l.id).toEqual(new Set(['choice', 'concept', 'scenario', 'practice']))
      for (const q of list) {
        if ('model' in q) { expect(q.model.length, `${l.id} ${q.id}`).toBeGreaterThan(80); continue }
        expect(q.answers.filter((a) => a.right), `${l.id} ${q.id}`).toHaveLength(1)
        expect(q.answers.length, `${l.id} ${q.id}`).toBeGreaterThanOrEqual(3)
        for (const a of q.answers) expect(a.why.length, `${l.id} ${q.id}`).toBeGreaterThan(20)
      }
    }
  })
  it('do not always hide the right answer in the same place', () => {
    const places = texts.flatMap((l) => l.check.questions.flatMap((q) => ('answers' in q ? [q.answers.findIndex((a) => a.right)] : [])))
    for (const place of [0, 1, 2]) expect(places.filter((p) => p === place).length / places.length).toBeGreaterThan(0.1)
  })
})

describe('diagrams', () => {
  const sound = (d: Diagram, where: string) => {
    const cells = Object.values(d.nodes).map((n) => `${n[1]},${n[2]}`)
    expect(new Set(cells).size, `${where}: two boxes in one place`).toBe(cells.length)
    expect(Math.max(...Object.values(d.nodes).map((n) => n[1])), where).toBeLessThanOrEqual(3)
    for (const text of d.links) { const { from, to } = readLink(text); for (const end of [from, to]) expect(d.nodes[end], `${where}: ${text}`).toBeTruthy() }
    expect(crossings(d), where).toEqual([])
  }
  it('join boxes that exist, and light up boxes that exist', () => {
    for (const { at, b } of everyBlock()) {
      if (b.type === 'walk') { sound(b.diagram, at); for (const s of b.steps) for (const id of s.at) expect(b.diagram.nodes[id], `${at}: ${id}`).toBeTruthy() }
      if (b.type === 'explorer') { sound(b.diagram, at); expect(b.components.map((c) => c.id).sort(), at).toEqual(Object.keys(b.diagram.nodes).sort()) }
      if (b.type === 'mermaid') expect(b.label.length, at).toBeGreaterThan(30)
    }
  })
})

describe('links and words', () => {
  const all = () => JSON.stringify([texts, comparisons])
  it('point somewhere real', () => {
    for (const [, id] of all().matchAll(/\[\[([a-z][^\]|]*)/g)) expect(getTerm(id), id).toBeTruthy()
    for (const [, id] of all().matchAll(/"term":"([^"]+)"/g)) expect(getTerm(id), id).toBeTruthy()
    for (const [, id] of all().matchAll(/"topic":"([^"]+)"/g)) expect(getTopic(id), id).toBeTruthy()
    for (const t of glossary) expect(getTopic(t.topic), t.id).toBeTruthy()
    for (const { at, b } of everyBlock()) if (b.type === 'compare') expect(getComparison(b.id), at).toBeTruthy(); else if (b.type === 'table') expect(getTable(b.id) ?? getNetworkTable(b.id) ?? getSecurityTable(b.id), at).toBeTruthy()
    for (const [, to] of all().matchAll(/"to":"([^"]+)"/g)) {
      expect(resolves(to), to).toBe(true)
    }
    for (const [, device, part] of all().matchAll(/how-things-work\/([a-z-]+)\?part=([a-z-]+)/g)) expect(getDevice(device)!.parts.some((p) => p.id === part), `${device} ${part}`).toBe(true)
  })
  it('uses no short form that is not explained', () => {
    const shown = JSON.stringify([texts, comparisons], (k, v) => (['id', 'code', 'tex', 'url', 'topic', 'term', 'to', 'symbol', 'references'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
    expect(shortFormsIn(shown).filter((f) => !abbreviations[f])).toEqual([])
  })
  it('cites sources for every lesson', () => {
    for (const x of texts) {
      expect(x.references.length, x.id).toBeGreaterThanOrEqual(2)
      for (const r of x.references) { expect(r.url, x.id).toMatch(/^https?:\/\//); expect(r.supports, x.id).toMatch(/\.$/) }
    }
  })
  it('keeps plans honest: nothing is available without text', () => {
    expect(lessonPlans.filter((l) => l.status === 'available').map((l) => l.content).sort()).toEqual(texts.map((t) => t.id).sort())
  })
})

describe('numbers', () => {
  const formulas = () => everyBlock().flatMap(({ at, b }) => (b.type === 'formula' ? [{ at, b }] : []))
  const run = (lesson: string, symbol: string, v: Record<string, number>) => formulas().find((x) => x.at === lesson && x.b.result.symbol === symbol)!.b.result.of(v)
  it('formulas give sensible answers across their whole range', () => {
    expect(formulas().length).toBeGreaterThan(12)
    for (const { at, b } of formulas()) for (const pick of ['min', 'value', 'max'] as const) {
      const v = Object.fromEntries(b.inputs.map((x) => [x.symbol, x[pick]]))
      const result = b.result.of(v)
      expect(Number.isFinite(result), `${at} ${b.result.symbol}`).toBe(true)
      expect(b.say?.(v, result) ?? '', at).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
  it('match values worked out by hand', () => {
    expect(run('voltage-current-resistance', 'I', { V: 5, R: 1000 })).toBeCloseTo(0.005)
    expect(run('voltage-current-resistance', 'R', { L: 1, A: 1 })).toBeCloseTo(0.017)
    expect(run('what-is-electricity', 'v', { I: 1, A: 1 }) * 1000).toBeCloseTo(0.075, 2)
    expect(run('what-is-a-semiconductor', 'ρ', { N: 1e15 })).toBeCloseTo(0.046, 2)
    expect(run('what-is-a-cpu', 'T', { N: 3e9, CPI: 1, f: 3e9 })).toBeCloseTo(1)
    expect(run('how-a-cpu-executes-instructions', 'CPI', { b: 20, m: 5, p: 15 })).toBeCloseTo(1.15)
    expect(run('how-wifi-works', 'L', { d: 1, f: 2.4e9 })).toBeCloseTo(40.05, 1)
    expect(run('how-sensors-work', 'D', { V_in: 0.714, V_ref: 3.3, n: 10 })).toBe(221)
    expect(run('connecting-to-the-internet', 't', { t_DNS: 0.02, RTT: 0.04, S: 1e5, B: 1e8 })).toBeCloseTo(0.148)
    expect(run('what-is-a-transistor', 'I_D', { V_GS: 2, V_T: 0.7, k: 0.002 })).toBeCloseTo(0.00169, 5)
  })
  it('the models behind the drawings are right', () => {
    expect(tmp36(25)).toBeCloseTo(0.75)
    expect(tmp36(0)).toBeCloseTo(0.5)
    expect(adcCode(3.3, 3.3, 10)).toBe(1023)
    expect(drainCurrent(0.5)).toBe(0)
    expect(averageCurrent({ awake: 0.1, asleep: 1e-5, on: 0.2, every: 3600 }) * 1e6).toBeCloseTo(15.55, 1)
  })
  it('writes quantities the way engineers do', () => {
    expect(si(0.0123, 'A')).toBe('12.3 mA'); expect(si(4700, 'Ω')).toBe('4.7 kΩ'); expect(si(0, 'V')).toBe('0 V'); expect(si(1e-5, 'A')).toBe('10 µA'); expect(si(20, '%')).toBe('20%'); expect(si(1500, 'cycles')).toBe('1,500 cycles')
  })
})

describe('saved progress', () => {
  it('moves the old Wi-Fi lesson to the new sections and drops answers to replaced questions', () => {
    const now = upgradeLessons({ theme: 'dark', lessons: { 'how-wifi-works': { at: 'how', seen: ['idea', 'see-it', 'how', 'words', 'deep'], updated: 5 } }, answers: { s1: 1 } })
    expect(now.lessons['how-wifi-works']).toEqual({ at: 'inside', seen: ['simple', 'fundamentals', 'inside', 'deep'], updated: 5 })
    expect(now).toMatchObject({ theme: 'dark', answers: {} })
  })
  it('keeps a lesson read that was read to the end before visualizations came in', () => {
    const all = ['intro', 'simple', 'fundamentals', 'inside', 'deep', 'world', 'system', 'takeaways', 'check', 'next'], now = upgradeVisuals({ answers: { q: 1 }, lessons: { a: { at: 'next', seen: all, updated: 1 }, b: { at: 'deep', seen: ['intro', 'deep'], updated: 1 } } })
    expect(now.lessons.a.seen).toContain('visual'); expect(now.lessons.b.seen).toEqual(['intro', 'deep']); expect(now).toMatchObject({ answers: { q: 1 } })
  })
  it('knows the topic behind every lesson', () => { for (const l of lessons) expect(topic(l.topic).domain).toBe(l.domain) })
})
