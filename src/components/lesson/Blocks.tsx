import { Component, lazy, Suspense, useRef, type ReactNode } from 'react'
import { getTerm, type Block, type LessonVisual, type Mode } from '@/content'
import { useOnScreen } from '@/lib/hooks'
import { FrameJourney } from '@/components/diagrams/FrameJourney'
import { ScrollStory } from '@/components/diagrams/ScrollStory'
import { Expand, Figure, Loading, Panel } from '@/components/ui/blocks'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { ReadingText } from '@/components/ui/TextMotion'
import { Compare } from './Compare'
import { CompareTable } from './Table'
import { Explorer } from './Explorer'
import { FormulaExplorer } from './FormulaExplorer'
import { Walk } from './Walk'
import s from './blocks.module.css'

const Equation = lazy(() => import('@/components/ui/Equation'))
const Mermaid = lazy(() => import('./Mermaid'))
const PathLossChart = lazy(() => import('@/components/diagrams/PathLossChart'))

/** Each visual is its own chunk. `bench` ones bring their own frame and controls. */
const visuals: Record<LessonVisual, React.LazyExoticComponent<() => React.JSX.Element>> = {
  'wave-field': lazy(() => import('@/components/diagrams/WaveField').then((m) => ({ default: m.WaveField }))),
  'electron-wire': lazy(() => import('./visuals/ElectronWire')),
  lattice: lazy(() => import('./visuals/Lattice')),
  mosfet: lazy(() => import('./visuals/Mosfet')),
  binary: lazy(() => import('./visuals/BinaryBoard')),
  dram: lazy(() => import('./visuals/DramGrid')),
  adc: lazy(() => import('./visuals/AdcSteps')),
  'radio-duty': lazy(() => import('./visuals/RadioDuty')),
  logic: lazy(() => import('@/labs/LogicLab')),
  cpu: lazy(() => import('@/labs/CpuLab')),
}
const bench = new Set<LessonVisual>(['logic', 'cpu'])

/** Waits until the reader is close, and keeps one broken drawing from taking the page down. */
class Catch extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? <p className="muted">This drawing could not be shown. The text around it covers the same idea.</p> : this.props.children }
}
function Near({ height, children }: { height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useOnScreen(ref, '600px')
  const seen = useRef(false)
  if (near) seen.current = true
  return <div ref={ref} style={seen.current ? undefined : { minHeight: height }}>{seen.current && <Catch><Suspense fallback={<Loading label="Preparing the drawing" />}>{children}</Suspense></Catch>}</div>
}

function BlockView({ block }: { block: Exclude<Block, string> }) {
  switch (block.type) {
    case 'prose': return <p className={s.prose}><Rich text={block.text} /></p>
    case 'statement': return <ReadingText className={s.statement}>{block.text}</ReadingText>
    case 'note': return <Panel title={block.title}><p><Rich text={block.text} /></p></Panel>
    case 'concepts': return <dl className={s.concepts}>{block.items.map((x) => <div key={x.name}><dt>{x.term ? <TermLink id={x.term}>{x.name}</TermLink> : x.name}</dt><dd><Rich text={x.body} /></dd></div>)}</dl>
    case 'examples': return <div className={s.examples}>{block.items.map((x) => <div key={x.title}><h3>{x.to ? <Go to={x.to}>{x.title}</Go> : x.title}</h3><p><Rich text={x.body} /></p></div>)}</div>
    case 'explorer': return <div className={s.full}><Explorer diagram={block.diagram} components={block.components} /></div>
    case 'walk': return <div className={s.full}><Walk title={block.title} diagram={block.diagram} steps={block.steps} /></div>
    case 'mermaid': return <div className={s.wide}><Figure caption={<Rich text={block.caption} />}><Near height={320}><Mermaid code={block.code} label={block.label} /></Near></Figure></div>
    case 'visual': {
      const Visual = visuals[block.visual]
      const inside = <Near height={420}><Visual /></Near>
      return bench.has(block.visual)
        ? <div className={s.full}>{inside}<p className={`small muted ${s.caption}`}>{block.caption}</p></div>
        : <div className={s.wide}><Figure caption={<Rich text={block.caption} />}>{inside}</Figure></div>
    }
    case 'story': return <div className={s.full}><ScrollStory compact steps={block.steps}>{(step) => <FrameJourney step={step} />}</ScrollStory></div>
    case 'equation': return <div className={s.equation} tabIndex={0} role="group" aria-label="Equation"><Suspense fallback={<Loading />}><Equation tex={block.tex} /></Suspense><dl>{block.where.map((w) => <div key={w.symbol}><dt>{w.symbol}</dt><dd>{w.meaning}</dd></div>)}</dl></div>
    case 'formula': return <div className={s.wide}><FormulaExplorer {...block} /></div>
    case 'table': return <div className={s.full}><CompareTable id={block.id} /></div>
    case 'compare': return <div className={s.wide}><Compare id={block.id} /></div>
    case 'chart': return <div className={s.wide}><Figure caption={block.caption}><Near height={400}><PathLossChart /></Near></Figure></div>
    case 'code': return <div className={s.wide}><CodeBlock {...block} /></div>
    case 'expand': return <Expand title={block.title}><p><Rich text={block.text} /></p></Expand>
    case 'terms': return <dl className={s.terms}>{block.ids.map((id) => { const t = getTerm(id)!; return <div key={id}><dt>{t.name}</dt><dd>{t.definition}</dd></div> })}</dl>
  }
}

/** Renders written content in the chosen mode. Lessons and device breakdowns both use it. */
export function Blocks({ blocks, mode }: { blocks: Block[]; mode: Mode }) {
  return (
    <div className={s.blocks}>
      {blocks.map((block, i) => {
        const full = typeof block === 'string' ? { type: 'prose' as const, text: block } : block
        return !full.in || full.in === mode ? <BlockView key={i} block={full} /> : null
      })}
    </div>
  )
}
