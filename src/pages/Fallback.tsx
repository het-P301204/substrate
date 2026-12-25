import { useLocation, useRouteError } from 'react-router'
import { runKey, useLab } from '@/labs/persistence/store'
import { usePage } from '@/lib/hooks'
import { usePalette } from '@/components/shell/Search'
import { Empty } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'

export function NotFound() {
  usePage('Nothing here', [{ label: 'Nothing here' }])
  const search = usePalette((p) => p.show)
  return (
    <div className="wrap">
      <Empty title="There is nothing at this address" action={<div style={{ display: 'flex', gap: 8 }}><Button variant="primary" onClick={search}>Search</Button><ButtonLink to="/explore">Browse domains</ButtonLink></div>}>
        The link may be mistyped, or it may point to something that has not been written yet.
      </Empty>
    </div>
  )
}

export function Broken() {
  const error = useRouteError()
  const { pathname } = useLocation(), [, lab, experiment] = pathname.match(/^\/lab\/([^/]+)\/([^/]+)/) ?? []
  const restart = useLab((x) => x.restart)
  usePage('Something broke', [{ label: 'Something broke' }])
  return (
    <div className="wrap">
      <Empty title="This page could not be shown" action={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button variant="primary" onClick={() => location.reload()}>Reload the page</Button>{experiment && <Button onClick={() => { restart(runKey(lab, experiment)); location.reload() }}>Start this bench again</Button>}</div>}>
        Your notes and progress are safe in this browser. {experiment && 'If reloading does not help, start this bench again. That clears the unfinished work on it, and leaves your saved copies alone. '}{error instanceof Error && <code>{error.message}</code>}
      </Empty>
    </div>
  )
}
