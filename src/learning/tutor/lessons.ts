/** Answers without AI and without a network: quotations from the lessons, each with its place. */
import { comparisons, formatMinutes, getTopic, lessonsIn, loadLesson, topicHref, unlocks, type Topic } from '@/content'
import { experimentsWith, itemOf, projectsWith } from '../catalogue'
import { itemsFor } from '../paths'
import { covered, type Records } from '../progress'
import { normalise } from '@/lib/text'
import { bare, connections, drawingsOf, find, partName, passageHref, rankLessons, rankTopics } from './passages'
import { sessionText } from './sessions'
import type { About } from './context'
import { isSession, ready, type Plain, type TutorMode } from './modes'
import type { TutorProvider } from './types'

const quote = (text: string) => text.split('\n').map((l) => `> ${l}`).join('\n')
const topicLink = (t: Topic) => { const l = lessonsIn(t.id)[0]; return l ? `[${l.title}](/learn/${l.id})` : `[${t.name}](${topicHref(t)}) (no lesson yet, only an outline)` }
/** What is left of a ready request when its own words are taken away. */
const subject = (question: string, kind?: Plain) => { const own = new Set(normalise(ready.filter((x) => x.plain === kind).map((x) => x.prompt).join(' ')).split(' ')); return question.split(/\s+/).filter((w) => !own.has(normalise(w))).join(' ') }
/** The topic a request is about: the page that is open, or the closest to the words. */
const topicFrom = (question: string, about?: About) => about?.topic ?? getTopic(rankLessons(question)[0]?.of.topic ?? '') ?? rankTopics(question)[0]?.of
const nothing = 'I found no place in the lessons that fits these words. Try the name of the thing you want to know about, choose a lesson above, or use the [search](/search).'

