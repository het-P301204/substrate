/** Content is plain data. Phase 2 adds entries here; no component has to change. */

export type StratumId = 'matter' | 'logic' | 'code' | 'connection' | 'machines'

export interface Stratum {
  id: StratumId
  name: string
  summary: string
}

export type DomainId =
  | 'physics' | 'electricity' | 'semiconductors'
  | 'digital-logic' | 'computer-architecture'
  | 'programming' | 'embedded' | 'operating-systems'
  | 'networking' | 'wireless' | 'data-centres' | 'security'
  | 'smart-devices' | 'iot' | 'robotics' | 'ai-systems'

export interface Concept {
  id: string
  name: string
  summary: string
}

export interface Domain {
  id: DomainId
  name: string
  stratum: StratumId
  /** One line, plain language. */
  summary: string
  /** The question that makes someone want to open this. */
  question: string
  intro: string
  concepts: Concept[]
  prerequisites: DomainId[]
}

/** Reads as a sentence: "{from} {verb} {to}". */
export interface Relation {
  from: DomainId
  to: DomainId
  verb: string
}

export type TermKind = 'term' | 'component' | 'protocol' | 'language'

export interface Term {
  id: string
  name: string
  kind: TermKind
  domain: DomainId
  definition: string
}

export type PartKind =
  | 'chip' | 'board' | 'battery' | 'coil' | 'lens' | 'motor' | 'antenna'
  | 'speaker' | 'display' | 'sensor' | 'fan' | 'led' | 'port'

export interface Part {
  id: string
  name: string
  kind: PartKind
  role: string
  domain: DomainId
  /** Centre and size on the device's 320 x 320 drawing. */
  x: number
  y: number
  w: number
  h: number
}

export interface Device {
  id: string
  name: string
  question: string
  summary: string
  /** What happens inside, start to finish, for one everyday action. */
  action: string
  steps: { title: string; body: string; parts: string[] }[]
  parts: Part[]
  scene?: 'smartwatch' | 'robot'
}

export interface PathModule {
  id: string
  title: string
  domain: DomainId
  outcome: string
  /** Planning estimate, in minutes. */
  minutes: number
  requires: string[]
  col: number
  row: number
  lesson?: string
}

export interface LearningPath {
  id: string
  name: string
  tone: StratumId
  promise: string
  modules: string[]
}

export type LabId = 'logic' | 'circuit' | 'signal' | 'cpu' | 'packet' | 'motherboard'

export interface Lab {
  id: LabId
  name: string
  question: string
  summary: string
  domain: DomainId
  tryThis: string[]
}

export type Mode = 'simple' | 'technical'

/** Prose supports [[term-id]] / [[term-id|label]], **strong** and `code`. */
export type Block =
  | { type: 'prose'; text: string }
  | { type: 'statement'; text: string }
  | { type: 'note'; title: string; text: string }
  | { type: 'visual'; visual: LessonVisual; caption: string }
  | { type: 'parts'; items: { name: string; body: string; term?: string }[] }
  | { type: 'story'; visual: 'frame-journey'; steps: { title: string; body: string }[] }
  | { type: 'examples'; items: { title: string; body: string }[] }
  | { type: 'equation'; tex: string; where: { symbol: string; meaning: string }[] }
  | { type: 'chart'; chart: 'path-loss'; caption: string }
  | { type: 'code'; language: string; title: string; code: string; notes: { line: number; text: string }[] }
  | { type: 'expand'; title: string; text: string }
  | { type: 'terms'; ids: string[] }
  | { type: 'quiz'; questions: Question[] }
  | { type: 'related' }

export type LessonVisual = 'wave-field'

export interface Question {
  id: string
  prompt: string
  options: string[]
  answer: number
  why: string
}

export interface LessonSection {
  id: string
  title: string
  /** Blocks shown in both modes go in `shared`, after the mode-specific ones. */
  simple: Block[]
  technical: Block[]
  shared?: Block[]
}

export interface Lesson {
  id: string
  title: string
  domain: DomainId
  summary: string
  minutes: number
  representative: boolean
  sections: LessonSection[]
  related: { label: string; to: string; why: string }[]
}
