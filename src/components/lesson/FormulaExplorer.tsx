import { lazy, Suspense, useState } from 'react'
import type { Formula } from '@/content'
import { si } from '@/lib/units'
import { Loading } from '@/components/ui/blocks'
import { Slider } from '@/components/ui/controls'
import s from './blocks.module.css'

const Equation = lazy(() => import('@/components/ui/Equation'))

/** An equation you can turn the knobs of. Every symbol is named, with its unit. */
export function FormulaExplorer({ tex, inputs, result, say }: Formula) {
  const [values, setValues] = useState(() => Object.fromEntries(inputs.map((x) => [x.symbol, x.value])))
  const answer = result.of(values)
  return (
    <div className={s.formula}>
      <div tabIndex={0} role="group" aria-label="Formula"><Suspense fallback={<Loading />}><Equation tex={tex} /></Suspense></div>
      <div className={s.knobs}>
        {inputs.map((x) => {
          const scale = x.log ? Math.log10 : (n: number) => n
          const back = (n: number) => (x.log ? Number((10 ** n).toPrecision(3)) : n)
          return <Slider key={x.symbol} label={`${x.symbol}, ${x.name}`} min={scale(x.min)} max={scale(x.max)} step={x.log ? 0.01 : x.step} value={scale(values[x.symbol])} show={(n) => si(back(n), x.unit)} onChange={(n) => setValues({ ...values, [x.symbol]: back(n) })} />
        })}
      </div>
      <div className={s.result} aria-live="polite">
        <span>{result.symbol}, {result.name}</span>
        <strong>{si(answer, result.unit)}</strong>
        {say && <p>{say(values, answer)}</p>}
      </div>
    </div>
  )
}
