import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { labStorage } from '@/labs/persistence/storage'
import { emptyModel, readModel, type ThreatModel } from './threats'

/** What the learner made in the workspaces of security. It stays in this browser. */
interface State {
  model: ThreatModel
  /** What each incident of the watch room was decided to be: the chosen answers, by question. */
  watch: Record<string, number[]>
  setModel: (m: ThreatModel) => void
  decide: (incident: string, answers: number[]) => void
}
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
export function readKept(raw: unknown): Pick<State, 'model' | 'watch'> {
  const { model, watch } = isObject(raw) ? raw : {}
  return { model: readModel(model) ?? emptyModel, watch: Object.fromEntries(Object.entries(isObject(watch) ? watch : {}).filter((e): e is [string, number[]] => Array.isArray(e[1]) && e[1].length < 30 && e[1].every((n) => Number.isInteger(n) && n >= -1 && n < 10))) }
}
export const useSecurity = create<State>()(persist((set) => ({
  model: emptyModel, watch: {},
  setModel: (model) => set({ model }),
  decide: (incident, answers) => set((s) => ({ watch: { ...s.watch, [incident]: answers } })),
}), { name: 'substrate-security', version: 1, storage: createJSONStorage(() => labStorage), merge: (saved, now) => ({ ...now, ...readKept(saved) }) }))
