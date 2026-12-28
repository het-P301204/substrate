import 'katex/dist/katex.min.css'
import katex from 'katex'

/** KaTeX writes elements, and MathML for screen readers. The formula may come from a note or an answer: commands that load or link anything are off, sizes are limited, and what KaTeX cannot take is shown as it was written. */
export default function Equation({ tex }: { tex: string }) {
  let html = ''
  try { html = katex.renderToString(tex, { displayMode: true, throwOnError: false, trust: false, maxSize: 20, maxExpand: 200 }) } catch { return <code>{tex.slice(0, 2000)}</code> }
  return <div style={{ fontSize: '1.15rem' }} dangerouslySetInnerHTML={{ __html: html }} />
}
