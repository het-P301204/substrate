import { useSearchParams } from 'react-router'
import { usePage } from '@/lib/hooks'
import { SearchPanel } from '@/components/shell/Search'
import c from './common.module.css'

export function Component() {
  usePage('Search', [{ label: 'Search' }])
  const [params, setParams] = useSearchParams()
  return (
    <div className="wrap">
      <header className={c.head} style={{ paddingBottom: 24 }}><h1>What are you curious about?</h1></header>
      <SearchPanel page query={params.get('q') ?? ''} onQuery={(q) => setParams(q ? { q } : {}, { replace: true, preventScrollReset: true })} />
      <div className={c.end} />
    </div>
  )
}
