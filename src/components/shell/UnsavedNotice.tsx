import { flush, useUnsaved } from '@/labs/persistence/storage'
import { Button } from '../ui/controls'
import { toast } from '../ui/blocks'
import { Go } from '../ui/Go'
import s from './unsaved.module.css'

/** Stays as long as something exists only in this window. */
export function UnsavedNotice() {
  const { names, since } = useUnsaved()
  return (
    <div role="status">
      {names.length > 0 && since !== undefined && (
        <div className={s.notice}>
          <p><strong>Not saved.</strong> This browser has no room left, or does not let the app save. Changes since {new Date(since).toLocaleTimeString('en-GB', { timeStyle: 'short' })} are only in this window, and closing it loses them.</p>
          <div><Go to="/settings/data" className="link">Save a copy or make room</Go><Button onClick={() => { if (flush()) toast('Everything is saved') }}>Try again</Button></div>
        </div>
      )}
    </div>
  )
}
