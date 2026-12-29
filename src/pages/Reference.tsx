import { glossary } from '@/content'
import { handbook } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { networkTools, protocolList } from '@/networks'
import { flawList, securityTools } from '@/security'
import { toolList } from '@/systems'
import { Go } from '@/components/ui/Go'
import { IndexHead } from './engineering/frame'
import s from './reference/reference.module.css'

const shelves: { name: string; items: { to: string; name: string; about: string }[] }[] = [
  { name: 'Words and drawings', items: [
    { to: '/reference/glossary', name: 'Glossary', about: `${glossary.length} words, explained once` },
    { to: '/reference/diagrams', name: 'Diagrams', about: 'The drawings of devices, domains and ideas' },
  ] },
  { name: 'Parts and protocols', items: [
    { to: '/engineering/handbook', name: 'Handbook', about: `${handbook.length} pages on parts, sensors, motors, interfaces and instruments` },
    { to: '/networks/protocols', name: 'Protocols', about: `${protocolList.length} languages of networks, each on one pattern` },
    { to: '/security/flaws', name: 'Known flaws', about: `${flawList.length} documented ones, and what they taught` },
  ] },
  { name: 'Side by side', items: [
    { to: '/systems/tables', name: 'Computers side by side', about: 'Processors, memory, systems and storage' },
    { to: '/networks/tables', name: 'Networks side by side', about: 'Cables, addresses, transport and routing' },
    { to: '/security/tables', name: 'Security side by side', about: 'Attacks, protections, standards and roles' },
  ] },
  { name: 'Tools', items: [
    { to: '/systems/tools', name: 'Tools of Linux and Windows', about: `${toolList.length} tools that look into a running computer` },
    { to: '/networks/tools', name: 'Network tools', about: `${networkTools.length} tools that ask a network` },
    { to: '/security/toolkit', name: 'Security tools', about: `${securityTools.length} tools, and what each is for` },
  ] },
  { name: 'Sources', items: [
    { to: '/engineering/references', name: 'Sources for hardware', about: 'Datasheets, manuals and standards' },
    { to: '/systems/references', name: 'Sources for computers', about: 'Manuals of processors and systems' },
    { to: '/networks/references', name: 'Sources for networks', about: 'RFCs and standards' },
    { to: '/security/references', name: 'Sources for security', about: 'Guides, catalogues and standards' },
  ] },
]
/** One place to look things up. The pages stood in the library and in four fields before. */
export function Component() {
  usePage('Reference', [])
  return (
    <div data-tone="logic">
      <IndexHead title="Reference"><p>Things to look up while you study or build. The search finds each single entry as well.</p></IndexHead>
      <div className={`wrap ${s.shelves}`}>{shelves.map((x) => <section key={x.name}><h2>{x.name}</h2><ul>{x.items.map((i) => <li key={i.to}><Go to={i.to}><strong>{i.name}</strong><span>{i.about}</span></Go></li>)}</ul></section>)}</div>
    </div>
  )
}
