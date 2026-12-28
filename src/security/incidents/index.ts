import type { Incident } from '../types'
import { getIncident } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<Incident>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./*.test.ts'], { import: 'default' })
/** One text, fetched when it is opened. */
export const loadIncident = async (id: string): Promise<Incident | undefined> => (getIncident(id) ? files[`./${id}.ts`]?.() : undefined)
