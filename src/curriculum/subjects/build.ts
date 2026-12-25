import type { Chapter, DomainId, Level, LessonPlan, Stage, Subject, Topic } from '../types'

/** [id, stage, title, minutes, objective, content lesson id]. The id is permanent: change the title freely, never the id. */
type LessonRow = [id: string, stage: Stage, title: string, minutes: number, objective: string, content?: string]

interface TopicSource {
  id: string
  name: string
  level: Level
  summary: string
  /** [topic id, why it is needed] */
  needs?: [string, string][]
  related?: string[]
  /** Practical application. */
  use: string
  /** Security relevance. */
  risk: string
  /** Completion check. */
  check: string
  keywords?: string[]
  lessons: LessonRow[]
}
export type ChapterSource = [id: string, name: string, topics: TopicSource[]]
export type SubjectSource = [id: string, name: string, summary: string, chapters: ChapterSource[]]

/** Fills in everything a lesson can inherit, so facts are written once, on the topic. */
function buildTopic(source: TopicSource, domain: DomainId, subject: string, chapter: string): Topic {
  const { id, name, level, summary, needs = [], related = [], use, risk, check, keywords = [] } = source
  // Lessons follow the eight stages. Authoring order only decides ties.
  const lessons = source.lessons.toSorted((a, b) => a[1] - b[1])
  const plans = lessons.map(([slug, stage, title, minutes, objective, content], i): LessonPlan => ({
    id: `${id}.${slug}`, title, domain, topic: id, stage, difficulty: level, minutes,
    prerequisites: i ? [`${id}.${lessons[i - 1][0]}`] : [],
    objectives: [objective],
    related: [...needs.map(([topic]) => topic), ...related],
    application: use, security: risk,
    completion: [`You can ${objective[0].toLowerCase()}${objective.slice(1)}`, ...(i === lessons.length - 1 ? [check] : [])],
    status: content ? 'available' : 'planned', content,
  }))
  return {
    id, name, domain, subject, chapter, level, summary, related, keywords,
    prerequisites: needs.map(([topic, why]) => ({ topic, why })),
    application: use, security: risk, completion: check,
    minutes: plans.reduce((sum, l) => sum + l.minutes, 0),
    subtopics: plans.map((l) => ({ id: l.id, name: l.title, stage: l.stage, lessons: [l] })),
  }
}

export const build = (domain: DomainId, sources: SubjectSource[]): Subject[] =>
  sources.map(([id, name, summary, chapters]) => ({
    id, name, domain, summary,
    chapters: chapters.map(([chapterId, chapterName, topics]): Chapter => ({
      id: chapterId, name: chapterName, topics: topics.map((t) => buildTopic(t, domain, id, chapterId)),
    })),
  }))
