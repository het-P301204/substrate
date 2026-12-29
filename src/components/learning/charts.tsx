/** Charts for the learner's own numbers. Each has a sentence, a tooltip, the same data as a table, and something to say when it is empty. */
import type { ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Expand } from '@/components/ui/blocks'
import s from './charts.module.css'

export interface Series { key: string; name: string; color: 1 | 2 | 3 }
export interface Point { /** On the axis. */ label: string; /** In the tooltip and the table. */ name: string; [key: string]: string | number | undefined }
const colour = (n: Series['color']) => `var(--series-${n})`
const tick = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-mono)' }

interface FrameProps { title: string; /** One sentence that says what the chart shows. */ say: ReactNode; series: Series[]; data: Point[]; show: (n: number) => string; /** Name of the first column. */ first: string; line?: boolean; /** Shown instead when there is nothing to draw. */ empty?: ReactNode; children: ReactNode }
function Frame({ title, say, series, data, show, first, line, empty, children }: FrameProps) {
  if (empty) return <figure className={s.figure}><figcaption><strong>{title}</strong></figcaption><p className={s.empty}>{empty}</p></figure>
  return (
    <figure className={s.figure}>
      <figcaption><strong>{title}</strong><span>{say}</span></figcaption>
      {series.length > 1 && <ul className={s.legend} data-line={line}>{series.map((x) => <li key={x.key}><i style={{ background: colour(x.color) }} aria-hidden />{x.name}</li>)}</ul>}
      {children}
      <div className={s.table}>
        <Expand title="Read the same numbers as a table">
          <div className={s.scroll} tabIndex={0} role="group" aria-label={`${title}, as a table`}><table>
            <thead><tr><th scope="col">{first}</th>{series.map((x) => <th key={x.key} scope="col">{x.name}</th>)}</tr></thead>
            <tbody>{data.map((d, i) => <tr key={i}><th scope="row">{d.name}</th>{series.map((x) => <td key={x.key}>{typeof d[x.key] === 'number' ? show(d[x.key] as number) : 'None'}</td>)}</tr>)}</tbody>
          </table></div>
        </Expand>
      </div>
    </figure>
  )
}
function Readout({ active, payload, series, show, total, note }: { active?: boolean; payload?: readonly { payload?: Point }[]; series: Series[]; show: (n: number) => string; total?: boolean; note?: (p: Point) => string | undefined }) {
  const at = payload?.[0]?.payload; if (!active || !at) return null
  const more = note?.(at), sum = series.reduce((n, x) => n + (Number(at[x.key]) || 0), 0)
  return <div className={s.tip} data-glass="floating"><span>{at.name}</span>{series.map((x) => <div key={x.key}><i style={{ background: colour(x.color) }} /><strong>{typeof at[x.key] === 'number' ? show(at[x.key] as number) : 'None'}</strong>{x.name}</div>)}{total && series.length > 1 && <div><i /><strong>{show(sum)}</strong>Together</div>}{more && <span>{more}</span>}</div>
}
/** A column with a round top. In a stack, only the highest part is round, and 2 px of air separate the parts. */
function shape(key: string, stack: string[] | undefined) {
  return function Column({ x = 0, y = 0, width = 0, height = 0, fill, payload }: { x?: number; y?: number; width?: number; height?: number; fill?: string; payload?: Point }) {
    if (height <= 0 || width <= 0) return null
    const i = stack?.indexOf(key) ?? 0, top = !stack?.slice(i + 1).some((k) => Number(payload?.[k]) > 0), lift = stack && !top && height > 3 ? 2 : 0, h = height - lift, r = top ? Math.min(4, width / 2, h) : 0
    return <path d={`M${x},${y + lift + h}V${y + lift + r}q0,${-r} ${r},${-r}H${x + width - r}q${r},0 ${r},${r}V${y + lift + h}Z`} fill={fill} />
  }
}
/** Round steps for minutes or for things that are counted. */
export function steps(max: number, minutes: boolean): number[] {
  const wide = minutes ? [1, 5, 10, 15, 30, 60, 120, 180, 300, 600, 1200, 3000, 6000] : [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 5000], step = wide.find((w) => max / w <= 4) ?? Math.ceil(max / 4), n = Math.max(1, Math.ceil(max / step))
  return Array.from({ length: n + 1 }, (_, i) => i * step)
}

