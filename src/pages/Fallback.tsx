import { useLocation, useRouteError } from 'react-router'
import { useEffect } from 'react'
import { report } from '@/lib/diagnostics'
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
      <Empty page title="There is nothing at this address" action={<div style={{ display: 'flex', gap: 8 }}><Button variant="primary" onClick={search}>Search</Button><ButtonLink to="/explore">Browse domains</ButtonLink></div>}>
        The link may be mistyped, or it may point to something that has not been written yet.
      </Empty>
    </div>
  )
}

export function Broken() {
  const error = useRouteError()
  const { pathname } = useLocation(), [, lab, experiment] = pathname.match(/^\/lab\/([^/]+)\/([^/]+)/) ?? []
  const restart = useLab((x) => x.restart)
  // Without a connection, a page that was never opened or saved has no files here. Nothing is broken then.
  const missing = error instanceof Error && /preload CSS|dynamically imported module|Importing a module|Failed to fetch/i.test(error.message), away = missing && !navigator.onLine
  useEffect(() => { if (!away) report(error) }, [error, away])
  usePage(away ? 'Not saved here' : 'Something broke', [{ label: away ? 'Not saved here' : 'Something broke' }])
  if (away) return (
    <div className="wrap">
      <Empty page title="This page is not saved on this device" action={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button variant="primary" onClick={() => location.reload()}>Try again</Button><ButtonLink to="/learning/data">What works without a connection</ButtonLink></div>}>
        You are offline, and this page has not been opened since the last update. Your notes and progress are here. With a connection, “Your data” can save all lessons for times like this.
      </Empty>
    </div>
  )
  return (
    <div className="wrap">
      <Empty page title="This page could not be shown" action={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button variant="primary" onClick={() => location.reload()}>Reload the page</Button>{experiment && <Button onClick={() => { restart(runKey(lab, experiment)); location.reload() }}>Start this bench again</Button>}</div>}>
        {missing ? 'Part of the app could not be loaded. After an update, reloading usually helps. ' : 'Your notes and progress are safe in this browser. '}{experiment && 'If reloading does not help, start this bench again. That clears the unfinished work on it, and leaves your saved copies alone. '}It has been noted under “Your data”, “If something goes wrong”.
      </Empty>
    </div>
  )
}
