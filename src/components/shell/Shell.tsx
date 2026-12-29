import { useEffect, useRef } from 'react'
import { MotionConfig } from 'motion/react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useReminders } from '@/learning/reminders'
import { useStudyTime } from '@/learning/time'
import { isStill, useReducedMotion, useTheme } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Toasts } from '../ui/blocks'
import { Go } from '../ui/Go'
import { Header } from './Header'
import { Mark } from './Mark'
import { PhoneBar } from './PhoneBar'
import { Rail } from './Rail'
import { CommandPalette } from './Search'
import { UnsavedNotice } from './UnsavedNotice'
import s from './shell.module.css'

export { HeaderTools } from './Header'

function Foot() {
  return (
    <footer className={s.foot}>
      <Go to="/" aria-label="Substrate, to the start"><Mark size={22} /></Go>
      <p>A place to understand technology, layer by layer. It lives in this browser only.</p>
      <nav aria-label="About this app"><Go to="/about">About, privacy and security</Go><Go to="/learning/data">Your data</Go><Go to="/learning/preferences">Settings</Go></nav>
    </footer>
  )
}

export function Shell() {
  const wide = useStore((x) => x.sidebarOpen), theme = useTheme(), still = useReducedMotion()
  useStudyTime()
  useReminders()
  const main = useRef<HTMLElement>(null), { pathname, hash } = useLocation(), first = useRef(true)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    // Move focus with the page, so keyboard and screen-reader users land in the new content.
    if (first.current) first.current = false
    else main.current?.focus({ preventScroll: true })
  }, [pathname])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' })
  }, [hash, pathname])

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <div className={s.layout} data-wide={wide}>
        <a href="#main" className={s.skip} onClick={(e) => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
        <Rail />
        <div className={s.body}>
          <Header />
          <UnsavedNotice />
          <main ref={main} id="main" className={s.main} tabIndex={-1}><Outlet /></main>
          <Foot />
        </div>
        <PhoneBar />
        <CommandPalette />
        <Toasts />
        {/* A fresh page load has the key 'default', which would otherwise restore the last page's position. */}
        <ScrollRestoration getKey={(at) => (at.key === 'default' ? at.pathname + at.hash : at.key)} />
      </div>
    </MotionConfig>
  )
}
