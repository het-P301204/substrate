import { abbreviations, getLesson, getTerm, getTopic, unlocks, caseStudies, devices, domains, glossary, labs, lessonsOf, lessons, paths, scenarios, shortFormsIn, subjects, topic, topicHref, topics, type StratumId, domain as findDomain } from '@/content'
import { deviceComparisons } from '@/devices/device-comparisons'
import { experimentHref, experiments, room, rooms } from '@/labs/experiments'
import { visualizationHref, visualizations, visualSubjects } from '@/visualizations'
import { areaHref, areas, designHref, designs, handbook, handbookHref, kinds, projectHref, projectLevels, projects } from '@/engineering'
import { systemAreaHref, systemAreas, systemLevels, systemProjectHref, systemProjects, tableList, toolList } from '@/systems'
import { flawList, incidentHref, incidents, securityAreaHref, securityAreas, securityCaseHref, securityCases, securityProjectHref, securityProjects, securityTableList, securityTools, toolCategories } from '@/security'
import { faultHref, faults, networkAreaHref, networkAreas, networkProjectHref, networkProjects, networkTableList, networkTools, protocolLayers, protocolList } from '@/networks'
import { tracks } from '@/learning/tracks'
import { homeOf, places, trail, type PlaceId } from '@/components/shell/nav'
import { normalise } from './text'

export type SearchKind = 'Lesson' | 'Domain' | 'Subject' | 'Chapter' | 'Note' | 'Saved' | 'My path' | 'My project' | 'Topic' | 'Planned lesson' | 'Device' | 'Story' | 'Case study' | 'Comparison' | 'Lab' | 'Experiment' | 'Visualization' | 'Project' | 'Handbook' | 'Design exercise' | 'Exercise' | 'Engineering' | 'Path' | 'Term' | 'Component' | 'Protocol' | 'Language' | 'Page'

export interface SearchEntry {
  id: string
  title: string
  kind: SearchKind
  detail: string
  href: string
  tone?: StratumId
  /** Other words people may type. Matched, not shown. */
  keywords?: string
}

const termKind = { term: 'Term', component: 'Component', protocol: 'Protocol', language: 'Language' } as const

/** Other words for the pages of the navigation. Their names and descriptions come from the list itself. */
const wordsFor: Record<string, string> = {
  '/': 'start dashboard', '/learn': 'curriculum domains subjects study courses', '/explore': 'discover curiosity', '/lab': 'laboratory laboratories engineering lab simulation virtual experiments', '/learning': 'dashboard today progress command centre personal',
  '/paths': 'roadmap curriculum plan', '/fields': 'hardware computers networks security specialisation profession', '/learn/lessons': 'library topics filter catalogue', '/reference': 'look up library documentation', '/learn/tutor': 'ai assistant claude question chat ask',
  '/how-things-work': 'how things work device explorer hardware taken apart', '/how-things-work/scenarios': 'scenarios whole stories', '/how-things-work/case-studies': 'case studies', '/visualizations': 'drawings animations 3d models diagrams', '/atlas': 'map connections dependencies',
  '/lab/experiments': 'exercises practice', '/lab/workspaces': 'tools calculators instruments', '/projects': 'build make',
  '/learning/paths': 'path manager plan', '/learning/revision': 'spaced repetition flashcards review memory sm-2 revise', '/learning/assessments': 'quiz test exam questions practice', '/learning/notes': 'write markdown folder tag', '/learning/saved': 'bookmarks favourites library', '/learning/history': 'history explored recent',
  '/learning/goals': 'target milestones aims', '/learning/calendar': 'schedule plan sessions agenda dates', '/learning/analytics': 'analytics charts report time', '/learning/skills': 'abilities competence proof', '/learning/topics': 'started understood', '/learning/map': 'prerequisites dependencies map graph', '/learning/achievements': 'milestones badges timeline', '/learning/portfolio': 'portfolio showcase what you built',
}
const pages: SearchEntry[] = places.flatMap((p) => [{ to: p.to, label: p.label, about: `${p.verb}.` }, ...p.ways.flatMap((w) => [{ to: w.to, label: w.label, about: `${w.about}.` }, ...(w.tabs ?? []).filter((x) => x.to !== w.to).map((x) => ({ to: x.to, label: x.label, about: `A part of ${w.label}.` }))])])
  .map((x) => ({ id: `page-${x.to}`, title: x.label, kind: 'Page' as const, detail: x.about, href: x.to, keywords: wordsFor[x.to] }))
