import { useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Group } from 'three'
import { useReducedMotion, useTheme, useTokens } from '@/lib/hooks'
import { Studio, pickable } from './Studio'
import type { SceneProps } from './types'

const rad = MathUtils.degToRad

function Joint({ size, color, glow, depth = 0.62 }: { size: number; color: string; glow: { emissive: string; emissiveIntensity: number }; depth?: number }) {
  return (
    <group rotation-x={Math.PI / 2}>
      <mesh><cylinderGeometry args={[size, size, depth, 40]} /><meshStandardMaterial color={color} metalness={0.7} roughness={0.35} {...glow} /></mesh>
      <mesh><cylinderGeometry args={[size * 0.55, size * 0.55, depth + 0.05, 32]} /><meshStandardMaterial color="#1b2238" metalness={0.6} roughness={0.4} /></mesh>
    </group>
  )
}

/** Joint order: base turn, shoulder, elbow, wrist, gripper opening. */
function Arm({ joints = [0, 0, 0, 0, 0.5], selected, onSelect }: SceneProps) {
  const c = useTokens(['violet', 'cyan', 'mint'])
  const light = useTheme() === 'light'
  const reduced = useReducedMotion()
  const base = useRef<Group>(null), shoulder = useRef<Group>(null), elbow = useRef<Group>(null), wrist = useRef<Group>(null), left = useRef<Group>(null), right = useRef<Group>(null)
  useFrame((_, delta) => {
    const ease = (from: number, to: number) => (reduced ? to : MathUtils.damp(from, to, 7, Math.min(delta, 0.05)))
    base.current!.rotation.y = ease(base.current!.rotation.y, rad(joints[0]))
    shoulder.current!.rotation.z = ease(shoulder.current!.rotation.z, rad(joints[1]))
    elbow.current!.rotation.z = ease(elbow.current!.rotation.z, rad(joints[2]))
    wrist.current!.rotation.z = ease(wrist.current!.rotation.z, rad(joints[3]))
    const gap = 0.07 + joints[4] * 0.17
    left.current!.position.z = ease(left.current!.position.z, gap)
    right.current!.position.z = ease(right.current!.position.z, -gap)
  })
  const shell = light ? '#e4e7f0' : '#ccd3e2'
  const dark = '#5a6580'
  const lit = (id: string) => ({ emissive: selected === id ? c.violet : '#000', emissiveIntensity: selected === id ? 0.8 : 0 })
  const pick = (id: string) => pickable(id, onSelect)
  return (
    <group position-y={-1.75}>
      <mesh position-y={-0.03} rotation-x={-Math.PI / 2}><ringGeometry args={[1.5, 1.52, 80]} /><meshBasicMaterial color={c.violet} transparent opacity={0.5} /></mesh>
      <RoundedBox args={[1.5, 0.42, 1.3]} radius={0.08} position-y={0.21}><meshStandardMaterial color={dark} metalness={0.5} roughness={0.5} /></RoundedBox>
      <group {...pick('controller')}><RoundedBox args={[0.5, 0.2, 0.06]} radius={0.02} position={[-0.32, 0.22, 0.66]}><meshStandardMaterial color="#1b2238" {...lit('controller')} /></RoundedBox><mesh position={[-0.46, 0.22, 0.7]}><sphereGeometry args={[0.025, 12, 12]} /><meshBasicMaterial color={c.mint} /></mesh></group>
      <group {...pick('power')}><RoundedBox args={[0.4, 0.2, 0.06]} radius={0.02} position={[0.36, 0.22, 0.66]}><meshStandardMaterial color="#8b95ad" metalness={0.8} roughness={0.35} {...lit('power')} /></RoundedBox></group>
      <group ref={base} position-y={0.42}>
        <mesh position-y={0.12}><cylinderGeometry args={[0.46, 0.54, 0.26, 48]} /><meshStandardMaterial color={shell} metalness={0.3} roughness={0.4} /></mesh>
        <group ref={shoulder} position-y={0.46}>
          <group {...pick('shoulder')}><Joint size={0.32} depth={0.76} color="#99a4bd" glow={lit('shoulder')} /></group>
          <group {...pick('encoder')}><mesh position={[0, 0, 0.42]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.13, 0.13, 0.08, 24]} /><meshStandardMaterial color={c.cyan} emissive={selected === 'encoder' ? c.violet : c.cyan} emissiveIntensity={selected === 'encoder' ? 1 : 0.35} /></mesh></group>
          <RoundedBox args={[0.4, 1.3, 0.44]} radius={0.12} smoothness={4} position-y={0.8}><meshStandardMaterial color={shell} metalness={0.3} roughness={0.4} /></RoundedBox>
          <group ref={elbow} position-y={1.55}>
            <group {...pick('elbow')}><Joint size={0.26} color="#99a4bd" glow={lit('elbow')} /></group>
            <RoundedBox args={[0.32, 1.1, 0.34]} radius={0.1} smoothness={4} position-y={0.68}><meshStandardMaterial color={shell} metalness={0.3} roughness={0.4} /></RoundedBox>
            <group ref={wrist} position-y={1.32}>
              <group {...pick('wrist')}><Joint size={0.19} depth={0.5} color="#99a4bd" glow={lit('wrist')} /></group>
              <group {...pick('gripper')}>
                <RoundedBox args={[0.24, 0.16, 0.6]} radius={0.04} position-y={0.27}><meshStandardMaterial color={dark} metalness={0.6} roughness={0.4} {...lit('gripper')} /></RoundedBox>
                <group ref={left}><RoundedBox args={[0.14, 0.4, 0.06]} radius={0.02} position-y={0.52}><meshStandardMaterial color={shell} {...lit('gripper')} /></RoundedBox></group>
                <group ref={right}><RoundedBox args={[0.14, 0.4, 0.06]} radius={0.02} position-y={0.52}><meshStandardMaterial color={shell} {...lit('gripper')} /></RoundedBox></group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}

export default function RobotArm(props: SceneProps) {
  const zoom = props.zoom ?? 1
  return <Studio active={props.active} camera={[3.4, 2, 7]} fit={[5.6 / zoom, 5.4 / zoom]} target={[0, 0.2, 0]} fov={30} refresh={[props.joints, props.selected]}><Arm {...props} /></Studio>
}
