import { systemReferenceCount, systemReferences } from '@/systems/references'
import { usePage } from '@/lib/hooks'
import { ReferenceIndex } from '../engineering/ReferenceIndex'

export function Component() {
  usePage('References for computers and systems', [{ label: 'Sources for computers' }], { href: '/systems/references', title: 'References for computers and systems', type: 'engineering' }, 'code')
  return <ReferenceIndex title="Sources for computers" tone="code" groups={systemReferences} lead={`${systemReferenceCount} documents: free books, manuals, standards and the makers’ own descriptions. Each was opened on 25 December 2026. Systems change, so look at the version before you rely on a detail.`} />
}
