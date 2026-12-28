import type { SecurityCase } from '../types'
import { getSecurityCase } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<SecurityCase>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./*.test.ts'], { import: 'default' })
/** One text, fetched when it is opened. */
export const loadSecurityCase = async (id: string): Promise<SecurityCase | undefined> => (getSecurityCase(id) ? files[`./${id}.ts`]?.() : undefined)
