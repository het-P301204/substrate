import { useEffect, useRef, type CanvasHTMLAttributes } from 'react'
import { useFrameLoop, useOnScreen, useReducedMotion } from '@/lib/hooks'

export type Draw = (g: CanvasRenderingContext2D, width: number, height: number, seconds: number, delta: number) => void

/** A sharp, self-sizing canvas. Animated ones run only while visible, and hold still for reduced motion. */
export function Canvas2D({ draw, animated = false, ...rest }: { draw: Draw; animated?: boolean } & CanvasHTMLAttributes<HTMLCanvasElement>) {
  const ref = useRef<HTMLCanvasElement>(null)
  const visible = useOnScreen(ref)
  const reduced = useReducedMotion()
  const size = useRef({ w: 0, h: 0 })
  const latest = useRef(draw)
  latest.current = draw

  const paint = (seconds: number, delta: number) => {
    const g = ref.current?.getContext('2d')
    const { w, h } = size.current
    if (!g || !w) return
    const scale = ref.current!.width / w
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, w, h)
    latest.current(g, w, h, seconds, delta)
  }

  useEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio)
      size.current = { w: canvas.clientWidth, h: canvas.clientHeight }
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      paint(0, 0)
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])
  const running = animated && visible && !reduced
  useEffect(() => { if (!running) paint(0, 0) })
  useFrameLoop(paint, running)
  return <canvas ref={ref} {...rest} />
}
