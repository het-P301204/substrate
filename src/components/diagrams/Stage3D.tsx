import { Component, lazy, Suspense, useRef, type ReactNode } from 'react'
import { useOnScreen } from '@/lib/hooks'
import type { SceneProps } from '@/three/types'
import { Loading } from '../ui/blocks'
import s from './diagrams.module.css'

/** Each scene is its own chunk, fetched only when its stage gets near the screen. */
const scenes = {
  processor: lazy(() => import('@/three/Processor')),
  universe: lazy(() => import('@/three/Universe')),
  smartwatch: lazy(() => import('@/three/Smartwatch')),
  robot: lazy(() => import('@/three/RobotArm')),
  motherboard: lazy(() => import('@/three/Motherboard')),
  assembly: lazy(() => import('@/three/Assembly')),
}
export type SceneName = keyof typeof scenes

let supported: boolean | undefined
/** Controls that only drive a model should be left out when this is false. */
export function hasWebGL() {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = !!context
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}

class Catch extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** Heavy 3D, handled in one place: lazy loading, pausing off screen, and a static fallback. */
export function Stage3D({ scene, label, fallback, className = '', ...props }: Omit<SceneProps, 'active'> & { scene: SceneName; label: string; fallback: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useOnScreen(ref, '300px')
  const active = useOnScreen(ref)
  const loaded = useRef(false)
  if (near) loaded.current = true
  const Scene = scenes[scene]
  const still = <div className={s.fallback}>{fallback}</div>
  return (
    <div ref={ref} className={`${s.stage3d} ${className}`} role="group" aria-label={label}>
      {!hasWebGL() ? still : loaded.current && (
        <Catch fallback={still}>
          <Suspense fallback={<Loading label="Preparing the model" />}><Scene active={active} {...props} /></Suspense>
        </Catch>
      )}
    </div>
  )
}
