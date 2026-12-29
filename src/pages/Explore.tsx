import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Search } from 'lucide-react'
import { useLocation } from 'react-router'
import { devices, domainsIn, pathGroups, paths, strata, topics, topicsIn, type Domain } from '@/content'
import { fields } from '@/content/fields'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { isStill, usePage, useReducedMotion, useTokens } from '@/lib/hooks'
import { TopicIndex } from '@/components/curriculum/TopicIndex'
import { usePalette } from '@/components/shell/Search'
import { Inside, Rise, SectionHead, Stage, Strip } from '@/components/stage/kit'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import FlowingMenu from '@/reactbits/FlowingMenu/FlowingMenu'
import LogoLoop from '@/reactbits/LogoLoop/LogoLoop'
import ScrollStack, { ScrollStackItem } from '@/reactbits/ScrollStack/ScrollStack'
import s from './explore.module.css'

const ways = [
  { text: 'Hardware engineering', link: '/engineering', marquee: 'Circuits, boards, firmware, measuring, twenty projects', meta: '16 areas' },
  { text: 'Computers and systems', link: '/systems', marquee: 'Gates, processors, memory, kernels, tools of Linux and Windows', meta: '22 areas' },
  { text: 'Networks and internet', link: '/networks', marquee: 'Cables, addresses, routing, 53 protocols, faults to find', meta: '26 areas' },
  { text: 'Security', link: '/security', marquee: 'Silicon, systems, cryptography, nine alarms, four workspaces', meta: '24 areas' },
]

const wide = typeof matchMedia === 'undefined' ? undefined : matchMedia('(min-width: 1000px) and (min-height: 680px)')
const useRoomy = () => useSyncExternalStore((f) => { wide?.addEventListener('change', f); return () => wide?.removeEventListener('change', f) }, () => !!wide?.matches, () => true)

const Entry = ({ d }: { d: Domain }) => (
  <li><Go to={`/explore/${d.id}`}><DomainArt id={d.id} /><strong>{d.name}</strong><span>{d.question}</span><small className="data">{topicsIn(d.id).length} topics</small></Go></li>
)

/** Matter first, and every layer laid upon the one below it. On small screens they simply follow each other. */
function Layers() {
  const roomy = useRoomy() && !useReducedMotion(), box = useRef<HTMLDivElement>(null), { hash, key } = useLocation()
  // A layer that sticks has no fixed place on the page, so the way to it is counted from the start of the pile.
  useEffect(() => {
    const i = strata.findIndex((x) => `#${x.id}` === hash), cards = box.current?.querySelectorAll<HTMLElement>('.scroll-stack-card')
    if (i < 0 || !cards?.length || !roomy) return
    const id = setTimeout(() => scrollTo({ top: box.current!.getBoundingClientRect().top + scrollY - 70 + i * (cards[0].offsetHeight + 90), behavior: isStill() ? 'auto' : 'smooth' }), 60)
    return () => clearTimeout(id)
  }, [hash, key, roomy])
  const layers = strata.map((layer) => (
    <div key={layer.id} id={roomy ? undefined : layer.id} className={s.layer} data-tone={layer.id} role="group" aria-label={layer.name}>
      <div><i aria-hidden /><h2>{layer.name}</h2><p>{layer.summary}</p></div>
      <ul data-n={domainsIn(layer.id).length}>{domainsIn(layer.id).map((d) => <Entry key={d.id} d={d} />)}</ul>
    </div>
  ))
  return <section ref={box} className={`wrap ${s.layers}`} aria-label="The five layers">{roomy ? <ScrollStack useWindowScroll itemDistance={90} itemStackDistance={18} itemScale={0.02} baseScale={0.9} stackPosition={76} dimAmount={0.28} className={s.stack}>{layers.map((x) => <ScrollStackItem key={x.key} itemClassName={s.card}>{x}</ScrollStackItem>)}</ScrollStack> : layers}</section>
}

export function Component() {
  usePage('Explore', [{ label: 'Explore' }])
  const showSearch = usePalette((p) => p.show), c = useTokens(['bg', 'text', 'violet', 'on-accent', 'line'])
  return (
    <>
      <Stage ground="terrain" a="cyan" b="violet" read="all" className={s.top}>
        <RisingText>Everything rests on something simpler</RisingText>
        <p>Twelve domains, in the order nature and engineers built them. Begin at the ground, or start with a machine that interests you and follow it down.</p>
        <button type="button" className={s.ask} onClick={showSearch}><Search size={20} strokeWidth={1.8} aria-hidden /><span>A device, a word, a question you have</span></button>
        <nav className={s.jump} aria-label="On this page">{[...strata.map((x) => [x.id, x.name, x.id]), ['fields', 'Fields', ''], ['paths', 'Paths', ''], ['topics', `${topics.length} topics`, '']].map(([id, name, tone]) => <Go key={id} to={`/explore#${id}`} data-tone={tone || undefined}>{tone && <i aria-hidden />}{name}</Go>)}</nav>
      </Stage>

      <Layers />

      <section id="fields" className={s.fields} aria-labelledby="fields-name">
        <div className="wrap"><SectionHead id="fields-name" title="Four ways across the layers">A domain explains one thing. A field takes what a profession needs from all of them, and adds projects, tables and tools.</SectionHead></div>
        <Inside className={s.flow}><FlowingMenu items={ways} align="left" showArrow textColor={c.text} bgColor="transparent" marqueeBgColor={c.violet} marqueeTextColor={c['on-accent']} borderColor={c.line} speed={46} ariaLabel="Engineering fields" /></Inside>
        <div className="wrap"><h3 className={s.names}>Or look for a field by its name</h3><ul className={s.index}>{fields.map((f) => <li key={f.name}><Go to={f.to}><strong>{f.name}</strong><span>{f.about}</span></Go>{f.also && <p>{f.also.map((x) => <Go key={x.to} to={x.to} aria-label={`${f.name}: ${x.label}`}>{x.label}</Go>)}</p>}</li>)}</ul></div>
      </section>

      <section id="paths" className={`wrap ${s.paths}`} aria-labelledby="paths-name">
        <SectionHead id="paths-name" title="Follow one question" to="/paths" more="All paths, with their maps">Each path crosses several domains. Topics are shared, so nothing you learn is wasted.</SectionHead>
        <Strip label="Learning paths" className={s.tickets}>{paths.map((p) => <li key={p.id} data-tone={p.tone}><Go to={`/paths?path=${p.id}`}><small className="data">{pathGroups[p.group]}</small><strong>{p.name}</strong><span>{p.promise}</span><i aria-hidden>{p.modules.map((m) => <b key={m.id} />)}</i><em className="data">{p.modules.length} stops</em></Go></li>)}</Strip>
      </section>

      <section className={s.parade} aria-labelledby="parade-name">
        <div className="wrap"><SectionHead id="parade-name" title="Things you can take apart" to="/how-things-work" more={`All ${devices.length} devices`} /></div>
        <Inside><LogoLoop logos={devices.map((d) => ({ node: <span className={s.device}><DeviceArt device={d} xray="on" /><span>{d.name}</span></span>, href: `/how-things-work/${d.id}`, title: d.name, ariaLabel: d.name }))} speed={34} logoHeight={164} gap={46} pauseOnHover fadeOut fadeOutColor={c.bg} ariaLabel="Devices" /></Inside>
      </section>

      <section id="topics" className={`wrap ${s.topics}`} aria-labelledby="topics-name">
        <Rise><SectionHead id="topics-name" title="Find a topic">Narrow it down by level, by the time you have, or by what you already understand.</SectionHead></Rise>
        <TopicIndex />
      </section>
    </>
  )
}
