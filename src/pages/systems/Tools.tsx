import { topic, topicHref } from '@/content'
import { tools } from '@/systems/tools'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from './systems.module.css'

const systems = [{ id: 'linux', name: 'Linux', about: 'Type them in a terminal. All of them only look.' }, { id: 'windows', name: 'Windows', about: 'Open them with the search in the start menu, or with the command shown.' }] as const

export function Component() {
  usePage('Tools', [{ label: 'Computers and systems', to: '/systems' }, { label: 'Tools' }], { href: '/systems/tools', title: 'Tools of Linux and Windows', type: 'engineering' }, 'code')
  return (
    <div data-tone="code">
      <header className={`wrap ${c.head}`}>
        <RisingText>Ask a running system</RisingText>
        <p className="lead">Each of these tools answers one question. None of them knows the answer itself: it asks the kernel, and it helps to know where.</p>
        <p className="muted" style={{ maxWidth: '68ch' }}>The outputs are examples, shortened. Yours will look different. To practise freely, use a virtual machine that you can throw away.</p>
        <nav className={own.jump} aria-label="Tools">{tools.map((t) => <Go key={t.id} className="link" to={`#${t.id}`}>{t.name}</Go>)}</nav>
      </header>
      {systems.map((x) => (
        <section key={x.id} className="wrap" aria-labelledby={x.id}>
          <h2 id={x.id} className={c.sectionTitle} style={{ marginTop: 'var(--s6)' }}>{x.name}</h2><p className="muted" style={{ marginBottom: 'var(--s4)' }}>{x.about}</p>
          {tools.filter((t) => t.system === x.id).map((t) => (
            <article key={t.id} id={t.id} className={own.tool}>
              <div><h3>{t.name}</h3><p>{t.question}</p></div>
              <div>
                <pre className={own.shell} tabIndex={0} aria-label={`${t.name}, command and example`}><b>{t.command}</b>{t.output && `\n${t.output}`}</pre>
                <dl className={own.facts}>
                  <div><dt>Where the answer comes from</dt><dd><Rich text={t.inside} /></dd></div>
                  <div><dt>How to read it</dt><dd><Rich text={t.read} /></dd></div>
                  {t.care && <div><dt>Mind this</dt><dd><Rich text={t.care} /></dd></div>}
                </dl>
                <p className={own.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
              </div>
            </article>
          ))}
        </section>
      ))}
      <div className={c.end} />
    </div>
  )
}
