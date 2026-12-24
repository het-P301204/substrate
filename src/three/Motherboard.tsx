import { useState, type ReactNode } from 'react'
import { QuadraticBezierLine, RoundedBox } from '@react-three/drei'
import { boardParts } from '@/labs/boardParts'
import { useTheme, useTokens } from '@/lib/hooks'
import { Label, Studio, pickable } from './Studio'
import type { SceneProps } from './types'

type Vec = [number, number, number]
const find = (id: string) => boardParts.find((p) => p.id === id)!

function Board({ selected, onSelect }: SceneProps) {
  const c = useTokens(['violet', 'cyan', 'amber', 'mint'])
  const light = useTheme() === 'light'
  const [hover, setHover] = useState<string>()
  const partner = selected ? find(selected).talksTo : []

  const mat = (id: string, color: string, metal = 0.3) => (
    <meshStandardMaterial color={color} metalness={metal} roughness={0.42}
      emissive={selected === id ? c.violet : partner.includes(id) ? c.cyan : hover === id ? c.violet : '#000'}
      emissiveIntensity={selected === id ? 0.75 : partner.includes(id) ? 0.2 : hover === id ? 0.3 : 0} />
  )
  const box = (id: string, size: Vec, position: Vec, color: string, metal?: number, key?: string | number) => (
    <RoundedBox key={key} args={size} radius={Math.min(...size) * 0.18} position={position}>{mat(id, color, metal)}</RoundedBox>
  )
  const part = (id: string, children: ReactNode) => {
    const [x, z] = find(id).at
    const handlers = pickable(id, onSelect)
    return (
      <group position={[x, 0.08, z]} {...handlers} onPointerOver={(e) => { handlers?.onPointerOver(e); setHover(id) }} onPointerOut={() => { handlers?.onPointerOut(); setHover(undefined) }}>
        {children}
      </group>
    )
  }
  const dark = '#232b45', pale = '#aeb7ca'
  return (
    <group rotation-y={-0.25}>
      <RoundedBox args={[10, 0.14, 8]} radius={0.06}><meshStandardMaterial color={light ? '#39357a' : '#191b40'} roughness={0.65} metalness={0.2} /></RoundedBox>
      {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-0.7 + i * 0.13, 0.075, -0.1 + (i % 3) * 0.1]}><boxGeometry args={[0.025, 0.005, 1.7 + (i % 4) * 0.35]} /><meshStandardMaterial color={c.amber} metalness={0.8} roughness={0.4} /></mesh>)}
      {Array.from({ length: 34 }, (_, i) => <mesh key={i} position={[-4.4 + ((i * 2.37) % 8.8), 0.11, 3.1 - ((i * 1.31) % 1.2) + (i % 2 ? 0 : 0.35)]}><boxGeometry args={[0.13, 0.07, 0.08]} /><meshStandardMaterial color="#b79a6c" metalness={0.4} /></mesh>)}
      {part('cpu', <>{box('cpu', [1.9, 0.14, 1.9], [0, 0.05, 0], pale, 0.8)}{box('cpu', [1.35, 0.14, 1.35], [0, 0.17, 0], '#c9d0de', 1)}</>)}
      {part('ram', [0, 1, 2, 3].map((i) => <group key={i}>{box('ram', [0.13, 0.16, 3.1], [i * 0.33 - 0.5, 0.06, 0], dark)}{i % 2 === 1 && box('ram', [0.06, 0.8, 2.9], [i * 0.33 - 0.5, 0.48, 0], '#4a5da0', 0.4)}</group>))}
      {part('vrm', <>{box('vrm', [0.5, 0.62, 2.5], [0, 0.3, 0], '#7d88a3', 0.9)}{[0, 1, 2, 3, 4, 5].map((i) => box('vrm', [0.56, 0.05, 2.5], [0, 0.12 + i * 0.1, 0], '#5b6680', 0.9, i))}{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.55, 0.16, -1 + i * 0.5]}><cylinderGeometry args={[0.13, 0.13, 0.32, 20]} />{mat('vrm', pale, 0.9)}</mesh>)}</>)}
      {part('ssd', <>{box('ssd', [2.6, 0.07, 0.62], [0, 0.08, 0], '#2b6b62')}{[-0.8, 0, 0.8].map((x) => box('ssd', [0.55, 0.07, 0.42], [x, 0.14, 0], '#11172a', 0.3, x))}</>)}
      {part('gpu', <>{box('gpu', [4.2, 0.26, 0.24], [0, 0.12, 0], '#0f1426')}{box('gpu', [4.2, 0.2, 0.24], [0, 0.1, 0.95], dark)}</>)}
      {part('chipset', <>{box('chipset', [1.25, 0.3, 1.25], [0, 0.14, 0], '#69748f', 0.9)}{[0, 1, 2, 3].map((i) => box('chipset', [1.25, 0.12, 0.08], [0, 0.32, -0.42 + i * 0.28], '#8b95ad', 0.9, i))}</>)}
      {part('io', [-1.3, -0.65, 0, 0.6, 1.2].map((z, i) => box('io', [0.95, [0.75, 0.55, 0.9, 0.55, 0.7][i], 0.5], [0, [0.36, 0.26, 0.44, 0.26, 0.34][i], z], pale, 0.95, z)))}
      {part('power', <>{box('power', [0.4, 0.5, 1.7], [0, 0.24, 0], '#d9dde8', 0.1)}</>)}
      {part('sata', [-0.5, 0, 0.5].map((z) => box('sata', [0.62, 0.32, 0.36], [0, 0.15, z], dark, 0.3, z)))}
      {part('battery', <mesh position-y={0.09}><cylinderGeometry args={[0.36, 0.36, 0.12, 40]} />{mat('battery', '#cfd5e2', 1)}</mesh>)}
      {selected && partner.map((id) => {
        const [x1, z1] = find(selected).at, [x2, z2] = find(id).at
        return <QuadraticBezierLine key={id} start={[x1, 0.6, z1]} mid={[(x1 + x2) / 2, 1.7, (z1 + z2) / 2]} end={[x2, 0.6, z2]} color={c.cyan} lineWidth={2.2} />
      })}
      {(selected ? [selected, ...partner] : hover ? [hover] : []).map((id) => <Label key={id} position={[find(id).at[0], 1.35, find(id).at[1]]} title={find(id).name} minor={!!selected && id !== selected} />)}
    </group>
  )
}

export default function Motherboard(props: SceneProps) {
  return <Studio active={props.active} camera={[0, 9.6, 10.2]} fit={[12.4, 9]} fov={30} refresh={props.selected}><Board {...props} /></Studio>
}
