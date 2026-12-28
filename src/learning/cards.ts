/** What stands on a revision card. Cards from lessons and the glossary hold only an id, so a corrected lesson corrects its cards. */
import { getTerm, getTopic, glossary, lessonsIn, type Diagram, type Lesson } from '@/content'
import { getQuestion, fromLesson } from './questions'
import type { BankQuestion, RevisionCard } from './types'

export interface Face { front: string; /** Drawn below the front. */ diagram?: Diagram; /** Box to light up with the answer. */ right?: string; /** Possible answers, not marked. */ options?: string[]; back: string; why?: string; /** Where to read about it. */ href?: string; from: string }
/** The right answer of any question as text. */
export function answerText(q: BankQuestion): string {
  switch (q.form) {
    case 'truefalse': return q.right ? 'True' : 'False'
    case 'blanks': { let i = 0; return q.text.replace(/___/g, () => `**${q.gaps[i++]?.[0] ?? ''}**`) }
    case 'match': return q.pairs.map(([a, b]) => `${a}: ${b}`).join('\n')
    case 'order': return q.items.map((x, i) => `${i + 1}. ${x}`).join('\n')
    case 'short': return q.model
    case 'diagram': return q.diagram.nodes[q.right][0]
    case 'lab': return 'Finish the experiment on the bench.'
    default: return q.answers.filter((a) => a.right).map((a) => a.text).join('\n')
  }
}
export function faceOf(q: BankQuestion): Face {
  const l = q.lesson ?? lessonsIn(q.topic)[0]?.id
  const more = q.form === 'blanks' ? [q.text] : q.form === 'match' ? q.pairs.map((p) => `**${p[0]}** …`) : q.form === 'trouble' ? q.tests.map((t) => `${t.do}: **${t.shows}**`) : []
  return { front: [q.prompt, ...more].join('\n'), ...(q.form === 'diagram' ? { diagram: q.diagram, right: q.right } : {}), options: 'answers' in q ? q.answers.map((a) => a.text) : q.form === 'order' ? [...q.items].sort() : q.form === 'match' ? q.pairs.map((p) => p[1]).sort() : undefined, back: answerText(q), why: q.form === 'short' ? undefined : q.why, href: l && `/learn/${l}`, from: getTopic(q.topic)?.name ?? '' }
}
/** Undefined when the question no longer exists. */
export async function readCard(c: RevisionCard): Promise<Face | undefined> {
  const from = getTopic(c.topic)?.name ?? '', l = lessonsIn(c.topic)[0], href = l && `/learn/${l.id}`
  if (c.id.startsWith('term:')) { const t = getTerm(c.id.slice(5)); return t && { front: `What does **${t.name}** mean?`, back: t.definition, href, from } }
  if (c.id.startsWith('question:')) { const q = await getQuestion(c.id.slice(9)); return q && faceOf(q) }
  return { front: c.front ?? '', back: c.back ?? '', href, from }
}
type NewCard = Pick<RevisionCard, 'id' | 'topic' | 'front' | 'back' | 'hard'>
/** The cards of a lesson: its questions, and the words of its topic that it uses. */
export function cardsOf(lesson: Lesson, topic: string): NewCard[] {
  const text = JSON.stringify(lesson), words = glossary.filter((t) => t.topic === topic && (text.includes(`[[${t.id}]]`) || text.includes(`[[${t.id}|`))).slice(0, 5)
  return [...lesson.check.questions.filter((q) => q.kind !== 'practice').map((q) => ({ id: `question:${fromLesson(lesson.id, topic, q).id}`, topic })), ...words.map((t) => ({ id: `term:${t.id}`, topic }))]
}
/** Saved because it was hard. */
export const cardFor = (q: Pick<BankQuestion, 'id' | 'topic'>, hard = false): NewCard => ({ id: `question:${q.id}`, topic: q.topic, ...(hard ? { hard } : {}) })
export const termCard = (id: string): NewCard | undefined => { const t = getTerm(id); return t && { id: `term:${id}`, topic: t.topic } }
