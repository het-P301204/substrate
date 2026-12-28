/** Reminders while the app is open in a tab. A page that is closed cannot remind anybody: that would need a server, and there is none. */
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from '@/components/ui/blocks'
import { dateOf, dayOf } from './days'
import { isDue } from './revision'
import { useLearning } from './store'
import type { LearningSession, RevisionCard, UserPreferences } from './types'

export const EARLY = 10
export interface Reminder { key: string; title: string; body: string; href: string }
const startOf = (s: LearningSession) => { const [h, m] = s.at!.split(':').map(Number), d = dateOf(s.day); d.setHours(h, m, 0, 0); return d.getTime() }
/** What is worth saying now, and was not said before: a session that begins within ten minutes, and once a day the cards that are due. */
export function toSay(data: { sessions: LearningSession[]; cards: RevisionCard[]; preferences: Pick<UserPreferences, 'notify'> }, said: string[], now = Date.now()): Reminder[] {
  const { notify } = data.preferences, today = dayOf(now), out: Reminder[] = []
  if (notify.sessions) for (const s of data.sessions) if (s.at && !s.done && s.day === today) {
    // The time is part of the key: a session that is moved is announced again.
    const left = (startOf(s) - now) / 6e4, key = `session:${s.id}:${s.day}T${s.at}`
    if (left <= EARLY && left > -1 && !said.includes(key)) out.push({ key, title: s.title, body: left >= 1 ? `Planned for ${s.at}, in ${Math.round(left) === 1 ? 'one minute' : `${Math.round(left)} minutes`}.` : `Planned for ${s.at}.`, href: s.href ?? '/learning/calendar' })
  }
  if (notify.revision) { const key = `revision:${today}`, n = data.cards.filter((c) => isDue(c, today)).length; if (n && !said.includes(key)) out.push({ key, title: n === 1 ? 'One card is due' : `${n} cards are due`, body: 'A short look now, whenever it suits you.', href: '/learning/revision' }) }
  return out
}

/** What was said already, so that another tab or a reload does not say it again. */
const SAID = 'substrate-reminded'
const readSaid = (): string[] => { try { const x: unknown = JSON.parse(localStorage.getItem(SAID) ?? '[]'); return Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : [] } catch { return [] } }
const writeSaid = (list: string[]) => { try { localStorage.setItem(SAID, JSON.stringify(list.slice(-60))) } catch { /* Without room, a reminder may come twice. */ } }

export const canNotify = () => typeof Notification === 'function'
async function show(x: Reminder, go: (href: string) => void) {
  try {
    const n = new Notification(x.title, { body: x.body, tag: x.key })
    n.onclick = () => { window.focus(); go(x.href); n.close() }
  } catch {
    // Browsers on phones allow it only through a service worker. Without one, the message stands inside the app.
    const worker = await navigator.serviceWorker?.getRegistration().catch(() => undefined)
    try { if (!worker) throw new Error('no worker'); await worker.showNotification(x.title, { body: x.body, tag: x.key }) } catch { toast(`${x.title}. ${x.body}`, { label: 'Open', run: () => go(x.href) }) }
  }
}
/** Mounted once, in the shell. */
export function useReminders() {
  const navigate = useNavigate(), { sessions, revision } = useLearning((s) => s.preferences.notify), on = sessions || revision
  useEffect(() => {
    if (!on || !canNotify()) return
    const look = () => {
      if (Notification.permission !== 'granted') return
      const said = readSaid(), all = toSay(useLearning.getState(), said).filter((x) => !(x.key.startsWith('revision:') && location.pathname.startsWith('/learning/revision')))
      if (!all.length) return
      writeSaid([...said, ...all.map((x) => x.key)])
      for (const x of all) void show(x, (href) => navigate(href))
    }
    look()
    const timer = setInterval(look, 30_000)
    return () => clearInterval(timer)
  }, [on, sessions, revision, navigate])
}
/** For the switches. Turning one on asks the browser, and only then: a page must not ask before somebody wants it. */
export function useNotifySwitch() {
  const notify = useLearning((s) => s.preferences.notify), prefer = useLearning((s) => s.prefer), [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => (canNotify() ? Notification.permission : 'unsupported'))
  const turn = useCallback(async (kind: keyof UserPreferences['notify'], on: boolean) => {
    const keep = (value: boolean) => prefer({ notify: { ...useLearning.getState().preferences.notify, [kind]: value } })
    if (!on) return keep(false)
    if (!canNotify()) return
    const answer = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
    setPermission(answer); keep(answer === 'granted')
  }, [prefer])
  return { notify, permission, turn }
}
