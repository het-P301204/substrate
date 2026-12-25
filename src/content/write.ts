import type { Answer, Block, Question, QuestionKind } from './types'

/** Small helpers that keep lesson files readable. */
type Written = Exclude<Block, string>
const only = (mode: 'simple' | 'technical') => (...blocks: Block[]): Block[] =>
  blocks.map((b) => ({ ...(typeof b === 'string' ? { type: 'prose', text: b } : b), in: mode }) as Written)

/** Shown in Simple mode only. */
export const simply = only('simple')
/** Shown in Technical mode only. */
export const technically = only('technical')

export const right = (text: string, why: string): Answer => ({ text, why, right: true })
export const wrong = (text: string, why: string): Answer => ({ text, why })
/** A question with answers to choose from. The id decides where the right one lands, so that no pattern gives it away. */
export const ask = (id: string, kind: QuestionKind, prompt: string, ...answers: Answer[]): Question => {
  const turn = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % answers.length
  return { id, kind, prompt, answers: [...answers.slice(turn), ...answers.slice(0, turn)] }
}
/** A question to think about, with an answer to compare against. */
export const ponder = (id: string, kind: QuestionKind, prompt: string, model: string): Question => ({ id, kind, prompt, model })
