import { useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { domain, type Device, type Plan } from '@/content'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { Button, Segmented, Slider, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { layersOf } from '@/three/layers'
import s from '@/pages/device.module.css'

const jointControls = [
  { label: 'Base', min: -150, max: 150 }, { label: 'Shoulder', min: -70, max: 70 }, { label: 'Elbow', min: -120, max: 120 }, { label: 'Wrist', min: -100, max: 100 },
]
const poses: Record<string, number[]> = { rest: [25, 22, -78, -55, 0.8], reach: [-20, -42, -30, -40, 1], fold: [70, 45, -118, 80, 0.1] }

/** The device itself: turn it, come closer, open the case, pull the layers apart, choose a part. Without WebGL, a drawing does the same job. */
export function Viewer({ device, part, onPart, onExplain }: { device: Device; part?: string; onPart: (id?: string) => void; onExplain: (component: string) => void }) {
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
  const model = view === '3d' && !!scene
  const layers = scene === 'assembly' ? layersOf(plan) : []
  const picked = plan.parts.find((p) => p.id === part)
  const drawing = <DeviceArt device={plan} xray={shell || model ? 'on' : 'bare'} active={picked ? [picked.id] : undefined} onPick={onPart} />
  const swap = (next: boolean) => { setInside(next); setOnly(''); onPart(undefined) }
  return (
    <div className={`wrap ${s.explorer}`}>
      <div className={s.viewer}>
        <div className={s.stage} style={{ viewTransitionName: `device-${device.id}` }}>
          {model
            ? <Stage3D key={`${scene}-${plan.id}`} scene={scene} plan={plan} explode={explode} zoom={zoom} bare={!shell} labels={labels} only={only || undefined} joints={joints} selected={part} onSelect={onPart} label={`${plan.name} in 3D. Drag to turn, choose a part to identify it.`} fallback={drawing} />
            : <div className={s.drawing}>{drawing}</div>}
        </div>
        <div className={s.controls}>
          {inner && <Segmented label="What to open" value={inside ? 'inner' : 'whole'} onChange={(v) => swap(v === 'inner')} options={[{ value: 'whole', label: 'Whole device' }, { value: 'inner', label: inner.name }]} />}
          {scene && <Segmented label="View" value={view} onChange={setView} options={[{ value: '3d', label: 'Model' }, { value: 'drawing', label: 'Drawing' }]} />}
          {(scene !== 'robot' || !model) && plan === device && <Switch label="Case" checked={shell} onChange={setShell} />}
          {model && scene !== 'robot' && <Switch label="Labels" checked={labels} onChange={setLabels} />}
        </div>
        {model && (
          <div className={s.knobs}>
            {scene !== 'robot' && !only && <Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => `${Math.round(v * 100)}%`} onChange={setExplode} />}
            <Slider label="Come closer" value={zoom} min={1} max={2.6} step={0.05} show={(v) => `${v.toFixed(1)}×`} onChange={setZoom} />
            {layers.length > 2 && <label className={s.only}><span>Show</span><select value={only} onChange={(e) => setOnly(e.target.value)}><option value="">All layers</option>{layers.map((l) => <option key={l.id} value={l.id}>{l.name} only</option>)}</select></label>}
          </div>
        )}
        {model && scene === 'robot' && (
          <div className={s.joints}>
            {jointControls.map((j, i) => <Slider key={j.label} {...j} value={joints[i]} show={(v) => `${v}°`} onChange={(v) => setJoints(joints.with(i, v))} />)}
            <Slider label="Gripper" min={0} max={1} step={0.05} value={joints[4]} show={(v) => (v < 0.1 ? 'closed' : `${Math.round(v * 100)}% open`)} onChange={(v) => setJoints(joints.with(4, v))} />
            <div className={s.poses}>{Object.entries(poses).map(([name, pose]) => <Button key={name} onClick={() => setJoints(pose)}>{{ rest: 'Rest', reach: 'Reach', fold: 'Fold' }[name]}</Button>)}</div>
          </div>
        )}
        <p className="small muted">A simplified, general layout. Positions and sizes are typical, not those of one product.</p>
      </div>
      <div className={s.parts}>
        <h2>What is inside</h2>
        <ul>
          {plan.parts.map((p) => (
            <li key={p.id} data-open={p.id === part} data-tone={domain(p.domain).stratum}>
              <button type="button" aria-expanded={p.id === part} onClick={() => onPart(p.id)}>{p.name}</button>
              {p.id === part && (
                <div>
                  <p>{p.role}</p>
                  <p className={s.more}>
                    <button type="button" className="link small" onClick={() => onExplain(p.explains ?? p.id)}>Explain it fully<ArrowDown size={14} strokeWidth={1.75} aria-hidden /></button>
                    <Go to={`/explore/${p.domain}`} className="link small">{domain(p.domain).name}</Go>
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
