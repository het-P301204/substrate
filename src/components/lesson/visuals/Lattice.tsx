import { useState } from 'react'
import { motion } from 'motion/react'
import { Segmented, Switch } from '@/components/ui/controls'
import { useReducedMotion } from '@/lib/hooks'
import s from './visuals.module.css'

type Kind = 'pure' | 'n' | 'p'
const COLUMNS = 7
const ROWS = 4
const at = (col: number, row: number) => ({ x: 60 + col * 86, y: 52 + row * 78 })
const swapped = [[1, 1], [4, 0], [3, 2], [5, 3]]
const says: Record<Kind, [string, string]> = {
  pure: ['Every outer electron is busy holding a bond together. At room temperature only a rare few shake loose, so pure silicon barely conducts.', 'A push finds almost nothing to move.'],
  n: ['Each phosphorus atom (P) brings five outer electrons. Four make bonds. The fifth is spare, and free to roam.', 'The spare electrons drift towards the + side. This is n-type: n for the negative charges that carry the current.'],
  p: ['Each boron atom (B) brings only three outer electrons, so one bond has a gap: a hole.', 'A neighbouring electron fills the hole and leaves a new one behind it. The hole seems to travel towards the − side. This is p-type: p for positive.'],
}

/** A flat sketch of a silicon crystal, pure or with a few atoms swapped. */
export default function Lattice() {
  const [kind, setKind] = useState<Kind>('pure')
  const [push, setPush] = useState(false)
  const reduced = useReducedMotion()
  const foreign = (col: number, row: number) => kind !== 'pure' && swapped.some(([x, y]) => x === col && y === row)
  return (
    <div>
      <svg viewBox="0 0 640 330" className={`art ${s.svg}`} role="img" aria-label={`${{ pure: 'Pure', n: 'n-type', p: 'p-type' }[kind]} silicon. ${says[kind][Number(push)]}`}>
        {Array.from({ length: ROWS }, (_, row) => Array.from({ length: COLUMNS }, (_, col) => {
          const { x, y } = at(col, row)
          return (
            <g key={`${col}-${row}`}>
              {col < COLUMNS - 1 && <><path d={`M${x + 20} ${y - 4}h46M${x + 20} ${y + 4}h46`} className="faint" /></>}
              {row < ROWS - 1 && <path d={`M${x - 4} ${y + 20}v38M${x + 4} ${y + 20}v38`} className="faint" />}
            </g>
          )
        }))}
        {Array.from({ length: ROWS }, (_, row) => Array.from({ length: COLUMNS }, (_, col) => {
          const { x, y } = at(col, row)
          const odd = foreign(col, row)
          return <g key={`${col}-${row}`} data-tone={odd ? (kind === 'n' ? 'connection' : 'logic') : undefined}><circle cx={x} cy={y} r="19" className={odd ? 'wash tone' : 'solid'} /><text x={x} y={y + 5} textAnchor="middle" className={s.atom}>{odd ? (kind === 'n' ? 'P' : 'B') : 'Si'}</text></g>
        }))}
        {kind !== 'pure' && swapped.map(([col, row], i) => {
          const { x, y } = at(col, row)
          const way = kind === 'n' ? 1 : -1
          return (
            <motion.g key={`${kind}-${i}-${push}`} initial={{ x: x + 30, y: y - 34 }} animate={push && !reduced ? { x: [x + 30, x + 30 + way * 86, x + 30 + way * 172], opacity: [1, 1, 0] } : { x: x + 30, y: y - 34 }} transition={push && !reduced ? { duration: 3.4, repeat: Infinity, ease: 'linear', delay: i * 0.4 } : { duration: 0 }}>
              {kind === 'n' ? <circle r="7" fill="var(--cyan)" stroke="none" /> : <circle r="7" fill="var(--surface)" stroke="var(--violet)" strokeWidth="2.5" />}
            </motion.g>
          )
        })}
      </svg>
      <div className={s.foot}>
        <Segmented label="Material" value={kind} onChange={setKind} options={[{ value: 'pure', label: 'Pure' }, { value: 'n', label: 'With phosphorus' }, { value: 'p', label: 'With boron' }]} />
        <Switch label="Connect a battery, + on the right" checked={push} onChange={setPush} />
        <output className={s.says}>{says[kind][Number(push)]}</output>
      </div>
    </div>
  )
}
