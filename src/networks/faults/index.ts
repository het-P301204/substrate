import type { Fault } from '../types'
import { getFault } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<Fault>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./*.test.ts'], { import: 'default' })
/** One case, fetched when it is opened. */
export const loadFault = async (id: string): Promise<Fault | undefined> => (getFault(id) ? files[`./${id}.ts`]?.() : undefined)
