import type { Level, Question, Reference, RelatedLesson } from '@/content'
import type { CircuitReading, Meter } from '../circuit-simulator/circuit'
import type { Cpu } from '../cpu-simulator/cpu'
import type { LogicReading } from '../digital-logic/logic'
import type { Riscv } from '../riscv/riscv'
import type { Board, LabRoomId, Settings, SimId } from '../engine/types'
import type { ScopeReading, ScopeSetup } from '../instruments/scope'
import type { IotReading } from '../iot/iot'
import type { MicroReading } from '../microcontroller/micro'
import type { Action, NetworkReading } from '../networking/network'
import type { RobotReading, RobotSetup } from '../robotics/robot'

export type { LabRoomId, SimId }

/** What each kind of bench saves. */
export interface Configs {
  circuit: { board: Board; meter?: Meter; scope?: ScopeSetup }
  micro: { board: Board; code: string }
  logic: { board: Board }
  cpu: { code: string }
  riscv: { code: string }
  network: { board: Board; action: Action; /** Loses the frame with this number. */ lose?: number }
  wireless: { scene: string; set: Settings }
  internet: { scene: string; set: Settings }
  iot: { board: Board }
  robot: RobotSetup
  security: { scene: string; set: Settings }
  defence: { scene: string; set: Settings }
  system: { scene: string; set: Settings }
}
/** What each kind of bench reports while it runs. Steps look at this to see whether they are done. */
export interface Readings {
  circuit: CircuitReading & { scope?: ScopeReading; meterMode?: string }
  micro: MicroReading & { running: boolean }
  logic: LogicReading
  cpu: Cpu & { faults: number; words: number }
  riscv: Riscv & { faults: number; words: number }
  network: NetworkReading
  wireless: Record<string, number | string | boolean>
  internet: Record<string, number | string | boolean>
  iot: IotReading
  robot: RobotReading & { running: boolean; best: { laps: number; bumps: number } }
  security: Record<string, number | string | boolean>
  defence: Record<string, number | string | boolean>
  system: Record<string, number | string | boolean>
}

export interface Step<S extends SimId = SimId> {
  text: string
  hint?: string
  /** True once the bench shows that this is done. Without it, the learner ticks the step. */
  when?: (r: Readings[S], c: Configs[S]) => boolean
}
export interface Experiment<S extends SimId = SimId> {
  id: string
  sim: S
  /** What are we trying to understand? */
  intro: string
  background: string[]
  objectives: string[]
  /** Tools and parts, in words. */
  parts: string[]
  start: Configs[S]
  /** A finished version, for anyone who is stuck. */
  solution?: Configs[S]
  /** Parts offered on this bench. All of them when left out. */
  palette?: string[]
  steps: Step<S>[]
  /** Why it happened. */
  explanation: (string | { tex: string; where: [symbol: string, meaning: string][] })[]
  /** What the model leaves out. */
  simplified: string
  challenges: Step<S>[]
  questions: Question[]
  see: RelatedLesson[]
  sources?: Reference[]
}

/** What lists and search need, without loading the text. */
export interface ExperimentSummary {
  id: string
  lab: LabRoomId
  sim: SimId
  title: string
  question: string
  summary: string
  minutes: number
  level: Level
  /** Curriculum topics it practises. The first is the main one. */
  topics: string[]
  /** Experiments that help to do first. */
  after?: string[]
}
export interface LabRoom {
  id: LabRoomId
  name: string
  question: string
  intro: string
  domain: import('@/content').DomainId
  objectives: string[]
  /** Kind of open bench, and what lies on it. */
  sim: SimId
  /** What the model of this lab does, and what it leaves out. */
  model: string
}
