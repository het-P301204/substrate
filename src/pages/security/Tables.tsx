import { securityTables } from '@/security/tables'
import { usePage } from '@/lib/hooks'
import { TableIndex } from '../systems/TableIndex'

export function Component() {
  usePage('Security side by side', [{ label: 'Security', to: '/security' }, { label: 'Side by side' }], { href: '/security/tables', title: 'Security side by side', type: 'engineering' }, 'connection')
  return <TableIndex tables={securityTables} tone="connection" lead={<>{securityTables.length} tables about things that are easily confused, compared on the same points. The same tables appear in the lessons.</>} />
}
