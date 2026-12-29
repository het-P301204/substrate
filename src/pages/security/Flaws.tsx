import { topic, topicHref } from '@/content'
import { flaws } from '@/security/flaws'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { IndexHead, Rail } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import s from './flaws.module.css'

export function Component() {
  usePage('Known flaws', [{ label: 'Security', to: '/security' }, { label: 'Known flaws' }], { href: '/security/flaws', title: 'Known flaws', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <IndexHead title="What went wrong, and what it taught">
        <p>{flaws.length} documented flaws, each on the same points: what it uses, where the weakness lies, which border it crosses, what helps, and what remains.</p>
        <p>These pages explain and do not demonstrate. There is no program here that uses any of them. For your own devices, the notes of the maker count.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Flaws" groups={[{ items: flaws.map((x) => ({ id: x.id, name: x.name, note: x.year })) }]} />
        <div>{flaws.map((x) => (
          <article key={x.id} id={x.id} className={s.flaw}>
            <header><p className="data">{x.year}, {x.kind}{x.numbers.length > 0 && `, ${x.numbers.join(', ')}`}</p><h2>{x.name}</h2><p className="voice">{x.line}</p></header>
            <div className={s.story}>
              <dl>{([['The feature behind it', x.feature], ['The weakness', x.weakness], ['Which border it crosses', x.boundary], ['What it can lead to', x.impact], ['Affected', x.affected]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}</dl>
              <div className={s.help}><h3>What helps</h3><ul>{x.mitigation.map((m) => <li key={m}><Rich text={m} /></li>)}</ul><h3>What remains</h3><p><Rich text={x.remains} /></p><h3>Where it stands</h3><p><Rich text={x.status} /></p></div>
            </div>
            <p className={f.sources}>{x.see && <><Go className="link" to={x.see}>See it move</Go>. </>}<Go className="link" to={topicHref(topic(x.topic))}>{topic(x.topic).name}</Go>. Sources: {x.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</p>
          </article>
        ))}</div>
      </div>
    </div>
  )
}