export function Columns({ stacked, minutes = false, note, empty, ...f }: Omit<FrameProps, 'children' | 'line'> & { stacked?: boolean; /** The axis counts minutes. */ minutes?: boolean; note?: (p: Point) => string | undefined }) {
  const keys = f.series.map((x) => x.key), max = Math.max(0, ...f.data.map((d) => (stacked ? keys.reduce((n, k) => n + (Number(d[k]) || 0), 0) : Math.max(...keys.map((k) => Number(d[k]) || 0))))), ticks = steps(max, minutes)
  return (
    <Frame {...f} empty={empty}>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={f.data} margin={{ top: 8, right: 14, bottom: 4, left: 0 }} barGap={2} accessibilityLayer title={f.title}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line-strong)' }} interval="preserveStartEnd" minTickGap={18} />
          <YAxis domain={[0, ticks.at(-1)!]} ticks={ticks} tick={tick} tickLine={false} axisLine={false} width={minutes ? 58 : 36} tickFormatter={(n: number) => (!minutes || n === 0 ? String(n) : n < 60 ? `${n} min` : `${n / 60} h`)} />
          <Tooltip content={<Readout series={f.series} show={f.show} total={stacked} note={note} />} cursor={{ fill: 'var(--hover)' }} isAnimationActive={false} />
          {f.series.map((x) => <Bar key={x.key} dataKey={x.key} name={x.name} fill={colour(x.color)} stackId={stacked ? 'all' : undefined} maxBarSize={24} shape={shape(x.key, stacked ? keys : undefined)} isAnimationActive={false} />)}
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  )
}
/** Shares from 0 to 1 over time. */
export function Shares({ note, empty, ...f }: Omit<FrameProps, 'children' | 'line' | 'show'> & { note?: (p: Point) => string | undefined }) {
  const show = (n: number) => `${Math.round(n * 100)}%`
  return (
    <Frame {...f} show={show} line empty={empty}>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={f.data} margin={{ top: 8, right: 14, bottom: 4, left: 0 }} accessibilityLayer title={f.title}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line-strong)' }} interval="preserveStartEnd" minTickGap={18} padding={{ left: 12, right: 12 }} />
          <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={tick} tickLine={false} axisLine={false} width={46} tickFormatter={show} />
          <Tooltip content={<Readout series={f.series} show={show} note={note} />} cursor={{ stroke: 'var(--line-strong)' }} isAnimationActive={false} />
          {f.series.map((x) => <Line key={x.key} dataKey={x.key} name={x.name} stroke={colour(x.color)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dot={{ r: 4, fill: colour(x.color), stroke: 'var(--bg)', strokeWidth: 2 }} activeDot={{ r: 5, stroke: 'var(--bg)', strokeWidth: 2 }} isAnimationActive={false} />)}
        </LineChart>
      </ResponsiveContainer>
    </Frame>
  )
}
/** One whole in parts, with the numbers written beside the names. */
export function Parts({ label, items, show }: { label: string; items: { name: string; value: number; color: Series['color'] }[]; show: (n: number) => string }) {
  const all = items.reduce((n, x) => n + x.value, 0), share = (n: number) => `${Math.round((n / all) * 100)}%`
  if (all <= 0) return null
  return (
    <div className={s.parts}>
      <div className={s.whole} role="img" aria-label={`${label}: ${items.map((x) => `${x.name} ${share(x.value)}`).join(', ')}`}>{items.filter((x) => x.value > 0).map((x) => <i key={x.name} style={{ flexGrow: x.value, background: colour(x.color) }} title={`${x.name}: ${show(x.value)}, ${share(x.value)}`} />)}</div>
      <ul className={s.legend}>{items.map((x) => <li key={x.name}><i style={{ background: colour(x.color) }} aria-hidden />{x.name}<strong>{show(x.value)}</strong><span>{share(x.value)}</span></li>)}</ul>
    </div>
  )
}
