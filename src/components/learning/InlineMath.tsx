import 'katex/dist/katex.min.css'
import { useLayoutEffect, useRef } from 'react'
import katex from 'katex'

/** A formula within a line. KaTeX builds the elements itself, with commands that load or link anything switched off. */
export default function InlineMath({ tex }: { tex: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => { try { katex.render(tex, ref.current!, { displayMode: false, throwOnError: false, trust: false, maxSize: 20, maxExpand: 200 }) } catch { ref.current!.textContent = tex.slice(0, 2000) } }, [tex])
  return <span ref={ref} />
}
