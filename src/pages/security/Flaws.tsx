import { topic, topicHref } from '@/content'
import { flaws } from '@/security/flaws'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from '../systems/systems.module.css'

export function Component() {
  usePage('Known flaws', [{ label: 'Security', to: '/security' }, { label: 'Known flaws' }], { href: '/security/flaws', title: 'Known flaws', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>What went wrong, and what it taught</RisingText>
        <p className="lead">{flaws.length} documented flaws, each on the same points: what it uses, where the weakness lies, which border it crosses, what helps, and what remains.</p>
        <p className="muted" style={{ maxWidth: '68ch' }}>These pages explain and do not demonstrate. There is no program here that uses any of them. For your own devices, the notes of the maker count.</p>
        <nav className={own.jump} style={{ fontFamily: 'inherit' }} aria-label="Flaws">{flaws.map((f) => <Go key={f.id} className="link" to={`#${f.id}`}>{f.name}</Go>)}</nav>
      </header>
      <section className="wrap" style={{ marginTop: 'var(--s6)' }}>
        {flaws.map((f) => (
          <article key={f.id} id={f.id} className={own.tool}>
            <div><h3 style={{ fontFamily: 'inherit' }}>{f.name}</h3><p>{f.line}</p><p className="small">{f.year}, {f.kind}</p>{f.numbers.length > 0 && <p className="small">{f.numbers.join(', ')}</p>}</div>
            <div>
              <dl className={own.facts}>
                {([['Affected', f.affected], ['The feature behind it', f.feature], ['The weakness', f.weakness], ['Which border it crosses', f.boundary], ['What it can lead to', f.impact]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}
                <div><dt>What helps</dt><dd><ul style={{ display: 'grid', gap: 4 }}>{f.mitigation.map((m) => <li key={m} style={{ listStyle: 'disc', marginLeft: '1.1em' }}><Rich text={m} /></li>)}</ul></dd></div>
                <div><dt>What remains</dt><dd><Rich text={f.remains} /></dd></div><div><dt>Where it stands</dt><dd><Rich text={f.status} /></dd></div>
              </dl>
              <p className={own.sources}>{f.see && <><Go className="link" to={f.see}>See it move</Go>. </>}<Go className="link" to={topicHref(topic(f.topic))}>{topic(f.topic).name}</Go>. Sources: {f.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</p>
            </div>
          </article>
        ))}
      </section>
      <div className={c.end} />
    </div>
  )
}
