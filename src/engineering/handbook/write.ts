import { cite } from '@/content/sources'
import type { DatasheetExample, HandbookEntry } from '../types'

export { cite }
export const v = (id: string) => `/visualizations/${id}`
export const lab = (room: string, id: string) => `/lab/${room}/${id}`
type See = [label: string, to: string]
/** Keeps entries short: the answers first, then where to go, then the sources. */
export const entry = (id: string, answers: Record<string, string>, see: See[], references: HandbookEntry['references'] = [], datasheet?: DatasheetExample): HandbookEntry => ({ id, answers, see: see.map(([label, to]) => ({ label, to })), references, datasheet })
