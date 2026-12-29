import { useTokens, usePage } from '@/lib/hooks'
import { fields } from '@/content/fields'
import { Inside } from '@/components/stage/kit'
import { Go } from '@/components/ui/Go'
import FlowingMenu from '@/reactbits/FlowingMenu/FlowingMenu'
import { IndexHead } from './engineering/frame'
import s from './learn/fields.module.css'

const ways = [
  { text: 'Hardware engineering', link: '/engineering', marquee: 'Circuits, boards, firmware, measuring, twenty projects', meta: '16 areas' },
  { text: 'Computers and systems', link: '/systems', marquee: 'Gates, processors, memory, kernels, tools of Linux and Windows', meta: '22 areas' },
  { text: 'Networks and internet', link: '/networks', marquee: 'Cables, addresses, routing, 53 protocols, faults to find', meta: '26 areas' },
  { text: 'Security', link: '/security', marquee: 'Silicon, systems, cryptography, nine alarms, four workspaces', meta: '24 areas' },
]
/** Four professions, and what they take from the twelve domains. */
export function Component() {
  usePage('Engineering fields', [])
  const c = useTokens(['text', 'violet', 'on-accent', 'line'])
  return (
    <div data-tone="logic">
      <IndexHead title="Engineering fields"><p>A domain explains one thing. A field takes what a profession needs from several of them, and adds its own projects, tables and tools.</p></IndexHead>
      <Inside className={s.flow}><FlowingMenu items={ways} align="left" showArrow textColor={c.text} bgColor="transparent" marqueeBgColor={c.violet} marqueeTextColor={c['on-accent']} borderColor={c.line} speed={46} ariaLabel="Engineering fields" /></Inside>
      <section className={`wrap ${s.names}`} aria-labelledby="names"><h2 id="names">Look for a field by its name</h2><ul>{fields.map((f) => <li key={f.name}><Go to={f.to}><strong>{f.name}</strong><span>{f.about}</span></Go>{f.also && <p>{f.also.map((x) => <Go key={x.to} to={x.to} aria-label={`${f.name}: ${x.label}`}>{x.label}</Go>)}</p>}</li>)}</ul></section>
    </div>
  )
}
