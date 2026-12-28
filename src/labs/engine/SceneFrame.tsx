import type { ReactNode } from 'react'
import { BenchFrame } from './Bench'
import { Field } from './Inspector'
import type { Prop, Settings, Value } from './types'
import b from './board.module.css'
import s from './bench.module.css'

/** A bench without a board: one picture, and the settings that change it. */
export function SceneFrame({ guide, props, values, onSet, choose, children }: { guide?: ReactNode; props: Prop[]; values: Settings; onSet: (key: string, value: Value) => void; choose?: ReactNode; children: ReactNode }) {
  return (
    <BenchFrame guide={guide} side={(choose || props.length > 0) && <section className={s.panel}><h3 style={{ marginBottom: 14 }}>Settings</h3><div className={b.fields}>{choose}{props.map((p) => <Field key={p.key} prop={p} value={values[p.key]} onChange={(v) => onSet(p.key, v)} />)}</div></section>}>{children}</BenchFrame>
  )
}
