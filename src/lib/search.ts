import { devices, domains, glossary, labs, lessons, paths, type StratumId, domain as findDomain } from '@/content'

export type SearchKind = 'Lesson' | 'Subject' | 'Concept' | 'Device' | 'Lab' | 'Path' | 'Term' | 'Component' | 'Protocol' | 'Language' | 'Page'

export interface SearchEntry {
  id: string
  title: string
  kind: SearchKind
  detail: string
  href: string
  tone?: StratumId
}

const termKind = { term: 'Term', component: 'Component', protocol: 'Protocol', language: 'Language' } as const

export const searchIndex: SearchEntry[] = [
  ...lessons.map((l) => ({ id: `lesson-${l.id}`, title: l.title, kind: 'Lesson' as const, detail: l.summary, href: `/learn/${l.id}`, tone: findDomain(l.domain).stratum })),
  ...domains.map((d) => ({ id: `domain-${d.id}`, title: d.name, kind: 'Subject' as const, detail: d.summary, href: `/explore/${d.id}`, tone: d.stratum })),
  ...domains.flatMap((d) => d.concepts.map((c) => ({ id: `concept-${d.id}-${c.id}`, title: c.name, kind: 'Concept' as const, detail: c.summary, href: `/explore/${d.id}?concept=${c.id}`, tone: d.stratum }))),
  ...devices.map((d) => ({ id: `device-${d.id}`, title: d.name, kind: 'Device' as const, detail: d.summary, href: `/how-things-work/${d.id}` })),
  ...labs.map((l) => ({ id: `lab-${l.id}`, title: l.name, kind: 'Lab' as const, detail: l.summary, href: `/lab/${l.id}`, tone: findDomain(l.domain).stratum })),
  ...paths.map((p) => ({ id: `path-${p.id}`, title: p.name, kind: 'Path' as const, detail: p.promise, href: `/paths?path=${p.id}`, tone: p.tone })),
  ...glossary.map((t) => ({ id: `term-${t.id}`, title: t.name, kind: termKind[t.kind], detail: t.definition, href: `/library/glossary?term=${t.id}`, tone: findDomain(t.domain).stratum })),
  { id: 'page-atlas', title: 'Technology atlas', kind: 'Page', detail: 'How every subject connects to the others.', href: '/atlas' },
  { id: 'page-notes', title: 'Your notes', kind: 'Page', detail: 'Everything you have written down.', href: '/library/notes' },
]

const normalise = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\-’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const prepared = searchIndex.map((entry) => ({ entry, title: normalise(entry.title), squashed: normalise(entry.title).replaceAll(' ', ''), detail: normalise(entry.detail) }))

function score(query: string, item: (typeof prepared)[number]): number {
  const squashedQuery = query.replaceAll(' ', '')
  if (item.title === query || item.squashed === squashedQuery) return 100
  if (item.title.startsWith(query) || item.squashed.startsWith(squashedQuery)) return 80
  if (item.title.split(' ').some((word) => word.startsWith(query))) return 65
  const words = query.split(' ')
  if (words.every((word) => item.title.includes(word))) return 50
  if (words.every((word) => word.length > 1 && (item.title.includes(word) || item.detail.includes(word)))) return 25
  return 0
}

/** Things to open rank above things to look up when the match is equally good. */
const weight: Record<SearchKind, number> = { Lesson: 9, Subject: 8, Device: 7, Lab: 6, Path: 5, Concept: 4, Page: 3, Protocol: 2, Component: 2, Language: 2, Term: 1 }

export function search(raw: string, kind?: SearchKind): SearchEntry[] {
  const query = normalise(raw)
  const pool = kind ? prepared.filter((item) => item.entry.kind === kind) : prepared
  if (!query) return kind ? pool.map((item) => item.entry) : []
  return pool
    .map((item) => ({ entry: item.entry, points: score(query, item) }))
    .filter((hit) => hit.points > 0)
    .sort((a, b) => b.points - a.points || weight[b.entry.kind] - weight[a.entry.kind] || a.entry.title.localeCompare(b.entry.title))
    .map((hit) => hit.entry)
}
