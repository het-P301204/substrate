import { faultHref, faults } from '@/networks'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import n from './networks.module.css'

export function Component() {
  usePage('Find the fault', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Find the fault' }], { href: '/networks/troubleshoot', title: 'Find the fault', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Somebody calls</RisingText>
        <p className="lead">Nine people describe what does not work. You choose the tests, read the answers, and name the cause. The networks are invented. The faults are the ones that everybody meets.</p>
        <div className={c.buttons}><ButtonLink to="/learn/network-troubleshooting">Read about the method first</ButtonLink><ButtonLink variant="quiet" to="/networks/tools">The tools</ButtonLink></div>
      </header>
      <section className="wrap"><ul className={n.calls}>{faults.map((f) => <li key={f.id}><Go to={faultHref(f)}><strong>{f.report}</strong><span>{f.title}</span></Go></li>)}</ul></section>
      <div className={c.end} />
    </div>
  )
}
