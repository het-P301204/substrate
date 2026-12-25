import { inLessons, subjects, visualizations } from './catalogue'
import type { Visualization, VisualizationSummary } from './types'

export { subjects as visualSubjects, visualizations }
export type { VisualizationSummary }

const byId = new Map(visualizations.map((v) => [v.id, v]))
export const getVisualization = (id: string) => byId.get(id)
export const visualizationHref = (v: Pick<VisualizationSummary, 'id'>) => `/visualizations/${v.id}`
/** Drawings that a lesson shows, the most important first. */
export const visualsFor = (lesson: string) => (inLessons[lesson] ?? []).map((id) => byId.get(id)!)
/** Drawings about a topic. The one that is mainly about it comes first. */
export const visualsOn = (topic: string) => visualizations.filter((v) => v.topics.includes(topic)).sort((a, b) => a.topics.indexOf(topic) - b.topics.indexOf(topic))

const files = import.meta.glob<Visualization[]>(['./*/index.ts', '!./components/index.ts'], { import: 'visualizations' })
/** Fetches the drawings of one subject, with their models and texts. */
export async function loadVisualization(id: string): Promise<Visualization | undefined> {
  const summary = byId.get(id)
  return summary && (await files[`./${summary.subject}/index.ts`]())?.find((v) => v.id === id)
}
