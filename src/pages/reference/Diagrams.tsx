import { useState, type ReactNode } from 'react'
import { devices, domains, inSentence, topic, topicHref, type ArtId } from '@/content'
import { usePage } from '@/lib/hooks'
import { Dialog } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { IndexHead } from '@/pages/engineering/frame'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import s from './lists.module.css'

interface Diagram { id: string; name: string; text: string; to: string; art: ReactNode }
const areas: Diagram[] = domains.map((d) => ({ id: d.id, name: d.name, text: d.summary, to: `/learn/${d.id}`, art: <DomainArt id={d.id} /> }))
const ideaArt: [string, ArtId][] = [['electric-charge', 'physics'], ['semiconductor-materials', 'semiconductors'], ['source-to-machine-code', 'programming'], ['smartwatches', 'smart-devices']]
const ideas: Diagram[] = ideaArt.map(([id, art]) => { const t = topic(id); return { id, name: t.name, text: t.summary, to: topicHref(t), art: <DomainArt id={t.domain} art={art} /> } })
const objects: Diagram[] = devices.map((d) => ({ id: d.id, name: d.name, text: d.summary, to: `/how-things-work/${d.id}`, art: <DeviceArt device={d} xray="on" /> }))

export function Component() {
  usePage('Diagrams', [{ label: 'Diagrams' }])
  const [open, setOpen] = useState<Diagram>()
  const wall = (title: string, list: Diagram[]) => (
    <section className={s.wall}>
      <h2>{title}</h2>
      <ul>{list.map((d) => <li key={d.id}><button type="button" onClick={() => setOpen(d)}>{d.art}<span>{d.name}</span></button></li>)}</ul>
    </section>
  )
  return (
    <div data-tone="logic">
      <IndexHead title="Diagrams"><p>The drawings of devices, domains and ideas on one wall. Choose one to see it large, and to go where it belongs.</p></IndexHead>
      <div className="wrap">
      {wall('Inside devices', objects)}
      {wall('Domains', areas)}
      {wall('Ideas', ideas)}
      <Dialog title={open?.name ?? 'Diagram'} open={!!open} onClose={() => setOpen(undefined)}>
        {open && <>{open.art}<p className="muted">{open.text}</p><div><ButtonLink variant="primary" to={open.to}>Go to {inSentence(open.name)}</ButtonLink></div></>}
      </Dialog>
      </div>
    </div>
  )
}
