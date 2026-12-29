import { securityReferenceCount, securityReferences } from '@/security/references'
import { usePage } from '@/lib/hooks'
import { ReferenceIndex } from '../engineering/ReferenceIndex'

export function Component() {
  usePage('References for security', [{ label: 'Sources for security' }], { href: '/security/references', title: 'References for security', type: 'engineering' }, 'connection')
  return <ReferenceIndex title="Sources for security" tone="connection" groups={securityReferences} lead={`${securityReferenceCount} documents: standards, guides by public bodies, research papers and manuals. Each was opened on 26 December 2026. A standard says what should be done, a guide how, and a paper what was found. None of them says that a product is secure.`} />
}
