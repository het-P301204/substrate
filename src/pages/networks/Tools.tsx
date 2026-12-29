import { topic, topicHref } from '@/content'
import { networkToolPages } from '@/networks/tools'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { Entry, Facts, IndexHead, Rail, Shell } from '../engineering/frame'
import f from '../engineering/frame.module.css'

export function Component() {
  usePage('Network tools', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Tools' }], { href: '/networks/tools', title: 'Network tools', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <IndexHead title="Ask the network">
        <p>{networkToolPages.length} tools. Each answers one question, and is often misread in the same way.</p>
        <p>The outputs are invented, with addresses that are kept for examples. Record and scan only on machines that are yours, or where you were asked in writing.</p>
      </IndexHead>
      <div className={`wrap ${f.body}`}>
        <Rail label="Tools" groups={[{ items: networkToolPages.map((t) => ({ id: t.id, name: t.name })) }]} />
        <div className={f.group}>
          <h2 className="sr-only">All tools</h2>
          {networkToolPages.map((t) => (
            <Entry key={t.id} id={t.id} head={<div className={f.head} data-code><h3>{t.name}</h3><div><p>{t.purpose} <small>{t.system}</small></p><code>{t.command}</code></div></div>}>
              <Shell label={`${t.name}, command and example`} command={`${t.command}\n`} output={t.output} />
              <Facts list={[['How to read it', <Rich key="r" text={t.read} />], ['A common mistake', <Rich key="m" text={t.mistake} />], ...(t.care ? [['Mind this', <Rich key="c" text={t.care} />] as [string, React.ReactNode]] : [])]} />
              <p className={f.sources}><Go className="link" to={topicHref(topic(t.topic))}>{topic(t.topic).name}</Go>. Source: <a className="link" href={t.reference.url} target="_blank" rel="noreferrer">{t.reference.title}</a>, {t.reference.publisher}</p>
            </Entry>
          ))}
        </div>
      </div>
    </div>
  )
}
