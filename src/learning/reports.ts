/** Six reports, written from the records. A report is plain structure, so that a page, a Markdown file and a table file all say the same. */
import { domain, domains, getTopic, levels } from '@/content'
import { addDays, dayOf, daysFrom, hours, isDay, nameOf, spanOf } from './days'
import { goalNow, kindWords } from './goals'
import { bucket, byLevel, estimateAndRecord, events, minutesByDomain, retention, type Bucket } from './history'
import { domainProgress, subjectProgress, topicScores, type Records } from './progress'
import { isDue, settled, weak } from './revision'
import { levelFrom, levelOrder, proofOf, skillGroups, skillLevels, skills } from './skills'
import type { Day, PortfolioField, PortfolioProject, SkillGroup } from './types'

export type ReportId = 'week' | 'month' | 'domains' | 'skills' | 'portfolio' | 'revision'
export type Cell = string | number
export interface Table { type: 'table'; name: string; head: string[]; rows: Cell[][] }
export type Part = { type: 'text'; text: string } | { type: 'list'; items: { text: string; href?: string }[] } | Table
export interface ReportSection { title: string; parts: Part[] }
export interface Report { id: ReportId; title: string; /** What it covers, in words. */ covers: string; made: Day; intro: string; sections: ReportSection[]; /** Only for reports about a period. */ span?: { from: Day; to: Day; before: Day; after?: Day } }

export const reportList: { id: ReportId; name: string; about: string; period?: 'week' | 'month' }[] = [
  { id: 'week', name: 'Weekly report', about: 'What was finished and recorded in one week, day by day.', period: 'week' },
  { id: 'month', name: 'Monthly report', about: 'The same for one month, week by week.', period: 'month' },
  { id: 'domains', name: 'Domain progress', about: 'Lessons, experiments and topics in all twelve domains, as they stand today.' },
  { id: 'skills', name: 'Skill development', about: 'The level of each skill, the proof behind it, and what the next level asks for.' },
  { id: 'portfolio', name: 'Portfolio', about: 'Your projects with their descriptions, results and lessons.' },
  { id: 'revision', name: 'Revision', about: 'Cards, reviews and recall in one month.', period: 'month' },
]
export const isReport = (id?: string): id is ReportId => reportList.some((x) => x.id === id)
export const fieldNames: Record<PortfolioField, string> = { electronics: 'Electronics', pcb: 'PCB design', embedded: 'Embedded systems', architecture: 'Computer architecture', systems: 'Operating systems', networking: 'Networking', iot: 'Internet of Things', robotics: 'Robotics', 'hardware-security': 'Hardware security', cybersecurity: 'Cybersecurity', cloud: 'Cloud and infrastructure' }
export const statusNames: Record<PortfolioProject['status'], string> = { idea: 'Idea', building: 'In progress', paused: 'Paused', done: 'Finished' }

