/** Content is plain data. The curriculum has its own folder and types, in `src/curriculum`. */

import type { DomainId, StratumId } from '@/curriculum'

export type * from '@/curriculum/types'

export type TermKind = 'term' | 'component' | 'protocol' | 'language'

export interface Term {
  id: string
  name: string
  kind: TermKind
  domain: DomainId
  definition: string
  /** Curriculum topic that teaches it. The card links there, or to its lesson once one is written. */
  topic: string
}
export type TechnicalTerm = Term

export type LabId = 'logic' | 'circuit' | 'signal' | 'cpu' | 'packet' | 'motherboard'

export interface Lab {
  id: LabId
  name: string
  question: string
  summary: string
  domain: DomainId
  /** The curriculum topic it lets you practise. */
  topic: string
  tryThis: string[]
}

export type Mode = 'simple' | 'technical'

/* ---- Lessons ----
   Text supports [[term-id]] / [[term-id|label]], **strong** and `code`.
   A bare string is a paragraph. A block with `in` appears in that mode only; the rest appear in both. */

/** The parts of a lesson, always in this order. `visual` is there when a visualization explains something about it. */
export type SectionId = 'intro' | 'simple' | 'fundamentals' | 'inside' | 'visual' | 'deep' | 'world' | 'parts' | 'system' | 'security' | 'takeaways' | 'check' | 'next'

/** A new word, explained before it is used. */
export interface Concept { name: string; body: string; term?: string }
/** Where the idea turns up in real life. */
export interface Example { title: string; body: string; to?: string }

/** Boxes on a grid, joined by links. One drawing can be explored, or walked through step by step. */
export interface Diagram {
  /** What the drawing shows, for people who cannot see it. */
  label: string
  /** id: [name, column, row, layer that gives its colour] */
  nodes: Record<string, [name: string, column: number, row: number, tone?: StratumId]>
  /** 'a>b' flows one way, 'a<>b' both ways. Add ': label' to name what travels. */
  links: string[]
  /** An outline around several boxes, from one grid cell to another. */
  frames?: { name: string; from: [column: number, row: number]; to: [column: number, row: number] }[]
}
/** One step of a process, and the boxes that take part in it. */
export interface WalkStep { title: string; body: string; technical?: string; at: string[] }

/** One part of a system. Its id matches a box in the diagram. */
export interface ComponentDetail {
  id: string
  name: string
  purpose: string
  how: string
  technical?: string
  inputs: string
  outputs: string
  connects: string
  common?: string
  /** Curriculum topic to read next. */
  topic?: string
  /** Devices also answer these two. */
  what?: string
  fails?: string
}

export interface FormulaInput { symbol: string; name: string; unit: string; min: number; max: number; value: number; step?: number; /** Spread the slider over powers of ten. */ log?: boolean }
export interface Formula {
  tex: string
  inputs: FormulaInput[]
  result: { symbol: string; name: string; unit: string; of: (v: Record<string, number>) => number }
  /** Says what the numbers mean. */
  say?: (v: Record<string, number>, result: number) => string
}

export interface Comparison {
  id: string
  title: string
  names: [string, string]
  rows: [aspect: string, first: string, second: string][]
  /** Situations to decide between them. */
  cases: { need: string; pick: 0 | 1 | 'both'; why: string }[]
}

export type LessonVisual = 'wave-field' | 'electron-wire' | 'lattice' | 'mosfet' | 'logic' | 'binary' | 'cpu' | 'dram' | 'adc' | 'radio-duty'

export type Block = string | ({ in?: Mode } & (
  | { type: 'prose'; text: string }
  | { type: 'statement'; text: string }
  | { type: 'note'; title: string; text: string }
  | { type: 'concepts'; items: Concept[] }
  | { type: 'examples'; items: Example[] }
  | { type: 'explorer'; diagram: Diagram; components: ComponentDetail[] }
  | { type: 'walk'; title: string; diagram: Diagram; steps: WalkStep[] }
  | { type: 'mermaid'; code: string; label: string; caption: string }
  | { type: 'visual'; visual: LessonVisual; caption: string }
  | { type: 'story'; visual: 'frame-journey'; steps: { title: string; body: string }[] }
  | { type: 'equation'; tex: string; where: { symbol: string; meaning: string }[] }
  | ({ type: 'formula' } & Formula)
  | { type: 'compare'; id: string }
  /** One of the tables in `src/systems/tables` or `src/networks/tables`. */
  | { type: 'table'; id: string }
  | { type: 'chart'; chart: 'path-loss'; caption: string }
  | { type: 'code'; language: string; title: string; code: string; notes: { line: number; text: string }[] }
  | { type: 'expand'; title: string; text: string }
  | { type: 'terms'; ids: string[] }
))

export interface LessonSection { id: SectionId; title: string; blocks: Block[] }

/** `why` explains the answer whether it is right or wrong. */
export interface Answer { text: string; why: string; right?: true }
export type QuestionKind = 'choice' | 'concept' | 'scenario' | 'practice'
/** Pick from `answers`, or think first and compare with a `model` answer. */
export type Question = { id: string; kind: QuestionKind; prompt: string } & ({ answers: Answer[] } | { model: string })
export interface KnowledgeCheck { questions: Question[] }

/** `supports` says which claim the source backs. */
export interface Reference { title: string; publisher: string; url: string; supports: string }
export interface RelatedLesson { label: string; to: string; why: string }

/** The body of a lesson. Title, time, topic and prerequisites come from its plan in the curriculum. */
export interface Lesson {
  id: string
  intro: { what: string; why: string; problem: string; where: string; engineer: string }
  simple: Block[]
  fundamentals: Block[]
  inside: Block[]
  deep: Block[]
  world: Block[]
  parts?: Block[]
  system: Block[]
  security?: Block[]
  takeaways: string[]
  check: KnowledgeCheck
  related: RelatedLesson[]
  references: Reference[]
}

/** What the rest of the app needs to know about a lesson, without loading its text. */
export interface LessonSummary {
  id: string
  title: string
  domain: DomainId
  topic: string
  minutes: number
  summary: string
  sections: SectionId[]
}
