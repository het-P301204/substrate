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
}