const count = (n: number, one: string, many = `${one}s`) => `${n === 0 ? 'no' : n} ${n === 1 ? one : many}`, first = (x: string) => x.charAt(0).toUpperCase() + x.slice(1), percent = (n: number) => `${Math.round(n * 100)}%`
const long = { day: 'numeric', month: 'long', year: 'numeric' } as const, short = { day: 'numeric', month: 'short' } as const
const and = (list: string[]) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`)
const text = (t: string): Part => ({ type: 'text', text: t }), table = (name: string, head: string[], rows: Cell[][]): Table => ({ type: 'table', name, head, rows })
/** Says once in every report what recorded time is. */
export const recordedMeans = 'Recorded time counts only while a page was in front and somebody was active. Reading on paper or building at a bench is not in it. Estimates come from the lesson plans.'

/* ---- Week and month ---- */
const facts = (b: Bucket): Cell[] => [hours(b.minutes), b.lessons, b.experiments, b.projects, b.questions, b.reviews], factHead = ['Recorded time', 'Lessons finished', 'Experiments finished', 'Projects finished', 'Questions answered', 'Cards revised']
/** The weeks of a month, cut at its ends. */
function weeksIn(from: Day, to: Day): [Day, Day][] { const out: [Day, Day][] = []; for (let d = from; d <= to; ) { const end = spanOf('week', d)[1], last = end < to ? end : to; out.push([d, last]); d = addDays(last, 1) } return out }
function period(r: Records, id: 'week' | 'month', of: Day, today: Day): Report {
  const [from, to] = spanOf(id, of), all = bucket(r, from, to), shown = to < today ? to : today, inside = (at: number) => { const d = dayOf(at); return d >= from && d <= to }
  const parts = id === 'week' ? daysFrom(from, 7).map((d): [Day, Day] => [d, d]) : weeksIn(from, to), sections: ReportSection[] = []
  const done = [all.lessons && count(all.lessons, 'lesson'), all.experiments && count(all.experiments, 'experiment'), all.projects && count(all.projects, 'project')].filter((x): x is string => !!x)
  const intro = all.days ? `Recorded time comes to ${hours(all.minutes)}, and something was done on ${count(all.days, 'day')}. ${done.length ? `${first(and(done))} ${all.lessons + all.experiments + all.projects === 1 ? 'was' : 'were'} finished.` : 'Nothing was finished.'}` : `Nothing was recorded in this ${id}.`
  sections.push({ title: id === 'week' ? 'Day by day' : 'Week by week', parts: [table(id === 'week' ? 'Days' : 'Weeks', [id === 'week' ? 'Day' : 'Days', ...factHead], parts.filter(([d]) => d <= shown).map(([a, b]) => [id === 'week' ? nameOf(a, { weekday: 'long', ...short }) : a === b ? nameOf(a, short) : `${nameOf(a, short)} to ${nameOf(b, short)}`, ...facts(bucket(r, a, b))])), text(recordedMeans)] })
  const made = events(r).filter((e) => inside(e.at) && ['lesson', 'experiment', 'project', 'assessment', 'skill'].includes(e.kind))
  if (made.length) sections.push({ title: 'What was done', parts: [{ type: 'list', items: made.map((e) => ({ text: `${nameOf(dayOf(e.at), short)}: ${e.kind === 'assessment' ? 'Assessment, ' : ''}${e.title}${e.detail ? `, ${e.detail}` : ''}`, href: e.href })) }] })
  const spent = [...minutesByDomain(r, from, to)].filter(([, m]) => m >= 0.5).sort((a, b) => b[1] - a[1])
  if (spent.length) sections.push({ title: 'Recorded time by domain', parts: [table('Domains', ['Domain', 'Recorded time'], spent.map(([d, m]) => [d === 'other' ? 'Planning, notes, revision and other pages' : domain(d).name, hours(m)]))] })
  const both = estimateAndRecord(r, from, to)
  if (both.length) sections.push({ title: 'Estimated and recorded', parts: [table('Finished lessons', ['Lesson', 'Estimated', 'Recorded so far'], both.map((l) => [l.title, hours(l.estimated), l.recorded ? hours(l.recorded) : 'Nothing recorded'])), text(`Together the lessons were estimated at ${hours(both.reduce((n, l) => n + l.estimated, 0))}, and ${hours(both.reduce((n, l) => n + l.recorded, 0))} were recorded with them, on any day.`)] })
  const later = all.recalled + all.forgotten
  if (all.reviews) sections.push({ title: 'Revision', parts: [text(`${first(count(all.reviews, 'review'))}, of which ${all.firstLooks === 0 ? 'none was' : all.firstLooks === 1 ? 'one was' : `${all.firstLooks} were`} on the day the card was first seen.${later >= 10 ? ` Of the other ${later}, ${all.recalled} were recalled, about ${percent(all.recalled / later)}.` : ''}`)] })
  const goals = r.goals.filter((g) => g.span === id && g.status !== 'archived' && g.from <= to && !['path', 'skill', 'steps'].includes(g.kind))
  if (goals.length) sections.push({ title: 'Goals', parts: [table('Goals', ['Goal', 'Counted', 'Aim'], goals.map((g) => { const x = goalNow(g, r, shown); return [g.title, `${x.now} ${kindWords[g.kind][x.now === 1 ? 0 : 1]}`, x.target] }))] })
  const after = addDays(to, 1)
  return { id, title: id === 'week' ? 'Weekly report' : 'Monthly report', covers: id === 'week' ? `${nameOf(from, short)} to ${nameOf(to, long)}` : nameOf(from, { month: 'long', year: 'numeric' }), made: today, intro: today <= to ? `${intro} The ${id} is not over yet.` : intro, sections, span: { from, to, before: addDays(from, -1), after: after <= today ? after : undefined } }
}

/* ---- As it stands today ---- */
function domainsReport(r: Records, today: Day): Report {
  const all = domainProgress(r), done = all.reduce((n, d) => n + d.lessons.done, 0), total = all.reduce((n, d) => n + d.lessons.total, 0), of = (x: { done: number; total: number }) => (x.total ? `${x.done} of ${x.total}` : 'None written'), started = all.filter((d) => d.lessons.done || d.experiments.done || d.topics.done || d.minutes >= 1)
  const topics = topicScores(r).filter((t) => t.answers >= 3 && getTopic(t.topic))
  return { id: 'domains', title: 'Domain progress', covers: `As it stands on ${nameOf(today, long)}`, made: today, intro: `${done} of ${total} written lessons are finished, and something has been done in ${started.length} of ${domains.length} domains. Lessons that are only planned are not counted.`, sections: [
    { title: 'All domains', parts: [table('Domains', ['Domain', 'Lessons finished', 'Mastered', 'Experiments', 'Topics covered', 'Recorded time'], all.map((d) => [domain(d.id).name, of(d.lessons), d.mastered, of(d.experiments), `${d.topics.done} of ${d.topics.total}`, hours(d.minutes)])), table('Subjects', ['Subject', 'Domain', 'Lessons finished', 'Mastered', 'Experiments'], subjectProgress(r).map((x) => [x.name, domain(x.domain).name, of(x.lessons), x.mastered, of(x.experiments)])), text(`Finished means read to the end. Mastered means that answers or cards showed it again on other days. ${recordedMeans}`)] },
    { title: 'From beginner to advanced', parts: [table('Levels', ['Level', 'Lessons finished', 'Experiments', 'Projects'], byLevel(r).map((l) => [levels[l.level].name, of(l.lessons), of(l.experiments), of(l.projects)]))] },
    ...(topics.length ? [{ title: 'Answers by topic', parts: [table('Topics', ['Topic', 'Domain', 'Answers', 'Right without guessing'], topics.map((t) => [getTopic(t.topic)!.name, domain(getTopic(t.topic)!.domain).name, t.answers, percent(t.score)])), text('Only topics with three answers or more. A few answers say little, so read the shares as a hint.')] }] : []),
  ] }
}
function skillsReport(r: Records, today: Day): Report {
  const all = skills.map((s) => { const p = proofOf(s.id, r); return { s, p, level: levelFrom(p) } }), at = levelOrder.map((l) => ({ l, n: all.filter((x) => x.level === l).length }))
  const proof = (x: (typeof all)[number]) => [x.p.lessons.some((l) => l.done) && count(x.p.lessons.filter((l) => l.done).length, 'lesson'), x.p.experiments.some((e) => e.done) && count(x.p.experiments.filter((e) => e.done).length, 'experiment'), x.p.answers.total && `${count(x.p.answers.total, 'answer')}, ${percent(x.p.answers.right / x.p.answers.total)} right without guessing`, x.p.evidence.length && `${count(x.p.evidence.length, 'record')} of doing it alone`, x.p.projects.length && `Projects: ${x.p.projects.map((p) => p.name).join(', ')}`].filter(Boolean).join('; ')
  const written = all.filter((x) => x.p.evidence.length)
  return { id: 'skills', title: 'Skill development', covers: `As it stands on ${nameOf(today, long)}`, made: today, intro: `Of ${skills.length} skills, ${and(at.filter((x) => x.n).map((x) => `${x.n} ${x.n === 1 ? 'is' : 'are'} at “${skillLevels[x.l].name}”`))}. A level rests on proof, not on lessons alone, and it is not a certificate.`, sections: [
    ...(Object.entries(skillGroups) as [SkillGroup, string][]).map(([g, name]): ReportSection => ({ title: name, parts: [table(name, ['Skill', 'Level', 'Proof', 'For the next level'], all.filter((x) => x.s.group === g).map((x) => [x.s.name, skillLevels[x.level].name, proof(x) || 'None yet', skillLevels[x.level].needs]))] })),
    ...(written.length ? [{ title: 'Done without a guide', parts: [{ type: 'list' as const, items: written.flatMap((x) => x.p.evidence.map((e) => ({ text: `${nameOf(dayOf(e.at), long)}, ${x.s.name}: ${e.text}`, href: '/learning/skills' }))) }] }] : []),
  ] }
}
function portfolioReport(r: Records, today: Day): Report {
  const order = { done: 0, building: 1, paused: 2, idea: 3 }, all = [...r.portfolio].sort((a, b) => order[a.status] - order[b.status] || (b.finished ?? '').localeCompare(a.finished ?? '') || b.created - a.created), done = all.filter((p) => p.status === 'done').length, dates = (p: PortfolioProject) => and([p.started && `begun on ${nameOf(p.started, long)}`, p.finished && `finished on ${nameOf(p.finished, long)}`].filter((x): x is string => !!x))
  return { id: 'portfolio', title: 'Portfolio', covers: `As it stands on ${nameOf(today, long)}`, made: today, intro: all.length ? `${first(count(all.length, 'project'))}, of which ${done === 0 ? 'none is' : done === 1 ? 'one is' : `${done} are`} finished.` : 'There is no project in the portfolio yet.', sections: all.length ? [
    { title: 'Overview', parts: [table('Projects', ['Project', 'Field', 'Difficulty', 'Status', 'Begun', 'Finished'], all.map((p) => [p.name, fieldNames[p.field], levels[p.difficulty].name, statusNames[p.status], p.started ?? '', p.finished ?? '']))] },
    ...all.map((p): ReportSection => ({ title: p.name, parts: [
      text(`${fieldNames[p.field]}, ${statusNames[p.status].toLowerCase()}${dates(p) ? `, ${dates(p)}` : ''}.`), ...(p.about ? [text(p.about)] : []),
      ...([['Objectives', p.objectives], ['Technologies', p.technologies.join(', ')], ['Hardware', p.hardware.join(', ')], ['Software', p.software.join(', ')], ['Challenges', p.challenges], ['Results', p.results]] as const).filter(([, x]) => x.trim()).map(([n, x]) => text(`**${n}.** ${x}`)),
      ...(p.links.length ? [{ type: 'list' as const, items: p.links.map((l) => ({ text: `${l.label || 'Link'}: ${l.url}` })) }] : []),
    ] })),
  ] : [] }
}
function revisionReport(r: Records, of: Day, today: Day): Report {
  const [from, to] = spanOf('month', of), all = bucket(r, from, to), later = all.recalled + all.forgotten, sofar = to < today ? to : today, days = daysFrom(from, Number(sofar.slice(8))).filter((d) => bucket(r, d, d).reviews).length, keep = retention(r), topics = new Map<string, { n: number; known: number; weak: number; reviews: number }>()
  for (const c of r.cards) { const t = topics.get(c.topic) ?? { n: 0, known: 0, weak: 0, reviews: 0 }; t.n++; if (settled(c)) t.known++; if (weak(c)) t.weak++; t.reviews += c.history.filter((h) => { const d = dayOf(h.at); return d >= from && d <= to }).length; topics.set(c.topic, t) }
  const next = addDays(to, 1)
  return { id: 'revision', title: 'Revision report', covers: nameOf(from, { month: 'long', year: 'numeric' }), made: today, intro: !r.cards.length ? 'There are no revision cards yet.' : `${first(count(all.reviews, 'review'))} on ${count(days, 'day')}.${later >= 10 ? ` Of ${later} answers after a day or more, ${all.recalled} showed that the card was still known, about ${percent(all.recalled / later)}.` : later ? ` Only ${count(later, 'answer')} came after a day or more, which is too few for a share.` : ''}`, span: { from, to, before: addDays(from, -1), after: next <= today ? next : undefined }, sections: r.cards.length ? [
    { title: 'Week by week', parts: [table('Weeks', ['Days', 'Reviews', 'Recalled', 'Not recalled', 'First looks'], weeksIn(from, to).filter(([a]) => a <= today).map(([a, b]) => { const x = bucket(r, a, b); return [a === b ? nameOf(a, short) : `${nameOf(a, short)} to ${nameOf(b, short)}`, x.reviews, x.recalled, x.forgotten, x.firstLooks] })), text('A first look, or a second one on the same day, says nothing about memory and stands apart.')] },
    { title: 'Your cards today', parts: [table('Cards', ['Cards', 'Number'], [['All', r.cards.length], ['Due today or before', r.cards.filter((c) => isDue(c, today)).length], ['Never revised', r.cards.filter((c) => !c.history.length).length], ['Weak at the moment', r.cards.filter(weak).length], ['Settled: known, and not due for three weeks or more at a time', r.cards.filter(settled).length], ['Paused', r.cards.filter((c) => c.paused).length]]), ...(keep ? [text(`Over the last sixty days about ${percent(keep.share)} of ${keep.total} answers were right. This is a rough share of answers that you graded yourself, not a measurement of what you know.`)] : [])] },
    { title: 'By topic', parts: [table('Topics', ['Topic', 'Cards', 'Settled', 'Weak', 'Reviews this month'], [...topics].sort((a, b) => b[1].weak - a[1].weak || b[1].n - a[1].n).map(([t, x]) => [getTopic(t)?.name ?? t, x.n, x.known, x.weak, x.reviews]))] },
  ] : [] }
}

/** `of` is any day in the week or month. A day that is none, or lies ahead, means today. */
export function report(id: ReportId, r: Records, of?: string | null, today: Day = dayOf()): Report {
  const day = isDay(of) && of <= today ? of : today
  switch (id) {
    case 'week': case 'month': return period(r, id, day, today)
    case 'domains': return domainsReport(r, today)
    case 'skills': return skillsReport(r, today)
    case 'portfolio': return portfolioReport(r, today)
    case 'revision': return revisionReport(r, day, today)
  }
}

/* ---- Files ---- */
const cell = (x: Cell) => String(x).replace(/\r?\n/g, ' ').replace(/\\/g, '\\\\').replace(/\|/g, '\\|')
export function toMarkdown(x: Report): string {
  const part = (p: Part) => (p.type === 'text' ? p.text : p.type === 'list' ? p.items.map((i) => `- ${i.text.replace(/\r?\n/g, ' ')}`).join('\n') : [`| ${p.head.map(cell).join(' | ')} |`, `|${p.head.map(() => '---').join('|')}|`, ...p.rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n'))
  return [`# ${x.title}`, x.covers, x.intro, ...x.sections.flatMap((s) => [`## ${s.title.replace(/\r?\n/g, ' ')}`, ...s.parts.map(part)]), `Written on ${nameOf(x.made, long)} from the records in this browser.`].join('\n\n') + '\n'
}
/** One table as comma-separated values (RFC 4180). Text that a spreadsheet would run as a formula gets an apostrophe in front. */
export function toCSV(t: Pick<Table, 'head' | 'rows'>): string {
  const one = (x: Cell) => { if (typeof x === 'number') return String(x); const s = /^\s*[=+\-@]/.test(x) ? `'${x}` : x; return /[";,\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return [t.head, ...t.rows].map((r) => r.map(one).join(',')).join('\r\n') + '\r\n'
}
export const tablesOf = (x: Report): Table[] => x.sections.flatMap((s) => s.parts.filter((p): p is Table => p.type === 'table'))
export const fileName = (x: Report, extra = '') => `${['substrate', x.id, x.span?.from ?? x.made, extra].filter(Boolean).join('-').toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`
