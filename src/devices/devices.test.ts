import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { abbreviations, casesOf, caseIds, caseStudies, categories, devices, devicesIn, getCase, getComparison, getDevice, getLab, getLesson, getTerm, getTopic, loadCase, loadProfile, loadScenario, profileIds, scenarioIds, scenarios, shortFormsIn, type Block, type CaseStudy, type DeviceProfile, type DeviceScenario, type Diagram, type Plan } from '@/content'
import { readLink } from '@/components/lesson/links'
import { hasShell } from '@/illustrations/DeviceArt'
import { getExperiment } from '@/labs/experiments'
import { search } from '@/lib/search'
import { layersOf } from '@/three/layers'
import { getVisualization } from '@/visualizations'
import { Callouts } from './device-explorer/Callouts'
import { deviceComparisons } from './device-comparisons'
import { play } from './device-explorer/play'
import { recommend } from './device-explorer/recommend'

const profiles: DeviceProfile[] = []
const stories: DeviceScenario[] = []
const studies: CaseStudy[] = []
beforeAll(async () => {
  for (const d of devices) profiles.push((await loadProfile(d.id))!)
  for (const s of scenarios) stories.push((await loadScenario(s.id))!)
  for (const c of caseStudies) studies.push((await loadCase(c.id))!)
})
type Full = Exclude<Block, string>
const full = (blocks: Block[]) => blocks.filter((b): b is Full => typeof b !== 'string')
const blocks = (): { at: string; b: Full }[] => [
  ...profiles.flatMap((p) => full([...p.hardware.intro, ...(p.hardware.tradeoffs ?? []), ...p.electronics.text, ...p.computing.text, ...p.cloud.text, ...(p.security.text ?? [])]).map((b) => ({ at: p.id, b }))),
  ...stories.flatMap((s) => full([...s.intro, ...s.after.flatMap((x) => x.blocks)]).map((b) => ({ at: s.id, b }))),
  ...studies.flatMap((s) => full([...s.intro, ...s.lessons.flatMap((x) => x.blocks)]).map((b) => ({ at: s.id, b }))),
]

/** What a link of a device leads to, or nothing. */
function target(to: string) {
  const [, kind, id, sub] = to.split('/')
  if (kind === 'lab') return sub ? getExperiment(sub)?.lab === id : getLab(id)
  return kind === 'learn' ? getLesson(id) : kind === 'visualizations' ? getVisualization(id) : kind === 'how-things-work' && getDevice(id)
}

/** Boxes exist, do not share a place, and no line runs behind a box it has nothing to do with. */
function faults(d: Diagram, where: string): string[] {
  const out: string[] = []
  const cells = Object.values(d.nodes).map((n) => `${n[1]},${n[2]}`)
  if (new Set(cells).size !== cells.length) out.push(`${where}: two boxes in one place`)
  if (Math.max(...Object.values(d.nodes).map((n) => n[1])) > 3) out.push(`${where}: too wide`)
  const joined = new Set<string>()
  for (const text of d.links) {
    const { from, to } = readLink(text)
    if (!d.nodes[from] || !d.nodes[to]) { out.push(`${where}: ${text} has no box`); continue }
    joined.add(from).add(to)
    const [, x1, y1] = d.nodes[from], [, x2, y2] = d.nodes[to]
    if ((y1 === y2 ? Math.abs(x1 - x2) : Math.abs(y1 - y2)) !== 1) out.push(`${where}: ${text} runs behind other boxes`)
  }
  return [...out, ...Object.keys(d.nodes).filter((id) => !joined.has(id)).map((id) => `${where}: ${id} has no line`)]
}

