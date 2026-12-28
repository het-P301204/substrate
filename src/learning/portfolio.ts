/** The portfolio: names, new entries, checks, the timeline, and two ways to take it away. */
import { getLesson, getTopic, lessonsIn, levels } from '@/content'
import type { Note } from '@/lib/store'
import { fieldOf, getBuiltIn, type BuiltIn } from './catalogue'
import { dayOf, isDay, nameOf } from './days'
import { isLink } from './read'
import { getSkill, skillsOfTopics } from './skills'
import { newId } from './store'
import type { Day, PortfolioField, PortfolioProject } from './types'

export const portfolioFields: Record<PortfolioField, string> = { electronics: 'Electronics', pcb: 'PCB design', embedded: 'Embedded systems', architecture: 'Computer architecture', systems: 'Operating systems', networking: 'Networking', iot: 'Internet of Things', robotics: 'Robotics', 'hardware-security': 'Hardware security', cybersecurity: 'Cybersecurity', cloud: 'Cloud and infrastructure' }
export const fieldIds = Object.keys(portfolioFields) as PortfolioField[]
export const portfolioStates: Record<PortfolioProject['status'], string> = { idea: 'Idea', building: 'Being built', paused: 'Paused', done: 'Finished' }
export const stateIds = Object.keys(portfolioStates) as PortfolioProject['status'][]
export const entryHref = (id: string) => `/learning/portfolio/${id}`

export const emptyEntry = (): PortfolioProject => ({ id: newId(), name: '', about: '', field: 'electronics', difficulty: 1, technologies: [], hardware: [], software: [], objectives: '', notes: '', challenges: '', results: '', images: [], links: [], status: 'building', created: Date.now(), lessons: [], skills: [] })
/** An entry for a project of the app. It keeps what the learner may want to change, and the id for the rest. */
export function entryFrom(p: BuiltIn, today: Day = dayOf()): PortfolioProject {
  const tool = p.tool ? [p.tool] : []
  return { ...emptyEntry(), name: p.title, about: p.summary, field: fieldOf(p), difficulty: p.level, technologies: p.topics.flatMap((t) => getTopic(t)?.name ?? []), hardware: p.hub === 'hardware' ? tool : [], software: p.hub === 'hardware' ? [] : tool, started: today, project: p.id, lessons: p.topics.flatMap((t) => lessonsIn(t).map((l) => l.id)), skills: skillsOfTopics(p.topics).map((s) => s.id) }
}
/** Finished, on a day, with what came out of it. */
export const finish = (p: PortfolioProject, result = '', today: Day = dayOf()): PortfolioProject => ({ ...p, status: 'done', finished: today, results: [p.results.trim(), result.trim()].filter(Boolean).join('\n\n') })

