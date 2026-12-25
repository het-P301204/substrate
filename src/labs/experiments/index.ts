import type { Experiment, LabRoomId } from './types'

export * from './catalogue'
export * from './rooms'
export type * from './types'

/** The texts of a lab are one file, fetched when one of its experiments opens. */
const texts = import.meta.glob<{ default: Experiment[] }>('./texts/*.ts')
export const loadExperiments = async (lab: LabRoomId) => (await texts[`./texts/${lab}.ts`]()).default
export const loadExperiment = async (lab: string, id: string) => (Object.hasOwn(texts, `./texts/${lab}.ts`) ? (await loadExperiments(lab as LabRoomId)).find((e) => e.id === id) : undefined)
