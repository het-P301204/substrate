import { useEffect, useRef, useState } from 'react'
import { Switch } from '@/components/ui/controls'
import { useOnScreen } from '@/lib/hooks'
import s from './visuals.module.css'

const SIZE = 8
const stored = Array.from({ length: SIZE * SIZE }, (_, i) => (0x9d2c5680b5a4f1c3n >> BigInt(i)) % 2n === 1n)
/** Below this level a charge can no longer be told from an empty cell. */
const READABLE = 0.45

/** 64 cells that leak. Slowed down about a hundred times. */
export default function DramGrid() {
  const root = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(root)
  const [charge, setCharge] = useState(() => stored.map(Number))
  const [refresh, setRefresh] = useState(true)
  const [row, setRow] = useState(0)
  const [read, setRead] = useState<number>()
  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => {
      setRow((r) => (r + 1) % SIZE)
      setCharge((old) => old.map((level) => level * 0.94))
    }, 420)
    return () => clearInterval(id)
  }, [visible])
  // Reading a row, or refreshing it, writes every cell in it back at full strength.
  const restore = (r: number) => setCharge((old) => old.map((level, i) => (Math.floor(i / SIZE) === r ? Number(level > READABLE) : level)))
  useEffect(() => { if (refresh) restore(row) }, [row, refresh])
  const lost = stored.some((bit, i) => bit && charge[i] <= READABLE)
  const pick = (i: number) => { setRead(i); restore(Math.floor(i / SIZE)) }
  return (
    <div ref={root}>
      <div className={s.cells} role="group" aria-label="Memory cells">
        {charge.map((level, i) => {
          const r = Math.floor(i / SIZE)
          return <button key={i} type="button" aria-label={`Row ${r}, column ${i % SIZE}, reads ${level > READABLE ? 1 : 0}`} data-row={(refresh && r === row) || (read !== undefined && Math.floor(read / SIZE) === r)} data-read={read === i} onClick={() => pick(i)}><i style={{ height: `${level * 100}%` }} data-lost={stored[i] && level <= READABLE} /></button>
        })}
      </div>
      <div className={s.foot}>
        <div className={s.row}>
          <Switch label="Refresh the rows" checked={refresh} onChange={setRefresh} />
          {lost && <button type="button" className="link small" onClick={() => setCharge(stored.map(Number))}>Write the data again</button>}
        </div>
        <output className={s.says}>
          {read !== undefined && <>Row {Math.floor(read / SIZE)}, column {read % SIZE} reads <strong>{charge[read] > READABLE ? 1 : 0}</strong>. The whole row was opened to read it, then written back. </>}
          {lost ? 'Some of the ones have leaked away. Refreshing now would only preserve the damage.' : refresh ? 'Each row is topped up before its charge fades.' : 'Nobody is topping up the charge. Watch the levels fall.'}
        </output>
      </div>
    </div>
  )
}
