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
import s from './compare.module.css'

const rows: [string, (x: DeviceProfile) => string][] = [
  ['What it is', (x) => x.overview.what],
  ...Object.entries(specNames).map(([key, name]): [string, (x: DeviceProfile) => string] => [name, (x) => x.specs[key as keyof typeof specNames]]),
  ['What to protect', (x) => x.security.features.slice(0, 3).map((f) => f.name).join('. ') + '.'],
]

/** Any two devices, face to face. What is compared stands between them. */
function Duel({ a, b, onPick, title }: { a: string; b: string; onPick: (a: string, b: string) => void; title: React.ReactNode }) {
  const [loaded, setLoaded] = useState<Record<string, DeviceProfile>>({})
  useEffect(() => {
    let current = true
    for (const id of [a, b]) loadProfile(id).then((x) => { if (current && x) setLoaded((old) => ({ ...old, [id]: x })) })
    return () => { current = false }
  }, [a, b])
  const chooser = (label: string, value: string, change: (id: string) => void) => (
    <label><span className="sr-only">{label}</span><select value={value} onChange={(ev) => change(ev.target.value)}>{categories.map((x) => <optgroup key={x.id} label={x.name}>{devicesIn(x.id).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>)}</select></label>
  )
  const cell = (id: string, read: (x: DeviceProfile) => string) => <td data-name={getDevice(id)!.name}>{loaded[id] ? <Rich text={read(loaded[id])} /> : '…'}</td>
  const head = (id: string) => <th scope="col">{getDevice(id)!.name}</th>
  return (
    <section aria-label="Any two devices">
      <div className={s.arena}><div className="wrap">
        {title}
        {[a, b].map((id, i) => <Go key={`${i}-${id}`} to={`/how-things-work/${id}`} className={s.side} aria-label={`Open: ${getDevice(id)!.name}`}><DeviceArt device={getDevice(id)!} xray="on" /></Go>)}
        <div className={s.pickers}>
          {chooser('First device', a, (id) => onPick(id, b))}
          <IconButton label="Swap the two" onClick={() => onPick(b, a)}><ArrowLeftRight size={20} strokeWidth={1.75} /></IconButton>
          {chooser('Second device', b, (id) => onPick(a, id))}
        </div>
      </div></div>
      <div className="wrap">
        <table className={s.table}>
          <caption className="sr-only">{getDevice(a)!.name} and {getDevice(b)!.name}</caption>
          <thead><tr>{head(a)}<td />{head(b)}</tr></thead>
          <tbody>{rows.map(([name, read]) => <tr key={name}>{cell(a, read)}<th scope="row">{name}</th>{cell(b, read)}</tr>)}</tbody>
        </table>
        <p className={s.note}>Typical values for each kind of device, not for one product.</p>
      </div>
    </section>
  )
}

const all = [...deviceComparisons, ...comparisons]

/** Pairs that people mix up: a list of questions, and the answer beside it. */
const Confused = ({ pair, onPick }: { pair: string; onPick: (id: string) => void }) => (
  <section className={s.confused} aria-labelledby="confused"><div className="wrap">
    <div><h2 id="confused">Easily confused</h2><div className={s.pairs} role="group" aria-label="Comparisons">{all.map((x) => <button key={x.id} type="button" aria-pressed={x.id === pair} onClick={() => onPick(x.id)}>{x.title.replace(/\?$/, '')}</button>)}</div></div>
    <div className={s.answer}><Compare key={pair} id={pair} /></div>
  </div></section>
)

export function Component() {
  usePage('Compare', [{ label: 'How things work', to: '/how-things-work' }, { label: 'Compare' }])
  const [params, setParams] = useSearchParams()
  const known = (id: string | null, other: string) => (id && getDevice(id) ? id : other)
  const a = known(params.get('a'), 'smartwatch'), b = known(params.get('b'), 'smartphone')
  const pair = getComparison(params.get('pair') ?? '')?.id ?? all[0].id
  const set = (next: Record<string, string>) => setParams((old) => { for (const [k, v] of Object.entries(next)) old.set(k, v); return old }, { replace: true, preventScrollReset: true })
  // A link to one question shows that question first. The order stays while the page is open.
  const [asked] = useState(() => params.has('pair') && !params.has('a'))
  const title = <div className={s.title}><h1>Side by side</h1><p>Put two things next to each other, and the reasons behind their differences become easier to see.</p></div>
  const duel = <Duel a={a} b={b} onPick={(x, y) => set({ a: x, b: y })} title={!asked && title} />, confused = <Confused pair={pair} onPick={(id) => set({ pair: id })} />
  return <div data-tone="machines">{asked ? <><div className={`wrap ${s.low}`}>{title}</div>{confused}{duel}</> : <>{duel}{confused}</>}</div>
}
