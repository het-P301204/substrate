import { useState } from 'react'
import type { DeviceProfile } from '@/content'
import { Walk } from '@/components/lesson/Walk'
import s from './explorer.module.css'

/** Things a device does. Choose one and follow it through the system, step by step. */
export function Flows({ profile }: { profile: DeviceProfile }) {
  const { flows, diagram } = profile.system
  const [id, setId] = useState(flows[0].id)
  const flow = flows.find((f) => f.id === id)!
  return (
    <div className={s.stack}>
      {flows.length > 1 && <div className={s.choices} role="group" aria-label="What it is doing">{flows.map((f) => <button key={f.id} type="button" aria-pressed={f.id === id} onClick={() => setId(f.id)}>{f.title}</button>)}</div>}
      <Walk key={id} title={flow.title} diagram={flow.diagram === 'hardware' ? profile.hardware.diagram : flow.diagram ?? diagram} steps={flow.steps} />
    </div>
  )
}
