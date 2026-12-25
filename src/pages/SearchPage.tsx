import { useSearchParams } from 'react-router'
import { usePage, useTyped } from '@/lib/hooks'
import { SearchPanel } from '@/components/shell/SearchPanel'
import c from './common.module.css'

export function Component() {
  usePage('Search', [{ label: 'Search' }])
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useTyped(params.get('q') ?? '', (q) => setParams(q ? { q } : {}, { replace: true, preventScrollReset: true }))
  return (
    <div className="wrap">
      <header className={c.head} style={{ paddingBottom: 24 }}><h1>What are you curious about?</h1></header>
      <SearchPanel page query={query} onQuery={setQuery} />
      <div className={c.end} />
    </div>
  )
}
