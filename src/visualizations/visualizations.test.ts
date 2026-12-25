import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { abbreviations, getDevice, getLesson, getTerm, getTopic, lessons, shortFormsIn } from '@/content'
import { getExperiment } from '@/labs/experiments'
import { loadVisualization, visualizations, visualsFor, visualSubjects } from '.'
import { inLessons } from './catalogue'
import { StageContext, type Stage } from './engine/context'
import { defaults, lengthOf, type Frame, type SimulationParameter, type Values, type Visualization } from './types'

const all = (await Promise.all(visualizations.map((v) => loadVisualization(v.id)))) as Visualization[]
const each = all.filter(Boolean).map((v) => [v.id, v] as const)

/** Every end of every setting, one at a time, and each stop of the tour. */
function settings(v: Visualization): Values[] {
  const start = defaults(v), ends = (x: SimulationParameter) => (x.type === 'range' ? [x.min, x.max] : x.type === 'switch' ? [true, false] : x.options.map(([o]) => o))
  const single = v.parameters.flatMap((x) => ends(x).map((value) => ({ ...start, [x.key]: value })))
  // Choices change what other settings mean, so they are combined with every other end.
  const pairs = v.parameters.filter((x) => x.type === 'choice').flatMap((a) => ends(a).flatMap((value) => v.parameters.filter((x) => x !== a).flatMap((x) => ends(x).map((end) => ({ ...start, [a.key]: value, [x.key]: end })))))
  return [start, ...v.steps.map((s) => ({ ...start, ...s.set })), ...single, ...pairs]
}
/** A few states for these settings, from beginning to end. */
function states(v: Visualization, p: Values): { state: unknown; frame?: Frame<unknown> }[] {
  const m = v.model
  if (m.kind === 'still') return [{ state: m.state(p) }]
  if (m.kind === 'clock') return [0, 0.13, 0.5, 0.77, 1].map((n) => ({ state: m.state(p, n * lengthOf(m, p)) }))
  if (m.kind === 'live') { let s = m.start(p); const out = [{ state: s }]; for (let n = 0; n < 60; n++) s = m.next(s, p, 0.04); out.push({ state: s }); return out }
  return m.frames(p).map((frame) => ({ state: frame.state, frame }))
}
const draw = (v: Visualization, state: unknown, p: Values, more: Partial<Stage> = {}) => renderToStaticMarkup(createElement(StageContext, { value: { lit: [], labels: true, playing: true, still: true, names: Object.fromEntries(v.components.map((c) => [c.id, c.name])), pick: () => {}, ...more } }, createElement(v.Scene, { state, p, set: () => {}, zoom: 1 })))
const nonsense = /\de\+\d|NaN|undefined|Infinity|\[object/

describe('the catalogue', () => {
  it('has a definition for every entry, and unique ids', () => {
    expect(new Set(visualizations.map((v) => v.id)).size).toBe(visualizations.length)
    for (const [n, v] of visualizations.entries()) expect(all[n]?.id, v.id).toBe(v.id)
  })
  it('points only at things that exist', () => {
    for (const v of visualizations) {
      expect(v.topics.length, v.id).toBeGreaterThan(0)
      for (const t of v.topics) expect(getTopic(t), `${v.id}: ${t}`).toBeTruthy()
      if (v.experiment) expect(getExperiment(v.experiment), `${v.id}: ${v.experiment}`).toBeTruthy()
      if (v.device) expect(getDevice(v.device), `${v.id}: ${v.device}`).toBeTruthy()
    }
    for (const [lesson, ids] of Object.entries(inLessons)) { expect(getLesson(lesson), lesson).toBeTruthy(); expect(visualsFor(lesson).every(Boolean), lesson).toBe(true); expect(ids.length).toBe(new Set(ids).size) }
    expect(visualSubjects.every((s) => visualizations.some((v) => v.subject === s.id))).toBe(true)
  })
  it('has something for every written lesson', () => { for (const l of lessons) expect(visualsFor(l.id).length, l.id).toBeGreaterThan(0) })
  it('has the fifteen demonstrations that were asked for', () => {
    for (const id of ['ohms-law', 'series-parallel', 'transistor-switch', 'logic-gates', 'binary-addition', 'half-full-adder', 'cpu-cycle', 'memory-hierarchy', 'motherboard-explorer', 'microcontroller-architecture', 'sensor-to-microcontroller', 'tcp-handshake', 'router-forwarding', 'wifi-communication', 'watch-phone-cloud']) expect(all.some((v) => v?.id === id), id).toBe(true)
  })
})

describe('every visualization', () => {
  it.each(each)('%s: answers the four questions, says what it leaves out, and has a legend and a tour', (_, v) => {
    {
      for (const text of [v.look, v.together, v.limits]) expect(text.length, v.id).toBeGreaterThan(50)
      expect(v.change.length, v.id).toBeGreaterThan(0); expect(v.legend.length, v.id).toBeGreaterThan(0); expect(v.steps.length, v.id).toBeGreaterThanOrEqual(2); expect(v.components.length, v.id).toBeGreaterThanOrEqual(3)
      expect(new Set(v.components.map((c) => c.id)).size, v.id).toBe(v.components.length)
    }
  })
  it.each(each)('%s: links its parts to real terms and topics, and explains its short forms', (_, v) => {
    {
      for (const c of v.components) { if (c.term) expect(getTerm(c.term), `${v.id} ${c.id}: ${c.term}`).toBeTruthy(); if (c.topic) expect(getTopic(c.topic), `${v.id} ${c.id}: ${c.topic}`).toBeTruthy() }
      const text = JSON.stringify([v.look, v.together, v.change, v.limits, v.components, v.steps, v.parameters], (k, x) => (['id', 'key', 'value', 'set', 'term', 'topic', 'lit', 'options', 'offer'].includes(k) ? undefined : x))
      for (const [, id] of text.matchAll(/\[\[([a-z][^\]|]*)/g)) expect(getTerm(id), `${v.id}: ${id}`).toBeTruthy()
      expect(shortFormsIn(text).filter((f) => !abbreviations[f] && !/^[DRSY]\d$/.test(f)), v.id).toEqual([])
    }
  })
  it.each(each)('%s: has a tour that uses only parts, settings and moments that exist', (_, v) => {
    for (const s of v.steps) {
      const where = `${v.id}, “${s.title}”`
      for (const id of s.lit ?? []) expect(v.components.some((c) => c.id === id), `${where}: ${id}`).toBe(true)
      for (const [key, value] of Object.entries(s.set ?? {})) { const x = v.parameters.find((y) => y.key === key); expect(x, `${where}: ${key}`).toBeTruthy(); if (x!.type === 'choice') expect(x!.options.some(([o]) => o === value), `${where}: ${key} ${value}`).toBe(true); if (x!.type === 'range') expect((value as number) >= x!.min && (value as number) <= x!.max, `${where}: ${key} ${value}`).toBe(true) }
      for (const key of s.offer ?? []) expect(v.parameters.some((y) => y.key === key), `${where}: ${key}`).toBe(true)
      if (s.frames) { expect(v.model.kind, where).toBe('frames'); const count = states(v, { ...defaults(v), ...s.set }).length, [a, b] = s.frames.map((n) => (n < 0 ? count + n : n)); expect(a <= b && b < count, `${where}: ${s.frames} of ${count}`).toBe(true) }
      else if (v.model.kind === 'frames') expect.fail(`${where} does not say which moments it covers`)
    }
  })
  it.each(each)('%s: lights up only parts that exist, and says something in every moment', (_, v) => {
    for (const p of settings(v)) for (const { frame } of states(v, p)) if (frame) { expect(frame.text.length, v.id).toBeGreaterThan(10); expect(frame.text, v.id).not.toMatch(nonsense); for (const id of frame.lit ?? []) expect(v.components.some((c) => c.id === id), `${v.id}: ${id}`).toBe(true) }
  })
  it.each(each)('%s: gives readable numbers and sentences at the ends of every setting', (_, v) => {
    for (const p of settings(v)) for (const { state } of states(v, p)) {
      const said = [v.says?.(state, p) ?? '', ...(v.readings?.(state, p) ?? []).flat(), ...v.components.map((c) => c.now?.(state, p) ?? '')]
      for (const text of said) expect(text, `${v.id} ${JSON.stringify(p)}`).not.toMatch(nonsense)
    }
  })
}, 60_000)

describe('the drawings', () => {
  it.each(each)('%s: can be drawn with every setting, without broken numbers', (_, v) => {
    for (const p of settings(v)) { const list = states(v, p); for (const { state } of [list[0], list[Math.floor(list.length / 2)], list.at(-1)!]) expect(draw(v, state, p), `${v.id} ${JSON.stringify(p)}`).not.toMatch(nonsense) }
  })
  it.each(each)('%s: let you choose every part that is explained', (_, v) => {
    {
      const seen = new Set<string>()
      for (const p of settings(v)) for (const { state } of states(v, { ...p, ...(v.parameters.some((x) => x.key === 'view' && x.type === 'choice' && x.options.some(([o]) => o === 'flat')) ? { view: 'flat' } : {}) })) if (seen.size < v.components.length) for (const [, id] of draw(v, state, p).matchAll(/data-part="([^"]+)"/g)) seen.add(id)
      // Drawings from the device explorer have their own way to choose a part, checked there.
      if (!['smartphone-model', 'smartwatch-model', 'router-model', 'robot-model'].includes(v.id)) expect(v.components.filter((c) => !seen.has(c.id)).map((c) => c.id), v.id).toEqual([])
    }
  })
  it.each(each)('%s: explain every part that can be chosen', (_, v) => {
    for (const p of settings(v)) for (const { state } of states(v, p).slice(-1)) for (const [, id] of draw(v, state, p).matchAll(/data-part="([^"]+)"/g)) expect(v.components.some((c) => c.id === id), `${v.id}: ${id}`).toBe(true)
  })
}, 60_000)
