import type { DesignExercise } from '../types'
import { getDesignSummary } from './catalogue'

export * from './catalogue'
export async function loadDesign(id: string): Promise<DesignExercise | undefined> {
  return getDesignSummary(id) && (await import('./exercises')).exercises.find((x) => x.id === id)
}
