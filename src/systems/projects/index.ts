import type { SystemProject } from '../types'
import { getSystemProject } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<SystemProject>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./write.ts', '!./*.test.ts'], { import: 'default' })
/** The text of one project, fetched when it is opened. */
export const loadSystemProject = async (id: string): Promise<SystemProject | undefined> => (getSystemProject(id) ? files[`./${id}.ts`]?.() : undefined)
