import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { topic, topicHref, type DeviceProfile, type Exchange, type Mode } from '@/content'
import { Blocks } from '@/components/lesson/Blocks'
import { Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { reachNames } from '../device-architecture'
import s from './connections.module.css'

/** Two or more parties, and what they say to each other, from top to bottom. */
export function ExchangeView({ exchange, mode }: { exchange: Exchange; mode: Mode }) {
  const { title, between, messages } = exchange
  const lanes = { gridTemplateColumns: `repeat(${between.length}, minmax(0, 1fr))` }
  return (
    <figure className={s.exchange}>
      <figcaption>{title}</figcaption>
      <div className={s.lanes} style={lanes}>{between.map((b) => <strong key={b}>{b}</strong>)}</div>
      <ol>
        {messages.map((m, i) => {
          const a = Math.min(m.from, m.to), b = Math.max(m.from, m.to)
          return (
            <li key={i} style={lanes}>
              {between.map((x, k) => <i key={x} style={{ gridColumn: k + 1 }} aria-hidden />)}
              <div style={{ gridColumn: `${a + 1} / ${b + 2}`, paddingInline: a === b ? 0 : `${50 / (b - a + 1)}%` }} data-way={a === b ? 'self' : m.to > m.from ? 'right' : 'left'}>
                <span className="sr-only">{between[m.from]} to {between[m.to]}: </span>
                <p><Rich text={m.text} />{mode === 'technical' && m.technical && <small><Rich text={m.technical} /></small>}</p>
                {a !== b && <b aria-hidden>{m.to < m.from && <ArrowLeft size={16} />}{m.to > m.from && <ArrowRight size={16} />}</b>}
              </div>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}

/** What a device can do by itself, and what it needs somebody else’s computer for. */
function Cloud({ cloud, mode }: { cloud: DeviceProfile['cloud']; mode: Mode }) {
  const [online, setOnline] = useState(true)
  return (
    <div className={s.cloud}>
      <Blocks mode={mode} blocks={cloud.text} />
      <div className={s.unplug} data-online={online}>
        <Switch label={online ? 'Internet connected' : 'Internet unplugged'} checked={online} onChange={setOnline} />
        <section><h4>On the device or at home</h4><ul>{cloud.local.map((x) => <li key={x}><Check size={16} strokeWidth={2} aria-hidden />{x}</li>)}</ul></section>
        <section><h4>Through the internet</h4>{cloud.online.length ? <ul data-off={!online}>{cloud.online.map((x) => <li key={x}>{online ? <Check size={16} strokeWidth={2} aria-hidden /> : <X size={16} strokeWidth={2} aria-hidden />}<span>{x}{!online && <span className="sr-only"> (stops)</span>}</span></li>)}</ul> : <p className="muted">Nothing. It never needs the internet.</p>}</section>
      </div>
    </div>
  )
}

type Reach = keyof typeof reachNames
const reaches = Object.keys(reachNames) as Reach[]
/** A point and four circles around it, lit as far as a connection carries. */
const Range = ({ n }: { n: number }) => <svg viewBox="0 0 120 56" className={s.range} aria-hidden><circle cx="4" cy="52" r="4" />{reaches.map((x, i) => <path key={x} d={`M${4 + 24 * (i + 1)} 52A${24 * (i + 1)} ${24 * (i + 1)} 0 0 0 4 ${52 - 24 * (i + 1)}`} data-on={i <= n} />)}</svg>

export function Connections({ profile, mode }: { profile: DeviceProfile; mode: Mode }) {
  return (
    <div className={s.connections}>
      <div className={s.reach}>
        {reaches.map((reach, n) => {
          const list = profile.links.filter((l) => l.reach === reach)
          return list.length > 0 && (
            <section key={reach}>
              <Range n={n} />
              <h3>{reachNames[reach]}</h3>
              <ul>{list.map((l) => <li key={l.name}><strong>{l.term ? <TermLink id={l.term}>{l.name}</TermLink> : l.name}</strong><p><Rich text={l.carries} />{mode === 'technical' && l.technical && <small><Rich text={l.technical} /></small>}{l.topic && <Go to={topicHref(topic(l.topic))} className="link small">{topic(l.topic).name}</Go>}</p></li>)}</ul>
            </section>
          )
        })}
      </div>
      <div className={s.talk}>
        <div><h3>One complete conversation</h3><ExchangeView exchange={profile.exchange} mode={mode} /></div>
        <div><h3>What it needs the internet for</h3><Cloud cloud={profile.cloud} mode={mode} /></div>
      </div>
    </div>
  )
}
