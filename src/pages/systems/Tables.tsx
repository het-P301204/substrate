import { tables } from '@/systems/tables'
import { usePage } from '@/lib/hooks'
import { TableIndex } from './TableIndex'

export function Component() {
  usePage('Side by side', [{ label: 'Computers and systems', to: '/systems' }, { label: 'Side by side' }], { href: '/systems/tables', title: 'Side by side', type: 'engineering' }, 'logic')
  return <TableIndex tables={tables} tone="logic" lead="Things that are easily confused, compared on the same points. The same tables appear in the lessons." />
}
