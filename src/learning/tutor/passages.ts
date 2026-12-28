/** Finds the places in the lessons that fit a question, without any AI: words that are rare in the lessons count for more. */
import { getTopic, glossary, lessons, lessonsIn, loadLesson, sectionTitles, topicHref, topics, type Block, type Diagram, type Lesson, type LessonSummary, type Mode, type SectionId, type Term, type Topic } from '@/content'
import { normalise } from '@/lib/text'

const filler = new Set('a an the and or but if then than so as at by for from in into of on to with without how what why when where which who whom is are was were be been do does did can could should would will may might must i me my you your we us our it its they them their this that these those there here not no yes please explain tell give show help me about between difference mean means work works working use used using need needs make want different way like really just also more most some any all one two get gets got happen happens thing things way ways'.split(' '))
/** Simple endings go, so that "routers" finds "router" and "switching" finds "switch". */
const stem = (w: string) => (w.length > 5 ? w.replace(/(ing|ers|er|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w)
export const wordsOf = (text: string) => normalise(text).split(' ').filter((w) => w.length > 1 && !filler.has(w)).map(stem)
/** Text without the marks of the lessons. */
export const bare = (text: string) => text.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id: string, label?: string) => label ?? glossary.find((t) => t.id === id)?.name ?? id)

interface Counted<T> { of: T; words: Map<string, number>; size: number }
const count = <T>(of: T, parts: [text: string, weight: number][]): Counted<T> => { const words = new Map<string, number>(); let size = 0; for (const [text, weight] of parts) for (const w of wordsOf(text)) { words.set(w, (words.get(w) ?? 0) + weight); size += weight } return { of, words, size } }
/** BM25, the usual formula of search engines, with its usual constants. */
function rank<T>(query: string[], all: Counted<T>[]): { of: T; score: number; hits: number }[] {
  const mean = all.reduce((n, d) => n + d.size, 0) / Math.max(1, all.length), asked = [...new Set(query)]
  const worth = new Map(asked.map((w) => { const n = all.filter((d) => d.words.has(w)).length; return [w, Math.log(1 + (all.length - n + 0.5) / (n + 0.5))] }))
  return all.map((d) => { let score = 0, hits = 0; for (const w of asked) { const f = d.words.get(w); if (f) { hits++; score += worth.get(w)! * ((f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.size) / mean))) } } return { of: d.of, score, hits } }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score)
}

let lessonDocs: Counted<LessonSummary>[] | undefined, topicDocs: Counted<Topic>[] | undefined
export function rankLessons(question: string) {
  lessonDocs ??= lessons.map((l) => { const t = getTopic(l.topic)!; return count(l, [[l.title, 4], [t.name, 3], [t.keywords.join(' '), 2], [l.summary, 1], [t.summary, 1], [glossary.filter((g) => g.topic === t.id).map((g) => g.name).join(' '), 2]]) })
  return rank(wordsOf(question), lessonDocs)
}
export function rankTopics(question: string) { topicDocs ??= topics.map((t) => count(t, [[t.name, 4], [t.keywords.join(' '), 3], [t.summary, 1]])); return rank(wordsOf(question), topicDocs) }
/** Words of the glossary that the question names in full. */
export function namedTerms(question: string): Term[] {
  const asked = ` ${normalise(question)} `, names = (t: Term) => { const n = normalise(t.name.replace(/\(.*?\)/g, '')), short = /\(([^)]+)\)/.exec(t.name)?.[1]; return [n, ...(short ? [normalise(short)] : [])] }
  // "C" and other single letters would be found everywhere.
  return glossary.filter((t) => names(t).some((n) => n.length > 1 && (asked.includes(` ${n} `) || asked.includes(` ${n}s `))))
}

/** A drawing in words: what is joined to what, and by which word. */
export function connections(d: Diagram): string[] {
  const name = (id: string) => d.nodes[id]?.[0] ?? id
  return d.links.map((l) => { const cut = l.indexOf(':'), [ends, word] = cut < 0 ? [l, ''] : [l.slice(0, cut), l.slice(cut + 1).trim()], both = ends.includes('<>'), [a, b] = ends.split(both ? '<>' : '>').map((x) => name(x.trim())); return `${a} ${both ? 'and' : 'to'} ${b}${both ? ', both ways' : ''}${word ? `: ${bare(word)}` : ''}` })
}
export interface Drawing { title: string; label: string; section: SectionId; diagram: Diagram; steps: { title: string; body: string; technical?: string }[]; in?: Mode }
/** The drawings of a lesson that are data. */
export const drawingsOf = (l: Lesson): Drawing[] => (['simple', 'fundamentals', 'inside', 'deep', 'world', 'parts', 'system', 'security'] as const).flatMap((section) => (l[section] ?? []).flatMap((b): Drawing[] => {
  if (typeof b === 'string') return []
  const one = b.in ? { in: b.in } : {}
  if (b.type === 'walk') return [{ title: b.title, label: b.diagram.label, section, diagram: b.diagram, steps: b.steps, ...one }]
  return b.type === 'explorer' ? [{ title: 'The parts and their connections', label: b.diagram.label, section, diagram: b.diagram, steps: [], ...one }] : []
}))

