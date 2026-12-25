import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { getDevice } from '@/content'
import { DeviceArt } from '@/illustrations/DeviceArt'
import type { Body3D } from '@/three/types'
import { useStage } from '../engine/context'
import { Viewport } from '../engine/Viewport'
import type { SceneProps, SimulationParameter } from '../types'
import { IsoDrawing } from './IsoDrawing'

/** What a model shows: how far apart, which layer, and whether as a model or as a drawing. */
export interface ModelState { explode: number; only: string; flat: boolean }
export const modelState = (p: Record<string, unknown>): ModelState => ({ explode: Number(p.explode ?? 0), only: String(p.only ?? ''), flat: p.view === 'flat' })
export const modelParameters = (layers?: string[], explode = 0): SimulationParameter[] => [
  { key: 'view', name: 'Show as', type: 'choice', value: '3d', options: [['3d', 'Model'], ['flat', 'Drawing']], when: hasWebGL },
  ...(layers ? [{ key: 'explode', name: 'Pull apart', type: 'range' as const, value: explode, min: 0, max: 1, step: 0.02, show: (v: number) => `${Math.round(v * 100)}%` }, { key: 'only', name: 'Layer', type: 'choice' as const, value: '', options: [['', 'All of them'], ...layers.map((l): [string, string] => [l, l])] as [string, string][] }] : []),
]

/** A scene for one body. Turn it with the mouse or a finger. Without 3D graphics, the drawing takes its place. */
export function modelScene(pick: Body3D | ((p: Record<string, unknown>) => Body3D)) {
  return function ModelScene({ state, p, zoom }: SceneProps<ModelState>) {
    const { picked, lit, pick: choose, names, labels } = useStage(), body = typeof pick === 'function' ? pick(p) : pick
    const chosen = picked ?? (lit.length === 1 ? lit[0] : undefined)
    const drawing = <Viewport size={[860, 600]} zoom={zoom} label="The model as a drawing"><IsoDrawing body={body} explode={state.explode} only={state.only || undefined} picked={chosen} /></Viewport>
    if (state.flat || !hasWebGL()) return drawing
    return <Stage3D plain key={body.id} scene="solids" body={body} explode={state.explode} only={state.only || undefined} selected={chosen} onSelect={choose} names={names} labels={labels} zoom={zoom} label="A 3D model. Drag to turn it. Every part is also in the list." fallback={drawing} />
  }
}
/** A device from the device explorer, as a model or a drawing. */
export function deviceScene(id: string, inner = false) {
  return function DeviceScene({ state, zoom }: SceneProps<ModelState>) {
    const { picked, lit, pick, labels } = useStage(), whole = getDevice(id)!, device = inner ? whole.inner! : whole, model = inner ? undefined : whole.scene, chosen = picked ?? (lit.length === 1 ? lit[0] : undefined)
    const drawing = <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 12, overflow: 'auto' }}><div style={{ width: `${Math.min(100, 62) * zoom}%`, maxWidth: 520 * zoom }}><DeviceArt device={device} xray="on" active={chosen ? [chosen] : lit.length ? lit : undefined} onPick={pick} /></div></div>
    if (state.flat || !hasWebGL() || !(inner || model || device.cases)) return drawing
    return <Stage3D plain scene={model ?? 'assembly'} plan={device} joints={[25, 22, -78, -55, 0.8]} explode={state.explode} only={state.only || undefined} selected={chosen} onSelect={pick} labels={labels} zoom={zoom} label={`${device.name} in 3D. Drag to turn it. Every part is also in the list.`} fallback={drawing} />
  }
}