/** Topics before this one that are not covered yet, in the order they are learnt. */
export function wayTo(t: Topic, r: Pick<Records, 'topics' | 'lessons' | 'skipped'>): Topic[] {
  const out: Topic[] = [], seen = new Set<string>(), visit = (x: Topic) => { if (seen.has(x.id)) return; seen.add(x.id); for (const p of x.prerequisites) visit(getTopic(p.topic)!); if (!covered(x, r) && !r.skipped.includes(x.id)) out.push(x) }
  visit(t); return out
}
async function plainAnswer(kind: Exclude<Plain, 'explain' | 'questions' | 'today' | 'week'>, question: string, about: About | undefined, mode: TutorMode, r: Records): Promise<string | undefined> {
  if (kind === 'compare') {
    const q = ` ${question.toLowerCase()} `, c = comparisons.map((x) => ({ x, n: x.names.filter((n) => q.includes(n.toLowerCase()) || n.toLowerCase().split(/ and | or /).some((w) => w.length > 2 && q.includes(` ${w} `))).length })).sort((a, b) => b.n - a.n)[0]
    if (c?.n !== 2) return
    return `### ${c.x.title}\n\n${c.x.rows.map(([aspect, a, b]) => `- **${aspect}.** ${c.x.names[0]}: ${bare(a)} ${c.x.names[1]}: ${bare(b)}`).join('\n')}\n\n**When to choose which**\n\n${c.x.cases.map((k) => `- ${bare(k.need)}: ${k.pick === 'both' ? 'both' : c.x.names[k.pick]}. ${bare(k.why)}`).join('\n')}`
  }
  const t = topicFrom(subject(question, kind), about); if (!t) return nothing
  if (kind === 'summary') {
    const l = about?.lesson ?? lessonsIn(t.id)[0], full = l && await loadLesson(l.id); if (!full) return `There is no lesson about ${t.name} yet. Its outline says: ${t.summary}\n\n${topicLink(t)}`
    return `### ${l.title}\n\n${bare(full.intro.what)}\n\nThe lesson closes with these points:\n\n${full.takeaways.map((x) => `- ${bare(x)}`).join('\n')}\n\n[Read the lesson](/learn/${l.id})`
  }
  if (kind === 'drawing') {
    const l = about?.lesson ?? lessonsIn(t.id)[0], full = l && await loadLesson(l.id), all = full ? drawingsOf(full).filter((d) => !d.in || d.in === mode.text) : []
    if (!l || !all.length) return `There is no drawing about ${t.name} that can be told in words. ${topicLink(t)}`
    // One with steps tells more than a plan of parts.
    const shown = [...all].sort((a, b) => Number(b.steps.length > 0) - Number(a.steps.length > 0)).slice(0, 2)
    return shown.map((d) => `### ${d.title}\n\n${bare(d.label)}\n\n**What is joined to what**\n\n${connections(d.diagram).map((c) => `- ${c}`).join('\n')}${d.steps.length ? `\n\n**Step by step**\n\n${d.steps.map((x, i) => `${i + 1}. **${bare(x.title)}.** ${bare(x.body)}${mode.text === 'technical' && x.technical ? ` ${bare(x.technical)}` : ''}`).join('\n')}` : ''}\n\n[See it in ${l.title}](/learn/${l.id}#${d.section})`).join('\n\n')
  }
  if (kind === 'before') {
    if (!t.prerequisites.length) return `**${t.name}** needs nothing before it. You can begin with ${topicLink(t)}.`
    return `### Before ${t.name}\n\n${t.prerequisites.map((p) => { const x = getTopic(p.topic)!; return `- ${topicLink(x)}${covered(x, r) ? ', which you have covered' : ''}: ${p.why}.` }).join('\n')}${unlocks(t.id).length ? `\n\nAfterwards it opens up ${unlocks(t.id).slice(0, 3).map(topicLink).join(', ')}.` : ''}`
  }
  if (kind === 'plan') {
    const way = wayTo(t, r); if (!way.length) return `You have already covered **${t.name}** and everything before it. ${unlocks(t.id).length ? `It opens up ${unlocks(t.id).slice(0, 3).map(topicLink).join(', ')}.` : ''}`
    const minutes = way.flatMap((x) => itemsFor(x.id)).reduce((n, i) => n + (itemOf(i.kind, i.ref)?.minutes ?? 0), 0)
    return `### The way to ${t.name}\n\n${way.slice(0, 20).map((x, i) => { const e = experimentsWith(x.id).find((y) => y.topics[0] === x.id); return `${i + 1}. ${topicLink(x)}${e ? `. To try out: [${e.title}](${itemOf('experiment', e.id)!.href})` : ''}` }).join('\n')}${way.length > 20 ? `\n\nAnd ${way.length - 20} more after these.` : ''}\n\n${minutes ? `The written lessons on this way take about ${formatMinutes(minutes)}, as an estimate. ` : ''}To keep it with dates and progress, make a path of it under [Paths](/learning/paths).`
  }
  const own = projectsWith(t.id).sort((a, b) => a.level - b.level).slice(0, 5), labs = experimentsWith(t.id).slice(0, 4)
  if (!own.length && !labs.length) return `The app has no project about ${t.name} yet. What people do with it: ${t.application}\n\n${topicLink(t)}`
  return `### Building something with ${t.name}\n\n${own.map((p) => `- [${p.title}](${p.href}), about ${p.hours} h by estimate. ${bare(p.summary)}`).join('\n')}${labs.length ? `\n\nTo practise first, on the bench:\n\n${labs.map((e) => `- [${e.title}](${itemOf('experiment', e.id)!.href})`).join('\n')}` : ''}`
}
export interface PlainAsk { question: string; about?: About; mode: TutorMode; plain?: Plain; records: Records }
export async function answerFromLessons({ question, about, mode, plain, records }: PlainAsk): Promise<string> {
  if (isSession(plain)) return sessionText(records, plain)
  if (plain && plain !== 'explain' && plain !== 'questions') { const a = await plainAnswer(plain, question, about, mode, records); if (a) return a }
  const f = await find(question, { about: about?.lesson?.id, topic: about?.topic?.id, sections: mode.sections, text: mode.text }), parts: string[] = []
  for (const t of f.terms) parts.push(`**${t.name}:** ${t.definition}`)
  if (f.passages.length) parts.push(f.passages.length === 1 ? 'This place in the lessons comes closest to your words:' : 'These places in the lessons come closest to your words:')
  for (const p of f.passages) parts.push(`${quote(p.text)}\n\nFrom [${partName(p)}](${passageHref(p)})`)
  if (!f.passages.length) for (const t of f.topics.slice(0, 2)) parts.push(`${quote(t.summary)}\n\nFrom the outline of [${t.name}](${topicHref(t)}). Its lesson is not written yet.`)
  return parts.length ? parts.join('\n\n') : nothing
}
/** The same shape as the others, so that the page need not know the difference. The last message is the question. */
export const lessonsProvider = (ask: Omit<PlainAsk, 'question'>): TutorProvider => ({
  id: 'lessons', name: 'The lessons', needsKey: false, models: async () => [],
  ask: async ({ messages, onText }) => { const text = await answerFromLessons({ ...ask, question: messages.at(-1)?.content ?? '' }); onText(text); return { text, model: 'lessons' } },
})
