import { topic, topics } from '../subjects'
import type { Topic } from '../types'

/** The prerequisites themselves are written on each topic, next to the reason. This file answers questions about them. */

const unlocked = new Map<string, Topic[]>()
for (const t of topics) for (const p of t.prerequisites) unlocked.set(p.topic, [...(unlocked.get(p.topic) ?? []), t])

/** Topics that list this one as a direct prerequisite: what it lets you learn next. */
export const unlocks = (id: string): Topic[] => unlocked.get(id) ?? []

const before = new Map<string, Set<string>>()
/** Everything needed before a topic, however far back. */
export function allBefore(id: string): Set<string> {
  const known = before.get(id)
  if (known) return known
  const result = new Set<string>()
  before.set(id, result)
  for (const p of topic(id).prerequisites) {
    result.add(p.topic)
    for (const earlier of allBefore(p.topic)) result.add(earlier)
  }
  return result
}

/** Direct prerequisites the learner has not marked as understood. */
export const missing = (t: Topic, understood: (id: string) => boolean) => t.prerequisites.filter((p) => !understood(p.topic))

/** Prerequisites a list of topics relies on but does not teach. */
export function assumed(ids: string[]): Topic[] {
  const taught = new Set(ids)
  const outside = new Set(ids.flatMap((id) => topic(id).prerequisites.map((p) => p.topic)).filter((id) => !taught.has(id)))
  // Leave out anything that another assumed topic already depends on.
  return [...outside].filter((id) => ![...outside].some((other) => other !== id && allBefore(other).has(id))).map(topic)
}
