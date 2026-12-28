import { topic, topicHref } from '@/content'
import { networkTables } from '@/networks/tables'
import { usePage } from '@/lib/hooks'
import { CompareTable } from '@/components/lesson/Table'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from '../systems/systems.module.css'

export function Component() {
  usePage('Networks side by side', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Side by side' }], { href: '/networks/tables', title: 'Networks side by side', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Side by side</RisingText>
        <p className="lead">{networkTables.length} tables about things that are easily confused, compared on the same points. The same tables appear in the lessons.</p>
        <nav className={own.jump} style={{ fontFamily: 'inherit' }} aria-label="Tables">{networkTables.map((t) => <Go key={t.id} className="link" to={`#${t.id}`}>{t.name}</Go>)}</nav>
      </header>
      {networkTables.map((t) => (
        <section key={t.id} id={t.id} className={`wrap ${own.table}`}>
          <h2>{t.name}</h2><p>{t.question} <Go className="link" to={topicHref(topic(t.topic))}>More about {topic(t.topic).name}</Go></p>
          <CompareTable id={t.id} caption={false} />
          <p className={own.sources}>Sources: {t.references.map((r, i) => <span key={r.url}>{i > 0 && ', '}<a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span>)}</p>
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
