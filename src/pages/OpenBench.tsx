import { useParams, useSearchParams } from 'react-router'
import { domain } from '@/content'
import { getRoom, type LabRoom } from '@/labs/experiments'
import { benches } from '@/labs/experiments/benches'
import { Workbench } from '@/labs/engine/Workbench'
import { usePage } from '@/lib/hooks'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './experiment.module.css'

function Page({ room }: { room: LabRoom }) {
  const d = domain(room.domain), [params, setParams] = useSearchParams(), title = `${room.name}, open bench`
  usePage(title, [{ label: 'Engineering Lab', to: '/lab' }, { label: room.name, to: `/lab/${room.id}` }, { label: 'Open bench' }], { href: `/lab/${room.id}/bench`, title, type: 'lab' }, d.stratum)
  return (
    <div data-tone={d.stratum}>
      <header className={`wrap ${s.head}`} style={{ paddingBottom: 'var(--s5)' }}><h1 style={{ fontSize: 'clamp(2rem, 1.5rem + 2vw, 3.2rem)' }}>{room.name}: the open bench</h1><p className="lead">No task and no steps. Build what you like, save it, and come back to it.</p></header>
      <section className={s.area} aria-label="Workspace"><div className={s.wide}><Workbench lab={room.id} experiment="bench" title={title} sim={room.sim} start={benches[room.id]} open={params.get('save') ?? undefined} onOpened={() => setParams((p) => { p.delete('save'); return p }, { replace: true, preventScrollReset: true })} /></div></section>
      <section className={`wrap ${c.section}`}><aside className={s.simple}><h3>What the simulation leaves out</h3><p>{room.model}</p></aside></section>
      <div className={c.end} />
    </div>
  )
}
export function Component() {
  const room = getRoom(useParams().lab!)
  return room ? <Page key={room.id} room={room} /> : <NotFound />
}
