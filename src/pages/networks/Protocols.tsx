import { useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { getLesson, topic, topicHref } from '@/content'
import { protocolLayers, type ProtocolLayer } from '@/networks'
import { protocols } from '@/networks/protocols'
import { usePage } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from '../systems/systems.module.css'
import n from './networks.module.css'

export function Component() {
  usePage('Protocols', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Protocols' }], { href: '/networks/protocols', title: 'Protocol library', type: 'engineering' }, 'connection')
  const target = useLocation().hash.slice(1), [typed, setTyped] = useState('')
  const wanted = normalise(typed), shown = useMemo(() => new Set(protocols.filter((p) => !wanted || normalise(`${p.name} ${p.full} ${p.purpose} ${p.over}`).includes(wanted)).map((p) => p.id)), [wanted])
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>The languages of networks</RisingText>
        <p className="lead">{protocols.length} protocols, each on the same pattern: what it is for, how it works inside, what a message is made of, when it is used, and what goes wrong.</p>
        <input className={n.search} type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="A name, a port, a purpose" aria-label="Find a protocol" />
        <nav className={own.jump} aria-label="Protocols">{protocols.filter((p) => shown.has(p.id)).map((p) => <Go key={p.id} className="link" to={`#${p.id}`}>{p.name}</Go>)}</nav>
        {!shown.size && <p className="muted" role="status">No protocol fits “{typed}”.</p>}
      </header>
      {(Object.keys(protocolLayers) as ProtocolLayer[]).map((layer) => { const list = protocols.filter((p) => p.layer === layer && shown.has(p.id)); return list.length > 0 && (
        <section key={layer} className="wrap" aria-labelledby={`layer-${layer}`}>
          <h2 id={`layer-${layer}`} className={c.sectionTitle} style={{ marginTop: 'var(--s6)', marginBottom: 'var(--s2)' }}>{protocolLayers[layer].name}</h2><p className="muted" style={{ marginBottom: 'var(--s4)' }}>{protocolLayers[layer].about}</p>
          {list.map((p) => (
            <article key={p.id} id={p.id} className={n.entry} data-target={p.id === target}>
              <div><h3>{p.name}</h3><p>{p.purpose}</p><dl><dt>In full</dt><dd>{p.full}</dd><dt>Runs over</dt><dd>{p.over}</dd></dl></div>
              <div>
                <ol className={n.how}>{p.how.map((x) => <li key={x}><span><Rich text={x} /></span></li>)}</ol>
                <table className={n.parts}><caption className="sr-only">What a message of {p.name} is made of</caption><tbody>{p.parts.map(([field, meaning]) => <tr key={field}><th scope="row">{field}</th><td><Rich text={meaning} /></td></tr>)}</tbody></table>
                <div className={n.about}><div><h4>When it is used</h4><p><Rich text={p.when} /></p></div><div><h4>Security</h4><p><Rich text={p.security} /></p></div><div><h4>When it does not work</h4><p><Rich text={p.trouble} /></p></div></div>
                <p className={n.links}>{p.lesson && <Go className="link" to={`/learn/${p.lesson}`}>{getLesson(p.lesson)!.title}</Go>}<Go className="link" to={topicHref(topic(p.topic))}>{topic(p.topic).name}</Go>{p.see && <Go className="link" to={p.see}>{p.see.startsWith('/lab') ? 'Try it in the lab' : 'See it move'}</Go>}<span>Sources: {p.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</span></p>
              </div>
            </article>
          ))}
        </section>) })}
      <div className={c.end} />
    </div>
  )
}
