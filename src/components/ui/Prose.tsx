import { Fragment, useRef, type ReactNode } from 'react'
import { getTerm, inSentence, lessonsIn, topic, topicHref } from '@/content'
import { Go } from './Go'
import s from './ui.module.css'

/** A word with a definition. Hover, focus or tap to read it without leaving the page. */
export function TermLink({ id, children }: { id: string; children?: ReactNode }) {
  const term = getTerm(id)
  const button = useRef<HTMLButtonElement>(null)
  const card = useRef<HTMLSpanElement>(null)
  const timer = useRef(0)
  if (!term) return <>{children ?? id}</>
  const taught = topic(term.topic)
  const lesson = lessonsIn(term.topic)[0]

  const show = () => {
    clearTimeout(timer.current)
    const el = card.current!
    if (el.matches(':popover-open')) return
    el.showPopover()
    const at = button.current!.getClientRects()[0]
    const { width, height } = el.getBoundingClientRect()
    el.style.left = `${Math.max(16, Math.min(at.left, innerWidth - width - 16))}px`
    el.style.top = `${at.top - height - 10 > 70 ? at.top - height - 10 : at.bottom + 10}px`
  }
  const hideSoon = () => { timer.current = window.setTimeout(() => card.current?.hidePopover(), 160) }

  return (
    <>
      <button ref={button} type="button" className={s.term} onClick={show}
        onPointerEnter={(e) => e.pointerType === 'mouse' && show()} onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && show()}>
        {children ?? inSentence(term.name)}
      </button>
      <span ref={card} popover="auto" className={s.termCard} data-glass="floating" onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={(e) => e.pointerType === 'mouse' && hideSoon()}>
        <strong>{term.name}</strong>
        <span>{term.definition}</span>
        {lesson ? <Go to={`/learn/${lesson.id}`} className="link">Lesson: {lesson.title}</Go> : <Go to={topicHref(taught)} className="link">Topic: {taught.name}</Go>}
      </span>
    </>
  )
}

/** Renders [[term]], [[term|label]], [words](/page), **strong** and `code` inside content strings. */
export function Rich({ text }: { text: string }) {
  return text.split(/(\[\[[^\]]+\]\]|\[[^\][]+\]\(\/[^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`)/).map((piece, i) => {
    if (piece.startsWith('[[')) {
      const [id, label] = piece.slice(2, -2).split('|')
      return <TermLink key={i} id={id}>{label}</TermLink>
    }
    if (piece.startsWith('[') && piece.endsWith(')')) { const cut = piece.indexOf(']('); return <Go key={i} className="link" to={piece.slice(cut + 2, -1)}>{piece.slice(1, cut)}</Go> }
    if (piece.startsWith('**')) return <strong key={i}><Rich text={piece.slice(2, -2)} /></strong>
    if (piece.startsWith('`')) return <code key={i}>{piece.slice(1, -1)}</code>
    return <Fragment key={i}>{piece}</Fragment>
  })
}
