import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useTokens } from '@/lib/hooks'
import StaggeredMenu from '@/reactbits/StaggeredMenu/StaggeredMenu'
import { places } from './nav'
import s from './phone.module.css'

const items = [...places.filter((p) => p.id !== 'home'), { label: 'Projects', to: '/projects' }].map((p) => ({ label: p.label, ariaLabel: p.label, link: p.to }))
const also = [['Hardware engineering', '/engineering'], ['Computers and systems', '/systems'], ['Networks and internet', '/networks'], ['Security', '/security'], ['Learning paths', '/paths'], ['Visualizations', '/visualizations'], ['Settings', '/learning/preferences'], ['Your data', '/learning/data'], ['About', '/about']].map(([label, link]) => ({ label, link }))

/** The staggered menu of React Bits, made at home here: links stay inside the app, and what is out of sight is out of reach. */
export default function PhoneMenu({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLDivElement>(null), navigate = useNavigate(), { key } = useLocation(), c = useTokens(['violet', 'cyan', 'text'])
  const panel = () => ref.current?.querySelector<HTMLElement>('.staggered-menu-panel'), toggle = () => ref.current?.querySelector<HTMLButtonElement>('.sm-toggle')
  const reach = (open: boolean) => { const p = panel(); if (p) p.inert = !open; document.documentElement.toggleAttribute('data-menu', open) }
  useEffect(() => {
    reach(false)
    const title = ref.current?.querySelector('.sm-socials-title'); if (title) title.textContent = 'Straight to'
    // Somebody pressed the button of the bar, which this menu now replaces. It needs two frames to measure itself.
    const id = setTimeout(() => { onReady(); toggle()?.focus({ preventScroll: true }); toggle()?.click() }, 60)
    return () => { clearTimeout(id); document.documentElement.removeAttribute('data-menu') }
  }, [])
  const close = () => { if (toggle()?.getAttribute('aria-expanded') === 'true') toggle()!.click() }
  useEffect(close, [key])
  return (
    <div ref={ref} className={s.menu} onKeyDown={(e) => { if (e.key === 'Escape') { close(); toggle()?.focus() } }}
      onClickCapture={(e) => { const a = (e.target as HTMLElement).closest('a'), to = a?.getAttribute('href'); if (!to) return; e.preventDefault(); e.stopPropagation(); close(); navigate(to, { viewTransition: true }) }}>
      <StaggeredMenu key={c.text} isFixed position="right" items={items} socialItems={also} displaySocials displayItemNumbering={false} logoUrl="/mark.svg" colors={[c.violet, c.cyan]} accentColor={c.violet} menuButtonColor={c.text} openMenuButtonColor={c.text} closeOnClickAway onMenuOpen={() => reach(true)} onMenuClose={() => reach(false)} />
    </div>
  )
}
