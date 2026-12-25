import { useMemo, useState, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import { Shape } from 'three'
import type { Part, Plan } from '@/content'
import { useTheme, useTokens } from '@/lib/hooks'
import { hasScreen, layerOf, layersOf } from './layers'
import { Label, Studio, pickable, useLift } from './Studio'
import type { SceneProps } from './types'

/** Drawing units to scene units. The drawing is 320 wide. */
const K = 1 / 46
const GAP = 1.05
type Vec = [number, number, number]
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** The same “random” numbers every time, so a board looks the same after each redraw. */
const scatter = (i: number, seed: number) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) }

interface Look { glow: string; strength: number; light: boolean; amber: string; mint: string; cyan: string; violet: string }

function Box({ size, at = [0, 0, 0], color, look, metal = 0.3, rough = 0.45 }: { size: Vec; at?: Vec; color: string; look?: Look; metal?: number; rough?: number }) {
  return <RoundedBox args={size} radius={Math.min(...size) * 0.22} position={at}><meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={look?.glow ?? '#000'} emissiveIntensity={look?.strength ?? 0} /></RoundedBox>
}
function Disc({ r, h, at = [0, 0, 0], color, look, metal = 0.6, rough = 0.35 }: { r: number; h: number; at?: Vec; color: string; look?: Look; metal?: number; rough?: number }) {
  return <mesh position={at}><cylinderGeometry args={[r, r, h, 36]} /><meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={look?.glow ?? '#000'} emissiveIntensity={look?.strength ?? 0} /></mesh>
}
function Ring({ r, tube, y = 0, color, look }: { r: number; tube: number; y?: number; color: string; look?: Look }) {
  return <mesh position-y={y} rotation-x={Math.PI / 2}><torusGeometry args={[r, tube, 10, 48]} /><meshStandardMaterial color={color} metalness={0.8} roughness={0.35} emissive={look?.glow ?? '#000'} emissiveIntensity={look?.strength ?? 0} /></mesh>
}
const Lit = ({ size, at, color }: { size: [number, number]; at: Vec; color: string }) => <mesh position={at} rotation-x={-Math.PI / 2}><planeGeometry args={size} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>

