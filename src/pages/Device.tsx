import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { devices, domain, getDevice, type Device, type DomainId } from '@/content'
import { usePage } from '@/lib/hooks'
import { ScrollStory } from '@/components/diagrams/ScrollStory'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { Status } from '@/components/ui/blocks'
import { Button, Segmented, Slider } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './device.module.css'

const jointControls = [
  { label: 'Base', min: -150, max: 150 }, { label: 'Shoulder', min: -70, max: 70 }, { label: 'Elbow', min: -120, max: 120 }, { label: 'Wrist', min: -100, max: 100 },
]
const poses: Record<string, number[]> = { rest: [25, 22, -78, -55, 0.8], reach: [-20, -42, -30, -40, 1], fold: [70, 45, -118, 80, 0.1] }

function Viewer({ device, part, onPart }: { device: Device; part?: string; onPart: (id: string) => void }) {
  const scene = hasWebGL() ? device.scene : undefined
  const [view, setView] = useState<'3d' | 'drawing'>(scene ? '3d' : 'drawing')
  const [explode, setExplode] = useState(1)
  const [joints, setJoints] = useState(poses.rest)
  const drawing = <DeviceArt device={device} xray="on" active={part ? [part] : undefined} onPick={onPart} />
  return (
    <div className={s.viewer}>
      <div className={s.stage} style={{ viewTransitionName: `device-${device.id}` }}>
        {view === '3d' && scene
          ? <Stage3D key={scene} scene={scene} explode={explode} joints={joints} selected={part} onSelect={onPart} label={`${device.name} in 3D. Drag to turn, choose a part to identify it.`} fallback={drawing} />
          : <div className={s.drawing}>{drawing}</div>}
      </div>
      <div className={s.controls}>
        {scene && <Segmented label="View" value={view} onChange={setView} options={[{ value: '3d', label: 'Model' }, { value: 'drawing', label: 'Drawing' }]} />}
        {device.scene === 'smartwatch' && view === '3d' && <div className={s.explode}><Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => `${Math.round(v * 100)}%`} onChange={setExplode} /></div>}
        {!device.scene && <><Status>Prototype view</Status><span className="small muted">A drawing you can explore. The exploded 3D view comes in Phase 2.</span></>}
      </div>
      {device.scene === 'robot' && view === '3d' && (
        <div className={s.joints}>
          {jointControls.map((j, i) => <Slider key={j.label} {...j} value={joints[i]} show={(v) => `${v}°`} onChange={(v) => setJoints(joints.with(i, v))} />)}
          <Slider label="Gripper" min={0} max={1} step={0.05} value={joints[4]} show={(v) => (v < 0.1 ? 'closed' : `${Math.round(v * 100)}% open`)} onChange={(v) => setJoints(joints.with(4, v))} />
          <div className={s.poses}>{Object.entries(poses).map(([name, pose]) => <Button key={name} onClick={() => setJoints(pose)}>{{ rest: 'Rest', reach: 'Reach', fold: 'Fold' }[name]}</Button>)}</div>
        </div>
      )}
    </div>
  )
}

function Page({ device }: { device: Device }) {
  usePage(device.name, [{ label: 'How things work', to: '/how-things-work' }, { label: device.name }], { href: `/how-things-work/${device.id}`, title: device.name, type: 'device' }, 'machines')
  const [params, setParams] = useSearchParams()
  const part = device.parts.find((p) => p.id === params.get('part'))
  const pick = (id: string) => setParams(id === part?.id ? {} : { part: id }, { replace: true, preventScrollReset: true })
  const subjects = [...new Set(device.parts.map((p) => p.domain))] as DomainId[]
  const next = devices[(devices.indexOf(device) + 1) % devices.length]
  return (
    <>
      <header className={`wrap ${s.head}`}>
        <h1>{device.question}</h1>
        <p className="lead">{device.summary}</p>
      </header>
      <div className={`wrap ${s.explorer}`}>
        <Viewer device={device} part={part?.id} onPart={pick} />
        <div className={s.parts}>
          <h2>What is inside</h2>
          <ul>
            {device.parts.map((p) => (
              <li key={p.id} data-open={p.id === part?.id} data-tone={domain(p.domain).stratum}>
                <button type="button" aria-expanded={p.id === part?.id} onClick={() => pick(p.id)}>{p.name}</button>
                {p.id === part?.id && <div><p>{p.role}</p><Go to={`/explore/${p.domain}`} className="link small">{domain(p.domain).name}</Go></div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section className={`wrap ${s.story}`}>
        <div className={s.storyHead}><h2>{device.action}</h2><p className="lead">Here is what happens, in order.</p></div>
        <ScrollStory compact side="left" steps={device.steps}>
          {(step) => <DeviceArt device={device} xray="on" active={device.steps[step].parts} className={s.storyArt} />}
        </ScrollStory>
      </section>
      <section className={`wrap ${s.after}`}>
        <div>
          <h2>Subjects that meet here</h2>
          <ul className={s.subjects}>{subjects.map((id) => <li key={id} data-tone={domain(id).stratum}><Go to={`/explore/${id}`}>{domain(id).name}</Go></li>)}</ul>
        </div>
        <Go to={`/how-things-work/${next.id}`} className={s.next} data-xray>
          <div><span className="muted">Next</span><strong>{next.question}</strong></div>
          <DeviceArt device={next} xray="hover" />
        </Go>
      </section>
      <div className={c.end} />
    </>
  )
}

export function Component() {
  const device = getDevice(useParams().id!)
  return device ? <Page key={device.id} device={device} /> : <NotFound />
}
