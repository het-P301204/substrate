import type { Plan } from '@/content'

export interface SceneProps {
  /** False while off screen; the scene then stops rendering. */
  active: boolean
  /** 0 assembled, 1 fully apart. */
  explode?: number
  selected?: string
  onSelect?: (id: string) => void
  /** Joint positions for articulated models, in degrees (gripper: 0 to 1). */
  joints?: number[]
  /** Ids to draw as already explored. */
  known?: string[]
  /** 1 shows the whole model, 2 comes twice as close. */
  zoom?: number
  /** Leaves the outer case away. */
  bare?: boolean
  /** Names beside the layers. On unless told otherwise. */
  labels?: boolean
  /** What to build, for the scene that makes a model from a drawing. */
  plan?: Plan
  /** Show one layer alone. */
  only?: string
}
