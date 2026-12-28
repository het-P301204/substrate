import { useEffect, useId, useState } from 'react'
import mermaid from 'mermaid'
import { pointsOut, safeDiagram } from '@/learning/markdown'
import { Loading } from '@/components/ui/blocks'
import Mermaid from '@/components/lesson/Mermaid'
import s from './notes-parts.module.css'

/** A diagram that is still being written is often wrong for a moment. It is checked first, and shown as text until it is right.
 *  It may also come from an answer or a file. So its links are left out, and one that would load something from elsewhere is not drawn at all. */
export default function NoteDiagram({ code }: { code: string }) {
  const [state, set] = useState<{ code: string; safe?: string; why?: 'wrong' | 'outside' }>(), id = `n${useId().replace(/\W/g, '')}`
  useEffect(() => {
    let live = true
    const look = async (): Promise<{ safe?: string; why?: 'wrong' | 'outside' }> => {
      if (!(await mermaid.parse(code, { suppressErrors: true }))) return { why: 'wrong' }
      const safe = safeDiagram(code); if (!safe || !(await mermaid.parse(safe, { suppressErrors: true }))) return { why: 'outside' }
      return pointsOut((await mermaid.render(id, safe)).svg) ? { why: 'outside' } : { safe }
    }
    look().catch(() => ({ why: 'wrong' as const })).then((r) => { if (live) set({ code, ...r }) })
    return () => { live = false }
  }, [code, id])
  if (state?.code !== code) return <Loading label="Reading the diagram" />
  if (state.why === 'outside') return <div className={s.wrong}><p>This diagram is shown as text. It is of a kind that is not drawn here, or it brings pictures, styles or settings of its own.</p><pre>{code}</pre></div>
  if (!state.safe) return <div className={s.wrong}><p>This diagram cannot be drawn yet. Its first line names the kind, such as <code>flowchart LR</code>, and each line after it one connection, such as <code>{"a --> b"}</code>.</p><pre>{code}</pre></div>
  return <div className={s.diagram}><Mermaid key={code} code={state.safe} label={`Diagram: ${code.split('\n').slice(1, 6).join(', ').replace(/\s+/g, ' ').slice(0, 200)}`} /></div>
}
