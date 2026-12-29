import { useContext, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Html, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Color, Object3D, type Group, type InstancedMesh } from 'three'
import { domains, domainsIn, relations, strata, subjectsIn, type DomainId, type StratumId } from '@/content'
import { useReducedMotion, useTokens } from '@/lib/hooks'
import s from './universe.module.css'
import { Overlay, Studio, pickable } from './Studio'
import type { SceneProps } from './types'

const toneToken = { matter: 'amber', logic: 'violet', code: 'blue', connection: 'cyan', machines: 'mint' } as const satisfies Record<StratumId, string>
type Point = [number, number, number]

/** Strata are stacked rings; each domain sits on its ring, with its subjects in orbit. */
const place = new Map<DomainId, Point>(
  strata.flatMap((layer, level) => {
    const members = domainsIn(layer.id)
    const radius = members.length > 1 ? [1.7, 1.45, 1.95, 2.35, 2.5][level] : 0
    return members.map((d, i) => {
      const angle = (i / members.length) * Math.PI * 2 + level * 0.8
      return [d.id, [Math.cos(angle) * radius, (level - 2) * 0.95, Math.sin(angle) * radius] as Point] as const
    })
  }),
)
const orbiting = domains.flatMap((d) => subjectsIn(d.id).map((_, i, all) => ({ id: d.id, angle: (i / all.length) * Math.PI * 2, tilt: i % 2 ? 0.5 : -0.35 })))

function Subjects({ focus }: { focus?: string }) {
  const c = useTokens(['amber', 'violet', 'blue', 'cyan', 'mint'])
  const ref = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])
  useLayoutEffect(() => {
    orbiting.forEach((o, i) => ref.current!.setColorAt(i, new Color(c[toneToken[domains.find((d) => d.id === o.id)!.stratum]])))
    ref.current!.instanceColor!.needsUpdate = true
  }, [c])
  useFrame(({ clock }) => {
    orbiting.forEach((o, i) => {
      const [x, y, z] = place.get(o.id)!
      const a = o.angle + clock.elapsedTime * 0.25
      const r = focus === o.id ? 0.4 : 0.27
      dummy.position.set(x + Math.cos(a) * r, y + Math.sin(a) * r * o.tilt, z + Math.sin(a) * r)
      dummy.scale.setScalar(focus === o.id ? 1.5 : 1)
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[undefined, undefined, orbiting.length]} frustumCulled={false}><sphereGeometry args={[0.022, 8, 8]} /><meshBasicMaterial /></instancedMesh>
}

function Galaxy({ selected, onSelect, known = [], active }: SceneProps) {
  const c = useTokens(['amber', 'violet', 'blue', 'cyan', 'mint', 'text-3', 'text'])
  const reduced = useReducedMotion(), overlay = useContext(Overlay)
  const [hover, setHover] = useState<string>()
  const focus = selected ?? hover
  const group = useRef<Group>(null)
  useFrame((_, delta) => { if (group.current && active && !reduced && !focus) group.current.rotation.y += delta * 0.045 })
  const linked = new Set(relations.filter((r) => r.from === focus || r.to === focus).flatMap((r) => [r.from, r.to]))
  return (
    <group ref={group} rotation-y={0.4}>
      {strata.map((layer, level) => (
        <mesh key={layer.id} rotation-x={Math.PI / 2} position-y={(level - 2) * 0.95}>
          <torusGeometry args={[[1.7, 1.45, 1.95, 2.35, 2.5][level], 0.005, 6, 96]} />
          <meshBasicMaterial color={c[toneToken[layer.id]]} transparent opacity={0.4} />
        </mesh>
      ))}
      {relations.map((r) => {
        const lit = r.from === focus || r.to === focus
        return <Line key={r.from + r.to} points={[place.get(r.from)!, place.get(r.to)!]} color={lit ? c.violet : c['text-3']} lineWidth={lit ? 2 : 1} transparent opacity={lit ? 1 : focus ? 0.08 : 0.26} />
      })}
      <Subjects focus={focus} />
      {domains.map((d) => {
        const color = c[toneToken[d.stratum]]
        const lit = d.id === focus
        const dim = !!focus && !lit && !linked.has(d.id)
        const handlers = pickable(d.id, onSelect)
        return (
          <group key={d.id} position={place.get(d.id)}>
            <mesh scale={lit ? 1.5 : 1} {...handlers}
              onPointerOver={(e) => { handlers?.onPointerOver(e); setHover(d.id) }} onPointerOut={() => { handlers?.onPointerOut(); setHover(undefined) }}>
              <sphereGeometry args={[known.includes(d.id) ? 0.135 : 0.1, 24, 24]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={known.includes(d.id) ? 0.75 : 0.25} transparent opacity={dim ? 0.3 : 1} roughness={0.4} />
            </mesh>
            <Html portal={overlay as RefObject<HTMLElement>} center position={[0, 0.27, 0]} zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
              <span className={s.name} data-lit={lit || linked.has(d.id)} data-dim={dim}>{d.name}</span>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

export default function Universe(props: SceneProps) {
  return <Studio active={props.active} camera={[0, 1.9, 9.4]} fit={[7, 5.6]} fov={30} refresh={[props.selected, props.known]}><Galaxy {...props} /></Studio>
}