describe('the device library', () => {
  it('fills all ten categories', () => {
    expect(categories).toHaveLength(10)
    for (const c of categories) expect(devicesIn(c.id).length, c.id).toBeGreaterThan(0)
  })
  it('has a full profile, a drawing and known neighbours for every device', () => {
    expect(profileIds.sort()).toEqual(devices.map((d) => d.id).sort())
    for (const d of devices) {
      expect(hasShell(d.id), d.id).toBe(true)
      expect(d.related.length, d.id).toBeGreaterThanOrEqual(3)
      for (const id of d.related) { expect(getDevice(id), `${d.id}: ${id}`).toBeTruthy(); expect(id).not.toBe(d.id) }
      for (const id of d.topics) expect(getTopic(id), `${d.id}: ${id}`).toBeTruthy()
    }
  })
  it('gives every device the same complete structure', () => {
    for (const p of profiles) {
      const at = p.id
      for (const text of [p.overview.what, p.overview.problem, p.overview.why, p.overview.where]) expect(text.length, at).toBeGreaterThan(40)
      expect(p.overview.evolution.length, at).toBeGreaterThanOrEqual(3)
      expect(p.tour.steps.length, at).toBeGreaterThanOrEqual(3)
      expect(p.outside.flatMap((v) => v.parts).length, at).toBeGreaterThanOrEqual(3)
      expect(p.hardware.components.length, at).toBeGreaterThanOrEqual(6)
      expect(p.electronics.supplies.length, at).toBeGreaterThanOrEqual(2)
      expect(p.electronics.buses.length, at).toBeGreaterThanOrEqual(2)
      expect(p.computing.units.length, at).toBeGreaterThanOrEqual(3)
      expect(p.software.layers.length, at).toBeGreaterThanOrEqual(4)
      expect(p.software.boot.length, at).toBeGreaterThanOrEqual(4)
      expect(p.software.press.steps.length, at).toBeGreaterThanOrEqual(4)
      expect(p.links.length, at).toBeGreaterThanOrEqual(2)
      expect(p.exchange.messages.length, at).toBeGreaterThanOrEqual(5)
      for (const m of p.exchange.messages) expect(Math.max(m.from, m.to), `${at}: ${m.text}`).toBeLessThan(p.exchange.between.length)
      expect(p.cloud.local.length, at).toBeGreaterThan(0)
      expect(p.security.features.length, at).toBeGreaterThanOrEqual(4)
      expect(p.system.flows.length, at).toBeGreaterThanOrEqual(2); for (const f of p.system.flows) expect(f.title.trim(), `${at}, ${f.id}`).not.toBe('')
      expect(p.references.length, at).toBeGreaterThanOrEqual(2)
      for (const text of [p.electronics.text, p.computing.text]) for (const mode of ['simple', 'technical']) expect(full(text).some((b) => b.in === mode), `${at} ${mode}`).toBe(true)
    }
  })
  it('answers all seven questions about every component', () => {
    for (const p of profiles) {
      expect(p.hardware.components.map((c) => c.id).sort(), p.id).toEqual(Object.keys(p.hardware.diagram.nodes).sort())
      for (const c of p.hardware.components) for (const key of ['what', 'purpose', 'how', 'connects', 'inputs', 'outputs', 'fails'] as const) expect(c[key].length, `${p.id} ${c.id} ${key}`).toBeGreaterThan(3)
    }
  })
  it('writes the names beside every drawing, with lines that end somewhere', () => {
    for (const p of profiles) { const d = getDevice(p.id)!; for (const plan of [d, d.inner].filter((x): x is Plan => !!x)) { const drawn = renderToStaticMarkup(createElement(Callouts, { plan })); expect(drawn, plan.id).toContain('<text'); expect(drawn, plan.id).not.toMatch(/Infinity|NaN|undefined/) } }
  })
  it('leads from each part of the model to its explanation', () => {
    const lost: string[] = []
    for (const p of profiles) {
      const d = getDevice(p.id)!
      const known = new Set(p.hardware.components.map((c) => c.id))
      for (const plan of [d, d.inner].filter((x): x is Plan => !!x)) {
        expect(new Set(plan.parts.map((x) => x.id)).size, plan.id).toBe(plan.parts.length)
        for (const part of plan.parts) if (!known.has(part.explains ?? part.id)) lost.push(`${plan.id}: ${part.id}`)
      }
      for (const s of p.tour.steps) for (const id of s.parts) if (!d.parts.some((x) => x.id === id)) lost.push(`${p.id} tour: ${id}`)
      for (const v of p.outside) if (v.drawing) expect(hasShell(v.drawing), v.drawing).toBe(true)
    }
    expect(lost).toEqual([])
  })
  it('stacks a model in layers', () => {
    expect(layersOf(getDevice('smartphone')!).map((l) => l.id)).toEqual(['base', 'battery', 'board', 'parts', 'display'])
    expect(layersOf(getDevice('single-board-computer')!).map((l) => l.id)).toEqual(['board', 'parts'])
  })
})

