/** Every experiment, project and lesson under one kind of key, whatever part of the app it belongs to. */
import { getLesson, getTopic, lessons, lessonsIn, subjects, topicHref, type DomainId, type Level } from '@/content'
import { projectHref, projects as hardware } from '@/engineering/projects/catalogue'
import { experimentHref, experiments, getExperiment } from '@/labs/experiments/catalogue'
import { room } from '@/labs/experiments/rooms'
import { networkProjectHref, networkProjects } from '@/networks/projects/catalogue'
import { securityProjectHref, securityProjects } from '@/security/projects/catalogue'
import { systemProjectHref, systemProjects } from '@/systems/projects/catalogue'
import type { ItemKind, PortfolioField } from './types'

export interface BuiltIn { id: string; title: string; summary: string; href: string; level: Level; hours: number; tool: string; topics: string[]; hub: 'hardware' | 'systems' | 'networks' | 'security' }
const levelOf = { beginner: 1, intermediate: 2, advanced: 3 } as const
export const builtIn: BuiltIn[] = [
  ...hardware.map((p) => ({ id: p.id, title: p.title, summary: p.summary, href: projectHref(p), level: levelOf[p.level] as Level, hours: p.hours, tool: p.board, topics: p.topics, hub: 'hardware' as const })),
  ...systemProjects.map((p) => ({ id: p.id, title: p.title, summary: p.summary, href: systemProjectHref(p), level: levelOf[p.level] as Level, hours: p.hours, tool: p.tool, topics: p.topics, hub: 'systems' as const })),
  ...networkProjects.map((p) => ({ id: p.id, title: p.title, summary: p.summary, href: networkProjectHref(p), level: levelOf[p.level] as Level, hours: p.hours, tool: p.tool, topics: p.topics, hub: 'networks' as const })),
  ...securityProjects.map((p) => ({ id: p.id, title: p.title, summary: p.summary, href: securityProjectHref(p), level: levelOf[p.level] as Level, hours: p.hours, tool: p.tool, topics: p.topics, hub: 'security' as const })),
]
const byId = new Map(builtIn.map((p) => [p.id, p]))
export const getBuiltIn = (id: string) => byId.get(id)
/** The shelf of the portfolio on which a project of the app would stand. */
export function fieldOf(p: BuiltIn): PortfolioField {
  const d = getTopic(p.topics[0])?.domain
  if (p.topics.some((t) => t.startsWith('pcb'))) return 'pcb'
  return ({ electronics: 'electronics', 'digital-logic': 'architecture', 'computer-architecture': 'architecture', embedded: 'embedded', 'operating-systems': 'systems', networking: 'networking', wireless: 'networking', iot: 'iot', robotics: 'robotics', infrastructure: 'cloud', emerging: 'embedded', security: ['hardware-reverse-engineering', 'root-of-trust', 'secure-boot', 'firmware-security', 'debug-security', 'defensive-analysis', 'ota-updates', 'hardware-threat-modelling', 'encryption-hardware'].includes(p.topics[0]) ? 'hardware-security' : 'cybersecurity' } as Record<DomainId, PortfolioField>)[d ?? 'electronics']
}

export interface Item { kind: ItemKind; ref: string; title: string; href: string; minutes: number; topics: string[]; level: Level; about: string }
/** What a key such as 'lesson:what-is-a-cpu' stands for. */
export function itemOf(kind: ItemKind, ref: string): Item | undefined {
  if (kind === 'lesson') { const l = getLesson(ref), t = l && getTopic(l.topic); return l && t && { kind, ref, title: l.title, href: `/learn/${l.id}`, minutes: l.minutes, topics: [l.topic], level: t.level, about: l.summary } }
  if (kind === 'topic') { const t = getTopic(ref); return t && { kind, ref, title: t.name, href: topicHref(t), minutes: lessonsIn(t.id).reduce((n, l) => n + l.minutes, 0), topics: [t.id], level: t.level, about: t.summary } }
  if (kind === 'experiment') { const e = getExperiment(ref); return e && { kind, ref, title: e.title, href: experimentHref(e), minutes: e.minutes, topics: e.topics, level: e.level, about: e.summary } }
  const p = getBuiltIn(ref); return p && { kind, ref, title: p.title, href: p.href, minutes: p.hours * 60, topics: p.topics, level: p.level, about: p.summary }
}
export const domainOfExperiment = (id: string): DomainId | undefined => { const e = getExperiment(id); return e && (getTopic(e.topics[0])?.domain ?? room(e.lab).domain) }
export const experimentsWith = (topic: string) => experiments.filter((e) => e.topics.includes(topic))
export const projectsWith = (topic: string) => builtIn.filter((p) => p.topics.includes(topic))
export { experiments, lessons }
/** Chapters share names across subjects, so a chapter is written 'subject/chapter'. */
export const chapterTopics = (ref: string) => { const [s, c] = ref.split('/'); return subjects.find((x) => x.id === s)?.chapters.find((x) => x.id === c)?.topics ?? [] }
