import { useState } from 'react'
import type { DesignExercise } from '@/engineering'
import { si } from '@/lib/units'
import { Button, Slider } from '@/components/ui/controls'
import s from './bench.module.css'

/** Units that already carry a prefix are shown as they are. */
const show = (n: number, unit: string) => (/^(mA|µA|mV|nF|µs|kHz|mΩ|mm|oz|K|bits|°C|%)$/.test(unit) ? `${Number(n.toPrecision(3)).toLocaleString('en-GB')}${unit === '%' ? '' : ' '}${unit}` : si(n, unit))
const startOf = (x: DesignExercise) => Object.fromEntries(x.inputs.map((i) => [i.key, i.value]))

/** Sliders on the left, the sum beside them, and what follows from it below. `small` leaves out the reasons. */
export function Bench({ x, small }: { x: DesignExercise; small?: boolean }) {
  const [v, setV] = useState(() => startOf(x)), r = x.design(v)
  return (
    <div className={s.bench} data-small={small}>
      <div className={s.inputs}>
        {x.inputs.map((i) => { const to = i.log ? Math.log10 : (n: number) => n, back = (n: number) => (i.log ? Number((10 ** n).toPrecision(3)) : n)
          return <Slider key={i.key} label={i.name} min={to(i.min)} max={to(i.max)} step={i.log ? 0.01 : i.step ?? 1} value={to(v[i.key])} show={(n) => show(back(n), i.unit)} onChange={(n) => setV({ ...v, [i.key]: Math.min(i.max, Math.max(i.min, back(n))) })} /> })}
        {!small && <div><Button onClick={() => setV(startOf(x))}>Back to the example</Button></div>}
      </div>
      <div className={s.results}>
        {r.steps.length > 0 ? <ol className={s.sum}>{r.steps.map((k) => <li key={k.name}><strong>{k.name}</strong><b>{k.result}</b>{k.sum && <code>{k.sum}</code>}{!small && <span>{k.why}</span>}</li>)}</ol> : <p className="muted">There is nothing to calculate with these values.</p>}
        {r.warnings.length > 0 && <div className={s.warn} role="status">{small ? <p>{r.warnings[0]}</p> : <><h2>Look at this</h2>{r.warnings.map((w) => <p key={w}>{w}</p>)}</>}</div>}
      </div>
      {!small && (r.choose.length > 0 || r.expect.length > 0) && <div className={s.outcome}>
        {r.choose.length > 0 && <div><h2>Parts to choose</h2><dl>{r.choose.map(([part, value, why]) => <div key={part}><dt>{part}<b>{value}</b></dt><dd>{why}</dd></div>)}</dl></div>}
        {r.expect.length > 0 && <div><h2>What to expect</h2><ul>{r.expect.map((e) => <li key={e}>{e}</li>)}</ul></div>}
      </div>}
    </div>
  )
}
