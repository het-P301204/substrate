/** Hardware security and cybersecurity: a fourth way through the curriculum, from silicon to a whole company. Everything is told from the side of those who protect. */
import type { Block, Diagram, Level, Reference } from '@/content/types'
import type { Area } from '@/engineering/types'
import type { SystemProject, SystemProjectSummary } from '@/systems/types'

export type SecurityAreaId =
  | 'foundations' | 'governance' | 'threat-modelling' | 'cryptography' | 'post-quantum' | 'hardware' | 'silicon' | 'processors' | 'firmware' | 'embedded-iot' | 'hardware-reversing' | 'hardware-testing'
  | 'operating-systems' | 'mobile' | 'networks' | 'applications' | 'supply-chain' | 'cloud' | 'enterprise' | 'assessment' | 'malware' | 'operations' | 'forensics' | 'projects'
export type SecurityArea = Omit<Area, 'id'> & { id: SecurityAreaId; /** 1 foundational to 4 advanced. */ level: Level }

/* ---- Tools ---- */
export type ToolCategory = 'network' | 'web' | 'reverse' | 'firmware' | 'vulnerability' | 'code' | 'cloud' | 'defence' | 'forensics' | 'bench'
export interface ToolSummary { id: string; name: string; category: ToolCategory; purpose: string; /** The licence as its makers state it, in a few words. */ licence: string; topic: string }
export interface SecurityToolPage extends ToolSummary {
  platforms: string
  /** What goes in, and what comes out. */
  input: string
  output: string
  /** How a session goes, in order. */
  workflow: string[]
  /** One case in which it helps. */
  example: string
  /** Made up, with reserved addresses and invented names. */
  sample?: string
  read: string
  limits: string
  /** What is needed before it may be used. */
  legal: string
  reference: Reference
}

/* ---- Incidents: a simulated watch room ---- */
export type Severity = 'low' | 'medium' | 'high' | 'critical'
export interface SecurityEvent { id: string; /** Minutes after the first event of the incident. */ at: number; source: string; host: string; user?: string; text: string; /** Whether it belongs to the incident, or only to an ordinary day. */ matters: boolean; why: string }
export interface Decision { phase: 'triage' | 'containment' | 'eradication' | 'recovery' | 'lessons'; question: string; answers: { text: string; right?: boolean; why: string }[] }
export interface Incident {
  id: string
  title: string
  alert: string
  severity: Severity
  summary: string
  /** Time of day at which it starts, in minutes. */
  start: number
  events: SecurityEvent[]
  decisions: Decision[]
  /** What really happened, told once everything is decided. */
  story: string
  /** Techniques by their ATT&CK number, as far as they fit. */
  techniques: { id: string; name: string }[]
  prevent: string[]
  detect: string[]
  topic: string
  references: Reference[]
}
export type IncidentSummary = Pick<Incident, 'id' | 'title' | 'alert' | 'severity' | 'topic'>

/* ---- Case studies ---- */
export interface CaseLayer { name: string; role: string; protects: string; trusts: string; weak: string; control: string; to?: string }
export interface SecurityCase {
  id: string
  intro: Block[]
  diagram: Diagram
  /** From the lowest layer to the highest, or along the way of the data. */
  layers: CaseLayer[]
  boundaries: { between: string; guard: string }[]
  /** `likely` and `harm` from 1 to 5, as an opinion to argue about. */
  threats: { threat: string; kind: 'Spoofing' | 'Tampering' | 'Repudiation' | 'Information disclosure' | 'Denial of service' | 'Elevation of privilege'; at: string; likely: number; harm: number; control: string }[]
  weaknesses: { name: string; text: string }[]
  recommendations: { who: string; list: string[] }[]
  references: Reference[]
}
export interface SecurityCaseSummary { id: string; title: string; question: string; summary: string; device?: string; study?: string; topics: string[] }

/* ---- Known flaws, always on the same six points ---- */
export interface FlawSummary { id: string; name: string; year: number; kind: 'processor' | 'memory' | 'firmware' | 'protocol' | 'software' | 'supply chain'; line: string; topic: string }
export interface Flaw extends FlawSummary {
  /** CVE numbers, as the source gives them. */
  numbers: string[]
  affected: string
  feature: string
  weakness: string
  boundary: string
  impact: string
  mitigation: string[]
  remains: string
  /** Where things stand now. */
  status: string
  see?: string
  references: Reference[]
}

/* ---- Projects ---- */
export interface SecurityProject extends SystemProject { requirements: string[]; architecture: Diagram; /** What the final report contains. */ report: string[] }
export type SecurityProjectSummary = SystemProjectSummary