describe('diagrams and flows', () => {
  it('are drawn soundly', () => {
    expect([
      ...profiles.flatMap((p) => [...faults(p.hardware.diagram, `${p.id} hardware`), ...faults(p.system.diagram, `${p.id} system`)]),
      ...stories.flatMap((s) => faults(s.diagram, s.id)), ...studies.flatMap((c) => faults(c.diagram.drawing, c.id)),
      ...blocks().flatMap(({ at, b }) => (b.type === 'walk' ? faults(b.diagram, at) : [])),
    ]).toEqual([])
  })
  it('light up boxes that exist', () => {
    const steps = [
      ...profiles.flatMap((p) => p.system.flows.flatMap((f) => { const d = f.diagram === 'hardware' ? p.hardware.diagram : f.diagram ?? p.system.diagram; return f.steps.map((s) => ({ d, s, at: `${p.id} ${f.id}` })) })),
      ...stories.flatMap((s) => s.stages.map((x) => ({ d: s.diagram, s: x, at: s.id }))),
      ...blocks().flatMap(({ at, b }) => (b.type === 'walk' ? b.steps.map((s) => ({ d: b.diagram, s, at })) : [])),
    ]
    expect(steps.flatMap(({ d, s, at }) => s.at.filter((id) => !d.nodes[id]).map((id) => `${at}, ${s.title}: ${id}`))).toEqual([])
  })
  it('have sums that work across their whole range', () => {
    for (const { at, b } of blocks()) if (b.type === 'formula') for (const pick of ['min', 'value', 'max'] as const) {
      const v = Object.fromEntries(b.inputs.map((x) => [x.symbol, x[pick]]))
      const result = b.result.of(v)
      expect(Number.isFinite(result), `${at} ${b.result.symbol}`).toBe(true)
      expect(b.say?.(v, result) ?? '', at).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
})

describe('scenarios', () => {
  it('has all nine, with devices, lessons and topics that exist', () => {
    expect(scenarios).toHaveLength(9)
    expect(scenarioIds.sort()).toEqual(scenarios.map((s) => s.id).sort())
    for (const s of scenarios) {
      for (const id of s.devices) expect(getDevice(id), `${s.id}: ${id}`).toBeTruthy()
      for (const id of s.lessons) expect(getLesson(id), `${s.id}: ${id}`).toBeTruthy()
      for (const id of s.topics) expect(getTopic(id), `${s.id}: ${id}`).toBeTruthy()
    }
  })
  it('makes every switch matter, and names no other', () => {
    for (const s of stories) {
      const ids = s.switches.map((x) => x.id)
      for (const stage of s.stages) for (const key of Object.keys(stage.without ?? {})) for (const id of key.split('+')) expect(ids, `${s.id}: ${key}`).toContain(id)
      for (const id of ids) expect(play(s, [id]).some((x) => x.state === 'changed' || x.state === 'stops'), `${s.id}: ${id}`).toBe(true)
      expect(play(s, []).every((x) => x.state === 'works')).toBe(true)
      expect(s.stages.length, s.id).toBeGreaterThanOrEqual(7)
    }
  })
  it('stops where something is missing, and carries on where a copy helps', () => {
    const wifi = stories.find((s) => s.id === 'connect-to-wifi')!
    const states = play(wifi, ['line']).map((x) => x.state)
    expect(states.indexOf('stops')).toBe(5)
    expect(states.slice(6).every((x) => x === 'never')).toBe(true)
    const cloud = stories.find((s) => s.id === 'cloud-service')!
    expect(play(cloud, ['db']).some((x) => x.state === 'stops')).toBe(false)
    expect(play(cloud, ['db', 'copy']).filter((x) => x.state === 'stops')).toHaveLength(1)
  })
})

describe('case studies', () => {
  it('say how each fact is known, and point published ones at a source', () => {
    expect(caseIds.sort()).toEqual(caseStudies.map((c) => c.id).sort())
    for (const c of studies) {
      expect(casesOf(getCase(c.id)!.device).length).toBeGreaterThan(0)
      expect(c.unknown.length, c.id).toBeGreaterThanOrEqual(3)
      for (const f of c.facts.flatMap((g) => g.list)) {
        if (f.evidence === 'verified' || f.evidence === 'claim') expect(f.source, `${c.id}: ${f.name}`).toBeTruthy()
        if (f.source) expect(c.references[f.source - 1], `${c.id}: ${f.name}`).toBeTruthy()
      }
      expect(new Set(c.facts.flatMap((g) => g.list.map((f) => f.evidence))).size, `${c.id}: every kind of fact looks the same`).toBeGreaterThan(1)
    }
  })
})

describe('links and words', () => {
  const all = () => JSON.stringify([profiles, stories, studies, deviceComparisons, devices])
  it('point somewhere real', () => {
    for (const [, id] of all().matchAll(/\[\[([a-z][^\]|]*)/g)) expect(getTerm(id), id).toBeTruthy()
    for (const [, id] of all().matchAll(/"term":"([^"]+)"/g)) expect(getTerm(id), id).toBeTruthy()
    for (const [, id] of all().matchAll(/"topic":"([^"]+)"/g)) expect(getTopic(id), id).toBeTruthy()
    for (const p of profiles) {
      for (const id of p.learn.terms) expect(getTerm(id), `${p.id}: ${id}`).toBeTruthy()
      for (const id of [...p.learn.first, ...p.learn.further, ...p.learn.security]) expect(getTopic(id), `${p.id}: ${id}`).toBeTruthy()
      for (const x of p.learn.see) expect(target(x.to), `${p.id}: ${x.to}`).toBeTruthy()
    }
    for (const { at, b } of blocks()) if (b.type === 'compare') expect(getComparison(b.id), at).toBeTruthy()
    for (const c of deviceComparisons) for (const id of c.devices) expect(getDevice(id), c.id).toBeTruthy()
  })
  it('lead from every device to a lesson, an experiment and a drawing, and never back to itself', () => {
    for (const p of profiles) {
      const to = p.learn.see.map((x) => x.to)
      expect(new Set(to).size, p.id).toBe(to.length)
      expect(to, p.id).not.toContain(`/how-things-work/${p.id}`)
      for (const kind of [/^\/learn\/./, /^\/lab\/[^/]+\/./, /^\/visualizations\/./]) expect(to.some((x) => kind.test(x)), `${p.id}: ${kind}`).toBe(true)
    }
  })
  it('uses no short form that is not explained', () => {
    const shown = JSON.stringify([profiles, stories, studies, deviceComparisons, devices, scenarios, caseStudies], (k, v) => (['id', 'code', 'tex', 'url', 'topic', 'term', 'to', 'symbol', 'references', 'unit', 'learn', 'explains', 'related', 'keywords'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
    expect(shortFormsIn(shown).filter((f) => !abbreviations[f])).toEqual([])
  })
})

describe('finding a device', () => {
  it('works by name, by nickname and by question', () => {
    expect(search('smartwatch')[0].href).toMatch(/smartwatch/)
    expect(search('quadcopter')[0].title).toBe('Drone')
    expect(search('raspberry').some((e) => e.kind === 'Case study')).toBe(true)
    expect(search('boots').some((e) => e.kind === 'Story')).toBe(true)
  })
  it('suggests something new, for a reason', () => {
    expect(recommend([], {}).map((x) => x.device.id)).toEqual(['smartwatch', 'smartphone', 'wifi-router'])
    const next = recommend([{ href: '/how-things-work/smart-bulb', title: '', type: 'device', at: 1 }] as never, {})
    expect(next.every((x) => x.device.id !== 'smart-bulb')).toBe(true)
    expect(next[0].why).toBe('Related to Smart bulb')
  })
})
