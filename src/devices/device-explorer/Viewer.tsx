import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { domain, type Device, type Plan } from '@/content'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { Button, Segmented, Slider, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { useMedia, useTokens } from '@/lib/hooks'
import Crosshair from '@/reactbits/Crosshair/Crosshair'
import { layersOf } from '@/three/layers'
import { Callouts } from './Callouts'
import { EvidenceBadge } from './EvidenceBadge'
import s from './viewer.module.css'

const jointControls = [
  { label: 'Base', min: -150, max: 150 }, { label: 'Shoulder', min: -70, max: 70 }, { label: 'Elbow', min: -120, max: 120 }, { label: 'Wrist', min: -100, max: 100 },
]
const poses: Record<string, number[]> = { rest: [25, 22, -78, -55, 0.8], reach: [-20, -42, -30, -40, 1], fold: [70, 45, -118, 80, 0.1] }

/** The flat drawing, with names at its sides. A mouse gets the lines of a drawing board, by Crosshair of React Bits. */
function Sheet({ plan, bare, part, onPart }: { plan: Plan; bare: boolean; part?: string; onPart: (id?: string) => void }) {
  const box = useRef<HTMLDivElement>(null), fine = useMedia('(hover: hover) and (pointer: fine)'), c = useTokens(['cyan'])
  return (
    <div ref={box} className={s.sheet}>
      <div><DeviceArt device={plan} xray={bare ? 'bare' : 'on'} active={part ? [part] : undefined} onPick={onPart} /><Callouts plan={plan} active={part} count={8} /></div>
      {fine && <Crosshair containerRef={box} color={c.cyan} thickness={1} opacity={0.4} gap={14} fade={0.7} smoothing={0.2} showCoordinates={false} targetSelector='[role="button"]' clickPulse={false} />}
    </div>
  )
}

/** The device itself as the first shot: turn it, come closer, open the case, pull the layers apart, choose a part. Without WebGL, a drawing does the same job. `children` is the title. */
export function Viewer({ device, part, onPart, onExplain, children }: { device: Device; part?: string; onPart: (id?: string) => void; onExplain: (component: string) => void; children: ReactNode }) {
  const inner = device.inner
  const [inside, setInside] = useState(() => !!inner && !device.parts.some((p) => p.id === part) && inner.parts.some((p) => p.id === part))
  const plan: Plan = inside && inner ? inner : device
  const scene = !hasWebGL() ? undefined : plan === device && device.scene ? device.scene : plan.cases || plan === inner ? 'assembly' as const : undefined
  const [view, setView] = useState<'3d' | 'drawing'>('3d')
  const [explode, setExplode] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [shell, setShell] = useState(true)
  const [labels, setLabels] = useState(true)
  const [only, setOnly] = useState('')
  const [joints, setJoints] = useState(poses.rest)
  const list = useRef<HTMLUListElement>(null)
  const model = view === '3d' && !!scene
  const layers = scene === 'assembly' ? layersOf(plan) : []
  const picked = plan.parts.find((p) => p.id === part)
  const swap = (next: boolean) => { setInside(next); setOnly(''); onPart(undefined) }
  // A part chosen in the model is brought into view in the list, without moving the page.
  useEffect(() => {
    const box = list.current, row = box?.querySelector<HTMLElement>('[data-open="true"]')
    if (!box || !row || box.scrollHeight <= box.clientHeight) return
    const a = box.getBoundingClientRect(), b = row.getBoundingClientRect()
    if (b.top < a.top || b.bottom > a.bottom) box.scrollBy({ top: b.top - a.top - 40 })
  }, [picked])
  return (
    <section className={s.shot} aria-label={`${device.name}, taken apart`}>
      <div className={s.title}>{children}</div>
      <div className={s.canvas} data-sheet={!model} style={{ viewTransitionName: `device-${device.id}` }}>
        {model
          ? <Stage3D key={`${scene}-${plan.id}`} scene={scene} plan={plan} explode={explode} zoom={zoom} bare={!shell} labels={labels} only={only || undefined} joints={joints} selected={part} onSelect={onPart} label={`${plan.name} in 3D. Drag to turn, choose a part to identify it.`} fallback={<DeviceArt device={plan} xray="on" active={picked ? [picked.id] : undefined} onPick={onPart} />} />
          : <Sheet key={plan.id} plan={plan} bare={!shell} part={picked?.id} onPart={onPart} />}
      </div>
      {inner && <div className={s.which}><Segmented label="What to open" value={inside ? 'inner' : 'whole'} onChange={(v) => swap(v === 'inner')} options={[{ value: 'whole', label: 'Whole device' }, { value: 'inner', label: inner.name }]} /></div>}
      <div className={s.console} data-glass="floating">
        <div className={s.controls}>
          {scene && <Segmented label="View" value={view} onChange={setView} options={[{ value: '3d', label: 'Model' }, { value: 'drawing', label: 'Drawing' }]} />}
          {(scene !== 'robot' || !model) && plan === device && <Switch label="Case" checked={shell} onChange={setShell} />}
          {model && scene !== 'robot' && <Switch label="Labels" checked={labels} onChange={setLabels} />}
          {model && scene !== 'robot' && !only && <Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => `${Math.round(v * 100)}%`} onChange={setExplode} />}
          {model && <Slider label="Come closer" value={zoom} min={1} max={2.6} step={0.05} show={(v) => `${v.toFixed(1)}×`} onChange={setZoom} />}
          {model && layers.length > 2 && <label className={s.only}><span>Show</span><select value={only} onChange={(e) => setOnly(e.target.value)}><option value="">All layers</option>{layers.map((l) => <option key={l.id} value={l.id}>{l.name} only</option>)}</select></label>}
        </div>
        {model && scene === 'robot' && (
          <div className={s.joints}>
            {jointControls.map((j, i) => <Slider key={j.label} {...j} value={joints[i]} show={(v) => `${v}°`} onChange={(v) => setJoints(joints.with(i, v))} />)}
            <Slider label="Gripper" min={0} max={1} step={0.05} value={joints[4]} show={(v) => (v < 0.1 ? 'closed' : `${Math.round(v * 100)}% open`)} onChange={(v) => setJoints(joints.with(4, v))} />
            <div className={s.poses}>{Object.entries(poses).map(([name, pose]) => <Button key={name} onClick={() => setJoints(pose)}>{{ rest: 'Rest', reach: 'Reach', fold: 'Fold' }[name]}</Button>)}</div>
          </div>
        )}
        <p className={s.note}><EvidenceBadge is="representative" />A simplified, general layout. Positions and sizes are typical, not those of one product.</p>
      </div>
      <div className={s.parts}>
        <h2>What is inside</h2>
        <ul ref={list}>
          {plan.parts.map((p) => (
            <li key={p.id} data-open={p.id === part} data-tone={domain(p.domain).stratum}>
              <button type="button" aria-expanded={p.id === part} onClick={() => onPart(p.id)}><i aria-hidden />{p.name}</button>
              {p.id === part && (
                <div>
                  <p>{p.role}</p>
                  <p className={s.more}>
                    <button type="button" className="link small" onClick={() => onExplain(p.explains ?? p.id)}>Explain it fully<ArrowDown size={14} strokeWidth={1.75} aria-hidden /></button>
                    <Go to={`/learn/${p.domain}`} className="link small">{domain(p.domain).name}</Go>
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
