import { relations, type DomainId, type Relation } from '@/content'

export const relationsOf = (id: DomainId) => relations.filter((r) => r.from === id || r.to === id)

/** Shortest chain of relations between two subjects, in either direction. */
export function connect(from: DomainId, to: DomainId): { stops: DomainId[]; links: Relation[] } | null {
  const cameBy = new Map<DomainId, { previous: DomainId; link: Relation } | null>([[from, null]])
  const queue: DomainId[] = [from]
  while (queue.length) {
    const current = queue.shift()!
    if (current === to) break
    for (const link of relationsOf(current)) {
      const next = link.from === current ? link.to : link.from
      if (cameBy.has(next)) continue
      cameBy.set(next, { previous: current, link })
      queue.push(next)
    }
  }
  if (!cameBy.has(to)) return null
  const stops: DomainId[] = [to]
  const links: Relation[] = []
  for (let step = cameBy.get(to); step; step = cameBy.get(step.previous)) {
    stops.unshift(step.previous)
    links.unshift(step.link)
  }
  return { stops, links }
}
