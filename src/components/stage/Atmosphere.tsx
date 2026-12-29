import { Component, Suspense, useRef, type ComponentType, type ReactNode } from 'react'
import { hasWebGL } from '@/components/diagrams/Stage3D'
import type { DomainId } from '@/content'
import { useOnScreen, useReducedMotion, useSettled, useTheme, useTokens } from '@/lib/hooks'
import { optional } from './optional'
import s from './stage.module.css'

type Colours = Record<'violet' | 'cyan' | 'blue' | 'mint' | 'amber' | 'rose' | 'bg' | 'line-strong' | 'text-3', string>
interface Look { load: () => Promise<{ default: ComponentType<never> }>; /** `a` is the main colour of the place, `b` a second one. */ props: (a: string, b: string, c: Colours, light: boolean) => Record<string, unknown> }
const look = <P,>(load: () => Promise<{ default: ComponentType<P> }>) => (props: (a: string, b: string, c: Colours, light: boolean) => Partial<P>) => ({ load, props }) as unknown as Look

/** The moving grounds, all from React Bits. Each is a chunk of its own. They stop by themselves when out of sight. */
const looks = {
  /** Magnetic flux: what current makes around itself. */
  flux: look(() => import('@/reactbits/FluxLines/FluxLines'))((a, b, _, light) => ({ colors: [a, b, a], speed: 0.35, scale: 1.25, glow: 1.4, opacity: light ? 0.8 : 0.75, lightMode: light, transparent: true, clickSwirl: false })),
  /** Cells that are on or off. */
  cells: look(() => import('@/reactbits/ShapeGrid/ShapeGrid'))((a, _, c) => ({ shape: 'square', cellSize: 38, speed: 0.25, lineColor: c['line-strong'], hoverColor: a, hoverFillColor: a, fillOpacity: 0.35, twinkle: 0.35, trail: 8, tiltX: 34, fade: 0.55, opacity: 0.75, clickCascade: false })),
  /** Work that runs through a machine in waves. */
  ripple: look(() => import('@/reactbits/RippleGrid/RippleGrid'))((a, _, __, light) => ({ color: a, cellSize: 34, rippleStrength: 0.55, rippleSpeed: 0.5, tilt: 0.45, glow: 0.35, opacity: light ? 0.8 : 0.7, lightMode: light, clickRipple: false })),
  /** Pins in a raster. */
  pins: look(() => import('@/reactbits/DotGrid/DotGrid'))((a, _, c) => ({ dotSize: 4, gap: 26, baseColor: c['text-3'], activeColor: a, proximity: 150, opacity: 0.55, fade: 0.6, clickShock: false })),
  /** Threads that share one machine. */
  threads: look(() => import('@/reactbits/Threads/Threads'))((a, b) => ({ color: a, accentColor: b, amplitude: 1.1, lineCount: 34, speed: 0.55, fray: 0.5, opacity: 0.75 })),
  /** Lines that meet in nodes. */
  web: look(() => import('@/reactbits/WebThreads/WebThreads'))((a, b, _, light) => ({ colors: [a, b], threadCount: 9, speed: 0.18, nodes: 2, spread: 0.24, position: 0.55, coreColor: a, glow: 0.008, thickness: 0.8, brightness: 0.28, depth: 0.6, pulses: 2, grain: 0, opacity: light ? 0.8 : 0.7, lightMode: light, pulseOnClick: false })),
  waves: look(() => import('@/reactbits/LineWaves/LineWaves'))((a, b, c, light) => ({ color1: a, color2: b, color3: c.violet, speed: 0.22, lineCount: 34, glow: 0.35, brightness: light ? 0.5 : 0.32, rotation: -28, lightMode: light, clickRipple: false, maxDevicePixelRatio: 1.5 })),
  /** Light in fibres. */
  fibre: look(() => import('@/reactbits/LightTunnel/LightTunnel'))((a, b, c, light) => ({ cableColor: a, pulseColor: b, tunnelColor: c.bg, speed: 0.35, pulseSpeed: 0.7, brightness: 0.8, centerX: 0.68, opacity: 0.85, lightMode: light, clickSurge: false })),
  /** Letters that say nothing without a key. */
  cipher: look(() => import('@/reactbits/LetterGlitch/LetterGlitch'))((a, b, c, light) => ({ glitchColors: [a, b], baseColor: c['text-3'], characters: '0123456789ABCDEF', fontFamily: 'IBM Plex Mono', fontSize: 14, spacing: 1.35, density: 0.7, baseOpacity: light ? 0.3 : 0.2, glitchAmount: 0.25, speed: 0.4, smooth: true, centerFade: 0, edgeFade: 0.55, clickEffect: 'none', lightMode: light, backgroundColor: c.bg })),
  /** Many small things that hear their neighbours. */
  swarm: look(() => import('@/reactbits/Particles/Particles'))((a, b, _, light) => ({ particleColors: [a, b], particleCount: 230, particleSpread: 10, speed: 0.08, connections: true, connectionDistance: 120, particleBaseSize: 110, glow: 0.4, disableRotation: true, lightMode: light, clickBurst: false })),
  /** Ground to drive on. */
  terrain: look(() => import('@/reactbits/Topography/Topography'))((a, _, __, light) => ({ color: a, lineCount: 26, elevation: 0.75, speed: 0.22, glow: 0.35, fog: 0.5, brightness: light ? 0.9 : 0.75, clickEffect: 'none', lightMode: light })),
  orb: look(() => import('@/reactbits/Orb/Orb'))((a, b, c) => ({ colors: [a, c.violet, b], size: 0.9, glow: 0.5, speed: 0.5, followCursor: true, clickPulse: false, opacity: 0.9 })),
  stars: look(() => import('@/reactbits/Galaxy/Galaxy'))((a, b, _, light) => ({ starColors: [a, b], density: 0.7, speed: 0.35, glowIntensity: 0.3, twinkleIntensity: 0.4, transparent: true, lightMode: light, clickWarp: false })),
  aurora: look(() => import('@/reactbits/Aurora/Aurora'))((a, b, c, light) => ({ colorStops: [a, b, c.violet], amplitude: 0.7, blend: 0.8, height: 0.5, speed: 0.4, brightness: 0.7, opacity: light ? 0.5 : 0.42, lightMode: light })),
  rays: look(() => import('@/reactbits/LightRays/LightRays'))((a, _, __, light) => ({ raysOrigin: 'top-right', raysColor: a, raysSpeed: 0.5, lightSpread: 0.8, rayLength: 3, intensity: 1.1, haze: 0.35, mouseInfluence: 0.08, clickPulse: false, lightMode: light, maxDevicePixelRatio: 1.5 })),
  beams: look(() => import('@/reactbits/Beams/Beams'))((a, _, c, light) => ({ color: a, beamWidth: 1.8, speed: 0.9, rotation: 24, brightness: 0.8, backgroundColor: c.bg, lightMode: light })),
  radar: look(() => import('@/reactbits/Radar/Radar'))((a, _, c, light) => ({ color: a, backgroundColor: c.bg, speed: 0.5, targets: 9, centerX: 0.74, glow: 0.45, lightMode: light })),
  rings: look(() => import('@/reactbits/MagicRings/MagicRings'))((a, b, _, light) => ({ color: a, colorTwo: b, ringCount: 7, speed: 0.5, glow: 0.5, clickBurst: false, theme: light ? 'light' : 'dark', maxDevicePixelRatio: 1.5 })),
  strings: look(() => import('@/reactbits/Waves/Waves'))((a, b, c, light) => ({ lineColor: c['line-strong'], opacity: 0.3, accentColor: a, backgroundColor: 'transparent', spacing: 18, amplitude: 26, speed: 0.4, lightMode: light, clickRipple: false, ...(b && {}) })),
  road: look(() => import('@/reactbits/Hyperspeed/Hyperspeed'))((a, b, c, light) => ({ speed: 0.6, tailColors: [c.violet, a], headColors: [b, a], poleColors: [a], roadColor: c.bg, background: c.bg, interactive: false, theme: light ? 'light' : 'dark' })),
} satisfies Record<string, Look>
export type AtmosphereId = keyof typeof looks

