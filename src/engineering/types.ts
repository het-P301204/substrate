/** Hardware engineering is a way through the whole curriculum. Everything here is data that points at topics, lessons, drawings and labs, or fills a gap between them. */
import type { Diagram, Level, Reference } from '@/content/types'
import type { Configs } from '@/labs/experiments/types'

export type AreaId =
  | 'hardware-foundations' | 'electronics' | 'semiconductors' | 'circuit-design' | 'pcb-engineering' | 'microcontrollers' | 'embedded-programming' | 'firmware'
  | 'embedded-linux' | 'sensors' | 'actuators' | 'communication-protocols' | 'power-electronics' | 'debugging' | 'hardware-security' | 'engineering-projects'

/** One thing worth knowing, and the page that explains it. */
export type SyllabusItem = [name: string, href: string]
export interface Area {
  id: AreaId
  name: string
  question: string
  about: string
  /** Lessons to read, in order. */
  lessons: string[]
  /** Curriculum topics that carry on from there. */
  topics: string[]
  syllabus: { name: string; items: SyllabusItem[] }[]
  /** One thing to do with your hands. */
  practice: { label: string; to: string; why: string }[]
  security: string
}

/* ---- Handbook ---- */
export type HandbookKind = 'component' | 'platform' | 'sensor' | 'actuator' | 'interface' | 'instrument'
export interface HandbookSummary { id: string; kind: HandbookKind; name: string; summary: string; /** Main curriculum topic. */ topic: string; keywords?: string }
/** Values read from a published datasheet, with what each one means for a design. */
export interface DatasheetExample { part: string; source: Reference; rows: [name: string, value: string, meaning: string][] }
export interface HandbookEntry {
  id: string
  /** The questions of its kind, answered in order. */
  answers: Record<string, string>
  datasheet?: DatasheetExample
  see: { label: string; to: string }[]
  references: Reference[]
}

/* ---- Design exercises ---- */
export interface DesignInput { key: string; name: string; unit: string; min: number; max: number; value: number; step?: number; log?: boolean }
export interface DesignStep { name: string; /** The sum, with its numbers filled in. */ sum: string; result: string; why: string }
export interface DesignResult { steps: DesignStep[]; choose: [part: string, value: string, why: string][]; expect: string[]; /** Something in the request cannot work, or needs care. */ warnings: string[] }
export interface DesignExercise {
  id: string
  title: string
  question: string
  brief: string
  assumptions: string[]
  inputs: DesignInput[]
  design: (v: Record<string, number>) => DesignResult
  /** What the calculation leaves out. */
  limits: string
  tryThis: string[]
  topic: string
  see: { label: string; to: string }[]
  references: Reference[]
}

/* ---- Projects ---- */
export type ProjectLevel = 'beginner' | 'intermediate' | 'advanced'
/** `virtual` can be finished in the lab. `both` starts there and continues with real parts. `physical` needs hardware. */
export type ProjectMode = 'virtual' | 'both' | 'physical'
export interface ProjectSummary { id: string; number: number; title: string; level: ProjectLevel; mode: ProjectMode; summary: string; hours: number; difficulty: Level; topics: string[]; /** A bench where the idea, or all of it, can be tried. */ experiment?: string; board: string }
export interface ProjectPart { name: string; count: number; what: string; /** Handbook entry. */ entry?: string; source?: Reference }
export interface Project {
  id: string
  objective: string
  /** Each can be checked at the end. */
  requirements: string[]
  diagram: Diagram
  /** One for each box of the diagram. */
  blocks: { id: string; name: string; purpose: string; how: string }[]
  parts: ProjectPart[]
  circuit: string[]
  /** Values that were calculated, with the sum. */
  sums: { name: string; sum: string; result: string }[]
  pins: { pin: string; to: string; note: string }[]
  architecture: string[]
  code: { language: string; title: string; code: string; notes: { line: number; text: string }[] }[]
  /** How the code was checked. Never claim more than was done. */
  checked: string
  assembly: string[]
  tests: { do: string; expect: string }[]
  debugging: { symptom: string; check: string }[]
  security: string[]
  improvements: string[]
  safety?: string
  /** The finished circuit and program, ready to be opened in the lab. */
  bench?: { lab: 'electronics' | 'microcontroller'; config: Configs['circuit'] | Configs['micro'] }
  /** What the virtual version leaves out. */
  virtual?: string
  references: Reference[]
}

/* ---- Lifecycle ---- */
export interface Deliverable { name: string; what: string }
export interface Stage14 {
  id: string
  title: string
  question: string
  what: string
  how: string[]
  deliverables: Deliverable[]
  /** The same small product, followed through all stages. */
  example: string
  mistake: string
  /** Where you go when this stage finds a problem. */
  back?: { to: string; when: string }
  see: { label: string; to: string }[]
}

/* ---- References ---- */
export interface ReferenceGroup { id: string; name: string; about: string; items: { source: string; for: string; start?: string }[] }
