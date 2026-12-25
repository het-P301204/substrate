import { lazy, Suspense } from 'react'
import { useParams } from 'react-router'
import { domain, getLab, labs, type Lab, type LabId } from '@/content'
import { getRoom } from '@/labs/experiments'
import { usePage } from '@/lib/hooks'
import { Loading } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { NotFound } from './Fallback'
import { RoomPage } from './LabRoom'
import c from './common.module.css'
import s from './lab.module.css'

const benches: Record<LabId, ReturnType<typeof lazy>> = {
  logic: lazy(() => import('@/labs/LogicLab')),
  circuit: lazy(() => import('@/labs/CircuitLab')),
  signal: lazy(() => import('@/labs/SignalLab')),
  cpu: lazy(() => import('@/labs/CpuLab')),
  packet: lazy(() => import('@/labs/PacketLab')),
  motherboard: lazy(() => import('@/labs/MotherboardLab')),
}

function Page({ lab }: { lab: Lab }) {
  const d = domain(lab.domain)
  usePage(lab.name, [{ label: 'Engineering Lab', to: '/lab' }, { label: lab.name }], { href: `/lab/${lab.id}`, title: lab.name, type: 'lab' }, d.stratum)
  const Bench = benches[lab.id]
  const next = labs[(labs.indexOf(lab) + 1) % labs.length]
  return (
    <>
      <header className={`wrap ${s.head}`}>
        <h1>{lab.question}</h1>
        <p className="lead">{lab.summary}</p>
      </header>
      <div className="wrap" style={{ minHeight: 520 }}><Suspense fallback={<Loading label="Setting up the bench" />}><Bench /></Suspense></div>
      <section className={`wrap ${s.after}`}>
        <div><h2>Things to try</h2><ul>{lab.tryThis.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <div className={s.links}>
          <p><span className="muted">The ideas behind this</span><Go to={`/explore/${d.id}`}>{d.name}</Go></p>
          <p><span className="muted">Next instrument</span><Go to={`/lab/${next.id}`}>{next.name}</Go></p>
        </div>
      </section>
      <div className={c.end} />
    </>
  )
}

/** The ten laboratories and the six quick instruments share this address. */
export function Component() {
  const id = useParams().id!, lab = getLab(id), room = getRoom(id)
  if (room) return <RoomPage key={id} room={room} />
  return lab ? <Page key={lab.id} lab={lab} /> : <NotFound />
}
