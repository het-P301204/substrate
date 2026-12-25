import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { domain, topic, topicHref, type ComponentDetail, type Diagram } from '@/content'
import { glideTo } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Figure } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { DiagramView } from './DiagramView'
import { readLink } from './links'
import s from './diagram.module.css'

/** A diagram and its parts. Choosing a part, in either place, explains it and lights up what it talks to. */
export function Explorer({ diagram, components, picked, onPick }: { diagram: Diagram; components: ComponentDetail[]; /** Set both to decide from outside which part is open. */ picked?: string; onPick?: (id?: string) => void }) {
  const mode = useStore((state) => state.mode)
  const [own, setOwn] = useState<string>()
  const open = onPick ? picked : own
  const setOpen = onPick ?? setOwn
  const list = useRef<HTMLUListElement>(null)
  const known = new Set(components.map((x) => x.id))
  const near = open && [open, ...diagram.links.map(readLink).flatMap((l) => (l.from === open ? [l.to] : l.to === open ? [l.from] : []))]
  const pick = (id: string) => setOpen(id === open ? undefined : id)
  const fromDrawing = (id: string) => {
    if (!known.has(id)) return
    pick(id)
    glideTo(() => list.current?.querySelector(`[data-part="${id}"]`), 'nearest')
  }
  return (
    <div className={s.explorer}>
      <Figure caption="Choose a part, here or in the list, to see what it does and what it is connected to.">
        <DiagramView diagram={diagram} selected={open} lit={near || undefined} onPick={fromDrawing} />
      </Figure>
      <ul ref={list} className={s.parts}>
        {components.map((x) => (
          <li key={x.id} data-part={x.id} data-open={open === x.id}>
            <button type="button" aria-expanded={open === x.id} onClick={() => pick(x.id)}><strong>{x.name}</strong><span>{x.purpose}</span><Plus size={18} strokeWidth={1.75} aria-hidden /></button>
            {open === x.id && (
              <div className={s.detail}>
                {x.what && <p><Rich text={x.what} /></p>}
                <p><Rich text={(mode === 'technical' && x.technical) || x.how} /></p>
                <dl>
                  <dt>Takes in</dt><dd><Rich text={x.inputs} /></dd>
                  <dt>Gives out</dt><dd><Rich text={x.outputs} /></dd>
                  <dt>Connects to</dt><dd><Rich text={x.connects} /></dd>
                  {x.common && <><dt>Commonly</dt><dd><Rich text={x.common} /></dd></>}
                  {x.fails && <><dt>If it fails</dt><dd><Rich text={x.fails} /></dd></>}
                </dl>
                {x.topic && <p className="small" data-tone={domain(topic(x.topic).domain).stratum}><Go to={topicHref(topic(x.topic))} className="link">{topic(x.topic).name}</Go></p>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
