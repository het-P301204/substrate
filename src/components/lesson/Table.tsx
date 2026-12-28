import { getNetworkTable } from '@/networks/tables'
import { getSecurityTable } from '@/security/tables'
import { getTable } from '@/systems/tables'
import { Rich } from '../ui/Prose'
import s from './blocks.module.css'

/** Several things compared on the same points. On a phone, each row becomes a card. */
export function CompareTable({ id, caption = true }: { id: string; caption?: boolean }) {
  const t = (getTable(id) ?? getNetworkTable(id) ?? getSecurityTable(id))!
  return (
    <div className={s.many}>
      <div className={s.manyScroll} tabIndex={0} role="region" aria-label={t.name}>
        <table>
          {caption && <caption>{t.question}</caption>}
          <thead><tr>{t.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{t.rows.map((r) => <tr key={r[0]}>{r.map((x, i) => (i ? <td key={i} data-name={t.head[i]}><Rich text={x} /></td> : <th key={i} scope="row">{x}</th>))}</tr>)}</tbody>
        </table>
      </div>
      <p className="muted small">{t.note}</p>
    </div>
  )
}
