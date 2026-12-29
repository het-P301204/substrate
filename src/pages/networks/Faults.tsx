import { faultHref, faults } from '@/networks'
import { usePage } from '@/lib/hooks'
import { Rise } from '@/components/stage/kit'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { IndexHead } from '../engineering/frame'
import s from './faults.module.css'

export function Component() {
  usePage('Find the fault', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Find the fault' }], { href: '/networks/troubleshoot', title: 'Find the fault', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <IndexHead title="Somebody calls" tools={<><ButtonLink to="/learn/network-troubleshooting">Read about the method first</ButtonLink><ButtonLink variant="quiet" to="/networks/tools">The tools</ButtonLink></>}>
        <p>Nine people describe what does not work. You choose the tests, read the answers, and name the cause. The networks are invented. The faults are the ones that everybody meets.</p>
      </IndexHead>
      <ul className={`wrap ${s.calls}`}>{faults.map((f, i) => <Rise as="li" key={f.id} order={i % 2}><Go to={faultHref(f)}><span className="voice">{f.report}</span><small>{f.title}</small></Go></Rise>)}</ul>
    </div>
  )
}