export const searchIndex: SearchEntry[] = [
  ...pages,
  ...lessons.map((l) => ({ id: `lesson-${l.id}`, title: l.title, kind: 'Lesson' as const, detail: l.summary, href: `/learn/${l.id}`, tone: findDomain(l.domain).stratum, keywords: topic(l.topic).keywords.join(' ') })),
  ...domains.map((d) => ({ id: `domain-${d.id}`, title: d.name, kind: 'Domain' as const, detail: d.summary, href: `/learn/${d.id}`, tone: d.stratum })),
  ...subjects.map((x) => ({ id: `subject-${x.id}`, title: x.name, kind: 'Subject' as const, detail: x.summary, href: `/learn/${x.domain}?subject=${x.id}`, tone: findDomain(x.domain).stratum })),
  ...subjects.flatMap((x) => x.chapters.map((c) => ({ id: `chapter-${x.id}-${c.id}`, title: c.name, kind: 'Chapter' as const, detail: `${x.name}: ${c.topics.map((t) => t.name).join(', ')}.`, href: `/learn/${x.domain}?subject=${x.id}`, tone: findDomain(x.domain).stratum }))),
  ...topics.map((t) => ({
    id: `topic-${t.id}`, title: t.name, kind: 'Topic' as const, detail: t.summary, href: topicHref(t), tone: findDomain(t.domain).stratum,
    keywords: [...t.keywords, ...shortFormsIn(t.name).map((form) => abbreviations[form] ?? '')].join(' '),
  })),
  // Written lessons are listed above. These lead to the topic that will hold them.
  ...topics.flatMap((t) => lessonsOf(t).filter((l) => l.status === 'planned').map((l) => ({ id: `plan-${l.id}`, title: l.title, kind: 'Planned lesson' as const, detail: `${l.objectives[0]}. Part of ${t.name}, not written yet.`, href: `${topicHref(t)}#${l.id}`, tone: findDomain(t.domain).stratum }))),
  ...devices.map((d) => ({ id: `device-${d.id}`, title: d.name, kind: 'Device' as const, detail: d.summary, href: `/how-things-work/${d.id}`, keywords: d.keywords })),
  ...scenarios.map((x) => ({ id: `scenario-${x.id}`, title: x.title, kind: 'Story' as const, detail: x.summary, href: `/how-things-work/scenarios/${x.id}`, keywords: x.question })),
  ...caseStudies.map((x) => ({ id: `case-${x.id}`, title: x.name, kind: 'Case study' as const, detail: x.summary, href: `/how-things-work/case-studies/${x.id}` })),
  ...deviceComparisons.map((x) => ({ id: `compare-${x.id}`, title: x.title, kind: 'Comparison' as const, detail: `${x.rows[0][0]}: ${x.rows[0][1]}, or ${x.rows[0][2].toLowerCase()}.`, href: `/how-things-work/compare?pair=${x.id}` })),
  ...labs.map((l) => ({ id: `lab-${l.id}`, title: l.name, kind: 'Lab' as const, detail: l.summary, href: `/lab/${l.id}`, tone: findDomain(l.domain).stratum })),
  ...rooms.map((r) => ({ id: `lab-${r.id}`, title: `${r.name} lab`, kind: 'Lab' as const, detail: `${r.question} ${r.intro}`, href: `/lab/${r.id}`, tone: findDomain(r.domain).stratum })),
  ...experiments.map((e) => ({ id: `experiment-${e.id}`, title: e.title, kind: 'Experiment' as const, detail: `${e.question} ${e.summary}`, href: experimentHref(e), tone: findDomain(room(e.lab).domain).stratum, keywords: e.topics.map((id) => topic(id).name).join(' ') })),
  ...visualizations.map((v) => ({ id: `visual-${v.id}`, title: v.title, kind: 'Visualization' as const, detail: `${v.question} ${v.summary}`, href: visualizationHref(v), tone: findDomain(visualSubjects.find((x) => x.id === v.subject)!.domain as never).stratum, keywords: `${v.kind === 'model' ? '3D model ' : 'diagram '}${v.topics.map((id) => topic(id).name).join(' ')}` })),
  ...projects.map((p) => ({ id: `project-${p.id}`, title: p.title, kind: 'Project' as const, detail: `${p.summary} ${projectLevels[p.level].name}.`, href: projectHref(p), tone: 'machines' as const, keywords: `build make ${p.id.replaceAll('-', ' ')} ${p.board} ${p.topics.map((id) => topic(id).name).join(' ')}` })),
  ...handbook.map((h) => ({ id: `handbook-${h.id}`, title: h.name, kind: 'Handbook' as const, detail: h.summary, href: handbookHref(h), tone: 'matter' as const, keywords: `${kinds[h.kind].name} ${h.keywords ?? ''}` })),
  ...designs.map((d) => ({ id: `design-${d.id}`, title: d.title, kind: 'Design exercise' as const, detail: `${d.question} ${d.summary}`, href: designHref(d), tone: 'matter' as const, keywords: `calculate ${d.topics.map((id) => topic(id).name).join(' ')}` })),
  ...areas.map((a) => ({ id: `area-${a.id}`, title: a.name, kind: 'Engineering' as const, detail: `${a.question} ${a.about}`, href: areaHref(a), tone: 'matter' as const, keywords: a.syllabus.flatMap((x) => x.items.map(([name]) => name)).join(' ') })),
  ...systemProjects.map((p) => ({ id: `project-${p.id}`, title: p.title, kind: 'Project' as const, detail: `${p.summary} ${systemLevels[p.level].name}.`, href: systemProjectHref(p), tone: 'code' as const, keywords: `build make ${p.id.replaceAll('-', ' ')} ${p.tool} ${p.topics.map((id) => topic(id).name).join(' ')}` })),
  ...systemAreas.map((a) => ({ id: `system-${a.id}`, title: a.name, kind: 'Engineering' as const, detail: `${a.question} ${a.about}`, href: systemAreaHref(a), tone: 'code' as const, keywords: a.syllabus.flatMap((x) => x.items.map(([name]) => name)).join(' ') })),
  ...toolList.map((t) => ({ id: `tool-${t.id}`, title: t.name, kind: 'Handbook' as const, detail: `${t.question} ${t.system === 'linux' ? 'A Linux tool.' : 'A Windows tool.'}`, href: `/systems/tools#${t.id}`, tone: 'code' as const, keywords: `command tool ${t.system}` })),
  ...tableList.map((t) => ({ id: `table-${t.id}`, title: t.name, kind: 'Comparison' as const, detail: t.question, href: `/systems/tables#${t.id}`, tone: 'logic' as const, keywords: `compare ${t.words}` })),
  ...networkProjects.map((p) => ({ id: `project-${p.id}`, title: p.title, kind: 'Project' as const, detail: `${p.summary} ${systemLevels[p.level].name}.`, href: networkProjectHref(p), tone: 'connection' as const, keywords: `build make ${p.id.replaceAll('-', ' ')} ${p.tool} ${p.topics.map((id) => topic(id).name).join(' ')}` })),
  ...networkAreas.map((a) => ({ id: `network-${a.id}`, title: a.name, kind: 'Engineering' as const, detail: `${a.question} ${a.about}`, href: networkAreaHref(a), tone: 'connection' as const, keywords: a.syllabus.flatMap((x) => x.items.map(([name]) => name)).join(' ') })),
  ...protocolList.map((p) => ({ id: `protocol-${p.id}`, title: p.name, kind: 'Handbook' as const, detail: `${p.purpose} ${p.over}.`, href: `/networks/protocols#${p.id}`, tone: 'connection' as const, keywords: `protocol port ${p.full} ${p.over} ${protocolLayers[p.layer].name}` })),
  ...networkTools.map((t) => ({ id: `nettool-${t.id}`, title: t.name, kind: 'Handbook' as const, detail: `${t.purpose} A tool for ${t.system}.`, href: `/networks/tools#${t.id}`, tone: 'connection' as const, keywords: 'command tool network' })),
  ...networkTableList.map((t) => ({ id: `nettable-${t.id}`, title: t.name, kind: 'Comparison' as const, detail: t.question, href: `/networks/tables#${t.id}`, tone: 'connection' as const, keywords: `compare ${t.words}` })),
  ...faults.map((f) => ({ id: `fault-${f.id}`, title: f.title, kind: 'Exercise' as const, detail: `${f.report} Find the cause.`, href: faultHref(f), tone: 'connection' as const, keywords: `troubleshoot fault problem ${f.id.replaceAll('-', ' ')}` })),
  ...securityProjects.map((p) => ({ id: `project-${p.id}`, title: p.title, kind: 'Project' as const, detail: `${p.summary} ${systemLevels[p.level].name}.`, href: securityProjectHref(p), tone: 'connection' as const, keywords: `build make security ${p.id.replaceAll('-', ' ')} ${p.tool} ${p.topics.map((id) => topic(id).name).join(' ')}` })),
  ...securityAreas.map((a) => ({ id: `security-${a.id}`, title: a.name, kind: 'Engineering' as const, detail: `${a.question} ${a.about}`, href: securityAreaHref(a), tone: 'connection' as const, keywords: a.syllabus.flatMap((x) => x.items.map(([name]) => name)).join(' ') })),
  ...securityTools.map((t) => ({ id: `sectool-${t.id}`, title: t.name, kind: 'Handbook' as const, detail: `${t.purpose} ${toolCategories[t.category].name}.`, href: `/security/toolkit#${t.id}`, tone: 'connection' as const, keywords: `tool security ${t.licence}` })),
  ...securityTableList.map((t) => ({ id: `sectable-${t.id}`, title: t.name, kind: 'Comparison' as const, detail: t.question, href: `/security/tables#${t.id}`, tone: 'connection' as const, keywords: `compare ${t.words}` })),
  ...flawList.map((f) => ({ id: `flaw-${f.id}`, title: f.name, kind: 'Handbook' as const, detail: `${f.line} ${f.year}.`, href: `/security/flaws#${f.id}`, tone: 'connection' as const, keywords: `flaw vulnerability cve ${f.kind}` })),
  ...incidents.map((i) => ({ id: `incident-${i.id}`, title: i.title, kind: 'Exercise' as const, detail: `${i.alert}. Read the logs, and decide.`, href: incidentHref(i), tone: 'connection' as const, keywords: `incident alarm soc response ${i.id.replaceAll('-', ' ')}` })),
  ...securityCases.map((x) => ({ id: `seccase-${x.id}`, title: x.title, kind: 'Case study' as const, detail: `${x.question} ${x.summary}`, href: securityCaseHref(x), tone: 'connection' as const, keywords: 'threat model trust boundary layers' })),
  ...paths.map((p) => ({ id: `path-${p.id}`, title: p.name, kind: 'Path' as const, detail: p.promise, href: `/paths?path=${p.id}`, tone: p.tone })),
  ...tracks.map((t) => ({ id: `track-${t.id}`, title: t.name, kind: 'Path' as const, detail: t.about, href: `/learning/tracks/${t.id}`, tone: t.tone })),
  ...glossary.map((t) => ({ id: `term-${t.id}`, title: t.name, kind: termKind[t.kind], detail: t.definition, href: `/reference/glossary?term=${t.id}`, tone: findDomain(t.domain).stratum })),
  { id: 'page-engineering', title: 'Hardware engineering', kind: 'Page', detail: 'Sixteen areas, twenty projects, a handbook and the engineering lifecycle.', href: '/engineering' },
  { id: 'page-systems', title: 'Computers and systems', kind: 'Page', detail: 'Twenty-two areas from a bit to a running application, with fifteen projects.', href: '/systems', keywords: 'computer architecture operating system kernel' },
  { id: 'page-tools', title: 'Tools of Linux and Windows', kind: 'Page', detail: 'Nineteen tools, what each one answers, and where it gets the answer.', href: '/systems/tools', keywords: 'command terminal' },
  { id: 'page-tables', title: 'Computers side by side', kind: 'Page', detail: 'Tables that compare instruction sets, memories, kernels, file systems and more.', href: '/systems/tables' },
  { id: 'page-networks', title: 'Networks and internet', kind: 'Page', detail: 'Twenty-six areas from a cable to the cloud, with twenty-two projects.', href: '/networks', keywords: 'network internet infrastructure routing switching' },
  { id: 'page-calculator', title: 'Address calculator', kind: 'Page', detail: 'IPv4 subnets with every step, division into networks, and IPv6.', href: '/networks/calculator', keywords: 'subnet calculator cidr mask vlsm prefix ipv6' },
  { id: 'page-protocols', title: 'Protocols', kind: 'Page', detail: 'Fifty-three protocols on the same pattern.', href: '/networks/protocols' },
  { id: 'page-troubleshoot', title: 'Find the fault', kind: 'Page', detail: 'Nine calls for help. Choose the tests, and name the cause.', href: '/networks/troubleshoot', keywords: 'troubleshooting network problems no internet' },
  { id: 'page-nettools', title: 'Network tools', kind: 'Page', detail: 'Eighteen tools, from ping to Wireshark.', href: '/networks/tools', keywords: 'command terminal' },
  { id: 'page-security', title: 'Security', kind: 'Page', detail: 'Twenty-four areas from silicon to a whole company, with twenty-eight projects.', href: '/security', keywords: 'cybersecurity hardware security information infosec' },
  { id: 'page-threat-model', title: 'Threat model', kind: 'Page', detail: 'Assets, borders, threats and measures of a system of your own, with a report.', href: '/security/threat-model', keywords: 'stride threat modelling risk report' },
  { id: 'page-risk', title: 'Risk and controls', kind: 'Page', detail: 'Eight risks, thirteen measures and three frameworks.', href: '/security/risk', keywords: 'risk assessment treatment nist csf cis controls governance' },
  { id: 'page-soc', title: 'Watch room', kind: 'Page', detail: 'Nine incidents at an invented bakery, from the alarm to the report.', href: '/security/soc', keywords: 'soc siem incident response dashboard alerts' },
  { id: 'page-crypto', title: 'Cryptography workshop', kind: 'Page', detail: 'Hashes, encryption and signatures, really calculated in your browser.', href: '/security/crypto', keywords: 'aes gcm sha hmac ecdsa encrypt decrypt sign hash' },
  { id: 'page-toolkit', title: 'Security tools', kind: 'Page', detail: 'Forty-six tools with purpose, licence, workflow and limits.', href: '/security/toolkit', keywords: 'nmap wireshark ghidra burp tools' },
  { id: 'page-flaws', title: 'Known flaws', kind: 'Page', detail: 'Eleven documented flaws, each on the same points.', href: '/security/flaws', keywords: 'cve spectre meltdown rowhammer vulnerability' },
  { id: 'page-lifecycle', title: 'From idea to device', kind: 'Page', detail: 'Fourteen stages from a problem to a product, with what each one delivers.', href: '/engineering/lifecycle', keywords: 'engineering lifecycle requirements components datasheets circuit pcb firmware assembly test debug optimise secure deployment process workflow' },
  { id: 'page-references', title: 'Sources for hardware', kind: 'Page', detail: 'Datasheets, manuals and standards, each with a hint where to begin.', href: '/engineering/references' },
  { id: 'page-handbook', title: 'Handbook', kind: 'Page', detail: 'Short pages on parts, chips, sensors, motors, interfaces and instruments.', href: '/engineering/handbook', keywords: 'components look up' },
  { id: 'page-glossary', title: 'Glossary', kind: 'Page', detail: 'Every word, explained once.', href: '/reference/glossary', keywords: 'words terms definitions dictionary' },
  { id: 'page-diagrams', title: 'Diagrams', kind: 'Page', detail: 'The drawings of devices, domains and ideas on one wall.', href: '/reference/diagrams', keywords: 'pictures drawings' },
  { id: 'page-compare', title: 'Compare devices', kind: 'Page', detail: 'Any two devices, side by side.', href: '/how-things-work/compare', keywords: 'difference versus' },
  { id: 'page-design', title: 'Design exercises', kind: 'Page', detail: 'Sums from almost every device, step by step.', href: '/engineering/design', keywords: 'calculate' },
  { id: 'page-settings', title: 'Settings', kind: 'Page', detail: 'Theme, text size, motion, study days, revision and more.', href: '/settings', keywords: 'preferences accessibility options profile' },
  { id: 'page-data', title: 'Your data', kind: 'Page', detail: 'Save, restore, export or delete everything, and use lessons offline.', href: '/settings/data', keywords: 'backup export import privacy delete offline' },
  { id: 'page-about', title: 'About, privacy and security', kind: 'Page', detail: 'What this is, how far to trust it, and what happens with your data.', href: '/about', keywords: 'privacy policy security data trust version licence cookies' },
]

