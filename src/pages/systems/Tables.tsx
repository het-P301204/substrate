import { tables } from '@/systems/tables'
import { usePage } from '@/lib/hooks'
import { TableIndex } from './TableIndex'

export function Component() {
  usePage('Side by side', [{ label: 'Computers side by side' }], { href: '/systems/tables', title: 'Side by side', type: 'engineering' }, 'logic')
  return <TableIndex title="Computers side by side" tables={tables} tone="logic" lead="Things that are easily confused, compared on the same points. The same tables appear in the lessons." />
}
