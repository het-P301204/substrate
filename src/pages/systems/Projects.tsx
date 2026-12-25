import { useSearchParams } from 'react-router'
import { systemLevels, systemPlaces, systemProjectHref, systemProjects, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

export function Component() {
  usePage('Systems projects', [{ label: 'Computers and systems', to: '/systems' }, { label: 'Projects' }], undefined, 'code')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer', 'linux'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects)
  return (
    <div data-tone="code">
      <header className={`wrap ${c.head}`}>
        <RisingText>Build it small, and understand it large</RisingText>
        <p className="lead">Fifteen projects. Most of them imitate one part of a computer, so that you can see all of it at once. None is meant for real use, and each page says what a real one does differently.</p>
        <div><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }, { value: 'linux', label: 'Linux' }]} /></div>
        {place !== 'all' && <p className="muted small">{systemPlaces[place].about}</p>}
      </header>
      {(Object.keys(systemLevels) as SystemProjectLevel[]).map((level) => { const list = systemProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)); return list.length ? (
        <section key={level} className={`wrap ${s.rowsHead}`}>
          <div><h2>{systemLevels[level].name}</h2><p>{systemLevels[level].about}</p></div>
          <ul className={s.rows}>{list.map((p) => <li key={p.id}><Go to={systemProjectHref(p)}><strong>{p.number}. {p.title}</strong><span>{p.summary}</span><em>{ticked[p.id]?.length ? 'Begun. ' : ''}{systemPlaces[p.place].name}, {p.tool}, about {p.hours} h</em></Go></li>)}</ul>
        </section>) : null })}
      <div className={c.end} />
    </div>
  )
}
