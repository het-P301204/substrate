import { referenceCount, referenceGroups } from '@/engineering/references'
import { usePage } from '@/lib/hooks'
import { ReferenceIndex } from './ReferenceIndex'

export function Component() {
  usePage('Technical references', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'References' }], { href: '/engineering/references', title: 'Technical references', type: 'engineering' }, 'matter')
  return <ReferenceIndex title="Read what the makers wrote" tone="matter" groups={referenceGroups} lead={`${referenceCount} documents. Nearly all come from those who make the chip, the tool or the standard. Each was opened on 25 December 2026. Documents change, so look at the date before you trust a number.`} />
}
