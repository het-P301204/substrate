import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { pathLoss } from '@/lib/physics'
import { Expand } from '../ui/blocks'
import s from './chart.module.css'

const series = [
  { key: 'g24', name: '2.4 GHz', mhz: 2437, color: 'var(--series-1)' },
  { key: 'g5', name: '5 GHz', mhz: 5180, color: 'var(--series-2)' },
  { key: 'g6', name: '6 GHz', mhz: 6135, color: 'var(--series-3)' },
]
const data = Array.from({ length: 30 }, (_, i) => {
  const metres = i + 1
  return { metres, ...Object.fromEntries(series.map((x) => [x.key, Number(pathLoss(metres, x.mhz).toFixed(1))])) } as Record<string, number>
})

function Readout({ active, label }: { active?: boolean; label?: string | number }) {
  if (!active || label === undefined) return null
  const row = data[Number(label) - 1]
  return (
    <div className={s.tip} data-glass="floating">
      <span>{label} m from the antenna</span>
      {series.map((x) => <div key={x.key}><i style={{ background: x.color }} /><strong>{row[x.key].toFixed(1)} dB</strong>{x.name}</div>)}
    </div>
  )
}

export default function PathLossChart() {
  const tick = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-mono)' }
  return (
    <>
      <div className={s.chart}>
        <p className={s.title}>Signal lost in open air (dB)</p>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 22, left: -8 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="metres" type="number" domain={[1, 30]} ticks={[1, 5, 10, 15, 20, 25, 30]} tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line-strong)' }} label={{ value: 'distance (m)', position: 'insideBottom', offset: -14, fill: 'var(--text-2)', fontSize: 12 }} />
            <YAxis domain={[35, 80]} ticks={[40, 50, 60, 70, 80]} tick={tick} tickLine={false} axisLine={false} />
            <Tooltip content={<Readout />} cursor={{ stroke: 'var(--line-strong)' }} isAnimationActive={false} />
            <Legend verticalAlign="top" align="left" iconType="plainline" wrapperStyle={{ paddingBottom: 12, fontSize: 13 }} formatter={(name) => <span style={{ color: 'var(--text-2)' }}>{name}</span>} />
            {series.map((x) => <Line key={x.key} dataKey={x.key} name={x.name} stroke={x.color} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }} isAnimationActive={false} />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className={s.table}>
        <Expand title="Read the same data as a table">
          <table>
            <thead><tr><th scope="col">Distance</th>{series.map((x) => <th key={x.key} scope="col">{x.name}</th>)}</tr></thead>
            <tbody>{[1, 2, 5, 10, 20, 30].map((m) => <tr key={m}><th scope="row">{m} m</th>{series.map((x) => <td key={x.key}>{data[m - 1][x.key].toFixed(1)} dB</td>)}</tr>)}</tbody>
          </table>
        </Expand>
      </div>
    </>
  )
}
