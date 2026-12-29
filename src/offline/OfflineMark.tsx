import { CloudOff } from 'lucide-react'
import { Go } from '@/components/ui/Go'
import { useOffline } from './offline'
import s from './offline.module.css'

/** Shown only while there is no connection. */
export function OfflineMark() {
  const online = useOffline((x) => x.online)
  return <span role="status">{!online && <Go to="/settings/data#offline" className={s.mark} title="No connection. Saved pages and everything you write still work."><CloudOff size={16} strokeWidth={1.75} aria-hidden /><span>Offline</span></Go>}</span>
}
