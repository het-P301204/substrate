import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { useOnScreen, useSettled } from '@/lib/hooks'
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
  solids: lazy(() => import('@/three/Solids')),
}
export type SceneName = keyof typeof scenes

let supported: boolean | undefined
/** Controls that only drive a model should be left out when this is false. */
export function hasWebGL() {
  if (typeof document === 'undefined') return false
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = !!context
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}

class Catch extends Component<{ fallback: ReactNode; onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** Heavy 3D, handled in one place: lazy loading once the page has settled, pausing off screen, and a static fallback. */
export function Stage3D({ scene, label, fallback, className = '', plain, ...props }: Omit<SceneProps, 'active'> & { scene: SceneName; label: string; fallback: ReactNode; className?: string; /** The fallback brings its own frame and size, and takes the place of the whole stage. */ plain?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useOnScreen(ref, '300px')
  const settled = useSettled()
  const active = useOnScreen(ref)
  const loaded = useRef(false)
  const [failed, setFailed] = useState(false)
  if (near && settled) loaded.current = true
  const Scene = scenes[scene]
  if (failed && plain) return fallback
  const still = <div className={s.fallback}>{fallback}</div>
  return (
    <div ref={ref} className={`${s.stage3d} ${className}`} role="group" aria-label={label}>
      {!hasWebGL() ? still : !loaded.current ? near && <Loading label="Preparing the model" /> : (
        <Catch fallback={still} onFail={() => setFailed(true)}>
          <Suspense fallback={<Loading label="Preparing the model" />}><Scene active={active} {...props} /></Suspense>
        </Catch>
      )}
    </div>
  )
}