/** “How does a CPU work” is a question about the CPU. */
const filler = new Set('a an the how what why when where which who is are was do does did can could should i my me you we it its of to in on for with work works working mean means happen happens explain'.split(' '))
const askedAbout = (query: string) => query.split(' ').filter((word) => !filler.has(word)).join(' ')

const prepare = (entry: SearchEntry) => ({ entry, title: normalise(entry.title), squashed: normalise(entry.title).replaceAll(' ', ''), core: askedAbout(normalise(entry.title)), detail: normalise(entry.detail), keywords: normalise(entry.keywords ?? '') })
const prepared = searchIndex.map(prepare)

function score(query: string, item: (typeof prepared)[number]): number {
  const squashedQuery = query.replaceAll(' ', '')
  if (item.title === query || item.squashed === squashedQuery) return 100
  // “What is a CPU?” answers “cpu”.
  if (item.core === query) return 88
  if (item.title.startsWith(query) || item.squashed.startsWith(squashedQuery)) return 80
  // The words as they were typed, side by side, beat the same words scattered over a title.
  if (` ${item.title}`.includes(` ${query}`)) return 65
  if (` ${item.keywords}`.includes(` ${query}`)) return 55
  const words = query.split(' ')
  if (words.every((word) => item.title.includes(word))) return 50
  if (words.every((word) => word.length > 1 && (item.title.includes(word) || item.detail.includes(word) || item.keywords.includes(word)))) return 25
  return 0
}

