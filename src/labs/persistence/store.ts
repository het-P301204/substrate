import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { SimId } from '../experiments/types'
import { labStorage } from './storage'

/** Work in progress on one experiment, or on the open bench of a lab. */
export interface Run { config: unknown; steps: number[]; tried: number[]; updated: number; done?: number }
/** A copy with a name. */
export interface Save { id: string; /** Experiment, or 'bench' for an open bench. */ experiment: string; lab: string; sim: SimId; name: string; config: unknown; created: number; updated: number }

interface LabState {
  runs: Record<string, Run>
  saves: Save[]
  keep: (key: string, change: Partial<Run>) => void
  /** Back to the beginning. What was finished stays finished. */
  restart: (key: string) => void
  save: (save: Omit<Save, 'id' | 'created' | 'updated'>) => string
  overwrite: (id: string, config: unknown) => void
  rename: (id: string, name: string) => void
  duplicate: (id: string) => void
  discard: (id: string) => void
}
export const runKey = (lab: string, experiment: string) => (experiment === 'bench' ? `bench/${lab}` : experiment)

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const numbers = (x: unknown) => (Array.isArray(x) ? x.filter((n): n is number => Number.isInteger(n)) : [])
export function readSaved(raw: unknown): Pick<LabState, 'runs' | 'saves'> {
  const { runs, saves } = isObject(raw) ? raw : {}
  return {
    runs: Object.fromEntries(Object.entries(isObject(runs) ? runs : {}).flatMap(([key, r]) => (isObject(r) ? [[key, { config: r.config, steps: numbers(r.steps), tried: numbers(r.tried), updated: Number(r.updated) || 0, ...(typeof r.done === 'number' ? { done: r.done } : {}) }]] : []))),
    saves: (Array.isArray(saves) ? saves : []).filter((x): x is Save => isObject(x) && ['id', 'experiment', 'lab', 'sim', 'name'].every((k) => typeof x[k] === 'string') && typeof x.updated === 'number'),
  }
}

export const useLab = create<LabState>()(persist((set) => ({
  runs: {},
  saves: [],
  keep: (key, change) => set((s) => ({ runs: { ...s.runs, [key]: { ...(s.runs[key] ?? { config: undefined, steps: [], tried: [] }), ...change, updated: Date.now() } } })),
  restart: (key) => set((s) => { const done = s.runs[key]?.done, runs = { ...s.runs }; delete runs[key]; if (done) runs[key] = { config: undefined, steps: [], tried: [], updated: Date.now(), done }; return { runs } }),
  save: (save) => { const id = crypto.randomUUID(), now = Date.now(); set((s) => ({ saves: [{ ...save, id, created: now, updated: now }, ...s.saves] })); return id },
  overwrite: (id, config) => set((s) => ({ saves: s.saves.map((x) => (x.id === id ? { ...x, config, updated: Date.now() } : x)) })),
  rename: (id, name) => set((s) => ({ saves: s.saves.map((x) => (x.id === id ? { ...x, name } : x)) })),
  duplicate: (id) => set((s) => { const x = s.saves.find((y) => y.id === id); return x ? { saves: [{ ...x, id: crypto.randomUUID(), name: `${x.name} (copy)`, created: Date.now(), updated: Date.now() }, ...s.saves] } : {} }),
  discard: (id) => set((s) => ({ saves: s.saves.filter((x) => x.id !== id) })),
}), {
  name: 'substrate-lab', version: 1, storage: createJSONStorage(() => labStorage),
  // Whatever lies in storage, only well-formed entries get in. One broken entry must not take the lab down.
  merge: (saved, now) => ({ ...now, ...readSaved(saved) }),
}))
