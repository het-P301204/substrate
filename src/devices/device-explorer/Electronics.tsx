import type { DeviceProfile, Mode } from '@/content'
import { Blocks } from '@/components/lesson/Blocks'
import { Rich } from '@/components/ui/Prose'
import s from './electronics.module.css'

const Rows = ({ title, head, rows }: { title: string; head: [string, string, string]; rows: [string, string, string][] }) => (
  <table className={s.table}>
    <caption>{title}</caption>
    <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td data-name={head[1]}><Rich text={b} /></td><td data-name={head[2]}><Rich text={c} /></td></tr>)}</tbody>
  </table>
)

/** Words on the left, the two tables that a bench would have on its wall on the right. */
export const Electronics = ({ electronics, mode }: { electronics: DeviceProfile['electronics']; mode: Mode }) => (
  <div className={s.pair}>
    <div className={s.words}><h3>Its electronics</h3><Blocks mode={mode} blocks={electronics.text} /></div>
    <div className={s.tables}>
      <Rows title="How power is shared out" head={['Supply', 'Voltage', 'Feeds']} rows={electronics.supplies.map((x) => [x.name, x.volts, x.feeds])} />
      <Rows title="How the chips talk to each other" head={['Bus', 'Joins', 'Carries']} rows={electronics.buses.map((x) => [x.name, x.joins, x.carries])} />
    </div>
  </div>
)

export const Computing = ({ computing, mode }: { computing: DeviceProfile['computing']; mode: Mode }) => (
  <div className={s.pair} data-swap>
    <dl className={s.units}>{computing.units.map((u) => <div key={u.name}><dt>{u.name}</dt><dd><Rich text={u.job} /></dd></div>)}</dl>
    <div className={s.words}><h3>Its processors</h3><Blocks mode={mode} blocks={computing.text} /></div>
  </div>
)
