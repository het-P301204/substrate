import { useSearchParams } from 'react-router'
import { networkProjectHref, networkProjects } from '@/networks'
import { systemPlaces, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

const steps: Record<SystemProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'Two devices, one range of addresses, one question to a name server. Each fits into an evening.' },
  intermediate: { name: 'Intermediate', about: 'Plan networks with several parts, and write small programs that speak real protocols.' },
  advanced: { name: 'Advanced', about: 'Whole designs: two sites, many routers, tunnels, clouds. With checks that find your own mistakes.' },
}
export function Component() {
  usePage('Network projects', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Projects' }], undefined, 'connection')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects)
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Build it, and prove that it works</RisingText>
        <p className="lead">Twenty-two projects. They run on the benches of this app, on paper, or between programs on your own computer. None of them touches a network of others.</p>
        <div><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }]} /></div>
        {place !== 'all' && <p className="muted small">{systemPlaces[place].about}</p>}
      </header>
      {(Object.keys(steps) as SystemProjectLevel[]).map((level) => { const list = networkProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)); return list.length ? (
        <section key={level} className={`wrap ${s.rowsHead}`}>
          <div><h2>{steps[level].name}</h2><p>{steps[level].about}</p></div>
          <ul className={s.rows}>{list.map((p) => <li key={p.id}><Go to={networkProjectHref(p)}><strong>{p.number}. {p.title}</strong><span>{p.summary}</span><em>{ticked[p.id]?.length ? 'Begun. ' : ''}{systemPlaces[p.place].name}, {p.tool}, about {p.hours} h</em></Go></li>)}</ul>
        </section>) : null })}
      <div className={c.end} />
    </div>
  )
}
