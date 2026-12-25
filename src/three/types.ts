import type { Plan } from '@/content'

export type Vec3 = [x: number, y: number, z: number]
export type Finish = 'steel' | 'dark' | 'gold' | 'copper' | 'board' | 'silicon' | 'plastic' | 'ceramic' | 'glass' | 'violet' | 'cyan' | 'amber' | 'mint' | 'rose'
/** One simple body. A box has width, height and depth. A disc has a radius and a height. A ring has a radius and a thickness. */
export interface Solid { part: string; layer?: number; shape: 'box' | 'disc' | 'ring' | 'ball'; size: number[]; at: Vec3; finish: Finish; /** Lies on its side along this axis. */ along?: 'x' | 'z'; clear?: boolean }
export interface Body3D {
  id: string
  solids: Solid[]
  /** From the bottom up. They separate when the model is pulled apart. */
  layers?: string[]
  /** How far apart, in scene units. */
  gap?: number
  /** Width and height that must stay in view. */
  fit: [number, number]
  /** Turn towards the viewer, in radians. */
  turn?: number
}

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
  /** What to build, for the scene that makes a model from a list of simple bodies. */
  body?: Body3D
  /** What the parts are called. */
  names?: Record<string, string>
}
