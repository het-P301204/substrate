import { useState, type ReactNode } from 'react'
import { devices, domains, inSentence } from '@/content'
import { usePage } from '@/lib/hooks'
import { Dialog } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import s from './library.module.css'

interface Diagram { id: string; name: string; text: string; to: string; art: ReactNode }
const subjects: Diagram[] = domains.map((d) => ({ id: d.id, name: d.name, text: d.summary, to: `/explore/${d.id}`, art: <DomainArt id={d.id} /> }))
const objects: Diagram[] = devices.map((d) => ({ id: d.id, name: d.name, text: d.summary, to: `/how-things-work/${d.id}`, art: <DeviceArt device={d} xray="on" /> }))

export function Component() {
  usePage('Diagrams', [{ label: 'Library', to: '/library' }, { label: 'Diagrams' }])
  const [open, setOpen] = useState<Diagram>()
  const wall = (title: string, list: Diagram[]) => (
    <section className={s.wall}>
      <h2>{title}</h2>
      <ul>{list.map((d) => <li key={d.id}><button type="button" onClick={() => setOpen(d)}>{d.art}<span>{d.name}</span></button></li>)}</ul>
    </section>
  )
  return (
    <>
      {wall('Inside devices', objects)}
      {wall('Subjects', subjects)}
      <Dialog title={open?.name ?? 'Diagram'} open={!!open} onClose={() => setOpen(undefined)}>
        {open && <>{open.art}<p className="muted">{open.text}</p><div><ButtonLink variant="primary" to={open.to}>Go to {inSentence(open.name)}</ButtonLink></div></>}
      </Dialog>
    </>
  )
}
