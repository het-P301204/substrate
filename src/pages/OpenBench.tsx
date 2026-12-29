import { useParams, useSearchParams } from 'react-router'
import { domain } from '@/content'
import { getRoom, type LabRoom } from '@/labs/experiments'
import { benches } from '@/labs/experiments/benches'
import { Workbench } from '@/labs/engine/Workbench'
import { usePage } from '@/lib/hooks'
import { BenchHead } from './lab/BenchHead'
import { NotFound } from './Fallback'
import s from './experiment.module.css'

function Page({ room }: { room: LabRoom }) {
  const d = domain(room.domain), [params, setParams] = useSearchParams(), title = `${room.name}, open bench`
  usePage(title, [{ label: 'Engineering Lab', to: '/lab' }, { label: room.name, to: `/lab/${room.id}` }, { label: 'Open bench' }], { href: `/lab/${room.id}/bench`, title, type: 'lab' }, d.stratum)
  return (
    <div data-tone={d.stratum}>
      <section className={s.area} aria-label="Workspace">
        <Workbench lab={room.id} experiment="bench" title={title} head={<><BenchHead title={`${room.name}: the open bench`} question="No task and no steps. Build what you like, save it, and come back to it." /><h2 className="sr-only">Workspace</h2></>} sim={room.sim} start={benches[room.id]} open={params.get('save') ?? undefined} onOpened={() => setParams((p) => { p.delete('save'); return p }, { replace: true, preventScrollReset: true })} />
      </section>
      <section className={`wrap ${s.foot}`}><aside className={s.simple}><h2>What the simulation leaves out</h2><p>{room.model}</p></aside></section>
    </div>
  )
}
export function Component() {
  const room = getRoom(useParams().lab!)
  return room ? <Page key={room.id} room={room} /> : <NotFound />
}
