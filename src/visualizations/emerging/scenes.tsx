import { useId } from 'react'
import { Box, clamp, Part, Plot, Tag } from '../shared/kit'
import type { SceneProps } from '../types'
import { STEPS, TRIPS, type LearnState } from './models'
import s from './emerging.module.css'

const AREA = { x: 54, y: 40, w: 380, h: 250 }, KM = 4, MIN = 14, HIGH = 60
const X = (km: number) => AREA.x + (km / KM) * AREA.w, Y = (min: number) => AREA.y + AREA.h - (min / MIN) * AREA.h

export function LearnScene({ state: x }: SceneProps<LearnState>) {
  const cut = useId(), at = (km: number) => clamp(x.w * km + x.b, -400, 400)
  return (
    <>
      <Plot x={AREA.x} y={AREA.y} w={AREA.w} h={AREA.h} across={[0, KM]} up={[0, MIN]} xName="kilometres" yName="minutes" ticks={[[0, '0'], [5, '5'], [10, '10']]} curves={[]} />
      <clipPath id={cut}><rect x={AREA.x} y={AREA.y} width={AREA.w} height={AREA.h} /></clipPath>
      <Part id="errors"><g clipPath={`url(#${cut})`}>{TRIPS.map(([km, min]) => <path key={km} d={`M${X(km)} ${Y(min)}V${Y(at(km)).toFixed(1)}`} className={s.error} />)}</g></Part>
      <Part id="line"><g clipPath={`url(#${cut})`}><path d={`M${X(0)} ${Y(at(0)).toFixed(1)}L${X(KM)} ${Y(at(KM)).toFixed(1)}`} className={s.line} /><path d={`M${X(0)} ${Y(at(0)).toFixed(1)}L${X(KM)} ${Y(at(KM)).toFixed(1)}`} stroke="transparent" strokeWidth="22" /></g></Part>
      <Part id="trips">{TRIPS.map(([km, min]) => <g key={km}><circle cx={X(km)} cy={Y(min)} r="8" className={s.trip} /><Tag x={X(km) + 14} y={Y(min) - 12} anchor="start" size={13.5} note>{km} km, {min} min</Tag></g>)}</Part>
      <Part id="curve" hit={[486, 26, 350, 284]}><Plot x={526} y={AREA.y} w={300} h={AREA.h} across={[0, STEPS]} up={[0, HIGH]} xName={`${STEPS} steps`} yName="average squared error" ticks={[[0, '0'], [20, '20'], [40, '40']]} curves={[{ tone: 'amber', points: x.run.slice(0, x.step + 1).map((f): [number, number] => [f.step, Math.min(HIGH, f.loss)]) }]} mark={x.step} /></Part>
      <Part id="weights" hit={[50, 330, 384, 74]}><Box x={146} y={367} w={176} h={58} name="Weight w" value={`${show(x.w)} min per km`} tone="violet" /><Box x={340} y={367} w={176} h={58} name="Bias b" value={`${show(x.b)} min`} tone="violet" /></Part>
      <Part id="rate" hit={[522, 330, 308, 74]}><Box x={676} y={367} w={300} h={58} name="Learning rate" value={`step = ${x.rate.toFixed(2)} × gradient`} tone="mint" /></Part>
    </>
  )
}
export const show = (v: number) => (Math.abs(v) < 100 ? v.toFixed(2) : Math.round(v).toLocaleString('en-GB')).replace('-', '−')
