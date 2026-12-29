import { networkReferenceCount, networkReferences } from '@/networks/references'
import { usePage } from '@/lib/hooks'
import { ReferenceIndex } from '../engineering/ReferenceIndex'

export function Component() {
  usePage('References for networks', [{ label: 'Networks and internet', to: '/networks' }, { label: 'References' }], { href: '/networks/references', title: 'References for networks', type: 'engineering' }, 'connection')
  return <ReferenceIndex title="Where it is written down" tone="connection" groups={networkReferences} lead={`${networkReferenceCount} documents: standards of the internet, manuals, and descriptions by those who run networks. Each was opened on 25 December 2026. A standard says how something should work. What a device really does is in its own manual.`} />
}
