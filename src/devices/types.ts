/** What a device is made of, as data. Every device page, scenario and comparison is drawn from these types.
 *  Text supports [[term-id]], **strong** and `code`, like lessons. */

import type { DomainId, Level, StratumId } from '@/curriculum'
import type { Block, ComponentDetail, Diagram, Reference, WalkStep } from '@/content/types'

export type CategoryId =
  | 'personal-computing' | 'mobile' | 'wearables' | 'smart-home' | 'networking'
  | 'consumer-electronics' | 'robotics' | 'automotive' | 'servers' | 'industrial'
export interface DeviceCategory { id: CategoryId; name: string; summary: string }

/** How sure we are. Case studies mark every fact with one of these. */
export type Evidence = 'verified' | 'claim' | 'principle' | 'representative' | 'unknown'

/* ---- The physical device ---- */

export type PartKind =
  | 'chip' | 'board' | 'battery' | 'coil' | 'lens' | 'motor' | 'antenna' | 'speaker' | 'display' | 'sensor'
  | 'fan' | 'led' | 'port' | 'sink' | 'stick' | 'drive' | 'wheel'

export interface Part {
  id: string
  name: string
  kind: PartKind
  role: string
  domain: DomainId
  /** Centre and size on the device's 320 x 320 drawing. The 3D model is built from the same numbers. */
  x: number
  y: number
  w: number
  h: number
  /** The component that explains it in full, when its id is different. */
  explains?: string
}

/** The outline of the case on the drawing: left, top, width, height, corner. A device with one can be opened up in 3D. */
export type Case = [x: number, y: number, w: number, h: number, corner: number]

/** Something that can be drawn, and taken apart in 3D. */
export interface Plan { id: string; name: string; parts: Part[]; cases?: Case[] }

/** What the app needs to list, draw, filter and link a device. Its full text is a DeviceProfile, loaded when opened. */
export interface Device extends Plan {
  category: CategoryId
  level: Level
  question: string
  summary: string
  /** Curriculum topics that this device brings to life. */
  topics: string[]
  related: string[]
  /** Other words people may type. */
  keywords?: string
  /** A hand-made model, for the few that have one. */
  scene?: 'smartwatch' | 'robot'
  /** A second thing worth opening, such as the main board on its own. */
  inner?: Plan
}

/* ---- The profile ---- */

/** Answers seven questions: what it is, why it is needed (`purpose`), how it works, what it connects to, what goes in, what comes out, and what happens when it fails. */
export interface DeviceComponent extends Omit<ComponentDetail, 'common'> { what: string; fails: string; common?: string }

/** Something you can see from the outside. x and y are on the 320 x 320 drawing. */
export interface ExternalPart { name: string; x: number; y: number; body: string }
export interface ExternalView { name: string; /** Which outline to draw. The device's own when left out. */ drawing?: string; parts: ExternalPart[] }

/** Typical values for this kind of device. The comparison table is made of these. */
export interface HardwareSpecification {
  processor: string
  memory: string
  storage: string
  power: string
  energy: string
  system: string
  links: string
  /** What still works with no internet connection. */
  offline: string
  updates: string
}

export interface SoftwareLayer { name: string; what: string; tone?: StratumId }

export interface CommunicationInterface {
  name: string
  /** How far it goes. */
  reach: 'inside' | 'nearby' | 'home' | 'world'
  carries: string
  technical?: string
  term?: string
  topic?: string
}
/** One complete conversation. `from` and `to` are positions in `between`. */
export interface Exchange { title: string; between: string[]; messages: { from: number; to: number; text: string; technical?: string }[] }

/** One thing the device does, followed from start to finish. */
export interface DeviceWorkflow { id: string; title: string; steps: WalkStep[]; /** Its own drawing, or 'hardware' for the one with the components. The system drawing when left out. */ diagram?: Diagram | 'hardware' }

export interface SecurityFeature {
  name: string
  /** What could go wrong. */
  risk: string
  /** What prevents it, or limits the damage. */
  defence: string
  technical?: string
  topic?: string
}

export interface DeviceReference extends Reference { evidence?: Evidence }

export interface DeviceProfile {
  id: string
  /** The short tour that goes with the drawing. */
  tour: { action: string; steps: { title: string; body: string; parts: string[] }[] }
  overview: { what: string; problem: string; why: string; where: string; evolution: { when: string; what: string }[] }
  outside: ExternalView[]
  hardware: { intro: Block[]; diagram: Diagram; components: DeviceComponent[]; tradeoffs?: Block[] }
  electronics: { text: Block[]; supplies: { name: string; volts: string; feeds: string }[]; buses: { name: string; joins: string; carries: string }[] }
  computing: { text: Block[]; units: { name: string; job: string }[] }
  software: {
    layers: SoftwareLayer[]
    boot: { title: string; body: string }[]
    /** From a finger to something you can see. */
    press: { title: string; steps: { who: string; what: string }[] }
    background: string
    updates: string
  }
  links: CommunicationInterface[]
  exchange: Exchange
  cloud: { text: Block[]; local: string[]; online: string[] }
  security: { text?: Block[]; features: SecurityFeature[] }
  system: { diagram: Diagram; flows: DeviceWorkflow[] }
  specs: HardwareSpecification
  learn: {
    /** Topics to know first, to go deeper with, and about keeping it safe. */
    first: string[]
    further: string[]
    security: string[]
    /** Experiments, drawings and lessons chosen for this device, each with its reason. */
    see: { label: string; to: string; why: string }[]
    terms: string[]
  }
  references: DeviceReference[]
}

/* ---- Scenarios: several devices, one story ---- */

export type Place = 'device' | 'nearby' | 'home' | 'internet' | 'cloud'
export interface ScenarioStage {
  title: string
  body: string
  technical?: string
  /** Where it happens. 'device', 'nearby' and 'home' need no internet connection. */
  place: Place
  at: string[]
  protocols?: string[]
  /** What happens to this stage when something is switched off. `stops` ends the story there. A key such as 'db+copy' means both at once. */
  without?: Record<string, { text: string; stops?: true }>
}
export interface ScenarioSummary { id: string; title: string; question: string; summary: string; devices: string[]; lessons: string[]; topics: string[] }
export interface DeviceScenario {
  id: string
  intro: Block[]
  diagram: Diagram
  /** Things the reader can switch off, to see what depends on them. */
  switches: { id: string; name: string }[]
  stages: ScenarioStage[]
  after: { title: string; blocks: Block[] }[]
  /** The same story as a network engineer tells it. */
  network?: NetworkView
  references: DeviceReference[]
}
/** Boxes, languages, borders and faults of one system. `to` leads to a page of the app. */
export interface NetworkView {
  devices: { name: string; job: string; to?: string }[]
  protocols: { name: string; job: string; to?: string }[]
  /** Where trust changes, and what stands there. */
  boundaries: { between: string; guard: string }[]
  failures: { what: string; shows: string; look: string }[]
  /** What to test, in this order. */
  troubleshooting: string[]
}

/* ---- Case studies: a real product, and what is actually known about it ---- */

export interface CaseFact { name: string; value: string; evidence: Evidence; note?: string; source?: number }
export interface CaseSummary { id: string; name: string; device: string; question: string; summary: string }
export interface CaseStudy {
  id: string
  intro: Block[]
  /** `source` in a fact is a position in `references`, counted from 1. */
  facts: { title: string; list: CaseFact[] }[]
  diagram: { evidence: Evidence; caption: string; drawing: Diagram }
  lessons: { title: string; blocks: Block[] }[]
  unknown: { what: string; why: string }[]
  references: DeviceReference[]
}
