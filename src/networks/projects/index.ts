import type { NetworkProject } from '../types'
import { getNetworkProject } from './catalogue'

export * from './catalogue'
const files = import.meta.glob<NetworkProject>(['./*.ts', '!./index.ts', '!./catalogue.ts', '!./*.test.ts'], { import: 'default' })
/** The text of one project, fetched when it is opened. */
export const loadNetworkProject = async (id: string): Promise<NetworkProject | undefined> => (getNetworkProject(id) ? files[`./${id}.ts`]?.() : undefined)
