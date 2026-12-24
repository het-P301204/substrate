import { useCallback, useRef, type ReactNode } from 'react'
import { getDevice } from '@/content'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { GateShape } from '@/illustrations/Gate'
import { ScrollStory } from './ScrollStory'
import s from './diagrams.module.css'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Each level is drawn in its own 400 x 400 space. `portal` is where the next level lives inside it. */
const levels: { portal?: { x: number; y: number; size: number }; ruler: string; tone: string; art: ReactNode }[] = [
  {
    portal: { x: 188, y: 113, size: 54 }, ruler: 'about 15 cm tall', tone: 'machines',
    art: <svg x="0" y="0" width="400" height="400" viewBox="0 0 320 320" style={{ overflow: 'visible' }}><DeviceArt device={getDevice('smartphone')!} xray="on" active={['soc']} /></svg>,
  },
  {
    portal: { x: 140, y: 130, size: 120 }, ruler: 'a few centimetres', tone: 'code',
    art: <>
      <rect x="12" y="12" width="376" height="376" rx="14" className="solid" />
      {range(9).map((i) => <path key={i} className="tone faint" d={`M30 ${40 + i * 40}h${60 + (i % 3) * 14}l14 14h26M370 ${46 + i * 38}h-${50 + (i % 4) * 12}l-12-10h-22`} />)}
      <path className="tone flow" d="M260 170h60v-70M140 210H70v90M200 250v70" />
      <rect x="140" y="130" width="120" height="120" rx="4" className="wash tone" />
      <rect x="296" y="60" width="60" height="42" rx="3" className="wash" /><rect x="40" y="298" width="66" height="54" rx="3" className="wash" /><rect x="164" y="318" width="80" height="44" rx="3" className="wash" />
      {range(12).map((i) => <rect key={i} x={276 + (i % 4) * 22} y={266 + Math.floor(i / 4) * 24} width="12" height="7" />)}
    </>,
  },
  {
    portal: { x: 232, y: 60, size: 84 }, ruler: 'about 1 cm across', tone: 'logic',
    art: <>
      <rect x="20" y="20" width="360" height="360" rx="3" className="solid" />
      {range(4).map((i) => <g key={i} transform={`translate(${48 + (i % 2) * 88} ${48 + Math.floor(i / 2) * 88})`}><rect width="80" height="80" className="wash tone" />{range(5).map((r) => <path key={r} className="faint" d={`M10 ${14 + r * 13}h60`} />)}</g>)}
      <rect x="226" y="54" width="128" height="164" className="tone" />{range(6).map((r) => range(5).map((c) => <rect key={`${r}${c}`} x={234 + c * 23} y={62 + r * 25} width="17" height="18" className={r < 4 && c < 4 ? 'tone faint' : 'faint'} />))}
      <rect x="48" y="238" width="168" height="112" className="wash" />{range(28).map((i) => <rect key={i} x={56 + (i % 7) * 22.5} y={246 + Math.floor(i / 7) * 25} width="16" height="18" className="faint" />)}
      <rect x="226" y="238" width="128" height="50" /><rect x="226" y="300" width="128" height="50" /><path className="tone flow" d="M238 263h104M238 325h104" />
    </>,
  },
  {
    portal: { x: 168, y: 168, size: 60 }, ruler: 'around a micrometre', tone: 'logic',
    art: <>
      <path className="tone flow" d="M0 82h70M0 106h70M0 294h70M0 318h70M130 94h40v94M124 306h46v-94M230 200h74M334 200h66" />
      <path className="faint" d="M0 40h400M0 360h400" />
      <g transform="translate(100 94)" className="tone"><GateShape type="OR" /></g><g transform="translate(100 306)" className="tone"><GateShape type="AND" /></g>
      <g transform="translate(198 200)" className="tone"><GateShape type="NAND" /></g><g transform="translate(326 200)" className="tone"><GateShape type="NOT" /></g>
      <circle cx="260" cy="200" r="3.5" className="fill" /><path className="faint" d="M260 200v104h60v96" />
    </>,
  },
  {
    ruler: 'tens of nanometres', tone: 'matter',
    art: <>
      <path className="wash" d="M20 250h360v110H20z" />
      <path className="wash tone" d="M48 250h92q0 52-30 52H70q-22 0-22-26zM260 250h92v26q0 26-22 26h-40q-30 0-30-52z" />
      <rect x="138" y="232" width="124" height="16" className="solid" /><rect x="138" y="164" width="124" height="66" rx="2" className="wash" />
      <rect x="66" y="196" width="46" height="52" /><rect x="288" y="196" width="46" height="52" />
      <path className="tone flow" strokeWidth="3" d="M96 270C130 254 150 256 200 256S272 254 304 270" />
      {range(7).map((i) => <circle key={i} cx={108 + i * 30} cy={i % 6 ? 257 : 265} r="4.5" className="fill" />)}
      <path d="M200 164v-54M89 196v-54M311 196v-54" /><circle cx="200" cy="104" r="6" className="fill" />
      <text x="200" y="202" textAnchor="middle">gate</text><text x="89" y="226" textAnchor="middle">in</text><text x="311" y="226" textAnchor="middle">out</text><text x="200" y="336" textAnchor="middle">silicon</text>
    </>,
  },
]

