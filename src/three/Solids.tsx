import { useState } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useTheme, useTokens } from '@/lib/hooks'
import { finishes } from './finishes'
import { Label, Studio, pickable, useLift } from './Studio'
import type { Body3D, SceneProps, Solid } from './types'


function Shape({ x, glow, strength, faded }: { x: Solid; glow: string; strength: number; faded: boolean }) {
  const c = useTokens(['violet', 'cyan', 'amber', 'mint', 'rose']) as Record<string, string>
  const [dark, light, metal, rough] = finishes[x.finish], raw = useTheme() === 'light' ? light : dark, see = x.clear || faded
  // A solid and a see-through material are compiled differently, so the change needs a new one.
  const material = <meshStandardMaterial key={String(see)} color={c[raw] ?? raw} metalness={metal} roughness={rough} emissive={glow} emissiveIntensity={strength} transparent={see} opacity={faded ? 0.16 : x.clear ? 0.3 : 1} depthWrite={!see} />
  const turn: [number, number, number] = x.along === 'x' ? [0, 0, Math.PI / 2] : x.along === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  const [a, b, d] = x.size
  if (x.shape === 'box') return <RoundedBox args={[a, b, d]} radius={Math.min(a, b, d) * 0.12} position={x.at}>{material}</RoundedBox>
  if (x.shape === 'ball') return <mesh position={x.at}><sphereGeometry args={[a, 32, 20]} />{material}</mesh>
  if (x.shape === 'ring') return <mesh position={x.at} rotation={x.along === 'x' ? [0, Math.PI / 2, 0] : x.along === 'z' ? [0, 0, 0] : [Math.PI / 2, 0, 0]}><torusGeometry args={[a, b, 12, 44]} />{material}</mesh>
  return <mesh position={x.at} rotation={turn}><cylinderGeometry args={[a, a, b, 40]} />{material}</mesh>
}
function Layer({ y, children }: { y: number; children: React.ReactNode }) { const ref = useLift(y); return <group ref={ref} position-y={y}>{children}</group> }

function Model({ body, explode = 0, selected, onSelect, names = {}, only, labels = true }: Omit<SceneProps, 'active'> & { body: Body3D }) {
  const c = useTokens(['violet'])
  const [hover, setHover] = useState<string>()
  const count = body.layers?.length ?? 1, gap = (body.gap ?? 0.9) * explode
  const shown = selected ?? hover, first = shown ? body.solids.filter((x) => x.part === shown) : []
  const high = first.length ? first.reduce((a, b) => (b.at[1] + (b.size[1] ?? 0) / 2 > a.at[1] + (a.size[1] ?? 0) / 2 ? b : a)) : undefined
  return (
    <group rotation-y={body.turn ?? 0.5}>
      {Array.from({ length: count }, (_, n) => (
        <Layer key={n} y={(n - (count - 1) / 2) * gap}>
          {body.solids.filter((x) => (x.layer ?? 0) === n).map((x, i) => {
            const handlers = pickable(x.part, onSelect), on = selected === x.part
            return <group key={i} {...handlers} onPointerOver={(e) => { handlers?.onPointerOver(e); setHover(x.part) }} onPointerOut={() => { handlers?.onPointerOut(); setHover(undefined) }}><Shape x={x} glow={on || hover === x.part ? c.violet : '#000'} strength={on ? 0.75 : hover === x.part ? 0.25 : 0} faded={!!only && body.layers?.[n] !== only} /></group>
          })}
          {high && (high.layer ?? 0) === n && labels && <Label position={[high.at[0], high.at[1] + (high.shape === 'box' ? high.size[1] / 2 : high.shape === 'disc' && !high.along ? high.size[1] / 2 : high.size[0]) + 0.28, high.at[2]]} title={names[shown!] ?? shown!} />}
          {body.layers && labels && !shown && <Label beside={body.fit[0] / 2 - 0.75} title={body.layers[n]} visible={explode > 0.45} minor />}
        </Layer>
      ))}
    </group>
  )
}

/** A model made of a few plain bodies, described as data. Sizes are chosen to be readable, not to scale. */
export default function Solids({ active, zoom = 1, body, ...props }: SceneProps) {
  const b = body!, tall = (b.gap ?? 0.9) * ((b.layers?.length ?? 1) - 1) * (props.explode ?? 0)
  return <Studio active={active} camera={[0, 4.6, 7]} fit={[(b.fit[0] + (b.layers ? 1.4 : 0)) / zoom, (b.fit[1] + tall * 0.85) / zoom]} shift={b.layers && props.labels !== false ? 0.5 : 0} fov={28} refresh={[props.explode, props.selected, props.only, props.labels, b.id]}><Model {...props} body={b} /></Studio>
}