/** One shape for each kind of part. They stand on y = 0. */
function PartShape({ part, look }: { part: Part; look: Look }) {
  const w = part.w * K, d = part.h * K
  const dark = '#1a2138', steel = look.light ? '#aab2c5' : '#97a1b8', gold = '#c9a469'
  const seed = part.x + part.y
  switch (part.kind) {
    case 'chip': return <><Box size={[w * 1.12, 0.03, d * 1.12]} at={[0, 0.015, 0]} color={gold} metal={0.8} /><Box size={[w, 0.12, d]} at={[0, 0.09, 0]} color={dark} look={look} />{part.w > 22 && <Box size={[w * 0.56, 0.05, d * 0.56]} at={[0, 0.17, 0]} color={steel} metal={1} rough={0.25} look={look} />}</>
    case 'board': {
      const n = Math.min(46, Math.round((part.w * part.h) / 330))
      return <>
        <Box size={[w, 0.06, d]} at={[0, 0.03, 0]} color={look.light ? '#39357a' : '#22235a'} rough={0.65} look={look} />
        {range(Math.round(n / 5)).map((i) => <mesh key={`t${i}`} position={[(scatter(i, seed) - 0.5) * w * 0.7, 0.063, (scatter(i, seed + 2) - 0.5) * d * 0.86]}><boxGeometry args={[w * 0.26, 0.004, 0.02]} /><meshStandardMaterial color={look.amber} metalness={0.7} roughness={0.4} /></mesh>)}
        {range(n).map((i) => <mesh key={i} position={[(scatter(i, seed + 5) - 0.5) * w * 0.94, 0.08, (scatter(i, seed + 9) - 0.5) * d * 0.9]}><boxGeometry args={[0.07, 0.05, 0.04]} /><meshStandardMaterial color={i % 3 ? '#b79a6c' : '#0f1426'} metalness={0.4} /></mesh>)}
      </>
    }
    case 'battery': return <><Box size={[w, 0.2, d]} at={[0, 0.1, 0]} color={look.light ? '#4d5877' : '#39425c'} metal={0.5} rough={0.5} look={look} /><mesh position={w >= d ? [w * 0.36, 0.1, 0] : [0, 0.1, -d * 0.36]}><boxGeometry args={w >= d ? [0.07, 0.205, d * 1.001] : [w * 1.001, 0.205, 0.07]} /><meshStandardMaterial color={look.amber} /></mesh></>
    case 'coil': return part.w > 34
      ? <>{range(6).map((i) => <Ring key={i} r={(w / 2) * (1 - i * 0.12)} tube={0.022} y={0.24} color="#c98757" look={look} />)}</>
      : <><Box size={[w, 0.24, d]} at={[0, 0.12, 0]} color="#5b6680" metal={0.7} look={look} /><Disc r={w * 0.32} h={0.04} at={[0, 0.25, 0]} color="#c98757" /></>
    case 'lens': return <><Disc r={w / 2} h={0.22} at={[0, 0.11, 0]} color={steel} metal={1} look={look} /><Disc r={w * 0.37} h={0.05} at={[0, 0.24, 0]} color="#0b1020" rough={0.08} /><Disc r={w * 0.17} h={0.02} at={[0, 0.275, 0]} color="#3d4fa0" rough={0.05} /></>
    case 'motor': return <><Disc r={w / 2} h={0.26} at={[0, 0.13, 0]} color={steel} metal={0.95} look={look} /><Disc r={w * 0.12} h={0.16} at={[0, 0.33, 0]} color="#dfe4ee" metal={1} /></>
    case 'antenna': {
      const tall = d > w, long = tall ? d : w, wide = tall ? w : d
      const n = Math.max(2, Math.round(long / 0.28))
      return <>{range(n).map((i) => { const along = (i + 0.5) * (long / n) - long / 2; return <group key={i}><Box size={tall ? [wide, 0.04, 0.06] : [0.06, 0.04, wide]} at={tall ? [0, 0.05, along] : [along, 0.05, 0]} color={gold} metal={0.9} look={look} />{i < n - 1 && <Box size={tall ? [0.06, 0.04, long / n] : [long / n, 0.04, 0.06]} at={tall ? [(i % 2 ? -1 : 1) * (wide / 2 - 0.03), 0.05, along + long / n / 2] : [along + long / n / 2, 0.05, (i % 2 ? -1 : 1) * (wide / 2 - 0.03)]} color={gold} metal={0.9} look={look} />}</group> })}</>
    }
    case 'speaker': return <><Disc r={w / 2} h={0.18} at={[0, 0.09, 0]} color={dark} look={look} /><Ring r={w * 0.4} tube={0.03} y={0.18} color={steel} /><Disc r={w * 0.16} h={0.04} at={[0, 0.2, 0]} color={steel} /></>
    case 'display': return part.id === 'backlight'
      ? <><Box size={[w, 0.05, d]} at={[0, 0.025, 0]} color="#dfe4ee" rough={0.7} look={look} />{range(8).flatMap((i) => range(5).map((j) => <mesh key={`${i}-${j}`} position={[(i / 7 - 0.5) * w * 0.88, 0.06, (j / 4 - 0.5) * d * 0.82]}><cylinderGeometry args={[0.05, 0.05, 0.02, 12]} /><meshBasicMaterial color={look.amber} /></mesh>))}</>
      : <><Box size={[w, 0.07, d]} at={[0, 0.035, 0]} color="#070a14" metal={0.4} rough={0.12} look={look} /><Lit size={[w * 0.94, d * 0.95]} at={[0, 0.072, 0]} color={look.strength ? '#3a3478' : '#141a35'} />{range(3).map((i) => <Lit key={i} size={[w * (0.62 - i * 0.14), d * 0.035]} at={[-w * (0.12 + i * 0.07), 0.076, d * (-0.3 + i * 0.1)]} color={[look.violet, '#5b6680', '#47526b'][i]} />)}</>
    case 'sensor': return <><Box size={[w, 0.1, d]} at={[0, 0.05, 0]} color="#c4ccdc" metal={0.8} look={look} /><Disc r={Math.min(w, d) * 0.2} h={0.02} at={[0, 0.11, 0]} color="#0b1020" /></>
    case 'fan': return <><Ring r={w * 0.47} tube={0.05} y={0.12} color={steel} look={look} /><Disc r={w * 0.12} h={0.2} at={[0, 0.12, 0]} color={dark} look={look} />{range(9).map((i) => <group key={i} rotation-y={(i * Math.PI * 2) / 9}><mesh position={[w * 0.27, 0.12, 0]} rotation-x={0.6}><boxGeometry args={[w * 0.32, 0.015, w * 0.13]} /><meshStandardMaterial color="#5b6680" metalness={0.3} roughness={0.5} /></mesh></group>)}</>
    case 'led': return <mesh position-y={0.06}><cylinderGeometry args={[w * 0.35, w * 0.35, 0.1, 20]} /><meshStandardMaterial color={look.mint} emissive={look.strength ? look.violet : look.mint} emissiveIntensity={0.9} /></mesh>
    case 'port': return <><Box size={[w, 0.2, d]} at={[0, 0.1, 0]} color={steel} metal={0.95} look={look} /><Box size={w >= d ? [w * 0.8, 0.09, 0.03] : [0.03, 0.09, d * 0.8]} at={w >= d ? [0, 0.1, d / 2] : [(part.x < 160 ? -1 : 1) * (w / 2), 0.1, 0]} color="#0b1020" /></>
    case 'sink': return <><Box size={[w, 0.08, d]} at={[0, 0.04, 0]} color="#7d88a3" metal={0.9} look={look} />{range(Math.max(4, Math.round(w / 0.14))).map((i, _, all) => <mesh key={i} position={[((i + 0.5) / all.length - 0.5) * w, 0.26, 0]}><boxGeometry args={[0.04, 0.38, d]} /><meshStandardMaterial color="#8b95ad" metalness={0.9} roughness={0.35} emissive={look.glow} emissiveIntensity={look.strength} /></mesh>)}</>
    case 'stick': {
      const tall = d > w, long = tall ? d : w
      return <><Box size={[w, 0.06, d]} at={[0, 0.05, 0]} color="#2b6b62" look={look} />{range(4).map((i) => { const along = ((i + 0.5) / 4 - 0.5) * long * 0.9; return <Box key={i} size={tall ? [w * 0.6, 0.07, long * 0.17] : [long * 0.17, 0.07, d * 0.6]} at={tall ? [0, 0.11, along] : [along, 0.11, 0]} color="#11172a" look={look} /> })}</>
    }
    case 'drive': return <><Box size={[w, 0.16, d]} at={[0, 0.08, 0]} color={steel} metal={0.9} look={look} /><Box size={[w * 0.7, 0.02, d * 0.6]} at={[0, 0.165, 0]} color="#1a2138" rough={0.7} /></>
    case 'wheel': return <><mesh position-y={0.2} rotation-z={Math.PI / 2}><cylinderGeometry args={[d / 2, d / 2, w, 36]} /><meshStandardMaterial color="#1a2036" roughness={0.85} emissive={look.glow} emissiveIntensity={look.strength} /></mesh><mesh position-y={0.2} rotation-z={Math.PI / 2}><cylinderGeometry args={[d / 4, d / 4, w * 1.05, 24]} /><meshStandardMaterial color={steel} metalness={0.9} roughness={0.3} /></mesh></>
  }
}

