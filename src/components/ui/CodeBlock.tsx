import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Highlight, type PrismTheme } from 'prism-react-renderer'
import { IconButton } from './controls'
import s from './ui.module.css'

/** Uses tokens, so code follows the theme. */
const theme: PrismTheme = {
  plain: { color: 'var(--text)' },
  styles: [
    { types: ['comment'], style: { color: 'var(--text-3)' } },
    { types: ['keyword', 'builtin'], style: { color: 'var(--violet)' } },
    { types: ['class-name', 'function'], style: { color: 'var(--blue)' } },
    { types: ['number', 'boolean'], style: { color: 'var(--amber)' } },
    { types: ['string', 'char'], style: { color: 'var(--mint)' } },
    { types: ['punctuation', 'operator'], style: { color: 'var(--text-2)' } },
  ],
}

/** Lines with a note are buttons: choose one to read what it does. */
export function CodeBlock({ title, language, code, notes }: { title: string; language: string; code: string; notes: { line: number; text: string }[] }) {
  const [active, setActive] = useState(notes[0]?.line)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div className={s.code}>
      <div className={s.codeHead}>
        {title}
        <IconButton label={copied ? 'Copied' : 'Copy code'} onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} strokeWidth={1.75} />}</IconButton>
      </div>
      <Highlight code={code} language={language} theme={theme}>
        {({ tokens, getTokenProps }) => (
          <div className={s.codeBody} tabIndex={0} role="group" aria-label={title}>
            {tokens.map((line, i) => {
              const number = i + 1
              const content = <><span>{number}</span><span>{line.map((token, key) => <span key={key} {...getTokenProps({ token })} />)}</span></>
              return notes.some((n) => n.line === number)
                ? <button key={i} type="button" className={s.codeLine} aria-pressed={active === number} onClick={() => setActive(number)}>{content}</button>
                : <div key={i} className={s.codeLine}>{content}</div>
            })}
          </div>
        )}
      </Highlight>
      {notes.length > 0 && <p className={s.codeNote} aria-live="polite">{notes.find((n) => n.line === active)?.text}</p>}
    </div>
  )
}