/** What a form refuses, by field. The limits are those of `readPortfolio`: whatever passes here is still there after a reload. */
export type Mistakes = Partial<Record<'name' | 'about' | 'text' | 'words' | 'links' | 'started' | 'finished' | 'connected', string>>
export function check(p: PortfolioProject): Mistakes {
  const m: Mistakes = {}, name = p.name.trim()
  if (!name) m.name = 'Give the project a name.'
  else if (name.length > 200) m.name = 'The name may have up to 200 characters.'
  if (p.about.length > 8000) m.about = 'The description may have up to 8,000 characters.'
  if ([p.objectives, p.notes, p.challenges, p.results].some((x) => x.length > 40000)) m.text = 'Each of these texts may have up to 40,000 characters. A longer one fits better into several notes.'
  if ([p.technologies, p.hardware, p.software].some((x) => x.length > 60)) m.words = 'Each list may have up to 60 entries.'
  if (p.links.length > 60) m.links = 'A project may have up to 60 links.'
  else { const bad = p.links.find((l) => !isLink(l.url)); if (bad) m.links = `“${bad.url || 'An empty address'}” is not a web address. It has to begin with https:// or http:// and may hold no spaces.` }
  if (p.started && !isDay(p.started)) m.started = 'This day does not exist.'
  if (p.finished && !isDay(p.finished)) m.finished = 'This day does not exist.'
  else if (p.status === 'done' && !p.finished) m.finished = 'Say when it was finished.'
  else if (p.finished && p.started && p.finished < p.started) m.finished = 'It cannot be finished before it was started.'
  if (p.lessons.length > 200 || p.skills.length > 60 || p.images.length > 60) m.connected = 'That is more than an entry can hold: 200 lessons, 60 skills and 60 pictures.'
  return m
}
/** The form in the shape that is kept: no spaces around, no empty days, and an end only for what is finished. */
export const tidy = (p: PortfolioProject): PortfolioProject => ({ ...p, name: p.name.trim(), about: p.about.trim(), started: p.started || undefined, finished: p.status === 'done' ? p.finished || undefined : undefined, links: p.links.map((l) => ({ label: l.label.trim().slice(0, 200) || l.url.trim().replace(/^https?:\/\//i, '').slice(0, 200), url: l.url.trim() })).filter((l) => l.url) })

/* ---- Looking at it ---- */
/** The day under which a project stands in the timeline: its end, or its beginning, or when it was written down. */
export const dayFor = (p: PortfolioProject): Day => (p.status === 'done' && p.finished) || p.started || dayOf(p.created)
export interface Month { month: string; name: string; projects: PortfolioProject[] }
export function timeline(all: PortfolioProject[]): { year: string; months: Month[] }[] {
  const years = new Map<string, Map<string, PortfolioProject[]>>()
  for (const p of [...all].sort((a, b) => dayFor(b).localeCompare(dayFor(a)) || b.created - a.created)) { const d = dayFor(p), y = d.slice(0, 4), m = d.slice(0, 7), months = years.get(y) ?? new Map<string, PortfolioProject[]>(); months.set(m, [...(months.get(m) ?? []), p]); years.set(y, months) }
  return [...years].map(([year, months]) => ({ year, months: [...months].map(([month, projects]) => ({ month, name: nameOf(`${month}-01`, { month: 'long' }), projects })) }))
}
export interface Filter { field?: string; status?: string; technology?: string }
const wordsOf = (p: PortfolioProject) => [...p.technologies, ...p.hardware, ...p.software]
export const filtered = (all: PortfolioProject[], f: Filter) => all.filter((p) => (!f.field || p.field === f.field) && (!f.status || p.status === f.status) && (!f.technology || wordsOf(p).some((w) => w.toLowerCase() === f.technology!.toLowerCase())))
/** Every technology, piece of hardware and software once, by name. */
export const technologiesOf = (all: PortfolioProject[]) => [...new Map(all.flatMap(wordsOf).map((w) => [w.toLowerCase(), w])).values()].sort((a, b) => a.localeCompare(b))
/** Notes that were written on this entry, or connected to it. */
export const notesOf = (p: Pick<PortfolioProject, 'id'>, notes: Note[]) => { const href = entryHref(p.id); return notes.filter((n) => n.about?.href === href || n.links.some((l) => l.href === href)) }

/* ---- Taking it away ---- */
interface Sheet { facts: [name: string, value: string][]; texts: [title: string, text: string][]; links: PortfolioProject['links']; lessons: string[]; skills: string[]; notes: string[] }
function sheet(p: PortfolioProject, notes: Note[]): Sheet {
  const long = (d: Day) => nameOf(d, { day: 'numeric', month: 'long', year: 'numeric' }), b = p.project && getBuiltIn(p.project)
  const facts: [string, string | undefined][] = [['Category', portfolioFields[p.field]], ['Difficulty', levels[p.difficulty].name], ['Status', portfolioStates[p.status]], ['Started', p.started && long(p.started)], ['Finished', p.status === 'done' && p.finished ? long(p.finished) : undefined], ['Technologies', p.technologies.join(', ')], ['Hardware', p.hardware.join(', ')], ['Software', p.software.join(', ')], ['After a guide', b ? `Substrate, “${b.title}”` : undefined]]
  const texts: [string, string][] = [['Objectives', p.objectives], ['Build notes', p.notes], ['Challenges', p.challenges], ['Results', p.results]]
  return { facts: facts.filter((x): x is [string, string] => !!x[1]), texts: texts.filter(([, t]) => t.trim()), links: p.links, lessons: p.lessons.flatMap((id) => getLesson(id)?.title ?? []), skills: p.skills.flatMap((id) => getSkill(id)?.name ?? []), notes: notesOf(p, notes).map((n) => n.title || n.body.trim().split('\n')[0].slice(0, 80)).filter(Boolean) }
}
/** Titles and names stand in one line, and never become a heading or a link by accident. */
const plain = (x: string) => x.replace(/\s+/g, ' ').replace(/([\\`*_[\]<>#|])/g, '\\$1').trim()
export function toMarkdown(p: PortfolioProject, notes: Note[] = [], depth = 1): string {
  const s = sheet(p, notes), h = (n: number, t: string) => `${'#'.repeat(depth + n)} ${t}`, list = (title: string, items: string[]) => (items.length ? [h(1, title), items.map((x) => `- ${x}`).join('\n')] : [])
  return [h(0, plain(p.name)), p.about, s.facts.map(([n, v]) => `- **${n}:** ${plain(v)}`).join('\n'), ...s.texts.flatMap(([t, x]) => [h(1, t), x.trim()]), ...list('Documentation', s.links.map((l) => `[${plain(l.label)}](<${l.url.replace(/[<>]/g, encodeURIComponent)}>)`)), ...list('Skills shown', s.skills.map(plain)), ...list('Lessons behind it', s.lessons.map(plain)), ...list('Notes', s.notes.map(plain)), ...(p.images.length ? [`${p.images.length === 1 ? 'One picture is' : `${p.images.length} pictures are`} not part of this text. The printable page holds ${p.images.length === 1 ? 'it' : 'them'}.`] : [])].filter(Boolean).join('\n\n') + '\n'
}
const inOrder = (all: PortfolioProject[]) => fieldIds.flatMap((f) => { const own = all.filter((p) => p.field === f).sort((a, b) => dayFor(b).localeCompare(dayFor(a))); return own.length ? [{ field: f, projects: own }] : [] })
export function allMarkdown(all: PortfolioProject[], notes: Note[] = [], name = ''): string {
  return [`# ${name ? `${plain(name)}: engineering portfolio` : 'Engineering portfolio'}\n`, ...inOrder(all).flatMap((g) => [`## ${portfolioFields[g.field]}\n`, ...g.projects.map((p) => toMarkdown(p, notes, 3))])].join('\n')
}

export const escapeHtml = (x: string) => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
/** One file with everything in it: no scripts, nothing from the network. Any browser can print it, or save it as a PDF. `pictures` are data addresses by id. */
export function toPage(all: PortfolioProject[], options: { notes?: Note[]; pictures?: ReadonlyMap<string, string>; name?: string } = {}): string {
  const { notes = [], pictures = new Map(), name = '' } = options, e = escapeHtml, many = all.length !== 1, title = many ? (name ? `${name}: engineering portfolio` : 'Engineering portfolio') : all[0].name, para = (t: string) => t.trim().split(/\n{2,}/).map((x) => `<p>${e(x)}</p>`).join('')
  const one = (p: PortfolioProject) => {
    const s = sheet(p, notes), h = many ? 'h3' : 'h1', sub = many ? 'h4' : 'h2', list = (t: string, items: string[]) => (items.length ? `<${sub}>${t}</${sub}><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''), shown = p.images.flatMap((id) => { const d = pictures.get(id); return d && /^data:image\/(png|jpeg|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(d) ? [d] : [] })
    return `<article><${h}>${e(p.name)}</${h}>${para(p.about)}<dl>${s.facts.map(([n, v]) => `<div><dt>${e(n)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>${shown.map((d, i) => `<img src="${d}" alt="Picture ${i + 1} of ${e(p.name)}">`).join('')}${s.texts.map(([t, x]) => `<${sub}>${t}</${sub}>${para(x)}`).join('')}${list('Documentation', s.links.filter((l) => isLink(l.url)).map((l) => `<a href="${e(l.url)}">${e(l.label)}</a><br><small>${e(l.url)}</small>`))}${list('Skills shown', s.skills.map(e))}${list('Lessons behind it', s.lessons.map(e))}${list('Notes', s.notes.map(e))}</article>`
  }
  const body = many ? `<h1>${e(title)}</h1>${inOrder(all).map((g) => `<section><h2>${e(portfolioFields[g.field])}</h2>${g.projects.map(one).join('')}</section>`).join('')}` : one(all[0])
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>${e(title)}</title>
<style>:root{color-scheme:light}body{font:16px/1.55 system-ui,sans-serif;max-width:46rem;margin:3rem auto;padding:0 1.25rem}h1,h2,h3,h4{font-weight:600;line-height:1.2;margin:1.6em 0 .4em;break-after:avoid}h1{font-size:2rem;margin-top:0}h2{font-size:1.35rem}h3{font-size:1.2rem}h4{font-size:1rem}p{white-space:pre-wrap;margin:.5em 0;overflow-wrap:anywhere}article+article{border-top:1px solid;margin-top:2.5rem;padding-top:.5rem}dl{display:grid;gap:.25rem;margin:1rem 0}dl div{display:grid;grid-template-columns:9rem 1fr;gap:1rem}dt{opacity:.7}dd{margin:0}img{max-width:100%;max-height:22rem;display:block;margin:1rem 0;break-inside:avoid}small{overflow-wrap:anywhere;opacity:.7}@media print{body{margin:0;max-width:none}a{color:inherit}}</style></head>
<body>${body}</body></html>
`
}
/** A name that every system accepts as a file name. */
export const fileName = (title: string, end: string) => `${title.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').toLowerCase().slice(0, 60) || 'project'}.${end}`
export function saveFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` })), a = document.createElement('a')
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000)
}
