import { useEffect, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { categories, comparisons, devicesIn, getComparison, getDevice, loadProfile, type DeviceProfile } from '@/content'
import { specNames } from '@/devices/device-architecture'
import { deviceComparisons } from '@/devices/device-comparisons'
import { usePage } from '@/lib/hooks'
import { Compare } from '@/components/lesson/Compare'
import { IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { DeviceArt } from '@/illustrations/DeviceArt'
import e from '@/devices/device-explorer/explorer.module.css'
import c from './common.module.css'
import l from './lesson.module.css'
import s from './compare.module.css'

/** Any two devices, read from their profiles. */
function SideBySide({ a, b, onPick }: { a: string; b: string; onPick: (a: string, b: string) => void }) {
  const [loaded, setLoaded] = useState<Record<string, DeviceProfile>>({})
  useEffect(() => {
    let current = true
    for (const id of [a, b]) loadProfile(id).then((x) => { if (current && x) setLoaded((old) => ({ ...old, [id]: x })) })
    return () => { current = false }
  }, [a, b])
  const pair = [a, b]
  const chooser = (label: string, value: string, change: (id: string) => void) => (
    <label><span className="sr-only">{label}</span><select value={value} onChange={(ev) => change(ev.target.value)}>{categories.map((x) => <optgroup key={x.id} label={x.name}>{devicesIn(x.id).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>)}</select></label>
  )
  const rows: [string, (x: DeviceProfile) => string][] = [
    ['What it is', (x) => x.overview.what],
    ...Object.entries(specNames).map(([key, name]): [string, (x: DeviceProfile) => string] => [name, (x) => x.specs[key as keyof typeof specNames]]),
    ['What to protect', (x) => x.security.features.slice(0, 3).map((f) => f.name).join('. ') + '.'],
  ]
  return (
    <div className={e.stack}>
      <div className={s.pickers}>
        {chooser('First device', a, (id) => onPick(id, b))}
        <IconButton label="Swap the two" onClick={() => onPick(b, a)}><ArrowLeftRight size={19} strokeWidth={1.75} /></IconButton>
        {chooser('Second device', b, (id) => onPick(a, id))}
      </div>
      <table className={s.table}>
        <caption className="sr-only">{getDevice(a)!.name} and {getDevice(b)!.name}</caption>
        <thead><tr><td />{pair.map((id, i) => <th key={i} scope="col"><Go to={`/how-things-work/${id}`}><DeviceArt device={getDevice(id)!} xray="on" />{getDevice(id)!.name}</Go></th>)}</tr></thead>
        <tbody>{rows.map(([name, read]) => <tr key={name}><th scope="row">{name}</th>{pair.map((id, i) => <td key={i} data-name={getDevice(id)!.name}>{loaded[id] ? <Rich text={read(loaded[id])} /> : '…'}</td>)}</tr>)}</tbody>
      </table>
      <p className="small muted">Typical values for each kind of device, not for one product.</p>
    </div>
  )
}

const all = [...deviceComparisons, ...comparisons]

export function Component() {
  usePage('Compare', [{ label: 'How things work', to: '/how-things-work' }, { label: 'Compare' }])
  const [params, setParams] = useSearchParams()
  const known = (id: string | null, other: string) => (id && getDevice(id) ? id : other)
  const a = known(params.get('a'), 'smartwatch'), b = known(params.get('b'), 'smartphone')
  const pair = getComparison(params.get('pair') ?? '')?.id ?? all[0].id
  const set = (next: Record<string, string>) => setParams((old) => { for (const [k, v] of Object.entries(next)) old.set(k, v); return old }, { replace: true, preventScrollReset: true })
  const tables = <section className={e.stack}><h2>Any two devices</h2><SideBySide a={a} b={b} onPick={(x, y) => set({ a: x, b: y })} /></section>
  const questions = (
    <section className={e.stack}>
      <h2>Easily confused</h2>
      <div className={e.choices} role="group" aria-label="Comparisons">{all.map((x) => <button key={x.id} type="button" aria-pressed={x.id === pair} onClick={() => set({ pair: x.id })}>{x.title.replace(/\?$/, '')}</button>)}</div>
      <Compare key={pair} id={pair} />
    </section>
  )
  return (
    <>
      <header className={`wrap ${c.head}`}><h1>Side by side</h1><p className="lead">Put two things next to each other, and the reasons behind their differences become easier to see.</p></header>
      <div className="wrap"><div className={`${l.sections} ${s.page}`}>{params.has('a') ? <>{tables}{questions}</> : <>{questions}{tables}</>}</div></div>
      <div className={c.end} />
    </>
  )
}
