import { useLayoutEffect, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Object3D, type InstancedMesh, type MeshStandardMaterial } from 'three'
import { useMedia, useTheme, useTokens } from '@/lib/hooks'
import { Label, Studio, useLift } from './Studio'
import type { SceneProps } from './types'

/** A generic processor package. The die layout is illustrative, not a real product. */
const blocks: { x: number; z: number; w: number; d: number; tone: 'violet' | 'cyan' | 'amber' | 'text-3'; busy?: boolean }[] = [
  ...[0, 1, 2, 3].map((i) => ({ x: -0.44 + (i % 2) * 0.36, z: -0.36 + Math.floor(i / 2) * 0.36, w: 0.31, d: 0.31, tone: 'violet' as const, busy: true })),
  { x: 0.42, z: -0.18, w: 0.5, d: 0.67, tone: 'cyan', busy: true },
  { x: -0.26, z: 0.4, w: 0.67, d: 0.26, tone: 'text-3' },
  { x: 0.42, z: 0.4, w: 0.5, d: 0.26, tone: 'amber', busy: true },
]

function Contacts({ color }: { color: string }) {
  const ref = useRef<InstancedMesh>(null)
  const side = 17
  useLayoutEffect(() => {
    const dummy = new Object3D()
    for (let i = 0; i < side * side; i++) {
      dummy.position.set(((i % side) - (side - 1) / 2) * 0.165, 0, (Math.floor(i / side) - (side - 1) / 2) * 0.165)
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    }
    ref.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, side * side]}>
      <cylinderGeometry args={[0.045, 0.045, 0.05, 10]} />
      <meshStandardMaterial color={color} metalness={0.9} roughness={0.32} />
    </instancedMesh>
  )
}

function Package({ explode = 1 }: { explode?: number }) {
  const c = useTokens(['violet', 'cyan', 'amber', 'text-3'])
  const light = useTheme() === 'light'
  const lid = useLift(0.2 + explode * 1.85)
  const die = useLift(0.12 + explode * 0.82)
  const board = useLift(0)
  const pads = useLift(-0.1 - explode * 0.72)
  const glow = useRef<(MeshStandardMaterial | null)[]>([])
  useFrame(({ clock }) => {
    glow.current.forEach((m, i) => { if (m && blocks[i].busy) m.emissiveIntensity = 0.5 + 0.35 * Math.sin(clock.elapsedTime * 1.6 + i * 1.3) })
  })
  const apart = explode > 0.6
  return (
    <group rotation-y={0.62}>
      <group ref={lid} position-y={0.2}>
        <RoundedBox args={[2.2, 0.13, 2.2]} radius={0.05} smoothness={4}><meshStandardMaterial color={light ? '#c9cfdd' : '#aab3c8'} metalness={1} roughness={0.3} /></RoundedBox>
        <RoundedBox args={[2.72, 0.05, 2.72]} radius={0.024} position-y={-0.07}><meshStandardMaterial color={light ? '#b7bed0' : '#8f99b1'} metalness={1} roughness={0.42} /></RoundedBox>
        <Label beside={2.05} title="Heat spreader" detail="carries heat away" visible={apart} />
      </group>
      <group ref={die} position-y={0.12}>
        <mesh><boxGeometry args={[1.42, 0.06, 1.28]} /><meshStandardMaterial color="#161c33" metalness={0.7} roughness={0.25} /></mesh>
        {blocks.map((b, i) => (
          <mesh key={i} position={[b.x, 0.042, b.z]}>
            <boxGeometry args={[b.w, 0.026, b.d]} />
            <meshStandardMaterial ref={(m) => { glow.current[i] = m }} color={c[b.tone]} emissive={c[b.tone]} emissiveIntensity={b.busy ? 0.5 : 0.08} roughness={0.5} />
          </mesh>
        ))}
        <Label beside={2.05} title="Silicon die" detail="billions of switches" visible={apart} />
      </group>
      <group ref={board}>
        <RoundedBox args={[3, 0.12, 3]} radius={0.05} smoothness={3}><meshStandardMaterial color={light ? '#4a4390' : '#2b2a5c'} metalness={0.25} roughness={0.55} /></RoundedBox>
        {Array.from({ length: 20 }, (_, i) => {
          const along = (Math.floor(i / 4) - 2) * 0.42
          const [x, z] = [[along, 1.3], [along, -1.3], [1.3, along], [-1.3, along]][i % 4]
          return <mesh key={i} position={[x, 0.09, z]}><boxGeometry args={i % 4 < 2 ? [0.17, 0.07, 0.09] : [0.09, 0.07, 0.17]} /><meshStandardMaterial color="#c8a77a" metalness={0.4} roughness={0.5} /></mesh>
        })}
        <Label beside={2.05} title="Substrate" detail="fans out the wiring" visible={apart} />
      </group>
      <group ref={pads}>
        <Contacts color={c.amber} />
        <Label beside={2.05} title="Contacts" detail="power and data" visible={apart} />
      </group>
    </group>
  )
}

export default function Processor({ active, explode }: SceneProps) {
  // A narrow screen needs more of its width for the words.
  const narrow = useMedia('(max-width: 480px)')
  return <Studio active={active} camera={[0, 2.9, 6.9]} fit={[narrow ? 6.4 : 6, 5]} shift={narrow ? 0.95 : 0.55} target={[0, 0.45, 0]} fov={28} spin refresh={explode}><Package explode={explode} /></Studio>
}
