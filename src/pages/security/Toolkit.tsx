import { useSearchParams } from 'react-router'
import { topic, topicHref } from '@/content'
import { toolCategories, type ToolCategory } from '@/security'
import { securityToolPages } from '@/security/toolkit'
import { usePage, useTyped } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Entry, Facts, Find, IndexHead, Rail, Shell } from '../engineering/frame'
import f from '../engineering/frame.module.css'
import s from './toolkit.module.css'

type Tool = (typeof securityToolPages)[number]
const words = (t: Tool) => `${t.name} ${t.purpose} ${t.licence} ${t.platforms} ${t.example} ${toolCategories[t.category].name}`.toLowerCase()
const all = Object.keys(toolCategories) as ToolCategory[]

const Body = ({ t }: { t: Tool }) => (
  <>
    <Facts list={[['Goes in', <Rich key="i" text={t.input} />], ['Comes out', <Rich key="o" text={t.output} />], ['For example', <Rich key="e" text={t.example} />]]} />
    <div className={s.session} data-sample={!!t.sample}><div><h4>How a session goes</h4><ol>{t.workflow.map((w) => <li key={w}><Rich text={w} /></li>)}</ol></div>{t.sample && <Shell label={`${t.name}, an invented output`} output={t.sample} />}</div>
    <Facts list={[['How to read it', <Rich key="r" text={t.read} />], ['What it does not do', <Rich key="l" text={t.limits} />], ['Before you use it', <Rich key="b" text={t.legal} />], ['Runs on', t.platforms]]} />
    <p className={f.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
  </>
)

export function Component() {
  usePage('Security toolkit', [{ label: 'Security', to: '/security' }, { label: 'Toolkit' }], { href: '/security/toolkit', title: 'Security toolkit', type: 'engineering' }, 'connection')
  const [params, setParams] = useSearchParams(), find = params.get('find') ?? '', kind = params.get('kind') ?? 'all'
  const put = (key: string, value: string) => setParams((old) => { const next = new URLSearchParams(old); if (value && value !== 'all') next.set(key, value); else next.delete(key); return next }, { replace: true, preventScrollReset: true })
  const [text, setText] = useTyped(find, (v) => put('find', v))
  const list = securityToolPages.filter((t) => (kind === 'all' || t.category === kind) && find.toLowerCase().split(/\s+/).every((w) => words(t).includes(w))), groups = all.map((k) => ({ k, tools: list.filter((t) => t.category === k) })).filter((g) => g.tools.length)
  return (
    <div data-tone="connection">
      <IndexHead title="What the tools are for">
        <p>{securityToolPages.length} tools, each with what goes in, what comes out, how to read it, and what it costs. A tool finds hints. You decide what they mean.</p>
        <p>Use them on systems that are yours, or for which you have permission in writing. Licences were read on 26 December 2026 and may change. All outputs are invented.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Tools" groups={groups.map((g) => ({ name: toolCategories[g.k].name, items: g.tools.map((t) => ({ id: t.id, name: t.name })) }))}
          head={<div className={s.head}><Find label="Search the tools" value={text} onValue={setText} hint="Name or licence" found={`${list.length} of ${securityToolPages.length}`} /><label className={s.kind}><span className="sr-only">Kind</span><select value={kind} onChange={(e) => put('kind', e.target.value)}><option value="all">All kinds</option>{all.map((k) => <option key={k} value={k}>{toolCategories[k].name}</option>)}</select></label></div>} />
        <div>
          {groups.map((g) => (
            <section key={g.k} className={f.group} aria-labelledby={`kind-${g.k}`}>
              <div className={f.groupHead}><h2 id={`kind-${g.k}`}>{toolCategories[g.k].name}</h2><p>{toolCategories[g.k].about}</p></div>
              {g.tools.map((t) => <Entry key={t.id} id={t.id} head={<div className={f.head}><h3>{t.name}</h3><div><p>{t.purpose}</p><small>Licence: {t.licence}</small></div></div>}><Body t={t} /></Entry>)}
            </section>
          ))}
          {!list.length && <p className="muted">No tool fits. Try a shorter word.</p>}
        </div>
      </div>
    </div>
  )
}
