import type { SecurityProject } from '../types'
import { getSecurityProject } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<SecurityProject>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./*.test.ts'], { import: 'default' })
/** The text of one project, fetched when it is opened. */
export const loadSecurityProject = async (id: string): Promise<SecurityProject | undefined> => (getSecurityProject(id) ? files[`./${id}.ts`]?.() : undefined)
