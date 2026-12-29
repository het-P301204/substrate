import '@xyflow/react/dist/base.css'
import { useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Background, BackgroundVariant, Controls, ReactFlow, type Edge } from '@xyflow/react'
import { useSearchParams } from 'react-router'
import { allBefore, domain, domains, domainsIn, getTopic, inSentence, relations, strata, threads, topic, topicHref, topics, topicsIn, type DomainId, type Relation } from '@/content'
import { connect, relationsOf } from '@/lib/atlas'
import { glideTo, useMedia, usePage } from '@/lib/hooks'
import { Button, ButtonLink, IconButton, Segmented } from '@/components/ui/controls'
import { along, around, domainNodes, narrowNodes, nodeTypes, Pick, room, sides } from './machines/atlasMap'
import s from './atlas.module.css'

const sentence = (r: Relation) => <><strong>{domain(r.from).name}</strong> {r.verb} <strong>{inSentence(domain(r.to).name)}</strong>.</>

function TopicView() {
  const [params, setParams] = useSearchParams()
  const thread = threads.find((x) => x.id === params.get('thread'))
  const t = getTopic(params.get('topic') ?? '') ?? (thread ? undefined : topic('logic-gates'))
  usePage('Technology atlas', [{ label: 'Technology atlas' }], undefined, t && domain(t.domain).stratum)
  const graph = useMemo(() => (t ? around(t) : along(thread!)), [t, thread])
  const show = (id: string) => setParams({ topic: id }, { replace: false })
  const later = t ? topics.filter((x) => allBefore(x.id).has(t.id)).length : 0
  return (
    <>
      <div className={s.canvas}>
        <Pick value={{ selected: t?.id, lit: new Set(), pick: show }}>
          <ReactFlow key={t?.id ?? thread!.id} nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: room(), maxZoom: 1.1 }} minZoom={0.2} maxZoom={1.8} nodesConnectable={false} nodesDraggable={false} aria-label={t ? `${t.name}, what it needs and what it opens up` : thread!.name}>
            <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Pick>
      </div>
      <aside className={s.panel} data-tone={t ? domain(t.domain).stratum : undefined}>
        <ViewSwitch />
        {t ? (
          <>
            <h2>{t.name}</h2>
            <p className="muted">{t.summary}</p>
            {t.prerequisites.length > 0
              ? <ul className={s.links}>{t.prerequisites.map((p) => <li key={p.topic}><button type="button" onClick={() => show(p.topic)}>Needs <strong>{inSentence(topic(p.topic).name)}</strong>, because {p.why}.</button></li>)}</ul>
              : <p>It needs nothing first.</p>}
            <p className="muted">{later ? `${later} later ${later === 1 ? 'topic builds' : 'topics build'} on it, directly or further along.` : 'Nothing here builds on it yet.'}</p>
            <ButtonLink variant="primary" to={topicHref(t)}>Open this topic</ButtonLink>
          </>
        ) : (
          <>
            <h2>{thread!.name}</h2>
            <p className="muted">{thread!.summary}</p>
            <ol className={s.chain}>{thread!.topics.map((id) => <li key={id} data-tone={domain(topic(id).domain).stratum}><button type="button" onClick={() => show(id)}>{topic(id).name}</button><p>{topic(id).summary}</p></li>)}</ol>
          </>
        )}
        <div className={s.finder}>
          <label>Topic
            <select value={t?.id ?? ''} onChange={(e) => show(e.target.value)}>
              <option value="" disabled>Choose a topic</option>
              {domains.map((d) => <optgroup key={d.id} label={d.name}>{topicsIn(d.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
            </select>
          </label>
          <h3>Follow one idea upwards</h3>
          <ul className={s.threads}>{threads.map((x) => <li key={x.id}><button type="button" aria-pressed={x === thread && !t} onClick={() => setParams({ thread: x.id })}>{x.name}</button></li>)}</ul>
        </div>
      </aside>
    </>
  )
}

function ViewSwitch() {
  const [params, setParams] = useSearchParams()
  const near = params.has('topic') || params.has('thread')
  return <Segmented label="Show" value={near ? 'topics' : 'domains'} onChange={(v) => setParams(v === 'topics' ? { topic: 'logic-gates' } : {})} options={[{ value: 'domains', label: 'Domains' }, { value: 'topics', label: 'Topics' }]} />
}

function DomainView() {
  const [selected, setSelected] = useState<DomainId>()
  const [ends, setEnds] = useState<{ from: DomainId; to: DomainId }>()
  usePage('Technology atlas', [{ label: 'Technology atlas' }], undefined, selected && domain(selected).stratum)

  const narrow = useMedia('(max-width: 700px)'), about = useRef<HTMLElement>(null)
  const route = ends && connect(ends.from, ends.to)
  const links = route ? route.links : selected ? relationsOf(selected) : []
  const lit = new Set<string>(route ? route.stops : selected ? [selected, ...links.flatMap((r) => [r.from, r.to])] : [])
  const pick = (id: string) => { setEnds(undefined); setSelected(id === selected && !ends ? undefined : id as DomainId); if (narrow) glideTo(() => about.current, 'nearest') }

  const edges = useMemo<Edge[]>(() => relations.map((r) => {
    const on = links.includes(r)
    return { id: `${r.from}-${r.to}`, source: r.from, target: r.to, ...sides(r), focusable: false, animated: on, className: on ? s.edgeOn : lit.size ? s.edgeDim : s.edge, zIndex: on ? 1 : 0 }
  }), [selected, ends])

  const d = selected && domain(selected)
  const select = (label: string, key: 'from' | 'to') => (
    <label>{label}
      <select value={ends?.[key] ?? ''} onChange={(e) => setEnds({ from: 'electronics', to: 'robotics', ...ends, [key]: e.target.value as DomainId })}>
        <option value="" disabled>Choose a domain</option>
        {strata.map((layer) => <optgroup key={layer.id} label={layer.name}>{domainsIn(layer.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
      </select>
    </label>
  )

  return (
    <>
      <div className={s.canvas} data-narrow={narrow}>
        <Pick value={{ selected: ends ? undefined : selected, lit, pick }}>
          <ReactFlow key={String(narrow)} nodes={narrow ? narrowNodes : domainNodes} panOnDrag={!narrow} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: room() }} minZoom={0.3} maxZoom={1.8} nodesConnectable={false} nodesDraggable={false} onPaneClick={() => { setSelected(undefined); setEnds(undefined) }} aria-label={`${domains.length} domains and how they connect`}>
            <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Pick>
      </div>
      <aside ref={about} className={s.panel} data-tone={d?.stratum}>
        <ViewSwitch />
        {route ? (
          <>
            <div className={s.panelHead}><h2>{route.links.length ? `${route.links.length} ${route.links.length === 1 ? 'step' : 'steps'} apart` : 'The same domain'}</h2><IconButton label="Close" onClick={() => setEnds(undefined)}><X size={18} /></IconButton></div>
            <ol className={s.chain}>{route.stops.map((id, i) => <li key={id} data-tone={domain(id).stratum}><button type="button" onClick={() => pick(id)}>{domain(id).name}</button>{route.links[i] && <p>{sentence(route.links[i])}</p>}</li>)}</ol>
          </>
        ) : d ? (
          <>
            <div className={s.panelHead}><h2>{d.name}</h2><IconButton label="Close" onClick={() => setSelected(undefined)}><X size={18} /></IconButton></div>
            <p className="muted">{d.summary}</p>
            <ul className={s.links}>{links.map((r) => { const other = r.from === d.id ? r.to : r.from; return <li key={other}><button type="button" onClick={() => pick(other)}>{sentence(r)}</button></li> })}</ul>
            <ButtonLink variant="primary" to={`/explore/${d.id}`}>Open this domain</ButtonLink>
          </>
        ) : (
          <>
            <h2>Every domain is part of another</h2>
            <p className="muted">Knowledge flows upwards here, from matter to machines. Choose a domain to see what it depends on and what depends on it.</p>
          </>
        )}
        <div className={s.finder}>
          <h3>How are two domains connected?</h3>
          {select('From', 'from')}{select('To', 'to')}
          {!ends && <Button onClick={() => { setSelected(undefined); setEnds({ from: 'electronics', to: 'infrastructure' }) }}>Try electronics to servers</Button>}
        </div>
      </aside>
    </>
  )
}

export function Component() {
  const [params] = useSearchParams()
  return (
    <div className={s.page}>
      <h1 className="sr-only">Technology atlas</h1>
      {params.has('topic') || params.has('thread') ? <TopicView /> : <DomainView />}
    </div>
  )
}
