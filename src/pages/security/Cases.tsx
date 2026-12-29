import { getDevice } from '@/content'
import { securityCaseHref, securityCases } from '@/security'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { usePage } from '@/lib/hooks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { IndexHead } from '../engineering/frame'
import s from './cases.module.css'

export function Component() {
  usePage('Security case studies', [{ label: 'Security', to: '/security' }, { label: 'Case studies' }], { href: '/security/cases', title: 'Security case studies', type: 'engineering' }, 'connection')
  return (
    <div data-tone="connection">
      <IndexHead title="Security case studies" line="Six systems, layer by layer" tools={<><ButtonLink to="/learn/threat-modelling">How to look at a system</ButtonLink><ButtonLink variant="quiet" to="/security/threat-model">Make a model of your own</ButtonLink></>}>
        <p>A phone, a watch, a television, a laptop, a sensor, a company. For each: what rests on what, where trust ends, what could go wrong, and what is worth doing first.</p>
      </IndexHead>
      <ul className={`wrap ${s.list}`}>{securityCases.map((x) => { const d = x.device ? getDevice(x.device) : undefined; return (
        <li key={x.id}><Go to={securityCaseHref(x)} data-xray>{d ? <DeviceArt device={d} xray="hover" /> : <DomainArt id="infrastructure" />}<span><strong className="voice">{x.question}</strong><b>{x.title}</b><span>{x.summary}</span></span></Go></li>
      ) })}</ul>
    </div>
  )
}
