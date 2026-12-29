import { useMemo, useState } from 'react'
import { getLesson, topic, topicHref } from '@/content'
import { protocolLayers, type ProtocolLayer } from '@/networks'
import { protocols } from '@/networks/protocols'
import { usePage } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Entry, Facts, Find, IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import s from './protocols.module.css'

type Protocol = (typeof protocols)[number]
const Body = ({ p }: { p: Protocol }) => (
  <>
    <div className={s.inside}>
      <ol>{p.how.map((x) => <li key={x}><Rich text={x} /></li>)}</ol>
      <table><caption className="sr-only">What a message of {p.name} is made of</caption><tbody>{p.parts.map(([field, meaning]) => <tr key={field}><th scope="row">{field}</th><td><Rich text={meaning} /></td></tr>)}</tbody></table>
    </div>
    <Facts list={[['When it is used', <Rich key="w" text={p.when} />], ['Security', <Rich key="s" text={p.security} />], ['When it does not work', <Rich key="t" text={p.trouble} />]]} />
    <p className={s.links}>{p.lesson && <Go className="link" to={`/learn/${p.lesson}`}>{getLesson(p.lesson)!.title}</Go>}<Go className="link" to={topicHref(topic(p.topic))}>{topic(p.topic).name}</Go>{p.see && <Go className="link" to={p.see}>{p.see.startsWith('/lab') ? 'Try it in the lab' : 'See it move'}</Go>}<span>Sources: {p.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</span></p>
  </>
)

export function Component() {
  usePage('Protocols', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Protocols' }], { href: '/networks/protocols', title: 'Protocol library', type: 'engineering' }, 'connection')
  const [typed, setTyped] = useState(''), wanted = normalise(typed), list = useMemo(() => protocols.filter((p) => !wanted || normalise(`${p.name} ${p.full} ${p.purpose} ${p.over}`).includes(wanted)), [wanted])
  const groups = (Object.keys(protocolLayers) as ProtocolLayer[]).map((k) => ({ k, list: list.filter((p) => p.layer === k) })).filter((g) => g.list.length)
  return (
    <div data-tone="connection">
      <IndexHead title="The languages of networks"><p>{protocols.length} protocols, each on the same pattern: what it is for, how it works inside, what a message is made of, when it is used, and what goes wrong.</p></IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Protocols" groups={groups.map((g) => ({ name: protocolLayers[g.k].name, items: g.list.map((p) => ({ id: p.id, name: p.name })) }))} head={<Find label="Find a protocol" value={typed} onValue={setTyped} hint="Name or port" found={wanted ? `${list.length} of ${protocols.length}` : `${protocols.length} in all`} />} />
        <div>
          {!list.length && <p className="muted">No protocol fits “{typed}”.</p>}
          {groups.map((g) => (
            <section key={g.k} className={f.group} aria-labelledby={`layer-${g.k}`}>
              <div className={f.groupHead}><h2 id={`layer-${g.k}`}>{protocolLayers[g.k].name}</h2><p>{protocolLayers[g.k].about}</p></div>
              {g.list.map((p) => <Entry key={p.id} id={p.id} head={<div className={`${f.head} ${s.head}`}><div><h3>{p.name}</h3><small>{p.full}</small></div><div><p>{p.purpose}</p><small>Runs over: {p.over}</small></div></div>}><Body p={p} /></Entry>)}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
