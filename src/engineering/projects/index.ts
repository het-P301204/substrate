import type { Project } from '../types'
import { getProject } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<Project>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./write.ts'], { import: 'default' })
/** The text of one project, fetched when it is opened. */
export const loadProject = async (id: string): Promise<Project | undefined> => (getProject(id) ? files[`./${id}.ts`]?.() : undefined)
