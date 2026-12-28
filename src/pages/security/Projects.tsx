import { useSearchParams } from 'react-router'
import { securityProjectHref, securityProjects } from '@/security'
import { systemPlaces, type SystemProjectLevel, type SystemProjectPlace } from '@/systems'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'

const steps: Record<SystemProjectLevel, { name: string; about: string }> = {
  beginner: { name: 'Beginner', about: 'One idea each, and an afternoon.' },
  intermediate: { name: 'Intermediate', about: 'Small programs and careful looking, each with something planted that you have to find.' },
  advanced: { name: 'Advanced', about: 'Whole designs and reports. The programs prove that they notice what they should, and stay quiet otherwise.' },
}
export function Component() {
  usePage('Security projects', [{ label: 'Security', to: '/security' }, { label: 'Projects' }], undefined, 'connection')
  const [params, setParams] = useSearchParams(), place = (['browser', 'computer', 'linux'].find((x) => x === params.get('on')) ?? 'all') as 'all' | SystemProjectPlace
  const ticked = useStore((state) => state.projects)
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Practise on what is yours</RisingText>
        <p className="lead">Twenty-eight projects. They run in this app, on paper, or as small programs on your own computer, with invented files, logs and shops. None of them touches a system of others.</p>
        <div><Segmented label="Where it runs" value={place} onChange={(v) => setParams(v === 'all' ? {} : { on: v }, { replace: true, preventScrollReset: true })} options={[{ value: 'all', label: 'All' }, { value: 'browser', label: 'In this app' }, { value: 'computer', label: 'Any computer' }, { value: 'linux', label: 'Linux' }]} /></div>
        {place !== 'all' && <p className="muted small">{systemPlaces[place].about}</p>}
      </header>
      {(Object.keys(steps) as SystemProjectLevel[]).map((level) => { const list = securityProjects.filter((p) => p.level === level && (place === 'all' || p.place === place)); return list.length ? (
        <section key={level} className={`wrap ${s.rowsHead}`}>
          <div><h2>{steps[level].name}</h2><p>{steps[level].about}</p></div>
          <ul className={s.rows}>{list.map((p) => <li key={p.id}><Go to={securityProjectHref(p)}><strong>{p.number}. {p.title}</strong><span>{p.summary}</span><em>{ticked[p.id]?.length ? 'Begun. ' : ''}{systemPlaces[p.place].name}, {p.tool}, about {p.hours} h</em></Go></li>)}</ul>
        </section>) : null })}
      <div className={c.end} />
    </div>
  )
}
