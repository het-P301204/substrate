import { bits32 } from '@/lib/ip'
import s from './bits.module.css'

/** 32 cells for each row, one for each bit. The part of the network has one colour and the part of the device the other, and the border runs through all rows. */
export const BitCells = ({ rows, bits, onBorder }: { rows: { name: string; value: number; text?: string }[]; bits: number; /** Makes the border something to move. */ onBorder?: (bits: number) => void }) => (
  <div className={s.cells} data-rows={rows.length > 1}>
    {rows.map((r) => (
      <div key={r.name} className={s.row}>
        {rows.length > 1 && <span className={s.name}>{r.name}</span>}
        <div className={s.octets} role="img" aria-label={`${r.name} in binary: ${bits32(r.value).match(/.{8}/g)!.join(' ')}`}>
          {[0, 1, 2, 3].map((o) => <span key={o}><i>{[...bits32(r.value).slice(o * 8, o * 8 + 8)].map((b, i) => <b key={i} data-net={o * 8 + i < bits} data-on={b === '1'}>{b}</b>)}</i><small>{(r.value >>> (24 - o * 8)) & 255}</small></span>)}
        </div>
      </div>
    ))}
    {onBorder && <label className={s.border}><span>Border after bit {bits}</span><input type="range" min={0} max={32} value={bits} onChange={(e) => onBorder(e.target.valueAsNumber)} /></label>}
    <p className={s.legend}><span data-net="true">{bits} bits name the network</span><span data-net="false">{32 - bits} name the device</span></p>
  </div>
)