/** Things to open rank above things to look up when the match is equally good. */
const weight: Record<SearchKind, number> = { Lesson: 9, Note: 8.5, 'My path': 8.4, 'My project': 8.3, Saved: 5.6, Chapter: 5.1, Domain: 8, Device: 7, Lab: 6, Experiment: 5.7, Visualization: 4.8, Project: 5.4, Handbook: 4.7, 'Design exercise': 4.6, Exercise: 4.6, Engineering: 3.5, Story: 5.8, 'Case study': 5.2, Comparison: 4.5, Topic: 5.5, Path: 5, Subject: 4, Page: 3, Protocol: 2, Component: 2, Language: 2, Term: 1, 'Planned lesson': 0 }

/** Something you can read now beats a near match on a name. An exact word of the glossary stays above things that only begin with it. Plans come last. */
const reach: Partial<Record<SearchKind, number>> = { Lesson: 1.25, Term: 0.81, Component: 0.81, Protocol: 0.81, Language: 0.81, Visualization: 0.9, Handbook: 0.92, 'Design exercise': 0.9, Engineering: 0.8, 'Planned lesson': 0.4, Chapter: 0.7, Saved: 0.95 }

/** `mine` holds what belongs to the learner: notes, saved pages, own paths and projects. */
export function search(raw: string, kind?: SearchKind, mine: SearchEntry[] = []): SearchEntry[] {
  const query = normalise(raw), own = mine.map(prepare)
  const found = lookUp(query, kind, own)
  const about = askedAbout(query)
  // Exact matches first, then everything about the same thing.
  return !about || about === query ? found : [...new Set([...found, ...lookUp(about, kind, own)])]
}
function lookUp(query: string, kind: SearchKind | undefined, own: typeof prepared): SearchEntry[] {
  const all = own.length ? [...own, ...prepared] : prepared, pool = kind ? all.filter((item) => item.entry.kind === kind) : all
  if (!query) return kind ? pool.map((item) => item.entry) : []
  return pool
    .map((item) => ({ entry: item.entry, points: score(query, item) * (reach[item.entry.kind] ?? 1) }))
    .filter((hit) => hit.points > 0)
    .sort((a, b) => b.points - a.points || weight[b.entry.kind] - weight[a.entry.kind] || a.entry.title.localeCompare(b.entry.title))
    .map((hit) => hit.entry)
}

