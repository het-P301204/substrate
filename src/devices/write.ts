import type { StratumId } from '@/curriculum'
import type { WalkStep } from '@/content/types'
import type { CommunicationInterface, DeviceProfile, DeviceWorkflow, Exchange, ExternalPart, ExternalView, SoftwareLayer } from './types'

/** Small helpers that keep device files short. Each turns a row of text into one of the types in `types.ts`. */

export const tour = (action: string, ...steps: [title: string, body: string, parts: string[]][]): DeviceProfile['tour'] =>
  ({ action, steps: steps.map(([title, body, parts]) => ({ title, body, parts })) })
export const evolution = (...rows: [when: string, what: string][]) => rows.map(([when, what]) => ({ when, what }))
export const spot = (name: string, x: number, y: number, body: string): ExternalPart => ({ name, x, y, body })
export const view = (name: string, parts: ExternalPart[], drawing?: string): ExternalView => ({ name, parts, drawing })
export const supplies = (...rows: [name: string, volts: string, feeds: string][]) => rows.map(([name, volts, feeds]) => ({ name, volts, feeds }))
export const buses = (...rows: [name: string, joins: string, carries: string][]) => rows.map(([name, joins, carries]) => ({ name, joins, carries }))
export const units = (...rows: [name: string, job: string][]) => rows.map(([name, job]) => ({ name, job }))
/** Top layer first. */
export const layers = (...rows: [name: string, what: string, tone?: StratumId][]): SoftwareLayer[] => rows.map(([name, what, tone]) => ({ name, what, tone }))
export const boot = (...rows: [title: string, body: string][]) => rows.map(([title, body]) => ({ title, body }))
export const press = (title: string, ...rows: [who: string, what: string][]) => ({ title, steps: rows.map(([who, what]) => ({ who, what })) })
export const via = (name: string, reach: CommunicationInterface['reach'], carries: string, more: Pick<CommunicationInterface, 'technical' | 'term' | 'topic'> = {}): CommunicationInterface => ({ name, reach, carries, ...more })
export const exchange = (title: string, between: string[], ...rows: [from: number, to: number, text: string, technical?: string][]): Exchange =>
  ({ title, between, messages: rows.map(([from, to, text, technical]) => ({ from, to, text, technical })) })
export const steps = (...rows: [title: string, body: string, at: string[], technical?: string][]): WalkStep[] => rows.map(([title, body, at, technical]) => ({ title, body, at, technical }))
export const flow = (id: string, title: string, rows: WalkStep[], diagram?: DeviceWorkflow['diagram']): DeviceWorkflow => ({ id, title, steps: rows, diagram })
export const see = (label: string, to: string, why: string) => ({ label, to, why })
