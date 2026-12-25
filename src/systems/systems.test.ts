import { describe, expect, it } from 'vitest'
import { abbreviations, getTerm, getTopic, loadLesson, shortFormsIn } from '@/content'
import { sources } from '@/content/sources'
import { resolves } from '@/engineering/links'
import { search } from '@/lib/search'
import { loadSystemProject, systemAreaIds, systemAreas, systemProjects, type SystemProject } from '.'
import { tables } from './tables'
import { tableList } from './tables/catalogue'
import { tools } from './tools'
import { toolList } from './tools/catalogue'
import { systemReferences } from './references'

const built = (await Promise.all(systemProjects.map((p) => loadSystemProject(p.id)))) as SystemProject[]
/** Text a reader sees: without code, output, addresses and names of settings. */
const shown = (x: unknown) => JSON.stringify(x, (k, v) => (['id', 'code', 'output', 'command', 'url', 'to', 'topic', 'topics', 'source', 'references', 'reference', 'language', 'title'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
const unexplained = (x: unknown) => shortFormsIn(shown(x)).filter((f) => !abbreviations[f])
const terms = (x: unknown) => [...JSON.stringify(x).matchAll(/\[\[([a-z][^\]|]*)/g)].map(([, t]) => t)

describe('the twenty-two areas', () => {
  it('are those of the plan, and every single item leads to a page that exists', () => {
    expect(systemAreas.map((a) => a.id)).toEqual(systemAreaIds); expect(systemAreaIds).toHaveLength(22)
    for (const a of systemAreas) { for (const [name, href] of a.syllabus.flatMap((x) => x.items)) expect(resolves(href), `${a.id}, ${name}: ${href}`).toBe(true); for (const p of a.practice) expect(resolves(p.to), `${a.id}: ${p.to}`).toBe(true); for (const id of a.lessons) expect(resolves(`/learn/${id}`), id).toBe(true); for (const t of a.topics) expect(getTopic(t), `${a.id}: ${t}`).toBeTruthy() }
  })
  it('cover what was asked for', () => {
    const count = (id: string) => systemAreas.find((a) => a.id === id)!.syllabus.flatMap((x) => x.items).length
    for (const [id, least] of Object.entries({ 'computer-fundamentals': 19, 'digital-architecture': 15, 'processor-architecture': 33, 'instruction-sets': 15, assembly: 13, 'memory-architecture': 31, 'gpu-computing': 17, 'motherboard-architecture': 18, 'firmware-and-boot': 14, 'operating-systems': 20, 'kernel-internals': 16, 'process-management': 19, 'memory-management': 15, filesystems: 19, 'device-drivers': 23, 'linux-internals': 32, 'windows-internals': 23, 'mobile-operating-systems': 19, virtualization: 17, performance: 14, 'os-security': 17, projects: 15 })) expect(count(id), id).toBeGreaterThanOrEqual(least)
  })
  it('send the reader to a section that has something in it', async () => {
    for (const href of new Set(systemAreas.flatMap((a) => a.syllabus.flatMap((x) => x.items.map(([, h]) => h))).filter((h) => h.startsWith('/learn/') && h.includes('#')))) { const [id, section] = href.slice(7).split('#'), l = (await loadLesson(id))! as unknown as Record<string, unknown[]>; expect(l[section]?.length, href).toBeGreaterThan(0) }
  })
})
describe('tables and tools', () => {
  it('have full rows, a source and a topic', () => {
    expect(tables.map((t) => t.id)).toEqual(tableList.map((t) => t.id)); expect(new Set(tables.map((t) => t.id)).size).toBe(tables.length); expect(tools.map((t) => t.id)).toEqual(toolList.map((t) => t.id))
    for (const t of tables) expect(tableList.find((x) => x.id === t.id)!.words, t.id).toBe(t.rows.map((r) => r[0]).join(' '))
    for (const t of tables) { for (const r of t.rows) expect(r, `${t.id}: ${r[0]}`).toHaveLength(t.head.length); expect(t.references.length, t.id).toBeGreaterThan(0); expect(getTopic(t.topic), t.id).toBeTruthy(); expect(t.note.length).toBeGreaterThan(40); expect(unexplained([t.head, t.rows, t.note, t.name]), t.id).toEqual([]) }
  })
  it('explain the nineteen tools that were asked for', () => {
    expect(tools.map((t) => t.id)).toEqual(['ps', 'top', 'htop', 'lsblk', 'lspci', 'lsusb', 'dmesg', 'journalctl', 'free', 'vmstat', 'strace', 'ltrace', 'perf', 'task-manager', 'device-manager', 'resource-monitor', 'event-viewer', 'process-explorer', 'sysinternals'])
    for (const t of tools) { for (const text of [t.question, t.inside, t.read]) expect(text.length, t.id).toBeGreaterThan(20); expect(getTopic(t.topic), t.id).toBeTruthy(); expect(t.reference.url).toMatch(/^https:/); expect(t.command, t.id).not.toMatch(/\brm\b|\bdd\b|mkfs|>|--delete|kill/); for (const x of terms(t)) expect(getTerm(x), `${t.id}: ${x}`).toBeTruthy(); expect(unexplained(t), t.id).toEqual([]) }
  })
})
describe('the projects', () => {
  it('are the fifteen that were asked for, each with every part of a full page', () => {
    expect(systemProjects).toHaveLength(15); for (const level of ['beginner', 'intermediate', 'advanced']) expect(systemProjects.filter((p) => p.level === level)).toHaveLength(5)
    for (const [i, p] of built.entries()) {
      expect(p?.id, systemProjects[i].id).toBe(systemProjects[i].id)
      for (const [name, list, least] of [['prerequisites', p.prerequisites, 3], ['setup', p.setup, 1], ['steps', p.steps, 4], ['explanation', p.explanation, 2], ['tests', p.tests, 3], ['real', p.real, 2], ['improvements', p.improvements, 3], ['references', p.references, 1]] as const) expect(list.length, `${p.id} ${name}`).toBeGreaterThanOrEqual(least)
      for (const text of [p.objective, p.result, p.checked]) expect(text.length, p.id).toBeGreaterThan(40)
      for (const s of p.steps) for (const n of s.code?.notes ?? []) expect(n.line, `${p.id}: ${s.title}`).toBeLessThanOrEqual(s.code!.code.split('\n').length)
      if (systemProjects[i].place === 'linux') expect(p.checked, p.id).toMatch(/not (run|compiled|built|tried)|never run|were not|was not/i)
    }
  })
  it('point at things that exist, and explain their short forms', () => {
    for (const s of systemProjects) { for (const t of s.topics) expect(getTopic(t), `${s.id}: ${t}`).toBeTruthy(); if (s.see) expect(resolves(s.see), `${s.id}: ${s.see}`).toBe(true) }
    for (const p of built) { for (const x of p.prerequisites) expect(resolves(x.to), `${p.id}: ${x.to}`).toBe(true); for (const t of terms(p)) expect(getTerm(t), `${p.id}: ${t}`).toBeTruthy(); expect(unexplained(p), p.id).toEqual([]) }
  })
  it('take care where a mistake could hurt', () => { expect(built.find((p) => p.id === 'kernel-module')!.safety).toBeTruthy(); expect(built.find((p) => p.id === 'boot-stages')!.safety).toBeTruthy() })
})
it('lists each document once', () => { const all = systemReferences.flatMap((g) => g.items.map((x) => x.source)); for (const id of all) expect(Object.hasOwn(sources, id), id).toBe(true); expect(new Set(all).size).toBe(all.length); expect(unexplained(systemReferences)).toEqual([]) })
describe('search', () => {
  it.each([['page table', 'visual-address-translation'], ['strace', 'tool-strace'], ['toy processor', 'project-toy-cpu'], ['round robin', 'topic-cpu-scheduling'], ['kernel internals', 'system-kernel-internals'], ['what is a deadlock', 'lesson-locks-and-deadlocks'], ['ext4', 'table-file-systems'], ['risc-v program', 'experiment-riscv-first-program'], ['two’s complement', 'visual-twos-complement'], ['how does a system call work', 'topic-system-calls'], ['apple silicon', 'case-apple-silicon']])('“%s” finds %s', (query, id) => { expect(search(query).slice(0, 8).map((e) => e.id)).toContain(id) })
})