export interface Passage { lesson: string; title: string; section: SectionId; text: string; in?: Mode; /** A drawing in words. Good to explain from, and poor to quote. */ drawing?: true }
/** A lesson as paragraphs, with its drawings as lists of connections. Tables and formulas are left out: they mean little without their shape. */
export function passagesOf(l: Lesson, title: string): Passage[] {
  const out: Passage[] = [], add = (section: SectionId, text: string, mode?: Mode, drawing?: true) => { if (text.trim().length > 40) out.push({ lesson: l.id, title, section, text: bare(text).trim(), ...(mode ? { in: mode } : {}), ...(drawing ? { drawing } : {}) }) }
  const draw = (section: SectionId, d: Diagram, mode?: Mode) => add(section, `**Drawing: ${d.label}** Boxes: ${Object.values(d.nodes).map((n) => n[0]).join('; ')}. Lines: ${connections(d).join('; ')}.`, mode, true)
  const block = (section: SectionId, b: Block) => {
    if (typeof b === 'string') return add(section, b)
    if (b.type === 'prose' || b.type === 'statement') add(section, b.text, b.in)
    else if (b.type === 'note' || b.type === 'expand') add(section, `**${b.title}** ${b.text}`, b.in)
    else if (b.type === 'concepts') for (const c of b.items) add(section, `**${c.name}:** ${c.body}`, b.in)
    else if (b.type === 'examples') for (const e of b.items) add(section, `**${e.title}:** ${e.body}`, b.in)
    else if (b.type === 'walk') { draw(section, b.diagram, b.in); for (const [i, x] of b.steps.entries()) add(section, `**${b.title}, step ${i + 1}: ${x.title}.** ${x.body}${x.technical ? ` ${x.technical}` : ''}`, b.in) }
    else if (b.type === 'explorer') { draw(section, b.diagram, b.in); for (const c of b.components) add(section, `**${c.name}:** ${c.purpose} ${c.how}`, b.in) }
    else if (b.type === 'code') add(section, `**${b.title}.** ${b.notes.map((n) => n.text).join(' ')}`, b.in)
  }
  add('intro', `${l.intro.what} ${l.intro.why}`); add('intro', l.intro.problem)
  for (const s of ['simple', 'fundamentals', 'inside', 'deep', 'world', 'parts', 'system', 'security'] as const) for (const b of l[s] ?? []) block(s, b)
  for (const t of l.takeaways) add('takeaways', t)
  return out
}
export const passageHref = (p: Pick<Passage, 'lesson' | 'section'>) => `/learn/${p.lesson}#${p.section}`

export interface Found { terms: Term[]; passages: Passage[]; lessons: LessonSummary[]; topics: Topic[] }
/** The best places for a question. Loads at most four lessons. */
export async function find(question: string, o: { about?: string; sections?: SectionId[]; text?: Mode; most?: number; topic?: string } = {}): Promise<Found> {
  const asked = wordsOf(question), named = rankLessons(question), top = named[0]?.score ?? 0
  const own = [...(o.about ? lessons.filter((l) => l.id === o.about) : []), ...(o.topic ? lessonsIn(o.topic) : [])]
  const near = [...new Set([...own, ...named.filter((x) => x.score >= top * 0.45).map((x) => x.of)])].slice(0, 4)
  const texts = (await Promise.all(near.map(async (l) => { const full = await loadLesson(l.id); return full ? passagesOf(full, l.title) : [] }))).flat().filter((p) => !p.drawing && (!p.in || !o.text || p.in === o.text))
  const weight = new Map(near.map((l, i) => [l.id, own.includes(l) ? 1.35 : 1 - i * 0.12])), need = Math.min(2, new Set(asked).size)
  const passages = rank(asked, texts.map((p) => count(p, [[p.text, 1], [p.title, 0.5]]))).filter((x) => x.hits >= need || (own.length > 0 && x.hits > 0)).map((x) => ({ ...x, score: x.score * weight.get(x.of.lesson)! * (o.sections?.includes(x.of.section) ? 1.3 : 1) })).sort((a, b) => b.score - a.score)
  const least = (passages[0]?.score ?? 0) * 0.55
  return { terms: namedTerms(question).slice(0, 2), passages: passages.filter((x) => x.score >= least).slice(0, o.most ?? 4).map((x) => x.of), lessons: near, topics: rankTopics(question).slice(0, 3).map((x) => x.of).filter((t) => !lessonsIn(t.id).length) }
}
/** The titles of the parts, for a link. */
export const partName = (p: Passage) => `${p.title}: ${sectionTitles[p.section]}`
export { topicHref }
