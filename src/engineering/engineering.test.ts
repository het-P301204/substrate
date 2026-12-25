import { describe, expect, it } from 'vitest'
import { abbreviations, getTerm, getTopic, shortFormsIn } from '@/content'
import { sources } from '@/content/sources'
import { getExperiment } from '@/labs/experiments'
import { crossings } from '@/components/lesson/crossings'
import { readLink } from '@/components/lesson/links'
import { search } from '@/lib/search'
import { areaIds, areas, designs, handbook, kinds, loadDesign, loadHandbook, loadProject, projects, questions, type HandbookEntry, type HandbookKind, type Project } from '.'
import { stages14 } from './lifecycle'
import { resolves } from './links'
import { referenceGroups } from './references'

const entries: HandbookEntry[] = (await Promise.all((Object.keys(kinds) as HandbookKind[]).map(loadHandbook))).flat()
const built = (await Promise.all(projects.map((p) => loadProject(p.id)))) as Project[]
const exercises = await Promise.all(designs.map((d) => loadDesign(d.id)))
/** Text a reader sees: without code, addresses and names of settings. */
const shown = (x: unknown) => JSON.stringify(x, (k, v) => (['id', 'code', 'url', 'to', 'entry', 'topic', 'topics', 'source', 'bench', 'key', 'references', 'pins', 'keywords', 'unit', 'language', 'title'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
const unexplained = (x: unknown) => shortFormsIn(shown(x)).filter((f) => !abbreviations[f])

describe('the sixteen areas', () => {
  it('are those of the plan, and every single item leads to a page that exists', () => {
    expect(areas.map((a) => a.id)).toEqual(areaIds)
    for (const a of areas) { for (const [name, href] of a.syllabus.flatMap((x) => x.items)) expect(resolves(href), `${a.id}, ${name}: ${href}`).toBe(true); for (const p of a.practice) expect(resolves(p.to), `${a.id}: ${p.to}`).toBe(true); for (const id of a.lessons) expect(resolves(`/learn/${id}`), id).toBe(true); for (const t of a.topics) expect(getTopic(t), `${a.id}: ${t}`).toBeTruthy() }
  })
  it('cover what was asked for', () => {
    const count = (id: string) => areas.find((a) => a.id === id)!.syllabus.flatMap((x) => x.items).length
    for (const [id, least] of Object.entries({ 'hardware-foundations': 14, electronics: 16, semiconductors: 16, 'circuit-design': 23, 'pcb-engineering': 44, microcontrollers: 41, 'embedded-programming': 43, firmware: 30, 'embedded-linux': 12, sensors: 35, actuators: 20, 'communication-protocols': 25, 'power-electronics': 21, debugging: 25, 'hardware-security': 17, 'engineering-projects': 20 })) expect(count(id), id).toBeGreaterThanOrEqual(least)
  })
})
describe('the handbook', () => {
  it('has a text for every entry, and answers every question of its kind', () => {
    expect(entries.map((x) => x.id)).toEqual(handbook.map((x) => x.id)); expect(new Set(handbook.map((x) => x.id)).size).toBe(handbook.length)
    for (const x of entries) { const kind = handbook.find((h) => h.id === x.id)!.kind; expect(Object.keys(x.answers), x.id).toEqual(questions[kind].map((q) => q.key)); for (const a of Object.values(x.answers)) expect(a.length, x.id).toBeGreaterThan(25) }
  })
  it('links to pages, topics and terms that exist', () => {
    for (const h of handbook) expect(getTopic(h.topic), h.id).toBeTruthy()
    for (const x of entries) { expect(x.see.length, x.id).toBeGreaterThan(0); for (const l of x.see) expect(resolves(l.to), `${x.id}: ${l.to}`).toBe(true); for (const [, t] of JSON.stringify(x.answers).matchAll(/\[\[([a-z][^\]|]*)/g)) expect(getTerm(t), `${x.id}: ${t}`).toBeTruthy() }
  })
  it('explains its short forms', () => { for (const x of entries) expect(unexplained([x.answers, x.datasheet?.rows]), x.id).toEqual([]) })
  it('gives a source for every value from a datasheet', () => { for (const x of entries) if (x.datasheet) { expect(x.datasheet.source.url, x.id).toMatch(/^https:/); expect(x.datasheet.rows.length, x.id).toBeGreaterThan(1) } })
})
describe('the projects', () => {
  it('are the twenty that were asked for, each with every part of a full page', () => {
    expect(projects).toHaveLength(20); expect(projects.filter((p) => p.level === 'beginner')).toHaveLength(7); expect(projects.filter((p) => p.level === 'intermediate')).toHaveLength(7); expect(projects.filter((p) => p.level === 'advanced')).toHaveLength(6)
    for (const [i, p] of built.entries()) {
      expect(p?.id, projects[i].id).toBe(projects[i].id)
      for (const [name, list, least] of [['requirements', p.requirements, 3], ['blocks', p.blocks, 4], ['parts', p.parts, 3], ['circuit', p.circuit, 1], ['sums', p.sums, 2], ['pins', p.pins, 1], ['architecture', p.architecture, 1], ['assembly', p.assembly, 2], ['tests', p.tests, 3], ['debugging', p.debugging, 3], ['security', p.security, 1], ['improvements', p.improvements, 3], ['references', p.references, 1]] as const) expect(list.length, `${p.id} ${name}`).toBeGreaterThanOrEqual(least)
      expect(p.code.length > 0, p.id).toBe(p.id !== 'led-circuit'); expect(p.checked.length, p.id).toBeGreaterThan(40)
      expect(!!p.bench, `${p.id}: opens in the lab`).toBe(projects[i].mode === 'both' && p.id !== 'secure-update')
    }
  })
  it('have diagrams whose boxes are all explained and joined to something', () => {
    for (const p of built) {
      const ids = Object.keys(p.diagram.nodes), cells = Object.values(p.diagram.nodes).map((n) => `${n[1]},${n[2]}`)
      expect(p.blocks.map((b) => b.id).sort(), p.id).toEqual([...ids].sort()); expect(new Set(cells).size, p.id).toBe(cells.length); expect(Math.max(...Object.values(p.diagram.nodes).map((n) => n[1])), p.id).toBeLessThanOrEqual(3)
      const ends = p.diagram.links.map(readLink).flatMap((l) => [l.from, l.to]); for (const e of ends) expect(ids, `${p.id}: ${e}`).toContain(e); for (const id of ids) expect(ends, `${p.id}: ${id}`).toContain(id)
      expect(crossings(p.diagram), p.id).toEqual([])
    }
  })
  it('point at things that exist, and explain their short forms', () => {
    for (const s of projects) { for (const t of s.topics) expect(getTopic(t), `${s.id}: ${t}`).toBeTruthy(); if (s.experiment) expect(getExperiment(s.experiment), `${s.id}: ${s.experiment}`).toBeTruthy() }
    for (const p of built) { for (const x of p.parts) if (x.entry) expect(resolves(`/engineering/handbook/${x.entry}`), `${p.id}: ${x.entry}`).toBe(true); for (const [, t] of JSON.stringify(p).matchAll(/\[\[([a-z][^\]|]*)/g)) expect(getTerm(t), `${p.id}: ${t}`).toBeTruthy(); expect(unexplained(p), p.id).toEqual([]) }
  })
})
describe('lifecycle, exercises and references', () => {
  it('has fourteen stages with deliverables, and ways back that lead backwards', () => {
    expect(stages14).toHaveLength(14)
    for (const [i, x] of stages14.entries()) { expect(x.deliverables.length, x.id).toBeGreaterThanOrEqual(2); for (const l of x.see) expect(resolves(l.to), `${x.id}: ${l.to}`).toBe(true); if (x.back) expect(stages14.findIndex((y) => y.id === x.back!.to), x.id).toBeLessThan(i); expect(unexplained(x), x.id).toEqual([]) }
    expect(stages14.slice(1).every((x) => x.back)).toBe(true)
  })
  it('exercises lead on', () => { for (const e of exercises) { expect(getTopic(e!.topic), e!.id).toBeTruthy(); for (const l of e!.see) expect(resolves(l.to), `${e!.id}: ${l.to}`).toBe(true) } for (const d of designs) for (const t of d.topics) expect(getTopic(t), `${d.id}: ${t}`).toBeTruthy() })
  it('lists each document once, and only known ones', () => { const all = referenceGroups.flatMap((g) => g.items.map((x) => x.source)); for (const id of all) expect(Object.hasOwn(sources, id), id).toBe(true); expect(new Set(all).size).toBe(all.length); expect(unexplained(referenceGroups)).toEqual([]) })
})
describe('search', () => {
  it.each([['relay', 'handbook-power-relay'], ['rp2040', 'handbook-rp2040-chip'], ['night lamp', 'project-night-lamp'], ['wifi sensor', 'project-wifi-sensor'], ['trace width', 'design-trace-width'], ['pcb engineering', 'area-pcb-engineering'], ['race condition', 'visual-race-condition'], ['compass', 'handbook-magnetometer'], ['lifecycle', 'page-lifecycle'], ['what is an rtos', 'lesson-rtos-tasks'], ['volatile', 'lesson-registers-and-volatile']])('“%s” finds %s', (query, id) => { expect(search(query).slice(0, 8).map((e) => e.id)).toContain(id) })
})
