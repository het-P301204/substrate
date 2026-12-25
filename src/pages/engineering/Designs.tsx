import { designHref, designs } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

export function Component() {
  usePage('Design exercises', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Design exercises' }], undefined, 'matter')
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}><RisingText>Choose the values yourself</RisingText><p className="lead">Eight tasks that come up in almost every device. Say what you need, follow the sum step by step, and see which parts it leads to and what to expect from them.</p></header>
      <section className={`wrap ${c.section}`}><ul className={s.areas}>{designs.map((d) => <li key={d.id}><Go to={designHref(d)}><strong>{d.title}</strong><span>{d.question} {d.summary}</span></Go></li>)}</ul></section>
      <div className={c.end} />
    </div>
  )
}
