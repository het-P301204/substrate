import { devices, getDevice, type Device } from '@/content'
import type { Item, TopicStatus } from '@/lib/store'

const idOf = (href: string) => href.match(/^\/how-things-work\/([^/?]+)$/)?.[1]
/** Devices opened before, latest first. */
export const visited = (history: Item[]) => history.flatMap((h) => { const d = getDevice(idOf(h.href) ?? ''); return d ? [d] : [] })

const first = ['smartwatch', 'smartphone', 'wifi-router']
/** Three devices to open next, each with a reason. Based only on what was opened and which topics are under way. */
export function recommend(history: Item[], topics: Record<string, TopicStatus>, count = 3): { device: Device; why: string }[] {
  const seen = visited(history)
  if (!seen.length && !Object.keys(topics).length) return first.map((id) => ({ device: getDevice(id)!, why: 'A good place to start' }))
  return devices.filter((d) => !seen.includes(d)).map((device) => {
    const at = seen.findIndex((x) => x.related.includes(device.id) || device.related.includes(x.id))
    const known = device.topics.some((t) => topics[t])
    return { device, why: known ? 'Uses something you are studying' : at >= 0 ? `Related to ${seen[at].name}` : 'Something different', points: (at >= 0 ? 6 - Math.min(at, 4) : 0) + (known ? 4 : 0) - device.level * 0.5 }
  }).sort((a, b) => b.points - a.points).slice(0, count)
}
