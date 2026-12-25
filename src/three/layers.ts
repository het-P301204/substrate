import type { Plan } from '@/content'

/** From the bottom up. A model shows only the layers its drawing has parts for. */
const order = [
  { id: 'base', name: 'Case, back', y: 0 },
  { id: 'battery', name: 'Battery', y: 0.12 },
  { id: 'board', name: 'Circuit board', y: 0.12 },
  { id: 'parts', name: 'Components', y: 0.2 },
  { id: 'backlight', name: 'Backlight', y: 0.42 },
  { id: 'display', name: 'Display', y: 0.5 },
  { id: 'lid', name: 'Case, front', y: 0.62 },
] as const
export type LayerId = (typeof order)[number]['id']

export const layerOf = (part: Plan['parts'][number]): LayerId =>
  part.id === 'backlight' ? 'backlight' : part.kind === 'display' || part.kind === 'battery' || part.kind === 'board' ? part.kind : 'parts'

/** A case with a screen in it is open at the front. */
export const hasScreen = (plan: Plan, [x, y, w, h]: NonNullable<Plan['cases']>[number]) => plan.parts.some((p) => p.kind === 'display' && p.x > x && p.x < x + w && p.y > y && p.y < y + h)

export function layersOf(plan: Plan) {
  const used = new Set<LayerId>(plan.parts.map(layerOf))
  if (plan.cases?.length) { used.add('base'); if (plan.cases.some((c) => !hasScreen(plan, c))) used.add('lid') }
  return order.filter((layer) => used.has(layer.id))
}
