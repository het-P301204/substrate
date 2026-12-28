/** A visualization is data and a drawing. The model that decides what the drawing shows is plain code, kept apart and tested. */
import type { ComponentType } from 'react'

export type SubjectId = 'electronics' | 'digital-logic' | 'computer-architecture' | 'operating-systems' | 'embedded-systems' | 'networking' | 'wireless' | 'iot' | 'robotics' | 'infrastructure' | 'security' | 'emerging'

/** Amber is energy, cyan is a signal on its way, mint is settled or on, violet is you or a control, rose is trouble. */
export type Tone = 'amber' | 'cyan' | 'mint' | 'violet' | 'rose' | 'plain'
export type Value = number | string | boolean
export type Values = Record<string, Value>

/** Something the learner can change. */
export type SimulationParameter = { key: string; name: string; /** Offered only while this holds. */ when?: (p: Values) => boolean } & (
  | { type: 'range'; value: number; min: number; max: number; step?: number; show: (v: number) => string }
  | { type: 'switch'; value: boolean }
  | { type: 'choice'; value: string; options: [value: string, name: string][] }
)

/** One part of the drawing: what it is for, how it works, and what it has to do with the others. */
export interface ComponentMetadata<S = any> {
  id: string
  name: string
  purpose: string
  how: string
  connects?: string
  fails?: string
  security?: string
  /** Glossary entry. */
  term?: string
  /** Curriculum topic to read next. */
  topic?: string
  /** What it is doing at this moment. */
  now?: (state: S, p: Values) => string
}
export type VisualizationComponent = ComponentMetadata

/** A box in a system diagram. `at` is its centre. */
export interface DiagramNode { id: string; name: string; at: [x: number, y: number]; size?: [w: number, h: number]; tone?: Tone; /** A second, smaller line. */ note?: string }
export interface DiagramConnection { from: string; to: string; label?: string; /** Which way an elbow leaves the first box. */ turn?: 'h' | 'v'; tone?: Tone; /** A path of its own, for places where straight lines would cross a box. */ path?: string; /** Where the label goes, if not in the middle. */ mark?: [x: number, y: number] }
export interface DiagramGroup { name: string; box: [x: number, y: number, w: number, h: number] }
export interface SystemPlan { nodes: DiagramNode[]; connections: DiagramConnection[]; groups?: DiagramGroup[] }

/** What travels, and what it stands for. */
export interface Signal { tone: Tone; label: string }
/** One signal on its way along one connection. */
export interface DataFlow extends Signal { from: string; to: string; /** It never arrives. */ lost?: boolean }

/** One moment of a process that goes step by step. */
export interface Frame<S> { text: string; lit?: string[]; state: S }

export type SimulationState<S> =
  /** Depends on the settings only. */
  | { kind: 'still'; state: (p: Values) => S }
  /** A process with countable moments. They can be stepped through in both directions. */
  | { kind: 'frames'; frames: (p: Values) => Frame<S>[]; /** Milliseconds for each moment. */ pace?: number }
  /** A formula with time in it. `length` seconds of model time, shown at `rate` model seconds a second. */
  | { kind: 'clock'; state: (p: Values, t: number) => S; length: number | ((p: Values) => number); rate: number; loop?: boolean; step: number; show: (t: number) => string }
  /** Moves on from its last state, because the learner steers it. There is no way back, only a new start. */
  | { kind: 'live'; start: (p: Values) => S; next: (state: S, p: Values, dt: number) => S }

/** One stop on the guided tour. */
export interface VisualizationStep {
  title: string
  text: string
  /** Shown instead of `text` in Technical mode. */
  technical?: string
  /** Settings for this stop. Everything else goes back to its default. */
  set?: Values
  lit?: string[]
  /** Moments to play, counted from 0. −1 is the last one. */
  frames?: [from: number, to: number]
  /** Model time to begin at. */
  time?: number
  /** Settings to offer, for trying it out on the spot. */
  offer?: string[]
}

export interface LegendEntry { tone: Tone; mark: 'line' | 'dot' | 'fill' | 'dash'; text: string }

export interface SceneProps<S> {
  state: S
  p: Values
  set: (key: string, value: Value) => void
  /** Only for scenes without a `size`, which bring their own stage. */
  zoom: number
}

export interface Visualization<S = any> {
  id: string
  /** What am I looking at? */
  look: string
  /** How do the parts work together? */
  together: string
  /** What happens when I change something? */
  change: string[]
  /** What the model leaves out. */
  limits: string
  parameters: SimulationParameter[]
  model: SimulationState<S>
  components: ComponentMetadata<S>[]
  steps: VisualizationStep[]
  legend: LegendEntry[]
  /** Nothing in it moves by itself, so there is nothing to pause. */
  calm?: boolean
  readings?: (state: S, p: Values) => [name: string, value: string][]
  /** The state in one sentence. */
  says?: (state: S, p: Values) => string
  /** Drawing area. Scenes without one, such as 3D models, fill the stage themselves. */
  size?: [w: number, h: number]
  Scene: ComponentType<SceneProps<S>>
  /** Tables that belong beside the drawing. */
  Beside?: ComponentType<SceneProps<S>>
}

/** What the rest of the app knows without loading the visualization. */
export interface VisualizationSummary {
  id: string
  title: string
  question: string
  summary: string
  subject: SubjectId
  /** Curriculum topics, the main one first. */
  topics: string[]
  /** Written lessons that show it. */
  lessons: string[]
  /** Something to do with the same idea in the lab. */
  experiment?: string
  /** A device where it can be found. */
  device?: string
  kind: 'drawing' | 'model'
}

/** Keeps the type of the state inside one definition. */
export const define = <S,>(v: Visualization<S>): Visualization => v as Visualization
/** How long a clock runs with these settings. */
export const lengthOf = (m: { length: number | ((p: Values) => number) }, p: Values) => (typeof m.length === 'function' ? m.length(p) : m.length)
export const defaults = (v: Pick<Visualization, 'parameters'>): Values => Object.fromEntries(v.parameters.map((x) => [x.key, x.value]))
