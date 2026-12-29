import { Binary, KeyRound, PhoneCall, Radar, Scale, ShieldQuestion, Sigma, type LucideIcon } from 'lucide-react'
import { designs } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { faults } from '@/networks'
import { incidents } from '@/security'
import { Go } from '@/components/ui/Go'
import { IndexHead } from './engineering/frame'
import { Instruments } from './lab/Instruments'
import s from './lab/workspaces.module.css'

const cases: { to: string; name: string; about: string; icon: LucideIcon }[] = [
  { to: '/security/soc', name: 'Watch room', about: `${incidents.length} alarms at an invented bakery. Read the logs, and decide what to do.`, icon: Radar },
  { to: '/networks/troubleshoot', name: 'Find the fault', about: `${faults.length} calls for help. Choose your tests well, and name the cause.`, icon: PhoneCall },
]
const tools: typeof cases = [
  { to: '/networks/calculator', name: 'Address calculator', about: 'Subnets of IPv4 and IPv6, with every step shown.', icon: Binary },
  { to: '/engineering/design', name: 'Design exercises', about: `${designs.length} sums from almost every device, from a voltage divider to a battery.`, icon: Sigma },
  { to: '/security/threat-model', name: 'Threat model', about: 'Describe a system of your own, and get a report about what could go wrong.', icon: ShieldQuestion },
  { to: '/security/risk', name: 'Risk and controls', about: 'Eight risks, thirteen measures and twenty days of work. Spend them well.', icon: Scale },
  { to: '/security/crypto', name: 'Cryptography workshop', about: 'Real hashes, locks and signatures, calculated in your browser.', icon: KeyRound },
]
const List = ({ list }: { list: typeof cases }) => <ul className={s.list}>{list.map(({ to, name, about, icon: Icon }) => <li key={to}><Go to={to}><Icon size={24} strokeWidth={1.5} aria-hidden /><strong>{name}</strong><span>{about}</span></Go></li>)}</ul>

/** The places to work that are not a bench with parts. They used to be spread over four fields. */
export function Component() {
  usePage('Workspaces', [])
  return (
    <div data-tone="connection">
      <IndexHead title="Workspaces"><p>Cases to solve, tools to calculate and plan with, and small instruments that answer one question each.</p></IndexHead>
      <section className={`wrap ${s.part}`} aria-labelledby="cases"><h2 id="cases">Cases to solve</h2><List list={cases} /></section>
      <section className={`wrap ${s.part}`} aria-labelledby="tools"><h2 id="tools">Calculate and plan</h2><List list={tools} /></section>
      <Instruments />
    </div>
  )
}
