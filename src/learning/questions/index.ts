/** All questions: the checks of the lessons, and a bank for the kinds a lesson does not have. Texts are fetched when they are needed. */
import { getLesson, getTopic, lessonsIn, loadLesson, type DomainId, type Question } from '@/content'
import type { BankQuestion } from '../types'

const files = import.meta.glob<BankQuestion[]>('./bank/*.ts', { import: 'default' })
const banks = new Map<DomainId, Promise<BankQuestion[]>>()
/** Ids in the bank read `bank:<topic>.<name>`. */
export function bankOf(domain: DomainId): Promise<BankQuestion[]> {
  let b = banks.get(domain)
  if (!b) { b = files[`./bank/${domain}.ts`]?.() ?? Promise.resolve([]); banks.set(domain, b); b.catch(() => banks.delete(domain)) }
  return b
}
/** A question of a lesson, in the shape of the bank. Its id is `<lesson>.<question>`, the same as for its answers. */
export function fromLesson(lesson: string, topic: string, q: Question): BankQuestion {
  const base = { id: `${lesson}.${q.id}`, topic, level: getTopic(topic)!.level, prompt: q.prompt, lesson }
  if ('model' in q) return { ...base, form: 'short', model: q.model, must: [], why: q.model }
  return { ...base, form: q.kind === 'scenario' ? 'scenario' : 'single', answers: q.answers, why: q.answers.find((a) => a.right)!.why }
}
/** Every question about some topics. */
export async function questionsFor(topics: string[]): Promise<BankQuestion[]> {
  const ids = new Set(topics), domains = [...new Set(topics.flatMap((t) => getTopic(t)?.domain ?? []))]
  const [own, all] = await Promise.all([
    Promise.all(topics.flatMap((t) => lessonsIn(t).map(async (l) => (await loadLesson(l.id))?.check.questions.map((q) => fromLesson(l.id, t, q)) ?? []))),
    Promise.all(domains.map(bankOf)),
  ])
  return [...own.flat(), ...all.flat().filter((q) => ids.has(q.topic))]
}
/** One question by its id, for a card or for looking back. */
export async function getQuestion(id: string): Promise<BankQuestion | undefined> {
  const bank = /^bank:([a-z0-9-]+)\./.exec(id)
  if (bank) { const d = getTopic(bank[1])?.domain; return d && (await bankOf(d)).find((q) => q.id === id) }
  const at = id.indexOf('.'), lesson = await loadLesson(id.slice(0, at)), q = lesson?.check.questions.find((x) => x.id === id.slice(at + 1))
  return q && fromLesson(lesson!.id, getLesson(lesson!.id)!.topic, q)
}
