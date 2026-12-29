import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useStage } from './context'
import s from './player.module.css'

/** The drawing area. A page may limit its height with `--tall`, so that the controls stay on the screen. Enlarged, it scrolls inside its own frame, so touch, wheel, keys and dragging all work without catching the page. */
export function Viewport({ size: [w, h], zoom, label, children }: { size: [number, number]; zoom: number; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const { lit, still, playing } = useStage()
  const [height, setHeight] = useState<number>()
  const before = useRef(1)
  // At normal size the frame is as tall as the drawing. It keeps that height when the drawing grows.
  useLayoutEffect(() => {
    const el = box.current!, ratio = zoom / before.current
    if (zoom === 1) { setHeight(undefined); before.current = 1; return }
    const middle = { x: (el.scrollLeft + el.clientWidth / 2) * ratio, y: (el.scrollTop + el.clientHeight / 2) * ratio }
    if (before.current === 1) { const normal = el.firstElementChild!.getBoundingClientRect().height / zoom + el.offsetHeight - el.clientHeight; setHeight(normal); el.style.height = `${normal}px` }
    el.scrollTo({ left: middle.x - el.clientWidth / 2, top: middle.y - el.clientHeight / 2, behavior: 'instant' })
    before.current = zoom
  }, [zoom])
  // On a narrow screen, bring what is being talked about into view.
  const about = lit.join()
  useEffect(() => {
    const el = box.current!
    if (!about || el.scrollWidth <= el.clientWidth + 4) return
    const parts = about.split(',').flatMap((id) => { const x = el.querySelector(`[data-part="${id}"]`)?.getBoundingClientRect(); return x ? [x] : [] })
    if (!parts.length) return
    const left = Math.min(...parts.map((r) => r.left)), right = Math.max(...parts.map((r) => r.right)), frame = el.getBoundingClientRect()
    // If they do not fit together, the first one is what matters.
    const middle = right - left > frame.width ? (parts[0].left + parts[0].right) / 2 : (left + right) / 2
    el.scrollTo({ left: el.scrollLeft + middle - (frame.left + frame.width / 2), behavior: still ? 'instant' : 'smooth' })
  }, [about, still])
  const grab = useRef<{ x: number; y: number; left: number; top: number } | undefined>(undefined)
  const down = (e: PointerEvent) => { if (e.pointerType === 'mouse' && e.button === 0 && !(e.target as Element).closest('[role=button], [role=switch], button, input')) { const el = box.current!; grab.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop }; el.setPointerCapture(e.pointerId) } }
  const move = (e: PointerEvent) => { const g = grab.current; if (g) { box.current!.scrollLeft = g.left - (e.clientX - g.x); box.current!.scrollTop = g.top - (e.clientY - g.y) } }
  return (
    <div ref={box} className={s.viewport} data-zoomed={zoom > 1} data-paused={!playing} style={{ height }} role="group" aria-label={label} tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={() => { grab.current = undefined }} onPointerCancel={() => { grab.current = undefined }}>
      <svg viewBox={`0 0 ${w} ${h}`} className={`art ${s.svg}`} style={{ width: `calc(min(max(100%, ${Math.min(w, 600)}px), var(--tall, 9999px) * ${(w / h).toFixed(4)}) * ${zoom})` }}>{children}</svg>
    </div>
  )
}
