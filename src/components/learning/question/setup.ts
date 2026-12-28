import { getDomain, getLesson, getTopic, subjects, type Level } from '@/content'
import { pace } from '@/learning/assess'
import type { Records } from '@/learning/progress'
import type { BankQuestion, Pace, QuestionForm, ScopeKind } from '@/learning/types'

export function chapterTitle(ref: string) { const [s, c] = ref.split('/'); return subjects.find((x) => x.id === s)?.chapters.find((x) => x.id === c)?.name }
/** The name of a scope, or nothing when there is no such thing. */
export function titleOf(kind: ScopeKind, ref: string, r: Pick<Records, 'paths'>): string | undefined {
  return { topic: () => getTopic(ref)?.name, chapter: () => chapterTitle(ref), domain: () => getDomain(ref)?.name, path: () => r.paths.find((p) => p.id === ref)?.name, weak: () => 'Weak topics', lesson: () => getLesson(ref)?.title }[kind]()
}
const all: Level[] = [1, 2, 3, 4]
/** Levels from the address. Without any, a wide scope follows the learner's preferred pace, unless that would leave nothing. */
export function levelsFrom(text: string | null, kind: ScopeKind, difficulty: Pace, questions: BankQuestion[]): Level[] {
  const given = (text ?? '').split(',').map(Number).filter((n): n is Level => all.includes(n as Level)); if (given.length) return [...new Set(given)].sort()
  if (kind === 'topic' || kind === 'lesson' || kind === 'weak') return all
  return questions.length && !questions.some((q) => pace[difficulty].includes(q.level)) ? all : pace[difficulty]
}
/** A task on the bench cannot be measured by a clock. */
export const eligible = (list: BankQuestion[], { levels, forms, mode }: { levels: Level[]; forms: QuestionForm[]; mode: 'practice' | 'timed' }) => list.filter((q) => levels.includes(q.level) && (!forms.length || forms.includes(q.form)) && !(mode === 'timed' && q.form === 'lab'))
