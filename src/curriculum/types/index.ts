/** The curriculum is plain data: Domain > Subject > Chapter > Topic > Subtopic > Lesson. */

export type StratumId = 'matter' | 'logic' | 'code' | 'connection' | 'machines'

export interface Stratum {
  id: StratumId
  name: string
  summary: string
}

export type DomainId =
  | 'electronics' | 'digital-logic' | 'computer-architecture' | 'embedded' | 'operating-systems' | 'networking'
  | 'iot' | 'robotics' | 'wireless' | 'security' | 'infrastructure' | 'emerging'

/** Line drawings made in Phase 1. A domain uses one of them. */
export type ArtId =
  | 'physics' | 'electricity' | 'semiconductors' | 'digital-logic' | 'computer-architecture' | 'programming' | 'embedded' | 'operating-systems'
  | 'networking' | 'wireless' | 'data-centres' | 'security' | 'smart-devices' | 'iot' | 'robotics' | 'ai-systems'

/** 1 Beginner, 2 Foundational, 3 Intermediate, 4 Advanced. Set by what must be known first, not by vocabulary. */
export type Level = 1 | 2 | 3 | 4

/** The eight questions every subject answers, in order. */
export type Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export type LessonStatus = 'planned' | 'available'

/** One lesson as planned. When its text is written, `content` names the lesson in `src/content/lessons.ts`. */
export interface LessonPlan {
  id: string
  title: string
  domain: DomainId
  topic: string
  stage: Stage
  difficulty: Level
  /** Lesson ids: the one before it in the topic, or the last lesson of each topic it builds on. */
  prerequisites: string[]
  minutes: number
  objectives: string[]
  /** Topic ids. */
  related: string[]
  application: string
  security: string
  completion: string[]
  status: LessonStatus
  content?: string
}

export interface Subtopic {
  id: string
  name: string
  stage: Stage
  lessons: LessonPlan[]
}

/** `topic` is needed first, because `why`. */
export interface Prerequisite {
  topic: string
  why: string
}

export interface Topic {
  id: string
  name: string
  domain: DomainId
  subject: string
  chapter: string
  level: Level
  summary: string
  prerequisites: Prerequisite[]
  related: string[]
  application: string
  security: string
  /** How the learner knows they are finished. */
  completion: string
  keywords: string[]
  minutes: number
  subtopics: Subtopic[]
}

export interface Chapter {
  id: string
  name: string
  topics: Topic[]
}

export interface Subject {
  id: string
  name: string
  domain: DomainId
  summary: string
  chapters: Chapter[]
}

export interface Domain {
  id: DomainId
  /** The letter used in the curriculum plan, A to L. */
  letter: string
  name: string
  stratum: StratumId
  art: ArtId
  /** One line, plain language. */
  summary: string
  /** The question that makes someone want to open this. */
  question: string
  intro: string
  prerequisites: DomainId[]
  /** Shown before anything practical. */
  note?: { title: string; text: string }
}

/** Reads as a sentence: "{from} {verb} {to}". */
export interface Relation {
  from: DomainId
  to: DomainId
  verb: string
}

/** One dependency in the knowledge graph: `from` is needed for `to`. */
export interface Dependency {
  from: string
  to: string
  why: string
}

/** A line of ideas worth following from end to end. */
export interface Thread {
  id: string
  name: string
  summary: string
  topics: string[]
}

export interface PathModule {
  id: string
  title: string
  /** Where the station sits on the map. */
  domain: DomainId
  objective: string
  topics: string[]
}

export interface LearningPath {
  id: string
  name: string
  group: 'start' | 'things' | 'build' | 'deep'
  tone: StratumId
  promise: string
  objectives: string[]
  completion: string[]
  modules: PathModule[]
}
