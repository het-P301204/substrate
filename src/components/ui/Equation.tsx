import 'katex/dist/katex.min.css'
import katex from 'katex'

/** KaTeX output comes from our own content files, and includes MathML for screen readers. */
export default function Equation({ tex }: { tex: string }) {
  return <div style={{ fontSize: '1.15rem' }} dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, throwOnError: false }) }} />
}