/** Corners are true arcs, so a corner of half the width gives a circle. */
function outline(w: number, h: number, r: number) {
  const s = new Shape()
  s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2)
  s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI)
  s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5)
  s.absarc(w / 2 - r, -h / 2 + r, r, Math.PI * 1.5, Math.PI * 2)
  return s
}
function Plate({ box: [x, y, w, h, corner], glass }: { box: NonNullable<Plan['cases']>[number]; glass?: boolean }) {
  const light = useTheme() === 'light'
  const shape = useMemo(() => outline(w * K, h * K, Math.min(corner, w / 2, h / 2) * K), [w, h, corner])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[(x + w / 2 - 160) * K, 0, (y + h / 2 - 160) * K]}>
      <extrudeGeometry args={[shape, { depth: glass ? 0.03 : 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 }]} />
      <meshStandardMaterial color={light ? '#8d97ad' : '#6b7690'} metalness={0.7} roughness={0.4} transparent={glass} opacity={glass ? 0.3 : 1} depthWrite={!glass} />
    </mesh>
  )
}

function Layer({ y, children }: { y: number; children: ReactNode }) {
  const ref = useLift(y)
  return <group ref={ref} position-y={y}>{children}</group>
}

function Model({ plan, explode = 0, selected, onSelect, bare, labels = true, only, side }: SceneProps & { plan: Plan; side: number }) {
  const c = useTokens(['violet', 'cyan', 'mint', 'amber'])
  const light = useTheme() === 'light'
  const [hover, setHover] = useState<string>()
  const layers = layersOf(plan).filter((l) => !(bare && (l.id === 'base' || l.id === 'lid')))
  const lift = (i: number) => (i - (layers.length - 1) / 2) * GAP * explode
  return (
    <group rotation-y={0.42}>
      {layers.map((layer, i) => (!only || only === layer.id) && (
        <Layer key={layer.id} y={layer.y - 0.3 + (only ? 0 : lift(i))}>
          {layer.id === 'base' && plan.cases!.map((box, k) => <Plate key={k} box={box} />)}
          {layer.id === 'lid' && plan.cases!.filter((box) => !hasScreen(plan, box)).map((box, k) => <Plate key={k} box={box} glass />)}
          {plan.parts.filter((part) => layerOf(part) === layer.id).map((part) => {
            const on = selected === part.id
            const handlers = pickable(part.id, onSelect)
            return (
              <group key={part.id} position={[(part.x - 160) * K, 0, (part.y - 160) * K]} {...handlers} onPointerOver={(e) => { handlers?.onPointerOver(e); setHover(part.id) }} onPointerOut={() => { handlers?.onPointerOut(); setHover(undefined) }}>
                <PartShape part={part} look={{ glow: on || hover === part.id ? c.violet : '#000', strength: on ? 0.8 : hover === part.id ? 0.3 : 0, light, amber: c.amber, mint: c.mint, cyan: c.cyan, violet: c.violet }} />
                {(on || hover === part.id) && <Label position={[0, 0.62, 0]} title={part.name} />}
              </group>
            )
          })}
          {labels && !only && layers.length > 1 && <Label beside={side} title={layer.name} visible={explode > 0.45} />}
        </Layer>
      ))}
    </group>
  )
}

