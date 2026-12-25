import { availableIn, domains, getSubject, labs, missing, topicsIn, type DomainId, type Level, type Topic } from '@/content'
import { normalise } from './text'
import type { TopicStatus } from './store'

export type Progress = Record<string, TopicStatus>

/** What can be read now, what is only planned, and what the learner has finished. These never overlap. */
export type Availability = 'planned' | 'available' | 'completed'
export const availability = (t: Topic, progress: Progress): Availability =>
  progress[t.id] === 'done' ? 'completed' : availableIn(t).length ? 'available' : 'planned'

export const isReady = (t: Topic, progress: Progress) => progress[t.id] !== 'done' && !missing(t, (id) => progress[id] === 'done').length
export const labFor = (t: Topic) => labs.find((l) => l.topic === t.id)

export const lengths = {
  short: { label: 'Under 45 min', test: (m: number) => m < 45 },
  medium: { label: '45 to 60 min', test: (m: number) => m >= 45 && m <= 60 },
  long: { label: 'Over an hour', test: (m: number) => m > 60 },
} as const
export type Length = keyof typeof lengths

export interface TopicFilter {
  text?: string
  domain?: DomainId
  level?: Level
  length?: Length
  /** none: needs nothing first. ready: everything it needs is understood. */
  needs?: 'none' | 'ready'
  status?: Availability
}

/** Domains in curriculum order, so filtered topics still read from foundations upwards. */
const ordered = domains.flatMap((d) => topicsIn(d.id))
const haystack = new Map(ordered.map((t) => [t.id, normalise([t.name, t.summary, getSubject(t.subject)!.name, ...t.keywords].join(' '))]))

export function filterTopics(f: TopicFilter, progress: Progress): Topic[] {
  const words = normalise(f.text ?? '').split(' ').filter(Boolean)
  return ordered.filter((t) =>
    (!f.domain || t.domain === f.domain) &&
    (!f.level || t.level === f.level) &&
    (!f.length || lengths[f.length].test(t.minutes)) &&
    (!f.needs || (f.needs === 'none' ? !t.prerequisites.length : isReady(t, progress))) &&
    (!f.status || availability(t, progress) === f.status) &&
    words.every((w) => haystack.get(t.id)!.includes(w)))
}

/** Topics whose prerequisites are met. Those that build on something already understood come first, then easier ones. */
export const readyNext = (progress: Progress): Topic[] =>
  ordered.filter((t) => isReady(t, progress)).sort((a, b) => Number(b.prerequisites.length > 0) - Number(a.prerequisites.length > 0) || a.level - b.level)

/** A module of a path is finished when all its topics are. */
export function moduleStatus(ids: string[], progress: Progress): TopicStatus | undefined {
  if (ids.every((id) => progress[id] === 'done')) return 'done'
  return ids.some((id) => progress[id]) ? 'started' : undefined
}
