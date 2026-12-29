import { useSearchParams } from 'react-router'
import { usePage, useTyped } from '@/lib/hooks'
import { SearchPanel } from '@/components/shell/SearchPanel'

export function Component() {
  usePage('Search', [{ label: 'Search' }])
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useTyped(params.get('q') ?? '', (q) => setParams(q ? { q } : {}, { replace: true, preventScrollReset: true }))
  return (
    <div className="wrap" style={{ paddingBlock: 'var(--s5) var(--s8)' }}>
      <h1 style={{ marginBottom: 'var(--s5)' }}>What are you curious about?</h1>
      <SearchPanel page query={query} onQuery={setQuery} />
    </div>
  )
}