/** Builds a model from the numbers behind a drawing, so any flat device can be opened up. Arrangement as drawn, thickness simplified. */
export default function Assembly({ plan, zoom = 1, ...props }: SceneProps) {
  const size = useMemo(() => {
    const boxes = [...plan!.parts.map((p) => [p.x - p.w / 2, p.y - p.h / 2, p.x + p.w / 2, p.y + p.h / 2]), ...(plan!.cases ?? []).map(([x, y, w, h]) => [x, y, x + w, y + h])]
    const left = Math.min(...boxes.map((b) => b[0])), top = Math.min(...boxes.map((b) => b[1])), right = Math.max(...boxes.map((b) => b[2])), bottom = Math.max(...boxes.map((b) => b[3]))
    return { w: (right - left) * K, d: (bottom - top) * K, z: ((top + bottom) / 2 - 160) * K, x: ((left + right) / 2 - 160) * K }
  }, [plan])
  const layers = layersOf(plan!).length
  const apart = props.only ? 0 : props.explode ?? 0
  const wide = Math.max(size.w, size.d * 0.72)
  const labelled = props.labels !== false && apart > 0.45
  const fit: [number, number] = [(wide * 1.2 + (labelled ? 2.6 : 0.7)) / zoom, (size.d * 0.82 + size.w * 0.12 + layers * GAP * apart * 0.72 + 0.9) / zoom]
  const seen = JSON.stringify([props.explode, props.selected, props.bare, props.labels, props.only, plan!.id])
  return (
    <Studio active={props.active} camera={[0, 5.2, 6.4]} fit={fit} shift={labelled ? 0.95 : 0} fov={28} refresh={seen}>
      <group position={[-size.x, 0, -size.z]}><Model {...props} plan={plan!} side={wide / 2 + 0.55} /></group>
    </Studio>
  )
}
