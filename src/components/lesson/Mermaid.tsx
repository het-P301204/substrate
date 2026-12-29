import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import mermaid from 'mermaid'
import { Loading } from '@/components/ui/blocks'
import { useTheme, useTokens } from '@/lib/hooks'
import s from './blocks.module.css'

/** Flowcharts, sequences and state diagrams written as text in the lesson, drawn with this project's colours. */
export default function Mermaid({ code, label }: { code: string; label: string }) {
  const id = `m${useId().replace(/\W/g, '')}`
  const theme = useTheme()
  const c = useTokens(['bg', 'surface', 'raised', 'sunken', 'text', 'text-2', 'text-3', 'violet', 'cyan', 'amber'])
  const box = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState<{ svg: string; width: number }>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: '"Mona Sans Variable", sans-serif',
      flowchart: { curve: 'basis', padding: 14 }, sequence: { mirrorActors: false, messageMargin: 40, actorMargin: 40, useMaxWidth: true },
      themeVariables: {
        darkMode: theme === 'dark', fontSize: '15px', background: c.surface, mainBkg: c.raised, primaryColor: c.raised, primaryTextColor: c.text, primaryBorderColor: c['text-3'],
        secondaryColor: c.sunken, tertiaryColor: c.sunken, lineColor: c['text-3'], textColor: c.text, edgeLabelBackground: c.surface,
        actorBkg: c.raised, actorBorder: c.cyan, actorTextColor: c.text, actorLineColor: c['text-3'], signalColor: c['text-2'], signalTextColor: c.text,
        labelBoxBkgColor: c.raised, labelBoxBorderColor: c['text-3'], labelTextColor: c.text, loopTextColor: c.text,
        noteBkgColor: c.sunken, noteTextColor: c.text, noteBorderColor: c.amber, activationBkgColor: c.sunken, activationBorderColor: c.cyan,
      },
    })
    const draw = async (text: string) => {
      const { svg } = await mermaid.render(id, text)
      // The box around it carries the name. The drawing inside must not announce itself a second time.
      return { svg: svg.replace('<svg ', '<svg aria-hidden="true" '), width: Number(svg.match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/)?.[1] ?? 600) }
    }
    const fit = async () => {
      const first = await draw(code)
      // A long row would shrink until nobody could read it. Run it downwards instead.
      const cramped = first.width > box.current!.clientWidth * 1.05 && code.startsWith('flowchart LR')
      const best = cramped ? await draw(code.replace('flowchart LR', 'flowchart TB')) : first
      if (live) setDrawn(best)
    }
    fit().catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [id, code, theme, c])
  if (failed) return <pre className={s.source}>{code}</pre>
  return (
    <div ref={box}>
      {drawn
        ? <div className={s.mermaid} style={{ '--natural': `${drawn.width}px` } as CSSProperties} role="img" aria-label={label} tabIndex={0} dangerouslySetInnerHTML={{ __html: drawn.svg }} />
        : <Loading label="Drawing the diagram" />}
    </div>
  )
}
