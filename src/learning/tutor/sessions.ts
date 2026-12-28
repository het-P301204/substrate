/** What was finished today or this week, from the records. */
import { between, dayOf, hours, nameOf, weekOf } from '../days'
import { byDay, events, total } from '../history'
import { getBuiltIn } from '../catalogue'
import type { Records } from '../progress'
import type { Day, EventKind, LearningEvent } from '../types'

const kinds: Partial<Record<EventKind, string>> = { lesson: 'Lessons', experiment: 'Experiments', project: 'Projects', assessment: 'Assessments', review: 'Revision', skill: 'Skills', note: 'Notes' }
const span = (which: 'today' | 'week', today: Day): Day => (which === 'today' ? today : weekOf(today))
const during = (r: Records, from: Day, today: Day) => events(r).filter((e) => { const d = dayOf(e.at); return d >= from && d <= today }).reverse()
const count = (n: number, one: string, many = `${one}s`) => (n ? `${n} ${n === 1 ? one : many}` : '')
const facts = (r: Records, from: Day, today: Day) => { const t = total(byDay(r, from, between(from, today) + 1)); return [count(t.lessons, 'lesson'), count(t.experiments, 'experiment'), count(t.projects, 'project'), count(t.questions, 'question answered', 'questions answered'), count(t.reviews, 'card revised', 'cards revised'), t.minutes >= 1 ? `${hours(t.minutes)} of recorded time` : ''].filter(Boolean).join(', ') }

/** For the learner, with everything and with links. */
export function sessionText(r: Records, which: 'today' | 'week', today: Day = dayOf()): string {
  const from = span(which, today), list = during(r, from, today), sum = facts(r, from, today), name = which === 'today' ? 'Today' : `This week, since ${nameOf(from)}`
  if (!list.length) return `### ${name}\n\n${sum ? `${sum}. Nothing is finished yet.` : 'Nothing is recorded for this time.'} Lessons, experiments, assessments and revision appear here once they are finished.`
  // A title may hold signs that mean something in Markdown.
  const safe = (t: string) => t.replace(/\[/g, '(').replace(/\]/g, ')').replace(/[*_`~$\\]/g, (c) => `\\${c}`), line = (e: LearningEvent) => `- [${safe(e.title)}](${e.href})${e.detail ? `, ${e.detail}` : ''}${which === 'week' ? `, ${nameOf(dayOf(e.at), { weekday: 'long' })}` : ''}`
  return `### ${name}\n\n${sum ? `${sum}.\n\n` : ''}${(Object.keys(kinds) as EventKind[]).flatMap((k) => { const own = list.filter((e) => e.kind === k); return own.length ? [`**${kinds[k]}**\n\n${own.map(line).join('\n')}`] : [] }).join('\n\n')}\n\nLonger periods are under [Analytics](/learning/analytics).`
}
/** For a model. Titles that the learner wrote stay here: names of own projects, notes and paths. */
export function sessionFacts(r: Records, which: 'today' | 'week', today: Day = dayOf()): string {
  const from = span(which, today), paths = new Set(r.attempts.filter((a) => a.scope.kind === 'path').map((a) => a.id))
  const lines = during(r, from, today).flatMap((e) => {
    if (e.kind === 'lesson' || e.kind === 'experiment' || e.kind === 'review') return [`- ${e.kind}: ${e.title}${e.kind === 'review' ? '' : ` (${e.href})`}`]
    if (e.kind === 'assessment') return [`- assessment: ${paths.has(e.ref) ? 'a learning path' : e.title}, ${e.detail}`]
    if (e.kind === 'project') { const own = r.portfolio.find((p) => p.id === e.ref), built = own?.project ? getBuiltIn(own.project) : undefined; return [built ? `- project: ${built.title} (${built.href})` : '- a project of the learner’s own'] }
    return e.kind === 'skill' ? [`- skill: ${e.title}`] : []
  })
  return `${which === 'today' ? 'Finished today' : 'Finished this week'}: ${facts(r, from, today) || 'nothing yet'}.${lines.length ? `\n${lines.join('\n')}` : ''}`
}
