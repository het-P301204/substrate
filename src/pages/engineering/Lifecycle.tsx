import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Undo2 } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { getStage, product, stages14 } from '@/engineering/lifecycle'
import { usePage, useReducedMotion } from '@/lib/hooks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import s from './engineering.module.css'

const X = (i: number) => 52 + i * 82, Y = 120
const words = (title: string) => title.split(' ').reduce<string[]>((out, w) => { if (out.length && `${out.at(-1)} ${w}`.length <= 12) out[out.length - 1] += ` ${w}`; else out.push(w); return out }, [])

export function Component() {
  const [params, setParams] = useSearchParams()
  const now = getStage(params.get('stage')) ?? stages14[0], at = stages14.indexOf(now), back = getStage(now.back?.to ?? null)
  usePage('The engineering lifecycle', [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Lifecycle' }], { href: '/engineering/lifecycle', title: 'The engineering lifecycle', type: 'diagram' }, 'matter')
  const track = useRef<HTMLDivElement>(null), heading = useRef<HTMLHeadingElement>(null), still = useReducedMotion()
  useEffect(() => { const el = track.current!; if (el.scrollWidth > el.clientWidth) el.scrollTo({ left: (X(at) / 1170) * el.scrollWidth - el.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }) }, [at, still])
  const go = (id: string) => setParams({ stage: id }, { replace: true, preventScrollReset: true })
  /** For buttons that disappear or switch off once they are used. */
  const move = (id: string) => { go(id); heading.current?.focus({ preventScroll: true }) }
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`} style={{ paddingBottom: 'var(--s4)' }}>
        <RisingText>Fourteen stages, and many ways back</RisingText>
        <p className="lead">{product.name} goes through all of them here. {product.about} The dashed lines show where you return to when a stage finds a problem. That is not failure. It is how it works.</p>
      </header>
      <div ref={track} className={`wrap ${s.track}`} role="group" aria-label="The fourteen stages. Choose one.">
        <svg viewBox="0 0 1170 200" className="art">
          <path d={`M${X(0)} ${Y}H${X(13)}`} className={s.way} />
          {stages14.map((x, i) => { const j = stages14.findIndex((y) => y.id === x.back?.to); if (j < 0) return null; const far = X(i) - X(j), high = Math.min(92, 22 + far * 0.1); return <path key={x.id} d={`M${X(i)} ${Y - 16}C${X(i)} ${Y - 16 - high} ${X(j)} ${Y - 16 - high} ${X(j)} ${Y - 16}`} className={s.back} data-here={x === now} /> })}
          {stages14.map((x, i) => (
            <g key={x.id} transform={`translate(${X(i)} ${Y})`} className={s.stop} data-here={x === now} data-past={i < at} role="button" tabIndex={0} aria-pressed={x === now} aria-label={`${i + 1}. ${x.title}`} onClick={() => go(x.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(x.id) } }}>
              <rect x="-40" y="-20" width="80" height="96" fill="transparent" stroke="none" /><path d="M0 -13L15 0L0 13L-15 0Z" />
              {words(x.title).map((line, n) => <text key={n} y={34 + n * 15} textAnchor="middle">{line}</text>)}
            </g>
          ))}
        </svg>
      </div>
      <section className={`wrap ${s.stage}`}>
        <div>
          <p className="muted small">Stage {at + 1} of {stages14.length}</p>
          <p className="sr-only" role="status">Stage {at + 1}: {now.title}</p>
          <h2 ref={heading} tabIndex={-1}>{now.title}</h2>
          <p className={s.question}>{now.question}</p>
          <p className={s.what}>{now.what}</p>
          <ul className={s.steps}>{now.how.map((x) => <li key={x}>{x}</li>)}</ul>
          {back && <p style={{ marginTop: 'var(--s5)' }}><Undo2 size={16} strokeWidth={1.75} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} aria-hidden />Back to <button type="button" className="link" onClick={() => move(back.id)}>{back.title.toLowerCase().replace('pcb', 'PCB')}</button> when: {now.back!.when}</p>}
        </div>
        <div>
          <h3>What this stage delivers</h3>
          <dl className={s.papers}>{now.deliverables.map((d) => <div key={d.name}><dt>{d.name}</dt><dd>{d.what}</dd></div>)}</dl>
          <div className={s.case}><h3>In our example</h3><p>{now.example}</p></div>
          <div className={s.case}><h3>The usual mistake</h3><p>{now.mistake}</p></div>
        </div>
      </section>
      <div className={`wrap ${s.turn}`}>
        <Button disabled={!at} onClick={() => move(stages14[at - 1].id)}><ArrowLeft size={17} strokeWidth={1.75} />{at ? stages14[at - 1].title : 'Beginning'}</Button>
        <Button variant="primary" disabled={at === 13} onClick={() => move(stages14[at + 1].id)}>{at < 13 ? stages14[at + 1].title : 'End'}<ArrowRight size={17} strokeWidth={1.75} /></Button>
      </div>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>To learn for this stage</h2><ul className={s.rows}>{now.see.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong></Go></li>)}</ul></section>
      <div className={c.end} />
    </div>
  )
}
