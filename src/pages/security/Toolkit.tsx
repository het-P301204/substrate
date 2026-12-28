import { useSearchParams } from 'react-router'
import { topic, topicHref } from '@/content'
import { toolCategories, type ToolCategory } from '@/security'
import { securityToolPages } from '@/security/toolkit'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import own from '../systems/systems.module.css'
import n from '../networks/networks.module.css'
import x from './security.module.css'

const words = (t: (typeof securityToolPages)[number]) => `${t.name} ${t.purpose} ${t.licence} ${t.platforms} ${t.example} ${toolCategories[t.category].name}`.toLowerCase()
export function Component() {
  usePage('Security toolkit', [{ label: 'Security', to: '/security' }, { label: 'Toolkit' }], { href: '/security/toolkit', title: 'Security toolkit', type: 'engineering' }, 'connection')
  const [params, setParams] = useSearchParams(), find = params.get('find') ?? '', kind = params.get('kind') ?? 'all'
  const put = (next: Record<string, string>) => { const all = { find, kind, ...next }; setParams(Object.fromEntries(Object.entries(all).filter(([, v]) => v && v !== 'all')), { replace: true, preventScrollReset: true }) }
  const list = securityToolPages.filter((t) => (kind === 'all' || t.category === kind) && find.toLowerCase().split(/\s+/).every((w) => words(t).includes(w)))
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>What the tools are for</RisingText>
        <p className="lead">{securityToolPages.length} tools, each with what goes in, what comes out, how to read it, and what it costs. A tool finds hints. You decide what they mean.</p>
        <p className="muted" style={{ maxWidth: '68ch' }}>Use them on systems that are yours, or for which you have permission in writing. Licences were read on 26 December 2026 and may change. All outputs are invented.</p>
        <div className={n.bar}>
          <input className={n.search} type="search" value={find} onChange={(e) => put({ find: e.target.value })} placeholder="Name, purpose or licence" aria-label="Search the tools" />
          <label className={x.choose}>Kind<select value={kind} onChange={(e) => put({ kind: e.target.value })}><option value="all">All kinds</option>{(Object.keys(toolCategories) as ToolCategory[]).map((k) => <option key={k} value={k}>{toolCategories[k].name}</option>)}</select></label>
          <span className="muted small" role="status">{list.length} of {securityToolPages.length}</span>
        </div>
      </header>
      {(Object.keys(toolCategories) as ToolCategory[]).map((k) => { const tools = list.filter((t) => t.category === k); return tools.length ? (
        <section key={k} className={`wrap ${c.section}`}>
          <h2 className={c.sectionTitle}>{toolCategories[k].name}</h2><p className="muted">{toolCategories[k].about}</p>
          {tools.map((t) => (
            <article key={t.id} id={t.id} className={own.tool}>
              <div><h3>{t.name}</h3><p>{t.purpose}</p><p className="small"><strong>Licence:</strong> {t.licence}</p><p className="small"><strong>Runs on:</strong> {t.platforms}</p></div>
              <div>
                <dl className={own.facts}><div><dt>Goes in</dt><dd><Rich text={t.input} /></dd></div><div><dt>Comes out</dt><dd><Rich text={t.output} /></dd></div><div><dt>For example</dt><dd><Rich text={t.example} /></dd></div></dl>
                <div><h4 style={{ fontSize: '1rem', marginBottom: 'var(--s2)' }}>How a session goes</h4><ol className={n.how}>{t.workflow.map((w) => <li key={w}><span><Rich text={w} /></span></li>)}</ol></div>
                {t.sample && <pre className={own.shell} tabIndex={0} aria-label={`${t.name}, an invented output`}>{t.sample}</pre>}
                <dl className={own.facts}><div><dt>How to read it</dt><dd><Rich text={t.read} /></dd></div><div><dt>What it does not do</dt><dd><Rich text={t.limits} /></dd></div><div><dt>Before you use it</dt><dd><Rich text={t.legal} /></dd></div></dl>
                <p className={own.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
              </div>
            </article>
          ))}
        </section>) : null })}
      {!list.length && <p className="wrap muted">No tool fits. Try a shorter word.</p>}
      <div className={c.end} />
    </div>
  )
}
