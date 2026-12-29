import { Navigate, useLocation, useRouteError } from 'react-router'
import { useEffect, type ReactNode } from 'react'
import { report } from '@/lib/diagnostics'
import { runKey, useLab } from '@/labs/persistence/store'
import { usePage } from '@/lib/hooks'
import { moved } from '@/lib/moved'
import { usePalette } from '@/components/shell/Search'
import { Button, ButtonLink } from '@/components/ui/controls'
import s from './fallback.module.css'

/** Three layers, and the middle one is missing. Drawn here, because this page must work when nothing else loads. */
function Gap({ title, action, children }: { title: string; action: ReactNode; children: ReactNode }) {
  return (
    <div className={`wrap ${s.page}`}>
      <div className={s.words}><h1>{title}</h1><p>{children}</p><div>{action}</div></div>
      <svg className={s.stack} viewBox="0 0 440 400" aria-hidden><path d="M220 210 420 300 220 390 20 300Z" /><path d="M220 110 420 200 220 290 20 200Z" /><path d="M220 10 420 100 220 190 20 100Z" /></svg>
    </div>
  )
}

/** An address from before version 2.1. */
export function Moved() { const { pathname, search, hash } = useLocation(); return <Navigate replace to={moved(pathname + search + hash)} /> }

export function NotFound() {
  usePage('Nothing here', [{ label: 'Nothing here' }])
  const search = usePalette((p) => p.show)
  return (
    <Gap title="There is nothing at this address" action={<><Button variant="primary" onClick={search}>Search</Button><ButtonLink to="/">Go to Home</ButtonLink></>}>
      The link may be mistyped, or it may point to something that has not been written yet.
    </Gap>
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
    <Gap title="This page is not saved on this device" action={<><Button variant="primary" onClick={() => location.reload()}>Try again</Button><ButtonLink to="/settings/data">What works without a connection</ButtonLink></>}>
      You are offline, and this page has not been opened since the last update. Your notes and progress are here. With a connection, “Your data” can save all lessons for times like this.
    </Gap>
  )
  return (
    <Gap title="This page could not be shown" action={<><Button variant="primary" onClick={() => location.reload()}>Reload the page</Button>{experiment && <Button onClick={() => { restart(runKey(lab, experiment)); location.reload() }}>Start this bench again</Button>}</>}>
      {missing ? 'Part of the app could not be loaded. After an update, reloading usually helps. ' : 'Your notes and progress are safe in this browser. '}{experiment && 'If reloading does not help, start this bench again. That clears the unfinished work on it, and leaves your saved copies alone. '}It has been noted under “Your data”, “If something goes wrong”.
    </Gap>
  )
}