const parts = Object.fromEntries(Object.entries(looks).map(([id, x]) => [id, optional(x.load as unknown as () => Promise<{ default: ComponentType<Record<string, unknown>> }>)])) as unknown as Record<AtmosphereId, ComponentType<Record<string, unknown>>>

/** The ground of a domain says something about it. */
export const groundOf: Record<DomainId, AtmosphereId> = {
  electronics: 'flux', 'digital-logic': 'cells', 'computer-architecture': 'ripple', embedded: 'pins', 'operating-systems': 'threads', networking: 'web', wireless: 'waves', infrastructure: 'fibre', security: 'cipher', iot: 'swarm', robotics: 'terrain', emerging: 'orb',
}

const narrow = () => matchMedia('(max-width: 860px)').matches

/** If a ground fails, the page goes on without it. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? null : this.props.children }
}

/** A moving ground behind the head of a page. It waits until the page can be read, and is never needed to understand it: without WebGL, with reduced motion and while it loads there is a still wash of the same colour. */
export function Atmosphere({ id, a = 'violet', b = 'cyan', read, large, className = '' }: { read?: 'left' | 'all'; /** For a stage that has a 3D model as well. The ground waits until the model is there, and moves on large screens only: two of them are too much for a phone. */ large?: boolean; id: AtmosphereId; a?: 'violet' | 'cyan' | 'blue' | 'mint' | 'amber' | 'rose'; b?: 'violet' | 'cyan' | 'blue' | 'mint' | 'amber' | 'rose'; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), near = useOnScreen(ref, '120px'), settled = useSettled(large ? 1600 : 0), still = useReducedMotion(), light = useTheme() === 'light'
  const c = useTokens(['violet', 'cyan', 'blue', 'mint', 'amber', 'rose', 'bg', 'line-strong', 'text-3']), Ground = parts[id]
  return (
    <div ref={ref} data-read={read} className={`${s.ground} ${className}`} style={{ '--a': `var(--${a})`, '--b': `var(--${b})` } as React.CSSProperties} aria-hidden>
      {near && settled && !still && !(large && narrow()) && hasWebGL() && <Quiet><Suspense><div className={s.moving}><Ground key={light ? 'light' : 'dark'} {...looks[id].props(c[a], c[b], c, light)} /></div></Suspense></Quiet>}
    </div>
  )
}
