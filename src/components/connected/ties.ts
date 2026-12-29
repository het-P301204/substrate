import { devicesTeaching, getDevice, lessonsIn, topic, topicHref } from '@/content'
import { homeOf } from '@/components/shell/nav'
import { experimentHref, experimentsOn } from '@/labs/experiments'
import { visualizationHref, visualsFor, visualsOn } from '@/visualizations'

export interface Tie { to: string; name: string; why: string }
export interface Ties { learn: Tie[]; explore: Tie[]; labs: Tie[] }

/** What belongs to these topics in the three places. What an author chose comes first, then what is nearest. The page itself is left out, and nothing is named twice.
 *  Links that belong to no lesson, device or bench, such as an entry of the handbook, count as something to learn. */
export function ties({ topics, chosen = [], lesson, devices = [], self, most = 4 }: { topics: string[]; chosen?: { to: string; label: string; why: string }[]; lesson?: string; devices?: string[]; self?: string; most?: number }): Ties {
  const out: Ties = { learn: [], explore: [], labs: [] }, seen = new Set(self ? [self] : [])
  const add = (list: keyof Ties, t: Tie) => { const path = t.to.split('#')[0]; if (!seen.has(path) && out[list].length < most) { seen.add(path); out[list].push(t) } }
  for (const x of chosen) { const id = homeOf(x.to.split(/[?#]/)[0]).place?.id; add(id === 'explore' || id === 'labs' ? id : 'learn', { to: x.to, name: x.label, why: x.why }) }
  for (const id of topics) {
    const read = lessonsIn(id)
    for (const l of read) add('learn', { to: `/learn/${l.id}`, name: l.title, why: l.summary })
    if (!read.length) add('learn', { to: topicHref(topic(id)), name: topic(id).name, why: topic(id).summary })
  }
  // A drawing, then a device, so that both kinds are there.
  const drawings = [...(lesson ? visualsFor(lesson) : []), ...topics.flatMap(visualsOn)], things = [...devices.flatMap((id) => getDevice(id) ?? []), ...topics.flatMap(devicesTeaching)]
  for (let i = 0; i < Math.max(drawings.length, things.length) && out.explore.length < most; i++) {
    if (drawings[i]) add('explore', { to: visualizationHref(drawings[i]), name: drawings[i].title, why: drawings[i].question })
    if (things[i]) add('explore', { to: `/how-things-work/${things[i].id}`, name: things[i].name, why: things[i].question })
  }
  for (const e of topics.flatMap((id) => [...experimentsOn(id)].sort((a, b) => a.topics.indexOf(id) - b.topics.indexOf(id)))) add('labs', { to: experimentHref(e), name: e.title, why: e.question })
  return out
}
