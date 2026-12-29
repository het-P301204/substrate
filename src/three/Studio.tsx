import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { MathUtils, PerspectiveCamera, Shape, Vector3, type Group } from 'three'
import { useReducedMotion, useTheme, useTokens } from '@/lib/hooks'
import s from '@/components/diagrams/diagrams.module.css'

/** Lights are built in the scene itself; nothing is downloaded. */
function Lights() {
  const light = useTheme() === 'light'
  const c = useTokens(['violet', 'cyan'])
  return <>
    <ambientLight intensity={light ? 1.3 : 0.45} />
    <directionalLight position={[4, 8, 5]} intensity={light ? 2.2 : 1.9} />
    <directionalLight position={[-6, 3, -4]} intensity={light ? 0.6 : 1.3} color={c.violet} />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={light ? 3 : 2.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
      <Lightformer form="rect" intensity={1.6} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color={c.violet} />
      <Lightformer form="rect" intensity={1.4} position={[6, 1, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color={c.cyan} />
    </Environment>
  </>
}

/** Drag sideways to turn. Vertical swipes still scroll the page, and the wheel is left alone. */
function Orbit({ spin, target }: { spin: boolean; target: [number, number, number] }) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => { canvas.style.touchAction = 'pan-y' }, [canvas])
  return <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.5} maxPolarAngle={1.5} autoRotate={spin} autoRotateSpeed={0.55} target={target} />
}

/** Keeps the whole model in frame, whatever shape the stage is. */
function Fit({ width, height, shift, direction, target }: { width: number; height: number; shift: number; direction: [number, number, number]; target: [number, number, number] }) {
  const { camera, size, invalidate } = useThree()
  const turned = useRef(false)
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const spread = 2 * Math.tan(MathUtils.degToRad(camera.fov) / 2)
    const distance = Math.max(height / spread, width / (spread * (size.width / size.height)))
    const centre = new Vector3(...target)
    // Keep the reader's own viewing angle once they have one.
    const from = turned.current ? camera.position.clone().sub(centre) : new Vector3(...direction)
    turned.current = true
    camera.position.copy(from.setLength(distance).add(centre))
    // Slides the picture sideways without moving the point it turns around.
    camera.filmOffset = (shift * camera.getFilmWidth()) / distance
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size, width, height, shift, invalidate])
  return null
}

/** With animation off the canvas renders on demand, so anything that changes has to ask for a frame. */
function Refresh({ on }: { on: unknown }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => { invalidate() }, [on, invalidate])
  return null
}

/** Labels are plain HTML above the canvas. They need one element that exists before the scene does. */
/** Where labels are put. Without this fixed place drei builds and removes them twice when a page is left. */
export const Overlay = createContext<RefObject<HTMLDivElement | null> | null>(null)

export function Studio({ active, camera, fit, shift = 0, fov = 32, spin = false, target = [0, 0, 0], refresh, children }: {
  active: boolean
  /** Direction to look from. `fit` decides how far away. */
  camera: [number, number, number]
  /** Width and height, in scene units, that must stay visible. */
  fit: [number, number]
  /** Scene units to move the model left, to make room for labels on its right. */
  shift?: number
  fov?: number
  spin?: boolean
  target?: [number, number, number]
  /** Any value that, when changed, should redraw the scene. */
  refresh?: unknown
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const theme = useTheme()
  const overlay = useRef<HTMLDivElement>(null)
  return (
    <Overlay value={overlay}>
    <div ref={overlay} className={s.labels} />
    <Canvas dpr={[1, 1.75]} camera={{ position: camera, fov }} frameloop={active && !reduced ? 'always' : 'demand'} gl={{ antialias: true, alpha: true }}>
      <Lights />
      {children}
      <Fit width={fit[0]} height={fit[1]} shift={shift} direction={camera} target={target} />
      <Orbit spin={spin && !reduced} target={target} />
      <Refresh on={`${theme}${JSON.stringify(refresh)}`} />
    </Canvas>
    </Overlay>
  )
}

/** Eases a group towards a height. Snaps when motion is reduced. */
export function useLift(target: number): RefObject<Group | null> {
  const ref = useRef<Group>(null)
  const reduced = useReducedMotion()
  useFrame((_, delta) => {
    if (ref.current) ref.current.position.y = reduced ? target : MathUtils.damp(ref.current.position.y, target, 5, Math.min(delta, 0.05))
  })
  return ref
}

/** A caption. With `beside`, it stays that far to the viewer's right as the model turns. */
export function Label({ position = [0, 0, 0], beside, title, detail, minor, visible = true }: { position?: [number, number, number]; beside?: number; title: string; detail?: string; /** Left out on small screens. */ minor?: boolean; visible?: boolean }) {
  const ref = useRef<Group>(null)
  const overlay = useContext(Overlay)
  const right = useMemo(() => new Vector3(), [])
  useFrame(({ camera }) => {
    if (beside === undefined || !ref.current?.parent) return
    right.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).setLength(beside)
    ref.current.parent.getWorldPosition(origin)
    ref.current.position.copy(ref.current.parent.worldToLocal(right.add(origin)))
  })
  return (
    <group ref={ref} position={position}>
      <Html portal={overlay as RefObject<HTMLElement>} center={beside === undefined} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div className={s.label3d} data-beside={beside !== undefined} data-minor={minor} style={{ opacity: visible ? 1 : 0 }}>{title}{detail && <small>{detail}</small>}</div>
      </Html>
    </group>
  )
}
const origin = new Vector3()

export function useRoundedShape(width: number, height: number, radius: number, hole?: number) {
  return useMemo(() => {
    const draw = (shape: Shape, w: number, h: number, r: number) => {
      shape.moveTo(-w + r, -h)
      shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r)
      shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h)
      shape.lineTo(-w + r, h); shape.quadraticCurveTo(-w, h, -w, h - r)
      shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h)
      return shape
    }
    const shape = draw(new Shape(), width / 2, height / 2, radius)
    if (hole) shape.holes.push(draw(new Shape(), width / 2 - hole, height / 2 - hole, radius - hole * 0.8))
    return shape
  }, [width, height, radius, hole])
}

/** Click and hover handlers for a selectable part. */
export const pickable = (id: string, onSelect?: (id: string) => void) => onSelect && {
  onClick: (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 6) onSelect(id) },
  onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); document.body.style.cursor = 'pointer' },
  onPointerOut: () => { document.body.style.cursor = '' },
}
