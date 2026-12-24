import { useRouteError } from 'react-router'
import { usePage } from '@/lib/hooks'
import { usePalette } from '@/components/shell/Search'
import { Empty } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'

export function NotFound() {
  usePage('Nothing here', [{ label: 'Nothing here' }])
  const search = usePalette((p) => p.show)
  return (
    <div className="wrap">
      <Empty title="There is nothing at this address" action={<div style={{ display: 'flex', gap: 8 }}><Button variant="primary" onClick={search}>Search</Button><ButtonLink to="/explore">Browse subjects</ButtonLink></div>}>
        The link may be mistyped, or it may point to something that has not been written yet.
      </Empty>
    </div>
  )
}

export function Broken() {
  const error = useRouteError()
  usePage('Something broke', [{ label: 'Something broke' }])
  return (
    <div className="wrap">
      <Empty title="This page could not be shown" action={<Button variant="primary" onClick={() => location.reload()}>Reload the page</Button>}>
        Your notes and progress are safe in this browser. {error instanceof Error && <code>{error.message}</code>}
      </Empty>
    </div>
  )
}
