import { topic, topicHref } from '@/content'
import { networkToolPages } from '@/networks/tools'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from '../systems/systems.module.css'

export function Component() {
  usePage('Network tools', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Tools' }], { href: '/networks/tools', title: 'Network tools', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Ask the network</RisingText>
        <p className="lead">{networkToolPages.length} tools. Each answers one question, and is often misread in the same way.</p>
        <p className="muted" style={{ maxWidth: '68ch' }}>The outputs are invented, with addresses that are kept for examples. Record and scan only on machines that are yours, or where you were asked in writing.</p>
        <nav className={own.jump} aria-label="Tools">{networkToolPages.map((t) => <Go key={t.id} className="link" to={`#${t.id}`}>{t.name}</Go>)}</nav>
      </header>
      <section className="wrap" style={{ marginTop: 'var(--s6)' }}>
        {networkToolPages.map((t) => (
          <article key={t.id} id={t.id} className={own.tool}>
            <div><h3>{t.name}</h3><p>{t.purpose}</p><p className="small">{t.system}</p></div>
            <div>
              <pre className={own.shell} tabIndex={0} aria-label={`${t.name}, command and example`}><b>{t.command}</b>{`\n\n${t.output}`}</pre>
              <dl className={own.facts}>
                <div><dt>How to read it</dt><dd><Rich text={t.read} /></dd></div>
                <div><dt>A common mistake</dt><dd><Rich text={t.mistake} /></dd></div>
                {t.care && <div><dt>Mind this</dt><dd><Rich text={t.care} /></dd></div>}
              </dl>
              <p className={own.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
            </div>
          </article>
        ))}
      </section>
      <div className={c.end} />
    </div>
  )
}
