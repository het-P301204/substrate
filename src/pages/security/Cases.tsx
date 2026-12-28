import { securityCaseHref, securityCases } from '@/security'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import n from '../networks/networks.module.css'

export function Component() {
  usePage('Security case studies', [{ label: 'Security', to: '/security' }, { label: 'Case studies' }], { href: '/security/cases', title: 'Security case studies', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>Six systems, layer by layer</RisingText>
        <p className="lead">A phone, a watch, a television, a laptop, a sensor, a company. For each: what rests on what, where trust ends, what could go wrong, and what is worth doing first.</p>
        <div className={c.buttons}><ButtonLink to="/learn/threat-modelling">How to look at a system</ButtonLink><ButtonLink variant="quiet" to="/security/threat-model">Make a model of your own</ButtonLink></div>
      </header>
      <section className="wrap"><ul className={n.calls}>{securityCases.map((x) => <li key={x.id}><Go to={securityCaseHref(x)}><strong>{x.question}</strong><span>{x.title}. {x.summary}</span></Go></li>)}</ul></section>
      <div className={c.end} />
    </div>
  )
}
