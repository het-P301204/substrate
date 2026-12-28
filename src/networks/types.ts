/** Networks and the internet: a third way through the curriculum, from a voltage on a cable to a service that millions reach. */
import type { Diagram, Level, Reference } from '@/content/types'
import type { Area } from '@/engineering/types'
import type { SystemProject, SystemProjectLevel, SystemProjectSummary } from '@/systems/types'

export type NetworkAreaId =
  | 'fundamentals' | 'models' | 'physical-layer' | 'ethernet-switching' | 'ip-addressing' | 'routing' | 'transport' | 'application-protocols' | 'dns' | 'wireless' | 'home-networks'
  | 'internet-infrastructure' | 'web-infrastructure' | 'tls-certificates' | 'network-security' | 'vpn-tunnels' | 'data-centres' | 'cloud' | 'distributed-systems' | 'cdn-streaming'
  | 'iot-networks' | 'industrial-networks' | 'troubleshooting' | 'automation' | 'advanced' | 'projects'
export type NetworkArea = Omit<Area, 'id'> & { id: NetworkAreaId; /** Where it stands: 1 foundational to 4 expert. */ level: Level }

/* ---- Protocols ---- */
export type ProtocolLayer = 'link' | 'network' | 'routing' | 'transport' | 'names' | 'web' | 'mail-files' | 'management' | 'media' | 'devices' | 'tunnels'
export interface ProtocolSummary { id: string; name: string; full: string; layer: ProtocolLayer; /** What it runs on, with its port or type number. */ over: string; purpose: string; topic: string; lesson?: string }
export interface Protocol extends ProtocolSummary {
  /** The exchange itself, in order. */
  how: string[]
  /** What a message is made of. */
  parts: [field: string, meaning: string][]
  when: string
  security: string
  /** What goes wrong, and what to look at. */
  trouble: string
  see?: string
  references: Reference[]
}

/* ---- Tools ---- */
export interface NetworkTool {
  id: string
  name: string
  system: 'Linux' | 'Windows' | 'Linux and Windows'
  purpose: string
  /** Commands that only look, or that touch nothing but a machine of your own. */
  command: string
  /** Made up, with addresses kept for examples. */
  output: string
  read: string
  /** What people take from it that it does not say. */
  mistake: string
  care?: string
  topic: string
  reference: Reference
}

/* ---- Finding faults ---- */
export interface Fault {
  id: string
  title: string
  /** What the person at the computer says. */
  report: string
  diagram: Diagram
  /** Tests to choose from, in any order. `helps` says how much each one narrows the search. */
  tests: { id: string; name: string; command?: string; output: string; says: string; helps: 'much' | 'some' | 'little' }[]
  /** Causes to choose between. Exactly one is right. */
  causes: { text: string; right?: boolean; why: string }[]
  repair: string
  /** The shortest way to the answer, for afterwards. */
  path: string[]
  prevent: string
  topic: string
  lab?: string
}
export type FaultSummary = Pick<Fault, 'id' | 'title' | 'report' | 'topic'>

/* ---- Projects ---- */
/** The same page as a systems project, with requirements and a drawing of what is built. */
export interface NetworkProject extends SystemProject { requirements: string[]; architecture: Diagram }
export type NetworkProjectSummary = SystemProjectSummary & { level: SystemProjectLevel }
