import { useState } from 'react'
import { Button } from '@/components/ui/controls'
import s from './visuals.module.css'

const places = [128, 64, 32, 16, 8, 4, 2, 1]

/** Eight switches, one byte. */
export default function BinaryBoard() {
  const [value, setValue] = useState(5)
  const on = places.filter((p) => value & p)
  const letter = value > 32 && value < 127 ? String.fromCharCode(value) : undefined
  return (
    <div>
      <div className={s.bits} role="group" aria-label="Eight bits">
        {places.map((p) => (
          <button key={p} type="button" role="switch" aria-checked={!!(value & p)} aria-label={`Worth ${p}`} onClick={() => setValue(value ^ p)}>
            <small>{p}</small><strong>{value & p ? 1 : 0}</strong>
          </button>
        ))}
      </div>
      <div className={s.foot}>
        <div className={s.row}><Button onClick={() => setValue((value + 255) % 256)}>Take 1 away</Button><Button onClick={() => setValue((value + 1) % 256)}>Add 1</Button></div>
        <dl className={s.readings} aria-live="polite">
          <div><dt>Adding up</dt><dd>{on.length ? on.join(' + ') : '0'}{on.length > 1 && ` = ${value}`}</dd></div>
          <div><dt>Decimal</dt><dd>{value}</dd></div>
          <div><dt>Hexadecimal</dt><dd>{value.toString(16).toUpperCase().padStart(2, '0')}</dd></div>
          <div><dt>As text</dt><dd>{letter ?? 'no letter'}</dd></div>
        </dl>
      </div>
    </div>
  )
}
