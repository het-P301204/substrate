import { useId, useRef } from 'react'
import { Database, Info, Moon, Settings, Sun } from 'lucide-react'
import { useLearning } from '@/learning/store'
import { useTheme } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Go } from '../ui/Go'
import s from './header.module.css'

/** What belongs to the person and not to a place: settings, data, the theme. */
export function Profile() {
  const id = useId(), ref = useRef<HTMLDivElement>(null), name = useLearning((x) => x.profile.name.trim()), light = useTheme() === 'light', setTheme = useStore((x) => x.setTheme)
  return (
    <>
      <button type="button" className={s.you} popoverTarget={id} aria-label={name ? `${name}: settings and data` : 'Settings and data'} title="Settings and data">{name ? name[0].toUpperCase() : <i aria-hidden />}</button>
      <div ref={ref} id={id} popover="auto" className={s.menu} data-glass="floating">
        <p>{name || 'You'}<small>Everything is kept in this browser</small></p>
        <ul onClick={(e) => { if ((e.target as HTMLElement).closest('a')) ref.current?.hidePopover?.() }}>
          <li><Go to="/settings"><Settings size={17} strokeWidth={1.7} aria-hidden />Settings</Go></li>
          <li><Go to="/settings/data"><Database size={17} strokeWidth={1.7} aria-hidden />Your data</Go></li>
          <li><button type="button" onClick={() => setTheme(light ? 'dark' : 'light')}>{light ? <Moon size={17} strokeWidth={1.7} aria-hidden /> : <Sun size={17} strokeWidth={1.7} aria-hidden />}{light ? 'Dark theme' : 'Light theme'}</button></li>
          <li><Go to="/about"><Info size={17} strokeWidth={1.7} aria-hidden />About, privacy and security</Go></li>
        </ul>
      </div>
    </>
  )
}
