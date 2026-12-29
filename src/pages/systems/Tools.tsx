import { topic, topicHref } from '@/content'
import { tools } from '@/systems/tools'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Entry, Facts, IndexHead, Rail, Shell } from '../engineering/frame'
import f from '../engineering/frame.module.css'

const systems = [{ id: 'linux', name: 'Linux', about: 'Type them in a terminal. All of them only look.' }, { id: 'windows', name: 'Windows', about: 'Open them with the search in the start menu, or with the command shown.' }] as const

export function Component() {
  usePage('Tools', [{ label: 'Tools of Linux and Windows' }], { href: '/systems/tools', title: 'Tools of Linux and Windows', type: 'engineering' }, 'code')
  return (
    <div data-tone="code">
      <IndexHead title="Tools of Linux and Windows" line="Ask a running system">
        <p>Each of these tools answers one question. None of them knows the answer itself: it asks the kernel, and it helps to know where.</p>
        <p>The outputs are examples, shortened. Yours will look different. To practise freely, use a virtual machine that you can throw away.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Tools" groups={systems.map((x) => ({ name: x.name, items: tools.filter((t) => t.system === x.id).map((t) => ({ id: t.id, name: t.name })) }))} />
        <div>{systems.map((x) => (
          <section key={x.id} className={f.group} aria-labelledby={x.id}>
            <div className={f.groupHead}><h2 id={x.id}>{x.name}</h2><p>{x.about}</p></div>
            {tools.filter((t) => t.system === x.id).map((t) => (
              <Entry key={t.id} id={t.id} head={<div className={f.head} data-code={x.id === 'linux'}><h3>{t.name}</h3><div><p>{t.question}</p><code>{t.command}</code></div></div>}>
                <Shell label={`${t.name}, command and example`} command={t.command} output={t.output} />
                <Facts list={[['Where the answer comes from', <Rich key="i" text={t.inside} />], ['How to read it', <Rich key="r" text={t.read} />], ...(t.care ? [['Mind this', <Rich key="c" text={t.care} />] as [string, React.ReactNode]] : [])]} />
                <p className={f.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
              </Entry>
            ))}
          </section>
        ))}</div>
      </div>
    </div>
  )
}
