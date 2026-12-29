import { networkTables } from '@/networks/tables'
import { usePage } from '@/lib/hooks'
import { TableIndex } from '../systems/TableIndex'

export function Component() {
  usePage('Networks side by side', [{ label: 'Networks and internet', to: '/networks' }, { label: 'Side by side' }], { href: '/networks/tables', title: 'Networks side by side', type: 'engineering' }, 'connection')
  return <TableIndex tables={networkTables} tone="connection" lead={<>{networkTables.length} tables about things that are easily confused, compared on the same points. The same tables appear in the lessons.</>} />
}