const steps = [
  { meta: 'Machines', tone: 'machines', title: 'Start with something you can hold', body: 'You tap the glass and music plays. It feels like one simple act. Let’s follow it down.' },
  { meta: 'Code', tone: 'code', title: 'Under the glass, a small city', body: 'Copper streets connect a handful of chips. Firmware and an operating system decide who may use them, and when.' },
  { meta: 'Logic', tone: 'logic', title: 'One chip, many districts', body: 'Look inside the largest chip and you find neighbourhoods: some calculate, some remember, some only move data along.' },
  { meta: 'Logic', tone: 'logic', title: 'Every district is made of decisions', body: 'Closer still, there is only a small vocabulary. Is this on? Are both on? Are they different? Gates answer, and pass it along.' },
  { meta: 'Matter', tone: 'matter', title: 'And every decision is a switch', body: 'A little voltage on the gate, and charge can cross. Remove it, and the path closes. Your music is billions of these, opening and closing in step.' },
]

/** One continuous zoom from a phone to a transistor, driven by scroll. */
export function ScaleZoom() {
  const groups = useRef<(SVGGElement | null)[]>([])

  const place = useCallback((progress: number) => {
    const from = Math.min(levels.length - 2, Math.floor(progress))
    const t = progress - from
    const { x, y, size } = levels[from].portal!
    const k = size / 400
    const fixed = { x: x / (1 - k), y: y / (1 - k) }
    const span = k ** t
    const left = fixed.x * (1 - span)
    const top = fixed.y * (1 - span)
    groups.current.forEach((g, i) => {
      if (!g) return
      if (i === from) {
        g.setAttribute('transform', `scale(${1 / span}) translate(${-left} ${-top})`)
        g.style.opacity = String(1 - Math.min(1, Math.max(0, (t - 0.5) / 0.35)))
      } else if (i === from + 1) {
        g.setAttribute('transform', `scale(${k / span}) translate(${-(left - x) / k} ${-(top - y) / k})`)
        g.style.opacity = String(Math.min(1, Math.max(0, (t - 0.3) / 0.45)))
      }
      g.style.display = (i === from && t < 0.86) || (i === from + 1 && t > 0.29) ? '' : 'none'
    })
  }, [])

  return (
    <ScrollStory steps={steps} onProgress={place}>
      {(step) => (
        <div className={s.zoomWrap} data-tone={levels[step].tone}>
          <div className={s.zoom}>
            <svg viewBox="-20 -20 440 440" className="art" role="img" aria-label={`${steps[step].title}. Scale: ${levels[step].ruler}.`}>
              {levels.map((level, i) => (
                <g key={i} ref={(g) => { groups.current[i] = g }} data-tone={level.tone} style={{ display: i ? 'none' : undefined }}>{level.art}</g>
              ))}
            </svg>
          </div>
          <span className={s.ruler}>{levels[step].ruler}</span>
        </div>
      )}
    </ScrollStory>
  )
}
