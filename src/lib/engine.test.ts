import { describe, expect, it } from 'vitest'
import { devices, domains, getDomain, getTerm, glossary, labs, lessons, modules, paths, relations } from '@/content'
import { connect } from './atlas'
import { initialCpu, step } from './cpu'
import { builtCircuits, evaluate, gateCircuits, truthTable } from './logic'
import { apparentFrequency, ledCircuit, pathLoss } from './physics'
import { search, searchIndex } from './search'

const circuit = (id: string) => [...gateCircuits, ...builtCircuits].find((c) => c.id === id)!

describe('logic', () => {
  it.each([
    ['AND', '0001'], ['OR', '0111'], ['NAND', '1110'], ['NOR', '1000'], ['XOR', '0110'], ['XNOR', '1001'], ['NOT', '10'],
  ])('%s has the right truth table', (id, expected) => {
    expect(truthTable(circuit(id)).map((r) => Number(r.signals.g)).join('')).toBe(expected)
  })
  it('the full adder really adds', () => {
    for (const { inputs, signals } of truthTable(circuit('full-adder')))
      expect(Number(signals.sum) + 2 * Number(signals.carry)).toBe(Number(inputs.a) + Number(inputs.b) + Number(inputs.c))
  })
  it('the half adder really adds', () => {
    for (const { inputs, signals } of truthTable(circuit('half-adder')))
      expect(Number(signals.sum) + 2 * Number(signals.carry)).toBe(Number(inputs.a) + Number(inputs.b))
  })
  it('the multiplexer passes the selected input', () => {
    for (const { inputs, signals } of truthTable(circuit('multiplexer'))) expect(signals.o).toBe(inputs.s ? inputs.b : inputs.a)
  })
  it('gates are listed after whatever feeds them', () => {
    for (const c of builtCircuits) {
      const known = new Set(c.inputs.map((i) => i.id))
      for (const g of c.gates) {
        for (const source of g.in) expect(known.has(source)).toBe(true)
        known.add(g.id)
      }
      expect(Object.keys(evaluate(c, {}))).toHaveLength(known.size)
    }
  })
})

describe('processor', () => {
  it('runs the program to the right answer and stops', () => {
    let cpu = initialCpu
    for (let i = 0; i < 200 && !cpu.halted; i++) cpu = step(cpu)
    expect(cpu.halted).toBe(true)
    expect(cpu.memory[10]).toBe(6)
    expect(step(cpu)).toBe(cpu)
  })
})

describe('physics', () => {
  it('LED current follows Ohm’s law above the forward voltage', () => {
    expect(ledCircuit(9, 700).current).toBeCloseTo(0.01)
    expect(ledCircuit(1.5, 100).current).toBe(0)
    expect(ledCircuit(9, 100).overloaded).toBe(true)
  })
  it('path loss grows 6 dB per doubling of distance', () => {
    expect(pathLoss(1, 2400)).toBeCloseTo(40.05, 1)
    expect(pathLoss(20, 2400) - pathLoss(10, 2400)).toBeCloseTo(6.02, 1)
    expect(pathLoss(10, 5000) - pathLoss(10, 2400)).toBeCloseTo(6.38, 1)
  })
  it('finds the alias', () => {
    expect(apparentFrequency(9, 10)).toBeCloseTo(1)
    expect(apparentFrequency(3, 20)).toBeCloseTo(3)
  })
})

describe('atlas', () => {
  it('connects every pair of subjects', () => {
    for (const a of domains) for (const b of domains) {
      const route = connect(a.id, b.id)!
      expect(route.stops[0]).toBe(a.id)
      expect(route.stops.at(-1)).toBe(b.id)
      expect(route.links).toHaveLength(route.stops.length - 1)
    }
  })
})

describe('search', () => {
  it.each([
    ['wifi', 'lesson-how-wifi-works'], ['i2c', 'term-i2c'], ['smartw', 'device-smartwatch'], ['tcp', 'term-tcp'], ['logic gates', 'lab-logic'], ['python', 'term-python'],
  ])('“%s” finds %s near the top', (query, id) => {
    expect(search(query).slice(0, 4).map((e) => e.id)).toContain(id)
  })
  it('returns nothing for nonsense, and has unique ids', () => {
    expect(search('zzqqx')).toEqual([])
    expect(new Set(searchIndex.map((e) => e.id)).size).toBe(searchIndex.length)
  })
})

describe('content links up', () => {
  const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length)
  it('has unique ids', () => {
    unique(domains.map((d) => d.id)); unique(glossary.map((t) => t.id)); unique(devices.map((d) => d.id)); unique(modules.map((m) => m.id))
    unique(modules.map((m) => `${m.col}/${m.row}`))
    for (const d of devices) unique(d.parts.map((p) => p.id))
  })
  it('only refers to things that exist', () => {
    for (const r of relations) expect(getDomain(r.from) && getDomain(r.to)).toBeTruthy()
    for (const d of domains) for (const id of d.prerequisites) expect(getDomain(id)).toBeTruthy()
    for (const l of labs) expect(getDomain(l.domain)).toBeTruthy()
    for (const d of devices) for (const s of d.steps) for (const id of s.parts) expect(d.parts.some((p) => p.id === id)).toBe(true)
    const ids = new Set(modules.map((m) => m.id))
    for (const p of paths) for (const id of p.modules) expect(ids.has(id)).toBe(true)
    for (const m of modules) {
      for (const id of m.requires) expect(ids.has(id)).toBe(true)
      if (m.lesson) expect(lessons.some((l) => l.id === m.lesson)).toBe(true)
    }
  })
  it('every glossary reference in a lesson resolves', () => {
    const text = JSON.stringify(lessons)
    for (const [, id] of text.matchAll(/\[\[([^\]|]+)/g)) expect(getTerm(id), id).toBeTruthy()
    for (const [, id] of text.matchAll(/"term":"([^"]+)"/g)) expect(getTerm(id), id).toBeTruthy()
    for (const l of lessons) for (const s of l.sections) for (const b of [...s.simple, ...s.technical])
      if (b.type === 'terms') for (const id of b.ids) expect(getTerm(id), id).toBeTruthy()
  })
  it('prerequisites never loop', () => {
    const visit = (id: string, trail: string[]): void => {
      expect(trail).not.toContain(id)
      for (const next of getDomain(id)!.prerequisites) visit(next, [...trail, id])
    }
    for (const d of domains) visit(d.id, [])
  })
})