/** Topics and lessons close to a result: what it builds on, what it opens, and what is next to it. */
export function related(entry: SearchEntry): { title: string; href: string }[] {
  const id = /^(lesson|topic|term)-(.+)$/.exec(entry.id); if (!id) return []
  const t = getTopic(id[1] === 'topic' ? id[2] : id[1] === 'lesson' ? getLesson(id[2])?.topic ?? '' : getTerm(id[2])?.topic ?? ''); if (!t) return []
  const list = [...(id[1] === 'topic' ? [] : [t]), ...unlocks(t.id), ...t.related.flatMap((x) => getTopic(x) ?? []), ...t.prerequisites.flatMap((x) => getTopic(x.topic) ?? [])]
  return [...new Set(list)].slice(0, 5).map((x) => ({ title: x.name, href: topicHref(x) }))
}
/** Letters to change, add, remove or swap until one word becomes the other. Gives up above two. */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(last[j] + 1, now[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? before[j - 2] + 1 : 99); before = last; last = now }
  return last[b.length]
}
let vocabulary: string[] | undefined
/** What somebody may have meant when nothing was found. */
export function didYouMean(raw: string): string | undefined {
  vocabulary ??= [...new Set(prepared.filter((x) => x.entry.kind !== 'Planned lesson').flatMap((x) => x.title.split(' ')))].filter((w) => w.length > 3)
  const words = normalise(raw).split(' '), better = words.map((w) => { if (w.length < 4 || vocabulary!.includes(w)) return w; const near = vocabulary!.map((v) => [v, distance(w, v)] as const).sort((a, b) => a[1] - b[1])[0]; return near && near[1] <= (w.length > 6 ? 2 : 1) ? near[0] : w }).join(' ')
  return better !== words.join(' ') && search(better).length ? better : undefined
}

const pathOf = (href: string) => href.split(/[?#]/)[0]
/** The place a result belongs to. Settings and the page about the app belong to none. */
export const placeOf = (entry: SearchEntry): PlaceId | undefined => homeOf(pathOf(entry.href)).place?.id
/** Where a result leads, in the words of the breadcrumbs. */
export function whereTo(entry: SearchEntry): string {
  const path = pathOf(entry.href), [, , a, b] = path.split('/'), lesson = path.startsWith('/learn/') && !b ? getLesson(a) : undefined, at = lesson ? lesson.domain : path.startsWith('/learn/') && b ? a : undefined
  return [...trail(path, []).slice(1).map((x) => x.label), ...(at ? [findDomain(at as never).name] : [])].join(' / ') || 'Substrate'
}
