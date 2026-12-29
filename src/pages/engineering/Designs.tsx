import { designHref, designs } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { Go } from '@/components/ui/Go'
import { IndexHead } from './frame'
import s from './designs.module.css'

export function Component() {
  usePage('Design exercises', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Design exercises' }], undefined, 'matter')
  return (
    <div data-tone="matter">
      <IndexHead title="Choose the values yourself"><p>Eight tasks that come up in almost every device. Say what you need, follow the sum step by step, and see which parts it leads to and what to expect from them.</p></IndexHead>
      <ol className={`wrap ${s.list}`}>{designs.map((d) => <li key={d.id}><Go to={designHref(d)}><h2 className="voice">{d.question}</h2><strong>{d.title}</strong><span>{d.summary}</span></Go></li>)}</ol>
    </div>
  )
}
