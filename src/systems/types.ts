/** Computers and systems: a second way through the whole curriculum, from a bit to a running application. Data that points at topics, lessons, drawings and labs, and fills the gaps between them. */
import type { Level, Reference } from '@/content/types'
import type { Area } from '@/engineering/types'

export type SystemAreaId =
  | 'computer-fundamentals' | 'digital-architecture' | 'processor-architecture' | 'instruction-sets' | 'assembly' | 'memory-architecture' | 'gpu-computing' | 'motherboard-architecture'
  | 'firmware-and-boot' | 'operating-systems' | 'kernel-internals' | 'process-management' | 'memory-management' | 'filesystems' | 'device-drivers' | 'linux-internals' | 'windows-internals'
  | 'mobile-operating-systems' | 'virtualization' | 'performance' | 'os-security' | 'projects'
export type SystemArea = Omit<Area, 'id'> & { id: SystemAreaId }

/** Things of one kind, compared on the same points. */
export interface CompareTable { id: string; name: string; question: string; /** The first column is the thing itself. */ head: string[]; rows: string[][]; /** What the table simplifies. */ note: string; topic: string; references: Reference[] }

/* ---- Tools ---- */
export interface SystemTool {
  id: string
  name: string
  system: 'linux' | 'windows'
  /** The question it answers. */
  question: string
  /** A command that only looks. Windows tools are opened with it. */
  command: string
  /** An example of the output, shortened. Not from the learner's computer. */
  output?: string
  /** Where the tool gets its answer. */
  inside: string
  read: string
  care?: string
  topic: string
  reference: Reference
}

/* ---- Projects ---- */
export type SystemProjectLevel = 'beginner' | 'intermediate' | 'advanced'
/** `browser` needs nothing else. `computer` runs on any computer with a free tool. `linux` needs a Linux system, best a virtual machine that can be thrown away. */
export type SystemProjectPlace = 'browser' | 'computer' | 'linux'
export interface SystemProjectSummary { id: string; number: number; title: string; level: SystemProjectLevel; place: SystemProjectPlace; tool: string; hours: number; difficulty: Level; summary: string; topics: string[]; /** A drawing or bench for the same idea. */ see?: string }
export interface SystemProjectCode { language: string; title: string; code: string; notes: { line: number; text: string }[] }
export interface SystemProject {
  id: string
  objective: string
  /** What to know first, each with a page. */
  prerequisites: { label: string; to: string }[]
  /** What must be there before you start. */
  setup: string[]
  safety?: string
  /** In order. Each can bring code or an example of what appears. */
  steps: { title: string; text: string; code?: SystemProjectCode; output?: string }[]
  /** Why it works. */
  explanation: string[]
  tests: { do: string; expect: string }[]
  /** What you have at the end. */
  result: string
  /** What separates this from the real thing. */
  real: string[]
  /** How the code was checked. Never claim more than was done. */
  checked: string
  improvements: string[]
  references: Reference[]
}
