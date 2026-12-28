import { useEffect, useRef, type ReactNode } from 'react'
import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { NavLink } from 'react-router'
import { create } from 'zustand'
import type { StratumId } from '@/content'
import { IconButton } from './controls'
import s from './ui.module.css'

export function Expand({ title, children, open }: { title: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details className={s.expand} open={open}>
      <summary>{title}<Plus size={18} strokeWidth={1.75} aria-hidden /></summary>
      <div className={s.expandBody}>{children}</div>
    </details>
  )
}

export function Tabs({ label, items }: { label: string; items: { to: string; label: string; count?: number }[] }) {
  return (
    <nav className={s.tabs} aria-label={label}>
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} className={s.tab}>
          {({ isActive }) => (
            <>
              {item.label}
              {item.count ? <sup>{item.count}</sup> : null}
              {isActive && <motion.span layoutId={label} className={s.tabLine} transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export type StepState = 'todo' | 'started' | 'done'

/** One segment per step, so progress shows its size as well as its share. */
export function Meter({ label, steps }: { label: string; steps: StepState[] }) {
  const done = steps.filter((step) => step === 'done').length
  return (
    <div className={s.meter} role="img" aria-label={`${label}: ${done} of ${steps.length} complete`}>
      {steps.map((state, i) => <i key={i} data-state={state} />)}
    </div>
  )
}

/** `page` marks the message that takes the place of a whole page, and so carries its heading. */
export function Empty({ title, children, action, page }: { title: string; children: ReactNode; action?: ReactNode; page?: boolean }) {
  const Title = page ? 'h1' : 'h3'
  return <div className={s.empty}><Title>{title}</Title><p>{children}</p>{action}</div>
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return <div className={s.loading} role="status"><div aria-hidden><i /><i /><i /></div>{label}</div>
}

/** Marks anything that is designed but not finished. */
export const Status = ({ children }: { children: ReactNode }) => <span className={s.status}>{children}</span>

export function Figure({ children, caption, className = '' }: { children: ReactNode; caption?: ReactNode; className?: string }) {
  return (
    <figure className={s.figure}>
      <div className={`${s.stage} ${className}`}>{children}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

export function Panel({ title, tone, children }: { title: ReactNode; tone?: StratumId; children: ReactNode }) {
  return <aside className={s.panel} data-tone={tone}><h4>{title}</h4>{children}</aside>
}

export function Dialog({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) ref.current?.showModal()
    else ref.current?.close()
  }, [open])
  return (
    <dialog ref={ref} className={s.dialog} aria-label={title} onClose={(e) => e.target === ref.current && onClose()} onClick={(e) => e.target === ref.current && onClose()}>
      <div className={s.dialogHead}>
        <h3>{title}</h3>
        <IconButton label="Close" onClick={onClose}><X size={19} strokeWidth={1.75} /></IconButton>
      </div>
      <div className={s.dialogBody}>{open && children}</div>
    </dialog>
  )
}

/** Leaves by itself, but never while somebody points at it or has the focus in it. An undo stays longer, because it may be the only way back. */
interface Toast { id: number; text: string; action?: { label: string; run: () => void } }
const useToasts = create<{ toasts: Toast[] }>(() => ({ toasts: [] }))
let nextToast = 0

export function toast(text: string, action?: Toast['action']) {
  const id = nextToast++
  useToasts.setState((state) => ({ toasts: [...state.toasts.slice(-1), { id, text, action }] }))
  leave(id, action ? 20000 : 3200)
}
const timers = new Map<number, ReturnType<typeof setTimeout>>()
const leave = (id: number, after: number) => { stay(id); timers.set(id, setTimeout(() => dismiss(id), after)) }
const stay = (id: number) => { clearTimeout(timers.get(id)); timers.delete(id) }
const dismiss = (id: number) => useToasts.setState((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))

export function Toasts() {
  const toasts = useToasts((state) => state.toasts)
  return (
    <div className={s.toasts} role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout className={s.toast} onPointerEnter={() => stay(t.id)} onPointerLeave={() => leave(t.id, 3000)} onFocus={() => stay(t.id)} onBlur={() => leave(t.id, 3000)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.22 }}>
            {t.text}
            {t.action && <button type="button" onClick={() => { t.action!.run(); dismiss(t.id) }}>{t.action.label}</button>}
            {t.action && <button type="button" aria-label="Close this message" onClick={() => dismiss(t.id)}><X size={15} aria-hidden /></button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
