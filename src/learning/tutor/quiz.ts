/** Which questions the lessons ask. The questions, and the judging, are those of the assessments. */
import { getLesson, getTopic, lessonsIn } from '@/content'
import { choose } from '../assess'
import { weakTopics, type Records } from '../progress'
import { questionsFor } from '../questions'
import { isDue } from '../revision'
import type { BankQuestion } from '../types'
import type { About } from './context'

const recent = (r: Records, most: number) => [...new Set(Object.entries(r.lessons).filter(([id, l]) => l.seen.length && getLesson(id)).sort((a, b) => b[1].updated - a[1].updated).map(([id]) => getLesson(id)!.topic))].slice(0, most)
/** The topics to ask about. For revision: what is due or weak, and otherwise what was read last. */
export function quizTopics(kind: 'ask' | 'revision', r: Records, about?: About): string[] {
  if (about?.topic && lessonsIn(about.topic.id).length) return [about.topic.id]
  if (kind === 'ask') return recent(r, 1)
  const due = r.cards.filter((c) => isDue(c)).map((c) => c.topic), all = [...new Set([...weakTopics(r), ...due])].filter((t) => getTopic(t)).slice(0, 5)
  return all.length ? all : recent(r, 3)
}
export async function quiz(topics: string[], r: Records, most = 6): Promise<BankQuestion[]> { return choose((await questionsFor(topics)).filter((q) => q.form !== 'lab'), most, r) }
