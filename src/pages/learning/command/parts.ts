/** The parts below the first screen. Greeting, “Continue” and the next step always stand first and cannot be moved: they are what the page is for. */
export type PartId = 'overview' | 'path' | 'discover' | 'lab' | 'activity' | 'plans'
export const optional: { id: PartId; name: string; about: string; /** Takes the whole width. */ wide?: boolean }[] = [
  { id: 'overview', name: 'How it is going', about: 'A few numbers, and your domains', wide: true },
  { id: 'path', name: 'Your path', about: 'Its stations, when you follow one', wide: true },
  { id: 'discover', name: 'Something interesting', about: 'One question, with a drawing that runs' },
  { id: 'lab', name: 'Into the lab', about: 'One experiment that fits what you learn' },
  { id: 'activity', name: 'Recent activity', about: 'What you did and opened last' },
  { id: 'plans', name: 'Goals and dates', about: 'What you set yourself, and what is planned' },
]
/** The order somebody chose, completed by what they never moved. */
export function arranged(order: string[]) { const known = order.flatMap((id) => optional.find((p) => p.id === id) ?? []); return [...new Set([...known, ...optional])] }
/** One step up or down. */
export function moved(order: string[], id: PartId, by: -1 | 1): PartId[] {
  const list = arranged(order).map((p) => p.id), at = list.indexOf(id), to = at + by; if (to < 0 || to >= list.length) return list
  list.splice(at, 1); list.splice(to, 0, id); return list
}
