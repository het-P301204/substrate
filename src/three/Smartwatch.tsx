import { useMemo, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { useTheme, useTokens } from '@/lib/hooks'
import { Label, Studio, pickable, useLift, useRoundedShape } from './Studio'
import type { SceneProps } from './types'

function useFace(accent: string, second: string) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 440; canvas.height = 520
    const g = canvas.getContext('2d')!
    g.fillStyle = '#05070f'; g.fillRect(0, 0, 440, 520)
    g.translate(220, 250); g.lineCap = 'round'
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2
      const long = i % 5 === 0
      g.strokeStyle = long ? '#e8ecf5' : '#4b566f'; g.lineWidth = long ? 5 : 2
      g.beginPath(); g.moveTo(Math.sin(a) * 172, -Math.cos(a) * 172); g.lineTo(Math.sin(a) * (long ? 148 : 160), -Math.cos(a) * (long ? 148 : 160)); g.stroke()
    }
    const hand = (turn: number, length: number, width: number, colour: string) => {
      const a = turn * Math.PI * 2
      g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * length, -Math.cos(a) * length); g.stroke()
    }
    hand(10.15 / 12, 88, 13, '#f1f5f9'); hand(9 / 60, 134, 9, '#f1f5f9'); hand(34 / 60, 146, 4, accent)
    g.fillStyle = second; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill()
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 4
    return texture
  }, [accent, second])
}

function Layer({ y, children }: { y: number; children: ReactNode }) {
  const ref = useLift(y)
  return <group ref={ref} position-y={y}>{children}</group>
}

function Watch({ explode = 0, selected, onSelect, bare, labels = true }: SceneProps) {
  const c = useTokens(['violet', 'cyan', 'mint', 'amber'])
  const light = useTheme() === 'light'
  const face = useFace(c.violet, c.cyan)
  const ring = useRoundedShape(2.3, 2.7, 0.66, 0.16)
  const glass = useRoundedShape(2.0, 2.4, 0.56)
  const back = useRoundedShape(2.1, 2.5, 0.6)
  const metal = light ? '#a9b1c4' : '#8b95ad'
  const lit = (id: string, base = 0) => ({ emissive: selected === id ? c.violet : '#000', emissiveIntensity: selected === id ? 0.75 : base })
  const pick = (id: string) => pickable(id, onSelect)
  const apart = labels && explode > 0.45
  const flat: [number, number, number] = [-Math.PI / 2, 0, 0]
  return (
    <group rotation-y={0.5}>
      <Layer y={0.3 + explode * 1.55}>
        <group {...pick('display')}>
          <mesh rotation={flat}><extrudeGeometry args={[glass, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 20 }]} /><meshStandardMaterial color="#070a14" metalness={0.4} roughness={0.12} {...lit('display')} emissiveIntensity={selected === 'display' ? 0.3 : 0} /></mesh>
          <mesh rotation={flat} position-y={0.104}><planeGeometry args={[1.74, 2.06]} /><meshBasicMaterial map={face} toneMapped={false} /></mesh>
        </group>
        <Label beside={1.75} title="Display and touch" visible={apart} />
      </Layer>
      {!bare && <Layer y={-0.12 + explode * 0.62}>
        <mesh rotation={flat}><extrudeGeometry args={[ring, { depth: 0.38, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 24 }]} /><meshStandardMaterial color={metal} metalness={1} roughness={0.28} /></mesh>
        <mesh position={[1.22, 0.2, -0.45]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.13, 0.13, 0.16, 28]} /><meshStandardMaterial color={metal} metalness={1} roughness={0.35} /></mesh>
      </Layer>}
      <Layer y={0.13 + explode * 0.12}>
        <RoundedBox args={[1.72, 0.05, 1.1]} radius={0.02} position={[0, 0, -0.5]}><meshStandardMaterial color={light ? '#3f3a86' : '#2c2b60'} roughness={0.6} /></RoundedBox>
        <group {...pick('soc')}><RoundedBox args={[0.62, 0.1, 0.62]} radius={0.02} position={[-0.42, 0.07, -0.5]}><meshStandardMaterial color="#1a2036" roughness={0.4} metalness={0.4} {...lit('soc')} /></RoundedBox></group>
        <group {...pick('motion')}><RoundedBox args={[0.26, 0.08, 0.26]} radius={0.02} position={[0.32, 0.06, -0.78]}><meshStandardMaterial color="#c4ccdc" metalness={0.8} roughness={0.35} {...lit('motion')} /></RoundedBox></group>
        <group {...pick('radio')}><RoundedBox args={[0.4, 0.08, 0.28]} radius={0.02} position={[0.42, 0.06, -0.32]}><meshStandardMaterial color="#d3b27c" metalness={0.8} roughness={0.35} {...lit('radio')} /></RoundedBox></group>
        <Label beside={1.75} title="Main board" visible={apart} />
      </Layer>
      <Layer y={0.05 - explode * 0.5}>
        <group {...pick('battery')}><RoundedBox args={[1.2, 0.24, 0.86]} radius={0.06} position={[-0.22, 0, 0.5]}><meshStandardMaterial color="#39425c" metalness={0.5} roughness={0.5} {...lit('battery')} /></RoundedBox><mesh position={[0.32, 0.005, 0.5]}><boxGeometry args={[0.06, 0.245, 0.862]} /><meshStandardMaterial color={c.amber} /></mesh></group>
        <group {...pick('haptic')}><mesh position={[0.68, 0, 0.5]}><cylinderGeometry args={[0.19, 0.19, 0.18, 32]} /><meshStandardMaterial color="#b9c2d6" metalness={0.95} roughness={0.25} {...lit('haptic')} /></mesh></group>
        <Label beside={1.75} title="Battery" visible={apart} />
      </Layer>
      <Layer y={-0.2 - explode * 1.1}>
        {!bare && <mesh rotation={flat}><extrudeGeometry args={[back, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 20 }]} /><meshStandardMaterial color={light ? '#7d869c' : '#4a556f'} metalness={0.8} roughness={0.4} /></mesh>}
        <group {...pick('heart')}>
          <mesh position-y={0.11}><cylinderGeometry args={[0.52, 0.56, 0.06, 48]} /><meshStandardMaterial color="#10162a" roughness={0.15} metalness={0.5} {...lit('heart')} /></mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.571) * 0.27, 0.15, Math.sin(i * 1.571) * 0.27]}><cylinderGeometry args={[0.07, 0.07, 0.02, 20]} /><meshStandardMaterial color={c.mint} emissive={c.mint} emissiveIntensity={1} /></mesh>)}
        </group>
        <Label beside={1.75} title="Optical heart sensor" visible={apart} />
      </Layer>
    </group>
  )
}

export default function Smartwatch({ zoom = 1, ...props }: SceneProps) {
  return <Studio active={props.active} camera={[0, 3.6, 7.4]} fit={[5.7 / zoom, 5 / zoom]} shift={0.95} fov={28} refresh={[props.explode, props.selected, props.bare, props.labels]}><Watch {...props} /></Studio>
}
