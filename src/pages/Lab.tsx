import { lazy, Suspense } from 'react'
import { useParams } from 'react-router'
import { domain, getLab, labs, type Lab, type LabId } from '@/content'
import { getRoom } from '@/labs/experiments'
import { usePage } from '@/lib/hooks'
import { Waiting } from '@/labs/engine/Waiting'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { NotFound } from './Fallback'
import { RoomPage } from './LabRoom'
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
    <div data-tone={d.stratum}>
      <section className={s.area} aria-label="Workspace">
        <header className={s.head}><RisingText>{lab.question}</RisingText><p>{lab.summary}</p><h2 className="sr-only">The bench</h2></header>
        <Suspense fallback={<Waiting />}><Bench /></Suspense>
      </section>
      <section className={`wrap ${s.after}`}>
        <h2>Things to try</h2>
        <ol>{lab.tryThis.map((t) => <li key={t}>{t}</li>)}</ol>
        <nav aria-label="Go on">
          <Go to={`/explore/${d.id}`}><span>The ideas behind this</span><strong>{d.name}</strong></Go>
          <Go to={`/lab/${next.id}`} data-tone={domain(next.domain).stratum}><span>Next instrument</span><strong>{next.name}</strong></Go>
        </nav>
      </section>
    </div>
  )
}

/** The fourteen laboratories and the six quick instruments share this address. */
export function Component() {
  const id = useParams().id!, lab = getLab(id), room = getRoom(id)
  if (room) return <RoomPage key={id} room={room} />
  return lab ? <Page key={lab.id} lab={lab} /> : <NotFound />
}
